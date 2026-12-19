# PROTOTYPE_SCOPE.md — Alcance del prototipo interactivo

## 1. Propósito

Construir una maqueta funcional a nivel de frontend, no una aplicación productiva. El objetivo es que el cliente pueda hacer clic, navegar, completar formularios, modificar datos de demostración y recorrer flujos completos.

## 2. Qué significa “funcional” en esta etapa

Debe funcionar localmente:
- Navegación entre módulos.
- Búsqueda y filtros sobre datos ficticios.
- Formularios de alta y edición.
- Modales y paneles laterales.
- Cambios de temperatura, probabilidad, etapa y responsable.
- Kanban con movimiento de prospectos.
- Agenda con alta, edición y cambio de estado de citas.
- Tareas con completar/reabrir.
- Bandeja con selección de conversación y envío simulado de mensajes.
- Panel IA con sugerencias aceptables/editables/descartables.
- Importación Excel con lectura local opcional y previsualización; si no se implementa parser, usar flujo de simulación explícito.
- Persistencia local opcional mediante localStorage para conservar cambios entre recargas.
- Exportación de datos de demostración a CSV si resulta viable.

## 3. Qué NO debe hacer

- No backend ni base de datos remota.
- No login ni control de acceso real.
- No enviar WhatsApp, Instagram, Facebook, TikTok ni correo real.
- No conectar APIs ni solicitar tokens reales.
- No ejecutar campañas reales.
- No utilizar datos personales reales del cliente.
- No llamar a una API de IA real ni presentar sugerencias simuladas como IA conectada.
- No afirmar que Google Calendar/Outlook están sincronizados.
- No almacenar credenciales.

## 4. Datos de demostración

Crear datos ficticios coherentes:
- Entre 20 y 30 prospectos visibles inicialmente, con posibilidad de simular una base total de 1,500.
- 50 ejecutivos ficticios o una lista abreviada con indicador “50 usuarios considerados”.
- Conversaciones de distintos canales.
- Citas de distintas fechas y estados.
- Tareas pendientes, completadas y vencidas.
- Campañas simuladas.
- Productos de ejemplo: Pandero Casa y Pandero Auto, sin atribuir condiciones comerciales reales.
- No usar teléfonos, correos ni identidades reales.

## 5. Criterios de interacción

Cada control visible debe:
1. Tener una acción clara.
2. Actualizar estado o navegar.
3. Mostrar confirmación o error.
4. Permitir volver atrás o cancelar cuando corresponda.

No dejar botones muertos. Si una funcionalidad es futura, mostrarla deshabilitada con una etiqueta “Próximamente” y explicación.

## 6. Recorrido de demostración mínimo

1. Abrir dashboard.
2. Entrar a Importar Excel.
3. Seleccionar archivo de prueba o iniciar simulación.
4. Revisar mapeo, errores y duplicados.
5. Confirmar importación de demostración.
6. Abrir un prospecto y cambiar su temperatura.
7. Entrar a bandeja y seleccionar conversación.
8. Ver recomendación IA y aprobar/editar.
9. Programar cita.
10. Registrar resultado de cita y próxima tarea.
11. Abrir embudo y comprobar actualización de etapa.
12. Abrir equipo y revisar distribución.
13. Abrir integraciones y reconocer qué está simulado/planificado.

## 7. Calidad técnica del prototipo

- Mantener estructura ordenada y componentes reutilizables.
- No introducir dependencias innecesarias.
- Validar formularios.
- Probar diseño en escritorio y móvil.
- Evitar errores de consola.
- No romper navegación existente.
- Documentar cómo ejecutar localmente.
- Si se parte de un HTML standalone, se puede conservar temporalmente, pero organizar CSS/JS y evitar lógica duplicada. Si el repositorio ya tiene stack definido, respetarlo y no migrar sin autorización.

## 8. Criterios de aceptación

- Todos los módulos del alcance se pueden abrir.
- Las acciones principales se pueden completar.
- Los cambios se reflejan consistentemente en las vistas relacionadas.
- Los datos son claramente ficticios.
- Los estados simulados están identificados.
- No hay envíos ni integraciones reales.
- El diseño sigue `docs/DESIGN.md`.
- Los flujos cumplen `docs/PRODUCT_SPEC.md`.
