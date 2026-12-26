/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: main.js
 * DESCRIPCIÓN: Controlador principal de la interfaz pública:
 *              Navegación responsiva, menú hamburguesa, sistema de notificaciones
 *              Toast, scroll suave y gestión accesible de modales.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initToastContainer();
  initDateInputs();
  initAccessibilityHotkeys();
});

// ==============================================================================
// 1. NAVEGACIÓN Y MENÚ MÓVIL
// ==============================================================================
function initNavbar() {
  const header = document.querySelector('.site-header');
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const closeBtn = document.getElementById('mobileDrawerClose');

  // Detección de Scroll para fondo con sombra y contraste
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Apertura y Cierre de Menú Móvil
  if (toggleBtn && mobileDrawer) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeMobileMenu);
    }

    // Cerrar al dar click en cualquier enlace del menú móvil
    const mobileLinks = mobileDrawer.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  function openMobileMenu() {
    mobileDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    mobileDrawer.classList.remove('open');
    document.body.style.overflow = '';
    toggleBtn.setAttribute('aria-expanded', 'false');
  }
}

// ==============================================================================
// 2. SISTEMA DE NOTIFICACIONES TOAST (UI Feedback)
// ==============================================================================
let toastContainer = null;

function initToastContainer() {
  toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    toastContainer.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastContainer);
  }
}

/**
 * Muestra una notificación flotante (Toast)
 * @param {string} title - Título de la notificación
 * @param {string} message - Mensaje explicativo
 * @param {'success'|'warning'|'danger'|'info'} type - Tipo de notificación
 * @param {number} duration - Duración en milisegundos (default 4000)
 */
function showToast(title, message, type = 'info', duration = 4000) {
  if (!toastContainer) initToastContainer();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      ${getToastIcon(type)}
    </div>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <p class="toast-message">${message}</p>
    </div>
    <button class="toast-close" aria-label="Cerrar notificación">&times;</button>
  `;

  toastContainer.appendChild(toast);

  // Animación de entrada
  setTimeout(() => toast.classList.add('show'), 50);

  // Botón cerrar
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => removeToast(toast));

  // Auto-cierre
  const timer = setTimeout(() => removeToast(toast), duration);

  function removeToast(el) {
    clearTimeout(timer);
    el.classList.remove('show');
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 350);
  }
}

function getToastIcon(type) {
  switch (type) {
    case 'success':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'danger':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    case 'warning':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }
}

// ==============================================================================
// 3. INICIALIZADOR DE FECHAS PREDETERMINADAS
// ==============================================================================
function initDateInputs() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 2);

  const formatDate = d => d.toISOString().split('T')[0];

  const inInputs = document.querySelectorAll('input[type="date"][name="checkIn"], #searchCheckIn, #modalCheckIn');
  const outInputs = document.querySelectorAll('input[type="date"][name="checkOut"], #searchCheckOut, #modalCheckOut');

  inInputs.forEach(input => {
    if (!input.value) input.value = formatDate(today);
    input.min = formatDate(today);
  });

  outInputs.forEach(input => {
    if (!input.value) input.value = formatDate(tomorrow);
    input.min = formatDate(today);
  });
}

// ==============================================================================
// 4. ACCESIBILIDAD Y TECLAS RÁPIDAS (Escape para cerrar modales)
// ==============================================================================
function initAccessibilityHotkeys() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      // Cerrar modal de reserva si está abierto
      if (typeof closeBookingModal === 'function') {
        closeBookingModal();
      }
      // Cerrar popup de WhatsApp si está abierto
      if (typeof closeWhatsAppPopup === 'function') {
        closeWhatsAppPopup();
      }
      // Cerrar lightbox
      const lightbox = document.getElementById('galleryLightbox');
      if (lightbox && lightbox.classList.contains('active')) {
        lightbox.classList.remove('active');
      }
    }
  });
}
