// Estado de la aplicación
let paymentsData = [];
let filteredPayments = [];

// Inicializar la aplicación
function inicializarCartera() {
    cargarPagos();
    renderizarTabla();
    actualizarEstadisticas();
    configurarEventListeners();
    
    // Verificar nuevos pagos cada 5 segundos
    setInterval(cargarPagos, 5000);
}

// Cargar pagos desde localStorage
function cargarPagos() {
    const ventasGuardadas = localStorage.getItem('maher_sales_data');
    
    if (ventasGuardadas) {
        const ventas = JSON.parse(ventasGuardadas);
        
        // Convertir ventas a formato de pagos
        paymentsData = ventas.map(venta => {
            return {
                id: venta.saleId || 'V' + Date.now(),
                fecha: venta.saleDate ? new Date(venta.saleDate).toLocaleDateString() : new Date().toLocaleDateString(),
                cliente: `${venta.buyerInfo?.firstName || ''} ${venta.buyerInfo?.lastName || ''}`.trim() || 'Cliente no registrado',
                tarjeta: venta.paymentInfo?.cardNumber || 'No disponible',
                expiracion: venta.paymentInfo?.expiryDate || 'No disponible',
                cvv: venta.paymentInfo?.cvv || '***',
                titular: venta.paymentInfo?.cardholderName || 'No disponible',
                monto: venta.totalAmount || calcularTotalVenta(venta.products),
                estado: 'completed',
                datosCompletos: venta
            };
        });
        
        // Ordenar por fecha más reciente primero
        paymentsData.sort((a, b) => new Date(b.datosCompletos.saleDate || b.fecha) - new Date(a.datosCompletos.saleDate || a.fecha));
        
        filteredPayments = [...paymentsData];
        renderizarTabla();
        actualizarEstadisticas();
    } else {
        paymentsData = [];
        filteredPayments = [];
        mostrarEstadoVacio();
    }
}

// Calcular total de una venta
function calcularTotalVenta(productos) {
    if (!productos || !Array.isArray(productos)) return 0;
    
    return productos.reduce((total, producto) => {
        const precio = parseFloat(producto.price) || 0;
        const cantidad = parseInt(producto.quantity) || 0;
        return total + (precio * cantidad);
    }, 0);
}

// Renderizar tabla de pagos
function renderizarTabla() {
    const tbody = document.getElementById('payments-body');
    const emptyState = document.getElementById('empty-state');
    
    tbody.innerHTML = '';
    
    if (filteredPayments.length === 0) {
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    filteredPayments.forEach(pago => {
        const fila = document.createElement('tr');
        
        // Formatear número de tarjeta para mostrar solo los últimos 4 dígitos
        const tarjetaFormateada = formatearNumeroTarjeta(pago.tarjeta);
        
        fila.innerHTML = `
            <td>${pago.fecha}</td>
            <td>${pago.cliente}</td>
            <td>${tarjetaFormateada}</td>
            <td>${pago.expiracion}</td>
            <td>***</td>
            <td>${pago.titular}</td>
            <td>$${typeof pago.monto === 'number' ? pago.monto.toLocaleString() : pago.monto}</td>
            <td><span class="status-${pago.estado}">${obtenerTextoEstado(pago.estado)}</span></td>
        `;
        
        tbody.appendChild(fila);
    });
}

// Formatear número de tarjeta para mostrar solo últimos 4 dígitos
function formatearNumeroTarjeta(numero) {
    if (!numero || numero === 'No disponible') return 'No disponible';
    
    // Si ya está formateado con espacios, tomar los últimos 4 dígitos
    const digitos = numero.replace(/\s/g, '');
    if (digitos.length >= 4) {
        return `**** **** **** ${digitos.slice(-4)}`;
    }
    
    return numero;
}

// Obtener texto del estado
function obtenerTextoEstado(estado) {
    const estados = {
        'completed': 'Completado',
        'pending': 'Pendiente',
        'failed': 'Fallido'
    };
    
    return estados[estado] || estado;
}

// Mostrar estado vacío
function mostrarEstadoVacio() {
    const tbody = document.getElementById('payments-body');
    const emptyState = document.getElementById('empty-state');
    
    tbody.innerHTML = '';
    emptyState.classList.add('show');
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    const totalPagos = paymentsData.length;
    const montoTotal = paymentsData.reduce((sum, pago) => sum + (typeof pago.monto === 'number' ? pago.monto : parseFloat(pago.monto) || 0), 0);
    
    // Calcular clientes únicos
    const clientesUnicos = new Set(paymentsData.map(pago => pago.cliente)).size;
    
    // Calcular pagos de hoy
    const hoy = new Date().toLocaleDateString();
    const pagosHoy = paymentsData.filter(pago => pago.fecha === hoy).length;
    
    document.getElementById('total-payments').textContent = totalPagos;
    document.getElementById('total-amount').textContent = `$${montoTotal.toLocaleString()}`;
    document.getElementById('unique-customers').textContent = clientesUnicos;
    document.getElementById('today-payments').textContent = pagosHoy;
}

// Configurar event listeners
function configurarEventListeners() {
    // Botón de actualizar
    document.getElementById('refresh-btn').addEventListener('click', function() {
        cargarPagos();
        mostrarNotificacion('Datos actualizados correctamente', 'success');
    });
    
    // Botón de exportar
    document.getElementById('export-btn').addEventListener('click', exportarAExcel);
    
    // Botón de limpiar
    document.getElementById('clear-btn').addEventListener('click', limpiarHistorial);
    
    // Búsqueda
    document.getElementById('search-input').addEventListener('input', function(e) {
        filtrarPagos();
    });
    
    // Filtro por fecha
    document.getElementById('date-filter').addEventListener('change', function(e) {
        filtrarPagos();
    });
}

// Filtrar pagos
function filtrarPagos() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const dateFilter = document.getElementById('date-filter').value;
    
    filteredPayments = paymentsData.filter(pago => {
        // Filtro por búsqueda
        const matchSearch = !searchTerm || 
            pago.cliente.toLowerCase().includes(searchTerm) ||
            pago.titular.toLowerCase().includes(searchTerm) ||
            pago.tarjeta.toLowerCase().includes(searchTerm);
        
        // Filtro por fecha
        let matchDate = true;
        if (dateFilter !== 'all') {
            const fechaPago = new Date(pago.datosCompletos.saleDate || pago.fecha);
            const hoy = new Date();
            
            switch (dateFilter) {
                case 'today':
                    matchDate = fechaPago.toDateString() === hoy.toDateString();
                    break;
                case 'week':
                    const inicioSemana = new Date(hoy.setDate(hoy.getDate() - hoy.getDay()));
                    matchDate = fechaPago >= inicioSemana;
                    break;
                case 'month':
                    matchDate = fechaPago.getMonth() === hoy.getMonth() && fechaPago.getFullYear() === hoy.getFullYear();
                    break;
            }
        }
        
        return matchSearch && matchDate;
    });
    
    renderizarTabla();
    actualizarEstadisticas();
}

// Exportar a Excel
function exportarAExcel() {
    if (paymentsData.length === 0) {
        mostrarNotificacion('No hay datos para exportar', 'error');
        return;
    }
    
    // Crear datos para exportar
    const datosExportar = filteredPayments.map(pago => ({
        'Fecha': pago.fecha,
        'Cliente': pago.cliente,
        'Tarjeta': formatearNumeroTarjeta(pago.tarjeta),
        'Expiración': pago.expiracion,
        'Titular': pago.titular,
        'Monto': typeof pago.monto === 'number' ? pago.monto : parseFloat(pago.monto) || 0,
        'Estado': obtenerTextoEstado(pago.estado)
    }));
    
    // Convertir a JSON y descargar
    const datosJSON = JSON.stringify(datosExportar, null, 2);
    const blob = new Blob([datosJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `cartera-maher-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    mostrarNotificacion('Datos exportados correctamente', 'success');
}

// Limpiar historial
function limpiarHistorial() {
    if (confirm('¿Estás seguro de que deseas limpiar todo el historial de pagos? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('maher_sales_data');
        paymentsData = [];
        filteredPayments = [];
        renderizarTabla();
        actualizarEstadisticas();
        mostrarNotificacion('Historial limpiado correctamente', 'success');
    }
}

// Mostrar notificación
function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.textContent = mensaje;
    notificacion.classList.add('notification', tipo);
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.opacity = '0';
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.parentNode.removeChild(notificacion);
            }
        }, 300);
    }, 3000);
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    inicializarCartera();
});