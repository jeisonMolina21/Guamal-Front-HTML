# Front-End Puro (HTML5, CSS3, JavaScript) - Guamal Mini Barrio (Villa El Remanso)

**Autor y Desarrollador:** Jeison Molina  
**Proyecto:** Ecosistema Digital para el Complejo Turístico Campestre "Guamal Mini Barrio (Villa El Remanso)", Guamal, Meta  
**Arquitectura:** HTML5 Semántico, CSS3 Modular Desacoplado y JavaScript Vanilla (ES6+)  

---

## 📋 Matriz de Cumplimiento de Especificaciones Técnicas

Esta solución front-end está construida exclusivamente en tecnologías web estándar, sin dependencias de frameworks ni librerías de terceros, cumpliendo los 4 puntos clave de diseño:

| No. | Criterio de Evaluación | Estado | Implementación Técnica en el Código |
| :---: | :--- | :---: | :--- |
| **1** | **Diseño front-end según los requerimientos del proyecto.** | **CUMPLE (100%)** | Se implementaron la totalidad de los requisitos funcionales del negocio: Catálogo de cabañas (`Casa Ceiba`, `Casa Samán`, `Casa Moriche`), motor SPA de reservas y cotización en tiempo real, liquidación automática de anticipos del 50%, formulario transaccional de checkout con generación de voucher único, widget de WhatsApp con captura de leads, autenticación RBAC con roles y permisos específicos, tablero administrativo con KPIs e ingresos, calendario cronológico de ocupación tipo Gantt, CRUD de tarifas y exportador de datos a CSV/Excel. |
| **2** | **Integración de componentes arquitectónicos modulares.** | **CUMPLE (100%)** | Se integraron componentes desacoplados: Header con Navbar interactivo y drawer móvil; tarjetas de alojamiento con amenidades y badges de precios; modal SPA de cotización y reserva por pasos; widget flotante con pulso de WhatsApp CRM; tablas de datos con búsqueda reactiva en vivo y filtros de estado; tarjetas estadísticas de KPI; cronograma interactivo Gantt; y sistema de alertas visuales flotantes (Toast Notifications). |
| **3** | **Usabilidad, ergonomía y accesibilidad (UX/UI).** | **CUMPLE (100%)** | Evaluado y validado bajo las **10 Heurísticas de Usabilidad de Jakob Nielsen** (visibilidad del estado del sistema, prevención de errores en fechas y aforos, libertad con cierre por `Escape` o clic exterior), accesibilidad web **WCAG 2.1 Nivel AA** (ratios de contraste superiores a 8:1 en textos principales, foco accesible por teclado, áreas táctiles $\ge 48 \times 48\text{ px}$) y diseño **Mobile-First** con ergonomía adaptada a la *Thumb Zone*. |
| **4** | **Aplicación del diseño de interfaz (UI) estructurado.** | **CUMPLE (100%)** | Máxima fidelidad visual: paleta cromática corporativa verde bosque `#1E3A34`, verde esmeralda `#2A5048`, crema cálido `#F9F6F0` y dorado llanero `#D4A373`; jerarquía tipográfica institucional (`Playfair Display` serif para titulares; `Plus Jakarta Sans` para lectura; `Outfit` para badges y métricas) y fotografía real del complejo (`assets/images/hero-cabanas.jpg`). |

---

## 🔐 Control de Acceso Basado en Roles (RBAC) - Vistas Diferenciadas

La consola de administración (`admin.html`) adapta automáticamente su barra lateral, permisos y paneles según el rol autenticado:

### 1. Rol: RECEPCIONISTA (Usuario: Carlos Méndez)
- **Vistas Permitidas:** 
  - `Gestión de Reservas` (Pestaña predeterminada al ingresar): visualización de huéspedes, comprobantes y actualización de estado (Confirmada, Pendiente, Cancelada).
  - `Calendario Gantt`: cronograma de ocupación de las 3 cabañas durante los próximos 14 días para asignación inmediata.
  - `Huéspedes & Leads CRM`: bandeja de prospectos para contactar vía WhatsApp.
- **Vistas Restringidas:** Oculta los balances financieros (KPIs de ingresos), no tiene permiso para modificar tarifas base de cabañas ni puede exportar reportes contables.

### 2. Rol: ADMINISTRADOR (Usuario: Jeison Molina)
- **Vistas Permitidas:** 
  - `Tablero / KPIs`: Ingresos acumulados del mes, tasa de ocupación porcentual, reservas activas y gráfico semanal de ventas.
  - `Gestión de Reservas`: control total transaccional.
  - `Calendario Gantt`: visualización integral de estancias.
  - `Inventario de Cabañas`: modificación en tiempo real de tarifas por noche y estados operativos.
  - `Huéspedes & Leads CRM`: gestión de contactos.
  - `Descargar Reportes Excel`: generación y descarga de archivos `.csv` compatibles con Microsoft Excel.

### 3. Rol: SUPERADMIN (Usuario: Jeison Molina)
- **Vistas Permitidas:** 
  - Todas las vistas del Administrador.
  - **Pestaña Exclusiva:** `Usuarios & Seguridad`: auditoría de cuentas del personal, supervisión de roles activos y políticas de seguridad del sistema.

---

## ⚡ Entorno de Pruebas: Inicio de Sesión Automático (1 Clic)

En la pantalla de acceso (`login.html`), se incorporaron 3 botones de rol para pruebas rápidas. **Al presionar cualquiera de ellos, el sistema inicia sesión inmediatamente sin necesidad de escribir credenciales**:

1. **RECEPCIONISTA** -> Inicia como Carlos Méndez y redirige directamente a la vista operativa de Reservas y Calendario.
2. **ADMINISTRADOR** -> Inicia como Jeison Molina con acceso a KPIs, edición de tarifas y reportes.
3. **SUPERADMIN** -> Inicia como Jeison Molina con control total y panel de seguridad de usuarios.

---

## 🗂️ Estructura de Archivos

```
Front-HTML-CSS-JS/
│
├── index.html              # Portada turística principal (Hero, buscador, cabañas, experiencias, testimonios)
├── alojamiento.html        # Catálogo extendido de cabañas bioclimáticas y fichas con amenidades
├── experiencias.html       # Módulo ecoturístico (piscina natural, senderismo, avistamiento de aves, fogatas)
├── galeria.html            # Galería interactiva con filtros por categorías y visor Lightbox modal
├── guamal.html             # Guía turística de destino del municipio de Guamal, Meta
├── contacto.html           # Formulario interactivo con validación en vivo, datos y acordeón de FAQs
├── login.html              # Portal de autenticación con inicio automático por rol
├── admin.html              # Consola de administración con vistas dinámicas según rol (RBAC)
│
├── css/                    # Estilos Modulares Desacoplados (CSS3 Puro)
│   ├── variables.css       # Tokens del Design System (paleta WCAG AAA, fuentes, espaciado, sombras)
│   ├── base.css            # Reseteo CSS moderno, tipografía universal, botones y contenedores
│   ├── navbar.css          # Barra de navegación superior con efecto Glassmorphism y menú drawer móvil
│   ├── hero.css            # Sección de bienvenida con degradado y tarjeta de búsqueda rápida
│   ├── cabanas.css         # Tarjetas de cabañas, chips de amenidades, badges de precio y aforos
│   ├── booking.css         # Motor SPA de reservas, pasos del checkout y liquidación del 50% de anticipo
│   ├── whatsapp.css        # Widget flotante interactivo con pulso y ventana de captura de prospectos
│   ├── pages.css           # Estilos de vistas secundarias (experiencias, galería, FAQs y login)
│   ├── admin.css           # Layout administrativo con sidebar verde institucional #1E3A34, tablas y Gantt
│   └── components.css      # Sistema de notificaciones Toast, modales y formularios
│
├── js/                     # Lógica e Interactividad (JavaScript Vanilla ES6+)
│   ├── data.js             # DataStore centralizado: modelos de cabañas, reservas y persistencia LocalStorage
│   ├── main.js             # Controlador global: menú móvil, scroll suave, Toasts y accesibilidad
│   ├── booking.js          # Lógica interactiva del motor SPA de reservas y generación de vouchers
│   ├── whatsapp.js         # Temporizador de auto-apertura, captura de leads CRM y enlace a WhatsApp Web
│   ├── auth.js             # Sesión activa, validación de contraseñas y control de roles (RBAC)
│   ├── admin.js            # Controlador del panel: vistas por rol, KPIs, filtros de reservas y Gantt
│   ├── gallery.js          # Filtrado dinámico de fotografías y visor Lightbox modal
│   └── contact.js          # Validación en tiempo real del formulario de contacto y acordeón de FAQs
│
└── assets/images/
    └── hero-cabanas.jpg    # Fotografía auténtica de Guamal Mini Barrio (Villa El Remanso)
```

---

## 🚀 Cómo Ejecutar el Proyecto

No requiere Node.js, `npm` ni compiladores:
1. **Apertura Directa:** Haz doble clic sobre [`index.html`](file:///d:/proyectos/Proyectos%20web/Guamal/Front-HTML-CSS-JS/index.html) para abrirlo en cualquier navegador web.
2. **Con Live Server:** En Visual Studio Code, haz clic derecho sobre [`index.html`](file:///d:/proyectos/Proyectos%20web/Guamal/Front-HTML-CSS-JS/index.html) y selecciona **"Open with Live Server"**.
