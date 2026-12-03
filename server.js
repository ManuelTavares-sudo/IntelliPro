require('dotenv').config();
const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// =========================================================================
// 1. CONEXIÓN A BASE DE DATOS NO RELACIONAL EN LA NUBE (MONGODB ATLAS)
// =========================================================================
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);
let db;

async function conectarMongoDB() {
    try {
        await client.connect();
        db = client.db(process.env.DB_NAME);
        console.log('Conectado exitosamente a MongoDB Atlas -> Base:', process.env.DB_NAME);
    } catch (error) {
        console.error('Error crítico al conectar con MongoDB Atlas:', error);
        process.exit(1);
    }
}

// =========================================================================
// 2. ENDPOINT DE AUTENTICACIÓN Y PERMISOS (LOGIN)
// =========================================================================
app.post('/api/login', async (req, res) => {
    try {
        const { correo, password } = req.body;

        // Buscar primero en la colección de clientes
        const cliente = await db.collection('clientes').findOne({
            correo: correo,
            password: password,
            activo: true
        });

        if (cliente) {
            return res.json({
                ok: true,
                usuario: {
                    id: cliente._id,
                    nombre: cliente.nombre_completo,
                    correo: cliente.correo,
                    rol: 'cliente',
                    nivel: cliente.nivel_fidelidad
                }
            });
        }

        // Si no es cliente, verificar si es gerente/administrador
        const empleado = await db.collection('empleados').findOne({
            'credenciales.correo_login': correo,
            'credenciales.password': password,
            activo: true
        });

        if (empleado) {
            return res.json({
                ok: true,
                usuario: {
                    id: empleado._id,
                    nombre: empleado.nombre_completo,
                    correo: empleado.credenciales.correo_login,
                    rol: empleado.credenciales.rol_sistema,
                    id_tienda: empleado.id_tienda
                }
            });
        }

        return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas o usuario inactivo.' });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error en el servidor al validar sesión.' });
    }
});

// =========================================================================
// 3. ENDPOINTS DE CATÁLOGOS (TIENDAS Y PRODUCTOS CON STOCK)
// =========================================================================
app.get('/api/tiendas', async (req, res) => {
    try {
        const tiendas = await db.collection('tiendas').find({}).toArray();
        res.json(tiendas);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener tiendas' });
    }
});

app.get('/api/productos', async (req, res) => {
    try {
        const idTienda = parseInt(req.query.id_tienda) || 1;
        const productos = await db.collection('productos').find({ activo: true }).toArray();
        const inventarios = await db.collection('inventario_actual').find({ id_tienda: idTienda }).toArray();

        // Cruzar cada producto con su existencia actual en la sucursal seleccionada
        const catalogoConStock = productos.map(prod => {
            const inv = inventarios.find(i => i.id_producto === prod._id);
            return {
                ...prod,
                existencia_actual: inv ? inv.existencia_actual : 0
            };
        });

        res.json(catalogoConStock);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener catálogo de productos' });
    }
});

// =========================================================================
// 4. REQUERIMIENTO 10: PROCESO DE VENTA, ARRAY DE PRODUCTOS Y COMPROBANTE
// =========================================================================
app.post('/api/ventas', async (req, res) => {
    try {
        const { cliente, id_tienda, items, tarjeta } = req.body;

        if (!cliente || cliente.rol !== 'cliente') {
            return res.status(403).json({ ok: false, mensaje: 'Acceso denegado: Se requiere cuenta de cliente.' });
        }

        if (!items || items.length === 0) {
            return res.status(400).json({ ok: false, mensaje: 'El carrito de compras está vacío.' });
        }

        const tiendaDoc = await db.collection('tiendas').findOne({ _id: parseInt(id_tienda) });
        if (!tiendaDoc) {
            return res.status(404).json({ ok: false, mensaje: 'Sucursal no encontrada.' });
        }

        // Validar disponibilidad de inventario antes de procesar el cobro
        for (const item of items) {
            const stockDoc = await db.collection('inventario_actual').findOne({
                id_tienda: tiendaDoc._id,
                id_producto: item.id_producto
            });

            if (!stockDoc || stockDoc.existencia_actual < item.cantidad) {
                return res.status(400).json({
                    ok: false,
                    mensaje: `Stock insuficiente para "${item.nombre_producto}". Disponible: ${stockDoc ? stockDoc.existencia_actual : 0}`
                });
            }
        }

        // Calcular totales financieros
        let subtotalGeneral = 0;
        const detalleArray = items.map(item => {
            const sub = item.precio_actual * item.cantidad;
            subtotalGeneral += sub;
            return {
                id_producto: item.id_producto,
                nombre_producto: item.nombre_producto,
                precio_venta: item.precio_actual,
                cantidad: item.cantidad,
                subtotal: sub
            };
        });

        const impuesto = parseFloat((subtotalGeneral * 0.043).toFixed(2)); // 4.3% según regla de negocio
        const montoTotal = parseFloat((subtotalGeneral + impuesto).toFixed(2));
        const comision = parseFloat((montoTotal * tiendaDoc.porcentaje_comision_base).toFixed(2));

        // Generar folio consecutivo
        const ultimaVenta = await db.collection('ventas_historico').find().sort({ _id: -1 }).limit(1).toArray();
        const nuevoFolio = ultimaVenta.length > 0 ? ultimaVenta[0]._id + 1 : 5001;

        // Documento estructurado con Snapshotting y arreglo de productos (detalle)
        const nuevaVenta = {
            _id: nuevoFolio,
            fecha_venta: new Date(),
            tipo_venta: 'Web',
            forma_pago: `Tarjeta terminación ${tarjeta.numero.slice(-4)}`,
            subtotal: subtotalGeneral,
            impuesto_aplicado: impuesto,
            monto_total: montoTotal,
            monto_comision: comision,
            cliente: {
                id_cliente: cliente.id,
                nombre: cliente.nombre
            },
            tienda: {
                id_tienda: tiendaDoc._id,
                nombre: tiendaDoc.nombre_sucursal,
                zona: tiendaDoc.zona_geografica
            },
            empleado: {
                id_empleado: 20,
                nombre: 'Sistema E-Commerce InteliPro'
            },
            detalle: detalleArray // Array de productos comprados requerido
        };

        // Insertar venta en MongoDB Atlas
        await db.collection('ventas_historico').insertOne(nuevaVenta);

        // Descontar inventario en cada producto comprado
        for (const item of items) {
            await db.collection('inventario_actual').updateOne(
                { id_tienda: tiendaDoc._id, id_producto: item.id_producto },
                { $inc: { existencia_actual: -item.cantidad } }
            );
        }

        res.json({
            ok: true,
            mensaje: 'Pago aprobado y venta registrada en la nube.',
            comprobante: nuevaVenta
        });

    } catch (error) {
        console.error('Error al registrar venta:', error);
        res.status(500).json({ ok: false, mensaje: 'Error interno al procesar la venta.' });
    }
});

// =========================================================================
// 5. REQUERIMIENTO 8: DASHBOARD ESTADÍSTICO POR TIENDA ESPECÍFICA
// =========================================================================
app.get('/api/dashboard/:id_tienda', async (req, res) => {
    try {
        const idTienda = parseInt(req.params.id_tienda);
        const { anio, fecha, categoria, id_producto } = req.query;

        // 1. Filtro base por sucursal y fecha/año (zona horaria México Centro)
        const matchVenta = { 'tienda.id_tienda': idTienda };
        const condicionesFecha = [];

        if (fecha) {
            condicionesFecha.push({
                $eq: [
                    { $dateToString: { format: '%Y-%m-%d', date: '$fecha_venta', timezone: 'America/Mexico_City' } },
                    fecha
                ]
            });
        } else if (anio) {
            condicionesFecha.push({
                $eq: [
                    { $year: { date: '$fecha_venta', timezone: 'America/Mexico_City' } },
                    parseInt(anio)
                ]
            });
        }

        if (condicionesFecha.length > 0) {
            matchVenta.$expr = condicionesFecha.length === 1 ? condicionesFecha[0] : { $and: condicionesFecha };
        }

        const pipeline = [
            { $match: matchVenta },
            { $addFields: { subtotal_venta: { $sum: '$detalle.subtotal' } } },
            { $unwind: '$detalle' },
            {
                $lookup: {
                    from: 'productos',
                    localField: 'detalle.id_producto',
                    foreignField: '_id',
                    as: 'prod_info'
                }
            },
            {
                $addFields: {
                    categoria_producto: {
                        $ifNull: [
                            '$detalle.categoria',
                            { $ifNull: [{ $arrayElemAt: ['$prod_info.categoria', 0] }, 'Sin categoría'] }
                        ]
                    }
                }
            }
        ];

        // 2. Filtro opcional por categoría y/o producto específico
        const matchDetalle = {};
        if (categoria) {
            matchDetalle.categoria_producto = categoria;
        }
        if (id_producto) {
            matchDetalle['detalle.id_producto'] = parseInt(id_producto);
        }
        if (Object.keys(matchDetalle).length > 0) {
            pipeline.push({ $match: matchDetalle });
        }

        // 3. Cálculo proporcional por partida para mantener exactitud en KPIs filtrados
        pipeline.push(
            {
                $addFields: {
                    proporcion: {
                        $cond: [
                            { $gt: ['$subtotal_venta', 0] },
                            { $divide: ['$detalle.subtotal', '$subtotal_venta'] },
                            1
                        ]
                    }
                }
            },
            {
                $addFields: {
                    ingreso_item: { $multiply: ['$monto_total', '$proporcion'] },
                    comision_item: { $multiply: ['$monto_comision', '$proporcion'] },
                    impuesto_item: { $multiply: ['$impuesto_aplicado', '$proporcion'] }
                }
            },
            {
                $facet: {
                    metricas: [
                        {
                            $group: {
                                _id: '$_id',
                                total_venta: { $sum: '$ingreso_item' },
                                comision_venta: { $sum: '$comision_item' },
                                impuesto_venta: { $sum: '$impuesto_item' }
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                total_operaciones: { $sum: 1 },
                                ingresos_brutos: { $sum: '$total_venta' },
                                comisiones_totales: { $sum: '$comision_venta' },
                                impuestos_totales: { $sum: '$impuesto_venta' },
                                venta_maxima: { $max: '$total_venta' },
                                venta_minima: { $min: '$total_venta' }
                            }
                        }
                    ],
                    topProductos: [
                        {
                            $group: {
                                _id: '$detalle.nombre_producto',
                                categoria: { $first: '$categoria_producto' },
                                unidades_vendidas: { $sum: '$detalle.cantidad' },
                                total_generado: { $sum: '$detalle.subtotal' }
                            }
                        },
                        { $sort: { unidades_vendidas: -1 } }
                    ]
                }
            }
        );

        const [resultado] = await db.collection('ventas_historico').aggregate(pipeline).toArray();

        // Obtener años disponibles en el histórico para llenar el selector dinámicamente
        const aniosDocs = await db.collection('ventas_historico').aggregate([
            { $group: { _id: { $year: { date: '$fecha_venta', timezone: 'America/Mexico_City' } } } },
            { $sort: { _id: -1 } }
        ]).toArray();

        res.json({
            ok: true,
            metricas: resultado.metricas[0] || {
                total_operaciones: 0,
                ingresos_brutos: 0,
                comisiones_totales: 0,
                impuestos_totales: 0,
                venta_maxima: 0,
                venta_minima: 0
            },
            topProductos: resultado.topProductos,
            aniosDisponibles: aniosDocs.map(a => a._id)
        });

    } catch (error) {
        console.error('Error en agregación del dashboard:', error);
        res.status(500).json({ ok: false, mensaje: 'Error al calcular estadísticas.' });
    }
});

// Iniciar servidor tras conectar a MongoDB Atlas
conectarMongoDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor InteliPro ejecutándose en http://localhost:${PORT}`);
    });
});