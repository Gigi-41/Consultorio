// ====== FUNCIONES UTILITARIAS ======
const mostrarSpinner = () => {
    document.getElementById('loadingSpinner').style.display = 'flex';
};

const ocultarSpinner = () => {
    document.getElementById('loadingSpinner').style.display = 'none';
};

const showError = (message) => {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
};

const clearError = () => {
    const errorDiv = document.getElementById('error-message');
    errorDiv.style.display = 'none';
    errorDiv.textContent = '';
};

// ====== MANEJO DE AUTENTICACIÓN DEMO ======
const handleDemoLogin = () => {
    mostrarSpinner();
    clearError();

    // Simular latencia de red para efecto visual
    setTimeout(() => {
        try {
            const demoUser = {
                email: 'admin@demo.com',
                role: 'admin',
                name: 'Portafolio User'
            };
            
            localStorage.setItem('user', JSON.stringify(demoUser));
            localStorage.setItem('token', 'demo-token-123'); // Token ficticio
            
            window.location.href = './Lista_de_espera.html';
        } catch (error) {
            showError('Error al iniciar sesión demo');
            ocultarSpinner();
        }
    }, 1500);
};

// ====== FUNCIÓN DE LOGOUT GLOBAL ======
window.cerrarSesion = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = './index.html';
};

// ====== VERIFICACIÓN DE AUTENTICACIÓN ======
const verificarAutenticacion = () => {
    const usuario = localStorage.getItem('user');
    const path = window.location.pathname;
    const isPublicPage = path.endsWith('/') || path.endsWith('index.html') || path === '';

    if (!usuario && !isPublicPage) {
        window.location.href = './index.html';
    }
};

// ====== CONTROL DE VISIBILIDAD DEL MENÚ POR ROL ======
const toggleMenuByRole = () => {
    const userString = localStorage.getItem('user');
    if (!userString) return;
    
    const user = JSON.parse(userString);
    if (user.role === 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => {
            el.style.display = 'block';
        });
    }
};

// ====== INICIALIZACIÓN DE LA APLICACIÓN ======
document.addEventListener('DOMContentLoaded', () => {
    verificarAutenticacion();
    toggleMenuByRole();
    clearError();

    // Evento para el botón de demo
    const btnDemo = document.getElementById('btnDemo');
    if (btnDemo) {
        btnDemo.addEventListener('click', handleDemoLogin);
    }

    // Asignar evento de logout si existe el botón
    document.querySelector('.btn-cerrar-sesion')?.addEventListener('click', cerrarSesion);
    document.querySelector('.btn-cerrar')?.addEventListener('click', cerrarSesion);
});
