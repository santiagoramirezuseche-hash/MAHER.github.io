document.addEventListener('DOMContentLoaded', function() {
    const cartItemsContainer = document.getElementById('cart-items');
    const totalAmountElement = document.getElementById('total-amount');
    const checkoutBtn = document.getElementById('checkout-btn');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const confirmationModal = document.getElementById('confirmation-modal');
    const closeBtn = document.querySelector('.close-btn');
    const closeConfirmationBtn = document.getElementById('close-confirmation');
    const checkoutForm = document.getElementById('checkout-form');
    
    // Cargar y mostrar los productos del carrito
    loadCartItems();
    
    // Evento para el botón de proceder al pago
    checkoutBtn.addEventListener('click', function() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (cart.length === 0) {
            alert('Tu carrito está vacío. Agrega productos antes de proceder al pago.');
            return;
        }
        checkoutModal.style.display = 'block';
    });
    
    // Evento para el botón de vaciar carrito
    clearCartBtn.addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
            localStorage.removeItem('cart');
            loadCartItems();
        }
    });
    
    // Cerrar modal de pago al hacer clic en la X
    closeBtn.addEventListener('click', function() {
        checkoutModal.style.display = 'none';
    });
    
    // Cerrar modal de confirmación
    closeConfirmationBtn.addEventListener('click', function() {
        confirmationModal.style.display = 'none';
    });
    
    // Cerrar modales al hacer clic fuera de ellos
    window.addEventListener('click', function(event) {
        if (event.target === checkoutModal) {
            checkoutModal.style.display = 'none';
        }
        if (event.target === confirmationModal) {
            confirmationModal.style.display = 'none';
        }
    });

    // ========== VALIDACIONES DE CAMPOS DE TEXTO (SOLO LETRAS) ==========
    const textFields = ['first-name', 'last-name', 'city', 'neighborhood', 'cardholder-name'];
    textFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', function(e) {
                // Remover cualquier número que se intente escribir
                this.value = this.value.replace(/[0-9]/g, '');
            });
            
            field.addEventListener('keypress', function(e) {
                // Prevenir que se escriban números
                const char = String.fromCharCode(e.keyCode || e.which);
                if (/[0-9]/.test(char)) {
                    e.preventDefault();
                }
            });
        }
    });

    // ========== VALIDACIONES DE CAMPOS NUMÉRICOS (SOLO NÚMEROS) ==========
    const numberFields = ['postal-code', 'phone'];
    numberFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', function(e) {
                // Remover cualquier letra que se intente escribir
                this.value = this.value.replace(/[^0-9]/g, '');
            });
            
            field.addEventListener('keypress', function(e) {
                // Prevenir que se escriban letras
                const char = String.fromCharCode(e.keyCode || e.which);
                if (/[^0-9]/.test(char)) {
                    e.preventDefault();
                }
            });
        }
    });

    // ========== VALIDACIONES PARA CAMPOS DE TARJETA ==========

    // Campo de número de tarjeta (16 dígitos con separación cada 4)
    const cardNumberField = document.getElementById('card-number');
    if (cardNumberField) {
        cardNumberField.addEventListener('input', function(e) {
            // Remover cualquier caracter que no sea número
            let value = this.value.replace(/\D/g, '');
            
            // Limitar a 16 dígitos
            value = value.substring(0, 16);
            
            // Agrupar cada 4 dígitos con espacios
            let formattedValue = '';
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) {
                    formattedValue += ' ';
                }
                formattedValue += value[i];
            }
            
            this.value = formattedValue;
        });
        
        cardNumberField.addEventListener('keypress', function(e) {
            // Prevenir que se escriban letras
            const char = String.fromCharCode(e.keyCode || e.which);
            if (/[^0-9]/.test(char)) {
                e.preventDefault();
            }
        });
    }

    // Campo de fecha de expiración (MM/AA)
    const expiryDateField = document.getElementById('expiry-date');
    if (expiryDateField) {
        expiryDateField.addEventListener('input', function(e) {
            // Remover cualquier caracter que no sea número
            let value = this.value.replace(/\D/g, '');
            
            // Limitar a 4 dígitos
            value = value.substring(0, 4);
            
            // Formatear como MM/AA
            if (value.length >= 2) {
                this.value = value.substring(0, 2) + '/' + value.substring(2, 4);
            } else {
                this.value = value;
            }
        });
        
        expiryDateField.addEventListener('keypress', function(e) {
            // Prevenir que se escriban letras
            const char = String.fromCharCode(e.keyCode || e.which);
            if (/[^0-9]/.test(char)) {
                e.preventDefault();
            }
        });
    }

    // Campo de CVV (3 dígitos)
    const cvvField = document.getElementById('cvv');
    if (cvvField) {
        cvvField.addEventListener('input', function(e) {
            // Remover cualquier caracter que no sea número y limitar a 3 dígitos
            this.value = this.value.replace(/\D/g, '').substring(0, 3);
        });
        
        cvvField.addEventListener('keypress', function(e) {
            // Prevenir que se escriban letras
            const char = String.fromCharCode(e.keyCode || e.which);
            if (/[^0-9]/.test(char)) {
                e.preventDefault();
            }
        });
    }
    
    // Validar formulario y procesar pedido
    checkoutForm.addEventListener('submit', function(event) {
        event.preventDefault();
        
        // Validar que al menos una talla esté seleccionada
        const jacketSize = document.getElementById('jacket-size').value;
        const jeansLadySize = document.getElementById('jeans-lady-size').value;
        const pantsGentlemanSize = document.getElementById('pants-gentleman-size').value;
        
        if (!jacketSize && !jeansLadySize && !pantsGentlemanSize) {
            alert('Por favor, selecciona al menos una talla.');
            return;
        }
        
        // Validar campos de solo letras (nombres y apellidos, ciudad, barrio, nombre del titular)
        const firstName = document.getElementById('first-name');
        const lastName = document.getElementById('last-name');
        const city = document.getElementById('city');
        const neighborhood = document.getElementById('neighborhood');
        const cardholderName = document.getElementById('cardholder-name');
        
        const textFieldsToValidate = [
            { field: firstName, name: 'Nombres' },
            { field: lastName, name: 'Apellidos' },
            { field: city, name: 'Ciudad' },
            { field: neighborhood, name: 'Barrio' },
            { field: cardholderName, name: 'Nombre del Titular' }
        ];
        
        for (let textField of textFieldsToValidate) {
            if (!/^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$/.test(textField.field.value.trim())) {
                alert(`El campo ${textField.name} solo puede contener letras.`);
                textField.field.focus();
                return;
            }
            
            if (textField.field.value.trim() === '') {
                alert(`El campo ${textField.name} es obligatorio.`);
                textField.field.focus();
                return;
            }
        }
        
        // Validar campos de solo números (código postal y teléfono)
        const postalCode = document.getElementById('postal-code');
        const phone = document.getElementById('phone');
        
        const numberFieldsToValidate = [
            { field: postalCode, name: 'Código Postal' },
            { field: phone, name: 'Número de Teléfono' }
        ];
        
        for (let numberField of numberFieldsToValidate) {
            if (!/^[0-9]+$/.test(numberField.field.value)) {
                alert(`El campo ${numberField.name} solo puede contener números.`);
                numberField.field.focus();
                return;
            }
            
            if (numberField.field.value === '') {
                alert(`El campo ${numberField.name} es obligatorio.`);
                numberField.field.focus();
                return;
            }
        }
        
        // Validar dirección
        const address = document.getElementById('address');
        if (address.value.trim() === '') {
            alert('El campo Dirección de la casa es obligatorio.');
            address.focus();
            return;
        }

        // ========== VALIDACIONES DE CAMPOS DE TARJETA ==========
        
        // Validar número de tarjeta (16 dígitos)
        const cardNumber = document.getElementById('card-number');
        const cardNumberDigits = cardNumber.value.replace(/\s/g, '');
        if (cardNumberDigits.length !== 16) {
            alert('El número de tarjeta debe tener exactamente 16 dígitos.');
            cardNumber.focus();
            return;
        }
        
        // Validar fecha de expiración (formato MM/AA y que sea válida)
        const expiryDate = document.getElementById('expiry-date');
        if (!/^\d{2}\/\d{2}$/.test(expiryDate.value)) {
            alert('La fecha de expiración debe tener el formato MM/AA.');
            expiryDate.focus();
            return;
        }
        
        const [month, year] = expiryDate.value.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        const expiryMonth = parseInt(month);
        const expiryYear = parseInt(year);
        
        if (expiryMonth < 1 || expiryMonth > 12) {
            alert('El mes de expiración debe estar entre 01 y 12.');
            expiryDate.focus();
            return;
        }
        
        if (expiryYear < currentYear || (expiryYear === currentYear && expiryMonth < currentMonth)) {
            alert('La tarjeta está expirada.');
            expiryDate.focus();
            return;
        }
        
        // Validar CVV (3 dígitos)
        const cvv = document.getElementById('cvv');
        if (!/^\d{3}$/.test(cvv.value)) {
            alert('El código de seguridad debe tener exactamente 3 dígitos.');
            cvv.focus();
            return;
        }
        
        // Si todo está válido, procesar el pedido
        processOrder();
    });
    
    function loadCartItems() {
        // Obtener carrito del localStorage
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Limpiar contenedor
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <p>Tu carrito está vacío</p>
                    <a href="HOMBRE.html" class="back-link">← Continuar comprando</a>
                </div>
            `;
            totalAmountElement.textContent = '0';
            return;
        }
        
        let totalAmount = 0;
        
        // Generar HTML para cada producto en el carrito
        cart.forEach(item => {
            const itemTotal = parseInt(item.price) * item.quantity;
            totalAmount += itemTotal;
            
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${parseInt(item.price).toLocaleString()}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="remove-btn" data-id="${item.id}">Eliminar</button>
            `;
            
            cartItemsContainer.appendChild(cartItemElement);
        });
        
        // Actualizar total
        totalAmountElement.textContent = totalAmount.toLocaleString();
        
        // Agregar eventos a los botones de cantidad y eliminar
        addCartItemEvents();
    }
    
    function addCartItemEvents() {
        // Botones de aumentar cantidad
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                updateQuantity(productId, 1);
            });
        });
        
        // Botones de disminuir cantidad
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                updateQuantity(productId, -1);
            });
        });
        
        // Campos de entrada de cantidad
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', function() {
                const productId = this.getAttribute('data-id');
                const newQuantity = parseInt(this.value);
                
                if (newQuantity < 1) {
                    this.value = 1;
                    return;
                }
                
                updateQuantity(productId, 0, newQuantity);
            });
        });
        
        // Botones de eliminar
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                removeFromCart(productId);
            });
        });
    }
    
    function updateQuantity(productId, change, newQuantity = null) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const productIndex = cart.findIndex(item => item.id === productId);
        
        if (productIndex !== -1) {
            if (newQuantity !== null) {
                cart[productIndex].quantity = newQuantity;
            } else {
                cart[productIndex].quantity += change;
                
                // Si la cantidad es menor a 1, eliminar producto
                if (cart[productIndex].quantity < 1) {
                    cart.splice(productIndex, 1);
                }
            }
            
            localStorage.setItem('cart', JSON.stringify(cart));
            loadCartItems();
        }
    }
    
    function removeFromCart(productId) {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart = cart.filter(item => item.id !== productId);
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCartItems();
    }
    
    // ========== FUNCIONES PARA INTEGRACIÓN CON PÁGINA DE VENTAS ==========
    
    // Función para obtener la información del carrito actual
    function getCartProducts() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Si el carrito está vacío
        if (cart.length === 0) {
            return [];
        }
        
        // Extraer información de los productos del carrito
        const products = cart.map(item => {
            return {
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image,
                total: parseInt(item.price) * item.quantity
            };
        });
        
        return products;
    }
    
    // Función para obtener el total actual del carrito
    function getCartTotal() {
        return document.getElementById('total-amount').textContent;
    }
    
    // Función para registrar ventas en la página de ventas
    function registerSaleInVentas(products, formData, totalAmount) {
        // Crear objeto de venta
        const saleData = {
            saleId: 'sale_' + Date.now(),
            saleDate: new Date().toISOString(),
            products: products,
            buyerInfo: {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                city: formData.city,
                neighborhood: formData.neighborhood,
                address: formData.address,
                postalCode: formData.postalCode,
                houseDescription: formData.houseDescription
            },
            paymentInfo: {
                cardNumber: formData.cardNumber,
                expiryDate: formData.expiryDate,
                cvv: formData.cvv,
                cardholderName: formData.cardholderName
            },
            sizes: {
                jacketSize: formData.jacketSize,
                jeansLadySize: formData.jeansLadySize,
                pantsGentlemanSize: formData.pantsGentlemanSize
            },
            totalAmount: totalAmount,
            status: 'completada'
        };

        // Guardar en localStorage
        const existingSales = JSON.parse(localStorage.getItem('maher_sales_data') || '[]');
        existingSales.push(saleData);
        
        // Limitar a 1000 ventas máximo
        if (existingSales.length > 1000) {
            existingSales.splice(0, existingSales.length - 1000);
        }
        
        localStorage.setItem('maher_sales_data', JSON.stringify(existingSales));
        
        console.log('Venta registrada con productos del carrito:', saleData);
        
        // Disparar evento para actualizar la página de ventas si está abierta
        window.dispatchEvent(new CustomEvent('saleRegistered'));
    }
    
    // Función para procesar el pedido (ACTUALIZADA)
    function processOrder() {
        // Obtener datos del formulario
        const formData = {
            firstName: document.getElementById('first-name').value,
            lastName: document.getElementById('last-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            city: document.getElementById('city').value,
            neighborhood: document.getElementById('neighborhood').value,
            address: document.getElementById('address').value,
            postalCode: document.getElementById('postal-code').value,
            houseDescription: document.getElementById('house-description').value,
            cardNumber: document.getElementById('card-number').value,
            expiryDate: document.getElementById('expiry-date').value,
            cvv: document.getElementById('cvv').value,
            cardholderName: document.getElementById('cardholder-name').value,
            jacketSize: document.getElementById('jacket-size').value,
            jeansLadySize: document.getElementById('jeans-lady-size').value,
            pantsGentlemanSize: document.getElementById('pants-gentleman-size').value
        };

        // Obtener productos del carrito y total
        const cartProducts = getCartProducts();
        const totalAmount = getCartTotal();
        
        // Registrar la venta en el sistema
        registerSaleInVentas(cartProducts, formData, totalAmount);
        
        // Aquí iría la lógica para enviar los datos del pedido al servidor
        
        // Cerrar el formulario de pago
        checkoutModal.style.display = 'none';
        
        // Mostrar el mensaje de confirmación
        confirmationModal.style.display = 'block';
        
        // Limpiar el formulario
        checkoutForm.reset();
        
        // Opcional: vaciar el carrito después del pedido
        // localStorage.removeItem('cart');
        // loadCartItems();
    }
});
// ========== FUNCIONES PARA ACTUALIZAR EL RESUMEN EN EL FORMULARIO ==========

// Función para actualizar el resumen de productos en el formulario
function updatePurchaseSummary() {
    const purchaseSummary = document.getElementById('purchase-summary');
    const formTotalAmount = document.getElementById('form-total-amount');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Limpiar el resumen
    purchaseSummary.innerHTML = '';
    
    if (cart.length === 0) {
        purchaseSummary.innerHTML = '<div class="empty-cart-message">No hay productos en el carrito</div>';
        formTotalAmount.textContent = '$0';
        return;
    }
    
    let totalAmount = 0;
    
    // Agregar cada producto al resumen
    cart.forEach(item => {
        const itemTotal = parseInt(item.price) * item.quantity;
        totalAmount += itemTotal;
        
        const productItem = document.createElement('div');
        productItem.className = 'product-summary-item';
        productItem.innerHTML = `
            <div class="product-info">
                <div class="product-name-summary">${item.name}</div>
                <div class="product-details-summary">
                    <span class="product-quantity">Cantidad: ${item.quantity}</span>
                    <span class="product-price">$${parseInt(item.price).toLocaleString()} c/u</span>
                </div>
            </div>
            <div class="product-total">
                <span class="product-price">$${itemTotal.toLocaleString()}</span>
            </div>
        `;
        purchaseSummary.appendChild(productItem);
    });
    
    // Actualizar el total
    formTotalAmount.textContent = `$${totalAmount.toLocaleString()}`;
}

// Modificar la función que abre el modal para que actualice el resumen
checkoutBtn.addEventListener('click', function() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Tu carrito está vacío. Agrega productos antes de proceder al pago.');
        return;
    }
    checkoutModal.style.display = 'block';
    // Actualizar el resumen cuando se abre el modal
    updatePurchaseSummary();
});

// También actualizar el resumen cuando se modifique el carrito
function loadCartItems() {
    // ... código existente ...
    
    // Actualizar el resumen del formulario si el modal está abierto
    if (checkoutModal.style.display === 'block') {
        updatePurchaseSummary();
    }
}
// En tu archivo JavaScript del carrito, después de procesar el pago exitosamente
function processOrder(formData, cartItems, totalAmount) {
    // ... tu código existente para procesar el pedido ...
    
    // Preparar datos para la venta
    const saleData = {
        products: cartItems.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: totalAmount,
        customer: {
            firstName: formData['first-name'],
            lastName: formData['last-name'],
            email: formData['email'],
            city: formData['city'],
            neighborhood: formData['neighborhood'],
            address: formData['address'],
            phone: formData['phone']
        },
        sizes: {
            jacket: formData['jacket-size'],
            jeansLady: formData['jeans-lady-size'],
            pantsGentleman: formData['pants-gentleman-size']
        },
        payment: {
            cardNumber: '**** **** **** ' + formData['card-number'].slice(-4),
            expiryDate: formData['expiry-date']
        }
    };
    
    // Guardar la venta
    if (typeof addNewSale === 'function') {
        addNewSale(saleData);
    } else {
        // Si no estamos en el contexto de administración, guardar en localStorage
        let salesData = JSON.parse(localStorage.getItem('maherSalesData') || '[]');
        const newId = 'V' + String(salesData.length + 1).padStart(3, '0');
        
        salesData.unshift({
            id: newId,
            date: new Date().toISOString().split('T')[0],
            ...saleData,
            status: 'completed'
        });
        
        localStorage.setItem('maherSalesData', JSON.stringify(salesData));
    }
    
    // Mostrar confirmación y limpiar carrito
    // ... tu código existente ...
}
// EN TU ARCHIVO DEL CARRITO - FUNCIÓN PARA GUARDAR VENTAS
function guardarVentaYActualizarInventario(carritoItems, datosCliente) {
    console.log('💳 Guardando venta y actualizando inventario...');
    
    // 1. Crear objeto de venta
    const ventaData = {
        id: 'V' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        products: carritoItems.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: carritoItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        customer: datosCliente,
        status: 'completed'
    };
    
    // 2. Guardar la venta en localStorage
    let ventasExistentes = JSON.parse(localStorage.getItem('maherSalesData') || '[]');
    ventasExistentes.push(ventaData);
    localStorage.setItem('maherSalesData', JSON.stringify(ventasExistentes));
    
    console.log('✅ Venta guardada:', ventaData.id);
    console.log('📦 Productos vendidos:', ventaData.products);
    
    // 3. El inventario se actualizará automáticamente cuando se haga clic en "Sincronizar con Ventas"
    
    return ventaData.id;
}

// MODIFICA tu función de completar compra para usar esta función
function completarCompra() {
    // ... tu código existente ...
    
    // Al final, llamar a:
    const idVenta = guardarVentaYActualizarInventario(carritoItems, datosCliente);
    
    // Mostrar confirmación
    alert(`✅ Compra completada - ID de venta: ${idVenta}
    
El inventario se actualizará cuando hagas clic en "Sincronizar con Ventas" en la página de inventario.`);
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
// En carrito.js - Modificar la función processOrder
function processOrder() {
    // ... código existente para obtener datos del formulario ...
    
    // Crear objeto de venta con toda la información
    const saleData = {
        saleId: 'sale_' + Date.now(),
        saleDate: new Date().toISOString(),
        products: getCartProducts(),
        buyerInfo: {
            firstName: document.getElementById('first-name').value,
            lastName: document.getElementById('last-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            city: document.getElementById('city').value,
            neighborhood: document.getElementById('neighborhood').value,
            address: document.getElementById('address').value,
            postalCode: document.getElementById('postal-code').value,
            houseDescription: document.getElementById('house-description').value
        },
        paymentInfo: {
            cardNumber: document.getElementById('card-number').value,
            expiryDate: document.getElementById('expiry-date').value,
            cvv: document.getElementById('cvv').value,
            cardholderName: document.getElementById('cardholder-name').value
        },
        sizes: {
            jacketSize: document.getElementById('jacket-size').value,
            jeansLadySize: document.getElementById('jeans-lady-size').value,
            pantsGentlemanSize: document.getElementById('pants-gentleman-size').value
        },
        totalAmount: getCartTotal().replace('$', ''),
        status: 'completed'
    };

    // Guardar en localStorage
    const existingSales = JSON.parse(localStorage.getItem('maher_sales_data') || '[]');
    existingSales.push(saleData);
    localStorage.setItem('maher_sales_data', JSON.stringify(existingSales));
    
    // ... resto del código para mostrar confirmación y limpiar carrito ...
}