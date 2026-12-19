/* Conecta CRM — Módulo Base de prospectos */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const filters = {
    search: '',
    channel: '',
    etapa: '',
    temperatura: '',
    probabilidad: '',
    ownerId: '',
    product: '',
    consentimiento: '',
    page: 1
  };
  const PAGE_SIZE = 10;

  CRM.pages.leads = function renderLeads(container, params = {}) {
    if (params.channel !== undefined) { filters.channel = params.channel; filters.page = 1; }
    if (params.temperatura !== undefined) { filters.temperatura = params.temperatura; filters.page = 1; }
    if (params.etapa !== undefined) { filters.etapa = params.etapa; filters.page = 1; }
    if (params.search !== undefined) { filters.search = params.search; filters.page = 1; }
    if (params.ownerId !== undefined) { filters.ownerId = params.ownerId; filters.page = 1; }

    const st = CRM.store.getState();
    const { esc, normalizePhone, formatPhone, formatShortDate, getUser, exportCsv } = CRM.utils;
    const { tempBadge, probBadge, stageBadge, consentBadge, channelBadge, avatar, emptyState, pagination,
      openLeadDrawer, openLeadFormModal, openReassignModal, openAppointmentModal, toast } = CRM.ui;

    const q = filters.search.trim().toLowerCase();
    const qNorm = q.replace(/\D/g, '');
    const filtered = st.leads.filter(l => {
      if (filters.channel && l.channel !== filters.channel) return false;
      if (filters.etapa && l.etapa !== filters.etapa) return false;
      if (filters.temperatura && l.temperatura !== filters.temperatura) return false;
      if (filters.probabilidad && l.probabilidad !== filters.probabilidad) return false;
      if (filters.ownerId === '__none__' && l.ownerId) return false;
      if (filters.ownerId && filters.ownerId !== '__none__' && l.ownerId !== filters.ownerId) return false;
      if (filters.product && l.product !== filters.product) return false;
      if (filters.consentimiento && l.consentimiento !== filters.consentimiento) return false;
      if (q) {
        const phoneDigits = normalizePhone(l.phone).replace(/\D/g, '');
        const hit = l.name.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          (l.email || '').toLowerCase().includes(q) ||
          (qNorm && phoneDigits.includes(qNorm));
        if (!hit) return false;
      }
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (filters.page > totalPages) filters.page = totalPages;
    const start = (filters.page - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(start, start + PAGE_SIZE);

    const activeAssignees = st.users.filter(u => u.role === 'ejecutivo' || u.role === 'supervisor');

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Base comercial</div>
          <h1>Prospectos</h1>
          <div class="sub">${st.leads.length} prospectos interactivos (sobre una base total simulada de ${st.baseTotalSimulada.toLocaleString('es-PE')}). Temperatura y probabilidad se gestionan por separado.</div>
        </div>
        <div class="actions">
          <button class="btn" id="leads-export">↓ Exportar CSV</button>
          <button class="btn" id="leads-import">⇧ Importar Excel</button>
          <button class="btn primary" id="leads-new">＋ Nuevo prospecto</button>
        </div>
      </div>

      <div class="card panel" style="margin-bottom:14px;padding:14px 16px">
        <div class="filters" style="margin-bottom:0">
          <input id="lf-q" placeholder="⌕ Buscar nombre, teléfono, correo o código..." value="${esc(filters.search)}" style="min-width:250px;flex:1">
          <select id="lf-ch" aria-label="Filtrar por canal">
            <option value="">Todos los canales</option>
            ${st.channels.map(c => `<option value="${c.id}" ${filters.channel === c.id ? 'selected' : ''}>${esc(c.short)}</option>`).join('')}
          </select>
          <select id="lf-st" aria-label="Filtrar por etapa">
            <option value="">Todas las etapas</option>
            ${st.stages.map(s => `<option value="${s.id}" ${filters.etapa === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
          </select>
          <select id="lf-tm" aria-label="Filtrar por temperatura">
            <option value="">Toda temperatura</option>
            ${st.temperatures.map(t => `<option value="${t.id}" ${filters.temperatura === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
          </select>
          <select id="lf-pr" aria-label="Filtrar por probabilidad">
            <option value="">Toda probabilidad</option>
            ${st.probabilities.map(p => `<option value="${p.id}" ${filters.probabilidad === p.id ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
          </select>
          <select id="lf-ow" aria-label="Filtrar por ejecutivo">
            <option value="">Todos los ejecutivos</option>
            <option value="__none__" ${filters.ownerId === '__none__' ? 'selected' : ''}>Sin asignar</option>
            ${activeAssignees.map(u => `<option value="${u.id}" ${filters.ownerId === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
          </select>
          <select id="lf-co" aria-label="Filtrar por permiso">
            <option value="">Todo permiso</option>
            ${st.consents.map(c => `<option value="${c.id}" ${filters.consentimiento === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
          </select>
          <button class="btn sm" id="lf-clear">Limpiar filtros</button>
        </div>
      </div>

      <div class="card table-card">
        ${pageRows.length ? `
          <div class="table-scroll">
            <table class="table">
              <thead>
                <tr>
                  <th>Prospecto</th>
                  <th>Contacto</th>
                  <th>Origen</th>
                  <th>Producto</th>
                  <th>Etapa</th>
                  <th>Temperatura</th>
                  <th>Probabilidad</th>
                  <th>Ejecutivo</th>
                  <th>Permiso</th>
                  <th>Próx. seguimiento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                ${pageRows.map(l => {
                  const owner = getUser(l.ownerId);
                  return `<tr>
                    <td class="clickable" data-open="${l.id}">
                      <div class="person">${avatar(l.name)}<div><b>${esc(l.name)}</b><small>${esc(l.code)} · ${esc(l.city)}</small></div></div>
                    </td>
                    <td><b>${esc(formatPhone(l.phone))}</b><div class="sub">${esc(l.email || '—')}</div></td>
                    <td>${channelBadge(l.channel)}</td>
                    <td>${esc(l.product)}</td>
                    <td>${stageBadge(l.etapa)}</td>
                    <td>${tempBadge(l.temperatura)}</td>
                    <td>${probBadge(l.probabilidad)}</td>
                    <td>${owner ? esc(owner.name) : '<span class="pill orange">Sin asignar</span>'}</td>
                    <td>${consentBadge(l.consentimiento)}</td>
                    <td>${esc(formatShortDate(l.nextFollowUp))}</td>
                    <td>
                      <div class="actions" style="gap:4px;flex-wrap:nowrap">
                        <button class="btn xs" data-open="${l.id}" title="Abrir ficha 360°">360°</button>
                        <button class="btn xs" data-assign="${l.id}" title="Asignar o reasignar">⇄</button>
                        <button class="btn xs" data-appt="${l.id}" title="Agendar cita">▦</button>
                      </div>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div class="table-foot">
            <span>Mostrando ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} de ${filtered.length} resultados filtrados (base simulada total: ${st.baseTotalSimulada.toLocaleString('es-PE')})</span>
            ${pagination(filters.page, totalPages, 'leads-page')}
          </div>
        ` : emptyState('⌕', 'Sin resultados', 'No hay prospectos que coincidan con los filtros seleccionados.', `<button class="btn sm primary" id="empty-clear">Restablecer filtros</button>`)}
      </div>
    `;

    const rerender = () => renderLeads(container);
    container.querySelector('#leads-new').addEventListener('click', () => openLeadFormModal(null, rerender));
    container.querySelector('#leads-import').addEventListener('click', () => CRM.navigate('import'));
    container.querySelector('#leads-export').addEventListener('click', () => {
      exportCsv(
        'conecta_crm_prospectos_filtrados.csv',
        ['Código', 'Nombre', 'Teléfono', 'Correo', 'Ciudad', 'Producto', 'Canal', 'Etapa', 'Temperatura', 'Probabilidad', 'Permiso', 'Ejecutivo'],
        filtered.map(l => [l.code, l.name, l.phone, l.email, l.city, l.product, l.channel, l.etapa, l.temperatura, l.probabilidad, l.consentimiento, getUser(l.ownerId)?.name || 'Sin asignar'])
      );
      toast('CSV exportado', `${filtered.length} registros descargados localmente.`, 'success');
    });

    const qInput = container.querySelector('#lf-q');
    let tmr = null;
    qInput.addEventListener('input', () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => { filters.search = qInput.value; filters.page = 1; rerender(); }, 180);
    });
    const bindSel = (sel, key) => container.querySelector(sel).addEventListener('change', e => { filters[key] = e.target.value; filters.page = 1; rerender(); });
    bindSel('#lf-ch', 'channel');
    bindSel('#lf-st', 'etapa');
    bindSel('#lf-tm', 'temperatura');
    bindSel('#lf-pr', 'probabilidad');
    bindSel('#lf-ow', 'ownerId');
    bindSel('#lf-co', 'consentimiento');

    const clearAll = () => {
      Object.assign(filters, { search: '', channel: '', etapa: '', temperatura: '', probabilidad: '', ownerId: '', product: '', consentimiento: '', page: 1 });
      rerender();
    };
    container.querySelector('#lf-clear').addEventListener('click', clearAll);
    const ec = container.querySelector('#empty-clear');
    if (ec) ec.addEventListener('click', clearAll);

    container.querySelectorAll('[data-leads-page]').forEach(b => b.addEventListener('click', () => {
      filters.page = Number(b.dataset.leadsPage);
      rerender();
    }));
    container.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => openLeadDrawer(el.dataset.open)));
    container.querySelectorAll('[data-assign]').forEach(el => el.addEventListener('click', () => openReassignModal(el.dataset.assign, rerender)));
    container.querySelectorAll('[data-appt]').forEach(el => el.addEventListener('click', () => openAppointmentModal({ leadId: el.dataset.appt, onSaved: rerender })));
  };
})(window.ConectaCRM);
