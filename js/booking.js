/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: booking.js
 * DESCRIPCIÓN: Motor interactivo de reservas y cotización SPA:
 *              Cálculo dinámico de noches, liquidación del 50% de anticipo,
 *              selección de cabañas y confirmación con código de reserva.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

// Estado reactivo en memoria del flujo de reserva actual
const BookingState = {
  checkIn: '',
  checkOut: '',
  nights: 2,
  guests: 2,
  selectedCabinId: 'casa-ceiba',
  selectedCabin: null,
  totalPrice: 0,
  advance50: 0,
  balanceDue: 0,
  step: 1 // 1: Cabaña & Fechas, 2: Checkout / Datos, 3: Voucher Confirmación
};

document.addEventListener('DOMContentLoaded', () => {
  initBookingListeners();
});

function initBookingListeners() {
  // Conectar formulario de búsqueda rápida en el Hero si existe
  const heroSearchForm = document.getElementById('heroSearchForm');
  if (heroSearchForm) {
    heroSearchForm.addEventListener('submit', e => {
      e.preventDefault();
      const checkIn = document.getElementById('searchCheckIn').value;
      const checkOut = document.getElementById('searchCheckOut').value;
      const guests = parseInt(document.getElementById('searchGuests').value) || 2;

      BookingState.checkIn = checkIn;
      BookingState.checkOut = checkOut;
      BookingState.guests = guests;

      openBookingModal();
    });
  }

  // Escuchar botones con atributo data-book-cabin
  document.addEventListener('click', e => {
    const bookBtn = e.target.closest('[data-book-cabin]');
    if (bookBtn) {
      e.preventDefault();
      const cabinId = bookBtn.getAttribute('data-book-cabin');
      openBookingModal(cabinId);
    }
  });

  // Modal backdrop click para cerrar
  const modalBackdrop = document.getElementById('bookingModalBackdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', e => {
      if (e.target === modalBackdrop) {
        closeBookingModal();
      }
    });

    const closeBtn = document.getElementById('bookingModalClose');
    if (closeBtn) closeBtn.addEventListener('click', closeBookingModal);
  }
}

/**
 * Abre el modal SPA de Reservas
 * @param {string} [cabinId] - ID de cabaña opcional para preselección
 */
function openBookingModal(cabinId = null) {
  const modal = document.getElementById('bookingModalBackdrop');
  if (!modal) return;

  const cabins = DataStore.getCabins();
  const defaultCabin = cabinId ? DataStore.getCabinById(cabinId) : cabins[0];

  BookingState.selectedCabinId = defaultCabin.id;
  BookingState.selectedCabin = defaultCabin;

  // Fechas por defecto si están vacías
  if (!BookingState.checkIn) {
    const today = new Date();
    const future = new Date(today);
    future.setDate(future.getDate() + 2);
    BookingState.checkIn = today.toISOString().split('T')[0];
    BookingState.checkOut = future.toISOString().split('T')[0];
  }

  calculateNightsAndPrice();
  setBookingStep(1);

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModalBackdrop');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * Calcula el número de noches y los valores de liquidación
 */
function calculateNightsAndPrice() {
  if (!BookingState.checkIn || !BookingState.checkOut) return;

  const d1 = new Date(BookingState.checkIn);
  const d2 = new Date(BookingState.checkOut);
  const diffTime = d2.getTime() - d1.getTime();
  let nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (nights <= 0) {
    nights = 1;
    const nextDay = new Date(d1);
    nextDay.setDate(nextDay.getDate() + 1);
    BookingState.checkOut = nextDay.toISOString().split('T')[0];
  }

  BookingState.nights = nights;

  if (BookingState.selectedCabin) {
    const total = BookingState.selectedCabin.pricePerNight * nights;
    BookingState.totalPrice = total;
    BookingState.advance50 = Math.round(total * 0.5);
    BookingState.balanceDue = total - BookingState.advance50;
  }
}

/**
 * Renderiza el paso actual dentro del modal
 * @param {number} stepNumber - 1, 2 o 3
 */
function setBookingStep(stepNumber) {
  BookingState.step = stepNumber;
  const container = document.getElementById('bookingModalDynamicContent');
  if (!container) return;

  updateStepperUI(stepNumber);

  if (stepNumber === 1) {
    renderStep1(container);
  } else if (stepNumber === 2) {
    renderStep2(container);
  } else if (stepNumber === 3) {
    renderStep3(container);
  }
}

function updateStepperUI(activeStep) {
  const stepItems = document.querySelectorAll('.booking-stepper .step-indicator');
  stepItems.forEach((item, idx) => {
    const stepNum = idx + 1;
    item.classList.remove('active', 'completed');
    if (stepNum === activeStep) {
      item.classList.add('active');
    } else if (stepNum < activeStep) {
      item.classList.add('completed');
    }
  });
}

// ==============================================================================
// PASO 1: SELECCIÓN DE CABAÑA Y PARÁMETROS
// ==============================================================================
function renderStep1(container) {
  const cabins = DataStore.getCabins();

  const cabinsHtml = cabins.map(c => `
    <div class="cabin-select-card card ${c.id === BookingState.selectedCabinId ? 'border-primary' : ''}" 
         onclick="selectCabinInModal('${c.id}')"
         style="cursor:pointer; padding: 14px; margin-bottom: 12px; border: 2px solid ${c.id === BookingState.selectedCabinId ? 'var(--color-guamal-green)' : 'var(--color-border)'}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h4 style="margin:0; font-size:1.1rem; color:var(--color-guamal-green);">${c.name}</h4>
          <span style="font-size:0.75rem; color:var(--color-text-muted);">Capacidad máx: ${c.capacity} personas &bull; ${c.rooms} Habs</span>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.95rem; font-weight:bold; color:var(--color-guamal-gold-dark);">${DataStore.formatCOP(c.pricePerNight)}</div>
          <span style="font-size:0.7rem; color:var(--color-text-muted);">por noche</span>
        </div>
      </div>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="booking-layout-grid">
      <div>
        <h3 style="margin-bottom:8px;">1. Selecciona tu Cabaña y Fechas</h3>
        <p style="font-size:0.875rem; color:var(--color-text-muted); margin-bottom:20px;">
          Ingresa tus fechas de estancia para liquidar la tarifa automáticamente.
        </p>

        <div class="form-row-2" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px;">
          <div class="form-group">
            <label class="form-label">Fecha de Entrada</label>
            <input type="date" id="modalCheckIn" class="form-control" value="${BookingState.checkIn}" onchange="updateModalDates()">
          </div>
          <div class="form-group">
            <label class="form-label">Fecha de Salida</label>
            <input type="date" id="modalCheckOut" class="form-control" value="${BookingState.checkOut}" onchange="updateModalDates()">
          </div>
        </div>

        <div class="form-group" style="margin-bottom:20px;">
          <label class="form-label">Número de Huéspedes</label>
          <select id="modalGuests" class="form-control" onchange="updateModalGuests(this.value)">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `
              <option value="${n}" ${n === BookingState.guests ? 'selected' : ''}>${n} Huésped${n > 1 ? 'es' : ''}</option>
            `).join('')}
          </select>
        </div>

        <h4 style="font-size:0.95rem; margin-bottom:10px; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-text-secondary);">
          Cabañas Disponibles
        </h4>
        <div id="modalCabinsList">${cabinsHtml}</div>

        <button class="btn btn-primary btn-block btn-lg" style="margin-top:20px;" onclick="goToCheckoutStep()">
          Continuar con la Reserva &rarr;
        </button>
      </div>

      <!-- Resumen Lateral -->
      <div>
        ${renderSummaryCardHtml()}
      </div>
    </div>
  `;
}

function selectCabinInModal(cabinId) {
  BookingState.selectedCabinId = cabinId;
  BookingState.selectedCabin = DataStore.getCabinById(cabinId);
  calculateNightsAndPrice();
  setBookingStep(1);
}

function updateModalDates() {
  BookingState.checkIn = document.getElementById('modalCheckIn').value;
  BookingState.checkOut = document.getElementById('modalCheckOut').value;
  calculateNightsAndPrice();
  setBookingStep(1);
}

function updateModalGuests(val) {
  BookingState.guests = parseInt(val) || 2;
  calculateNightsAndPrice();
  setBookingStep(1);
}

function goToCheckoutStep() {
  if (BookingState.guests > BookingState.selectedCabin.capacity) {
    showToast('Aforo Excedido', `La cabaña ${BookingState.selectedCabin.name} tiene un límite de ${BookingState.selectedCabin.capacity} personas. Por favor reduce los huéspedes o elige otra cabaña.`, 'warning');
    return;
  }
  setBookingStep(2);
}

// ==============================================================================
// PASO 2: FORMULARIO DE CHECKOUT Y DATOS DEL HUÉSPED TITULAR
// ==============================================================================
function renderStep2(container) {
  container.innerHTML = `
    <div class="booking-layout-grid">
      <div>
        <button class="btn btn-outline btn-sm" onclick="setBookingStep(1)" style="margin-bottom:16px;">
          &larr; Modificar Fechas o Cabaña
        </button>

        <h3 style="margin-bottom:8px;">2. Datos del Huésped Titular</h3>
        <p style="font-size:0.875rem; color:var(--color-text-muted); margin-bottom:20px;">
          Ingresa la información para emitir tu comprobante oficial de reserva.
        </p>

        <form id="checkoutForm" onsubmit="handleCheckoutSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="guestFullName">Nombre Completo *</label>
            <input type="text" id="guestFullName" class="form-control" required placeholder="Ej. Alejandro Morales">
          </div>

          <div class="form-row-2" style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div class="form-group">
              <label class="form-label" for="guestDoc">Cédula / Documento *</label>
              <input type="text" id="guestDoc" class="form-control" required placeholder="Ej. 1018234567">
            </div>
            <div class="form-group">
              <label class="form-label" for="guestPhone">Teléfono / WhatsApp *</label>
              <input type="tel" id="guestPhone" class="form-control" required placeholder="Ej. 315 220 1144">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="guestEmail">Correo Electrónico *</label>
            <input type="email" id="guestEmail" class="form-control" required placeholder="tu-correo@ejemplo.com">
          </div>

          <div class="form-group">
            <label class="form-label" for="paymentMethod">Método de Anticipo (50%) *</label>
            <select id="paymentMethod" class="form-control" required>
              <option value="Transferencia Bancaria">Transferencia Bancaria / QR</option>
              <option value="Nequi">Nequi (Cuenta Corriente)</option>
              <option value="Daviplata">Daviplata</option>
              <option value="Consignación Bancaria">Consignación Bancaria Tradicional</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="guestNotes">Solicitudes Especiales (Opcional)</label>
            <textarea id="guestNotes" class="form-control" rows="2" placeholder="Ej. Hora estimada de llegada, requerimiento para mascotas..."></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:16px;">
            Confirmar Reserva y Generar Comprobante
          </button>
        </form>
      </div>

      <!-- Resumen Lateral -->
      <div>
        ${renderSummaryCardHtml()}
      </div>
    </div>
  `;
}

function handleCheckoutSubmit(e) {
  e.preventDefault();

  const fullName = document.getElementById('guestFullName').value.trim();
  const doc = document.getElementById('guestDoc').value.trim();
  const phone = document.getElementById('guestPhone').value.trim();
  const email = document.getElementById('guestEmail').value.trim();
  const paymentMethod = document.getElementById('paymentMethod').value;

  if (!fullName || !doc || !phone || !email) {
    showToast('Campos Incompletos', 'Por favor llena todos los campos obligatorios (*).', 'danger');
    return;
  }

  // Guardar reserva en el almacén local
  const newReservation = DataStore.createReservation({
    propertyId: BookingState.selectedCabin.id,
    propertyName: BookingState.selectedCabin.name,
    guestName: fullName,
    guestDoc: doc,
    guestPhone: phone,
    guestEmail: email,
    checkIn: BookingState.checkIn,
    checkOut: BookingState.checkOut,
    nights: BookingState.nights,
    guestsCount: BookingState.guests,
    totalPrice: BookingState.totalPrice,
    advancePaid: BookingState.advance50,
    balanceDue: BookingState.balanceDue,
    paymentMethod: paymentMethod
  });

  BookingState.createdReservation = newReservation;
  showToast('¡Reserva Confirmada!', `Código asignado: ${newReservation.id}`, 'success');
  setBookingStep(3);
}

// ==============================================================================
// PASO 3: CONFIRMACIÓN Y VOUCHER
// ==============================================================================
function renderStep3(container) {
  const r = BookingState.createdReservation;
  if (!r) return;

  container.innerHTML = `
    <div class="voucher-card">
      <div style="width:60px; height:60px; border-radius:50%; background-color:var(--color-success-bg); color:var(--color-success); display:flex; align-items:center; justify-content:center; margin:0 auto 16px;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>

      <h3 style="color:var(--color-guamal-green); margin-bottom:4px;">¡Reserva Registrada con Éxito!</h3>
      <p style="font-size:0.9rem; color:var(--color-text-secondary);">
        Tu solicitud ha sido guardada en el sistema de Guamal Mini Barrio (Villa El Remanso).
      </p>

      <div class="voucher-code-badge">${r.id}</div>

      <div style="background-color:var(--color-guamal-cream); border-radius:var(--radius-lg); padding:16px; margin:20px 0; text-align:left; font-size:0.875rem;">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span><strong>Titular:</strong></span>
          <span>${r.guestName}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span><strong>Cabaña:</strong></span>
          <span>${r.propertyName}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span><strong>Fechas:</strong></span>
          <span>${r.checkIn} al ${r.checkOut} (${r.nights} noches)</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span><strong>Huéspedes:</strong></span>
          <span>${r.guestsCount} personas</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <span><strong>Total Estadía:</strong></span>
          <span><strong>${DataStore.formatCOP(r.totalPrice)}</strong></span>
        </div>
        <div style="display:flex; justify-content:space-between; color:var(--color-success); margin-bottom:8px;">
          <span><strong>Anticipo (50%):</strong></span>
          <span><strong>${DataStore.formatCOP(r.advancePaid)}</strong></span>
        </div>
        <div style="display:flex; justify-content:space-between; color:var(--color-text-muted);">
          <span><strong>Saldo al Check-in:</strong></span>
          <span>${DataStore.formatCOP(r.balanceDue)}</span>
        </div>
      </div>

      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
        <button class="btn btn-outline" onclick="window.print()">
          Imprimir / Guardar PDF
        </button>
        <button class="btn btn-primary" onclick="closeBookingModal()">
          Finalizar y Volver al Sitio
        </button>
      </div>
    </div>
  `;
}

function renderSummaryCardHtml() {
  const c = BookingState.selectedCabin;
  if (!c) return '';

  return `
    <div class="booking-summary-card">
      <div class="summary-header">
        <h4 class="summary-title">${c.name}</h4>
        <span class="badge badge-gold">${c.capacity} Huéspedes</span>
      </div>

      <div class="summary-row">
        <span>Precio base por noche:</span>
        <span>${DataStore.formatCOP(c.pricePerNight)}</span>
      </div>
      <div class="summary-row">
        <span>Duración de la estancia:</span>
        <span>${BookingState.nights} noche${BookingState.nights > 1 ? 's' : ''}</span>
      </div>
      <div class="summary-row">
        <span>Llegada (Check-in):</span>
        <span>${BookingState.checkIn}</span>
      </div>
      <div class="summary-row">
        <span>Salida (Check-out):</span>
        <span>${BookingState.checkOut}</span>
      </div>

      <div class="summary-total">
        <span>Total de la Estancia:</span>
        <span>${DataStore.formatCOP(BookingState.totalPrice)}</span>
      </div>

      <div class="advance-box">
        <div style="display:flex; justify-content:space-between; font-weight:bold; margin-bottom:4px;">
          <span>Anticipo de Reserva (50%):</span>
          <span>${DataStore.formatCOP(BookingState.advance50)}</span>
        </div>
        <div style="font-size:0.75rem; color:var(--color-text-secondary);">
          Saldo restante (${DataStore.formatCOP(BookingState.balanceDue)}) se liquida en recepción el día del check-in.
        </div>
      </div>
    </div>
  `;
}
