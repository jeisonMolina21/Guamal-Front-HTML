/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: whatsapp.js
 * DESCRIPCIÓN: Widget flotante interactivo de WhatsApp (CRM Lead Generator)
 *              con captura de datos de contacto y persistencia en LocalStorage.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

const WHATSAPP_CONFIG = {
  phoneNumber: '573150001234',
  defaultGreeting: 'Hola, quisiera información sobre disponibilidad y reservas en Guamal Mini Barrio (Villa El Remanso).'
};

document.addEventListener('DOMContentLoaded', () => {
  initWhatsAppWidget();
});

function initWhatsAppWidget() {
  const triggerBtn = document.getElementById('waTriggerBtn');
  const chatPopup = document.getElementById('waChatPopup');
  const closeBtn = document.getElementById('waChatClose');
  const form = document.getElementById('waLeadForm');

  if (!triggerBtn || !chatPopup) return;

  // Alternar apertura al hacer clic
  triggerBtn.addEventListener('click', () => {
    const isActive = chatPopup.classList.contains('active');
    if (isActive) {
      closeWhatsAppPopup();
    } else {
      openWhatsAppPopup();
    }
  });

  // Botón de cierre dentro del chat
  if (closeBtn) {
    closeBtn.addEventListener('click', e => {
      e.stopPropagation();
      closeWhatsAppPopup();
    });
  }

  // Auto-apertura a los 4 segundos si el usuario no ha interactuado
  const hasInteracted = sessionStorage.getItem('gmb_wa_interacted');
  if (!hasInteracted) {
    setTimeout(() => {
      const alreadyOpened = sessionStorage.getItem('gmb_wa_interacted');
      if (!alreadyOpened && chatPopup && !chatPopup.classList.contains('active')) {
        openWhatsAppPopup();
      }
    }, 4000);
  }

  // Envío del formulario de Lead
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const nameInput = document.getElementById('waGuestName');
      const guestsInput = document.getElementById('waGuestsCount');
      const msgInput = document.getElementById('waCustomMsg');

      const name = nameInput ? nameInput.value.trim() : 'Visitante';
      const guests = guestsInput ? guestsInput.value : '2';
      const customMsg = msgInput ? msgInput.value.trim() : '';

      // Guardar prospecto en CRM
      DataStore.saveLead({
        fullName: name,
        phone: 'WhatsApp Directo',
        guestsCount: parseInt(guests) || 2,
        message: customMsg || WHATSAPP_CONFIG.defaultGreeting
      });

      // Crear mensaje para la API de WhatsApp
      const text = encodeURIComponent(
        `Hola, soy *${name}*. Estoy interesado en reservar para *${guests} personas*. ${customMsg || WHATSAPP_CONFIG.defaultGreeting}`
      );
      const waUrl = `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${text}`;

      closeWhatsAppPopup();
      showToast('Redirigiendo a WhatsApp', 'Abriendo chat con nuestro asesor de reservas...', 'success');

      // Abrir WhatsApp en nueva pestaña
      setTimeout(() => {
        window.open(waUrl, '_blank');
      }, 600);
    });
  }
}

function openWhatsAppPopup() {
  const popup = document.getElementById('waChatPopup');
  if (popup) {
    popup.classList.add('active');
    sessionStorage.setItem('gmb_wa_interacted', 'true');
    // Ocultar badge de no leído al abrir
    const badge = document.querySelector('.wa-badge-unread');
    if (badge) badge.style.display = 'none';
  }
}

function closeWhatsAppPopup() {
  const popup = document.getElementById('waChatPopup');
  if (popup) {
    popup.classList.remove('active');
  }
}
