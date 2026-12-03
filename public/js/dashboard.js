const usuario = JSON.parse(sessionStorage.getItem('intelipro_user'));
if (!usuario || usuario.rol === 'cliente') {
    window.location.href = 'index.html';
}

document.getElementById('gerenteBadge').textContent = `${usuario.nombre} (${usuario.rol.toUpperCase()})`;

let chartInstance = null;
let catalogoProductos = [];
let aniosCargados = false;

function cerrarSesion() {
    sessionStorage.removeItem('intelipro_user');
    window.location.href = 'index.html';
}

async function inicializarDashboard() {
    const [resTiendas, resProductos] = await Promise.all([
        fetch('/api/tiendas'),
        fetch('/api/productos?id_tienda=1')
    ]);

    const tiendas = await resTiendas.json();
    catalogoProductos = await resProductos.json();

    const selectTienda = document.getElementById('dashboardTiendaSelect');
    selectTienda.innerHTML = tiendas
        .map(t => `<option value="${t._id}">${t.nombre_sucursal} - Zona ${t.zona_geografica}</option>`)
        .join('');

    const categorias = [...new Set(catalogoProductos.map(p => p.categoria))];
    const selectCategoria = document.getElementById('filtroCategoria');
    selectCategoria.innerHTML = '<option value="">Todas las categorías</option>' +
        categorias.map(c => `<option value="${c}">${c}</option>`).join('');

    actualizarOpcionesProducto('');

    selectTienda.addEventListener('change', cargarEstadisticas);

    selectCategoria.addEventListener('change', () => {
        actualizarOpcionesProducto(selectCategoria.value);
        cargarEstadisticas();
    });

    document.getElementById('filtroProducto').addEventListener('change', cargarEstadisticas);
    document.getElementById('filtroAnio').addEventListener('change', cargarEstadisticas);

    const inputFecha = document.getElementById('filtroFecha');
    inputFecha.addEventListener('change', () => {
        const selectAnio = document.getElementById('filtroAnio');
        if (inputFecha.value) {
            selectAnio.value = '';
            selectAnio.disabled = true;
        } else {
            selectAnio.disabled = false;
        }
        cargarEstadisticas();
    });

    document.getElementById('btnLimpiarFiltros').addEventListener('click', () => {
        selectCategoria.value = '';
        actualizarOpcionesProducto('');
        const selectAnio = document.getElementById('filtroAnio');
        selectAnio.value = '';
        selectAnio.disabled = false;
        inputFecha.value = '';
        cargarEstadisticas();
    });

    await cargarEstadisticas();
}

function actualizarOpcionesProducto(categoriaSeleccionada) {
    const selectProducto = document.getElementById('filtroProducto');
    const valorPrevio = selectProducto.value;

    const filtrados = categoriaSeleccionada
        ? catalogoProductos.filter(p => p.categoria === categoriaSeleccionada)
        : catalogoProductos;

    selectProducto.innerHTML = '<option value="">Todos los productos</option>' +
        filtrados.map(p => `<option value="${p._id}">${p.nombre_producto}</option>`).join('');

    if (filtrados.some(p => String(p._id) === valorPrevio)) {
        selectProducto.value = valorPrevio;
    }
}

async function cargarEstadisticas() {
    const idTienda = document.getElementById('dashboardTiendaSelect').value;
    const categoria = document.getElementById('filtroCategoria').value;
    const idProducto = document.getElementById('filtroProducto').value;
    const anio = document.getElementById('filtroAnio').value;
    const fecha = document.getElementById('filtroFecha').value;

    const params = new URLSearchParams();
    if (categoria) params.append('categoria', categoria);
    if (idProducto) params.append('id_producto', idProducto);
    if (anio) params.append('anio', anio);
    if (fecha) params.append('fecha', fecha);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`/api/dashboard/${idTienda}${queryString}`);
    const data = await res.json();

    if (!data.ok) return;

    if (!aniosCargados && data.aniosDisponibles) {
        const selectAnio = document.getElementById('filtroAnio');
        selectAnio.innerHTML = '<option value="">Todos los años</option>' +
            data.aniosDisponibles.map(a => `<option value="${a}">${a}</option>`).join('');
        aniosCargados = true;
    }

    actualizarEtiquetaFiltros({ categoria, idProducto, anio, fecha });

    const m = data.metricas;
    const formatoMoneda = (val) => `$${(val || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

    document.getElementById('kpiIngresos').textContent = formatoMoneda(m.ingresos_brutos);
    document.getElementById('kpiOperaciones').textContent = m.total_operaciones;
    document.getElementById('kpiComisiones').textContent = formatoMoneda(m.comisiones_totales);
    document.getElementById('kpiImpuestos').textContent = formatoMoneda(m.impuestos_totales);
    document.getElementById('kpiMax').textContent = formatoMoneda(m.venta_maxima);
    document.getElementById('kpiMin').textContent = formatoMoneda(m.venta_minima);

    const tbody = document.getElementById('tablaProductosBody');
    if (data.topProductos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="padding: 1.2rem 0; text-align: center; color: var(--text-muted);">
                    No se encontraron ventas con los filtros seleccionados.
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = data.topProductos.map(p => `
            <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 0.65rem 0; font-weight: 600;">${p._id}</td>
                <td><span class="badge" style="margin: 0;">${p.categoria}</span></td>
                <td>${p.unidades_vendidas} uds.</td>
                <td style="color: var(--success-dark); font-weight: 700;">${formatoMoneda(p.total_generado)}</td>
            </tr>
        `).join('');
    }

    renderizarGrafica(data.topProductos);
}

function actualizarEtiquetaFiltros({ categoria, idProducto, anio, fecha }) {
    const tiendaNombre = document.getElementById('dashboardTiendaSelect').selectedOptions[0]?.text || '';
    const partes = [tiendaNombre];

    if (categoria) partes.push(`Categoría: ${categoria}`);
    if (idProducto) {
        const prodNombre = document.getElementById('filtroProducto').selectedOptions[0]?.text;
        partes.push(`Producto: ${prodNombre}`);
    }
    if (fecha) partes.push(`Fecha: ${fecha}`);
    else if (anio) partes.push(`Año: ${anio}`);

    document.getElementById('resumenFiltrosActivos').textContent = `Mostrando resultados para → ${partes.join('  |  ')}`;
}

function renderizarGrafica(productos) {
    const ctx = document.getElementById('graficaProductos').getContext('2d');
    if (chartInstance) {
        chartInstance.destroy();
    }

    const paletaColores = ['#2563eb', '#0ea5e9', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: productos.map(p => p._id),
            datasets: [{
                label: 'Unidades Vendidas',
                data: productos.map(p => p.unidades_vendidas),
                backgroundColor: productos.map((_, i) => paletaColores[i % paletaColores.length]),
                borderRadius: 10,
                borderSkipped: false,
                maxBarThickness: 44
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#0f172a',
                    titleFont: { family: 'Plus Jakarta Sans', size: 13 },
                    bodyFont: { family: 'Inter', size: 12 },
                    padding: 12,
                    cornerRadius: 10
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#64748b', stepSize: 1, font: { family: 'Inter', size: 11 } },
                    grid: { color: '#f1f5f9' },
                    border: { display: false }
                },
                x: {
                    ticks: { color: '#334155', font: { family: 'Inter', size: 11, weight: '500' } },
                    grid: { display: false },
                    border: { display: false }
                }
            }
        }
    });
}

inicializarDashboard();