/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: admin.js
 * DESCRIPCIÓN: Controlador de la consola administrativa (/admin):
 *              Gestión de vistas diferenciadas por Rol (RBAC):
 *              - RECEPCIONISTA: Reservas, Calendario Gantt, Huéspedes & Leads.
 *              - ADMINISTRADOR: Tablero KPIs, Reservas, Calendario, Cabañas, Huéspedes, Reportes.
 *              - SUPERADMIN: Control Total + Gestión de Usuarios y Seguridad.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

// Definición de Permisos y Vistas por Rol
const ROLE_PERMISSIONS = {
  RECEPCIONISTA: {
    allowedTabs: ['reservas', 'calendario', 'huespedes'],
    defaultTab: 'reservas',
    canEditPrices: false,
    canExportReports: false,
    roleTitle: 'Recepción y Atención al Huésped'
  },
  ADMINISTRADOR: {
    allowedTabs: ['dashboard', 'reservas', 'calendario', 'cabanas', 'huespedes', 'reportes'],
    defaultTab: 'dashboard',
    canEditPrices: true,
    canExportReports: true,
    roleTitle: 'Administrador General'
  },
  SUPERADMIN: {
    allowedTabs: ['dashboard', 'reservas', 'calendario', 'cabanas', 'huespedes', 'reportes', 'usuarios'],
    defaultTab: 'dashboard',
    canEditPrices: true,
    canExportReports: true,
    canManageUsers: true,
    roleTitle: 'Super Administrador del Sistema'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Proteger ruta con autenticación
  if (!AuthService.requireAuth()) return;

  const user = AuthService.getCurrentUser();
  const permissions = ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.ADMINISTRADOR;

  initAdminSessionUI(user, permissions);
  initSidebarNavigation(user, permissions);
  initReservationFilters();

  // Abrir la pestaña correspondiente según el rol
  switchAdminTab(permissions.defaultTab, permissions);
});

// ==============================================================================
// 1. INFORMACIÓN DE USUARIO EN BARRA LATERAL
// ==============================================================================
function initAdminSessionUI(user, permissions) {
  const nameEl = document.getElementById('adminUserName');
  const roleEl = document.getElementById('adminUserRole');
  const avatarEl = document.getElementById('adminUserAvatar');

  if (nameEl) nameEl.textContent = user.fullName;
  if (roleEl) roleEl.textContent = user.role;
  if (avatarEl) avatarEl.textContent = user.fullName.charAt(0);

  // Ocultar botón superior de exportar si el rol es Recepcionista
  const topExportBtn = document.getElementById('topbarExportBtn');
  if (topExportBtn && !permissions.canExportReports) {
    topExportBtn.style.display = 'none';
  }

  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', e => {
      e.preventDefault();
      if (confirm('¿Deseas cerrar la sesión administrativa?')) {
        AuthService.logout();
      }
    });
  }
}

// ==============================================================================
// 2. NAVEGACIÓN Y FILTRADO DE PESTAÑAS POR ROL (RBAC)
// ==============================================================================
function initSidebarNavigation(user, permissions) {
  const links = document.querySelectorAll('[data-admin-tab]');

  links.forEach(link => {
    const tabName = link.getAttribute('data-admin-tab');

    // Filtrar visibilidad en la barra lateral según los permisos del rol
    if (!permissions.allowedTabs.includes(tabName)) {
      link.style.display = 'none';
    } else {
      link.style.display = 'flex';
      link.addEventListener('click', e => {
        e.preventDefault();
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        switchAdminTab(tabName, permissions);
      });
    }
  });

  // Ocultar títulos de sección si todas sus pestañas están ocultas (ej. para Recepcionista)
  const adminSectionTitle = document.getElementById('sidebarAdminSectionTitle');
  if (adminSectionTitle && user.role === 'RECEPCIONISTA') {
    adminSectionTitle.style.display = 'none';
  }
}

function switchAdminTab(tabName, permissions) {
  // Asegurar que el rol tenga permiso de ver la pestaña
  if (permissions && !permissions.allowedTabs.includes(tabName)) {
    tabName = permissions.defaultTab;
  }

  const sections = document.querySelectorAll('.admin-tab-content');
  sections.forEach(s => s.style.display = 'none');

  const activeSection = document.getElementById(`tab-${tabName}`);
  if (activeSection) {
    activeSection.style.display = 'block';
  }

  // Marcar enlace activo en el sidebar
  const links = document.querySelectorAll('[data-admin-tab]');
  links.forEach(link => {
    if (link.getAttribute('data-admin-tab') === tabName) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  const titleEl = document.getElementById('adminCurrentTitle');
  if (titleEl) {
    const titlesMap = {
      dashboard: 'Tablero de Control y Métricas Financieras',
      reservas: 'Gestión de Reservas y Registro de Estancias',
      calendario: 'Calendario de Ocupación y Disponibilidad (Gantt)',
      cabanas: 'Inventario y Tarifas de Cabañas',
      huespedes: 'Directorio de Huéspedes y Leads CRM',
      reportes: 'Centro de Reportes y Descarga de Información',
      usuarios: 'Gestión de Usuarios y Seguridad del Sistema'
    };
    titleEl.textContent = titlesMap[tabName] || 'Consola Administrativa';
  }

  // Cargar contenido específico según la pestaña
  if (tabName === 'dashboard') loadDashboardData();
  if (tabName === 'reservas') renderReservationsTable(permissions);
  if (tabName === 'calendario') renderGanttCalendar();
  if (tabName === 'cabanas') renderCabinsTable(permissions);
  if (tabName === 'huespedes') renderGuestsAndLeads();
  if (tabName === 'usuarios') renderUsersTable();
}

// ==============================================================================
// 3. DASHBOARD Y KPIS (ADMINISTRADOR Y SUPERADMIN)
// ==============================================================================
function loadDashboardData() {
  const reservations = DataStore.getReservations();
  const cabins = DataStore.getCabins();

  const totalRevenue = reservations.reduce((acc, r) => acc + (r.totalPrice || 0), 0);
  const activeCount = reservations.filter(r => r.status === 'CONFIRMADA').length;
  const occupancyPercent = Math.min(Math.round((activeCount / (cabins.length * 3)) * 100), 100);

  const kpiRev = document.getElementById('kpiMonthlyRevenue');
  const kpiOcc = document.getElementById('kpiOccupancyRate');
  const kpiAct = document.getElementById('kpiActiveReservations');
  const kpiCab = document.getElementById('kpiTotalCabins');

  if (kpiRev) kpiRev.textContent = DataStore.formatCOP(totalRevenue);
  if (kpiOcc) kpiOcc.textContent = `${occupancyPercent}%`;
  if (kpiAct) kpiAct.textContent = activeCount;
  if (kpiCab) kpiCab.textContent = cabins.length;

  renderRecentReservations(reservations.slice(0, 5));
}

function renderRecentReservations(list) {
  const tbody = document.getElementById('recentReservationsTbody');
  if (!tbody) return;

  tbody.innerHTML = list.map(r => `
    <tr>
      <td><strong>${r.id}</strong></td>
      <td>${r.guestName}</td>
      <td>${r.propertyName}</td>
      <td>${r.checkIn}</td>
      <td><strong>${DataStore.formatCOP(r.totalPrice)}</strong></td>
      <td><span class="badge ${getStatusBadgeClass(r.status)}">${r.status}</span></td>
    </tr>
  `).join('');
}

// ==============================================================================
// 4. GESTIÓN DE RESERVAS (ACCESIBLE POR TODOS LOS ROLES)
// ==============================================================================
let currentFilter = 'TODOS';
let currentSearch = '';

function initReservationFilters() {
  const searchInput = document.getElementById('reservationSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      currentSearch = e.target.value.toLowerCase();
      renderReservationsTable();
    });
  }

  const filterSelect = document.getElementById('reservationStatusFilter');
  if (filterSelect) {
    filterSelect.addEventListener('change', e => {
      currentFilter = e.target.value;
      renderReservationsTable();
    });
  }
}

function renderReservationsTable(permissions) {
  const tbody = document.getElementById('allReservationsTbody');
  if (!tbody) return;

  let list = DataStore.getReservations();

  if (currentFilter !== 'TODOS') {
    list = list.filter(r => r.status === currentFilter);
  }

  if (currentSearch) {
    list = list.filter(r => 
      r.id.toLowerCase().includes(currentSearch) ||
      r.guestName.toLowerCase().includes(currentSearch) ||
      r.propertyName.toLowerCase().includes(currentSearch)
    );
  }

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:var(--color-text-muted);">No se encontraron reservas con los criterios especificados.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(r => `
    <tr>
      <td><strong>${r.id}</strong></td>
      <td>
        <div style="font-weight:600;">${r.guestName}</div>
        <span style="font-size:0.75rem; color:var(--color-text-muted);">${r.guestPhone || ''}</span>
      </td>
      <td>${r.propertyName}</td>
      <td>${r.checkIn} al ${r.checkOut} (${r.nights}n)</td>
      <td>${r.guestsCount} pers.</td>
      <td>
        <div><strong>${DataStore.formatCOP(r.totalPrice)}</strong></div>
        <span style="font-size:0.75rem; color:var(--color-success);">Anticipo: ${DataStore.formatCOP(r.advancePaid || 0)}</span>
      </td>
      <td>
        <select onchange="changeReservationStatus('${r.id}', this.value)" style="padding:4px 8px; border-radius:var(--radius-sm); font-size:0.75rem; font-weight:bold; border:1px solid var(--color-border);">
          <option value="CONFIRMADA" ${r.status === 'CONFIRMADA' ? 'selected' : ''}>CONFIRMADA</option>
          <option value="PENDIENTE" ${r.status === 'PENDIENTE' ? 'selected' : ''}>PENDIENTE</option>
          <option value="CANCELADA" ${r.status === 'CANCELADA' ? 'selected' : ''}>CANCELADA</option>
        </select>
      </td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="viewReservationVoucher('${r.id}')" title="Ver Comprobante">
          Ver Voucher
        </button>
      </td>
    </tr>
  `).join('');
}

function changeReservationStatus(id, newStatus) {
  DataStore.updateReservationStatus(id, newStatus);
  showToast('Estado Actualizado', `La reserva ${id} cambió a ${newStatus}`, 'success');
  loadDashboardData();
}

function viewReservationVoucher(id) {
  const r = DataStore.getReservations().find(res => res.id === id);
  if (!r) return;

  alert(
    `COMPROBANTE DE HOSPEDAJE - GUAMAL MINI BARRIO (VILLA EL REMANSO)\n` +
    `------------------------------------------------------------\n` +
    `Código de Reserva: ${r.id}\n` +
    `Huésped Titular: ${r.guestName}\n` +
    `Cabaña Asignada: ${r.propertyName}\n` +
    `Fechas de Estancia: ${r.checkIn} al ${r.checkOut} (${r.nights} noches)\n` +
    `Total Liquidado: ${DataStore.formatCOP(r.totalPrice)}\n` +
    `Anticipo Recibido (50%): ${DataStore.formatCOP(r.advancePaid)}\n` +
    `Saldo a Pagar en Recepción: ${DataStore.formatCOP(r.balanceDue)}\n` +
    `Estado Actual: ${r.status}`
  );
}

// ==============================================================================
// 5. CALENDARIO DE OCUPACIÓN GANTT
// ==============================================================================
function renderGanttCalendar() {
  const container = document.getElementById('ganttTimelineWrapper');
  if (!container) return;

  const cabins = DataStore.getCabins();
  const reservations = DataStore.getReservations().filter(r => r.status !== 'CANCELADA');

  const days = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      dateStr: d.toISOString().split('T')[0],
      label: `${d.getDate()} ${d.toLocaleString('es-CO', { month: 'short' })}`
    });
  }

  const daysHeaderHtml = days.map(d => `<div class="gantt-cell">${d.label}</div>`).join('');

  const rowsHtml = cabins.map(cabin => {
    const cabinRes = reservations.filter(r => r.propertyId === cabin.id);

    return `
      <div style="display:grid; grid-template-columns:160px 1fr; border-bottom:1px solid var(--color-border); align-items:center;">
        <div style="padding:12px; font-weight:bold; color:var(--color-guamal-green); background-color:var(--color-surface-hover); border-right:1px solid var(--color-border);">
          ${cabin.name}
          <div style="font-size:0.7rem; color:var(--color-text-muted); font-weight:normal;">Máx ${cabin.capacity} pers.</div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(14, 1fr); height:54px; position:relative; align-items:center;">
          ${days.map(() => `<div class="gantt-cell" style="border-right:1px solid #F1F5F9; height:100%;"></div>`).join('')}
          ${renderGanttBars(cabinRes, days)}
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div style="display:grid; grid-template-columns:160px 1fr; background-color:var(--color-surface-hover); border-bottom:1px solid var(--color-border); font-size:0.75rem; font-weight:bold; text-align:center;">
      <div style="padding:10px; border-right:1px solid var(--color-border);">Cabaña</div>
      <div style="display:grid; grid-template-columns:repeat(14, 1fr); padding:10px 0;">${daysHeaderHtml}</div>
    </div>
    ${rowsHtml}
  `;
}

function renderGanttBars(cabinRes, days) {
  return cabinRes.map(r => {
    const startIdx = days.findIndex(d => d.dateStr === r.checkIn);
    const endIdx = days.findIndex(d => d.dateStr === r.checkOut);

    if (startIdx === -1 && endIdx === -1) return '';

    const safeStart = startIdx >= 0 ? startIdx : 0;
    const safeEnd = endIdx >= 0 ? endIdx : 13;
    const span = Math.max(safeEnd - safeStart, 1);

    const leftPercent = (safeStart / 14) * 100;
    const widthPercent = (span / 14) * 100;

    return `
      <div class="gantt-booking-block" 
           style="left: ${leftPercent}%; width: ${widthPercent}%;"
           title="${r.guestName} (${r.checkIn} al ${r.checkOut})">
        ${r.guestName.split(' ')[0]} - ${r.id}
      </div>
    `;
  }).join('');
}

// ==============================================================================
// 6. CATÁLOGO Y EDICIÓN DE CABAÑAS
// ==============================================================================
function renderCabinsTable(permissions) {
  const tbody = document.getElementById('cabinsAdminTbody');
  if (!tbody) return;

  const user = AuthService.getCurrentUser();
  const canEdit = permissions?.canEditPrices ?? (user.role !== 'RECEPCIONISTA');
  const cabins = DataStore.getCabins();

  tbody.innerHTML = cabins.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.capacity} Huéspedes</td>
      <td>${c.rooms} Habs / ${c.bathrooms} Baños</td>
      <td><strong>${DataStore.formatCOP(c.pricePerNight)}</strong></td>
      <td><span class="badge ${c.status === 'DISPONIBLE' ? 'badge-success' : 'badge-warning'}">${c.status}</span></td>
      <td>
        ${canEdit ? `
          <button class="btn btn-outline btn-sm" onclick="editCabinModal('${c.id}')">
            Editar Tarifa / Estado
          </button>
        ` : `
          <span style="font-size:0.75rem; color:var(--color-text-muted);">Solo Lectura</span>
        `}
      </td>
    </tr>
  `).join('');
}

function editCabinModal(cabinId) {
  const user = AuthService.getCurrentUser();
  if (user.role === 'RECEPCIONISTA') {
    alert('Acceso restringido: El rol Recepcionista no tiene permisos para alterar las tarifas oficiales.');
    return;
  }

  const cabin = DataStore.getCabinById(cabinId);
  if (!cabin) return;

  const newPrice = prompt(`Modificar tarifa por noche para ${cabin.name} (COP):`, cabin.pricePerNight);
  if (newPrice !== null && !isNaN(newPrice) && Number(newPrice) > 0) {
    cabin.pricePerNight = Number(newPrice);
    DataStore.saveCabin(cabin);
    showToast('Tarifa Actualizada', `${cabin.name} ahora cuesta ${DataStore.formatCOP(cabin.pricePerNight)} por noche`, 'success');
    renderCabinsTable();
  }
}

// ==============================================================================
// 7. HUÉSPEDES Y LEADS CRM
// ==============================================================================
function renderGuestsAndLeads() {
  const leadsTbody = document.getElementById('leadsTbody');
  if (leadsTbody) {
    const leads = DataStore.getLeads();
    leadsTbody.innerHTML = leads.map(l => `
      <tr>
        <td><strong>${l.fullName}</strong></td>
        <td>${l.guestsCount} personas</td>
        <td>${l.date}</td>
        <td><p style="font-size:0.8rem; margin:0; max-width:260px;">${l.message}</p></td>
        <td><span class="badge ${l.status === 'NUEVO' ? 'badge-warning' : 'badge-info'}">${l.status}</span></td>
        <td>
          <a href="https://wa.me/573150001234" target="_blank" class="btn btn-gold btn-sm">
            Contactar WhatsApp
          </a>
        </td>
      </tr>
    `).join('');
  }
}

// ==============================================================================
// 8. CENTRO DE REPORTES Y EXPORTACIÓN A EXCEL
// ==============================================================================
function exportReservationsToCSV() {
  const user = AuthService.getCurrentUser();
  if (user.role === 'RECEPCIONISTA') {
    showToast('Acceso Denegado', 'Tu rol de Recepción no tiene autorización para exportar balances.', 'danger');
    return;
  }

  const reservations = DataStore.getReservations();
  const headers = ['Código Reserva', 'Titular', 'Teléfono', 'Email', 'Cabaña', 'Check-In', 'Check-Out', 'Noches', 'Huéspedes', 'Total (COP)', 'Anticipo 50%', 'Saldo', 'Estado', 'Fecha Creación'];

  const rows = reservations.map(r => [
    r.id,
    `"${r.guestName}"`,
    `"${r.guestPhone || ''}"`,
    `"${r.guestEmail || ''}"`,
    `"${r.propertyName}"`,
    r.checkIn,
    r.checkOut,
    r.nights,
    r.guestsCount,
    r.totalPrice,
    r.advancePaid || 0,
    r.balanceDue || 0,
    r.status,
    `"${r.createdAt || ''}"`
  ]);

  let csvContent = '\uFEFF' + headers.join(';') + '\n';
  rows.forEach(row => {
    csvContent += row.join(';') + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Reporte_Reservas_Guamal_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Exportación Exitosa', 'El archivo CSV estructurado para Excel ha sido descargado.', 'success');
}

// ==============================================================================
// 9. GESTIÓN DE USUARIOS Y SEGURIDAD (EXCLUSIVO SUPERADMIN)
// ==============================================================================
function renderUsersTable() {
  const tbody = document.getElementById('usersAdminTbody');
  if (!tbody) return;

  tbody.innerHTML = DEMO_USERS.map(u => `
    <tr>
      <td><strong>${u.fullName}</strong></td>
      <td>${u.email}</td>
      <td><span class="badge ${u.role === 'SUPERADMIN' ? 'badge-gold' : u.role === 'ADMINISTRADOR' ? 'badge-success' : 'badge-info'}">${u.role}</span></td>
      <td><span class="badge badge-success">ACTIVO</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick="showToast('Usuario Protegido', 'Perfil de usuario verificado por Jeison Molina', 'info')">
          Auditar
        </button>
      </td>
    </tr>
  `).join('');
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'CONFIRMADA': return 'badge-success';
    case 'PENDIENTE':  return 'badge-warning';
    case 'CANCELADA':  return 'badge-danger';
    default:           return 'badge-info';
  }
}
