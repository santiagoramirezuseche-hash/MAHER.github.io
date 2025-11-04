document.addEventListener('DOMContentLoaded', function() {
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    
    addToCartBtn.addEventListener('click', function() {
        // Obtener datos del producto desde los atributos data
        const productId = this.getAttribute('data-product-id');
        const productName = this.getAttribute('data-product-name');
        const productPrice = this.getAttribute('data-product-price');
        const productImage = this.getAttribute('data-product-image');
        
        // Crear objeto producto
        const product = {
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        };
        
        // Agregar producto al carrito
        addToCart(product);
        
        // Mostrar notificación
        showCartNotification();
    });
    
    function addToCart(product) {
        // Obtener carrito actual del localStorage
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        // Verificar si el producto ya está en el carrito
        const existingProductIndex = cart.findIndex(item => item.id === product.id);
        
        if (existingProductIndex !== -1) {
            // Si ya existe, incrementar cantidad
            cart[existingProductIndex].quantity += 1;
        } else {
            // Si no existe, agregar nuevo producto
            cart.push(product);
        }
        
        // Guardar carrito actualizado en localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    function showCartNotification() {
        // Crear elemento de notificación si no existe
        let notification = document.querySelector('.cart-notification');
        
        if (!notification) {
            notification = document.createElement('div');
            notification.className = 'cart-notification';
            notification.textContent = 'Producto agregado al carrito';
            document.body.appendChild(notification);
        }
        
        // Mostrar notificación
        notification.style.display = 'block';
        
        // Ocultar después de 3 segundos
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }
});