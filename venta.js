// Clave para almacenar las ventas en localStorage
const SALES_STORAGE_KEY = 'maher_sales_data';

// Elementos del DOM
const productsList = document.getElementById('products-list');
const moneyDetails = document.getElementById('money-details');
const buyersList = document.getElementById('buyers-list');
const emptyProducts = document.getElementById('empty-products');
const emptyMoney = document.getElementById('empty-money');
const emptyBuyers = document.getElementById('empty-buyers');
const clearSalesBtn = document.getElementById('clear-sales');
const exportDataBtn = document.getElementById('export-data');
const simulateSaleBtn = document.getElementById('simulate-sale');

// Elementos de estadísticas
const totalProductsElement = document.getElementById('total-products');
const uniqueProductsElement = document.getElementById('unique-products');
const totalSalesElement = document.getElementById('total-sales');
const averageSaleElement = document.getElementById('average-sale');
const uniqueBuyersElement = document.getElementById('unique-buyers');
const todaySalesElement = document.getElementById('today-sales');

// Elementos de resumen
const totalTransactionsElement = document.getElementById('total-transactions');
const totalRevenueElement = document.getElementById('total-revenue');
const totalCustomersElement = document.getElementById('total-customers');
const avgTransactionElement = document.getElementById('avg-transaction');

// Cargar ventas al iniciar
document.addEventListener('DOMContentLoaded', function() {
    loadSalesData();
    
    // Event listeners
    clearSalesBtn.addEventListener('click', clearAllSales);
    exportDataBtn.addEventListener('click', exportSalesData);
    simulateSaleBtn.addEventListener('click', simulateSale);
    
    // Escuchar eventos de nuevas ventas desde el carrito
    window.addEventListener('storage', function(e) {
        if (e.key === SALES_STORAGE_KEY) {
            loadSalesData();
        }
    });
});

// Función para cargar y mostrar los datos de ventas
function loadSalesData() {
    const sales = getSalesData();
    
    // Actualizar todas las secciones
    updateProductsSection(sales);
    updateMoneySection(sales);
    updateBuyersSection(sales);
    updateStatistics(sales);
    updateSummary(sales);
}

// Función para obtener los datos de ventas
function getSalesData() {
    const salesJSON = localStorage.getItem(SALES_STORAGE_KEY);
    return salesJSON ? JSON.parse(salesJSON) : [];
}

// Función para actualizar la sección de productos
function updateProductsSection(sales) {
    productsList.innerHTML = '';
    
    if (sales.length === 0) {
        emptyProducts.classList.remove('hidden');
        return;
    }
    
    emptyProducts.classList.add('hidden');
    
    // Recolectar todos los productos vendidos
    const allProducts = [];
    sales.forEach(sale => {
        if (sale.products && sale.products.length > 0) {
            sale.products.forEach(product => {
                allProducts.push({
                    ...product,
                    saleDate: sale.saleDate,
                    buyer: sale.buyerInfo
                });
            });
        }
    });
    
    // Mostrar productos (máximo 20)
    const displayProducts = allProducts.slice(-20).reverse();
    
    displayProducts.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        productItem.innerHTML = `
            <div class="product-name">${product.name}</div>
            <div class="product-details">
                <span class="product-price">$${parseInt(product.price).toLocaleString()}</span>
                <span>${formatDate(product.saleDate)}</span>
            </div>
        `;
        productsList.appendChild(productItem);
    });
}

// Función para actualizar la sección de dinero
function updateMoneySection(sales) {
    moneyDetails.innerHTML = '';
    
    if (sales.length === 0) {
        emptyMoney.classList.remove('hidden');
        return;
    }
    
    emptyMoney.classList.add('hidden');
    
    // Mostrar transacciones (máximo 15)
    const displaySales = sales.slice(-15).reverse();
    
    displaySales.forEach(sale => {
        const moneyItem = document.createElement('div');
        moneyItem.className = 'money-item';
        moneyItem.innerHTML = `
            <div class="sale-amount">$${parseInt(sale.totalAmount).toLocaleString()}</div>
            <div class="sale-info">
                <span>${sale.buyerInfo.firstName} ${sale.buyerInfo.lastName}</span>
                <span>${formatDateTime(sale.saleDate)}</span>
            </div>
        `;
        moneyDetails.appendChild(moneyItem);
    });
}

// Función para actualizar la sección de compradores
function updateBuyersSection(sales) {
    buyersList.innerHTML = '';
    
    if (sales.length === 0) {
        emptyBuyers.classList.remove('hidden');
        return;
    }
    
    emptyBuyers.classList.add('hidden');
    
    // Mostrar compradores (máximo 10)
    const displayBuyers = sales.slice(-10).reverse();
    
    displayBuyers.forEach(sale => {
        const buyerItem = document.createElement('div');
        buyerItem.className = 'buyer-item';
        
        const productsList = sale.products ? sale.products.map(p => p.name).join(', ') : 'Productos no especificados';
        
        buyerItem.innerHTML = `
            <div class="buyer-name">${sale.buyerInfo.firstName} ${sale.buyerInfo.lastName}</div>
            <div class="buyer-contact">📧 ${sale.buyerInfo.email} | 📱 ${sale.buyerInfo.phone}</div>
            <div class="buyer-address">📍 ${sale.buyerInfo.city}, ${sale.buyerInfo.neighborhood}</div>
            <div class="buyer-products">🛍️ ${productsList}</div>
        `;
        buyersList.appendChild(buyerItem);
    });
}

// Función para actualizar estadísticas
function updateStatistics(sales) {
    if (sales.length === 0) {
        resetStatistics();
        return;
    }
    
    // Productos
    const allProducts = sales.flatMap(sale => sale.products || []);
    totalProductsElement.textContent = allProducts.length;
    
    const uniqueProductNames = new Set(allProducts.map(p => p.name));
    uniqueProductsElement.textContent = uniqueProductNames.size;
    
    // Dinero
    const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.totalAmount || 0), 0);
    totalSalesElement.textContent = `$${totalSales.toLocaleString()}`;
    
    const averageSale = totalSales / sales.length;
    averageSaleElement.textContent = `$${averageSale.toFixed(2)}`;
    
    // Compradores
    const uniqueBuyers = new Set(sales.map(sale => `${sale.buyerInfo.email}`));
    uniqueBuyersElement.textContent = uniqueBuyers.size;
    
    // Ventas de hoy
    const today = new Date().toDateString();
    const todaySales = sales.filter(sale => new Date(sale.saleDate).toDateString() === today);
    todaySalesElement.textContent = todaySales.length;
}

// Función para actualizar el resumen general
function updateSummary(sales) {
    if (sales.length === 0) {
        resetSummary();
        return;
    }
    
    // Transacciones totales
    totalTransactionsElement.textContent = sales.length;
    
    // Ingresos totales
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.totalAmount || 0), 0);
    totalRevenueElement.textContent = `$${totalRevenue.toLocaleString()}`;
    
    // Clientes únicos
    const uniqueCustomers = new Set(sales.map(sale => sale.buyerInfo.email));
    totalCustomersElement.textContent = uniqueCustomers.size;
    
    // Ticket promedio
    const avgTransaction = totalRevenue / sales.length;
    avgTransactionElement.textContent = `$${avgTransaction.toFixed(2)}`;
}

// Función para resetear estadísticas
function resetStatistics() {
    totalProductsElement.textContent = '0';
    uniqueProductsElement.textContent = '0';
    totalSalesElement.textContent = '$0';
    averageSaleElement.textContent = '$0';
    uniqueBuyersElement.textContent = '0';
    todaySalesElement.textContent = '0';
}

// Función para resetear resumen
function resetSummary() {
    totalTransactionsElement.textContent = '0';
    totalRevenueElement.textContent = '$0';
    totalCustomersElement.textContent = '0';
    avgTransactionElement.textContent = '$0';
}

// Función para formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
}

// Función para formatear fecha y hora
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Función para limpiar todas las ventas
function clearAllSales() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los registros de ventas? Esta acción no se puede deshacer.')) {
        localStorage.removeItem(SALES_STORAGE_KEY);
        loadSalesData();
        showNotification('Todos los registros de ventas han sido eliminados', 'success');
    }
}

// Función para exportar datos
function exportSalesData() {
    const sales = getSalesData();
    
    if (sales.length === 0) {
        showNotification('No hay datos para exportar', 'error');
        return;
    }
    
    const csvContent = convertToCSV(sales);
    downloadCSV(csvContent, 'ventas_maher.csv');
    showNotification('Datos exportados correctamente', 'success');
}

// Función para convertir datos a CSV
function convertToCSV(sales) {
    const headers = ['Fecha', 'Cliente', 'Email', 'Teléfono', 'Productos', 'Total', 'Ciudad', 'Dirección'];
    const csvRows = [headers.join(',')];
    
    sales.forEach(sale => {
        const products = sale.products ? sale.products.map(p => `${p.name} ($${p.price})`).join('; ') : '';
        const row = [
            formatDateTime(sale.saleDate),
            `${sale.buyerInfo.firstName} ${sale.buyerInfo.lastName}`,
            sale.buyerInfo.email,
            sale.buyerInfo.phone,
            `"${products}"`,
            sale.totalAmount,
            sale.buyerInfo.city,
            `"${sale.buyerInfo.address}"`
        ];
        csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
}

// Función para descargar CSV
function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Función para simular una venta (para pruebas)
function simulateSale() {
    const sampleProducts = [
        { id: '1', name: 'Camiseta Básica', price: '25000', quantity: 1 },
        { id: '2', name: 'Jeans Clásico', price: '89000', quantity: 1 }
    ];
    
    const sampleBuyer = {
        firstName: 'Cliente',
        lastName: 'Ejemplo',
        email: 'cliente@ejemplo.com',
        phone: '3001234567',
        city: 'Bogotá',
        neighborhood: 'Chapinero',
        address: 'Carrera 123 #45-67'
    };
    
    const saleData = {
        saleDate: new Date().toISOString(),
        products: sampleProducts,
        buyerInfo: sampleBuyer,
        totalAmount: '114000'
    };
    
    const sales = getSalesData();
    sales.push(saleData);
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(sales));
    
    loadSalesData();
    showNotification('Venta de prueba agregada correctamente', 'success');
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#087c23a1' : '#dc3545'};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Agregar estilos para las animaciones de notificación
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .hidden {
        display: none !important;
    }
`;
document.head.appendChild(notificationStyles);
// En admin-ventas.js, modifica la función addNewSale
function addNewSale(saleData) {
    // ... código existente para crear nueva venta ...
    
    // Después de guardar la venta, actualizar el inventario
    if (typeof updateInventoryFromSale === 'function') {
        updateInventoryFromSale(newSale);
    } else {
        // Si la función no está disponible (página de ventas separada),
        // guardar en localStorage para sincronizar después
        let pendingInventoryUpdates = JSON.parse(localStorage.getItem('maherPendingInventoryUpdates') || '[]');
        pendingInventoryUpdates.push(newSale);
        localStorage.setItem('maherPendingInventoryUpdates', JSON.stringify(pendingInventoryUpdates));
    }
    
    return newId;
}

// Función para procesar actualizaciones pendientes del inventario
function processPendingInventoryUpdates() {
    const pendingUpdates = JSON.parse(localStorage.getItem('maherPendingInventoryUpdates') || '[]');
    
    if (pendingUpdates.length > 0 && typeof updateInventoryFromSale === 'function') {
        pendingUpdates.forEach(sale => {
            updateInventoryFromSale(sale);
        });
        
        // Limpiar las actualizaciones pendientes
        localStorage.removeItem('maherPendingInventoryUpdates');
    }
}

// Llamar esta función cuando se cargue la página de inventario
// Agregar esto al DOMContentLoaded de inventario.js
document.addEventListener('DOMContentLoaded', function() {
    // ... código existente ...
    
    // Procesar actualizaciones pendientes
    processPendingInventoryUpdates();
});
// En tu carrito, cuando se complete una venta:
function completeSale() {
    // ... tu código actual ...
    
    // Llamar a sincronización automáticamente
    if (typeof syncWithSales === 'function') {
        syncWithSales();
    }
}
// Función para registrar ventas en el inventario (AGREGAR ESTO AL FINAL DE venta.js)
function registrarVentaEnInventario(producto, cantidad, precio, cliente = '') {
    // Obtener ventas existentes
    let ventasRecientes = localStorage.getItem('ventas-recientes-maher');
    ventasRecientes = ventasRecientes ? JSON.parse(ventasRecientes) : [];
    
    // Agregar nueva venta
    const nuevaVenta = {
        producto: producto,
        cantidad: parseInt(cantidad),
        precio: parseFloat(precio),
        cliente: cliente,
        fecha: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    ventasRecientes.push(nuevaVenta);
    
    // Guardar en localStorage (máximo 100 ventas)
    if (ventasRecientes.length > 100) {
        ventasRecientes = ventasRecientes.slice(-100);
    }
    
    localStorage.setItem('ventas-recientes-maher', JSON.stringify(ventasRecientes));
    
    console.log(`✅ Venta registrada en inventario: ${cantidad} ${producto} - $${precio}`);
    return nuevaVenta;
}

// Ejemplo de cómo usar cuando se confirma una venta:
function confirmarVenta() {
    const producto = "Conjunto negro Amiri"; // Obtener del formulario
    const cantidad = 2; // Obtener del formulario
    const precio = 120000; // Obtener del formulario
    const cliente = "Juan Pérez"; // Obtener del formulario
    
    // Registrar la venta en el inventario
    const ventaRegistrada = registrarVentaEnInventario(producto, cantidad, precio, cliente);
    
    // Aquí continúa tu lógica normal de ventas
    console.log("Venta confirmada:", ventaRegistrada);
    
    // Mostrar confirmación al usuario
    alert(`✅ Venta registrada:\n${cantidad} ${producto}\nCliente: ${cliente}\nTotal: $${precio}`);
}