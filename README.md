# Conecta CRM — Documentación del prototipo

## Objetivo
Construir un prototipo frontend navegable y funcional a nivel de interacción para validar con el cliente la experiencia de un CRM comercial especializado en captación, atención, seguimiento y conversión de prospectos.

El producto futuro estará orientado inicialmente a:
- Una base existente de aproximadamente 1,500 contactos importada desde Excel.
- Una operación de hasta 50 ejecutivos, con supervisores y administradores.
- WhatsApp Business como canal prioritario.
- Agenda interna y futura sincronización con Google Calendar y Microsoft Outlook.
- IA asistencial: recomienda, resume y propone; el ejecutivo decide y ejecuta.

## Documentos
- `docs/DESIGN.md`: sistema visual, componentes, navegación y criterios UX.
- `docs/PRODUCT_SPEC.md`: módulos, roles, reglas comerciales y flujos.
- `docs/PROTOTYPE_SCOPE.md`: qué debe funcionar en la maqueta, datos simulados y límites.
- `docs/FUTURE_TECHNICAL_ARCHITECTURE.md`: arquitectura de referencia para una futura versión real.
- `AGENT_PROMPT.md`: instrucción principal para el agente de desarrollo.

## Punto de partida
Existe una maqueta HTML anterior denominada `conecta_crm_maqueta.html`. Antes de modificar, el agente debe localizarla en el workspace/repositorio y revisarla. Debe preservar las funcionalidades y pantallas útiles, mejorar su implementación y evitar empezar desde cero sin motivo.

La maqueta anterior utiliza una identidad basada en azul profundo, azul corporativo, turquesa y naranja. Este diseño es una referencia inicial, no una marca oficial aprobada por Pandero. No usar logotipos oficiales ni afirmar afiliación con Pandero sin autorización.

## Alcance actual
Esta entrega es un prototipo visual interactivo. No debe conectarse a cuentas reales, enviar mensajes, importar datos reales a un backend, ni ejecutar acciones comerciales reales. Las integraciones se representan mediante estados y datos ficticios claramente identificados.

## Criterio de aceptación global
Una persona debe poder abrir el prototipo, navegar por todos los módulos principales, realizar acciones de demostración, observar cambios de estado y completar un recorrido comercial de ejemplo sin encontrar botones decorativos que aparenten funcionar.
