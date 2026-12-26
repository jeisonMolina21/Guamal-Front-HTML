/**
 * ==============================================================================
 * PROYECTO: Guamal Mini Barrio (Villa El Remanso) - Ecosistema Front-End
 * ARCHIVO: data.js
 * DESCRIPCIÓN: Datos iniciales del dominio turístico, modelos de cabañas,
 *              persistencia de reservas y leads en LocalStorage.
 * AUTOR: Jeison Molina
 * ==============================================================================
 */

// Claves de LocalStorage para aislamiento y persistencia
const STORAGE_KEYS = {
  CABINS: 'gmb_cabins',
  RESERVATIONS: 'gmb_reservations',
  LEADS: 'gmb_leads',
  AUTH: 'gmb_auth_session',
  SETTINGS: 'gmb_settings'
};

// ==============================================================================
// 1. CATÁLOGO INICIAL DE CABAÑAS (Guamal Mini Barrio - Villa El Remanso)
// ==============================================================================
const INITIAL_CABINS = [
  {
    id: 'casa-ceiba',
    name: 'Casa Ceiba',
    subtitle: 'La joya bioclimática para familias numerosas',
    capacity: 10,
    rooms: 3,
    bathrooms: 2,
    pricePerNight: 450000,
    status: 'DISPONIBLE',
    image: 'assets/images/hero-cabanas.jpg',
    description: 'Espaciosa cabaña campestre rodeada de árboles nativos y senderos empedrados. Dispone de cocina integral totalmente equipada, sala de estar abierta, asador BBQ y zona de hamacas con vista a la cordillera.',
    amenities: ['Jacuzzi Privado', 'Cocina Equipada', 'Zona BBQ', 'Wifi Fibra Óptica', 'Balcón con Hamacas', 'Parqueadero Privado', 'Pet Friendly'],
    rules: ['Check-in: 3:00 PM', 'Check-out: 12:00 PM', 'No fumar en habitaciones', 'Música moderada después de 10:00 PM']
  },
  {
    id: 'casa-saman',
    name: 'Casa Samán',
    subtitle: 'Confort moderno y serenidad tropical',
    capacity: 8,
    rooms: 2,
    bathrooms: 2,
    pricePerNight: 380000,
    status: 'DISPONIBLE',
    image: 'assets/images/hero-cabanas.jpg',
    description: 'Diseñada con techos altos y ventilación cruzada que mantienen una temperatura fresca todo el día. Cuenta con amplios ventanales, Smart TV, cocina tipo americano y acceso directo al sendero del río.',
    amenities: ['Balcón con Hamacas', 'Cocina Integral', 'Smart TV 55"', 'Parqueadero Privado', 'Wifi de Alta Velocidad', 'Ducha al Aire Libre'],
    rules: ['Check-in: 3:00 PM', 'Check-out: 12:00 PM', 'Capacidad estricta 8 personas', 'Respetar flora y fauna local']
  },
  {
    id: 'casa-moriche',
    name: 'Casa Moriche',
    subtitle: 'Refugio íntimo y desconexión total',
    capacity: 5,
    rooms: 2,
    bathrooms: 1,
    pricePerNight: 290000,
    status: 'DISPONIBLE',
    image: 'assets/images/hero-cabanas.jpg',
    description: 'Acogedora cabaña campestre ideal para parejas o familias pequeñas. Estructura bioclimática, terraza privada con mecedoras tradicionales y área de fogata exterior bajo las estrellas llaneras.',
    amenities: ['Terraza Privada', 'Mini Bar', 'Zona de Fogata', 'Ventilación Natural', 'Wifi Gratuito', 'Jardín de Aves'],
    rules: ['Check-in: 3:00 PM', 'Check-out: 12:00 PM', 'Área de fogata supervisada', 'No dejar residuos en senderos']
  }
];

// ==============================================================================
// 2. RESERVAS INICIALES DE PRUEBA (Nombres Ficticios)
// ==============================================================================
const INITIAL_RESERVATIONS = [
  {
    id: 'GMB-2026-0891',
    propertyId: 'casa-ceiba',
    propertyName: 'Casa Ceiba',
    guestName: 'Alejandro Morales',
    guestEmail: 'alejandro.morales@correo.com',
    guestPhone: '+57 315 220 1144',
    guestDoc: '1018234567',
    checkIn: '2026-10-15',
    checkOut: '2026-10-18',
    nights: 3,
    guestsCount: 6,
    totalPrice: 1350000,
    advancePaid: 675000,
    balanceDue: 675000,
    status: 'CONFIRMADA',
    createdAt: '2026-10-08T14:22:00Z',
    paymentMethod: 'Transferencia Bancaria'
  },
  {
    id: 'GMB-2026-0892',
    propertyId: 'casa-saman',
    propertyName: 'Casa Samán',
    guestName: 'Camila Restrepo',
    guestEmail: 'camila.restrepo@correo.com',
    guestPhone: '+57 311 885 9922',
    guestDoc: '52987123',
    checkIn: '2026-10-20',
    checkOut: '2026-10-22',
    nights: 2,
    guestsCount: 4,
    totalPrice: 760000,
    advancePaid: 380000,
    balanceDue: 380000,
    status: 'PENDIENTE',
    createdAt: '2026-10-09T09:15:00Z',
    paymentMethod: 'Nequi'
  },
  {
    id: 'GMB-2026-0893',
    propertyId: 'casa-moriche',
    propertyName: 'Casa Moriche',
    guestName: 'David Quintana',
    guestEmail: 'david.quintana@correo.com',
    guestPhone: '+57 318 440 7733',
    guestDoc: '80452119',
    checkIn: '2026-10-25',
    checkOut: '2026-10-27',
    nights: 2,
    guestsCount: 2,
    totalPrice: 580000,
    advancePaid: 290000,
    balanceDue: 290000,
    status: 'CONFIRMADA',
    createdAt: '2026-10-10T16:40:00Z',
    paymentMethod: 'Daviplata'
  }
];

// ==============================================================================
// 3. PROSPECTOS DE WHATSAPP / LEADS CRM (Nombres Ficticios)
// ==============================================================================
const INITIAL_LEADS = [
  {
    id: 'LEAD-101',
    fullName: 'Valentina Torres',
    phone: '+57 312 990 4411',
    guestsCount: 5,
    message: 'Hola, quisiera asesoría para encontrar una cabaña para el próximo fin de semana.',
    date: '2026-10-10 11:30 AM',
    status: 'ATENDIDO'
  },
  {
    id: 'LEAD-102',
    fullName: 'Santiago Herrera',
    phone: '+57 314 332 5566',
    guestsCount: 8,
    message: 'Buenas tardes, ¿tienen disponibilidad de Casa Ceiba con zona de asados?',
    date: '2026-10-10 03:15 PM',
    status: 'NUEVO'
  }
];

// ==============================================================================
// 4. MÉTODOS DE ACCESO Y PERSISTENCIA (Data Store)
// ==============================================================================
const DataStore = {
  // Cabañas
  getCabins() {
    const stored = localStorage.getItem(STORAGE_KEYS.CABINS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.CABINS, JSON.stringify(INITIAL_CABINS));
      return INITIAL_CABINS;
    }
    return JSON.parse(stored);
  },

  getCabinById(id) {
    const cabins = this.getCabins();
    return cabins.find(c => c.id === id) || null;
  },

  saveCabin(cabin) {
    const cabins = this.getCabins();
    const index = cabins.findIndex(c => c.id === cabin.id);
    if (index >= 0) {
      cabins[index] = cabin;
    } else {
      cabins.push(cabin);
    }
    localStorage.setItem(STORAGE_KEYS.CABINS, JSON.stringify(cabins));
    return cabin;
  },

  // Reservas
  getReservations() {
    const stored = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(INITIAL_RESERVATIONS));
      return INITIAL_RESERVATIONS;
    }
    return JSON.parse(stored);
  },

  createReservation(reservationData) {
    const reservations = this.getReservations();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const newReservation = {
      id: `GMB-2026-${randomCode}`,
      createdAt: new Date().toISOString(),
      status: 'CONFIRMADA',
      ...reservationData
    };
    reservations.unshift(newReservation);
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
    return newReservation;
  },

  updateReservationStatus(id, newStatus) {
    const reservations = this.getReservations();
    const target = reservations.find(r => r.id === id);
    if (target) {
      target.status = newStatus;
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
      return true;
    }
    return false;
  },

  // Leads CRM
  getLeads() {
    const stored = localStorage.getItem(STORAGE_KEYS.LEADS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(INITIAL_LEADS));
      return INITIAL_LEADS;
    }
    return JSON.parse(stored);
  },

  saveLead(leadData) {
    const leads = this.getLeads();
    const newLead = {
      id: `LEAD-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleString('es-CO'),
      status: 'NUEVO',
      ...leadData
    };
    leads.unshift(newLead);
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
    return newLead;
  },

  // Formateador de moneda en Pesos Colombianos (COP)
  formatCOP(amount) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(amount);
  }
};
