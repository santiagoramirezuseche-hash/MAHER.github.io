// Clave para almacenar las sesiones en localStorage
const SESSIONS_STORAGE_KEY = 'maher_login_sessions';

// Elementos del DOM
const sessionsTbody = document.getElementById('sessions-tbody');
const emptyState = document.getElementById('empty-state');
const totalSessionsElement = document.getElementById('total-sessions');
const uniqueUsersElement = document.getElementById('unique-users');
const lastAccessElement = document.getElementById('last-access');
const clearSessionsBtn = document.getElementById('clear-sessions');

// Cargar sesiones al iniciar
document.addEventListener('DOMContentLoaded', function() {
    loadSessions();
    
    // Event listener para el botón de limpiar
    clearSessionsBtn.addEventListener('click', clearSessions);
    
    // Verificar si hay sesiones pendientes de otros inicios
    checkPendingSessions();
});

// Función para cargar y mostrar las sesiones
function loadSessions() {
    const sessions = getSessions();
    
    // Actualizar estadísticas
    updateStatistics(sessions);
    
    // Mostrar u ocultar estado vacío
    if (sessions.length === 0) {
        emptyState.classList.remove('hidden');
        sessionsTbody.innerHTML = '';
    } else {
        emptyState.classList.add('hidden');
        renderSessionsTable(sessions);
    }
}

// Función para obtener las sesiones del localStorage
function getSessions() {
    const sessionsJSON = localStorage.getItem(SESSIONS_STORAGE_KEY);
    return sessionsJSON ? JSON.parse(sessionsJSON) : [];
}

// Función para renderizar la tabla de sesiones
function renderSessionsTable(sessions) {
    sessionsTbody.innerHTML = '';
    
    // Ordenar sesiones por fecha (más reciente primero)
    const sortedSessions = sessions.sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
    
    sortedSessions.forEach((session, index) => {
        const row = document.createElement('tr');
        
        const emailCell = document.createElement('td');
        emailCell.textContent = session.email;
        emailCell.className = 'email-cell';
        
        const datetimeCell = document.createElement('td');
        datetimeCell.textContent = formatDateTime(session.datetime);
        datetimeCell.className = 'datetime-cell';
        
        row.appendChild(emailCell);
        row.appendChild(datetimeCell);
        
        // Agregar animación de entrada
        row.style.animationDelay = `${index * 0.1}s`;
        sessionsTbody.appendChild(row);
    });
}

// Función para formatear fecha y hora
function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    
    const time = date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    
    const dateFormatted = date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
    
    return `${time} - ${dateFormatted}`;
}

// Función para actualizar las estadísticas
function updateStatistics(sessions) {
    // Total de sesiones
    totalSessionsElement.textContent = sessions.length;
    
    // Usuarios únicos
    const uniqueEmails = new Set(sessions.map(session => session.email));
    uniqueUsersElement.textContent = uniqueEmails.size;
    
    // Último acceso
    if (sessions.length > 0) {
        const lastSession = sessions.sort((a, b) => new Date(b.datetime) - new Date(a.datetime))[0];
        lastAccessElement.textContent = formatDateTime(lastSession.datetime);
    } else {
        lastAccessElement.textContent = '-';
    }
}

// Función para limpiar todos los registros
function clearSessions() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los registros de sesiones? Esta acción no se puede deshacer.')) {
        localStorage.removeItem(SESSIONS_STORAGE_KEY);
        loadSessions();
        
        // Mostrar mensaje de confirmación
        showNotification('Todos los registros han sido eliminados', 'success');
    }
}

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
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
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Función para verificar sesiones pendientes (para compatibilidad)
function checkPendingSessions() {
    const pendingSession = localStorage.getItem('pending_session');
    if (pendingSession) {
        const sessionData = JSON.parse(pendingSession);
        const sessions = getSessions();
        sessions.push(sessionData);
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
        localStorage.removeItem('pending_session');
        loadSessions();
    }
}

// Función para registrar nueva sesión (compatibilidad con admin.js anterior)
function registerNewSession(email, name) {
    const sessionData = {
        email: email,
        name: name || email,
        datetime: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    const sessions = getSessions();
    sessions.push(sessionData);
    
    if (sessions.length > 1000) {
        sessions.splice(0, sessions.length - 1000);
    }
    
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    
    // Si estamos en la página de sesiones, actualizar la vista
    if (window.location.pathname.includes('sesiones.html')) {
        loadSessions();
    }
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