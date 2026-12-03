const usuario = JSON.parse(sessionStorage.getItem('intelipro_user'));
if (!usuario || usuario.rol !== 'cliente') {
    window.location.href = 'index.html';
}

document.getElementById('usuarioBadge').textContent = `${usuario.nombre} (${usuario.nivel || 'Cliente'})`;

let productosActuales = [];
let carrito = [];
let categoriaActiva = 'Todas';
let textoBusqueda = '';

function cerrarSesion() {
    sessionStorage.removeItem('intelipro_user');
    window.location.href = 'index.html';
}

const formatoMoneda = (val) => `$${(Number(val) || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

async function inicializarTienda() {
    const resTiendas = await fetch('/api/tiendas');
    const tiendas = await resTiendas.json();

    const select = document.getElementById('tiendaSelect');
    select.innerHTML = tiendas
        .map(t => `<option value="${t._id}">${t.nombre_sucursal} — Zona ${t.zona_geografica}</option>`)
        .join('');

    select.addEventListener('change', () => {
        carrito = [];
        renderizarCarrito();
        cargarProductosSucursal();
    });

    document.getElementById('busquedaInput').addEventListener('input', (e) => {
        textoBusqueda = e.target.value.toLowerCase().trim();
        renderizarCatalogo();
    });

    await cargarProductosSucursal();
}

async function cargarProductosSucursal() {
    const idTienda = document.getElementById('tiendaSelect').value;
    const res = await fetch(`/api/productos?id_tienda=${idTienda}`);
    productosActuales = await res.json();

    renderizarCategorias();
    renderizarCatalogo();
}

function renderizarCategorias() {
    const categorias = ['Todas', ...new Set(productosActuales.map(p => p.categoria))];
    const container = document.getElementById('categoriasContainer');

    container.innerHTML = categorias.map(cat => `
        <button type="button"
            class="btn btn-outline ${cat === categoriaActiva ? 'active' : ''}"
            onclick="seleccionarCategoria('${cat}')">
            ${cat}
        </button>
    `).join('');
}

function seleccionarCategoria(cat) {
    categoriaActiva = cat;
    renderizarCategorias();
    renderizarCatalogo();
}

function renderizarCatalogo() {
    const grid = document.getElementById('productosGrid');

    const filtrados = productosActuales.filter(p => {
        const coincideCat = categoriaActiva === 'Todas' || p.categoria === categoriaActiva;
        const coincideTexto = !textoBusqueda ||
            p.nombre_producto.toLowerCase().includes(textoBusqueda) ||
            (p.marca && p.marca.toLowerCase().includes(textoBusqueda));
        return coincideCat && coincideTexto;
    });

    if (filtrados.length === 0) {
        grid.innerHTML = `
            <div class="card" style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; color: var(--text-muted);">
                No se encontraron productos con los filtros seleccionados.
            </div>
        `;
        return;
    }

    grid.innerHTML = filtrados.map(p => {
        const stock = Number(p.existencia_actual ?? p.stock ?? 0);
        let stockClase = 'ok';
        let stockTexto = `${stock} disponibles`;

        if (stock === 0) {
            stockClase = 'out';
            stockTexto = 'Agotado';
        } else if (stock <= 5) {
            stockClase = 'low';
            stockTexto = `¡Últimas ${stock} uds.!`;
        }

        return `
            <div class="producto-card">
                <img src="${p.imagen_url || 'img/laptop.svg'}" alt="${p.nombre_producto}">
                <div class="producto-meta">
                    <span class="badge">${p.categoria}</span>
                    <span class="producto-marca">${p.marca || 'InteliPro'}</span>
                </div>
                <h4>${p.nombre_producto}</h4>
                <div class="producto-footer">
                    <div class="precio-row">
                        <span class="precio-tag">${formatoMoneda(p.precio_actual)}</span>
                        <span class="stock-pill ${stockClase}">${stockTexto}</span>
                    </div>
                    <button type="button" class="btn btn-primary" onclick="agregarAlCarrito(${p._id})" ${stock === 0 ? 'disabled' : ''}>
                        ${stock === 0 ? 'Sin Existencias' : 'Agregar al Carrito'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function agregarAlCarrito(idProducto) {
    const prod = productosActuales.find(p => p._id === idProducto);
    if (!prod) return;

    const stockMax = Number(prod.existencia_actual ?? prod.stock ?? 0);
    const existente = carrito.find(item => item.id_producto === idProducto);

    if (existente) {
        if (existente.cantidad >= stockMax) {
            alert(`Stock máximo alcanzado (${stockMax} unidades disponibles en esta sucursal).`);
            return;
        }
        existente.cantidad += 1;
    } else {
        if (stockMax <= 0) return;
        carrito.push({
            id_producto: prod._id,
            nombre_producto: prod.nombre_producto,
            precio_unitario: Number(prod.precio_actual),
            cantidad: 1,
            stock_max: stockMax
        });
    }

    renderizarCarrito();
}

function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id_producto !== idProducto);
    renderizarCarrito();
}

function renderizarCarrito() {
    const contenedor = document.getElementById('carritoItems');
    const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    document.getElementById('contadorCarrito').textContent = `${totalUnidades} ${totalUnidades === 1 ? 'artículo' : 'artículos'}`;

    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <div style="text-align: center; padding: 2rem 0.5rem; color: var(--text-muted); font-size: 0.88rem;">
                Tu carrito está vacío.<br>Selecciona productos del catálogo para comenzar.
            </div>
        `;
        document.getElementById('carritoSubtotal').textContent = '$0.00';
        document.getElementById('carritoImpuesto').textContent = '$0.00';
        document.getElementById('carritoTotal').textContent = '$0.00';
        document.getElementById('btnAbrirPago').disabled = true;
        return;
    }

    contenedor.innerHTML = carrito.map(item => `
        <div class="carrito-item">
            <div style="flex: 1;">
                <strong style="display: block; color: var(--text-main);">${item.nombre_producto}</strong>
                <span style="color: var(--text-muted); font-size: 0.8rem;">
                    ${item.cantidad} × ${formatoMoneda(item.precio_unitario)}
                </span>
            </div>
            <div style="text-align: right;">
                <strong style="display: block; margin-bottom: 0.2rem;">${formatoMoneda(item.cantidad * item.precio_unitario)}</strong>
                <button type="button" class="btn btn-danger" onclick="eliminarDelCarrito(${item.id_producto})">Quitar</button>
            </div>
        </div>
    `).join('');

    const subtotal = carrito.reduce((acc, item) => acc + (item.cantidad * item.precio_unitario), 0);
    const impuesto = Math.round(subtotal * 0.043 * 100) / 100;
    const total = subtotal + impuesto;

    document.getElementById('carritoSubtotal').textContent = formatoMoneda(subtotal);
    document.getElementById('carritoImpuesto').textContent = formatoMoneda(impuesto);
    document.getElementById('carritoTotal').textContent = formatoMoneda(total);
    document.getElementById('btnAbrirPago').disabled = false;
}

function abrirModalPago() {
    document.getElementById('pagoTotalResumen').textContent = document.getElementById('carritoTotal').textContent;
    document.getElementById('modalPago').classList.remove('hidden');
}

function cerrarModalPago() {
    document.getElementById('modalPago').classList.add('hidden');
}

function llenarTarjetaPrueba() {
    document.getElementById('tarjetaTitular').value = usuario.nombre || 'Manuel Alejandro Tavares';
    document.getElementById('tarjetaNumero').value = '4532 8910 4421 7788';
    document.getElementById('tarjetaExp').value = '09/29';
    document.getElementById('tarjetaCvv').value = '418';
}

document.getElementById('formPago').addEventListener('submit', async (e) => {
    e.preventDefault();

    const btnPagar = document.getElementById('btnConfirmarPago');
    btnPagar.disabled = true;
    btnPagar.textContent = 'Procesando...';

    const idTienda = parseInt(document.getElementById('tiendaSelect').value);
    const titular = document.getElementById('tarjetaTitular').value.trim();
    const numero = document.getElementById('tarjetaNumero').value.replace(/\s+/g, '');
    const expiracion = document.getElementById('tarjetaExp').value.trim();
    const cvv = document.getElementById('tarjetaCvv').value.trim();

    try {
        const res = await fetch('/api/ventas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                cliente: { id: usuario.id, nombre: usuario.nombre },
                id_tienda: idTienda,
                items: carrito.map(i => ({ id_producto: i.id_producto, cantidad: i.cantidad })),
                tarjeta: { titular, numero, expiracion, cvv }
            })
        });

        const data = await res.json();

        if (!res.ok || !data.ok) {
            alert(data.mensaje || 'No se pudo procesar la compra.');
            btnPagar.disabled = false;
            btnPagar.textContent = 'Confirmar y Pagar';
            return;
        }

        cerrarModalPago();
        document.getElementById('formPago').reset();
        mostrarComprobante(data.venta || data);

        carrito = [];
        renderizarCarrito();
        await cargarProductosSucursal();
    } catch (error) {
        alert('Error de comunicación con el servidor.');
    } finally {
        btnPagar.disabled = false;
        btnPagar.textContent = 'Confirmar y Pagar';
    }
});

function mostrarComprobante(venta) {
    const folio = venta._id || venta.folio || 'N/A';
    const sucursal = venta.tienda?.nombre || document.getElementById('tiendaSelect').selectedOptions[0]?.text || '';
    const formaPago = venta.forma_pago || 'Tarjeta Autorizada';
    const detalles = venta.detalle || [];

    const filasDetalle = detalles.map(d => `
        <div style="display: flex; justify-content: space-between; padding: 0.35rem 0; border-bottom: 1px dotted var(--border-strong);">
            <span>${d.cantidad} × ${d.nombre_producto}</span>
            <strong>${formatoMoneda(d.subtotal)}</strong>
        </div>
    `).join('');

    document.getElementById('ticketContenido').innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
            <span style="color: var(--text-muted);">Folio Operación:</span>
            <strong style="font-family: Consolas, monospace; font-size: 0.95rem;">#${folio}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
            <span style="color: var(--text-muted);">Cliente:</span>
            <strong>${usuario.nombre}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
            <span style="color: var(--text-muted);">Sucursal:</span>
            <strong>${sucursal}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.85rem;">
            <span style="color: var(--text-muted);">Método de Pago:</span>
            <strong>${formaPago}</strong>
        </div>

        <div style="border-top: 1px solid var(--border-strong); padding-top: 0.65rem; margin-bottom: 0.75rem;">
            ${filasDetalle}
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
            <span>Subtotal:</span>
            <span>${formatoMoneda(venta.subtotal)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Impuesto (4.3%):</span>
            <span>${formatoMoneda(venta.impuesto_aplicado)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 1.08rem; font-weight: 800; color: var(--primary-dark); padding-top: 0.45rem; border-top: 1.5px solid var(--border-strong);">
            <span>TOTAL PAGADO:</span>
            <span>${formatoMoneda(venta.monto_total)}</span>
        </div>
    `;

    document.getElementById('modalTicket').classList.remove('hidden');
}

function cerrarModalTicket() {
    document.getElementById('modalTicket').classList.add('hidden');
}

inicializarTienda();