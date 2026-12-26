/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: contact.js
 * DESCRIPCIÓN: Controlador del formulario de contacto y acordeón interactivo
 *              de Preguntas Frecuentes (FAQs).
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
  initFaqAccordion();
});

function initContactForm() {
  const form = document.getElementById('publicContactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !message) {
      showToast('Error en Formulario', 'Por favor completa todos los campos requeridos (*).', 'danger');
      return;
    }

    // Guardar también como Lead en DataStore
    DataStore.saveLead({
      fullName: name,
      phone: phone || 'No especificado',
      guestsCount: 2,
      message: `[Contacto Web]: ${message} (Email: ${email})`
    });

    showToast('Mensaje Enviado', 'Gracias por contactarnos. Un asesor te responderá a la brevedad.', 'success');
    form.reset();
  });
}

function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        // Cerrar otros
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isOpen) {
          item.classList.add('active');
        }
      });
    }
  });
}
