/* Conecta CRM — Módulo Usuarios y equipos (50 usuarios ficticios) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const uf = { search: '', teamId: '', role: '', page: 1 };
  const PAGE_SIZE = 12;

  CRM.pages.users = function renderUsers(container) {
    const st = CRM.store.getState();
    const { esc, getTeam, getActiveLeadCountForUser } = CRM.utils;
    const { avatar, pagination, openModal, closeModal, toast } = CRM.ui;

    const unassigned = st.leads.filter(l => !l.ownerId && l.etapa !== 'ganado' && l.etapa !== 'perdido').length;
    const activeCount = st.users.filter(u => u.active).length;

    const q = uf.search.trim().toLowerCase();
    const filtered = st.users.filter(u => {
      if (uf.teamId && u.teamId !== uf.teamId) return false;
      if (uf.role && u.role !== uf.role) return false;
      if (q && !(u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))) return false;
      return true;
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (uf.page > totalPages) uf.page = totalPages;
    const start = (uf.page - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(start, start + PAGE_SIZE);

    function openUserModal(user = null) {
      openModal({
        title: user ? `Editar usuario · ${user.name}` : 'Nuevo usuario simulado',
        subtitle: 'Sin autenticación real en esta fase de prototipo.',
        size: 'sm',
        bodyHtml: `
          <div class="form-grid">
            <div class="field full"><label for="um-name">Nombre completo *</label><input id="um-name" class="input" value="${esc(user ? user.name : '')}"></div>
            <div class="field full"><label for="um-email">Correo *</label><input id="um-email" type="email" class="input" value="${esc(user ? user.email : '')}" placeholder="usuario@conecta-demo.pe"></div>
            <div class="field">
              <label for="um-role">Rol</label>
              <select id="um-role" class="select">
                ${['ejecutivo', 'supervisor', 'administrador'].map(r => `<option value="${r}" ${(user ? user.role : 'ejecutivo') === r ? 'selected' : ''}>${r[0].toUpperCase() + r.slice(1)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="um-team">Equipo</label>
              <select id="um-team" class="select">
                ${st.teams.map(t => `<option value="${t.id}" ${(user ? user.teamId : 'norte') === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field full">
              <label class="checkbox-row"><input id="um-active" type="checkbox" ${!user || user.active ? 'checked' : ''}> Usuario activo para asignaciones</label>
            </div>
          </div>
        `,
        footerHtml: `<button class="btn" data-modal-close>Cancelar</button><button class="btn primary" id="um-save">${user ? 'Guardar cambios' : 'Crear usuario'}</button>`,
        onMount(wrap) {
          wrap.querySelector('#um-save').addEventListener('click', () => {
            const name = wrap.querySelector('#um-name').value.trim();
            const email = wrap.querySelector('#um-email').value.trim();
            if (!name || !email) { toast('Datos incompletos', 'Ingresa nombre y correo.', 'warning'); return; }
            CRM.store.saveUser({
              id: user ? user.id : undefined,
              name, email,
              role: wrap.querySelector('#um-role').value,
              teamId: wrap.querySelector('#um-team').value,
              active: wrap.querySelector('#um-active').checked
            });
            closeModal();
            toast(user ? 'Usuario actualizado' : 'Usuario simulado creado', name, 'success');
            renderUsers(container);
          });
        }
      });
    }

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Capacidad operativa · 50 usuarios ficticios</div>
          <h1>Usuarios y equipos</h1>
          <div class="sub">Supervisa roles, disponibilidad y carga de trabajo. Permite simular la distribución equitativa de prospectos sin asignar.</div>
        </div>
        <div class="actions">
          <button class="btn blue" id="us-distribute" ${unassigned ? '' : 'disabled'}>⇄ Distribuir sin asignar (${unassigned})</button>
          <button class="btn primary" id="us-new">＋ Crear usuario (demo)</button>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Usuarios registrados</div><div class="kpi-value">${st.users.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Activos</div><div class="kpi-value" style="color:var(--green)">${activeCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Equipos comerciales</div><div class="kpi-value">${st.teams.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Prospectos sin asignar</div><div class="kpi-value" style="color:${unassigned ? 'var(--orange)' : 'var(--green)'}">${unassigned}</div></div>
      </div>

      <div class="filters">
        <input id="uf-q" placeholder="⌕ Buscar nombre o correo..." value="${esc(uf.search)}" style="min-width:220px">
        <select id="uf-team" class="select" aria-label="Equipo">
          <option value="">Todos los equipos</option>
          ${st.teams.map(t => `<option value="${t.id}" ${uf.teamId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
        </select>
        <select id="uf-role" class="select" aria-label="Rol">
          <option value="">Todos los roles</option>
          <option value="administrador" ${uf.role === 'administrador' ? 'selected' : ''}>Administrador</option>
          <option value="supervisor" ${uf.role === 'supervisor' ? 'selected' : ''}>Supervisor</option>
          <option value="ejecutivo" ${uf.role === 'ejecutivo' ? 'selected' : ''}>Ejecutivo</option>
        </select>
      </div>

      <div class="card table-card">
        <div class="table-scroll">
          <table class="table">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Equipo</th><th>Carga ref. / Activos demo</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              ${pageRows.map(u => {
                const live = getActiveLeadCountForUser(u.id);
                const total = u.historicalLoad + live;
                const pct = Math.min(100, Math.round((total / u.capacity) * 100));
                const roleCls = u.role === 'administrador' ? 'navy' : u.role === 'supervisor' ? 'blue' : 'muted';
                return `<tr>
                  <td><div class="person">${avatar(u.name, u.role === 'supervisor' ? 'blue' : '')}<div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div></td>
                  <td><span class="pill ${roleCls}">${esc(u.role)}</span></td>
                  <td>${esc(getTeam(u.teamId)?.name || '—')}</td>
                  <td style="min-width:170px">
                    <div style="display:flex;justify-content:space-between;font-size:11px"><span><b>${live}</b> demo (${total}/${u.capacity})</span><span>${pct}%</span></div>
                    <div class="bar"><span style="width:${pct}%;background:${pct > 85 ? 'var(--orange)' : 'var(--teal)'}"></span></div>
                  </td>
                  <td><span class="pill ${u.active ? 'green' : 'red'}">${u.active ? 'Activo' : 'Inactivo'}</span></td>
                  <td>
                    <div class="actions" style="gap:4px">
                      <button class="btn xs" data-us-edit="${u.id}">Editar</button>
                      <button class="btn xs" data-us-leads="${u.id}">Ver leads</button>
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot">
          <span>Mostrando ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} de ${filtered.length} usuarios</span>
          ${pagination(uf.page, totalPages, 'users-page')}
        </div>
      </div>
    `;

    const rerender = () => renderUsers(container);
    container.querySelector('#us-new').addEventListener('click', () => openUserModal(null));
    container.querySelector('#us-distribute').addEventListener('click', () => {
      const n = CRM.store.distributeUnassignedLeads();
      toast('Distribución simulada completada', `Se asignaron ${n} prospecto(s) por menor carga.`, 'success');
      rerender();
    });
    const qEl = container.querySelector('#uf-q');
    let tmr = null;
    qEl.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { uf.search = qEl.value; uf.page = 1; rerender(); }, 180); });
    container.querySelector('#uf-team').addEventListener('change', e => { uf.teamId = e.target.value; uf.page = 1; rerender(); });
    container.querySelector('#uf-role').addEventListener('change', e => { uf.role = e.target.value; uf.page = 1; rerender(); });
    container.querySelectorAll('[data-users-page]').forEach(b => b.addEventListener('click', () => { uf.page = Number(b.dataset.usersPage); rerender(); }));
    container.querySelectorAll('[data-us-edit]').forEach(b => b.addEventListener('click', () => openUserModal(st.users.find(x => x.id === b.dataset.usEdit))));
    container.querySelectorAll('[data-us-leads]').forEach(b => b.addEventListener('click', () => CRM.navigate('leads', { ownerId: b.dataset.usLeads })));
  };
})(window.ConectaCRM);
