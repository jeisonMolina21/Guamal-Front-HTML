/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: auth.js
 * DESCRIPCIÓN: Módulo de autenticación y control de acceso basado en roles (RBAC):
 *              Gestión de sesión JWT/Token simulado en LocalStorage,
 *              roles SUPERADMIN, ADMINISTRADOR, RECEPCIONISTA y cierre de sesión.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

// Credenciales oficiales de demostración técnica
const DEMO_USERS = [
  {
    email: 'admin@guamal.com',
    password: 'admin123',
    fullName: 'Jeison Molina',
    role: 'ADMINISTRADOR',
    token: 'jwt-mock-token-admin-2026'
  },
  {
    email: 'recepcion@guamal.com',
    password: 'recepcion123',
    fullName: 'Carlos Méndez',
    role: 'RECEPCIONISTA',
    token: 'jwt-mock-token-recepcion-2026'
  },
  {
    email: 'superadmin@guamal.com',
    password: 'super123',
    fullName: 'Jeison Molina',
    role: 'SUPERADMIN',
    token: 'jwt-mock-token-superadmin-2026'
  }
];

const AuthService = {
  /**
   * Intenta autenticar un usuario
   * @param {string} email 
   * @param {string} password 
   * @returns {{success: boolean, user?: object, message?: string}}
   */
  login(email, password) {
    const user = DEMO_USERS.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!user) {
      return { success: false, message: 'El correo electrónico no se encuentra registrado en el sistema.' };
    }

    if (user.password !== password) {
      return { success: false, message: 'La contraseña ingresada es incorrecta.' };
    }

    // Almacenar sesión en LocalStorage
    const sessionData = {
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      token: user.token,
      loginTime: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(sessionData));
    return { success: true, user: sessionData };
  },

  /**
   * Obtiene la sesión activa
   */
  getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  /**
   * Cierra la sesión activa
   */
  logout() {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    window.location.href = 'login.html';
  },

  /**
   * Guardia de ruta para proteger páginas administrativas
   */
  requireAuth() {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }
};

// Inicialización de la pantalla de Login si estamos en login.html
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const pass = document.getElementById('loginPassword').value;

      const result = AuthService.login(email, pass);
      if (result.success) {
        showToast('Acceso Concedido', `Bienvenido, ${result.user.fullName} (${result.user.role})`, 'success');
        setTimeout(() => {
          window.location.href = 'admin.html';
        }, 600);
      } else {
        showToast('Error de Acceso', result.message, 'danger');
      }
    });

    // Botones de selección rápida de rol: Autocompletan e inician sesión automáticamente
    const roleBtns = document.querySelectorAll('[data-demo-role]');
    roleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-demo-role');
        const found = DEMO_USERS.find(u => u.role === role);
        if (found) {
          const emailInput = document.getElementById('loginEmail');
          const passInput = document.getElementById('loginPassword');
          if (emailInput) emailInput.value = found.email;
          if (passInput) passInput.value = found.password;

          // Inicio automático para entorno de pruebas
          const result = AuthService.login(found.email, found.password);
          if (result.success) {
            showToast('Ingreso Automático', `Iniciando sesión como ${found.role}: ${found.fullName}...`, 'success');
            setTimeout(() => {
              window.location.href = 'admin.html';
            }, 500);
          }
        }
      });
    });
  }
});
