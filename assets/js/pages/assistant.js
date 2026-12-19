/* Conecta CRM — Módulo Asistente IA (Asistencial, determinista, sin API externa) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const ui = {
    selectedLeadId: 'LD-1001',
    postMeetingNotes: '',
    generatedPostSummary: ''
  };

  CRM.pages.assistant = function renderAssistant(container, params = {}) {
    if (params.leadId) ui.selectedLeadId = params.leadId;
    const st = CRM.store.getState();
    const { esc, getLead, generateAiBrief } = CRM.utils;
    const { tempBadge, probBadge, stageBadge, toast, openLeadDrawer, openTaskModal } = CRM.ui;

    const pendingConvs = st.conversations.filter(c => c.aiSuggestion && c.aiSuggestion.status === 'pendiente');
    const selectedLead = getLead(ui.selectedLeadId) || st.leads[0];
    const brief = selectedLead ? generateAiBrief(selectedLead) : null;

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Copiloto comercial · Respuestas deterministas (demo)</div>
          <h1>Asistente IA</h1>
          <div class="sub">La IA resume, sugiere respuestas y recomienda temperatura/probabilidad con explicación. <b>El ejecutivo siempre decide y ejecuta.</b></div>
        </div>
        <div class="actions">
          <span class="pill green"><span class="dot-s"></span>Modo asistencial · Sin API externa</span>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Sugerencias en bandeja</div><div class="kpi-value">${pendingConvs.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Prospectos analizables</div><div class="kpi-value">${st.leads.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Acciones automáticas sin aprobación</div><div class="kpi-value" style="color:var(--green)">0</div></div>
        <div class="card kpi"><div class="kpi-top">Reglas de seguridad</div><div class="kpi-value" style="font-size:18px;color:var(--teal)">Activas</div></div>
      </div>

      <div class="grid two-col" style="margin-bottom:16px">
        <div class="card panel">
          <h3>Cola de sugerencias en bandeja (${pendingConvs.length})</h3>
          <p>Revisa, aprueba o descarta las propuestas generadas para conversaciones abiertas.</p>
          ${pendingConvs.length ? `<div class="activity" style="padding:0">
            ${pendingConvs.map(c => {
              const l = getLead(c.leadId);
              return `<div class="activity-item">
                <div class="activity-symbol orange">✧</div>
                <div class="activity-text">
                  <b>${esc(l ? l.name : 'Prospecto')}</b>
                  <small>${esc(c.aiSuggestion.reason)}</small>
                  <div style="background:#f8fafc;border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin:7px 0;font-size:11.5px">${esc(c.aiSuggestion.text)}</div>
                  <div class="actions" style="gap:6px">
                    <button class="btn xs primary" data-ai-use="${c.id}">Llevar a bandeja</button>
                    <button class="btn xs" data-ai-inspect="${c.leadId}">Analizar ficha</button>
                    <button class="btn xs danger" data-ai-disc="${c.id}">Descartar</button>
                  </div>
                </div>
              </div>`;
            }).join('')}
          </div>` : '<div class="callout green">No hay sugerencias pendientes en bandeja. Todas fueron revisadas.</div>'}
        </div>

        <div class="card panel">
          <h3>Analizador asistencial por prospecto</h3>
          <p>Selecciona un prospecto para obtener resumen, objeciones, clasificación sugerida y siguiente acción.</p>
          <div class="field" style="margin-bottom:12px">
            <label for="ai-lead-sel">Prospecto a analizar</label>
            <select id="ai-lead-sel" class="select">
              ${st.leads.map(l => `<option value="${l.id}" ${selectedLead && l.id === selectedLead.id ? 'selected' : ''}>${esc(l.name)} · ${esc(l.code)}</option>`).join('')}
            </select>
          </div>
          ${brief ? `
            <div class="ai-note" style="margin-bottom:12px">
              <b>Resumen ejecutivo</b><br>${esc(brief.summary)}
            </div>
            <div class="detail-line"><span>Etapa actual</span><b>${stageBadge(selectedLead.etapa)}</b></div>
            <div class="detail-line"><span>Clasificación actual</span><b>${tempBadge(selectedLead.temperatura)} ${probBadge(selectedLead.probabilidad)}</b></div>
            <div class="detail-line"><span>Clasificación sugerida IA</span><b>${tempBadge(brief.recTemp)} ${probBadge(brief.recProb)}</b></div>
            <div class="sub" style="margin:6px 0 10px"><b>Por qué:</b> ${esc(brief.reasons.join(' '))}</div>
            <div class="callout blue" style="margin-bottom:10px">
              <b>Intención detectada:</b> ${esc(brief.intention)}<br>
              <b>Objeción / observación:</b> ${esc(brief.objection)}<br>
              <b>Siguiente acción recomendada:</b> ${esc(brief.nextAction)} (${esc(brief.followDate)})
            </div>
            <div class="field" style="margin-bottom:10px">
              <label for="ai-reply-box">Borrador de respuesta sugerida (editable)</label>
              <textarea id="ai-reply-box" class="textarea">${esc(brief.suggestedReply)}</textarea>
            </div>
            <div class="actions">
              <button class="btn sm primary" id="ai-apply-class">Aprobar clasificación</button>
              <button class="btn sm blue" id="ai-send-draft" ${brief.canSend ? '' : 'disabled'}>Llevar borrador a bandeja</button>
              <button class="btn sm" id="ai-create-task">Crear tarea sugerida</button>
              <button class="btn sm" id="ai-open-360">Ficha 360°</button>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="card panel">
        <h3>Generador de resumen post-cita (simulado)</h3>
        <p>Pega notas rápidas de una llamada o reunión para estructurar un borrador de resumen. No llama a servicios externos.</p>
        <div class="form-grid">
          <div class="field">
            <label for="ai-post-notes">Notas de la reunión</label>
            <textarea id="ai-post-notes" class="textarea" placeholder="Ej. Se conversó sobre interés en Pandero Casa. Solicita evaluar con su pareja y retomar el lunes por la tarde.">${esc(ui.postMeetingNotes)}</textarea>
            <div class="actions" style="margin-top:8px">
              <button class="btn sm primary" id="ai-gen-summary">Generar borrador de resumen</button>
            </div>
          </div>
          <div class="field">
            <label>Borrador estructurado</label>
            <div class="ai-note" style="min-height:92px">${ui.generatedPostSummary ? esc(ui.generatedPostSummary) : '<span class="sub">Aquí aparecerá el resumen estructurado para que lo revises y guardes manualmente.</span>'}</div>
            ${ui.generatedPostSummary && selectedLead ? `<div class="actions" style="margin-top:8px"><button class="btn sm blue" id="ai-save-summary">Guardar en timeline de ${esc(selectedLead.name.split(' ')[0])}</button></div>` : ''}
          </div>
        </div>
      </div>
    `;

    const rerender = () => renderAssistant(container);
    container.querySelector('#ai-lead-sel').addEventListener('change', e => { ui.selectedLeadId = e.target.value; rerender(); });
    container.querySelectorAll('[data-ai-inspect]').forEach(b => b.addEventListener('click', () => { ui.selectedLeadId = b.dataset.aiInspect; rerender(); }));
    container.querySelectorAll('[data-ai-disc]').forEach(b => b.addEventListener('click', () => {
      CRM.store.setAiSuggestionStatus(b.dataset.aiDisc, 'descartada');
      toast('Sugerencia descartada', '', 'info');
      rerender();
    }));
    container.querySelectorAll('[data-ai-use]').forEach(b => b.addEventListener('click', () => {
      const cv = st.conversations.find(x => x.id === b.dataset.aiUse);
      if (!cv || !cv.aiSuggestion) return;
      const text = cv.aiSuggestion.text;
      CRM.store.setAiSuggestionStatus(cv.id, 'aceptada', text);
      CRM.navigate('inbox', { convId: cv.id, draft: text });
    }));

    if (selectedLead && brief) {
      container.querySelector('#ai-apply-class').addEventListener('click', () => {
        CRM.store.updateLead(selectedLead.id, { temperatura: brief.recTemp, probabilidad: brief.recProb }, 'Clasificación actualizada tras aprobación manual de sugerencia IA.');
        toast('Clasificación aprobada', `${selectedLead.name} actualizado.`, 'success');
        rerender();
      });
      container.querySelector('#ai-send-draft').addEventListener('click', () => {
        const draft = container.querySelector('#ai-reply-box').value.trim();
        const cv = CRM.store.createConversation(selectedLead.id, selectedLead.channel === 'tiktok' ? 'whatsapp' : selectedLead.channel, '');
        CRM.navigate('inbox', { convId: cv.id, draft });
      });
      container.querySelector('#ai-create-task').addEventListener('click', () => openTaskModal({ leadId: selectedLead.id }));
      container.querySelector('#ai-open-360').addEventListener('click', () => openLeadDrawer(selectedLead.id));
    }

    container.querySelector('#ai-gen-summary').addEventListener('click', () => {
      const txt = container.querySelector('#ai-post-notes').value.trim();
      ui.postMeetingNotes = txt;
      if (!txt) { toast('Ingresa notas primero', 'Escribe algunos apuntes de la cita.', 'warning'); return; }
      ui.generatedPostSummary = `Resumen asistencial (revisar antes de guardar): Se realizó contacto con ${selectedLead ? selectedLead.name : 'el prospecto'}. Puntos clave: "${txt}". Próximo paso sugerido: confirmar fecha de seguimiento en agenda y mantener temperatura/probabilidad bajo revisión manual.`;
      rerender();
    });
    const saveSum = container.querySelector('#ai-save-summary');
    if (saveSum) saveSum.addEventListener('click', () => {
      CRM.store.addLeadNote(selectedLead.id, ui.generatedPostSummary, 'ia');
      toast('Guardado en timeline', `Añadido a la ficha de ${selectedLead.name}.`, 'success');
      ui.generatedPostSummary = '';
      rerender();
    });
  };
})(window.ConectaCRM);
