/* Conecta CRM — Módulo Automatizaciones */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  CRM.pages.automation = function renderAutomation(container) {
    const st = CRM.store.getState();
    const { esc } = CRM.utils;
    const { openModal, closeModal, toast } = CRM.ui;

    const statusBadge = s => {
      if (s === 'activa') return '<span class="pill green">Activa (demo)</span>';
      if (s === 'borrador') return '<span class="pill orange">Borrador</span>';
      return '<span class="pill muted">Pausada</span>';
    };

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Reglas operativas · Simulación</div>
          <h1>Automatizaciones</h1>
          <div class="sub">Diseña y prueba reglas de asignación, alertas y recordatorios. Ninguna automatización envía mensajes reales ni modifica datos críticos sin control.</div>
        </div>
        <div class="actions">
          <button class="btn primary" id="au-new">＋ Nueva regla (demo)</button>
        </div>
      </div>

      <div class="card panel" style="margin-bottom:16px">
        <h3>Flujo comercial de referencia</h3>
        <div class="flow-strip" style="margin-top:8px">
          <span class="pill blue">Nuevo prospecto / mensaje</span><span class="flow-arrow">→</span>
          <span class="pill muted">Normalizar y verificar duplicados</span><span class="flow-arrow">→</span>
          <span class="pill orange">Sugerencia IA (revisión humana)</span><span class="flow-arrow">→</span>
          <span class="pill teal">Asignar ejecutivo disponible</span><span class="flow-arrow">→</span>
          <span class="pill green">Crear seguimiento</span>
        </div>
      </div>

      <div class="grid settings-grid">
        ${st.automations.map(a => `
          <div class="card setting-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
              <div class="kpi-icon">⚡</div>
              <button class="switch ${a.status === 'activa' ? 'on' : ''}" data-au-toggle="${a.id}" role="switch" aria-checked="${a.status === 'activa'}" aria-label="Activar o pausar ${esc(a.name)}"></button>
            </div>
            <h3>${esc(a.name)}</h3>
            <p>${esc(a.desc)}</p>
            <div class="sub"><b>Disparador:</b> ${esc(a.trigger)}</div>
            <div class="sub"><b>Acción:</b> ${esc(a.action)}</div>
            <div class="setting-card-foot">
              ${statusBadge(a.status)}
              <span class="sub">${a.runs} ejecuciones sim.</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const rerender = () => renderAutomation(container);
    container.querySelectorAll('[data-au-toggle]').forEach(btn => btn.addEventListener('click', () => {
      const a = CRM.store.toggleAutomation(btn.dataset.auToggle);
      toast('Regla actualizada', `"${a.name}" ahora está ${a.status}.`, 'info');
      rerender();
    }));

    container.querySelector('#au-new').addEventListener('click', () => {
      openModal({
        title: 'Nueva automatización (borrador)',
        size: 'sm',
        bodyHtml: `
          <div class="form-grid">
            <div class="field full"><label for="au-name">Nombre *</label><input id="au-name" class="input" placeholder="Ej. Alerta por prospecto caliente sin tarea"></div>
            <div class="field full"><label for="au-trig">Disparador *</label><input id="au-trig" class="input" placeholder="Ej. Prospecto pasa a Caliente"></div>
            <div class="field full"><label for="au-act">Acción *</label><input id="au-act" class="input" placeholder="Ej. Notificar al ejecutivo asignado"></div>
            <div class="field full"><label for="au-desc">Descripción</label><textarea id="au-desc" class="textarea"></textarea></div>
          </div>
        `,
        footerHtml: `<button class="btn" data-modal-close>Cancelar</button><button class="btn primary" id="au-save">Guardar borrador</button>`,
        onMount(wrap) {
          wrap.querySelector('#au-save').addEventListener('click', () => {
            const name = wrap.querySelector('#au-name').value.trim();
            const trigger = wrap.querySelector('#au-trig').value.trim();
            const action = wrap.querySelector('#au-act').value.trim();
            if (!name || !trigger || !action) { toast('Completa los campos obligatorios', '', 'warning'); return; }
            CRM.store.createAutomation({ name, trigger, action, desc: wrap.querySelector('#au-desc').value.trim(), status: 'borrador' });
            closeModal();
            toast('Borrador creado', name, 'success');
            rerender();
          });
        }
      });
    });
  };
})(window.ConectaCRM);
