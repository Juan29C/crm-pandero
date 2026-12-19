/* Conecta CRM — Módulo Agenda y citas (Semana / Mes / Día) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const viewState = {
    mode: 'week', // 'week' | 'month' | 'day'
    focusDate: '2026-12-18',
    ownerId: '',
    status: ''
  };

  function toIso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDays(iso, days) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    return toIso(dt);
  }

  function chipColor(status) {
    if (status === 'confirmada') return 'green';
    if (status === 'programada') return 'blue';
    if (status === 'reprogramada') return 'orange';
    if (status === 'cancelada' || status === 'no_asistio') return 'red';
    return '';
  }

  CRM.pages.agenda = function renderAgenda(container) {
    const st = CRM.store.getState();
    const { esc, getLead, getUser } = CRM.utils;
    const { apptStatusBadge, openAppointmentModal, openAppointmentResultModal, openLeadDrawer, emptyState, openModal, toast } = CRM.ui;

    const appts = st.appointments.filter(a => {
      if (viewState.ownerId && a.ownerId !== viewState.ownerId) return false;
      if (viewState.status && a.status !== viewState.status) return false;
      return true;
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    const todayCount = st.appointments.filter(a => a.date === '2026-12-18' && a.status !== 'cancelada').length;
    const confirmCount = st.appointments.filter(a => a.status === 'programada').length;
    const doneCount = st.appointments.filter(a => a.status === 'realizada').length;
    const reschedCount = st.appointments.filter(a => a.status === 'reprogramada' || a.status === 'no_asistio').length;

    const [fy, fm, fd] = viewState.focusDate.split('-').map(Number);
    const focusObj = new Date(fy, fm - 1, fd);
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    let calendarHtml = '';
    if (viewState.mode === 'week') {
      const dow = (focusObj.getDay() + 6) % 7; // Monday = 0
      const startIso = addDays(viewState.focusDate, -dow);
      const dows = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
      calendarHtml = `<div class="calendar-grid">
        ${dows.map(d => `<div class="calendar-dow">${d}</div>`).join('')}
        ${Array.from({ length: 7 }, (_, i) => {
          const iso = addDays(startIso, i);
          const dayNum = Number(iso.split('-')[2]);
          const dayAppts = appts.filter(a => a.date === iso);
          return `<div class="cal-day ${iso === '2026-12-18' ? 'today' : ''}">
            <div class="cal-day-num"><span>${dayNum}</span><button type="button" data-quick-add="${iso}" title="Agendar cita este día">＋</button></div>
            ${dayAppts.map(a => {
              const l = getLead(a.leadId);
              return `<button type="button" class="event-chip ${chipColor(a.status)}" data-ap-res="${a.id}">
                <b>${esc(a.time)}</b> · ${esc(l ? l.name.split(' ')[0] : 'Lead')}<br>${esc(a.mode)}
              </button>`;
            }).join('')}
          </div>`;
        }).join('')}
      </div>`;
    } else if (viewState.mode === 'month') {
      const first = new Date(fy, fm - 1, 1);
      const firstDow = (first.getDay() + 6) % 7;
      const startDate = new Date(fy, fm - 1, 1 - firstDow);
      const dows = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
      calendarHtml = `<div class="calendar-grid">
        ${dows.map(d => `<div class="calendar-dow">${d}</div>`).join('')}
        ${Array.from({ length: 35 }, (_, i) => {
          const cur = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
          const iso = toIso(cur);
          const other = cur.getMonth() !== fm - 1;
          const dayAppts = appts.filter(a => a.date === iso);
          return `<div class="cal-day ${other ? 'other-month' : ''} ${iso === '2026-12-18' ? 'today' : ''}" style="min-height:86px">
            <div class="cal-day-num"><span>${cur.getDate()}</span><button type="button" data-quick-add="${iso}" title="Agendar cita">＋</button></div>
            ${dayAppts.slice(0, 3).map(a => {
              const l = getLead(a.leadId);
              return `<button type="button" class="event-chip ${chipColor(a.status)}" data-ap-res="${a.id}">${esc(a.time)} ${esc(l ? l.name.split(' ')[0] : '')}</button>`;
            }).join('')}
            ${dayAppts.length > 3 ? `<small style="color:var(--muted)">+${dayAppts.length - 3} más</small>` : ''}
          </div>`;
        }).join('')}
      </div>`;
    } else {
      const hours = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
      const dayAppts = appts.filter(a => a.date === viewState.focusDate);
      calendarHtml = `<div class="day-timeline">
        ${hours.map(hr => {
          const hPrefix = hr.slice(0, 2);
          const slotAppts = dayAppts.filter(a => a.time.startsWith(hPrefix));
          return `<div class="day-slot">
            <div class="day-slot-hour">${hr}</div>
            <div class="day-slot-events">
              ${slotAppts.length ? slotAppts.map(a => {
                const l = getLead(a.leadId);
                const ow = getUser(a.ownerId);
                return `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;background:#fff;border:1px solid var(--line);border-radius:8px;flex-wrap:wrap">
                  <div><b>${esc(a.time)} · ${esc(l ? l.name : 'Prospecto')}</b> <span class="sub">(${esc(a.mode)} · ${esc(ow ? ow.name : '')})</span><div class="sub">${esc(a.notes || '')}</div></div>
                  <div class="actions">${apptStatusBadge(a.status)}<button class="btn xs" data-ap-edit="${a.id}">Editar</button><button class="btn xs primary" data-ap-res="${a.id}">Resultado</button></div>
                </div>`;
              }).join('') : `<button class="btn xs ghost" style="align-self:flex-start" data-quick-add="${viewState.focusDate}" data-quick-time="${hr}">＋ Agendar a las ${hr}</button>`}
            </div>
          </div>`;
        }).join('')}
      </div>`;
    }

    const showExternalNotice = provider => {
      openModal({
        title: `${provider} — Integración futura`,
        subtitle: 'Estado actual: No conectado',
        size: 'sm',
        bodyHtml: `
          <div class="callout blue" style="margin-bottom:12px">
            La sincronización bidireccional con <b>${esc(provider)}</b> forma parte de una fase posterior. En este prototipo no se solicitan credenciales ni se conectan cuentas reales.
          </div>
          <p class="sub" style="line-height:1.6">El CRM funcionará como fuente de verdad de las citas; las integraciones futuras usarán OAuth con permisos mínimos, zona horaria <code>America/Lima</code> e idempotencia para evitar eventos duplicados.</p>
        `,
        footerHtml: `<button class="btn primary" data-modal-close>Entendido</button>`
      });
    };

    const assignees = st.users.filter(u => u.role === 'ejecutivo' || u.role === 'supervisor');

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Calendario interno · America/Lima</div>
          <h1>Agenda comercial</h1>
          <div class="sub">Programa, reprograma y registra resultados de citas. Incluye detección simulada de conflictos de horario por ejecutivo.</div>
        </div>
        <div class="actions">
          <button class="btn" id="ag-gcal">Google Calendar · Próximamente</button>
          <button class="btn" id="ag-outlook">Outlook · Próximamente</button>
          <button class="btn primary" id="ag-new">＋ Agendar cita</button>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Citas hoy (18 dic)</div><div class="kpi-value">${todayCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Por confirmar</div><div class="kpi-value" style="color:var(--blue)">${confirmCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Realizadas</div><div class="kpi-value" style="color:var(--teal)">${doneCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Reprog. / No asistió</div><div class="kpi-value" style="color:var(--orange)">${reschedCount}</div></div>
      </div>

      <div class="card" style="margin-bottom:16px">
        <div class="card-head">
          <div>
            <h3>${months[fm - 1]} ${fy} ${viewState.mode === 'day' ? `· Día ${fd}` : ''}</h3>
            <p>Haz clic en una cita para registrar resultado o en “＋” para agendar</p>
          </div>
          <div class="actions">
            <select id="ag-owner" class="select" aria-label="Filtrar por ejecutivo">
              <option value="">Todos los ejecutivos</option>
              ${assignees.map(u => `<option value="${u.id}" ${viewState.ownerId === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
            </select>
            <select id="ag-status" class="select" aria-label="Filtrar por estado">
              <option value="">Todos los estados</option>
              ${['programada', 'confirmada', 'realizada', 'no_asistio', 'reprogramada', 'cancelada'].map(s => `<option value="${s}" ${viewState.status === s ? 'selected' : ''}>${s.replace('_', ' ')}</option>`).join('')}
            </select>
            <button class="btn sm" id="ag-prev">‹</button>
            <button class="btn sm" id="ag-today">Hoy</button>
            <button class="btn sm" id="ag-next">›</button>
            <select id="ag-mode" class="select" aria-label="Vista de calendario">
              <option value="week" ${viewState.mode === 'week' ? 'selected' : ''}>Semana</option>
              <option value="month" ${viewState.mode === 'month' ? 'selected' : ''}>Mes</option>
              <option value="day" ${viewState.mode === 'day' ? 'selected' : ''}>Día</option>
            </select>
          </div>
        </div>
        ${calendarHtml}
      </div>

      <div class="card table-card">
        <div class="card-head"><div><h3>Listado de citas (${appts.length})</h3><p>Registra el resultado y genera tareas de seguimiento vinculadas</p></div></div>
        ${appts.length ? `
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Fecha / Hora</th><th>Prospecto</th><th>Ejecutivo</th><th>Modalidad</th><th>Estado</th><th>Notas / Resultado</th><th>Acciones</th></tr></thead>
              <tbody>
                ${appts.map(a => {
                  const l = getLead(a.leadId);
                  const ow = getUser(a.ownerId);
                  return `<tr>
                    <td><b>${esc(a.date)}</b><div class="sub">${esc(a.time)} · ${a.duration} min</div></td>
                    <td>${l ? `<button class="btn xs ghost" data-open-lead="${l.id}" style="color:var(--navy);font-weight:700;padding:0">${esc(l.name)}</button>` : '—'}</td>
                    <td>${ow ? esc(ow.name) : '—'}</td>
                    <td>${esc(a.mode)}</td>
                    <td>${apptStatusBadge(a.status)}</td>
                    <td style="max-width:220px;white-space:normal">${esc(a.outcomeNote || a.notes || '—')}</td>
                    <td>
                      <div class="actions" style="gap:4px">
                        <button class="btn xs" data-ap-edit="${a.id}">Editar</button>
                        <button class="btn xs primary" data-ap-res="${a.id}">Resultado</button>
                      </div>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : emptyState('▦', 'Sin citas', 'No hay citas para los filtros seleccionados.', `<button class="btn sm primary" id="ag-empty-new">＋ Agendar cita</button>`)}
      </div>
    `;

    const rerender = () => renderAgenda(container);
    container.querySelector('#ag-gcal').addEventListener('click', () => showExternalNotice('Google Calendar'));
    container.querySelector('#ag-outlook').addEventListener('click', () => showExternalNotice('Microsoft Outlook'));
    container.querySelector('#ag-new').addEventListener('click', () => openAppointmentModal({ date: viewState.focusDate, onSaved: rerender }));
    const emptyNew = container.querySelector('#ag-empty-new');
    if (emptyNew) emptyNew.addEventListener('click', () => openAppointmentModal({ date: viewState.focusDate, onSaved: rerender }));

    container.querySelector('#ag-owner').addEventListener('change', e => { viewState.ownerId = e.target.value; rerender(); });
    container.querySelector('#ag-status').addEventListener('change', e => { viewState.status = e.target.value; rerender(); });
    container.querySelector('#ag-mode').addEventListener('change', e => { viewState.mode = e.target.value; rerender(); });
    container.querySelector('#ag-today').addEventListener('click', () => { viewState.focusDate = '2026-12-18'; rerender(); });
    container.querySelector('#ag-prev').addEventListener('click', () => {
      const step = viewState.mode === 'day' ? -1 : viewState.mode === 'week' ? -7 : -30;
      viewState.focusDate = addDays(viewState.focusDate, step);
      rerender();
    });
    container.querySelector('#ag-next').addEventListener('click', () => {
      const step = viewState.mode === 'day' ? 1 : viewState.mode === 'week' ? 7 : 30;
      viewState.focusDate = addDays(viewState.focusDate, step);
      rerender();
    });

    container.querySelectorAll('[data-quick-add]').forEach(b => b.addEventListener('click', () => {
      openAppointmentModal({ date: b.dataset.quickAdd, time: b.dataset.quickTime || '10:00', onSaved: rerender });
    }));
    container.querySelectorAll('[data-ap-edit]').forEach(b => b.addEventListener('click', () => openAppointmentModal({ apptId: b.dataset.apEdit, onSaved: rerender })));
    container.querySelectorAll('[data-ap-res]').forEach(b => b.addEventListener('click', () => openAppointmentResultModal(b.dataset.apRes, rerender)));
    container.querySelectorAll('[data-open-lead]').forEach(b => b.addEventListener('click', () => openLeadDrawer(b.dataset.openLead)));
  };
})(window.ConectaCRM);
