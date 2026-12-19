# FUTURE_TECHNICAL_ARCHITECTURE.md — Referencia para una versión productiva

> Este documento orienta una futura fase de ingeniería. No implementar esta arquitectura durante la maqueta salvo que el usuario lo solicite expresamente.

## 1. Arquitectura de referencia

- Frontend: React + TypeScript.
- Backend: Laravel API.
- Base de datos: PostgreSQL.
- Colas: Redis + Laravel Queues.
- Tiempo real: Laravel Reverb o solución WebSocket equivalente.
- Archivos: almacenamiento privado compatible con S3.
- IA: proveedor configurable detrás de un servicio propio.
- Observabilidad: logs estructurados, métricas, alertas y auditoría.

La elección final debe validarse con el repositorio, equipo y hosting disponibles.

## 2. Dominios funcionales sugeridos

- Identity & Access: usuarios, roles, equipos, permisos.
- CRM: prospectos, etiquetas, etapas, asignaciones.
- Conversations: canales, conversaciones, mensajes, adjuntos.
- Integrations: webhooks, credenciales cifradas, estados de conexión.
- Scheduling: citas, disponibilidad, calendarios externos.
- Tasks: tareas, recordatorios y vencimientos.
- AI Assistant: resúmenes, clasificación sugerida, respuestas sugeridas.
- Campaigns: segmentos, plantillas, campañas y resultados.
- Imports: lotes, filas, mapeos, errores, duplicados.
- Reporting: métricas y agregaciones.
- Compliance: consentimiento, bajas, auditoría y retención.

## 3. Entidades iniciales

- users
- teams
- team_members
- leads
- lead_contacts
- lead_tags
- tags
- pipelines
- pipeline_stages
- lead_stage_history
- lead_assignments
- channels
- conversations
- conversation_participants
- messages
- message_templates
- appointments
- tasks
- activities
- campaigns
- campaign_recipients
- import_batches
- import_rows
- consent_records
- suppression_list
- ai_suggestions
- audit_logs
- integration_accounts
- webhook_events

Definir índices y restricciones después del análisis de volumen, concurrencia y reglas finales.

## 4. Importación robusta

- Subida a almacenamiento privado.
- Validación de extensión, MIME, tamaño y contenido.
- Procesamiento asíncrono por lotes.
- Mapeo de columnas configurable.
- Normalización E.164 de teléfonos con país configurable.
- Detección de duplicados con coincidencias exactas y revisión de posibles coincidencias.
- Reporte de filas aceptadas, omitidas y rechazadas.
- Idempotencia para evitar duplicar una importación repetida.
- Auditoría del usuario que importó y de las decisiones tomadas.

## 5. WhatsApp y omnicanalidad

- Utilizar APIs oficiales y cuentas autorizadas.
- Verificar elegibilidad, permisos, onboarding y revisión de Meta.
- Recibir eventos mediante webhooks verificados.
- Persistir mensajes entrantes y salientes con identificadores del proveedor.
- Manejar estados de enviado, entregado, leído y fallido cuando el canal los provea.
- Controlar ventana de servicio, plantillas, opt-in, opt-out y políticas vigentes.
- Implementar colas, reintentos con backoff, idempotencia y límites por canal.
- Separar el proveedor de mensajería de la lógica de CRM mediante adaptadores.

No asumir que Marketplace o TikTok ofrecen acceso universal a mensajes privados. Validar producto, permisos y disponibilidad de API antes de comprometer esa función.

## 6. IA asistencial

La IA debe operar mediante servicios controlados:
- Resumen de conversación.
- Clasificación sugerida con razones.
- Respuesta sugerida basada en información aprobada.
- Siguiente mejor acción.
- Extracción de acuerdos y tareas desde notas.

Guardar:
- Entrada/contexto utilizado (con política de minimización).
- Salida del modelo.
- Modelo y versión.
- Fecha.
- Usuario que revisó.
- Resultado: aceptada, editada o descartada.

No ejecutar cambios críticos sin aprobación. No permitir que la IA invente cuotas, precios, términos contractuales o disponibilidad.

## 7. Concurrencia para 50 ejecutivos

- Asignación única y controlada de conversaciones.
- Bloqueo optimista o control de versión al editar.
- Presencia/estado de agentes si se requiere.
- Auditoría de reasignaciones.
- Notificaciones en tiempo real.
- Políticas para evitar respuestas simultáneas y duplicadas.
- Pruebas de carga para concurrencia esperada; 50 usuarios no determinan por sí solos el dimensionamiento.

## 8. Seguridad y cumplimiento

- Autenticación segura y autorización por rol/equipo.
- Cifrado en tránsito y protección de secretos.
- Cifrado de credenciales de integraciones.
- Verificación de firmas de webhooks.
- Rate limiting.
- Auditoría de acceso y cambios.
- Minimización de datos y políticas de retención.
- Consentimiento, finalidad, origen y evidencia.
- Gestión de solicitudes de oposición y supresión.
- Evaluación legal de la normativa peruana de protección de datos y políticas de cada plataforma antes de producción.

## 9. Integraciones de calendario

- Google Calendar API y Microsoft Graph como conectores independientes.
- OAuth con scopes mínimos.
- Gestión de refresh tokens de forma segura.
- Sincronización de eventos e idempotencia.
- Tratamiento de conflictos y cancelaciones.
- Zona horaria configurable; almacenar fechas en UTC y presentar zona local.

## 10. Etapas sugeridas de implementación real

1. Descubrimiento, reglas comerciales y modelo de datos.
2. CRM base, usuarios, equipos y carga Excel.
3. WhatsApp oficial y bandeja compartida.
4. Agenda, tareas y seguimiento.
5. IA asistencial.
6. Integraciones Meta/TikTok según permisos.
7. Reportes, hardening, seguridad y despliegue.

Cada fase debe tener criterios de aceptación, pruebas y estimación independiente.
