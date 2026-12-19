# Conecta CRM — Documentación del prototipo

## Objetivo
Construir un prototipo frontend navegable y funcional a nivel de interacción para validar con el cliente la experiencia de un CRM comercial especializado en captación, atención, seguimiento y conversión de prospectos.

El producto futuro estará orientado inicialmente a:
- Una base existente de aproximadamente 1,500 contactos importada desde Excel.
- Una operación de hasta 50 ejecutivos, con supervisores y administradores.
- WhatsApp Business como canal prioritario.
- Agenda interna y futura sincronización con Google Calendar y Microsoft Outlook.
- IA asistencial: recomienda, resume y propone; el ejecutivo decide y ejecuta.

## Cómo ejecutar el prototipo

No requiere compilación, Node.js ni backend. Existen dos opciones:
1. **Apertura directa:** Haz doble clic en `conecta_crm_maqueta.html` desde el explorador de archivos (se utilizan scripts clásicos compatibles con `file://`).
2. **Servidor local (XAMPP):** Con Apache encendido, abre `http://localhost/crm-pandero/` (redirige automáticamente desde `index.html` a `conecta_crm_maqueta.html`).

Todos los datos modificados se persisten en `localStorage` bajo la clave `conecta_crm_demo_v1`. Puedes volver al estado inicial en cualquier momento con el botón **“Restablecer datos de demostración”** del menú lateral o en **Configuración → IA y datos demo**.

## Estructura de archivos

- `index.html`: Redirección automática hacia `conecta_crm_maqueta.html`.
- `conecta_crm_maqueta.html`: Contenedor principal (`AppShell`, sidebar, topbar y carga modular).
- `assets/css/styles.css`: Sistema visual basado en `docs/DESIGN.md` (paleta, tipografía, componentes, responsive).
- `assets/js/seed.js`: Datos ficticios coherentes (26 prospectos detallados sobre base total simulada de 1,500, 50 usuarios, 4 equipos, conversaciones, citas, tareas, campañas, integraciones, automatizaciones y configuración).
- `assets/js/store.js`: Store reactivo con persistencia en `localStorage`, normalización de teléfonos, detección de duplicados, conflictos de horario, supresión y utilidades IA deterministas.
- `assets/js/components.js`: Componentes reutilizables (`badges`, `modal`, `confirmDialog`, `toast`, `pagination`, `emptyState`), formularios con validación y drawer **Ficha 360°**.
- `assets/js/pages/`: Módulos navegables:
  - `dashboard.js`, `leads.js`, `import.js`, `inbox.js`, `agenda.js`, `pipeline.js`, `assistant.js`
  - `tasks.js`, `campaigns.js`, `reports.js`, `users.js`, `integrations.js`, `automation.js`, `settings.js`
- `assets/js/app.js`: Router, búsqueda global, notificaciones, selector de rol (demostrativo) y guía interactiva de los Flujos A–E.

## Documentos de referencia
- `docs/DESIGN.md`: sistema visual, componentes, navegación y criterios UX.
- `docs/PRODUCT_SPEC.md`: módulos, roles, reglas comerciales y flujos.
- `docs/PROTOTYPE_SCOPE.md`: qué funciona en la maqueta, datos simulados y límites.
- `docs/FUTURE_TECHNICAL_ARCHITECTURE.md`: arquitectura de referencia para una futura versión real.
- `AGENT_PROMPT.md`: instrucción principal para el agente de desarrollo.

## Alcance actual y límites
Esta entrega es un prototipo visual e interactivo sin backend:
- No realiza envíos reales por WhatsApp, Instagram, Facebook, TikTok ni correo.
- No conecta APIs reales ni solicita tokens/credenciales.
- No ejecuta campañas reales ni sincroniza Google Calendar/Outlook.
- No llama a servicios externos de IA; las sugerencias son deterministas.
- La identidad visual basada en azul profundo, azul corporativo, turquesa y naranja es una referencia inicial independiente; no utiliza logotipos oficiales ni afirma afiliación con Pandero.

## Pendientes de validación con el cliente
- Confirmar estructura real del archivo Excel de 1,500 contactos y reglas exactas de duplicados/fusión.
- Definir política de consentimiento y evidencia disponible antes de habilitar campañas de reactivación.
- Confirmar catálogo definitivo de productos, etiquetas, motivos de pérdida y reglas de asignación por equipo.
- Validar permisos y cuentas disponibles para WhatsApp Business Platform, Meta (Instagram/Messenger/Lead Ads), TikTok Lead Generation y Marketplace.
- Definir si se requiere lectura automática de archivos `.xlsx` en cliente o procesamiento asíncrono en backend durante la fase productiva.
