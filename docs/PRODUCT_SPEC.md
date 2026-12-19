# PRODUCT_SPEC.md — Requerimientos funcionales de Conecta CRM

## 1. Contexto y objetivo

Conecta CRM será una plataforma de gestión comercial para centralizar prospectos, conversaciones, citas y seguimientos. El objetivo es mejorar la conversión y reducir oportunidades olvidadas.

Contexto confirmado:
- Base inicial aproximada: 1,500 contactos.
- Fuente inicial: archivos Excel.
- Canal principal esperado: WhatsApp Business.
- Usuarios operativos: aproximadamente 50 ejecutivos.
- Agenda: calendario interno y futura integración con Google Calendar y Outlook.
- IA: modalidad asistencial, con aprobación humana.

Los canales adicionales considerados son Instagram Direct, Facebook Messenger, formularios Lead Ads, TikTok Lead Generation y formularios web. Su disponibilidad depende de permisos, APIs y cuentas del cliente.

## 2. Roles

### Administrador
- Gestiona configuración general, usuarios, roles, equipos e integraciones.
- Consulta todos los prospectos, conversaciones y reportes.
- Define reglas de asignación y catálogos.

### Supervisor
- Visualiza el rendimiento y carga del equipo asignado.
- Distribuye o reasigna prospectos.
- Supervisa conversaciones, citas y seguimientos.
- Consulta reportes de su equipo.

### Ejecutivo
- Consulta prospectos asignados.
- Atiende conversaciones.
- Registra resultados de llamadas y citas.
- Actualiza temperatura, probabilidad y etapa comercial.
- Programa tareas y seguimientos.
- Acepta, edita o descarta sugerencias de IA.

### Auditor/solo lectura (opcional futuro)
- Consulta registros e historial sin modificarlos.

## 3. Módulos

### 3.1 Dashboard
Mostrar:
- Total de prospectos.
- Prospectos calientes, tibios y fríos.
- Pendientes de atención.
- Seguimientos vencidos y próximos.
- Citas de hoy y próximas.
- Ejecutivos activos y carga por equipo.
- Conversión por etapa y canal.
- Actividad reciente.

Los indicadores de prototipo deben rotularse como datos de demostración.

### 3.2 Base de prospectos
Campos sugeridos:
- Nombre y apellidos.
- Teléfono normalizado con código de país.
- Correo electrónico.
- Producto de interés (Casa, Auto u otro configurable).
- Temperatura (caliente, tibio, frío).
- Probabilidad comercial (muy probable, probable, posible, poco probable).
- Etapa del embudo.
- Ejecutivo responsable y equipo.
- Canal y campaña de origen.
- Fecha de última interacción.
- Próxima acción y fecha de seguimiento.
- Consentimiento, fuente y evidencia disponible.
- Observaciones y etiquetas.

Acciones:
- Buscar y filtrar.
- Crear y editar prospecto.
- Ver ficha 360°.
- Asignar/reasignar ejecutivo.
- Cambiar etiquetas y etapa.
- Registrar llamada, cita, nota o resultado.
- Consultar timeline.

### 3.3 Importación Excel
Flujo de 5 pasos:
1. Seleccionar archivo `.xlsx` o `.csv`.
2. Detectar encabezados y permitir mapear columnas.
3. Validar campos y normalizar teléfonos.
4. Detectar posibles duplicados.
5. Mostrar resumen y confirmar importación simulada.

Reglas:
- Nunca sobrescribir silenciosamente un registro existente.
- Detectar duplicados principalmente por teléfono normalizado; usar correo como señal secundaria.
- Permitir revisar coincidencias y decidir omitir, actualizar o crear como nuevo.
- Mostrar errores por fila y permitir descargar/revisar un reporte de errores (en prototipo, simulado).
- Conservar origen del registro y fecha de importación.
- No inferir consentimiento por tener un número telefónico.
- En prototipo, no enviar los datos a ningún servidor; simular la previsualización con datos de ejemplo o lectura local si el agente decide implementarla.

### 3.4 Bandeja omnicanal
- Lista de conversaciones con canal, nombre, última interacción, estado y ejecutivo.
- Filtros por canal, equipo, ejecutivo, estado y temperatura.
- Vista de conversación con historial simulado.
- Panel de ficha del prospecto.
- Asignar, transferir, cerrar y reabrir conversación.
- Registrar nota interna.
- Respuesta de demostración: al enviar, agregar el mensaje a la conversación local y mostrar etiqueta “Simulación”.
- Sugerencia de IA visible y editable; nunca enviar automáticamente.

Canales representados:
- WhatsApp Business (prioritario).
- Instagram.
- Facebook Messenger.
- TikTok/formularios como fuente de prospectos, no asumir mensajería bidireccional.
- Web.

### 3.5 Ficha 360° del prospecto
Secciones:
- Datos generales y contacto.
- Temperatura y probabilidad.
- Producto de interés.
- Ejecutivo y equipo.
- Conversaciones por canal.
- Timeline de llamadas, mensajes, citas, notas y cambios.
- Tareas pendientes.
- Consentimiento y origen del contacto.
- Recomendación de siguiente paso.

### 3.6 Embudo comercial
Etapas iniciales configurables:
1. Nuevo.
2. Contactado.
3. Interesado.
4. Cita programada.
5. Cita realizada.
6. Seguimiento.
7. Negociación / evaluación.
8. Ganado.
9. Perdido.

Permitir mover tarjetas entre columnas en el prototipo y reflejar el cambio en la ficha y contadores. Al marcar perdido, solicitar motivo. Al marcar ganado, solicitar fecha y datos básicos del cierre.

### 3.7 Agenda y citas
- Vistas mensual, semanal y diaria.
- Crear, editar, cancelar y reprogramar cita.
- Asociar prospecto, ejecutivo, fecha, hora, modalidad y notas.
- Estados: programada, confirmada, realizada, no asistió, cancelada, reprogramada.
- Crear recordatorio y tarea vinculada.
- Mostrar conflictos de horario en una misma agenda de ejecutivo (simulado).
- Diseñar puntos de integración con Google Calendar y Outlook, pero no conectar cuentas reales en el prototipo.

### 3.8 Tareas y seguimientos
- Crear tarea manual.
- Programar próximo contacto.
- Asignar responsable.
- Prioridad y vencimiento.
- Estados: pendiente, en progreso, completada, vencida.
- Relacionar tarea con prospecto y cita.
- Mostrar alertas de vencimiento.
- Evitar crear seguimientos duplicados para el mismo prospecto y momento.

### 3.9 Asistente IA (asistencial)
Funciones simuladas:
- Resumir historial.
- Recomendar temperatura y probabilidad con explicación.
- Sugerir respuesta a una conversación.
- Recomendar siguiente acción.
- Proponer fecha de seguimiento.
- Preparar resumen posterior a una cita a partir de notas ingresadas.
- Detectar objeciones e intención de compra como sugerencias.

Reglas:
- La IA no modifica automáticamente datos comerciales.
- El ejecutivo debe aceptar, editar o descartar cada sugerencia.
- No afirmar que una probabilidad es una predicción científica sin modelo validado.
- No inventar precios, cuotas, condiciones contractuales ni disponibilidad.
- Escalar consultas sensibles o no cubiertas a un ejecutivo.
- En prototipo, usar respuestas deterministas de demostración, sin API de IA real.

### 3.10 Campañas y reactivación
- Segmentar por temperatura, producto, etapa, canal, última interacción y permiso.
- Previsualizar destinatarios.
- Mostrar plantillas de ejemplo.
- Simular programación y resultados.
- Excluir contactos sin permiso válido, con baja o bloqueados.
- No implementar envío masivo real en el prototipo.

### 3.11 Usuarios y equipos
- Listar hasta 50 ejecutivos de demostración.
- Crear/editar/desactivar usuario simulado.
- Asignar rol, equipo y supervisor.
- Mostrar carga de trabajo y prospectos asignados.
- Simular distribución equitativa o por disponibilidad.
- No implementar autenticación real en esta etapa.

### 3.12 Integraciones
Mostrar tarjetas y estado de integración:
- WhatsApp Business Platform / Cloud API.
- Meta: Instagram y Facebook Messenger.
- Meta Lead Ads.
- TikTok Lead Generation.
- Google Calendar.
- Microsoft Outlook Calendar.
- Formularios web.

Cada tarjeta debe diferenciar “Planificado”, “Pendiente de credenciales”, “Conectado (simulado)” y “No disponible”. No afirmar conexiones reales.

### 3.13 Reportes
- Prospectos por temperatura y etapa.
- Conversión por ejecutivo y equipo.
- Conversión por canal/origen.
- Citas programadas, realizadas y no asistidas.
- Seguimientos completados y vencidos.
- Recuperación de prospectos.
- Tiempo de primera respuesta (si se simula, rotularlo).
- Exportación CSV simulada o funcional localmente.

### 3.14 Configuración
- Catálogos de productos.
- Etiquetas configurables.
- Etapas del embudo.
- Reglas de asignación.
- Preferencias de notificación.
- Horarios de atención.
- Reglas de contacto y exclusión.

## 4. Reglas comerciales transversales

### Temperatura y probabilidad son dimensiones diferentes
Temperatura:
- Caliente: intención reciente/alta.
- Tibio: interés moderado o en evaluación.
- Frío: baja interacción o interés no vigente.

Probabilidad:
- Muy probable.
- Probable.
- Posible.
- Poco probable.

No convertir automáticamente una temperatura en probabilidad. El ejecutivo puede editar ambas. La IA puede sugerir cambios con explicación.

### Identidad unificada
Intentar vincular registros por teléfono normalizado y correo. Si existe ambigüedad, pedir revisión humana. No fusionar automáticamente perfiles con información contradictoria.

### Asignación
Cada prospecto debe tener un responsable claro. Registrar historial de asignaciones. Evitar asignación duplicada y permitir reasignación supervisada.

### Seguimiento
Toda oportunidad activa debe poder tener una próxima acción. Mostrar vencidos y próximos. Respetar horarios y preferencias de contacto configurados.

### Consentimiento y protección de datos
Guardar fuente del contacto, finalidad, estado de permiso, fecha y evidencia disponible. La existencia de un contacto en Excel no equivale a permiso para enviar publicidad por WhatsApp. Incluir baja/oposición y lista de supresión. Validar cumplimiento legal antes de operar.

### WhatsApp
- Usar exclusivamente integración oficial en la futura versión.
- Dentro de la ventana de atención, responder según reglas vigentes de la plataforma.
- Fuera de la ventana, utilizar plantillas aprobadas cuando corresponda.
- Respetar políticas, límites, calidad del número y solicitudes de baja.
- No usar automatización de WhatsApp Web ni rotación de números para eludir controles.

## 5. Flujos prioritarios para demo

### Flujo A: Importar base
Dashboard → Importar Excel → mapear campos → revisar duplicados → confirmar simulación → ver prospectos importados.

### Flujo B: Atender prospecto
Bandeja → abrir conversación → ver perfil → consultar sugerencia IA → editar respuesta → enviar simulación → registrar actividad.

### Flujo C: Cita y seguimiento
Prospecto → programar cita → guardar → registrar resultado → actualizar temperatura/probabilidad → crear próxima tarea.

### Flujo D: Supervisar equipo
Usuarios y equipos → revisar carga → reasignar prospecto → revisar indicadores del equipo.

### Flujo E: Reactivar segmento
Campañas → seleccionar segmento → validar permisos → previsualizar audiencia → simular campaña → revisar resultados ficticios.
