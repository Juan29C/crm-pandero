/* Conecta CRM — Datos ficticios de demostración (sin datos personales reales ni condiciones comerciales inventadas) */
window.ConectaCRM = window.ConectaCRM || {};

(function (CRM) {
  'use strict';

  const STAGES = [
    { id: 'nuevo', label: 'Nuevo', color: 'orange', desc: 'Prospecto ingresado, pendiente de primer contacto.' },
    { id: 'contactado', label: 'Contactado', color: 'blue', desc: 'Primer acercamiento realizado.' },
    { id: 'interesado', label: 'Interesado', color: 'teal', desc: 'Expresó interés concreto en recibir asesoría.' },
    { id: 'cita_programada', label: 'Cita programada', color: 'blue', desc: 'Tiene una cita agendada con un ejecutivo.' },
    { id: 'cita_realizada', label: 'Cita realizada', color: 'teal', desc: 'Asistió a la asesoría comercial.' },
    { id: 'seguimiento', label: 'Seguimiento', color: 'orange', desc: 'En evaluación; requiere contacto periódico.' },
    { id: 'negociacion', label: 'Negociación / evaluación', color: 'navy', desc: 'Revisando alternativas y documentación.' },
    { id: 'ganado', label: 'Ganado', color: 'green', desc: 'Oportunidad cerrada favorablemente.' },
    { id: 'perdido', label: 'Perdido', color: 'red', desc: 'Oportunidad no concretada (requiere motivo).' }
  ];

  const TEMPERATURES = [
    { id: 'caliente', label: 'Caliente', pill: 'green', desc: 'Intención reciente o alta.' },
    { id: 'tibio', label: 'Tibio', pill: 'orange', desc: 'Interés moderado o en evaluación.' },
    { id: 'frio', label: 'Frío', pill: 'muted', desc: 'Baja interacción o interés no vigente.' }
  ];

  const PROBABILITIES = [
    { id: 'muy_probable', label: 'Muy probable', pill: 'green' },
    { id: 'probable', label: 'Probable', pill: 'teal' },
    { id: 'posible', label: 'Posible', pill: 'blue' },
    { id: 'poco_probable', label: 'Poco probable', pill: 'red' }
  ];

  const CHANNELS = [
    { id: 'whatsapp', label: 'WhatsApp Business', short: 'WhatsApp', icon: '💬', color: '#25a879', bidirectional: true },
    { id: 'instagram', label: 'Instagram Direct', short: 'Instagram', icon: '◎', color: '#16AA9D', bidirectional: true },
    { id: 'facebook', label: 'Facebook Messenger', short: 'Facebook', icon: 'f', color: '#1762A5', bidirectional: true },
    { id: 'tiktok', label: 'TikTok Leads', short: 'TikTok', icon: '♪', color: '#172B43', bidirectional: false },
    { id: 'web', label: 'Formulario Web', short: 'Web', icon: '⌂', color: '#F28B32', bidirectional: false },
    { id: 'excel', label: 'Base Excel', short: 'Excel', icon: '▦', color: '#718096', bidirectional: false }
  ];

  const CONSENTS = [
    { id: 'verificado', label: 'Permiso verificado', pill: 'green' },
    { id: 'pendiente', label: 'Por confirmar', pill: 'orange' },
    { id: 'rechazado', label: 'Sin permiso', pill: 'red' },
    { id: 'baja', label: 'Solicitó baja', pill: 'red' }
  ];

  const TEAMS = [
    { id: 'norte', name: 'Equipo Norte', supervisorId: 'usr-03', sede: 'Trujillo / Norte' },
    { id: 'centro', name: 'Equipo Centro', supervisorId: 'usr-04', sede: 'Lima Centro' },
    { id: 'sur', name: 'Equipo Sur', supervisorId: 'usr-05', sede: 'Arequipa / Sur' },
    { id: 'digital', name: 'Equipo Digital', supervisorId: 'usr-06', sede: 'Atención Remota' }
  ];

  const FIRST_NAMES = [
    'Juan', 'Lucía', 'Pedro', 'Carla', 'Diego', 'Sofía', 'Miguel', 'Valeria', 'Renato', 'Camila',
    'Andrés', 'Daniela', 'Luis', 'Gabriela', 'Fernando', 'Paula', 'Jorge', 'Natalia', 'Ricardo', 'Fiorella',
    'Sebastián', 'Alejandra', 'Martín', 'Ximena', 'Hugo', 'Claudia', 'Bruno', 'Melissa', 'Sergio', 'Jimena',
    'Iván', 'Romina', 'Óscar', 'Verónica', 'Alonso', 'Karina', 'César', 'Adriana', 'Gonzalo', 'Patricia',
    'Rafael', 'Mónica', 'Héctor', 'Silvia', 'Víctor', 'Diana', 'Eduardo', 'Estefanía', 'Raúl', 'Lorena'
  ];
  const LAST_NAMES = [
    'Pérez', 'Mendoza', 'García', 'Torres', 'Ramírez', 'Vargas', 'Castro', 'Rojas', 'Flores', 'Navarro',
    'Salazar', 'Chávez', 'Díaz', 'Quispe', 'Morales', 'Aguilar', 'Campos', 'Herrera', 'Paredes', 'Ríos',
    'Ortiz', 'Delgado', 'Vega', 'Medina', 'Cruz', 'Guzmán', 'Lozano', 'Cárdenas', 'Serrano', 'Pinto',
    'Montes', 'Silva', 'Valdivia', 'Reyes', 'Bautista', 'Correa', 'Peña', 'Cabrera', 'Escobar', 'Fuentes',
    'Mejía', 'Salinas', 'León', 'Núñez', 'Zapata', 'Molina', 'Palacios', 'Sandoval', 'Ochoa', 'Alvarado'
  ];

  function buildUsers() {
    const users = [];
    const teamIds = ['norte', 'centro', 'sur', 'digital'];
    for (let i = 0; i < 50; i++) {
      const idx = String(i + 1).padStart(2, '0');
      const name = i === 0 ? 'Juan Pérez' :
                   i === 1 ? 'Lucía Mendoza' :
                   i === 2 ? 'Pedro García' :
                   i === 3 ? 'Carla Torres' :
                   i === 4 ? 'Diego Ramírez' :
                   i === 5 ? 'Sofía Vargas' :
                   `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 3 + 2) % LAST_NAMES.length]}`;
      let role = 'ejecutivo';
      let teamId = teamIds[i % teamIds.length];
      if (i === 0 || i === 49) {
        role = 'administrador';
        teamId = 'centro';
      } else if (i >= 2 && i <= 5) {
        role = 'supervisor';
        teamId = teamIds[i - 2];
      }
      // Match specific named demo users
      if (i === 1) teamId = 'norte'; // Lucía Mendoza
      if (i === 2) teamId = 'norte'; // Pedro García (Supervisor Norte)
      if (i === 3) teamId = 'centro'; // Carla Torres (Supervisor Centro)
      if (i === 4) teamId = 'sur'; // Diego Ramírez (Supervisor Sur)
      if (i === 5) teamId = 'digital'; // Sofía Vargas (Supervisor Digital)
      const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.');
      users.push({
        id: `usr-${idx}`,
        name,
        email: `${slug}@conecta-demo.pe`,
        role,
        teamId,
        active: i !== 47 && i !== 48,
        capacity: role === 'ejecutivo' ? 40 : 25,
        historicalLoad: role === 'ejecutivo' ? (18 + ((i * 7) % 19)) : (8 + (i % 7))
      });
    }
    return users;
  }

  function buildSeedState() {
    const users = buildUsers();

    const rawLeads = [
      ['LD-1001', 'María Rodríguez Demo', '+51900101001', 'maria.rodriguez@ejemplo.pe', 'Pandero Casa', 'caliente', 'muy_probable', 'cita_programada', 'usr-02', 'norte', 'whatsapp', 'Campaña Casa Diciembre', 'Trujillo', 'verificado', 'Preguntó cómo funcionan los certificados para vivienda y confirmó segunda cita.', ['Prioridad', 'Casa']],
      ['LD-1002', 'Carlos López Demo', '+51900101002', 'carlos.lopez@ejemplo.pe', 'Pandero Casa', 'tibio', 'posible', 'contactado', 'usr-05', 'sur', 'whatsapp', 'Referido Base Histórica', 'Arequipa', 'pendiente', 'Solicitó llamada en horario de tarde para resolver dudas generales.', ['Llamar tarde']],
      ['LD-1003', 'Ana Sánchez Demo', '+51900101003', 'ana.sanchez@ejemplo.pe', 'Pandero Auto', 'caliente', 'probable', 'cita_realizada', 'usr-03', 'norte', 'facebook', 'Conduce tu futuro', 'Lima', 'verificado', 'Asistió a primera asesoría virtual. Está comparando opciones familiares.', ['Auto', 'Asesoría realizada']],
      ['LD-1004', 'José Martínez Demo', '+51900101004', 'jose.martinez@ejemplo.pe', 'Pandero Auto', 'frio', 'poco_probable', 'seguimiento', 'usr-02', 'norte', 'tiktok', 'Tu próximo auto - TikTok', 'Piura', 'pendiente', 'Lead recibido por formulario de TikTok. No responde últimos intentos.', ['Reactivar']],
      ['LD-1005', 'Patricia Gómez Demo', '+51900101005', 'patricia.gomez@ejemplo.pe', 'Pandero Casa', 'tibio', 'posible', 'nuevo', '', 'norte', 'whatsapp', 'Orgánico WhatsApp', 'Trujillo', 'verificado', 'Consultó por documentación básica necesaria para iniciar evaluación.', ['Sin asignar']],
      ['LD-1006', 'Roberto Díaz Demo', '+51900101006', 'roberto.diaz@ejemplo.pe', 'Pandero Casa', 'caliente', 'probable', 'negociacion', 'usr-04', 'centro', 'instagram', 'Campaña Casa Diciembre', 'Lima', 'verificado', 'Revisa alternativa junto con su cónyuge. Pide llamada de seguimiento.', ['En evaluación']],
      ['LD-1007', 'Elena Torres Demo', '+51900101007', 'elena.torres@ejemplo.pe', 'Pandero Casa', 'caliente', 'muy_probable', 'ganado', 'usr-03', 'norte', 'whatsapp', 'Referido Base Histórica', 'Chiclayo', 'verificado', 'Cierre registrado en el prototipo para validación de flujo.', ['Cliente ganado']],
      ['LD-1008', 'Fernando Quispe Demo', '+51900101008', 'fernando.quispe@ejemplo.pe', 'Pandero Auto', 'tibio', 'probable', 'interesado', 'usr-06', 'digital', 'instagram', 'Auto Familiar IG', 'Cusco', 'verificado', 'Escribió por Instagram Direct preguntando por modalidad de atención.', ['Auto']],
      ['LD-1009', 'Gabriela Castro Demo', '+51900101009', 'gabriela.castro@ejemplo.pe', 'Pandero Casa', 'frio', 'poco_probable', 'perdido', 'usr-04', 'centro', 'excel', 'Excel Histórico 2025', 'Lima', 'rechazado', 'Indicó que postergará la decisión para el próximo año.', ['Motivo: postergó']],
      ['LD-1010', 'Miguel Herrera Demo', '+51900101010', 'miguel.herrera@ejemplo.pe', 'Pandero Auto', 'caliente', 'probable', 'cita_programada', 'usr-07', 'sur', 'web', 'Landing Web Principal', 'Arequipa', 'verificado', 'Registrado desde formulario web. Tiene cita virtual confirmada.', ['Web', 'Auto']],
      ['LD-1011', 'Valeria Morales Demo', '+51900101011', 'valeria.morales@ejemplo.pe', 'Pandero Casa', 'tibio', 'posible', 'seguimiento', 'usr-08', 'digital', 'facebook', 'Campaña Casa Diciembre', 'Lima', 'verificado', 'Leyó información enviada. Pide retomar contacto en enero o fin de mes.', ['Seguimiento']],
      ['LD-1012', 'Andrés Chávez Demo', '+51900101012', 'andres.chavez@ejemplo.pe', 'Pandero Auto', 'frio', 'posible', 'contactado', 'usr-09', 'norte', 'excel', 'Excel Histórico 2025', 'Trujillo', 'pendiente', 'Contacto importado previamente; permiso comercial por verificar.', ['Base Excel']],
      ['LD-1013', 'Camila Vega Demo', '+51900101013', 'camila.vega@ejemplo.pe', 'Pandero Casa', 'caliente', 'muy_probable', 'negociacion', 'usr-02', 'norte', 'whatsapp', 'Campaña Casa Diciembre', 'Trujillo', 'verificado', 'Solicita confirmar pasos finales para completar evaluación.', ['Prioridad']],
      ['LD-1014', 'Renato Flores Demo', '+51900101014', 'renato.flores@ejemplo.pe', 'Pandero Auto', 'tibio', 'posible', 'nuevo', '', 'digital', 'tiktok', 'Tu próximo auto - TikTok', 'Lima', 'pendiente', 'Formulario TikTok recibido hoy. Requiere asignación y validación de permiso.', ['TikTok', 'Sin asignar']],
      ['LD-1015', 'Daniela Rojas Demo', '+51900101015', 'daniela.rojas@ejemplo.pe', 'Pandero Casa', 'frio', 'poco_probable', 'seguimiento', 'usr-10', 'centro', 'excel', 'Excel Histórico 2025', 'Huancayo', 'baja', 'Solicitó no recibir mensajes promocionales. Respetar exclusión.', ['Baja', 'No contactar']],
      ['LD-1016', 'Luis Navarro Demo', '+51900101016', 'luis.navarro@ejemplo.pe', 'Pandero Casa', 'tibio', 'probable', 'interesado', 'usr-11', 'sur', 'facebook', 'Hogar Propio FB', 'Tacna', 'verificado', 'Interesado en asesoría para adquisición de terreno o vivienda.', ['Casa']],
      ['LD-1017', 'Paula Salazar Demo', '+51900101017', 'paula.salazar@ejemplo.pe', 'Pandero Auto', 'caliente', 'probable', 'cita_programada', 'usr-06', 'digital', 'whatsapp', 'Conduce tu futuro', 'Lima', 'verificado', 'Confirmó cita por videollamada para revisar opciones.', ['Auto']],
      ['LD-1018', 'Jorge Paredes Demo', '+51900101018', 'jorge.paredes@ejemplo.pe', 'Pandero Casa', 'tibio', 'posible', 'contactado', '', 'centro', 'web', 'Landing Web Principal', 'Lima', 'verificado', 'Completó formulario web solicitando información general.', ['Sin asignar', 'Web']],
      ['LD-1019', 'Natalia Ríos Demo', '+51900101019', 'natalia.rios@ejemplo.pe', 'Pandero Casa', 'caliente', 'muy_probable', 'ganado', 'usr-04', 'centro', 'instagram', 'Campaña Casa Diciembre', 'Lima', 'verificado', 'Cierre completado en el entorno demostrativo.', ['Cliente ganado']],
      ['LD-1020', 'Ricardo Ortiz Demo', '+51900101020', 'ricardo.ortiz@ejemplo.pe', 'Pandero Auto', 'frio', 'poco_probable', 'nuevo', 'usr-12', 'norte', 'excel', 'Excel Histórico 2025', 'Piura', 'pendiente', 'Contacto antiguo sin interacción en 60 días.', ['Base Excel']],
      ['LD-1021', 'Fiorella Medina Demo', '+51900101021', 'fiorella.medina@ejemplo.pe', 'Pandero Casa', 'tibio', 'probable', 'cita_realizada', 'usr-05', 'sur', 'whatsapp', 'Referido Base Histórica', 'Arequipa', 'verificado', 'Buena recepción en la asesoría; evaluará con familia.', ['Casa']],
      ['LD-1022', 'Sebastián Cruz Demo', '+51900101022', 'sebastian.cruz@ejemplo.pe', 'Pandero Auto', 'caliente', 'posible', 'interesado', 'usr-13', 'centro', 'instagram', 'Auto Familiar IG', 'Lima', 'verificado', 'Preguntó si existe atención presencial en Lima Centro.', ['Auto']],
      ['LD-1023', 'Alejandra Guzmán Demo', '+51900101023', 'alejandra.guzman@ejemplo.pe', 'Pandero Casa', 'frio', 'posible', 'seguimiento', 'usr-14', 'digital', 'facebook', 'Hogar Propio FB', 'Trujillo', 'rechazado', 'Aceptó solo respuesta inicial; sin permiso para campañas.', ['Sin campaña']],
      ['LD-1024', 'Martín Delgado Demo', '+51900101024', 'martin.delgado@ejemplo.pe', 'Otro / Por definir', 'tibio', 'posible', 'contactado', 'usr-15', 'sur', 'web', 'Landing Web Principal', 'Cusco', 'verificado', 'Desea conocer diferencias generales entre alternativas Casa y Auto.', ['Consulta general']],
      ['LD-1025', 'Ximena Lozano Demo', '+51900101025', 'ximena.lozano@ejemplo.pe', 'Pandero Casa', 'caliente', 'probable', 'cita_programada', 'usr-02', 'norte', 'whatsapp', 'Campaña Casa Diciembre', 'Trujillo', 'verificado', 'Reagendó cita para esta semana.', ['Prioridad']],
      ['LD-1026', 'Hugo Cárdenas Demo', '+51900101026', 'hugo.cardenas@ejemplo.pe', 'Pandero Auto', 'tibio', 'poco_probable', 'perdido', 'usr-07', 'sur', 'tiktok', 'Tu próximo auto - TikTok', 'Arequipa', 'pendiente', 'Indicó que buscaba un producto distinto.', ['Motivo: producto']]
    ];

    const leads = rawLeads.map((r, i) => {
      const daysAgo = i % 9;
      const lastDate = new Date(2026, 11, 18 - daysAgo, 9 + (i % 8), (i * 11) % 60);
      const nextFollow = r[7] === 'ganado' || r[7] === 'perdido' ? '' :
        (i % 4 === 0 ? '2026-12-18' : i % 4 === 1 ? '2026-12-19' : i % 4 === 2 ? '2026-12-17' : '2026-12-21');
      return {
        id: r[0],
        code: r[0].replace('LD-', 'PR-00'),
        name: r[1],
        phone: r[2],
        email: r[3],
        product: r[4],
        temperatura: r[5],
        probabilidad: r[6],
        etapa: r[7],
        ownerId: r[8],
        teamId: r[9],
        channel: r[10],
        campaign: r[11],
        city: r[12],
        consentimiento: r[13],
        consentFuente: r[10] === 'excel' ? 'Archivo histórico (sin evidencia digital)' : `Formulario/chat ${r[10]}`,
        consentFecha: r[13] === 'verificado' ? '2026-12-15' : '',
        notes: r[14],
        tags: r[15],
        lossReason: r[7] === 'perdido' ? (i === 8 ? 'Postergó decisión' : 'No encaja con producto') : '',
        closeDate: r[7] === 'ganado' ? '2026-12-16' : '',
        closeNote: r[7] === 'ganado' ? 'Cierre de demostración registrado.' : '',
        nextAction: r[7] === 'ganado' ? 'Bienvenida' : r[7] === 'perdido' ? 'Ninguna' : (i % 2 === 0 ? 'Llamada de seguimiento' : 'Confirmar información por WhatsApp'),
        nextFollowUp: nextFollow,
        lastInteraction: lastDate.toISOString(),
        createdAt: new Date(2026, 11, Math.max(1, 18 - daysAgo - 4), 10, 0).toISOString(),
        timeline: [
          {
            id: `tl-${r[0]}-1`,
            type: 'origen',
            text: `Prospecto registrado desde ${r[11]} (${r[10]}).`,
            actor: 'Sistema (demo)',
            at: new Date(2026, 11, Math.max(1, 18 - daysAgo - 4), 10, 0).toISOString()
          },
          {
            id: `tl-${r[0]}-2`,
            type: 'nota',
            text: r[14],
            actor: r[8] ? (users.find(u => u.id === r[8])?.name || 'Ejecutivo') : 'Sin asignar',
            at: lastDate.toISOString()
          }
        ]
      };
    });

    const conversations = [
      {
        id: 'cv-01',
        leadId: 'LD-1001',
        channel: 'whatsapp',
        status: 'abierta',
        ownerId: 'usr-02',
        teamId: 'norte',
        unread: 2,
        updatedAt: '2026-12-18T10:42:00',
        messages: [
          { id: 'm-1', dir: 'in', text: '¡Hola! Vi su información de Pandero Casa y quisiera recibir más detalles.', at: '2026-12-18T10:34:00' },
          { id: 'm-2', dir: 'out', text: '¡Hola, María! Gracias por escribirnos. Con gusto un asesor te explica las alternativas disponibles. ¿Buscas adquirir o mejorar una vivienda?', at: '2026-12-18T10:37:00', simulated: true },
          { id: 'm-3', dir: 'in', text: 'Estoy buscando comprar una vivienda. ¿Cómo funcionan los certificados y qué necesito para una asesoría?', at: '2026-12-18T10:42:00' },
          { id: 'm-4', dir: 'note', text: 'Nota interna: Prefiere atención por la mañana. Tiene segunda cita el viernes 18.', author: 'Lucía Mendoza', at: '2026-12-18T10:44:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Perfecto, María! Un ejecutivo puede revisar contigo cómo funciona la modalidad de fondos colectivos y las alternativas para vivienda, sin compromiso. ¿Confirmamos nuestra asesoría de hoy a las 11:30 a. m.?',
          reason: 'La prospecta pregunta por el funcionamiento de certificados y pide información para asesoría.',
          recTemp: 'caliente',
          recProb: 'muy_probable',
          recAction: 'Confirmar cita y enviar resumen informativo básico (sin inventar cuotas).'
        }
      },
      {
        id: 'cv-02',
        leadId: 'LD-1002',
        channel: 'whatsapp',
        status: 'abierta',
        ownerId: 'usr-05',
        teamId: 'sur',
        unread: 1,
        updatedAt: '2026-12-18T10:31:00',
        messages: [
          { id: 'm-21', dir: 'in', text: 'Buenos días, ¿puedo recibir una llamada después de las 3:00 p. m.?', at: '2026-12-18T10:31:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Claro, Carlos! Con gusto te llamamos hoy después de las 3:00 p. m. ¿Te viene bien a las 3:30 p. m.?',
          reason: 'Solicita llamada telefónica en un horario específico.',
          recTemp: 'tibio',
          recProb: 'posible',
          recAction: 'Agendar llamada a las 15:30 y validar permiso de contacto.'
        }
      },
      {
        id: 'cv-03',
        leadId: 'LD-1003',
        channel: 'facebook',
        status: 'abierta',
        ownerId: 'usr-03',
        teamId: 'norte',
        unread: 0,
        updatedAt: '2026-12-18T10:15:00',
        messages: [
          { id: 'm-31', dir: 'in', text: 'Muchas gracias por la videollamada de ayer. Lo voy a conversar con mi familia.', at: '2026-12-18T10:15:00' },
          { id: 'm-32', dir: 'out', text: 'Gracias a ti, Ana. Quedo atento a cualquier duda que surja al conversarlo.', at: '2026-12-18T10:20:00', simulated: true }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Hola, Ana! Cuando gustes podemos resolver cualquier consulta adicional junto con tu familia. ¿Te parece si conversamos brevemente este sábado?',
          reason: 'Prospecta en evaluación familiar luego de asesoría realizada.',
          recTemp: 'caliente',
          recProb: 'probable',
          recAction: 'Programar seguimiento en 48 horas.'
        }
      },
      {
        id: 'cv-04',
        leadId: 'LD-1005',
        channel: 'whatsapp',
        status: 'abierta',
        ownerId: '',
        teamId: 'norte',
        unread: 3,
        updatedAt: '2026-12-18T09:40:00',
        messages: [
          { id: 'm-41', dir: 'in', text: 'Hola, ¿qué documentos necesito para solicitar información de Pandero Casa?', at: '2026-12-18T09:40:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Hola, Patricia! Para recibir asesoría inicial solo necesitamos coordinar una breve conversación y conocer tu objetivo. Un ejecutivo asignado se pondrá en contacto contigo.',
          reason: 'Consulta informativa inicial sin ejecutivo asignado aún.',
          recTemp: 'tibio',
          recProb: 'posible',
          recAction: 'Asignar ejecutivo del Equipo Norte de inmediato.'
        }
      },
      {
        id: 'cv-05',
        leadId: 'LD-1006',
        channel: 'instagram',
        status: 'abierta',
        ownerId: 'usr-04',
        teamId: 'centro',
        unread: 1,
        updatedAt: '2026-12-18T09:12:00',
        messages: [
          { id: 'm-51', dir: 'in', text: 'Hola, estoy revisando la información con mi esposa. ¿Podemos hablar mañana?', at: '2026-12-18T09:12:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Por supuesto, Roberto! ¿Qué horario les acomoda mejor mañana para una llamada breve junto con tu esposa?',
          reason: 'Decisión compartida; requiere reagendar contacto.',
          recTemp: 'caliente',
          recProb: 'probable',
          recAction: 'Agendar cita con ambos participantes.'
        }
      },
      {
        id: 'cv-06',
        leadId: 'LD-1008',
        channel: 'instagram',
        status: 'abierta',
        ownerId: 'usr-06',
        teamId: 'digital',
        unread: 0,
        updatedAt: '2026-12-17T18:05:00',
        messages: [
          { id: 'm-61', dir: 'in', text: 'Buenas tardes, ¿atienden consultas sobre Pandero Auto de forma virtual?', at: '2026-12-17T18:05:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Hola, Fernando! Sí, podemos coordinar una asesoría virtual por videollamada o teléfono en el horario que prefieras.',
          reason: 'Pregunta por modalidad de atención virtual.',
          recTemp: 'tibio',
          recProb: 'probable',
          recAction: 'Proponer 2 horarios de videollamada.'
        }
      },
      {
        id: 'cv-07',
        leadId: 'LD-1010',
        channel: 'web',
        status: 'abierta',
        ownerId: 'usr-07',
        teamId: 'sur',
        unread: 0,
        updatedAt: '2026-12-17T16:40:00',
        messages: [
          { id: 'm-71', dir: 'in', text: 'Dejé mis datos en el formulario web para recibir asesoría de Pandero Auto.', at: '2026-12-17T16:40:00' },
          { id: 'm-72', dir: 'out', text: 'Hola, Miguel. Recibimos tu solicitud. Te confirmamos la cita virtual para el sábado.', at: '2026-12-17T16:55:00', simulated: true }
        ],
        aiSuggestion: {
          status: 'descartada',
          text: 'Recordar a Miguel la hora de su videollamada.',
          reason: 'Cita ya confirmada.',
          recTemp: 'caliente',
          recProb: 'probable',
          recAction: 'Enviar recordatorio el mismo día.'
        }
      },
      {
        id: 'cv-08',
        leadId: 'LD-1013',
        channel: 'whatsapp',
        status: 'abierta',
        ownerId: 'usr-02',
        teamId: 'norte',
        unread: 1,
        updatedAt: '2026-12-18T11:02:00',
        messages: [
          { id: 'm-81', dir: 'in', text: 'Hola Lucía, ¿cuáles son los siguientes pasos para avanzar con mi evaluación?', at: '2026-12-18T11:02:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Hola, Camila! Qué gusto saber que quieres avanzar. Revisemos los pasos juntos en una llamada breve hoy para asegurarnos de que tengas toda la información clara.',
          reason: 'Alta intención de avance en etapa de negociación.',
          recTemp: 'caliente',
          recProb: 'muy_probable',
          recAction: 'Contactar en menos de 15 minutos.'
        }
      },
      {
        id: 'cv-09',
        leadId: 'LD-1015',
        channel: 'whatsapp',
        status: 'cerrada',
        ownerId: 'usr-10',
        teamId: 'centro',
        unread: 0,
        updatedAt: '2026-12-14T15:10:00',
        messages: [
          { id: 'm-91', dir: 'in', text: 'Por favor ya no me envíen promociones por este medio. Gracias.', at: '2026-12-14T15:08:00' },
          { id: 'm-92', dir: 'out', text: 'Entendido, Daniela. Registramos tu solicitud de baja de comunicaciones promocionales.', at: '2026-12-14T15:10:00', simulated: true },
          { id: 'm-93', dir: 'note', text: 'Contacto añadido a lista de supresión de campañas.', author: 'Carla Torres', at: '2026-12-14T15:11:00' }
        ],
        aiSuggestion: null
      },
      {
        id: 'cv-10',
        leadId: 'LD-1022',
        channel: 'instagram',
        status: 'abierta',
        ownerId: 'usr-13',
        teamId: 'centro',
        unread: 1,
        updatedAt: '2026-12-18T08:50:00',
        messages: [
          { id: 'm-101', dir: 'in', text: '¿Cuentan con atención presencial en Lima Centro para consultas de Auto?', at: '2026-12-18T08:50:00' }
        ],
        aiSuggestion: {
          status: 'pendiente',
          text: '¡Hola, Sebastián! Sí, podemos coordinar una cita presencial o virtual según tu comodidad. ¿Qué día te viene mejor?',
          reason: 'Solicita información sobre canal de atención presencial.',
          recTemp: 'caliente',
          recProb: 'posible',
          recAction: 'Ofrecer franjas de atención presencial.'
        }
      }
    ];

    const appointments = [
      { id: 'ap-01', leadId: 'LD-1001', ownerId: 'usr-02', date: '2026-12-18', time: '11:30', duration: 30, mode: 'Presencial', status: 'confirmada', notes: 'Segunda asesoría Pandero Casa.', outcomeNote: '' },
      { id: 'ap-02', leadId: 'LD-1002', ownerId: 'usr-05', date: '2026-12-18', time: '15:30', duration: 30, mode: 'Llamada', status: 'programada', notes: 'Llamada solicitada en horario de tarde.', outcomeNote: '' },
      { id: 'ap-03', leadId: 'LD-1003', ownerId: 'usr-03', date: '2026-12-15', time: '10:30', duration: 45, mode: 'Virtual', status: 'realizada', notes: 'Primera asesoría Pandero Auto.', outcomeNote: 'Muy receptiva; evaluará con familia.' },
      { id: 'ap-04', leadId: 'LD-1006', ownerId: 'usr-04', date: '2026-12-19', time: '10:00', duration: 45, mode: 'Virtual', status: 'programada', notes: 'Reunión con ambos cónyuges.', outcomeNote: '' },
      { id: 'ap-05', leadId: 'LD-1010', ownerId: 'usr-07', date: '2026-12-19', time: '11:30', duration: 30, mode: 'Virtual', status: 'confirmada', notes: 'Revisión de alternativas Auto.', outcomeNote: '' },
      { id: 'ap-06', leadId: 'LD-1013', ownerId: 'usr-02', date: '2026-12-18', time: '16:00', duration: 30, mode: 'Llamada', status: 'confirmada', notes: 'Explicar siguientes pasos de evaluación.', outcomeNote: '' },
      { id: 'ap-07', leadId: 'LD-1017', ownerId: 'usr-06', date: '2026-12-21', time: '09:30', duration: 45, mode: 'Virtual', status: 'confirmada', notes: 'Asesoría inicial Pandero Auto.', outcomeNote: '' },
      { id: 'ap-08', leadId: 'LD-1021', ownerId: 'usr-05', date: '2026-12-16', time: '14:00', duration: 30, mode: 'Presencial', status: 'realizada', notes: 'Revisión general Casa.', outcomeNote: 'Solicitó retomar en 1 semana.' },
      { id: 'ap-09', leadId: 'LD-1025', ownerId: 'usr-02', date: '2026-12-17', time: '10:00', duration: 30, mode: 'Llamada', status: 'reprogramada', notes: 'Solicitó moverla por trabajo.', outcomeNote: 'Reprogramada para el viernes.' },
      { id: 'ap-10', leadId: 'LD-1004', ownerId: 'usr-02', date: '2026-12-14', time: '17:00', duration: 30, mode: 'Llamada', status: 'no_asistio', notes: 'No respondió dos llamadas.', outcomeNote: 'Enviar mensaje respetando horario.' },
      { id: 'ap-11', leadId: 'LD-1009', ownerId: 'usr-04', date: '2026-12-15', time: '16:00', duration: 30, mode: 'Virtual', status: 'cancelada', notes: 'Postergó decisión.', outcomeNote: 'Cancelada por el prospecto.' },
      { id: 'ap-12', leadId: 'LD-1025', ownerId: 'usr-02', date: '2026-12-20', time: '10:30', duration: 30, mode: 'Presencial', status: 'programada', notes: 'Cita reprogramada.', outcomeNote: '' }
    ];

    const tasks = [
      { id: 'tk-01', title: 'Confirmar asistencia a segunda asesoría', leadId: 'LD-1001', ownerId: 'usr-02', dueDate: '2026-12-18', dueTime: '10:45', priority: 'alta', status: 'pendiente', linkedApptId: 'ap-01', notes: 'Validar si recibió la dirección.' },
      { id: 'tk-02', title: 'Realizar llamada de seguimiento tarde', leadId: 'LD-1002', ownerId: 'usr-05', dueDate: '2026-12-18', dueTime: '15:30', priority: 'media', status: 'pendiente', linkedApptId: 'ap-02', notes: '' },
      { id: 'tk-03', title: 'Enviar resumen informativo post-cita', leadId: 'LD-1003', ownerId: 'usr-03', dueDate: '2026-12-17', dueTime: '18:00', priority: 'alta', status: 'vencida', linkedApptId: 'ap-03', notes: 'Pendiente de enviar desde ayer.' },
      { id: 'tk-04', title: 'Asignar ejecutivo a consulta nueva', leadId: 'LD-1005', ownerId: 'usr-03', dueDate: '2026-12-18', dueTime: '11:00', priority: 'alta', status: 'pendiente', linkedApptId: '', notes: 'Prioridad de atención WhatsApp.' },
      { id: 'tk-05', title: 'Confirmar horario con ambos cónyuges', leadId: 'LD-1006', ownerId: 'usr-04', dueDate: '2026-12-18', dueTime: '17:00', priority: 'media', status: 'en_progreso', linkedApptId: 'ap-04', notes: '' },
      { id: 'tk-06', title: 'Revisar permiso comercial antes de reactivar', leadId: 'LD-1004', ownerId: 'usr-02', dueDate: '2026-12-16', dueTime: '12:00', priority: 'baja', status: 'vencida', linkedApptId: '', notes: 'Lead proveniente de TikTok.' },
      { id: 'tk-07', title: 'Enviar enlace de videollamada', leadId: 'LD-1010', ownerId: 'usr-07', dueDate: '2026-12-19', dueTime: '10:30', priority: 'media', status: 'pendiente', linkedApptId: 'ap-05', notes: '' },
      { id: 'tk-08', title: 'Contactar para pasos finales de evaluación', leadId: 'LD-1013', ownerId: 'usr-02', dueDate: '2026-12-18', dueTime: '12:00', priority: 'alta', status: 'pendiente', linkedApptId: 'ap-06', notes: '' },
      { id: 'tk-09', title: 'Completar bienvenida de cliente demo', leadId: 'LD-1007', ownerId: 'usr-03', dueDate: '2026-12-17', dueTime: '11:00', priority: 'media', status: 'completada', linkedApptId: '', notes: 'Realizado correctamente.' },
      { id: 'tk-10', title: 'Verificar consentimiento base Excel', leadId: 'LD-1012', ownerId: 'usr-09', dueDate: '2026-12-15', dueTime: '15:00', priority: 'baja', status: 'vencida', linkedApptId: '', notes: '' },
      { id: 'tk-11', title: 'Responder consulta de atención presencial', leadId: 'LD-1022', ownerId: 'usr-13', dueDate: '2026-12-18', dueTime: '12:30', priority: 'media', status: 'pendiente', linkedApptId: '', notes: '' },
      { id: 'tk-12', title: 'Confirmar cita reprogramada', leadId: 'LD-1025', ownerId: 'usr-02', dueDate: '2026-12-19', dueTime: '16:00', priority: 'media', status: 'completada', linkedApptId: 'ap-12', notes: '' }
    ];

    const campaigns = [
      { id: 'cp-01', name: 'Campaña Casa Diciembre', type: 'captacion', channel: 'instagram', product: 'Pandero Casa', status: 'activa', simulatedSent: 0, leadsAttributed: 428, converted: 39, template: 'Hola {{nombre}}, gracias por tu interés en información sobre opciones de vivienda. ¿Deseas coordinar una asesoría sin compromiso?' },
      { id: 'cp-02', name: 'Conduce tu futuro', type: 'captacion', channel: 'facebook', product: 'Pandero Auto', status: 'activa', simulatedSent: 0, leadsAttributed: 356, converted: 31, template: 'Hola {{nombre}}, te compartimos información general sobre nuestras alternativas para vehículo.' },
      { id: 'cp-03', name: 'Tu próximo auto - TikTok', type: 'captacion', channel: 'tiktok', product: 'Pandero Auto', status: 'activa', simulatedSent: 0, leadsAttributed: 146, converted: 12, template: 'Registro recibido desde formulario de TikTok. Contactar previa verificación de permiso.' },
      { id: 'cp-04', name: 'Reactivación Tibios Casa (Demo)', type: 'reactivacion', channel: 'whatsapp', product: 'Pandero Casa', status: 'borrador', simulatedSent: 6, leadsAttributed: 18, converted: 2, template: 'Hola {{nombre}}, retomamos tu consulta sobre Pandero Casa. Si aún deseas recibir orientación, responde a este mensaje. Responde BAJA si no deseas más avisos.' }
    ];

    const integrations = [
      { id: 'int-wa', name: 'WhatsApp Business Platform', category: 'Mensajería prioritaria', icon: '💬', status: 'planificado', statusLabel: 'Pendiente de credenciales', priority: 'Prioridad 1', desc: 'Integración oficial mediante Cloud API o BSP autorizado. Requiere número verificado, plantillas aprobadas y gestión de opt-in/opt-out.', reqs: ['Cuenta Meta Business verificada', 'Número exclusivo para API oficial', 'Plantillas de mensaje aprobadas', 'Webhooks HTTPS verificados'] },
      { id: 'int-ig', name: 'Instagram Direct', category: 'Meta', icon: '◎', status: 'planificado', statusLabel: 'Planificado', priority: 'Prioridad 2', desc: 'Recepción y respuesta de mensajes directos vinculados a la cuenta profesional de Instagram.', reqs: ['Cuenta Instagram Profesional', 'Vinculación con Página de Facebook', 'Permisos y revisión de app Meta'] },
      { id: 'int-fb', name: 'Facebook Messenger', category: 'Meta', icon: 'f', status: 'planificado', statusLabel: 'Planificado', priority: 'Prioridad 2', desc: 'Atención centralizada de mensajes de la página comercial en la bandeja compartida.', reqs: ['Página comercial de Facebook', 'Webhook de mensajería aprobado', 'Política de ventana de 24 horas'] },
      { id: 'int-leadads', name: 'Meta Lead Ads', category: 'Meta', icon: '◫', status: 'pendiente', statusLabel: 'Pendiente de credenciales', priority: 'Prioridad 2', desc: 'Ingreso automático de formularios instantáneos de Facebook e Instagram hacia la base de prospectos.', reqs: ['Acceso a formularios Lead Ads', 'Mapeo de campos y campaña origen', 'Registro de consentimiento del formulario'] },
      { id: 'int-tiktok', name: 'TikTok Lead Generation', category: 'Captación de leads', icon: '♪', status: 'pendiente', statusLabel: 'Planificado', priority: 'Prioridad 3', desc: 'Integración separada enfocada en recepción de prospectos desde formularios. No se asume mensajería bidireccional automática.', reqs: ['Cuenta TikTok for Business', 'Validación de disponibilidad de API/webhook', 'Verificación de permiso comercial'] },
      { id: 'int-mkt', name: 'Facebook Marketplace', category: 'Meta · Por validar', icon: '▣', status: 'no_disponible', statusLabel: 'No disponible', priority: 'Por validar', desc: 'No se promete lectura automática de todas las conversaciones de Marketplace hasta validar disponibilidad oficial de API y permisos.', reqs: ['Revisión técnica de políticas Meta', 'Definir flujo manual alternativo'] },
      { id: 'int-gcal', name: 'Google Calendar', category: 'Calendario', icon: '📅', status: 'planificado', statusLabel: 'Planificado', priority: 'Prioridad 2', desc: 'Sincronización bidireccional futura con OAuth y scopes mínimos. El CRM será la fuente de verdad.', reqs: ['Proyecto Google Cloud y OAuth', 'Gestión de conflictos y zona horaria America/Lima', 'Idempotencia de eventos'] },
      { id: 'int-outlook', name: 'Microsoft Outlook Calendar', category: 'Calendario', icon: '🗓', status: 'planificado', statusLabel: 'Planificado', priority: 'Prioridad 2', desc: 'Integración futura vía Microsoft Graph para equipos que utilicen Microsoft 365.', reqs: ['Registro de app en Entra ID', 'Permisos mínimos de calendario', 'Reglas de cancelación y reprogramación'] },
      { id: 'int-web', name: 'Formularios Web', category: 'Captación propia', icon: '⌂', status: 'simulado', statusLabel: 'Conectado (simulado)', priority: 'Activo en demo', desc: 'Simulación de ingreso de prospectos desde landing pages del cliente con atribución de origen.', reqs: ['Endpoint HTTPS con validación anti-spam', 'Checkbox explícito de consentimiento'] }
    ];

    const automations = [
      { id: 'au-01', name: 'Asignación equitativa por equipo', trigger: 'Nuevo prospecto sin asignar', action: 'Asignar al ejecutivo activo con menor carga', status: 'activa', runs: 148, desc: 'Distribuye prospectos respetando equipo, disponibilidad y límite de capacidad.' },
      { id: 'au-02', name: 'Alerta por demora de atención', trigger: 'Conversación abierta > 10 min sin respuesta', action: 'Notificar al supervisor del equipo', status: 'activa', runs: 27, desc: 'Ayuda a cuidar el tiempo de primera respuesta durante el horario laboral.' },
      { id: 'au-03', name: 'Recordatorio de seguimiento vencido', trigger: 'Tarea supera fecha/hora límite', action: 'Mostrar alerta interna al ejecutivo', status: 'activa', runs: 41, desc: 'Evita oportunidades olvidadas manteniendo la trazabilidad.' },
      { id: 'au-04', name: 'Sugerencia asistencial de IA', trigger: 'Mensaje entrante en WhatsApp / Meta', action: 'Preparar borrador para revisión humana', status: 'borrador', runs: 0, desc: 'Nunca envía mensajes ni modifica etiquetas sin aprobación explícita.' },
      { id: 'au-05', name: 'Mensaje de bienvenida aprobado', trigger: 'Primer contacto en horario hábil', action: 'Enviar plantilla aprobada (futura API)', status: 'borrador', runs: 0, desc: 'Requiere integración oficial y plantillas autorizadas antes de activarse.' },
      { id: 'au-06', name: 'Lista de reactivación segura', trigger: 'Sin interacción por 30 días', action: 'Proponer segmento excluyendo bajas y sin permiso', status: 'pausada', runs: 9, desc: 'Respeta consentimiento, frecuencia de contacto y lista de supresión.' }
    ];

    const notifications = [
      { id: 'nf-01', title: 'Conversación prioritaria sin leer', detail: 'Camila Vega Demo preguntó por pasos finales (WhatsApp).', time: 'Hace 4 min', unread: true, targetPage: 'inbox', refId: 'cv-08' },
      { id: 'nf-02', title: 'Prospectos sin asignar', detail: 'Hay 3 prospectos pendientes de asignación a un ejecutivo.', time: 'Hace 18 min', unread: true, targetPage: 'leads', refId: '' },
      { id: 'nf-03', title: 'Seguimiento vencido', detail: 'Enviar resumen informativo post-cita (Ana Sánchez Demo).', time: 'Ayer', unread: true, targetPage: 'tasks', refId: 'tk-03' },
      { id: 'nf-04', title: 'Cita próxima hoy', detail: 'María Rodríguez Demo · 11:30 a. m. (Presencial).', time: 'Hoy', unread: false, targetPage: 'agenda', refId: 'ap-01' }
    ];

    const activities = [
      { id: 'ac-01', type: 'chat', text: '<b>Lucía Mendoza</b> tiene un nuevo mensaje de <b>Camila Vega Demo</b>.', meta: 'WhatsApp Business · Hace 4 min' },
      { id: 'ac-02', type: 'lead', text: '<b>Renato Flores Demo</b> ingresó desde formulario TikTok (sin asignar).', meta: 'TikTok Leads · Hace 22 min' },
      { id: 'ac-03', type: 'appt', text: '<b>Lucía Mendoza</b> confirmó cita presencial con <b>María Rodríguez Demo</b>.', meta: 'Agenda · Hoy 09:50' },
      { id: 'ac-04', type: 'stage', text: '<b>Pedro García</b> marcó a <b>Elena Torres Demo</b> como Ganado.', meta: 'Embudo · Ayer' },
      { id: 'ac-05', type: 'compliance', text: '<b>Carla Torres</b> registró baja comercial para <b>Daniela Rojas Demo</b>.', meta: 'Supresión · 14 dic' }
    ];

    const settings = {
      orgName: 'Conecta CRM (Entorno de validación)',
      timezone: 'America/Lima',
      countryCode: '+51',
      businessHoursStart: '09:00',
      businessHoursEnd: '19:00',
      businessDays: 'Lunes a Sábado',
      slaFirstResponseMin: 5,
      assignmentRule: 'menor_carga',
      requireConsentForCampaigns: true,
      requireLossReason: true,
      products: ['Pandero Casa', 'Pandero Auto', 'Otro / Por definir'],
      tags: ['Prioridad', 'Casa', 'Auto', 'Asesoría realizada', 'Llamar tarde', 'Reactivar', 'Base Excel', 'En evaluación', 'Web', 'TikTok', 'Sin asignar'],
      notifyNewLead: true,
      notifyOverdueTask: true,
      notifySlaDelay: true,
      suppressionList: [
        { phone: '+51900101015', name: 'Daniela Rojas Demo', reason: 'Solicitó baja por WhatsApp', date: '2026-12-14' }
      ],
      aiGuardrails: {
        autoSend: false,
        autoChangeLabels: false,
        requireHumanApproval: true,
        disclaimer: 'La IA solo propone borradores, resúmenes y recomendaciones. No inventa cuotas, precios ni condiciones contractuales.'
      }
    };

    return {
      version: 1,
      baseTotalSimulada: 1500,
      currentUserId: 'usr-01',
      activeRoleView: 'administrador',
      stages: STAGES,
      temperatures: TEMPERATURES,
      probabilities: PROBABILITIES,
      channels: CHANNELS,
      consents: CONSENTS,
      teams: TEAMS,
      users,
      leads,
      conversations,
      appointments,
      tasks,
      campaigns,
      integrations,
      automations,
      notifications,
      activities,
      settings,
      importHistory: [
        { id: 'imp-0', fileName: 'base_referencia_inicial_demo.xlsx', date: '2026-12-10 09:30', totalRows: 1500, imported: 1480, duplicates: 14, errors: 6, note: 'Registro demostrativo previo' }
      ]
    };
  }

  CRM.constants = { STAGES, TEMPERATURES, PROBABILITIES, CHANNELS, CONSENTS, TEAMS };
  CRM.buildSeedState = buildSeedState;
})(window.ConectaCRM);
