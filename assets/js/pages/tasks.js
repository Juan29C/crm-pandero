/* Conecta CRM — Módulo Tareas y seguimientos */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const tf = { status: '', priority: '', ownerId: '' };

  CRM.pages.tasks = function renderTasks(container) {
    const st = CRM.store.getState();
    const { esc, getLead, getUser } = CRM.utils;
    const { taskStatusBadge, openTaskModal, openLeadDrawer, emptyState, toast } = CRM.ui;

    const pendingToday = st.tasks.filter(t => t.dueDate === '2026-12-18' && t.status !== 'completada').length;
    const overdue = st.tasks.filter(t => t.status === 'vencida').length;
    const done = st.tasks.filter(t => t.status === 'completada').length;
    const upcoming = st.tasks.filter(t => t.dueDate > '2026-12-18' && t.status !== 'completada').length;

    const filtered = st.tasks.filter(t => {
      if (tf.status && t.status !== tf.status) return false;
      if (tf.priority && t.priority !== tf.priority) return false;
      if (tf.ownerId && t.ownerId !== tf.ownerId) return false;
      return true;
    }).sort((a, b) => (a.dueDate + a.dueTime).localeCompare(b.dueDate + b.dueTime));

    const assignees = st.users.filter(u => u.role === 'ejecutivo' || u.role === 'supervisor');

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Productividad comercial</div>
          <h1>Tareas y seguimientos</h1>
          <div class="sub">Controla vencimientos, asigna responsables y evita seguimientos duplicados para el mismo prospecto y horario.</div>
        </div>
        <div class="actions">
          <button class="btn" id="tk-go-agenda">Ver agenda</button>
          <button class="btn primary" id="tk-new">＋ Crear tarea</button>
        </div>
      </div>

      ${overdue > 0 ? `<div class="callout red" style="margin-bottom:14px"><b>⚠ Alertas de vencimiento:</b> Tienes ${overdue} tarea(s) vencida(s) que requieren atención o reprogramación.</div>` : ''}

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Pendientes hoy</div><div class="kpi-value">${pendingToday}</div></div>
        <div class="card kpi"><div class="kpi-top">Vencidas</div><div class="kpi-value" style="color:var(--red)">${overdue}</div></div>
        <div class="card kpi"><div class="kpi-top">Completadas</div><div class="kpi-value" style="color:var(--green)">${done}</div></div>
        <div class="card kpi"><div class="kpi-top">Próximos días</div><div class="kpi-value">${upcoming}</div></div>
      </div>

      <div class="filters">
        <select id="tkf-st" class="select" aria-label="Estado">
          <option value="">Todos los estados</option>
          <option value="pendiente" ${tf.status === 'pendiente' ? 'selected' : ''}>Pendiente</option>
          <option value="en_progreso" ${tf.status === 'en_progreso' ? 'selected' : ''}>En progreso</option>
          <option value="vencida" ${tf.status === 'vencida' ? 'selected' : ''}>Vencida</option>
          <option value="completada" ${tf.status === 'completada' ? 'selected' : ''}>Completada</option>
        </select>
        <select id="tkf-pr" class="select" aria-label="Prioridad">
          <option value="">Toda prioridad</option>
          <option value="alta" ${tf.priority === 'alta' ? 'selected' : ''}>Alta</option>
          <option value="media" ${tf.priority === 'media' ? 'selected' : ''}>Media</option>
          <option value="baja" ${tf.priority === 'baja' ? 'selected' : ''}>Baja</option>
        </select>
        <select id="tkf-ow" class="select" aria-label="Responsable">
          <option value="">Todos los responsables</option>
          ${assignees.map(u => `<option value="${u.id}" ${tf.ownerId === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
        </select>
        <button class="btn sm" id="tkf-clear">Limpiar</button>
      </div>

      <div class="card table-card">
        ${filtered.length ? `
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Hecha</th><th>Tarea</th><th>Prospecto</th><th>Responsable</th><th>Vencimiento</th><th>Prioridad</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                ${filtered.map(t => {
                  const l = getLead(t.leadId);
                  const ow = getUser(t.ownerId);
                  const prioCls = t.priority === 'alta' ? 'red' : t.priority === 'media' ? 'orange' : 'muted';
                  return `<tr style="${t.status === 'completada' ? 'opacity:.68' : ''}">
                    <td><input type="checkbox" data-tk-toggle="${t.id}" ${t.status === 'completada' ? 'checked' : ''} aria-label="Completar ${esc(t.title)}" style="width:16px;height:16px;accent-color:var(--teal);cursor:pointer"></td>
                    <td><b style="${t.status === 'completada' ? 'text-decoration:line-through' : ''}">${esc(t.title)}</b>${t.notes ? `<div class="sub">${esc(t.notes)}</div>` : ''}</td>
                    <td>${l ? `<button class="btn xs ghost" data-open-lead="${l.id}" style="color:var(--navy);font-weight:700;padding:0">${esc(l.name)}</button>` : '—'}</td>
                    <td>${ow ? esc(ow.name) : '—'}</td>
                    <td><b>${esc(t.dueDate)}</b><div class="sub">${esc(t.dueTime)}</div></td>
                    <td><span class="pill ${prioCls}">${esc(t.priority[0].toUpperCase() + t.priority.slice(1))}</span></td>
                    <td>${taskStatusBadge(t.status)}</td>
                    <td><button class="btn xs" data-tk-edit="${t.id}">Editar</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : emptyState('✓', 'Sin tareas', 'No hay tareas para los filtros seleccionados.', `<button class="btn sm primary" id="tk-empty-new">＋ Crear tarea</button>`)}
      </div>
    `;

    const rerender = () => renderTasks(container);
    container.querySelector('#tk-go-agenda').addEventListener('click', () => CRM.navigate('agenda'));
    container.querySelector('#tk-new').addEventListener('click', () => openTaskModal({ onSaved: rerender }));
    const en = container.querySelector('#tk-empty-new');
    if (en) en.addEventListener('click', () => openTaskModal({ onSaved: rerender }));
    container.querySelector('#tkf-st').addEventListener('change', e => { tf.status = e.target.value; rerender(); });
    container.querySelector('#tkf-pr').addEventListener('change', e => { tf.priority = e.target.value; rerender(); });
    container.querySelector('#tkf-ow').addEventListener('change', e => { tf.ownerId = e.target.value; rerender(); });
    container.querySelector('#tkf-clear').addEventListener('click', () => { tf.status = ''; tf.priority = ''; tf.ownerId = ''; rerender(); });
    container.querySelectorAll('[data-tk-toggle]').forEach(cb => cb.addEventListener('change', () => {
      const t = CRM.store.toggleTask(cb.dataset.tkToggle);
      toast(t.status === 'completada' ? 'Tarea completada' : 'Tarea reabierta', t.title, 'success');
      rerender();
    }));
    container.querySelectorAll('[data-tk-edit]').forEach(b => b.addEventListener('click', () => openTaskModal({ taskId: b.dataset.tkEdit, onSaved: rerender })));
    container.querySelectorAll('[data-open-lead]').forEach(b => b.addEventListener('click', () => openLeadDrawer(b.dataset.openLead)));
  };
})(window.ConectaCRM);
