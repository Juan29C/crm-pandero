# PROMPT PRINCIPAL PARA EL AGENTE — CONECTA CRM

Actúa como un ingeniero de software senior especializado en frontend, UX/UI y prototipos de productos SaaS. Tu tarea es evolucionar la maqueta existente de **Conecta CRM** hasta convertirla en un prototipo frontend navegable e interactivo, preparado para validación con el cliente y documentado para una futura implementación real.

## 1. Antes de empezar

1. Inspecciona el workspace y localiza `conecta_crm_maqueta.html` o la implementación equivalente.
2. Revisa el stack, estructura, archivos y convenciones existentes.
3. Lee íntegramente:
   - `README.md`
   - `docs/DESIGN.md`
   - `docs/PRODUCT_SPEC.md`
   - `docs/PROTOTYPE_SCOPE.md`
   - `docs/FUTURE_TECHNICAL_ARCHITECTURE.md`
4. No sobrescribas ni elimines trabajo existente sin entenderlo.
5. Si existe una aplicación React u otro stack configurado, respétalo. Si solo existe HTML/CSS/JS standalone, puedes mantenerlo o proponer una organización sencilla, sin migraciones grandes no autorizadas.
6. Antes de hacer cambios importantes, presenta un plan breve por etapas y los archivos que piensas modificar. Luego continúa con la implementación sin esperar aprobación para cambios rutinarios y reversibles.

## 2. Contexto confirmado del cliente

- El cliente cuenta con una base de aproximadamente 1,500 prospectos.
- La base inicial se entregará en Excel.
- El canal principal será WhatsApp Business.
- La operación contempla alrededor de 50 ejecutivos.
- Necesitan agenda interna y futura integración con Google Calendar y Outlook.
- La IA será asistencial: propone respuestas, clasificaciones, resúmenes y siguientes acciones; el ejecutivo conserva el control.
- Se busca centralizar la gestión de clientes y, de forma progresiva, integrar canales de Meta y fuentes de TikTok.
- El negocio comercializa soluciones relacionadas con fondos colectivos, incluyendo productos Casa y Auto. No inventes condiciones, precios, cuotas ni promesas comerciales.

## 3. Objetivo de esta entrega

No construyas todavía el sistema productivo. Construye una **maqueta funcional al menos a nivel de clic e interacción**.

El usuario debe poder navegar por todos los módulos principales, abrir fichas, usar filtros, completar formularios, cambiar estados, mover prospectos, crear citas y tareas, probar un flujo de importación simulado y recorrer una demostración comercial completa.

No basta con una captura estática ni con botones decorativos.

## 4. Documentación obligatoria

Mantén estos archivos como fuente de verdad:

- `README.md`: visión general, cómo ejecutar y lista de documentos.
- `docs/DESIGN.md`: paleta, tipografía, layout, componentes, estados y responsive.
- `docs/PRODUCT_SPEC.md`: módulos, roles, entidades conceptuales, reglas y flujos.
- `docs/PROTOTYPE_SCOPE.md`: interacciones reales del prototipo y límites.
- `docs/FUTURE_TECHNICAL_ARCHITECTURE.md`: referencia para la futura versión productiva.
- `AGENT_PROMPT.md`: esta instrucción, actualizada si el alcance cambia.

Si detectas decisiones nuevas o contradicciones, no las inventes: anótalas en una sección “Pendientes de validación” y mantén el comportamiento configurable.

## 5. Diseño

Seguir `docs/DESIGN.md`.

Dirección visual:
- SaaS comercial moderno, profesional y limpio.
- Azul profundo `#102D52`.
- Azul `#1762A5`.
- Turquesa `#16AA9D`.
- Naranja `#F28B32`.
- Fondo `#F4F7FB`.
- Tarjetas blancas, bordes sutiles, sombras discretas.
- Inter o system-ui.
- Sidebar, topbar, navegación clara y diseño responsive.
- Español neutro.

La referencia de color proviene de una pieza comercial compartida por el cliente, pero no copies logotipos ni afirmes que la aplicación es un producto oficial de Pandero.

## 6. Módulos que debe cubrir la maqueta

1. Dashboard gerencial.
2. Bandeja omnicanal.
3. Base de prospectos y ficha 360°.
4. Importación Excel con mapeo, validación y duplicados.
5. Agenda y citas.
6. Asistente IA.
7. Embudo comercial Kanban.
8. Tareas y seguimientos.
9. Campañas y reactivación simulada.
10. Reportes.
11. Usuarios y equipos para 50 ejecutivos.
12. Integraciones.
13. Automatizaciones y configuración.

Implementa primero los flujos críticos y después los módulos secundarios. No sacrifiques consistencia por llenar pantallas con contenido decorativo.

## 7. Reglas funcionales importantes

### Temperatura y probabilidad
Son campos separados:
- Temperatura: caliente, tibio, frío.
- Probabilidad: muy probable, probable, posible, poco probable.

Permitir que el ejecutivo los edite. La IA solo recomienda y explica; no cambiará los valores sin confirmación.

### Prospectos y duplicados
- Buscar por nombre, teléfono, correo y código.
- Normalizar teléfonos para comparar.
- Advertir posibles duplicados.
- No fusionar automáticamente registros ambiguos.
- Mantener historial de cambios y asignaciones en la experiencia de demostración.

### Bandeja
- Seleccionar conversaciones.
- Mostrar canal, responsable, temperatura y estado.
- Permitir asignar, transferir, cerrar y reabrir.
- Agregar notas internas.
- Enviar mensajes únicamente a un historial local de demostración.
- Identificar visiblemente cada envío como simulado.

### Agenda
- Crear, editar, cancelar y reprogramar citas.
- Asociar prospecto y ejecutivo.
- Registrar resultado: realizada, no asistió, cancelada o reprogramada.
- Crear seguimiento posterior.
- Mostrar Google Calendar y Outlook como integraciones futuras, no conectadas.

### IA asistencial
- Sugerir respuestas.
- Resumir conversaciones.
- Recomendar temperatura y probabilidad.
- Proponer siguiente acción y fecha de seguimiento.
- El usuario debe aceptar, editar o descartar.
- Usar respuestas deterministas y datos ficticios en esta etapa.
- No llamar a servicios externos de IA.

### Importación
- Simular o implementar lectura local de Excel/CSV.
- Permitir mapeo de columnas.
- Mostrar errores, filas válidas y posibles duplicados.
- Confirmar importación de demostración.
- No subir datos a servidor.
- No asumir que los contactos tienen consentimiento para marketing.

### Usuarios
- Mostrar capacidad de 50 ejecutivos.
- Incluir roles administrador, supervisor y ejecutivo.
- Simular asignación, carga de trabajo y reasignación.

### Canales
- WhatsApp Business es prioridad.
- Instagram Direct, Facebook Messenger y Meta Lead Ads se consideran canales de Meta.
- TikTok se considera integración separada, especialmente como fuente de leads.
- Marketplace requiere validación específica; no prometer lectura automática de todas las conversaciones.
- No solicitar tokens ni conectar cuentas reales.

## 8. Requisitos de interacción

Cada botón, enlace, filtro y formulario visible debe:
- Ejecutar una acción.
- Actualizar la interfaz.
- Mostrar feedback.
- Validar entradas.
- Poder cancelarse cuando corresponda.

Si una función no se puede implementar en el prototipo, mostrarla como “Próximamente” o “Integración futura”, sin simular una conexión exitosa.

Usa estado local coherente. Puedes usar localStorage para conservar datos ficticios entre recargas. Añade una opción “Restablecer datos de demostración”.

## 9. Restricciones

- No backend.
- No autenticación real.
- No API real de WhatsApp/Meta/TikTok.
- No campañas reales ni envíos masivos.
- No credenciales ni secretos.
- No datos personales reales.
- No API real de IA.
- No sincronización real de calendario.
- No afirmar cumplimiento legal automático.

## 10. Calidad y pruebas

- Mantener código organizado y legible.
- Reutilizar componentes.
- Evitar lógica duplicada.
- Revisar consola y errores.
- Verificar navegación y acciones principales.
- Probar escritorio, tablet y móvil.
- Revisar accesibilidad básica, foco, labels y contraste.
- Asegurar que el estado actualizado de un prospecto se refleje en su ficha, Kanban y dashboard cuando aplique.
- Documentar cómo ejecutar el prototipo.

## 11. Entrega esperada

Al terminar, informa:
1. Qué módulos quedaron implementados.
2. Qué interacciones funcionan.
3. Qué funciones son simuladas o futuras.
4. Archivos creados/modificados.
5. Cómo ejecutar la maqueta.
6. Pruebas realizadas y resultados.
7. Pendientes de validación con el cliente.
8. Riesgos o decisiones que deben resolverse antes de una versión productiva.

**Prioridad máxima:** entregar un prototipo coherente, clicable y demostrable. No desarrollar backend ni integraciones reales en esta fase.
