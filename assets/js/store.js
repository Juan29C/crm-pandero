/* Conecta CRM — Store reactivo con persistencia local (localStorage) */
window.ConectaCRM = window.ConectaCRM || {};

(function (CRM) {
  'use strict';

  const STORAGE_KEY = 'conecta_crm_demo_v1';
  const listeners = new Set();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.leads) && Array.isArray(parsed.users)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('No se pudo leer localStorage, usando datos seed.', e);
    }
    return CRM.buildSeedState();
  }

  let state = loadState();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('No se pudo guardar en localStorage.', e);
    }
  }

  function notify(reason) {
    persist();
    listeners.forEach(fn => {
      try { fn(state, reason); } catch (err) { console.error(err); }
    });
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizePhone(phone, countryCode) {
    const cc = (countryCode || (state.settings && state.settings.countryCode) || '+51').replace(/[^\d+]/g, '');
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('51') && digits.length >= 11) return `+${digits}`;
    if (digits.length === 9 && digits.startsWith('9')) return `${cc}${digits}`;
    if (digits.length >= 8 && digits.length <= 15) return `+${digits}`;
    return String(phone || '').trim();
  }

  function isValidPhone(phone) {
    const norm = normalizePhone(phone);
    const digits = norm.replace(/\D/g, '');
    return digits.length >= 9 && digits.length <= 15;
  }

  function formatPhone(phone) {
    const norm = normalizePhone(phone);
    const m = norm.match(/^\+51(\d{3})(\d{3})(\d{3})$/);
    if (m) return `+51 ${m[1]} ${m[2]} ${m[3]}`;
    return norm || '—';
  }

  function isValidEmail(email) {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  function initials(name) {
    return String(name || 'SD')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(p => p[0] ? p[0].toUpperCase() : '')
      .join('') || 'SD';
  }

  function formatShortDate(iso) {
    if (!iso) return 'Sin programar';
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const [y, m, d] = iso.split('-');
      const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
    }
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return iso;
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return `${dt.getDate()} ${months[dt.getMonth()]} · ${hh}:${mm}`;
  }

  function formatTime(iso) {
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  }

  function getUser(id) {
    return state.users.find(u => u.id === id) || null;
  }

  function getTeam(id) {
    return state.teams.find(t => t.id === id) || null;
  }

  function getLead(id) {
    return state.leads.find(l => l.id === id) || null;
  }

  function getStage(id) {
    return state.stages.find(s => s.id === id) || { id, label: id, color: 'muted' };
  }

  function getTemp(id) {
    return state.temperatures.find(t => t.id === id) || { id, label: id, pill: 'muted' };
  }

  function getProb(id) {
    return state.probabilities.find(p => p.id === id) || { id, label: id, pill: 'muted' };
  }

  function getChannel(id) {
    return state.channels.find(c => c.id === id) || { id, label: id, short: id, icon: '•', color: '#718096', bidirectional: false };
  }

  function getConsent(id) {
    return state.consents.find(c => c.id === id) || { id, label: id, pill: 'muted' };
  }

  function getCurrentActorName() {
    const u = getUser(state.currentUserId);
    return u ? u.name : 'Usuario Demo';
  }

  function pushActivity(type, text, meta) {
    state.activities.unshift({
      id: uid('ac'),
      type,
      text,
      meta: meta || 'Ahora · Demo'
    });
    if (state.activities.length > 40) state.activities.length = 40;
  }

  function pushTimeline(lead, type, text, actor) {
    if (!lead.timeline) lead.timeline = [];
    lead.timeline.unshift({
      id: uid('tl'),
      type,
      text,
      actor: actor || getCurrentActorName(),
      at: new Date().toISOString()
    });
    lead.lastInteraction = new Date().toISOString();
  }

  function findDuplicateLeads({ phone, email, excludeId }) {
    const normPhone = normalizePhone(phone);
    const normEmail = String(email || '').trim().toLowerCase();
    const matches = [];
    state.leads.forEach(l => {
      if (excludeId && l.id === excludeId) return;
      const lp = normalizePhone(l.phone);
      const le = String(l.email || '').trim().toLowerCase();
      const reasons = [];
      if (normPhone && lp && normPhone === lp) reasons.push('Teléfono idéntico');
      if (normEmail && le && normEmail === le) reasons.push('Correo idéntico');
      if (reasons.length) matches.push({ lead: l, reasons });
    });
    return matches;
  }

  function hasAppointmentConflict({ ownerId, date, time, duration = 30, excludeId }) {
    if (!ownerId || !date || !time) return null;
    const toMin = t => {
      const [h, m] = String(t).split(':').map(Number);
      return (h || 0) * 60 + (m || 0);
    };
    const startA = toMin(time);
    const endA = startA + Number(duration || 30);
    return state.appointments.find(a => {
      if (excludeId && a.id === excludeId) return false;
      if (a.ownerId !== ownerId || a.date !== date) return false;
      if (a.status === 'cancelada' || a.status === 'reprogramada') return false;
      const startB = toMin(a.time);
      const endB = startB + Number(a.duration || 30);
      return startA < endB && endA > startB;
    }) || null;
  }

  function hasDuplicateTask({ leadId, dueDate, dueTime, excludeId }) {
    if (!leadId || !dueDate || !dueTime) return null;
    return state.tasks.find(t => {
      if (excludeId && t.id === excludeId) return false;
      return t.leadId === leadId && t.dueDate === dueDate && t.dueTime === dueTime && t.status !== 'completada';
    }) || null;
  }

  function isSuppressed(phone) {
    const norm = normalizePhone(phone);
    if (!norm) return false;
    return (state.settings.suppressionList || []).some(s => normalizePhone(s.phone) === norm);
  }

  function getActiveLeadCountForUser(userId) {
    return state.leads.filter(l => l.ownerId === userId && l.etapa !== 'ganado' && l.etapa !== 'perdido').length;
  }

  function getSuggestedOwner(teamId) {
    const pool = state.users.filter(u => u.active && u.role === 'ejecutivo' && (!teamId || u.teamId === teamId));
    if (!pool.length) return state.users.find(u => u.active && u.role === 'ejecutivo') || null;
    return pool.slice().sort((a, b) => {
      const loadA = a.historicalLoad + getActiveLeadCountForUser(a.id);
      const loadB = b.historicalLoad + getActiveLeadCountForUser(b.id);
      return loadA - loadB;
    })[0];
  }

  function generateAiBrief(lead) {
    const conv = state.conversations.find(c => c.leadId === lead.id);
    const appts = state.appointments.filter(a => a.leadId === lead.id);
    const lastMsg = conv ? conv.messages.filter(m => m.dir === 'in').slice(-1)[0] : null;
    const msgLower = (lastMsg ? lastMsg.text : lead.notes || '').toLowerCase();

    let recTemp = lead.temperatura;
    let recProb = lead.probabilidad;
    let objection = 'No se detectan objeciones bloqueantes en el registro.';
    let intention = 'Exploración informativa inicial.';
    let suggestedReply = `Hola, ${lead.name.split(' ')[0]}. Gracias por tu interés en ${lead.product}. Con gusto un ejecutivo puede orientarte con información general y resolver tus dudas. ¿Qué horario te acomoda para conversar brevemente?`;
    let nextAction = 'Confirmar horario de contacto y validar objetivo del prospecto.';
    let followDate = '2026-12-19';
    const reasons = [];

    if (/cuota|certificado|pasos|avanzar|cita|segunda|evaluaci/.test(msgLower)) {
      recTemp = 'caliente';
      recProb = lead.etapa === 'negociacion' ? 'muy_probable' : 'probable';
      intention = 'Alta intención de recibir asesoría detallada o avanzar de etapa.';
      reasons.push('Menciona interés en certificados, asesoría o siguientes pasos.');
      suggestedReply = `¡Hola, ${lead.name.split(' ')[0]}! Con gusto revisamos juntos cómo funciona la modalidad para ${lead.product} y resolvemos tus preguntas sin compromiso. (Un asesor te brindará información oficial; no se adelantan cuotas ni condiciones). ¿Confirmamos una breve reunión?`;
      nextAction = 'Agendar o confirmar asesoría personalizada en menos de 24 h.';
      followDate = '2026-12-18';
    } else if (/familia|esposa|esposo|pensar|compar|después|llamada/.test(msgLower)) {
      recTemp = 'tibio';
      recProb = 'posible';
      objection = 'Requiere evaluación compartida o confirmación de horario antes de decidir.';
      intention = 'Interés moderado con necesidad de acompañamiento.';
      reasons.push('Indica que evaluará con terceros o solicita llamada posterior.');
      suggestedReply = `¡Perfecto, ${lead.name.split(' ')[0]}! Tómense el tiempo necesario para evaluarlo. Si desean, podemos coordinar una llamada breve cuando estén disponibles para aclarar cualquier consulta.`;
      nextAction = 'Programar llamada de seguimiento respetando el horario indicado.';
      followDate = '2026-12-20';
    } else if (/no respond|posterg|baja|no me enví|distinto/.test(msgLower) || lead.consentimiento === 'baja') {
      recTemp = 'frio';
      recProb = 'poco_probable';
      objection = lead.consentimiento === 'baja' ? 'Solicitó no recibir mensajes promocionales.' : 'Baja interacción reciente o postergación de decisión.';
      intention = 'Sin intención activa inmediata.';
      reasons.push('Baja respuesta o solicitud de pausa/exclusión.');
      suggestedReply = lead.consentimiento === 'baja'
        ? 'No sugerir envío promocional. El contacto solicitó baja y está en la lista de supresión.'
        : `Hola, ${lead.name.split(' ')[0]}. Quedamos atentos por si en algún momento deseas retomar información sobre ${lead.product}.`;
      nextAction = lead.consentimiento === 'baja' ? 'Respetar lista de supresión (no contactar).' : 'Verificar permiso antes de cualquier intento futuro.';
      followDate = '2027-01-05';
    } else {
      reasons.push('Se analiza etapa actual y última nota registrada en el CRM.');
    }

    if (appts.some(a => a.status === 'confirmada' || a.status === 'programada')) {
      reasons.push('Tiene una cita activa en la agenda comercial.');
    }

    const summary = `${lead.name} (${lead.code}) ingresó por ${getChannel(lead.channel).label} con interés en ${lead.product}. ` +
      `Actualmente está en etapa "${getStage(lead.etapa).label}", con temperatura "${getTemp(lead.temperatura).label}" y probabilidad "${getProb(lead.probabilidad).label}". ` +
      `Estado de permiso: ${getConsent(lead.consentimiento).label}.`;

    return {
      summary,
      intention,
      objection,
      recTemp,
      recProb,
      reasons,
      suggestedReply,
      nextAction,
      followDate,
      canSend: lead.consentimiento !== 'baja' && !isSuppressed(lead.phone)
    };
  }

  function exportCsv(filename, headers, rows) {
    const cell = v => {
      const s = String(v == null ? '' : v).replace(/"/g, '""');
      return `"${s}"`;
    };
    const lines = [headers.map(cell).join(',')];
    rows.forEach(r => lines.push(r.map(cell).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  const store = {
    STORAGE_KEY,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getState() { return state; },
    resetDemoData() {
      localStorage.removeItem(STORAGE_KEY);
      state = CRM.buildSeedState();
      notify('reset');
    },
    setRoleView(role) {
      state.activeRoleView = role;
      const roleUser = state.users.find(u => u.role === role);
      if (roleUser) state.currentUserId = roleUser.id;
      notify('role');
    },
    markAllNotificationsRead() {
      state.notifications.forEach(n => { n.unread = false; });
      notify('notifications');
    },
    markNotificationRead(id) {
      const n = state.notifications.find(x => x.id === id);
      if (n) n.unread = false;
      notify('notifications');
    },

    /* Leads */
    createLead(data) {
      const nextNum = 1001 + state.leads.length;
      const id = `LD-${nextNum}`;
      const owner = data.ownerId ? getUser(data.ownerId) : null;
      const lead = {
        id,
        code: `PR-00${nextNum}`,
        name: data.name.trim(),
        phone: normalizePhone(data.phone),
        email: (data.email || '').trim().toLowerCase(),
        product: data.product || 'Pandero Casa',
        temperatura: data.temperatura || 'tibio',
        probabilidad: data.probabilidad || 'posible',
        etapa: data.etapa || 'nuevo',
        ownerId: data.ownerId || '',
        teamId: data.teamId || (owner ? owner.teamId : 'norte'),
        channel: data.channel || 'whatsapp',
        campaign: data.campaign || 'Registro manual (demo)',
        city: data.city || 'Lima',
        consentimiento: data.consentimiento || 'pendiente',
        consentFuente: data.consentFuente || 'Registro manual en prototipo',
        consentFecha: data.consentimiento === 'verificado' ? '2026-12-18' : '',
        notes: data.notes || '',
        tags: Array.isArray(data.tags) ? data.tags : [],
        lossReason: data.lossReason || '',
        closeDate: data.closeDate || '',
        closeNote: data.closeNote || '',
        nextAction: data.nextAction || 'Primer contacto',
        nextFollowUp: data.nextFollowUp || '2026-12-19',
        lastInteraction: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        timeline: [{
          id: uid('tl'),
          type: 'origen',
          text: `Prospecto creado manualmente desde el prototipo (${getChannel(data.channel || 'whatsapp').short}).`,
          actor: getCurrentActorName(),
          at: new Date().toISOString()
        }]
      };
      state.leads.unshift(lead);
      state.baseTotalSimulada += 1;
      pushActivity('lead', `<b>${esc(getCurrentActorName())}</b> registró a <b>${esc(lead.name)}</b>.`, `${getChannel(lead.channel).short} · Ahora`);
      notify('leads');
      return lead;
    },

    updateLead(id, patch, timelineMsg) {
      const lead = getLead(id);
      if (!lead) return null;
      const changes = [];
      if (patch.temperatura && patch.temperatura !== lead.temperatura) {
        changes.push(`Temperatura: ${getTemp(lead.temperatura).label} → ${getTemp(patch.temperatura).label}`);
      }
      if (patch.probabilidad && patch.probabilidad !== lead.probabilidad) {
        changes.push(`Probabilidad: ${getProb(lead.probabilidad).label} → ${getProb(patch.probabilidad).label}`);
      }
      if (patch.etapa && patch.etapa !== lead.etapa) {
        changes.push(`Etapa: ${getStage(lead.etapa).label} → ${getStage(patch.etapa).label}`);
      }
      if (patch.ownerId !== undefined && patch.ownerId !== lead.ownerId) {
        const oldName = lead.ownerId ? (getUser(lead.ownerId)?.name || 'Sin asignar') : 'Sin asignar';
        const newName = patch.ownerId ? (getUser(patch.ownerId)?.name || 'Sin asignar') : 'Sin asignar';
        changes.push(`Asignación: ${oldName} → ${newName}`);
        // Also update linked open conversation owner for coherence
        state.conversations.forEach(c => {
          if (c.leadId === id && c.status === 'abierta') {
            c.ownerId = patch.ownerId;
            if (patch.teamId) c.teamId = patch.teamId;
          }
        });
      }
      if (patch.consentimiento && patch.consentimiento !== lead.consentimiento) {
        changes.push(`Permiso: ${getConsent(lead.consentimiento).label} → ${getConsent(patch.consentimiento).label}`);
        if (patch.consentimiento === 'baja' && !isSuppressed(lead.phone)) {
          state.settings.suppressionList.unshift({
            phone: lead.phone,
            name: lead.name,
            reason: 'Marcado como baja desde ficha del prospecto',
            date: '2026-12-18'
          });
        }
      }
      if (patch.phone !== undefined) patch.phone = normalizePhone(patch.phone);
      if (patch.email !== undefined) patch.email = String(patch.email || '').trim().toLowerCase();

      Object.assign(lead, patch);
      const summary = timelineMsg || (changes.length ? changes.join(' · ') : 'Datos del prospecto actualizados.');
      pushTimeline(lead, patch.etapa ? 'etapa' : 'cambio', summary);
      if (changes.length) {
        pushActivity('stage', `<b>${esc(getCurrentActorName())}</b> actualizó a <b>${esc(lead.name)}</b>: ${esc(changes[0])}.`, `${lead.code} · Ahora`);
      }
      notify('leads');
      return lead;
    },

    addLeadNote(leadId, text, type = 'nota') {
      const lead = getLead(leadId);
      if (!lead || !text.trim()) return null;
      pushTimeline(lead, type, text.trim());
      pushActivity('note', `<b>${esc(getCurrentActorName())}</b> registró una ${type === 'llamada' ? 'llamada' : 'nota'} en <b>${esc(lead.name)}</b>.`, 'Ahora');
      notify('leads');
      return lead;
    },

    /* Import */
    commitImport(rows, fileName) {
      let created = 0;
      let updated = 0;
      let skipped = 0;
      rows.forEach(item => {
        if (item.action === 'skip') { skipped++; return; }
        if (item.action === 'update' && item.matchId) {
          const existing = getLead(item.matchId);
          if (existing) {
            const patch = {};
            if (!existing.email && item.email) patch.email = item.email;
            if (!existing.city && item.city) patch.city = item.city;
            if (item.notes) patch.notes = `${existing.notes} | Import: ${item.notes}`.trim();
            this.updateLead(existing.id, patch, `Actualizado (campos vacíos) desde importación simulada "${fileName}".`);
            updated++;
            return;
          }
        }
        const owner = item.ownerId ? getUser(item.ownerId) : getSuggestedOwner('norte');
        const nextNum = 1001 + state.leads.length;
        const id = `LD-${nextNum}`;
        state.leads.unshift({
          id,
          code: `PR-00${nextNum}`,
          name: item.name,
          phone: normalizePhone(item.phone),
          email: (item.email || '').toLowerCase(),
          product: item.product || 'Pandero Casa',
          temperatura: item.temperatura || 'tibio',
          probabilidad: 'posible',
          etapa: 'nuevo',
          ownerId: owner ? owner.id : '',
          teamId: owner ? owner.teamId : 'norte',
          channel: 'excel',
          campaign: `Importación: ${fileName}`,
          city: item.city || 'Lima',
          consentimiento: item.consentimiento || 'pendiente',
          consentFuente: `Archivo ${fileName} (no se asume permiso)`,
          consentFecha: '',
          notes: item.notes || 'Importado en simulación local.',
          tags: ['Base Excel', 'Importado Demo'],
          lossReason: '',
          closeDate: '',
          closeNote: '',
          nextAction: 'Validar permiso y primer contacto',
          nextFollowUp: '2026-12-20',
          lastInteraction: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          timeline: [{
            id: uid('tl'),
            type: 'origen',
            text: `Incorporado mediante importación simulada desde "${fileName}".`,
            actor: getCurrentActorName(),
            at: new Date().toISOString()
          }]
        });
        state.baseTotalSimulada += 1;
        created++;
      });

      state.importHistory.unshift({
        id: uid('imp'),
        fileName,
        date: '2026-12-18 ' + new Date().toTimeString().slice(0, 5),
        totalRows: rows.length,
        imported: created + updated,
        duplicates: rows.filter(r => r.matchId).length,
        errors: rows.filter(r => r.hasError).length,
        note: `Creados: ${created}, actualizados: ${updated}, omitidos: ${skipped}`
      });
      pushActivity('import', `<b>${esc(getCurrentActorName())}</b> completó importación simulada de <b>${esc(fileName)}</b> (${created} nuevos, ${updated} actualizados).`, 'Importación Excel · Ahora');
      notify('import');
      return { created, updated, skipped };
    },

    /* Inbox / Conversations */
    sendMessage(convId, text, mode = 'out') {
      const conv = state.conversations.find(c => c.id === convId);
      if (!conv || !text.trim()) return null;
      const now = new Date().toISOString();
      const msg = {
        id: uid('m'),
        dir: mode === 'note' ? 'note' : 'out',
        text: text.trim(),
        at: now,
        author: getCurrentActorName(),
        simulated: mode !== 'note'
      };
      conv.messages.push(msg);
      conv.updatedAt = now;
      conv.unread = 0;
      const lead = getLead(conv.leadId);
      if (lead) {
        pushTimeline(lead, mode === 'note' ? 'nota' : 'mensaje',
          mode === 'note' ? `Nota interna en bandeja: ${text.trim()}` : `[Simulación ${getChannel(conv.channel).short}] ${text.trim()}`
        );
      }
      if (mode !== 'note') {
        pushActivity('chat', `<b>${esc(getCurrentActorName())}</b> envió respuesta simulada a <b>${esc(lead ? lead.name : 'prospecto')}</b>.`, `${getChannel(conv.channel).short} · Simulación`);
      }
      notify('inbox');
      return msg;
    },

    createConversation(leadId, channel, initialText) {
      const existing = state.conversations.find(c => c.leadId === leadId && c.channel === channel);
      if (existing) {
        if (existing.status === 'cerrada') existing.status = 'abierta';
        if (initialText && initialText.trim()) this.sendMessage(existing.id, initialText, 'out');
        return existing;
      }
      const lead = getLead(leadId);
      const conv = {
        id: uid('cv'),
        leadId,
        channel: channel || 'whatsapp',
        status: 'abierta',
        ownerId: lead ? lead.ownerId : state.currentUserId,
        teamId: lead ? lead.teamId : 'norte',
        unread: 0,
        updatedAt: new Date().toISOString(),
        messages: initialText && initialText.trim() ? [{
          id: uid('m'),
          dir: 'out',
          text: initialText.trim(),
          at: new Date().toISOString(),
          author: getCurrentActorName(),
          simulated: true
        }] : [],
        aiSuggestion: null
      };
      state.conversations.unshift(conv);
      notify('inbox');
      return conv;
    },

    updateConversation(convId, patch, noteText) {
      const conv = state.conversations.find(c => c.id === convId);
      if (!conv) return null;
      Object.assign(conv, patch);
      conv.updatedAt = new Date().toISOString();
      const lead = getLead(conv.leadId);
      if (patch.ownerId !== undefined && lead) {
        lead.ownerId = patch.ownerId;
        if (patch.teamId) lead.teamId = patch.teamId;
      }
      if (lead && noteText) pushTimeline(lead, 'cambio', noteText);
      notify('inbox');
      return conv;
    },

    setAiSuggestionStatus(convId, status, editedText) {
      const conv = state.conversations.find(c => c.id === convId);
      if (!conv || !conv.aiSuggestion) return null;
      conv.aiSuggestion.status = status;
      if (editedText !== undefined) conv.aiSuggestion.text = editedText;
      const lead = getLead(conv.leadId);
      if (lead) {
        const label = status === 'aceptada' ? 'aceptó' : status === 'editada' ? 'editó y aprobó' : 'descartó';
        pushTimeline(lead, 'ia', `Ejecutivo ${label} una sugerencia asistencial de IA (no hubo envío automático).`);
      }
      notify('ai');
      return conv;
    },

    /* Appointments */
    saveAppointment(data) {
      if (data.id) {
        const ap = state.appointments.find(a => a.id === data.id);
        if (!ap) return null;
        Object.assign(ap, data);
        const lead = getLead(ap.leadId);
        if (lead) pushTimeline(lead, 'cita', `Cita actualizada (${ap.date} ${ap.time} · ${ap.status}).`);
        pushActivity('appt', `<b>${esc(getCurrentActorName())}</b> actualizó una cita con <b>${esc(lead ? lead.name : '')}</b>.`, `Agenda · ${ap.status}`);
        notify('agenda');
        return ap;
      }
      const ap = {
        id: uid('ap'),
        leadId: data.leadId,
        ownerId: data.ownerId,
        date: data.date,
        time: data.time,
        duration: Number(data.duration || 30),
        mode: data.mode || 'Virtual',
        status: data.status || 'programada',
        notes: data.notes || '',
        outcomeNote: data.outcomeNote || ''
      };
      state.appointments.unshift(ap);
      const lead = getLead(ap.leadId);
      if (lead) {
        if (['nuevo', 'contactado', 'interesado'].includes(lead.etapa)) {
          lead.etapa = 'cita_programada';
        }
        lead.nextFollowUp = ap.date;
        pushTimeline(lead, 'cita', `Cita programada para el ${ap.date} a las ${ap.time} (${ap.mode}).`);
      }
      pushActivity('appt', `<b>${esc(getCurrentActorName())}</b> programó cita con <b>${esc(lead ? lead.name : 'prospecto')}</b>.`, `${ap.date} · ${ap.time}`);
      notify('agenda');
      return ap;
    },

    registerAppointmentResult(apId, resultStatus, outcomeNote, createFollowUpTask) {
      const ap = state.appointments.find(a => a.id === apId);
      if (!ap) return null;
      ap.status = resultStatus;
      ap.outcomeNote = outcomeNote || '';
      const lead = getLead(ap.leadId);
      if (lead) {
        if (resultStatus === 'realizada' && ['nuevo', 'contactado', 'interesado', 'cita_programada'].includes(lead.etapa)) {
          lead.etapa = 'cita_realizada';
        }
        pushTimeline(lead, 'cita', `Resultado de cita registrado: ${resultStatus.replace('_', ' ')}. ${outcomeNote || ''}`.trim());
      }
      if (createFollowUpTask && createFollowUpTask.title) {
        this.saveTask({
          title: createFollowUpTask.title,
          leadId: ap.leadId,
          ownerId: ap.ownerId,
          dueDate: createFollowUpTask.dueDate || '2026-12-21',
          dueTime: createFollowUpTask.dueTime || '10:00',
          priority: 'alta',
          status: 'pendiente',
          linkedApptId: ap.id,
          notes: `Seguimiento generado desde cita del ${ap.date}.`
        });
      }
      pushActivity('appt', `<b>${esc(getCurrentActorName())}</b> registró resultado "${resultStatus.replace('_', ' ')}" para <b>${esc(lead ? lead.name : '')}</b>.`, 'Agenda · Ahora');
      notify('agenda');
      return ap;
    },

    /* Tasks */
    saveTask(data) {
      if (data.id) {
        const t = state.tasks.find(x => x.id === data.id);
        if (!t) return null;
        Object.assign(t, data);
        notify('tasks');
        return t;
      }
      const task = {
        id: uid('tk'),
        title: data.title.trim(),
        leadId: data.leadId || '',
        ownerId: data.ownerId || state.currentUserId,
        dueDate: data.dueDate || '2026-12-19',
        dueTime: data.dueTime || '10:00',
        priority: data.priority || 'media',
        status: data.status || 'pendiente',
        linkedApptId: data.linkedApptId || '',
        notes: data.notes || ''
      };
      state.tasks.unshift(task);
      const lead = getLead(task.leadId);
      if (lead) pushTimeline(lead, 'tarea', `Tarea creada: ${task.title} (${task.dueDate} ${task.dueTime}).`);
      notify('tasks');
      return task;
    },

    toggleTask(taskId) {
      const t = state.tasks.find(x => x.id === taskId);
      if (!t) return null;
      t.status = t.status === 'completada' ? 'pendiente' : 'completada';
      const lead = getLead(t.leadId);
      if (lead) pushTimeline(lead, 'tarea', `Tarea "${t.title}" marcada como ${t.status}.`);
      notify('tasks');
      return t;
    },

    /* Campaigns */
    createCampaign(data) {
      const cp = {
        id: uid('cp'),
        name: data.name.trim(),
        type: data.type || 'reactivacion',
        channel: data.channel || 'whatsapp',
        product: data.product || 'Pandero Casa',
        status: data.status || 'simulada',
        simulatedSent: Number(data.simulatedSent || 0),
        leadsAttributed: 0,
        converted: 0,
        template: data.template || ''
      };
      state.campaigns.unshift(cp);
      pushActivity('campaign', `<b>${esc(getCurrentActorName())}</b> simuló la campaña <b>${esc(cp.name)}</b> (${cp.simulatedSent} destinatarios elegibles).`, 'Simulación · Sin envíos reales');
      notify('campaigns');
      return cp;
    },

    /* Users */
    saveUser(data) {
      if (data.id) {
        const u = getUser(data.id);
        if (!u) return null;
        Object.assign(u, data);
        notify('users');
        return u;
      }
      const nextIdx = String(state.users.length + 1).padStart(2, '0');
      const u = {
        id: `usr-${nextIdx}-${uid('u').slice(-3)}`,
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        role: data.role || 'ejecutivo',
        teamId: data.teamId || 'norte',
        active: data.active !== false,
        capacity: Number(data.capacity || 40),
        historicalLoad: 0
      };
      state.users.push(u);
      pushActivity('user', `<b>${esc(getCurrentActorName())}</b> registró al usuario simulado <b>${esc(u.name)}</b>.`, `${u.role} · Ahora`);
      notify('users');
      return u;
    },

    distributeUnassignedLeads() {
      const unassigned = state.leads.filter(l => !l.ownerId && l.etapa !== 'ganado' && l.etapa !== 'perdido');
      let count = 0;
      unassigned.forEach(l => {
        const owner = getSuggestedOwner(l.teamId);
        if (owner) {
          this.updateLead(l.id, { ownerId: owner.id, teamId: owner.teamId }, `Asignado automáticamente (simulación equitativa) a ${owner.name}.`);
          count++;
        }
      });
      return count;
    },

    /* Automations */
    toggleAutomation(id) {
      const a = state.automations.find(x => x.id === id);
      if (!a) return null;
      a.status = a.status === 'activa' ? 'pausada' : 'activa';
      notify('automation');
      return a;
    },
    createAutomation(data) {
      const a = {
        id: uid('au'),
        name: data.name.trim(),
        trigger: data.trigger.trim(),
        action: data.action.trim(),
        status: data.status || 'borrador',
        runs: 0,
        desc: data.desc || 'Regla creada en el entorno de demostración.'
      };
      state.automations.unshift(a);
      notify('automation');
      return a;
    },

    /* Settings */
    updateSettings(patch) {
      Object.assign(state.settings, patch);
      notify('settings');
    },
    addProduct(name) {
      const clean = name.trim();
      if (clean && !state.settings.products.includes(clean)) {
        state.settings.products.push(clean);
        notify('settings');
        return true;
      }
      return false;
    },
    addTag(name) {
      const clean = name.trim();
      if (clean && !state.settings.tags.includes(clean)) {
        state.settings.tags.push(clean);
        notify('settings');
        return true;
      }
      return false;
    },
    removeTag(name) {
      state.settings.tags = state.settings.tags.filter(t => t !== name);
      notify('settings');
    },
    addSuppression(entry) {
      const norm = normalizePhone(entry.phone);
      if (!norm) return false;
      if (!state.settings.suppressionList.some(s => normalizePhone(s.phone) === norm)) {
        state.settings.suppressionList.unshift({
          phone: norm,
          name: entry.name || 'Contacto',
          reason: entry.reason || 'Solicitud manual',
          date: '2026-12-18'
        });
        notify('settings');
        return true;
      }
      return false;
    },
    removeSuppression(phone) {
      const norm = normalizePhone(phone);
      state.settings.suppressionList = state.settings.suppressionList.filter(s => normalizePhone(s.phone) !== norm);
      notify('settings');
    }
  };

  CRM.store = store;
  CRM.utils = {
    uid, esc, normalizePhone, isValidPhone, formatPhone, isValidEmail,
    initials, formatShortDate, formatTime, getUser, getTeam, getLead,
    getStage, getTemp, getProb, getChannel, getConsent, getActiveLeadCountForUser,
    findDuplicateLeads, hasAppointmentConflict, hasDuplicateTask, isSuppressed,
    getSuggestedOwner, generateAiBrief, exportCsv
  };
})(window.ConectaCRM);
