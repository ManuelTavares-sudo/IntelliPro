require('dotenv').config();
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || 'InteliPro_DB';

// 1. Catálogo de Sucursales (3 tiendas)
const tiendas = [
    {
        _id: 1,
        nombre_sucursal: 'Sucursal Centro',
        zona_geografica: 'Bajío',
        direccion: 'Av. Independencia #142, Zona Centro',
        porcentaje_comision_base: 0.035,
        activa: true
    },
    {
        _id: 2,
        nombre_sucursal: 'Sucursal Norte',
        zona_geografica: 'Norte',
        direccion: 'Blvd. Tecnológico #890, Parque Industrial',
        porcentaje_comision_base: 0.04,
        activa: true
    },
    {
        _id: 3,
        nombre_sucursal: 'Sucursal Sur',
        zona_geografica: 'Occidente',
        direccion: 'Calzada de los Héroes #315, Plaza Sur',
        porcentaje_comision_base: 0.038,
        activa: true
    }
];

// 2. Catálogo Enriquecido de Productos (12 artículos en 5 categorías)
const productos = [
    {
        _id: 101,
        nombre_producto: 'Laptop InteliBook Pro 15"',
        categoria: 'Computación',
        marca: 'InteliPro',
        precio_actual: 18500.00,
        stock_minimo: 4,
        imagen_url: 'img/laptop_pro.svg',
        color_svg: '#2563eb',
        etiqueta_svg: 'LAPTOP PRO',
        activo: true
    },
    {
        _id: 102,
        nombre_producto: 'Workstation Mini PC Ryzen 7',
        categoria: 'Computación',
        marca: 'InteliPro',
        precio_actual: 14200.00,
        stock_minimo: 3,
        imagen_url: 'img/mini_pc.svg',
        color_svg: '#1d4ed8',
        etiqueta_svg: 'MINI PC',
        activo: true
    },
    {
        _id: 103,
        nombre_producto: 'Ultrabook Air 14" Estudiante',
        categoria: 'Computación',
        marca: 'InteliPro',
        precio_actual: 11900.00,
        stock_minimo: 5,
        imagen_url: 'img/ultrabook.svg',
        color_svg: '#0284c7',
        etiqueta_svg: 'ULTRABOOK',
        activo: true
    },
    {
        _id: 104,
        nombre_producto: 'Monitor Curvo 27" QHD 165Hz',
        categoria: 'Monitores',
        marca: 'VisionTech',
        precio_actual: 6490.00,
        stock_minimo: 4,
        imagen_url: 'img/monitor_curvo.svg',
        color_svg: '#7c3aed',
        etiqueta_svg: 'MONITOR 27"',
        activo: true
    },
    {
        _id: 105,
        nombre_producto: 'Monitor IPS 24" Full HD Oficina',
        categoria: 'Monitores',
        marca: 'VisionTech',
        precio_actual: 3250.00,
        stock_minimo: 6,
        imagen_url: 'img/monitor_ips.svg',
        color_svg: '#6d28d9',
        etiqueta_svg: 'MONITOR 24"',
        activo: true
    },
    {
        _id: 106,
        nombre_producto: 'Teclado Mecánico RGB Switch Red',
        categoria: 'Accesorios',
        marca: 'KeyMaster',
        precio_actual: 1450.00,
        stock_minimo: 8,
        imagen_url: 'img/teclado_rgb.svg',
        color_svg: '#059669',
        etiqueta_svg: 'TECLADO RGB',
        activo: true
    },
    {
        _id: 107,
        nombre_producto: 'Mouse Inalámbrico Ergonómico Pro',
        categoria: 'Accesorios',
        marca: 'KeyMaster',
        precio_actual: 790.00,
        stock_minimo: 10,
        imagen_url: 'img/mouse_pro.svg',
        color_svg: '#10b981',
        etiqueta_svg: 'MOUSE PRO',
        activo: true
    },
    {
        _id: 108,
        nombre_producto: 'Hub USB-C 8 en 1 HDMI 4K',
        categoria: 'Accesorios',
        marca: 'ConnectX',
        precio_actual: 980.00,
        stock_minimo: 8,
        imagen_url: 'img/hub_usbc.svg',
        color_svg: '#0d9488',
        etiqueta_svg: 'HUB USB-C',
        activo: true
    },
    {
        _id: 109,
        nombre_producto: 'Audífonos Studio ANC Bluetooth',
        categoria: 'Audio',
        marca: 'SoundWave',
        precio_actual: 2390.00,
        stock_minimo: 5,
        imagen_url: 'img/audifonos_anc.svg',
        color_svg: '#db2777',
        etiqueta_svg: 'AUDIO ANC',
        activo: true
    },
    {
        _id: 110,
        nombre_producto: 'Micrófono Condensador USB Podcast',
        categoria: 'Audio',
        marca: 'SoundWave',
        precio_actual: 1680.00,
        stock_minimo: 5,
        imagen_url: 'img/microfono_usb.svg',
        color_svg: '#e11d48',
        etiqueta_svg: 'MIC USB',
        activo: true
    },
    {
        _id: 111,
        nombre_producto: 'Router Wi-Fi 6 Dual Band AX3000',
        categoria: 'Redes y Almacenamiento',
        marca: 'NetCore',
        precio_actual: 1890.00,
        stock_minimo: 6,
        imagen_url: 'img/router_wifi6.svg',
        color_svg: '#d97706',
        etiqueta_svg: 'WI-FI 6',
        activo: true
    },
    {
        _id: 112,
        nombre_producto: 'SSD NVMe M.2 1TB Alta Velocidad',
        categoria: 'Redes y Almacenamiento',
        marca: 'DataFlash',
        precio_actual: 1590.00,
        stock_minimo: 10,
        imagen_url: 'img/ssd_nvme.svg',
        color_svg: '#ea580c',
        etiqueta_svg: 'SSD 1TB',
        activo: true
    }
];

// 3. Clientes (6 registros con niveles VIP, Frecuente y Nuevo)
const clientes = [
    {
        _id: 201,
        nombre_completo: 'Manuel Alejandro Tavares',
        correo: 'manuel@intelipro.com',
        password: '123',
        telefono: '418-102-3344',
        nivel_fidelidad: 'VIP',
        activo: true
    },
    {
        _id: 202,
        nombre_completo: 'Marlen Sofía Ramírez',
        correo: 'marlen@correo.com',
        password: '123',
        telefono: '418-115-8890',
        nivel_fidelidad: 'VIP',
        activo: true
    },
    {
        _id: 203,
        nombre_completo: 'Carlos Eduardo Mendoza',
        correo: 'carlos.mendoza@correo.com',
        password: '123',
        telefono: '477-234-5512',
        nivel_fidelidad: 'Frecuente',
        activo: true
    },
    {
        _id: 204,
        nombre_completo: 'Fernanda Guadalupe Ortiz',
        correo: 'fernanda.ortiz@correo.com',
        password: '123',
        telefono: '415-109-7741',
        nivel_fidelidad: 'Frecuente',
        activo: true
    },
    {
        _id: 205,
        nombre_completo: 'José Antonio Hernández',
        correo: 'jose.hdz@correo.com',
        password: '123',
        telefono: '461-312-9045',
        nivel_fidelidad: 'Nuevo',
        activo: true
    },
    {
        _id: 206,
        nombre_completo: 'Valeria Montserrat Cruz',
        correo: 'valeria.cruz@correo.com',
        password: '123',
        telefono: '442-501-6620',
        nivel_fidelidad: 'VIP',
        activo: true
    }
];

// 4. Empleados con control de acceso por rol
const empleados = [
    {
        _id: 10,
        nombre_completo: 'Ing. Roberto Salazar (Gerencia General)',
        puesto: 'Gerente Regional',
        id_tienda: 1,
        activo: true,
        credenciales: {
            correo_login: 'gerente@intelipro.com',
            password: '123',
            rol_sistema: 'gerente'
        }
    },
    {
        _id: 11,
        nombre_completo: 'Lic. Andrea Morales',
        puesto: 'Gerente Sucursal Norte',
        id_tienda: 2,
        activo: true,
        credenciales: {
            correo_login: 'andrea.norte@intelipro.com',
            password: '123',
            rol_sistema: 'gerente'
        }
    },
    {
        _id: 12,
        nombre_completo: 'Luis Fernando Ríos',
        puesto: 'Asesor de Ventas Mostrador',
        id_tienda: 1,
        activo: true,
        credenciales: {
            correo_login: 'luis.ventas@intelipro.com',
            password: '123',
            rol_sistema: 'vendedor'
        }
    },
    {
        _id: 20,
        nombre_completo: 'Sistema E-Commerce InteliPro',
        puesto: 'Canal Digital Automatizado',
        id_tienda: 1,
        activo: true,
        credenciales: {
            correo_login: 'ecommerce@intelipro.com',
            password: '123',
            rol_sistema: 'sistema'
        }
    }
];

// 5. Inventario por sucursal (36 registros: 12 productos x 3 tiendas)
const stockPorTienda = {
    1: [14, 8, 18, 10, 16, 25, 32, 22, 15, 12, 19, 28],
    2: [9, 6, 12, 7, 14, 20, 27, 18, 11, 9, 15, 24],
    3: [11, 5, 15, 8, 11, 17, 21, 14, 13, 10, 12, 19]
};

const inventarioActual = [];
for (const tienda of tiendas) {
    productos.forEach((prod, index) => {
        inventarioActual.push({
            id_tienda: tienda._id,
            id_producto: prod._id,
            existencia_actual: stockPorTienda[tienda._id][index],
            ultima_actualizacion: new Date('2026-11-30T10:00:00Z')
        });
    });
}

// Función auxiliar para construir ventas matemáticamente exactas
function construirVenta({ folio, fechaISO, tipoVenta, formaPago, idCliente, idTienda, idEmpleado, partidas }) {
    const clienteObj = clientes.find(c => c._id === idCliente);
    const tiendaObj = tiendas.find(t => t._id === idTienda);
    const empleadoObj = empleados.find(e => e._id === idEmpleado);

    let subtotalGeneral = 0;
    const detalle = partidas.map(item => {
        const prod = productos.find(p => p._id === item.id_producto);
        const subtotalItem = Math.round(prod.precio_actual * item.cantidad * 100) / 100;
        subtotalGeneral += subtotalItem;
        return {
            id_producto: prod._id,
            nombre_producto: prod.nombre_producto,
            categoria: prod.categoria,
            cantidad: item.cantidad,
            precio_unitario: prod.precio_actual,
            subtotal: subtotalItem
        };
    });

    subtotalGeneral = Math.round(subtotalGeneral * 100) / 100;
    const impuesto = Math.round(subtotalGeneral * 0.043 * 100) / 100;
    const montoTotal = Math.round((subtotalGeneral + impuesto) * 100) / 100;
    const comision = Math.round(montoTotal * tiendaObj.porcentaje_comision_base * 100) / 100;

    return {
        _id: folio,
        fecha_venta: new Date(fechaISO),
        tipo_venta: tipoVenta,
        forma_pago: formaPago,
        subtotal: subtotalGeneral,
        impuesto_aplicado: impuesto,
        monto_total: montoTotal,
        monto_comision: comision,
        cliente: {
            id_cliente: clienteObj._id,
            nombre: clienteObj.nombre_completo
        },
        tienda: {
            id_tienda: tiendaObj._id,
            nombre: tiendaObj.nombre_sucursal,
            zona: tiendaObj.zona_geografica
        },
        empleado: {
            id_empleado: empleadoObj._id,
            nombre: empleadoObj.nombre_completo
        },
        detalle
    };
}

// 6. Histórico de 18 ventas (años 2025 y 2026)
const ventasHistorico = [
    // Ventas 2025 (para probar filtro por año 2025)
    construirVenta({
        folio: 5001, fechaISO: '2025-08-14T11:20:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Efectivo',
        idCliente: 203, idTienda: 1, idEmpleado: 12,
        partidas: [{ id_producto: 103, cantidad: 1 }, { id_producto: 107, cantidad: 2 }]
    }),
    construirVenta({
        folio: 5002, fechaISO: '2025-10-22T16:45:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 8841',
        idCliente: 201, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 104, cantidad: 1 }, { id_producto: 106, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5003, fechaISO: '2025-11-18T13:10:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 4019',
        idCliente: 202, idTienda: 2, idEmpleado: 20,
        partidas: [{ id_producto: 101, cantidad: 1 }, { id_producto: 109, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5004, fechaISO: '2025-12-05T17:30:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Transferencia SPEI',
        idCliente: 206, idTienda: 3, idEmpleado: 12,
        partidas: [{ id_producto: 102, cantidad: 1 }, { id_producto: 105, cantidad: 2 }]
    }),

    // Ventas 2026 - Primer semestre
    construirVenta({
        folio: 5005, fechaISO: '2026-02-11T10:15:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 5510',
        idCliente: 204, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 111, cantidad: 2 }, { id_producto: 112, cantidad: 2 }]
    }),
    construirVenta({
        folio: 5006, fechaISO: '2026-04-19T15:00:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Efectivo',
        idCliente: 205, idTienda: 2, idEmpleado: 12,
        partidas: [{ id_producto: 106, cantidad: 2 }, { id_producto: 107, cantidad: 2 }, { id_producto: 108, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5007, fechaISO: '2026-06-28T12:40:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 9923',
        idCliente: 201, idTienda: 3, idEmpleado: 20,
        partidas: [{ id_producto: 109, cantidad: 2 }, { id_producto: 110, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5008, fechaISO: '2026-09-09T18:05:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 3312',
        idCliente: 202, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 101, cantidad: 1 }, { id_producto: 108, cantidad: 1 }, { id_producto: 107, cantidad: 1 }]
    }),

    // Ventas 2026 - Noviembre (ideales para probar filtros de fecha específica)
    construirVenta({
        folio: 5009, fechaISO: '2026-11-10T11:25:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 7740',
        idCliente: 201, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 104, cantidad: 2 }, { id_producto: 112, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5010, fechaISO: '2026-11-10T16:50:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Transferencia SPEI',
        idCliente: 206, idTienda: 1, idEmpleado: 12,
        partidas: [{ id_producto: 102, cantidad: 1 }, { id_producto: 106, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5011, fechaISO: '2026-11-15T14:10:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 6102',
        idCliente: 203, idTienda: 2, idEmpleado: 20,
        partidas: [{ id_producto: 103, cantidad: 2 }, { id_producto: 111, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5012, fechaISO: '2026-11-20T10:30:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 1198',
        idCliente: 204, idTienda: 3, idEmpleado: 20,
        partidas: [{ id_producto: 105, cantidad: 3 }, { id_producto: 107, cantidad: 3 }]
    }),
    construirVenta({
        folio: 5013, fechaISO: '2026-11-25T13:45:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 2244',
        idCliente: 201, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 101, cantidad: 1 }, { id_producto: 109, cantidad: 1 }, { id_producto: 112, cantidad: 2 }]
    }),
    construirVenta({
        folio: 5014, fechaISO: '2026-11-25T17:15:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Efectivo',
        idCliente: 205, idTienda: 2, idEmpleado: 12,
        partidas: [{ id_producto: 110, cantidad: 2 }, { id_producto: 106, cantidad: 2 }]
    }),
    construirVenta({
        folio: 5015, fechaISO: '2026-11-28T12:00:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 8490',
        idCliente: 202, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 106, cantidad: 3 }, { id_producto: 107, cantidad: 4 }, { id_producto: 108, cantidad: 2 }]
    }),
    construirVenta({
        folio: 5016, fechaISO: '2026-11-29T15:20:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 5012',
        idCliente: 206, idTienda: 2, idEmpleado: 20,
        partidas: [{ id_producto: 104, cantidad: 1 }, { id_producto: 102, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5017, fechaISO: '2026-11-30T09:50:00-06:00', tipoVenta: 'Web', formaPago: 'Tarjeta terminación 4582',
        idCliente: 201, idTienda: 1, idEmpleado: 20,
        partidas: [{ id_producto: 103, cantidad: 1 }, { id_producto: 109, cantidad: 1 }, { id_producto: 111, cantidad: 1 }]
    }),
    construirVenta({
        folio: 5018, fechaISO: '2026-11-30T14:35:00-06:00', tipoVenta: 'Mostrador', formaPago: 'Transferencia SPEI',
        idCliente: 203, idTienda: 3, idEmpleado: 12,
        partidas: [{ id_producto: 101, cantidad: 1 }, { id_producto: 105, cantidad: 1 }]
    })
];

// Genera ilustraciones vectoriales SVG locales en public/img/
function generarImagenesSVG() {
    const imgDir = path.join(__dirname, 'public', 'img');
    fs.mkdirSync(imgDir, { recursive: true });

    for (const prod of productos) {
        const fileName = path.basename(prod.imagen_url);
        const filePath = path.join(imgDir, fileName);
        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
  <defs>
    <linearGradient id="bg_${prod._id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${prod.color_svg}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${prod.color_svg}" stop-opacity="0.30"/>
    </linearGradient>
  </defs>
  <rect width="320" height="180" rx="14" fill="url(#bg_${prod._id})"/>
  <rect x="85" y="34" width="150" height="74" rx="12" fill="${prod.color_svg}"/>
  <circle cx="160" cy="71" r="18" fill="#ffffff" fill-opacity="0.25"/>
  <text x="160" y="136" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0f172a" text-anchor="middle">${prod.etiqueta_svg}</text>
  <text x="160" y="155" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#475569" text-anchor="middle">${prod.categoria}</text>
</svg>`;
        fs.writeFileSync(filePath, svgContent, 'utf8');
    }
    console.log(`Ilustraciones SVG generadas en: ${imgDir}`);
}

async function poblarBaseDeDatos() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db(dbName);
        console.log(`Conectado a MongoDB Atlas -> Base: ${dbName}`);

        // Limpiar colecciones previas para evitar duplicados de _id
        await Promise.all([
            db.collection('tiendas').deleteMany({}),
            db.collection('productos').deleteMany({}),
            db.collection('inventario_actual').deleteMany({}),
            db.collection('clientes').deleteMany({}),
            db.collection('empleados').deleteMany({}),
            db.collection('ventas_historico').deleteMany({})
        ]);

        // Limpiar campos auxiliares de SVG antes de insertar productos
        const productosLimpios = productos.map(({ color_svg, etiqueta_svg, ...resto }) => resto);

        await db.collection('tiendas').insertMany(tiendas);
        await db.collection('productos').insertMany(productosLimpios);
        await db.collection('inventario_actual').insertMany(inventarioActual);
        await db.collection('clientes').insertMany(clientes);
        await db.collection('empleados').insertMany(empleados);
        await db.collection('ventas_historico').insertMany(ventasHistorico);

        generarImagenesSVG();

        console.log('Base de datos enriquecida con éxito:');
        console.log(` - Tiendas: ${tiendas.length}`);
        console.log(` - Productos: ${productosLimpios.length}`);
        console.log(` - Registros de inventario: ${inventarioActual.length}`);
        console.log(` - Clientes: ${clientes.length}`);
        console.log(` - Empleados: ${empleados.length}`);
        console.log(` - Ventas históricas: ${ventasHistorico.length}`);
    } catch (error) {
        console.error('Error al poblar la base de datos:', error);
    } finally {
        await client.close();
    }
}

poblarBaseDeDatos();