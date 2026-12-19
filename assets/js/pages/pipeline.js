/* Conecta CRM — Módulo Embudo comercial Kanban (9 etapas) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const pipeFilters = { product: '', temperatura: '', ownerId: '' };

  CRM.pages.pipeline = function renderPipeline(container) {
    const st = CRM.store.getState();
    const { esc, getUser, getChannel } = CRM.utils;
    const { tempBadge, probBadge, openLeadDrawer, openLeadFormModal, openStageChangeModal } = CRM.ui;

    const leads = st.leads.filter(l => {
      if (pipeFilters.product && l.product !== pipeFilters.product) return false;
      if (pipeFilters.temperatura && l.temperatura !== pipeFilters.temperatura) return false;
      if (pipeFilters.ownerId && l.ownerId !== pipeFilters.ownerId) return false;
      return true;
    });

    const activeCount = leads.filter(l => l.etapa !== 'ganado' && l.etapa !== 'perdido').length;
    const wonCount = leads.filter(l => l.etapa === 'ganado').length;
    const lostCount = leads.filter(l => l.etapa === 'perdido').length;
    const convRate = leads.length ? ((wonCount / leads.length) * 100).toFixed(1) : '0.0';
    const assignees = st.users.filter(u => u.role === 'ejecutivo' || u.role === 'supervisor');

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Oportunidades · 9 etapas configurables</div>
          <h1>Embudo de ventas (Kanban)</h1>
          <div class="sub">Arrastra tarjetas entre columnas o usa el selector rápido en cada tarjeta. Los cambios se sincronizan con la Ficha 360°, Prospectos y Dashboard.</div>
        </div>
        <div class="actions">
          <button class="btn primary" id="pip-new">＋ Nuevo prospecto</button>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Oportunidades activas</div><div class="kpi-value">${activeCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Ganadas (demo)</div><div class="kpi-value" style="color:var(--green)">${wonCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Perdidas (demo)</div><div class="kpi-value" style="color:var(--red)">${lostCount}</div></div>
        <div class="card kpi"><div class="kpi-top">Conversión visible</div><div class="kpi-value">${convRate}%</div></div>
      </div>

      <div class="filters">
        <select id="pf-prod" class="select" aria-label="Producto">
          <option value="">Todos los productos</option>
          ${st.settings.products.map(p => `<option value="${esc(p)}" ${pipeFilters.product === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
        </select>
        <select id="pf-temp" class="select" aria-label="Temperatura">
          <option value="">Toda temperatura</option>
          ${st.temperatures.map(t => `<option value="${t.id}" ${pipeFilters.temperatura === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
        </select>
        <select id="pf-owner" class="select" aria-label="Ejecutivo">
          <option value="">Todos los ejecutivos</option>
          ${assignees.map(u => `<option value="${u.id}" ${pipeFilters.ownerId === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
        </select>
        <button class="btn sm" id="pf-clear">Limpiar</button>
      </div>

      <div class="kanban-wrap">
        <div class="kanban">
          ${st.stages.map(stage => {
            const colLeads = leads.filter(l => l.etapa === stage.id);
            return `<div class="kanban-col" data-stage-col="${stage.id}">
              <div class="kanban-title">${esc(stage.label)} <span>${colLeads.length}</span></div>
              ${colLeads.map(l => {
                const owner = getUser(l.ownerId);
                return `<div class="lead-card" draggable="true" data-lead-card="${l.id}">
                  <div class="lead-card-title" data-open-lead="${l.id}">${esc(l.name)}</div>
                  <p>${esc(l.product)} · ${getChannel(l.channel).icon} ${esc(getChannel(l.channel).short)}</p>
                  <div class="tag-row">${tempBadge(l.temperatura)} ${probBadge(l.probabilidad)}</div>
                  ${l.lossReason ? `<div class="sub" style="color:#b33f47;margin-top:5px">Motivo: ${esc(l.lossReason)}</div>` : ''}
                  <div class="lead-foot">
                    <span>${owner ? esc(owner.name.split(' ')[0] + ' ' + (owner.name.split(' ')[1]?.[0] || '') + '.') : 'Sin asignar'}</span>
                    <span>${esc(l.code)}</span>
                  </div>
                  <div class="lead-card-move">
                    <select data-move-lead="${l.id}" aria-label="Mover etapa de ${esc(l.name)}">
                      ${st.stages.map(opt => `<option value="${opt.id}" ${opt.id === l.etapa ? 'selected' : ''}>${esc(opt.label)}</option>`).join('')}
                    </select>
                  </div>
                </div>`;
              }).join('')}
            </div>`;
          }).join('')}
        </div>
      </div>
    `;

    const rerender = () => renderPipeline(container);
    container.querySelector('#pip-new').addEventListener('click', () => openLeadFormModal(null, rerender));
    container.querySelector('#pf-prod').addEventListener('change', e => { pipeFilters.product = e.target.value; rerender(); });
    container.querySelector('#pf-temp').addEventListener('change', e => { pipeFilters.temperatura = e.target.value; rerender(); });
    container.querySelector('#pf-owner').addEventListener('change', e => { pipeFilters.ownerId = e.target.value; rerender(); });
    container.querySelector('#pf-clear').addEventListener('click', () => {
      pipeFilters.product = ''; pipeFilters.temperatura = ''; pipeFilters.ownerId = ''; rerender();
    });

    container.querySelectorAll('[data-open-lead]').forEach(el => el.addEventListener('click', () => openLeadDrawer(el.dataset.openLead)));
    container.querySelectorAll('[data-move-lead]').forEach(sel => sel.addEventListener('change', () => {
      openStageChangeModal(sel.dataset.moveLead, sel.value, rerender);
    }));

    // Drag and Drop
    let draggedId = null;
    container.querySelectorAll('[data-lead-card]').forEach(card => {
      card.addEventListener('dragstart', () => {
        draggedId = card.dataset.leadCard;
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        container.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
      });
    });
    container.querySelectorAll('[data-stage-col]').forEach(col => {
      col.addEventListener('dragover', e => {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('drag-over');
        if (!draggedId) return;
        const lead = CRM.utils.getLead(draggedId);
        const targetStage = col.dataset.stageCol;
        if (lead && lead.etapa !== targetStage) {
          openStageChangeModal(draggedId, targetStage, rerender);
        }
        draggedId = null;
      });
    });
  };
})(window.ConectaCRM);
