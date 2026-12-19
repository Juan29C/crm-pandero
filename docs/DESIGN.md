# DESIGN.md — Sistema de diseño de Conecta CRM

## 1. Dirección visual

Diseñar un CRM SaaS B2B moderno, profesional, claro y orientado a productividad comercial. La interfaz debe transmitir confianza, orden, control y agilidad. Evitar una apariencia recargada o excesivamente publicitaria.

La referencia visual inicial es la comunicación de Pandero Casa compartida por el cliente: predominio de azul marino, blanco y turquesa. Se incorpora naranja como color de acento para acciones comerciales y alertas. Esta es una propuesta de interfaz independiente; no implica que Conecta CRM sea un producto oficial de Pandero.

## 2. Paleta

| Token | Valor | Uso |
|---|---|---|
| `--navy` | `#102D52` | Sidebar, encabezados y navegación |
| `--blue` | `#1762A5` | Acciones secundarias, enlaces y selección |
| `--teal` | `#16AA9D` | Acción primaria positiva, éxito y elementos IA |
| `--orange` | `#F28B32` | Prioridad comercial, avisos y CTA secundarios |
| `--ink` | `#172B43` | Texto principal |
| `--muted` | `#718096` | Texto auxiliar |
| `--bg` | `#F4F7FB` | Fondo general |
| `--white` | `#FFFFFF` | Superficies |
| `--line` | `#E7EDF3` | Bordes y divisores |
| `--red` | `#E36C72` | Errores, bloqueos y estados críticos |
| `--green` | `#26A47A` | Confirmación y éxito |

Usar fondos suaves para estados; no comunicar estado solamente mediante color: acompañar con texto o icono.

## 3. Tipografía y jerarquía

- Usar Inter si está disponible; en caso contrario, system-ui.
- Títulos de página: 24–28 px, peso 700/800.
- Títulos de tarjetas: 13–16 px, peso 700.
- Texto principal: 13–14 px.
- Texto auxiliar: 10–12 px, sin bajar de 10 px en información importante.
- Mantener jerarquía consistente y legible.

## 4. Layout

- Sidebar persistente en escritorio, azul marino, con grupos de navegación.
- Topbar con breadcrumb, búsqueda global, notificaciones y usuario.
- Área principal sobre fondo gris azulado muy claro.
- Tarjetas blancas con borde sutil, radio entre 12 y 16 px y sombra discreta.
- Tablas con encabezados suaves, filas legibles y acciones contextuales.
- En móvil: sidebar colapsable o navegación compacta; tablas con scroll horizontal; formularios en una columna.

## 5. Componentes

Crear componentes reutilizables para:
- `AppShell`, `Sidebar`, `Topbar`, `PageHeader`.
- `KpiCard`, `DataTable`, `SearchInput`, `FilterBar`.
- `StatusBadge`, `TemperatureBadge`, `ProbabilityBadge`.
- `Avatar`, `EmptyState`, `Modal`, `Drawer`, `Toast`.
- `ConversationList`, `ChatBubble`, `MessageComposer`.
- `LeadProfile`, `Timeline`, `TaskCard`.
- `CalendarGrid`, `AppointmentCard`.
- `AiSuggestionPanel`, `ImportStepper`, `ProgressBar`.
- `ConfirmDialog`, `Pagination`.

## 6. Clasificación visual de prospectos

Temperatura:
- Caliente: verde.
- Tibio: naranja/ámbar.
- Frío: gris/azul tenue.

Probabilidad:
- Muy probable.
- Probable.
- Posible.
- Poco probable.

No mezclar temperatura con probabilidad. Mostrar ambos campos por separado. Los valores iniciales son etiquetas comerciales manuales o sugeridas, no predicciones estadísticas verificadas.

## 7. Estados de interfaz obligatorios

Cada módulo debe contemplar:
- Estado normal con datos de demostración.
- Cargando, si aplica a una interacción simulada.
- Sin resultados.
- Error de validación.
- Confirmación de acción.
- Estado vacío con llamada a la acción.
- Elementos deshabilitados cuando la función sea futura/no integrada.

## 8. Interacción y accesibilidad

- Todos los botones deben ejecutar una acción real dentro del prototipo o estar claramente deshabilitados y rotulados como “Próximamente”.
- No usar `href="#"` sin comportamiento.
- Formularios con validación y mensajes comprensibles.
- Modal cerrable con botón, Escape y clic fuera cuando corresponda.
- Foco visible, etiquetas para campos y contraste suficiente.
- Confirmar acciones destructivas.
- Mostrar feedback con toast o mensaje contextual.
- Mantener consistencia entre acciones, navegación y estado.

## 9. Tono de interfaz

Español neutro de Perú. Mensajes breves, claros y profesionales. Ejemplos:
- “Guardar cambios”
- “Asignar ejecutivo”
- “Programar seguimiento”
- “Sugerencia de IA”
- “Revisar importación”
- “Esta acción es una simulación del prototipo”

## 10. Evitar

- No saturar el dashboard con gráficos decorativos.
- No presentar métricas ficticias como datos reales.
- No utilizar branding oficial de terceros sin autorización.
- No usar colores estridentes ni degradados excesivos.
- No diseñar acciones que aparenten enviar WhatsApp real.
