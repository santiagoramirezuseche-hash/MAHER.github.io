// Credenciales autorizadas
const ADMIN_PASSWORD = "2007_MAHER_2026";

// Usuarios autorizados
const AUTHORIZED_USERS = [
    {
        email: "santiagoramirezuseche@gmail.com",
        name: "SANTIAGO RAMIREZ"
    },
    {
        email: "reyesricohellen@gmail.com",
        name: "HELLEN REYES"
    }
];

// Elementos del DOM
const passwordModal = document.getElementById('password-modal');
const mainContent = document.getElementById('main-content');
const emailInput = document.getElementById('email-input');
const nameInput = document.getElementById('name-input');
const passwordInput = document.getElementById('password-input');
const submitPassword = document.getElementById('submit-password');
const errorMessage = document.getElementById('error-message');
const logoutBtn = document.getElementById('logout-btn');
const currentUserSpan = document.getElementById('current-user');

// Verificar si ya está autenticado
document.addEventListener('DOMContentLoaded', function() {
    const isAuthenticated = localStorage.getItem('adminAuthenticated');
    const savedUser = localStorage.getItem('currentUser');
    
    if (isAuthenticated === 'true' && savedUser) {
        showMainContent(savedUser);
    } else {
        showPasswordModal();
    }
});

// Mostrar modal de contraseña
function showPasswordModal() {
    passwordModal.style.display = 'flex';
    mainContent.classList.add('hidden');
    emailInput.value = '';
    nameInput.value = '';
    passwordInput.value = '';
    errorMessage.textContent = '';
    
    // Enfocar el primer input
    setTimeout(() => {
        emailInput.focus();
    }, 100);
}

// Mostrar contenido principal
function showMainContent(userName) {
    passwordModal.style.display = 'none';
    mainContent.classList.remove('hidden');
    currentUserSpan.textContent = `Bienvenido: ${userName}`;
}

// Validar credenciales
submitPassword.addEventListener('click', validateCredentials);

// También validar al presionar Enter en cualquier campo
emailInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        nameInput.focus();
    }
});

nameInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        passwordInput.focus();
    }
});

passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        validateCredentials();
    }
});

function validateCredentials() {
    const enteredEmail = emailInput.value.trim().toLowerCase();
    const enteredName = nameInput.value.trim().toUpperCase();
    const enteredPassword = passwordInput.value.trim();
    
    // Validar email
    if (!isValidEmail(enteredEmail)) {
        errorMessage.textContent = 'Por favor ingrese un correo electrónico válido.';
        emailInput.focus();
        return;
    }
    
    // Validar nombre (solo letras y espacios)
    if (!/^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$/.test(enteredName)) {
        errorMessage.textContent = 'El nombre solo puede contener letras y espacios.';
        nameInput.focus();
        return;
    }
    
    // Verificar si el usuario está autorizado
    const authorizedUser = AUTHORIZED_USERS.find(user => 
        user.email.toLowerCase() === enteredEmail && 
        user.name.toUpperCase() === enteredName
    );
    
    if (!authorizedUser) {
        errorMessage.textContent = 'Usuario no autorizado. Verifique su email y nombre.';
        emailInput.focus();
        applyShakeEffect(emailInput);
        return;
    }
    
    // Verificar contraseña
    if (enteredPassword !== ADMIN_PASSWORD) {
        errorMessage.textContent = 'Contraseña incorrecta. Inténtelo de nuevo.';
        passwordInput.value = '';
        passwordInput.focus();
        applyShakeEffect(passwordInput);
        return;
    }
    
    // Credenciales correctas - REGISTRAR LA SESIÓN
    registerLoginSession(enteredEmail, enteredName);
    
    localStorage.setItem('adminAuthenticated', 'true');
    localStorage.setItem('currentUser', enteredName);
    showMainContent(enteredName);
}

// FUNCIÓN PARA REGISTRAR LA SESIÓN EN EL SISTEMA
function registerLoginSession(email, name) {
    const sessionData = {
        email: email,
        name: name,
        datetime: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    // Obtener sesiones existentes
    const existingSessions = JSON.parse(localStorage.getItem('maher_login_sessions') || '[]');
    
    // Agregar nueva sesión
    existingSessions.push(sessionData);
    
    // Guardar en localStorage (máximo 1000 sesiones para no ocupar mucho espacio)
    if (existingSessions.length > 1000) {
        existingSessions.splice(0, existingSessions.length - 1000);
    }
    
    localStorage.setItem('maher_login_sessions', JSON.stringify(existingSessions));
    
    console.log('Sesión registrada:', sessionData);
}

// Validar formato de email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Aplicar efecto de shake
function applyShakeEffect(element) {
    element.style.animation = 'none';
    setTimeout(() => {
        element.style.animation = 'shake 0.5s ease-in-out';
    }, 10);
}

// Cerrar sesión
logoutBtn.addEventListener('click', function() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        localStorage.removeItem('adminAuthenticated');
        localStorage.removeItem('currentUser');
        showPasswordModal();
    }
});

// Redireccionar a otras páginas
function redirectTo(page) {
    window.location.href = page;
}

// Efecto de shake para los inputs
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Prevenir acceso mediante el botón atrás del navegador
window.addEventListener('popstate', function(event) {
    const isAuthenticated = localStorage.getItem('adminAuthenticated');
    if (isAuthenticated !== 'true') {
        showPasswordModal();
    }
});

// Protección adicional
document.addEventListener('keydown', function(e) {
    if (e.key === 'F12') {
        e.preventDefault();
        return false;
    }
    
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'C' || e.key === 'J')) {
        e.preventDefault();
        return false;
    }
    
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        return false;
    }
});

// Prevenir clic derecho
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    return false;
});