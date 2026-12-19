/* Conecta CRM — Componentes reutilizables, modales y Ficha 360° */
window.ConectaCRM = window.ConectaCRM || {};

(function (CRM) {
  'use strict';

  const { esc, initials, formatPhone, formatShortDate, getUser, getTeam, getLead,
    getStage, getTemp, getProb, getChannel, getConsent, findDuplicateLeads,
    hasAppointmentConflict, hasDuplicateTask, isValidPhone, isValidEmail, generateAiBrief } = CRM.utils;
  const store = CRM.store;

  /* ---------- Badges ---------- */
  function tempBadge(id) {
    const t = getTemp(id);
    return `<span class="pill ${t.pill}" title="Temperatura comercial"><span class="dot-s"></span>${esc(t.label)}</span>`;
  }

  function probBadge(id) {
    const p = getProb(id);
    return `<span class="pill ${p.pill}" title="Probabilidad comercial (campo separado de temperatura)">${esc(p.label)}</span>`;
  }

  function stageBadge(id) {
    const s = getStage(id);
    return `<span class="pill ${s.color}">${esc(s.label)}</span>`;
  }

  function consentBadge(id) {
    const c = getConsent(id);
    return `<span class="pill ${c.pill}">${esc(c.label)}</span>`;
  }

  function channelBadge(id) {
    const ch = getChannel(id);
    return `<span class="pill muted">${ch.icon} ${esc(ch.short)}</span>`;
  }

  function apptStatusBadge(status) {
    const map = {
      programada: ['blue', 'Programada'],
      confirmada: ['green', 'Confirmada'],
      realizada: ['teal', 'Realizada'],
      no_asistio: ['red', 'No asistió'],
      cancelada: ['red', 'Cancelada'],
      reprogramada: ['orange', 'Reprogramada']
    };
    const [cls, label] = map[status] || ['muted', status];
    return `<span class="pill ${cls}">${esc(label)}</span>`;
  }

  function taskStatusBadge(status) {
    const map = {
      pendiente: ['orange', 'Pendiente'],
      en_progreso: ['blue', 'En progreso'],
      completada: ['green', 'Completada'],
      vencida: ['red', 'Vencida']
    };
    const [cls, label] = map[status] || ['muted', status];
    return `<span class="pill ${cls}">${esc(label)}</span>`;
  }

  function avatar(name, extraClass = '') {
    return `<div class="mini-avatar ${extraClass}" aria-hidden="true">${esc(initials(name))}</div>`;
  }

  function emptyState(icon, title, message, ctaHtml = '') {
    return `<div class="empty-state">
      <div class="empty-ico" aria-hidden="true">${icon}</div>
      <b>${esc(title)}</b>
      <p>${esc(message)}</p>
      ${ctaHtml}
    </div>`;
  }

  function pagination(current, totalPages, onPageAttr) {
    if (totalPages <= 1) return '';
    let btns = `<button ${current <= 1 ? 'disabled' : ''} data-${onPageAttr}="${current - 1}" aria-label="Anterior">‹</button>`;
    for (let i = 1; i <= totalPages; i++) {
      btns += `<button class="${i === current ? 'active' : ''}" data-${onPageAttr}="${i}">${i}</button>`;
    }
    btns += `<button ${current >= totalPages ? 'disabled' : ''} data-${onPageAttr}="${current + 1}" aria-label="Siguiente">›</button>`;
    return `<div class="pagination">${btns}</div>`;
  }

  /* ---------- Toast ---------- */
  function toast(title, message = '', type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div><b>${esc(title)}</b>${message ? `<small>${esc(message)}</small>` : ''}</div><button class="toast-close" aria-label="Cerrar aviso">×</button>`;
    container.appendChild(el);
    const remove = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    el.querySelector('.toast-close').addEventListener('click', remove);
    setTimeout(remove, 4200);
  }

  /* ---------- Modal ---------- */
  let modalEscHandler = null;

  function closeModal() {
    const existing = document.getElementById('crm-modal-backdrop');
    if (existing) existing.remove();
    if (modalEscHandler) {
      document.removeEventListener('keydown', modalEscHandler);
      modalEscHandler = null;
    }
  }

  function openModal({ title, subtitle = '', bodyHtml, footerHtml = '', size = '', onMount }) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.id = 'crm-modal-backdrop';
    wrap.className = 'modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = `
      <div class="modal ${size}">
        <div class="modal-head">
          <div><h2>${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>
          <button class="modal-close" type="button" data-modal-close aria-label="Cerrar ventana">×</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-foot">${footerHtml}</div>` : ''}
      </div>
    `;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-modal-close]')) closeModal();
    });
    modalEscHandler = e => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', modalEscHandler);
    if (typeof onMount === 'function') onMount(wrap);
    const firstInput = wrap.querySelector('input, select, textarea, button:not([data-modal-close])');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
    return wrap;
  }

  function confirmDialog({ title, message, confirmText = 'Confirmar', danger = false, onConfirm }) {
    openModal({
      title,
      size: 'sm',
      bodyHtml: `<p style="margin:0;line-height:1.6">${esc(message)}</p>`,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" type="button" id="confirm-ok-btn">${esc(confirmText)}</button>
      `,
      onMount(wrap) {
        wrap.querySelector('#confirm-ok-btn').addEventListener('click', () => {
          closeModal();
          if (onConfirm) onConfirm();
        });
      }
    });
  }

  /* ---------- Options helpers ---------- */
  function userOptions(selectedId, includeUnassigned = true) {
    const users = store.getState().users.filter(u => u.active && (u.role === 'ejecutivo' || u.role === 'supervisor'));
    let html = includeUnassigned ? `<option value="" ${!selectedId ? 'selected' : ''}>Sin asignar</option>` : '';
    users.forEach(u => {
      const team = getTeam(u.teamId);
      html += `<option value="${u.id}" ${u.id === selectedId ? 'selected' : ''}>${esc(u.name)} (${esc(team ? team.name.replace('Equipo ', '') : u.role)})</option>`;
    });
    return html;
  }

  function leadOptions(selectedId) {
    return store.getState().leads.map(l =>
      `<option value="${l.id}" ${l.id === selectedId ? 'selected' : ''}>${esc(l.name)} · ${esc(l.code)}</option>`
    ).join('');
  }

  /* ---------- Stage Change Modal (enforces reason on perdido / data on ganado) ---------- */
  function openStageChangeModal(leadId, targetStageId, onDone) {
    const lead = getLead(leadId);
    if (!lead) return;
    if (targetStageId === 'perdido') {
      openModal({
        title: 'Marcar prospecto como Perdido',
        subtitle: lead.name,
        size: 'sm',
        bodyHtml: `
          <div class="field" id="loss-field">
            <label for="loss-reason">Motivo de pérdida <span class="req">*</span></label>
            <select id="loss-reason" class="select">
              <option value="">Selecciona un motivo...</option>
              <option value="Postergó decisión">Postergó decisión</option>
              <option value="No encaja con producto">No encaja con producto</option>
              <option value="Sin respuesta tras intentos">Sin respuesta tras intentos</option>
              <option value="Eligió otra alternativa">Eligió otra alternativa</option>
              <option value="Presupuesto no disponible por ahora">Presupuesto no disponible por ahora</option>
              <option value="Otro">Otro</option>
            </select>
            <span class="error-msg" id="loss-err" style="display:none">Debes indicar el motivo para cerrar como perdido.</span>
          </div>
          <div class="field" style="margin-top:12px">
            <label for="loss-note">Observación adicional</label>
            <textarea id="loss-note" class="textarea" placeholder="Detalle opcional para el historial..."></textarea>
          </div>
        `,
        footerHtml: `
          <button class="btn" type="button" data-modal-close>Cancelar</button>
          <button class="btn danger" type="button" id="save-loss-btn">Confirmar pérdida</button>
        `,
        onMount(wrap) {
          wrap.querySelector('#save-loss-btn').addEventListener('click', () => {
            const reason = wrap.querySelector('#loss-reason').value;
            const note = wrap.querySelector('#loss-note').value.trim();
            if (!reason) {
              wrap.querySelector('#loss-field').classList.add('has-error');
              wrap.querySelector('#loss-err').style.display = 'block';
              return;
            }
            store.updateLead(leadId, { etapa: 'perdido', lossReason: reason }, `Marcado como Perdido. Motivo: ${reason}.${note ? ' ' + note : ''}`);
            closeModal();
            toast('Etapa actualizada', `${lead.name} pasó a Perdido (${reason}).`, 'warning');
            if (onDone) onDone();
          });
        }
      });
      return;
    }

    if (targetStageId === 'ganado') {
      openModal({
        title: 'Registrar cierre como Ganado',
        subtitle: `${lead.name} · Simulación de prototipo`,
        size: 'sm',
        bodyHtml: `
          <div class="callout teal" style="margin-bottom:12px">Este cierre es demostrativo. No registra montos reales ni condiciones contractuales.</div>
          <div class="form-grid">
            <div class="field full" id="close-date-field">
              <label for="close-date">Fecha de cierre <span class="req">*</span></label>
              <input id="close-date" type="date" class="input" value="2026-12-18">
              <span class="error-msg" id="close-date-err" style="display:none">Ingresa la fecha de cierre.</span>
            </div>
            <div class="field full">
              <label for="close-note">Datos básicos del cierre</label>
              <textarea id="close-note" class="textarea" placeholder="Ej. Producto seleccionado, observaciones de bienvenida..."></textarea>
            </div>
          </div>
        `,
        footerHtml: `
          <button class="btn" type="button" data-modal-close>Cancelar</button>
          <button class="btn primary" type="button" id="save-win-btn">Confirmar cierre</button>
        `,
        onMount(wrap) {
          wrap.querySelector('#save-win-btn').addEventListener('click', () => {
            const closeDate = wrap.querySelector('#close-date').value;
            const closeNote = wrap.querySelector('#close-note').value.trim();
            if (!closeDate) {
              wrap.querySelector('#close-date-field').classList.add('has-error');
              wrap.querySelector('#close-date-err').style.display = 'block';
              return;
            }
            store.updateLead(leadId, { etapa: 'ganado', closeDate, closeNote }, `Marcado como Ganado (${closeDate}). ${closeNote}`.trim());
            closeModal();
            toast('¡Oportunidad ganada (demo)!', `${lead.name} pasó a Ganado.`, 'success');
            if (onDone) onDone();
          });
        }
      });
      return;
    }

    store.updateLead(leadId, { etapa: targetStageId });
    toast('Etapa actualizada', `${lead.name} ahora está en "${getStage(targetStageId).label}".`, 'success');
    if (onDone) onDone();
  }

  /* ---------- Lead Create/Edit Modal ---------- */
  function openLeadFormModal(leadId = null, onSaved) {
    const existing = leadId ? getLead(leadId) : null;
    const st = store.getState();
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? `Editar prospecto · ${existing.code}` : 'Nuevo prospecto (demo)',
      subtitle: isEdit ? 'Actualiza los datos comerciales y de contacto.' : 'Se validarán posibles duplicados por teléfono y correo.',
      size: 'lg',
      bodyHtml: `
        <div id="dup-warning" class="callout orange" style="display:none;margin-bottom:13px"></div>
        <form id="lead-form" novalidate>
          <div class="form-grid">
            <div class="field" data-f="name">
              <label for="lf-name">Nombre y apellidos <span class="req">*</span></label>
              <input id="lf-name" class="input" value="${esc(existing ? existing.name : '')}" placeholder="Ej. Luciana Ríos Demo">
              <span class="error-msg"></span>
            </div>
            <div class="field" data-f="phone">
              <label for="lf-phone">Teléfono <span class="req">*</span></label>
              <input id="lf-phone" class="input" value="${esc(existing ? existing.phone : '')}" placeholder="Ej. 900 123 456">
              <span class="hint">Se normalizará automáticamente con código ${esc(st.settings.countryCode)}.</span>
              <span class="error-msg"></span>
            </div>
            <div class="field" data-f="email">
              <label for="lf-email">Correo electrónico</label>
              <input id="lf-email" type="email" class="input" value="${esc(existing ? existing.email : '')}" placeholder="ejemplo@correo.pe">
              <span class="error-msg"></span>
            </div>
            <div class="field">
              <label for="lf-city">Ciudad</label>
              <input id="lf-city" class="input" value="${esc(existing ? existing.city : 'Lima')}" placeholder="Ciudad">
            </div>
            <div class="field">
              <label for="lf-product">Producto de interés</label>
              <select id="lf-product" class="select">
                ${st.settings.products.map(p => `<option value="${esc(p)}" ${existing && existing.product === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="lf-channel">Canal de origen</label>
              <select id="lf-channel" class="select">
                ${st.channels.map(c => `<option value="${c.id}" ${(existing ? existing.channel : 'whatsapp') === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="lf-temp">Temperatura (campo independiente)</label>
              <select id="lf-temp" class="select">
                ${st.temperatures.map(t => `<option value="${t.id}" ${(existing ? existing.temperatura : 'tibio') === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="lf-prob">Probabilidad (campo independiente)</label>
              <select id="lf-prob" class="select">
                ${st.probabilities.map(p => `<option value="${p.id}" ${(existing ? existing.probabilidad : 'posible') === p.id ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="lf-owner">Ejecutivo responsable</label>
              <select id="lf-owner" class="select">${userOptions(existing ? existing.ownerId : '')}</select>
            </div>
            <div class="field">
              <label for="lf-consent">Estado de permiso comercial</label>
              <select id="lf-consent" class="select">
                ${st.consents.map(c => `<option value="${c.id}" ${(existing ? existing.consentimiento : 'pendiente') === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field full">
              <label for="lf-notes">Observaciones</label>
              <textarea id="lf-notes" class="textarea" placeholder="Detalles de la consulta (no registrar datos reales sensibles).">${esc(existing ? existing.notes : '')}</textarea>
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn primary" type="button" id="lf-save">${isEdit ? 'Guardar cambios' : 'Crear prospecto'}</button>
      `,
      onMount(wrap) {
        const phoneEl = wrap.querySelector('#lf-phone');
        const emailEl = wrap.querySelector('#lf-email');
        const dupBox = wrap.querySelector('#dup-warning');

        function checkDups() {
          const matches = findDuplicateLeads({ phone: phoneEl.value, email: emailEl.value, excludeId: leadId });
          if (matches.length) {
            dupBox.style.display = 'block';
            dupBox.innerHTML = `<b>⚠ Posible duplicado detectado</b><br>${matches.map(m =>
              `Coincide con <b>${esc(m.lead.name)}</b> (${esc(m.lead.code)}) — ${esc(m.reasons.join(', '))}. No se fusionará automáticamente.`
            ).join('<br>')}`;
          } else {
            dupBox.style.display = 'none';
          }
        }
        phoneEl.addEventListener('input', checkDups);
        emailEl.addEventListener('input', checkDups);
        checkDups();

        wrap.querySelector('#lf-save').addEventListener('click', () => {
          const name = wrap.querySelector('#lf-name').value.trim();
          const phone = wrap.querySelector('#lf-phone').value.trim();
          const email = wrap.querySelector('#lf-email').value.trim();

          wrap.querySelectorAll('.field').forEach(f => {
            f.classList.remove('has-error');
            const em = f.querySelector('.error-msg');
            if (em) em.textContent = '';
          });

          let valid = true;
          if (name.length < 2) {
            const f = wrap.querySelector('[data-f="name"]');
            f.classList.add('has-error');
            f.querySelector('.error-msg').textContent = 'Ingresa nombre y apellidos.';
            valid = false;
          }
          if (!isValidPhone(phone)) {
            const f = wrap.querySelector('[data-f="phone"]');
            f.classList.add('has-error');
            f.querySelector('.error-msg').textContent = 'Ingresa un teléfono válido (al menos 9 dígitos).';
            valid = false;
          }
          if (!isValidEmail(email)) {
            const f = wrap.querySelector('[data-f="email"]');
            f.classList.add('has-error');
            f.querySelector('.error-msg').textContent = 'El formato del correo no es válido.';
            valid = false;
          }
          if (!valid) return;

          const ownerId = wrap.querySelector('#lf-owner').value;
          const owner = ownerId ? getUser(ownerId) : null;
          const payload = {
            name, phone, email,
            city: wrap.querySelector('#lf-city').value.trim() || 'Lima',
            product: wrap.querySelector('#lf-product').value,
            channel: wrap.querySelector('#lf-channel').value,
            temperatura: wrap.querySelector('#lf-temp').value,
            probabilidad: wrap.querySelector('#lf-prob').value,
            ownerId,
            teamId: owner ? owner.teamId : (existing ? existing.teamId : 'norte'),
            consentimiento: wrap.querySelector('#lf-consent').value,
            notes: wrap.querySelector('#lf-notes').value.trim()
          };

          const saved = isEdit ? store.updateLead(existing.id, payload) : store.createLead(payload);
          closeModal();
          toast(isEdit ? 'Cambios guardados' : 'Prospecto creado (demo)', `${saved.name} (${saved.code})`, 'success');
          if (onSaved) onSaved(saved);
        });
      }
    });
  }

  /* ---------- Appointment Modal ---------- */
  function openAppointmentModal({ apptId = null, leadId = '', date = '2026-12-18', time = '10:00', onSaved } = {}) {
    const existing = apptId ? store.getState().appointments.find(a => a.id === apptId) : null;
    const targetLead = getLead(existing ? existing.leadId : leadId);
    const defaultOwner = existing ? existing.ownerId : (targetLead && targetLead.ownerId ? targetLead.ownerId : 'usr-02');
    openModal({
      title: existing ? 'Editar / reprogramar cita' : 'Agendar cita comercial',
      subtitle: 'Agenda interna del CRM (Google Calendar y Outlook aún no están conectados).',
      bodyHtml: `
        <div id="ap-conflict" class="callout orange" style="display:none;margin-bottom:12px"></div>
        <div class="form-grid">
          <div class="field full">
            <label for="ap-lead">Prospecto <span class="req">*</span></label>
            <select id="ap-lead" class="select">${leadOptions(existing ? existing.leadId : leadId)}</select>
          </div>
          <div class="field">
            <label for="ap-owner">Ejecutivo responsable <span class="req">*</span></label>
            <select id="ap-owner" class="select">${userOptions(defaultOwner, false)}</select>
          </div>
          <div class="field">
            <label for="ap-mode">Modalidad</label>
            <select id="ap-mode" class="select">
              ${['Virtual', 'Presencial', 'Llamada'].map(m => `<option value="${m}" ${(existing ? existing.mode : 'Virtual') === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="ap-date">Fecha <span class="req">*</span></label>
            <input id="ap-date" type="date" class="input" value="${esc(existing ? existing.date : date)}">
          </div>
          <div class="field">
            <label for="ap-time">Hora (America/Lima) <span class="req">*</span></label>
            <input id="ap-time" type="time" class="input" value="${esc(existing ? existing.time : time)}">
          </div>
          <div class="field">
            <label for="ap-duration">Duración (minutos)</label>
            <select id="ap-duration" class="select">
              ${[15, 30, 45, 60].map(d => `<option value="${d}" ${(existing ? existing.duration : 30) === d ? 'selected' : ''}>${d} min</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="ap-status">Estado</label>
            <select id="ap-status" class="select">
              ${['programada', 'confirmada', 'reprogramada', 'cancelada'].map(s => `<option value="${s}" ${(existing ? existing.status : 'programada') === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
            </select>
          </div>
          <div class="field full">
            <label for="ap-notes">Notas / objetivo de la cita</label>
            <textarea id="ap-notes" class="textarea" placeholder="Ej. Revisar alternativas generales de vivienda o vehículo.">${esc(existing ? existing.notes : '')}</textarea>
          </div>
        </div>
      `,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn primary" type="button" id="ap-save">${existing ? 'Guardar cambios' : 'Agendar cita'}</button>
      `,
      onMount(wrap) {
        const conflictBox = wrap.querySelector('#ap-conflict');
        function checkConflict() {
          const hit = hasAppointmentConflict({
            ownerId: wrap.querySelector('#ap-owner').value,
            date: wrap.querySelector('#ap-date').value,
            time: wrap.querySelector('#ap-time').value,
            duration: wrap.querySelector('#ap-duration').value,
            excludeId: existing ? existing.id : null
          });
          if (hit) {
            const hl = getLead(hit.leadId);
            conflictBox.style.display = 'block';
            conflictBox.innerHTML = `<b>⚠ Conflicto de horario detectado (simulado)</b><br>El ejecutivo ya tiene una cita el ${esc(hit.date)} a las ${esc(hit.time)} con <b>${esc(hl ? hl.name : 'otro prospecto')}</b>.`;
          } else {
            conflictBox.style.display = 'none';
          }
        }
        ['#ap-owner', '#ap-date', '#ap-time', '#ap-duration'].forEach(sel => wrap.querySelector(sel).addEventListener('change', checkConflict));
        checkConflict();

        wrap.querySelector('#ap-save').addEventListener('click', () => {
          const payload = {
            id: existing ? existing.id : undefined,
            leadId: wrap.querySelector('#ap-lead').value,
            ownerId: wrap.querySelector('#ap-owner').value,
            mode: wrap.querySelector('#ap-mode').value,
            date: wrap.querySelector('#ap-date').value,
            time: wrap.querySelector('#ap-time').value,
            duration: Number(wrap.querySelector('#ap-duration').value),
            status: wrap.querySelector('#ap-status').value,
            notes: wrap.querySelector('#ap-notes').value.trim()
          };
          if (!payload.leadId || !payload.date || !payload.time) {
            toast('Faltan datos obligatorios', 'Selecciona prospecto, fecha y hora.', 'error');
            return;
          }
          const saved = store.saveAppointment(payload);
          closeModal();
          toast(existing ? 'Cita actualizada' : 'Cita agendada (local)', `${payload.date} · ${payload.time} (${payload.mode})`, 'success');
          if (onSaved) onSaved(saved);
        });
      }
    });
  }

  /* ---------- Appointment Result Modal ---------- */
  function openAppointmentResultModal(apId, onDone) {
    const ap = store.getState().appointments.find(a => a.id === apId);
    if (!ap) return;
    const lead = getLead(ap.leadId);
    openModal({
      title: 'Registrar resultado de cita',
      subtitle: `${lead ? lead.name : ''} · ${ap.date} ${ap.time}`,
      bodyHtml: `
        <div class="form-grid">
          <div class="field full">
            <label for="ar-status">Resultado</label>
            <select id="ar-status" class="select">
              <option value="realizada">Realizada</option>
              <option value="no_asistio">No asistió</option>
              <option value="reprogramada">Reprogramada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
          <div class="field full">
            <label for="ar-note">Resumen de la conversación / resultado</label>
            <textarea id="ar-note" class="textarea" placeholder="Ej. Se explicaron generalidades; solicitó evaluar con su familia.">${esc(ap.outcomeNote || '')}</textarea>
          </div>
          <div class="full" style="border-top:1px solid var(--line);padding-top:10px">
            <label class="checkbox-row"><input id="ar-create-task" type="checkbox" checked> Crear tarea de seguimiento posterior vinculada</label>
          </div>
          <div class="field full" id="ar-task-fields">
            <label for="ar-task-title">Título del seguimiento</label>
            <input id="ar-task-title" class="input" value="Seguimiento posterior a cita con ${esc(lead ? lead.name.split(' ')[0] : 'prospecto')}">
          </div>
          <div class="field" id="ar-task-date-wrap">
            <label for="ar-task-date">Fecha de seguimiento</label>
            <input id="ar-task-date" type="date" class="input" value="2026-12-21">
          </div>
          <div class="field" id="ar-task-time-wrap">
            <label for="ar-task-time">Hora</label>
            <input id="ar-task-time" type="time" class="input" value="10:00">
          </div>
        </div>
        <div class="callout teal" style="margin-top:12px" id="ar-ai-preview">
          <b>✧ Resumen asistencial de IA (sugerencia)</b><br>
          <span id="ar-ai-text">Escribe una nota para generar un borrador de resumen post-cita (no se guarda sin tu confirmación).</span>
        </div>
      `,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn primary" type="button" id="ar-save">Guardar resultado</button>
      `,
      onMount(wrap) {
        const chk = wrap.querySelector('#ar-create-task');
        const noteEl = wrap.querySelector('#ar-note');
        const aiText = wrap.querySelector('#ar-ai-text');
        const updateVis = () => {
          const show = chk.checked ? '' : 'none';
          wrap.querySelector('#ar-task-fields').style.display = show;
          wrap.querySelector('#ar-task-date-wrap').style.display = show;
          wrap.querySelector('#ar-task-time-wrap').style.display = show;
        };
        chk.addEventListener('change', updateVis);
        noteEl.addEventListener('input', () => {
          const status = wrap.querySelector('#ar-status').value;
          aiText.textContent = noteEl.value.trim()
            ? `Borrador IA: Cita ${status.replace('_', ' ')} con ${lead ? lead.name : 'el prospecto'}. Punto clave: "${noteEl.value.trim()}". Acción sugerida: confirmar próximo paso en la fecha seleccionada.`
            : 'Escribe una nota para generar un borrador de resumen post-cita (no se guarda sin tu confirmación).';
        });

        wrap.querySelector('#ar-save').addEventListener('click', () => {
          const status = wrap.querySelector('#ar-status').value;
          const note = noteEl.value.trim();
          const taskData = chk.checked ? {
            title: wrap.querySelector('#ar-task-title').value.trim() || 'Seguimiento posterior a cita',
            dueDate: wrap.querySelector('#ar-task-date').value,
            dueTime: wrap.querySelector('#ar-task-time').value
          } : null;
          store.registerAppointmentResult(ap.id, status, note, taskData);
          closeModal();
          toast('Resultado registrado', taskData ? 'Se creó además la tarea de seguimiento.' : 'Historial actualizado.', 'success');
          if (onDone) onDone();
        });
      }
    });
  }

  /* ---------- Task Modal ---------- */
  function openTaskModal({ taskId = null, leadId = '', onSaved } = {}) {
    const existing = taskId ? store.getState().tasks.find(t => t.id === taskId) : null;
    const targetLead = getLead(existing ? existing.leadId : leadId);
    openModal({
      title: existing ? 'Editar tarea / seguimiento' : 'Nueva tarea o seguimiento',
      subtitle: 'Se verificará que no exista otro seguimiento pendiente en el mismo horario.',
      size: 'sm',
      bodyHtml: `
        <div id="tk-dup" class="callout orange" style="display:none;margin-bottom:12px"></div>
        <div class="form-grid">
          <div class="field full" id="tk-title-field">
            <label for="tk-title">Título <span class="req">*</span></label>
            <input id="tk-title" class="input" value="${esc(existing ? existing.title : '')}" placeholder="Ej. Llamada de seguimiento">
            <span class="error-msg" id="tk-title-err" style="display:none">Ingresa un título.</span>
          </div>
          <div class="field full">
            <label for="tk-lead">Prospecto vinculado</label>
            <select id="tk-lead" class="select"><option value="">Sin prospecto específico</option>${leadOptions(existing ? existing.leadId : leadId)}</select>
          </div>
          <div class="field">
            <label for="tk-owner">Responsable</label>
            <select id="tk-owner" class="select">${userOptions(existing ? existing.ownerId : (targetLead && targetLead.ownerId ? targetLead.ownerId : 'usr-02'), false)}</select>
          </div>
          <div class="field">
            <label for="tk-priority">Prioridad</label>
            <select id="tk-priority" class="select">
              ${['alta', 'media', 'baja'].map(p => `<option value="${p}" ${(existing ? existing.priority : 'media') === p ? 'selected' : ''}>${p[0].toUpperCase() + p.slice(1)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="tk-date">Fecha límite</label>
            <input id="tk-date" type="date" class="input" value="${esc(existing ? existing.dueDate : '2026-12-19')}">
          </div>
          <div class="field">
            <label for="tk-time">Hora</label>
            <input id="tk-time" type="time" class="input" value="${esc(existing ? existing.dueTime : '10:00')}">
          </div>
          <div class="field full">
            <label for="tk-notes">Notas</label>
            <textarea id="tk-notes" class="textarea">${esc(existing ? existing.notes : '')}</textarea>
          </div>
        </div>
      `,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn primary" type="button" id="tk-save">${existing ? 'Guardar cambios' : 'Crear tarea'}</button>
      `,
      onMount(wrap) {
        const dupBox = wrap.querySelector('#tk-dup');
        function checkDup() {
          const hit = hasDuplicateTask({
            leadId: wrap.querySelector('#tk-lead').value,
            dueDate: wrap.querySelector('#tk-date').value,
            dueTime: wrap.querySelector('#tk-time').value,
            excludeId: existing ? existing.id : null
          });
          if (hit) {
            dupBox.style.display = 'block';
            dupBox.innerHTML = `<b>⚠ Posible seguimiento duplicado</b><br>Ya existe "${esc(hit.title)}" para este prospecto en la misma fecha y hora.`;
          } else {
            dupBox.style.display = 'none';
          }
        }
        ['#tk-lead', '#tk-date', '#tk-time'].forEach(s => wrap.querySelector(s).addEventListener('change', checkDup));
        checkDup();

        wrap.querySelector('#tk-save').addEventListener('click', () => {
          const title = wrap.querySelector('#tk-title').value.trim();
          if (!title) {
            wrap.querySelector('#tk-title-field').classList.add('has-error');
            wrap.querySelector('#tk-title-err').style.display = 'block';
            return;
          }
          const saved = store.saveTask({
            id: existing ? existing.id : undefined,
            title,
            leadId: wrap.querySelector('#tk-lead').value,
            ownerId: wrap.querySelector('#tk-owner').value,
            priority: wrap.querySelector('#tk-priority').value,
            dueDate: wrap.querySelector('#tk-date').value,
            dueTime: wrap.querySelector('#tk-time').value,
            notes: wrap.querySelector('#tk-notes').value.trim()
          });
          closeModal();
          toast(existing ? 'Tarea actualizada' : 'Tarea creada', saved.title, 'success');
          if (onSaved) onSaved(saved);
        });
      }
    });
  }

  /* ---------- Reassign Modal ---------- */
  function openReassignModal(leadId, onDone) {
    const lead = getLead(leadId);
    if (!lead) return;
    openModal({
      title: 'Asignar / reasignar ejecutivo',
      subtitle: `${lead.name} · ${lead.code}`,
      size: 'sm',
      bodyHtml: `
        <div class="field">
          <label for="ra-owner">Nuevo responsable</label>
          <select id="ra-owner" class="select">${userOptions(lead.ownerId, true)}</select>
        </div>
        <div class="field" style="margin-top:12px">
          <label for="ra-note">Motivo de reasignación</label>
          <input id="ra-note" class="input" placeholder="Ej. Balanceo de carga del equipo">
        </div>
      `,
      footerHtml: `
        <button class="btn" type="button" data-modal-close>Cancelar</button>
        <button class="btn primary" type="button" id="ra-save">Aplicar asignación</button>
      `,
      onMount(wrap) {
        wrap.querySelector('#ra-save').addEventListener('click', () => {
          const ownerId = wrap.querySelector('#ra-owner').value;
          const note = wrap.querySelector('#ra-note').value.trim();
          const owner = ownerId ? getUser(ownerId) : null;
          store.updateLead(lead.id, {
            ownerId,
            teamId: owner ? owner.teamId : lead.teamId
          }, note ? `Reasignado a ${owner ? owner.name : 'Sin asignar'}. Motivo: ${note}.` : undefined);
          closeModal();
          toast('Asignación actualizada', `${lead.name} → ${owner ? owner.name : 'Sin asignar'}.`, 'success');
          if (onDone) onDone();
        });
      }
    });
  }

  /* ---------- Ficha 360° Drawer ---------- */
  let activeDrawerLeadId = null;
  let activeDrawerTab = 'resumen';
  let drawerEscHandler = null;

  function closeLeadDrawer() {
    const el = document.getElementById('lead-drawer-backdrop');
    if (el) el.remove();
    activeDrawerLeadId = null;
    if (drawerEscHandler) {
      document.removeEventListener('keydown', drawerEscHandler);
      drawerEscHandler = null;
    }
  }

  function renderDrawerContent() {
    const backdrop = document.getElementById('lead-drawer-backdrop');
    if (!backdrop || !activeDrawerLeadId) return;
    const lead = getLead(activeDrawerLeadId);
    if (!lead) { closeLeadDrawer(); return; }
    const st = store.getState();
    const owner = getUser(lead.ownerId);
    const team = getTeam(lead.teamId);
    const convs = st.conversations.filter(c => c.leadId === lead.id);
    const appts = st.appointments.filter(a => a.leadId === lead.id);
    const tasks = st.tasks.filter(t => t.leadId === lead.id);
    const brief = generateAiBrief(lead);

    backdrop.querySelector('#drawer-title').textContent = lead.name;
    backdrop.querySelector('#drawer-sub').textContent = `${lead.code} · ${getChannel(lead.channel).label} · ${lead.city}`;

    let tabBody = '';
    if (activeDrawerTab === 'resumen') {
      tabBody = `
        <div class="callout ${lead.consentimiento === 'baja' ? 'red' : 'blue'}" style="margin-bottom:14px">
          <b>${consentBadge(lead.consentimiento)}</b> · Fuente: ${esc(lead.consentFuente || 'No especificada')}
          ${lead.consentimiento === 'baja' ? '<br>Este contacto solicitó baja comercial y no debe incluirse en campañas.' : ''}
        </div>
        <div class="form-grid" style="margin-bottom:14px">
          <div class="field">
            <label for="dr-temp">Temperatura (manual/independiente)</label>
            <select id="dr-temp" class="select">
              ${st.temperatures.map(t => `<option value="${t.id}" ${lead.temperatura === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="dr-prob">Probabilidad (manual/independiente)</label>
            <select id="dr-prob" class="select">
              ${st.probabilities.map(p => `<option value="${p.id}" ${lead.probabilidad === p.id ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="dr-stage">Etapa del embudo</label>
            <select id="dr-stage" class="select">
              ${st.stages.map(s => `<option value="${s.id}" ${lead.etapa === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="dr-owner">Ejecutivo responsable</label>
            <select id="dr-owner" class="select">${userOptions(lead.ownerId, true)}</select>
          </div>
        </div>
        ${lead.lossReason ? `<div class="callout red" style="margin-bottom:12px"><b>Motivo de pérdida:</b> ${esc(lead.lossReason)}</div>` : ''}
        ${lead.closeDate ? `<div class="callout green" style="margin-bottom:12px"><b>Cierre demo:</b> ${esc(lead.closeDate)} ${lead.closeNote ? '· ' + esc(lead.closeNote) : ''}</div>` : ''}

        <div class="card panel" style="margin-bottom:14px;box-shadow:none;background:#fafcff">
          <div class="detail-line"><span>Teléfono</span><b>${esc(formatPhone(lead.phone))}</b></div>
          <div class="detail-line"><span>Correo</span><b>${esc(lead.email || '—')}</b></div>
          <div class="detail-line"><span>Producto de interés</span><b>${esc(lead.product)}</b></div>
          <div class="detail-line"><span>Campaña / origen</span><b>${esc(lead.campaign)}</b></div>
          <div class="detail-line"><span>Equipo</span><b>${esc(team ? team.name : '—')}</b></div>
          <div class="detail-line"><span>Próxima acción</span><b>${esc(lead.nextAction || '—')} (${esc(formatShortDate(lead.nextFollowUp))})</b></div>
        </div>

        <div style="margin-bottom:14px">
          <b style="font-size:12px;color:var(--navy);display:block;margin-bottom:7px">Etiquetas</b>
          <div class="tag-row">
            ${(lead.tags || []).map(tag => `<span class="pill blue">${esc(tag)} <button type="button" data-dr-rm-tag="${esc(tag)}" aria-label="Quitar etiqueta ${esc(tag)}" style="color:inherit;font-weight:800;padding:0 2px">×</button></span>`).join('')}
            <select id="dr-add-tag" class="select" style="min-height:28px;padding:3px 7px;font-size:11px">
              <option value="">＋ Etiqueta...</option>
              ${st.settings.tags.filter(t => !(lead.tags || []).includes(t)).map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="ai-note" style="margin-bottom:14px">
          <b>✧ Recomendación de siguiente paso (IA asistencial · demo)</b><br>
          ${esc(brief.nextAction)}<br>
          <small style="color:var(--muted)">Sugiere: ${tempBadge(brief.recTemp)} ${probBadge(brief.recProb)} · No modifica campos sin tu confirmación.</small>
          <div class="actions" style="margin-top:8px">
            <button type="button" class="btn xs primary" id="dr-apply-ai">Aplicar sugerencia de clasificación</button>
          </div>
        </div>

        <div class="field">
          <label for="dr-quick-note">Registrar nota o llamada rápida</label>
          <div style="display:flex;gap:8px">
            <input id="dr-quick-note" class="input" style="flex:1" placeholder="Escribe un resumen breve...">
            <button type="button" class="btn sm" id="dr-add-call">☎ Llamada</button>
            <button type="button" class="btn sm blue" id="dr-add-note">Guardar nota</button>
          </div>
        </div>
      `;
    } else if (activeDrawerTab === 'timeline') {
      tabBody = (lead.timeline || []).length
        ? `<div class="activity" style="padding:0">${lead.timeline.map(ev => `
            <div class="activity-item">
              <div class="activity-symbol ${ev.type === 'cita' ? 'blue' : ev.type === 'ia' ? 'orange' : ''}">${ev.type === 'cita' ? '▦' : ev.type === 'llamada' ? '☎' : ev.type === 'ia' ? '✧' : ev.type === 'mensaje' ? '▤' : '•'}</div>
              <div class="activity-text">${esc(ev.text)}<small>${esc(ev.actor)} · ${esc(formatShortDate(ev.at))}</small></div>
            </div>`).join('')}</div>`
        : emptyState('◷', 'Sin movimientos', 'Aún no hay eventos registrados en el historial.');
    } else if (activeDrawerTab === 'agenda') {
      tabBody = `
        <div class="actions" style="margin-bottom:12px">
          <button class="btn sm primary" type="button" id="dr-new-appt">＋ Agendar cita</button>
          <button class="btn sm" type="button" id="dr-new-task">＋ Nueva tarea</button>
        </div>
        <h4 style="font-size:12px;color:var(--navy);margin:10px 0 6px">Citas (${appts.length})</h4>
        ${appts.length ? appts.map(a => `
          <div class="card panel" style="box-shadow:none;margin-bottom:8px;padding:12px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
              <b>${esc(a.date)} · ${esc(a.time)} (${esc(a.mode)})</b>
              ${apptStatusBadge(a.status)}
            </div>
            <div class="sub" style="margin-top:4px">${esc(a.notes || a.outcomeNote || 'Sin notas')}</div>
            <div class="actions" style="margin-top:8px">
              <button class="btn xs" data-dr-res-appt="${a.id}">Registrar resultado</button>
            </div>
          </div>`).join('') : '<div class="sub">No hay citas registradas para este prospecto.</div>'}
        <h4 style="font-size:12px;color:var(--navy);margin:14px 0 6px">Tareas pendientes / historial (${tasks.length})</h4>
        ${tasks.length ? tasks.map(t => `
          <div class="card panel" style="box-shadow:none;margin-bottom:8px;padding:11px;display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div><b style="font-size:12.5px">${esc(t.title)}</b><div class="sub">${esc(t.dueDate)} · ${esc(t.dueTime)}</div></div>
            <button class="btn xs" data-dr-toggle-task="${t.id}">${t.status === 'completada' ? 'Reabrir' : 'Completar'}</button>
          </div>`).join('') : '<div class="sub">Sin tareas vinculadas.</div>'}
      `;
    } else if (activeDrawerTab === 'convs') {
      tabBody = convs.length ? convs.map(c => `
        <div class="card panel" style="box-shadow:none;margin-bottom:10px;padding:13px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b>${channelBadge(c.channel)} · ${c.status === 'abierta' ? 'Abierta' : 'Cerrada'}</b>
            <button class="btn xs primary" data-dr-open-conv="${c.id}">Abrir en bandeja →</button>
          </div>
          <div class="sub" style="margin-top:6px">${c.messages.length} mensajes registrados (simulación local).</div>
        </div>`).join('') : emptyState('▤', 'Sin conversaciones', 'Puedes iniciar una conversación simulada en la bandeja omnicanal.', `<button class="btn sm primary" id="dr-start-conv">Iniciar conversación (demo)</button>`);
    }

    backdrop.querySelector('#drawer-content').innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
        ${tempBadge(lead.temperatura)} ${probBadge(lead.probabilidad)} ${stageBadge(lead.etapa)}
      </div>
      <div class="tabs" role="tablist">
        <button class="tab-btn ${activeDrawerTab === 'resumen' ? 'active' : ''}" data-dr-tab="resumen">Resumen 360°</button>
        <button class="tab-btn ${activeDrawerTab === 'timeline' ? 'active' : ''}" data-dr-tab="timeline">Timeline (${(lead.timeline || []).length})</button>
        <button class="tab-btn ${activeDrawerTab === 'agenda' ? 'active' : ''}" data-dr-tab="agenda">Citas y tareas (${appts.length + tasks.length})</button>
        <button class="tab-btn ${activeDrawerTab === 'convs' ? 'active' : ''}" data-dr-tab="convs">Conversaciones (${convs.length})</button>
      </div>
      ${tabBody}
    `;

    // Wire events
    backdrop.querySelectorAll('[data-dr-tab]').forEach(btn => {
      btn.addEventListener('click', () => { activeDrawerTab = btn.dataset.drTab; renderDrawerContent(); });
    });
    const tempSel = backdrop.querySelector('#dr-temp');
    if (tempSel) tempSel.addEventListener('change', () => {
      store.updateLead(lead.id, { temperatura: tempSel.value });
      toast('Temperatura actualizada', `${lead.name} → ${getTemp(tempSel.value).label}`, 'success');
      renderDrawerContent();
    });
    const probSel = backdrop.querySelector('#dr-prob');
    if (probSel) probSel.addEventListener('change', () => {
      store.updateLead(lead.id, { probabilidad: probSel.value });
      toast('Probabilidad actualizada', `${lead.name} → ${getProb(probSel.value).label}`, 'success');
      renderDrawerContent();
    });
    const stageSel = backdrop.querySelector('#dr-stage');
    if (stageSel) stageSel.addEventListener('change', () => {
      openStageChangeModal(lead.id, stageSel.value, () => renderDrawerContent());
    });
    const ownerSel = backdrop.querySelector('#dr-owner');
    if (ownerSel) ownerSel.addEventListener('change', () => {
      const o = ownerSel.value ? getUser(ownerSel.value) : null;
      store.updateLead(lead.id, { ownerId: ownerSel.value, teamId: o ? o.teamId : lead.teamId });
      toast('Responsable actualizado', `${lead.name} → ${o ? o.name : 'Sin asignar'}`, 'success');
      renderDrawerContent();
    });
    backdrop.querySelectorAll('[data-dr-rm-tag]').forEach(b => b.addEventListener('click', () => {
      const tag = b.dataset.drRmTag;
      store.updateLead(lead.id, { tags: (lead.tags || []).filter(t => t !== tag) }, `Etiqueta quitada: ${tag}`);
      renderDrawerContent();
    }));
    const addTagSel = backdrop.querySelector('#dr-add-tag');
    if (addTagSel) addTagSel.addEventListener('change', () => {
      if (!addTagSel.value) return;
      store.updateLead(lead.id, { tags: [...(lead.tags || []), addTagSel.value] }, `Etiqueta añadida: ${addTagSel.value}`);
      renderDrawerContent();
    });
    const applyAi = backdrop.querySelector('#dr-apply-ai');
    if (applyAi) applyAi.addEventListener('click', () => {
      store.updateLead(lead.id, { temperatura: brief.recTemp, probabilidad: brief.recProb }, 'Ejecutivo aprobó la recomendación asistencial de temperatura y probabilidad.');
      toast('Sugerencia aplicada', 'Campos actualizados con tu confirmación.', 'success');
      renderDrawerContent();
    });
    const addNoteBtn = backdrop.querySelector('#dr-add-note');
    const addCallBtn = backdrop.querySelector('#dr-add-call');
    const qNote = backdrop.querySelector('#dr-quick-note');
    if (addNoteBtn) addNoteBtn.addEventListener('click', () => {
      if (!qNote.value.trim()) { toast('Escribe una nota', 'El campo está vacío.', 'warning'); return; }
      store.addLeadNote(lead.id, qNote.value, 'nota');
      toast('Nota registrada', '', 'success');
      renderDrawerContent();
    });
    if (addCallBtn) addCallBtn.addEventListener('click', () => {
      if (!qNote.value.trim()) { toast('Describe la llamada', 'Ingresa un breve resumen.', 'warning'); return; }
      store.addLeadNote(lead.id, qNote.value, 'llamada');
      toast('Llamada registrada', '', 'success');
      renderDrawerContent();
    });
    const newApptBtn = backdrop.querySelector('#dr-new-appt');
    if (newApptBtn) newApptBtn.addEventListener('click', () => openAppointmentModal({ leadId: lead.id, onSaved: renderDrawerContent }));
    const newTaskBtn = backdrop.querySelector('#dr-new-task');
    if (newTaskBtn) newTaskBtn.addEventListener('click', () => openTaskModal({ leadId: lead.id, onSaved: renderDrawerContent }));
    backdrop.querySelectorAll('[data-dr-res-appt]').forEach(b => b.addEventListener('click', () => openAppointmentResultModal(b.dataset.drResAppt, renderDrawerContent)));
    backdrop.querySelectorAll('[data-dr-toggle-task]').forEach(b => b.addEventListener('click', () => { store.toggleTask(b.dataset.drToggleTask); renderDrawerContent(); }));
    backdrop.querySelectorAll('[data-dr-open-conv]').forEach(b => b.addEventListener('click', () => {
      const cvId = b.dataset.drOpenConv;
      closeLeadDrawer();
      CRM.navigate('inbox', { convId });
    }));
    const startConv = backdrop.querySelector('#dr-start-conv');
    if (startConv) startConv.addEventListener('click', () => {
      const cv = store.createConversation(lead.id, lead.channel === 'tiktok' ? 'whatsapp' : lead.channel, '');
      closeLeadDrawer();
      CRM.navigate('inbox', { convId: cv.id });
    });
  }

  function openLeadDrawer(leadId, tab = 'resumen') {
    const lead = getLead(leadId);
    if (!lead) return;
    closeLeadDrawer();
    activeDrawerLeadId = leadId;
    activeDrawerTab = tab;
    const backdrop = document.createElement('div');
    backdrop.id = 'lead-drawer-backdrop';
    backdrop.className = 'drawer-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="drawer">
        <div class="drawer-head">
          <div>
            <h2 id="drawer-title"></h2>
            <small id="drawer-sub"></small>
          </div>
          <button class="modal-close" type="button" data-drawer-close aria-label="Cerrar ficha">×</button>
        </div>
        <div class="drawer-body" id="drawer-content"></div>
        <div class="drawer-foot">
          <div class="actions">
            <button class="btn sm" type="button" id="dr-foot-edit">✎ Editar datos</button>
            <button class="btn sm" type="button" id="dr-foot-appt">▦ Agendar cita</button>
          </div>
          <button class="btn sm primary" type="button" data-drawer-close>Listo</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop || e.target.closest('[data-drawer-close]')) closeLeadDrawer();
    });
    backdrop.querySelector('#dr-foot-edit').addEventListener('click', () => openLeadFormModal(leadId, renderDrawerContent));
    backdrop.querySelector('#dr-foot-appt').addEventListener('click', () => openAppointmentModal({ leadId, onSaved: renderDrawerContent }));
    drawerEscHandler = e => { if (e.key === 'Escape') closeLeadDrawer(); };
    document.addEventListener('keydown', drawerEscHandler);
    renderDrawerContent();
  }

  CRM.ui = {
    tempBadge, probBadge, stageBadge, consentBadge, channelBadge,
    apptStatusBadge, taskStatusBadge, avatar, emptyState, pagination,
    toast, openModal, closeModal, confirmDialog,
    userOptions, leadOptions,
    openStageChangeModal, openLeadFormModal, openAppointmentModal,
    openAppointmentResultModal, openTaskModal, openReassignModal,
    openLeadDrawer, closeLeadDrawer
  };
})(window.ConectaCRM);
