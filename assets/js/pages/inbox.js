/* Conecta CRM — Módulo Bandeja omnicanal (100% simulación local) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const uiState = {
    selectedId: 'cv-01',
    search: '',
    channel: '',
    status: '',
    temperatura: '',
    teamId: '',
    ownerId: '',
    composeMode: 'out', // 'out' | 'note'
    draftText: '',
    editingAi: false
  };

  CRM.pages.inbox = function renderInbox(container, params = {}) {
    if (params.convId) {
      uiState.selectedId = params.convId;
      uiState.editingAi = false;
    }
    if (params.draft) {
      uiState.draftText = params.draft;
    }

    const st = CRM.store.getState();
    const { esc, formatPhone, formatTime, getLead, getUser, getTeam, getChannel, getStage } = CRM.utils;
    const { tempBadge, probBadge, stageBadge, consentBadge, channelBadge, avatar, emptyState,
      openLeadDrawer, openAppointmentModal, openModal, closeModal, userOptions, leadOptions, toast } = CRM.ui;

    const q = uiState.search.trim().toLowerCase();
    const filtered = st.conversations
      .filter(c => {
        const lead = getLead(c.leadId);
        if (uiState.channel && c.channel !== uiState.channel) return false;
        if (uiState.status && c.status !== uiState.status) return false;
        if (uiState.teamId && c.teamId !== uiState.teamId) return false;
        if (uiState.ownerId === '__none__' && c.ownerId) return false;
        if (uiState.ownerId && uiState.ownerId !== '__none__' && c.ownerId !== uiState.ownerId) return false;
        if (uiState.temperatura && (!lead || lead.temperatura !== uiState.temperatura)) return false;
        if (q) {
          const hit = (lead && (lead.name.toLowerCase().includes(q) || lead.code.toLowerCase().includes(q))) ||
            c.messages.some(m => m.text.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    let selected = filtered.find(c => c.id === uiState.selectedId) || st.conversations.find(c => c.id === uiState.selectedId) || filtered[0] || null;
    if (selected) uiState.selectedId = selected.id;
    const selLead = selected ? getLead(selected.leadId) : null;
    const selOwner = selected && selected.ownerId ? getUser(selected.ownerId) : null;
    const selTeam = selected ? getTeam(selected.teamId) : null;
    const ai = selected ? selected.aiSuggestion : null;

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Atención centralizada · Simulación local</div>
          <h1>Bandeja omnicanal</h1>
          <div class="sub">WhatsApp Business es el canal prioritario. Todo envío se guarda únicamente en este historial local con etiqueta <b>Simulación</b>.</div>
        </div>
        <div class="actions">
          <button class="btn primary" id="inb-new-conv">＋ Nueva conversación (demo)</button>
        </div>
      </div>

      <div class="card inbox-layout">
        <!-- Lista izquierda -->
        <div class="inbox-left">
          <div class="inbox-head">
            <div class="inbox-head-row">
              <b style="font-size:13px;color:var(--navy)">Conversaciones</b>
              <span class="pill blue">${filtered.length}</span>
            </div>
            <input id="inb-search" class="input" placeholder="⌕ Buscar contacto o texto..." value="${esc(uiState.search)}">
            <div class="inbox-filter-row">
              <select id="inb-ch" class="select" aria-label="Canal">
                <option value="">Canal: Todos</option>
                <option value="whatsapp" ${uiState.channel === 'whatsapp' ? 'selected' : ''}>WhatsApp</option>
                <option value="instagram" ${uiState.channel === 'instagram' ? 'selected' : ''}>Instagram</option>
                <option value="facebook" ${uiState.channel === 'facebook' ? 'selected' : ''}>Messenger</option>
                <option value="web" ${uiState.channel === 'web' ? 'selected' : ''}>Web</option>
              </select>
              <select id="inb-st" class="select" aria-label="Estado">
                <option value="">Estado: Todos</option>
                <option value="abierta" ${uiState.status === 'abierta' ? 'selected' : ''}>Abierta</option>
                <option value="cerrada" ${uiState.status === 'cerrada' ? 'selected' : ''}>Cerrada</option>
              </select>
            </div>
            <div class="inbox-filter-row">
              <select id="inb-tm" class="select" aria-label="Temperatura">
                <option value="">Temp.: Todas</option>
                ${st.temperatures.map(t => `<option value="${t.id}" ${uiState.temperatura === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
              </select>
              <select id="inb-team" class="select" aria-label="Equipo">
                <option value="">Equipo: Todos</option>
                ${st.teams.map(t => `<option value="${t.id}" ${uiState.teamId === t.id ? 'selected' : ''}>${esc(t.name.replace('Equipo ', ''))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="convo-list">
            ${filtered.length ? filtered.map(c => {
              const l = getLead(c.leadId);
              const last = c.messages[c.messages.length - 1];
              const ch = getChannel(c.channel);
              const ow = c.ownerId ? getUser(c.ownerId) : null;
              return `<button type="button" class="convo ${selected && c.id === selected.id ? 'selected' : ''}" data-sel-conv="${c.id}">
                ${avatar(l ? l.name : 'PR', c.channel === 'whatsapp' ? 'green' : c.channel === 'instagram' ? 'teal' : '')}
                <div class="details">
                  <div class="convo-top">
                    <b>${esc(l ? l.name : 'Prospecto')}</b>
                    <time>${esc(formatTime(c.updatedAt))}</time>
                  </div>
                  <p>${last ? (last.dir === 'note' ? '🔒 ' : '') + esc(last.text) : 'Sin mensajes aún'}</p>
                  <div class="convo-meta">
                    <span class="pill muted" style="font-size:9.5px;padding:2px 6px">${ch.icon} ${esc(ch.short)}</span>
                    ${l ? `<span class="pill ${CRM.utils.getTemp(l.temperatura).pill}" style="font-size:9.5px;padding:2px 6px">${esc(CRM.utils.getTemp(l.temperatura).label)}</span>` : ''}
                    ${c.status === 'cerrada' ? '<span class="pill red" style="font-size:9.5px;padding:2px 6px">Cerrada</span>' : ''}
                    ${c.unread > 0 ? `<span class="nav-count" style="margin-left:auto">${c.unread}</span>` : ''}
                  </div>
                  <div style="font-size:10px;color:var(--muted);margin-top:3px">${ow ? esc(ow.name) : 'Sin asignar'}</div>
                </div>
              </button>`;
            }).join('') : emptyState('▤', 'Sin conversaciones', 'Prueba cambiando los filtros.')}
          </div>
        </div>

        <!-- Chat central -->
        <div class="chat">
          ${selected && selLead ? `
            <div class="chat-head">
              <div class="person">
                ${avatar(selLead.name, 'teal')}
                <div>
                  <b>${esc(selLead.name)} ${selected.status === 'cerrada' ? '<span class="pill red">Cerrada</span>' : '<span class="pill green">Abierta</span>'}</b>
                  <small>${esc(getChannel(selected.channel).label)} · Responsable: ${selOwner ? esc(selOwner.name) : 'Sin asignar'} · ${esc(selTeam ? selTeam.name : '')}</small>
                </div>
              </div>
              <div class="actions">
                <button class="btn xs" id="inb-transfer">⇄ Asignar / transferir</button>
                <button class="btn xs ${selected.status === 'abierta' ? 'danger' : 'primary'}" id="inb-toggle-status">
                  ${selected.status === 'abierta' ? 'Cerrar' : 'Reabrir'}
                </button>
              </div>
            </div>

            <div class="chat-body" id="inb-messages">
              <div class="day-sep">Historial local de demostración · ${esc(getChannel(selected.channel).short)}</div>
              ${selected.messages.length ? selected.messages.map(m => {
                if (m.dir === 'note') {
                  return `<div class="bubble note">
                    <b>🔒 Nota interna</b> ${m.author ? `· ${esc(m.author)}` : ''}<br>${esc(m.text)}
                    <div class="bubble-meta">${esc(formatTime(m.at))} · Visible solo para el equipo</div>
                  </div>`;
                }
                return `<div class="bubble ${m.dir === 'out' ? 'mine' : ''}">
                  ${esc(m.text)}
                  <div class="bubble-meta">
                    ${m.simulated ? '<span class="sim-tag">Simulación</span>' : ''}
                    ${esc(formatTime(m.at))}
                  </div>
                </div>`;
              }).join('') : '<div class="empty-state"><p>No hay mensajes en esta conversación todavía. Escribe un mensaje simulado abajo.</p></div>'}
            </div>

            ${ai && ai.status === 'pendiente' ? `
              <div class="chat-ai-box">
                <div class="ai-note">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px">
                    <b>✧ Sugerencia asistencial de IA · Requiere tu aprobación</b>
                    <span class="pill blue">No se envía automáticamente</span>
                  </div>
                  <div class="sub" style="margin-bottom:6px">${esc(ai.reason)} · Sugiere: ${tempBadge(ai.recTemp)} ${probBadge(ai.recProb)}</div>
                  ${uiState.editingAi
                    ? `<textarea id="inb-ai-edit" class="textarea" style="min-height:60px;margin-bottom:7px">${esc(ai.text)}</textarea>`
                    : `<div style="background:#fff;border:1px solid #d5ebe7;border-radius:8px;padding:9px 11px;font-size:12px;margin-bottom:8px">${esc(ai.text)}</div>`}
                  <div class="actions">
                    <button class="btn xs primary" id="inb-ai-accept">${uiState.editingAi ? 'Guardar edición y pasar al editor' : 'Aceptar y llevar al editor'}</button>
                    <button class="btn xs" id="inb-ai-toggle-edit">${uiState.editingAi ? 'Cancelar edición' : 'Editar'}</button>
                    <button class="btn xs danger" id="inb-ai-discard">Descartar</button>
                  </div>
                </div>
              </div>
            ` : ''}

            <div class="chat-compose">
              <div class="compose-mode">
                <button class="btn xs ${uiState.composeMode === 'out' ? 'primary' : ''}" id="mode-out">Respuesta simulada</button>
                <button class="btn xs ${uiState.composeMode === 'note' ? 'orange' : ''}" id="mode-note">🔒 Nota interna</button>
                <span class="sub" style="margin-left:auto;font-size:10.5px">${uiState.composeMode === 'out' ? 'No envía mensajes reales' : 'No visible para el prospecto'}</span>
              </div>
              <div class="compose-row">
                <textarea id="inb-input" placeholder="${uiState.composeMode === 'out' ? 'Escribe una respuesta simulada (se guardará en el historial local)...' : 'Escribe una nota interna para el equipo...'}">${esc(uiState.draftText)}</textarea>
                <button class="btn ${uiState.composeMode === 'out' ? 'primary' : 'orange'}" id="inb-send">
                  ${uiState.composeMode === 'out' ? 'Enviar (demo) ↗' : 'Guardar nota'}
                </button>
              </div>
            </div>
          ` : emptyState('▤', 'Selecciona una conversación', 'Elige un chat de la lista para revisar su historial y responder de forma simulada.')}
        </div>

        <!-- Panel perfil derecho -->
        <aside class="profile-pane">
          ${selected && selLead ? `
            <div class="profile-center">
              ${avatar(selLead.name, 'lg')}
              <b style="margin-top:8px">${esc(selLead.name)}</b>
              <small>${esc(selLead.code)} · ${esc(selLead.city)}</small>
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">
              ${tempBadge(selLead.temperatura)} ${probBadge(selLead.probabilidad)}
            </div>
            <div class="profile-section">
              <h4>Contacto y permiso</h4>
              <div class="detail-line"><span>Teléfono</span><b>${esc(formatPhone(selLead.phone))}</b></div>
              <div class="detail-line"><span>Correo</span><b style="font-size:11px;word-break:break-all">${esc(selLead.email || '—')}</b></div>
              <div class="detail-line"><span>Permiso</span><b>${consentBadge(selLead.consentimiento)}</b></div>
            </div>
            <div class="profile-section">
              <h4>Datos comerciales</h4>
              <div class="detail-line"><span>Producto</span><b>${esc(selLead.product)}</b></div>
              <div class="detail-line"><span>Etapa</span><b>${stageBadge(selLead.etapa)}</b></div>
              <div class="detail-line"><span>Campaña</span><b style="font-size:11px">${esc(selLead.campaign)}</b></div>
              <div class="detail-line"><span>Ejecutivo</span><b>${selOwner ? esc(selOwner.name) : 'Sin asignar'}</b></div>
            </div>
            <div class="profile-section">
              <h4>Acciones rápidas</h4>
              <div style="display:flex;flex-direction:column;gap:7px">
                <button class="btn sm primary" id="inb-open-360" style="width:100%">↗ Abrir ficha 360°</button>
                <button class="btn sm" id="inb-new-appt" style="width:100%">▦ Agendar cita</button>
                <button class="btn sm" id="inb-open-ai" style="width:100%">✧ Ver análisis en Asistente IA</button>
              </div>
            </div>
          ` : '<div class="sub">Selecciona una conversación para ver la ficha resumida del prospecto.</div>'}
        </aside>
      </div>
    `;

    const rerender = () => renderInbox(container);
    const msgBox = container.querySelector('#inb-messages');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    // Filters
    const sEl = container.querySelector('#inb-search');
    let tmr = null;
    sEl.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { uiState.search = sEl.value; rerender(); }, 180); });
    [['#inb-ch', 'channel'], ['#inb-st', 'status'], ['#inb-tm', 'temperatura'], ['#inb-team', 'teamId']].forEach(([sel, key]) => {
      container.querySelector(sel).addEventListener('change', e => { uiState[key] = e.target.value; rerender(); });
    });

    container.querySelectorAll('[data-sel-conv]').forEach(btn => btn.addEventListener('click', () => {
      uiState.selectedId = btn.dataset.selConv;
      uiState.editingAi = false;
      uiState.draftText = '';
      const c = st.conversations.find(x => x.id === uiState.selectedId);
      if (c && c.unread > 0) CRM.store.updateConversation(c.id, { unread: 0 });
      rerender();
    }));

    container.querySelector('#inb-new-conv').addEventListener('click', () => {
      openModal({
        title: 'Nueva conversación simulada',
        subtitle: 'Crea o reabre un hilo local para demostración.',
        size: 'sm',
        bodyHtml: `
          <div class="form-grid">
            <div class="field full"><label for="nc-lead">Prospecto</label><select id="nc-lead" class="select">${leadOptions('')}</select></div>
            <div class="field full">
              <label for="nc-ch">Canal</label>
              <select id="nc-ch" class="select">
                <option value="whatsapp">WhatsApp Business (prioritario)</option>
                <option value="instagram">Instagram Direct</option>
                <option value="facebook">Facebook Messenger</option>
                <option value="web">Web</option>
              </select>
            </div>
            <div class="field full"><label for="nc-msg">Mensaje inicial (simulación)</label><textarea id="nc-msg" class="textarea" placeholder="Hola, te escribimos para dar seguimiento a tu consulta..."></textarea></div>
          </div>
        `,
        footerHtml: `<button class="btn" data-modal-close>Cancelar</button><button class="btn primary" id="nc-create">Crear hilo simulado</button>`,
        onMount(wrap) {
          wrap.querySelector('#nc-create').addEventListener('click', () => {
            const cv = CRM.store.createConversation(wrap.querySelector('#nc-lead').value, wrap.querySelector('#nc-ch').value, wrap.querySelector('#nc-msg').value);
            closeModal();
            uiState.selectedId = cv.id;
            toast('Conversación lista', 'Registrada únicamente en el entorno local.', 'success');
            rerender();
          });
        }
      });
    });

    if (!selected || !selLead) return;

    container.querySelector('#mode-out').addEventListener('click', () => { uiState.composeMode = 'out'; rerender(); });
    container.querySelector('#mode-note').addEventListener('click', () => { uiState.composeMode = 'note'; rerender(); });
    const inputEl = container.querySelector('#inb-input');
    inputEl.addEventListener('input', () => { uiState.draftText = inputEl.value; });
    container.querySelector('#inb-send').addEventListener('click', () => {
      const txt = inputEl.value.trim();
      if (!txt) { toast('Mensaje vacío', 'Escribe un texto antes de enviar.', 'warning'); return; }
      CRM.store.sendMessage(selected.id, txt, uiState.composeMode);
      uiState.draftText = '';
      toast(uiState.composeMode === 'out' ? 'Mensaje simulado agregado' : 'Nota interna guardada', uiState.composeMode === 'out' ? 'No se realizó ningún envío real.' : '', 'success');
      rerender();
    });

    container.querySelector('#inb-toggle-status').addEventListener('click', () => {
      const next = selected.status === 'abierta' ? 'cerrada' : 'abierta';
      CRM.store.updateConversation(selected.id, { status: next }, `Conversación marcada como ${next}.`);
      toast(next === 'cerrada' ? 'Conversación cerrada' : 'Conversación reabierta', selLead.name, 'info');
      rerender();
    });

    container.querySelector('#inb-transfer').addEventListener('click', () => {
      openModal({
        title: 'Asignar / transferir conversación',
        subtitle: selLead.name,
        size: 'sm',
        bodyHtml: `<div class="field"><label for="tr-owner">Nuevo responsable</label><select id="tr-owner" class="select">${userOptions(selected.ownerId, true)}</select></div>`,
        footerHtml: `<button class="btn" data-modal-close>Cancelar</button><button class="btn primary" id="tr-ok">Transferir</button>`,
        onMount(wrap) {
          wrap.querySelector('#tr-ok').addEventListener('click', () => {
            const ownerId = wrap.querySelector('#tr-owner').value;
            const ow = ownerId ? getUser(ownerId) : null;
            CRM.store.updateConversation(selected.id, { ownerId, teamId: ow ? ow.teamId : selected.teamId }, `Conversación transferida a ${ow ? ow.name : 'Sin asignar'}.`);
            closeModal();
            toast('Transferencia registrada', `${selLead.name} → ${ow ? ow.name : 'Sin asignar'}`, 'success');
            rerender();
          });
        }
      });
    });

    // AI controls
    const aiToggle = container.querySelector('#inb-ai-toggle-edit');
    if (aiToggle) aiToggle.addEventListener('click', () => { uiState.editingAi = !uiState.editingAi; rerender(); });
    const aiAccept = container.querySelector('#inb-ai-accept');
    if (aiAccept) aiAccept.addEventListener('click', () => {
      const editBox = container.querySelector('#inb-ai-edit');
      const finalText = editBox ? editBox.value.trim() : ai.text;
      CRM.store.setAiSuggestionStatus(selected.id, editBox ? 'editada' : 'aceptada', finalText);
      uiState.draftText = finalText;
      uiState.composeMode = 'out';
      uiState.editingAi = false;
      toast('Sugerencia cargada al editor', 'Revisa el texto y presiona Enviar (demo).', 'success');
      rerender();
    });
    const aiDiscard = container.querySelector('#inb-ai-discard');
    if (aiDiscard) aiDiscard.addEventListener('click', () => {
      CRM.store.setAiSuggestionStatus(selected.id, 'descartada');
      uiState.editingAi = false;
      toast('Sugerencia descartada', 'No se aplicaron cambios automáticos.', 'info');
      rerender();
    });

    container.querySelector('#inb-open-360').addEventListener('click', () => openLeadDrawer(selLead.id));
    container.querySelector('#inb-new-appt').addEventListener('click', () => openAppointmentModal({ leadId: selLead.id }));
    container.querySelector('#inb-open-ai').addEventListener('click', () => CRM.navigate('assistant', { leadId: selLead.id }));
  };
})(window.ConectaCRM);
