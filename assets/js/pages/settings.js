/* Conecta CRM — Módulo Configuración */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  let activeTab = 'general';

  CRM.pages.settings = function renderSettings(container) {
    const st = CRM.store.getState();
    const cfg = st.settings;
    const { esc, formatPhone } = CRM.utils;
    const { toast, confirmDialog } = CRM.ui;

    let tabHtml = '';
    if (activeTab === 'general') {
      tabHtml = `
        <div class="card panel">
          <h3>Datos de la organización y horarios</h3>
          <p>Estos parámetros se aplican de forma configurable dentro del prototipo.</p>
          <div class="form-grid" style="max-width:720px">
            <div class="field full"><label for="cfg-org">Nombre del entorno</label><input id="cfg-org" class="input" value="${esc(cfg.orgName)}"></div>
            <div class="field"><label for="cfg-tz">Zona horaria</label><select id="cfg-tz" class="select"><option value="America/Lima" ${cfg.timezone === 'America/Lima' ? 'selected' : ''}>America/Lima (UTC-5)</option></select></div>
            <div class="field"><label for="cfg-cc">Prefijo telefónico</label><input id="cfg-cc" class="input" value="${esc(cfg.countryCode)}"></div>
            <div class="field"><label for="cfg-start">Horario inicio</label><input id="cfg-start" type="time" class="input" value="${esc(cfg.businessHoursStart)}"></div>
            <div class="field"><label for="cfg-end">Horario fin</label><input id="cfg-end" type="time" class="input" value="${esc(cfg.businessHoursEnd)}"></div>
            <div class="field"><label for="cfg-sla">SLA primera respuesta (min)</label><input id="cfg-sla" type="number" min="1" class="input" value="${esc(cfg.slaFirstResponseMin)}"></div>
            <div class="field"><label for="cfg-rule">Regla de asignación</label>
              <select id="cfg-rule" class="select">
                <option value="menor_carga" ${cfg.assignmentRule === 'menor_carga' ? 'selected' : ''}>Menor carga disponible</option>
                <option value="rotacion" ${cfg.assignmentRule === 'rotacion' ? 'selected' : ''}>Rotación equitativa</option>
                <option value="manual" ${cfg.assignmentRule === 'manual' ? 'selected' : ''}>Manual por supervisor</option>
              </select>
            </div>
            <div class="field full"><label class="checkbox-row"><input id="cfg-loss" type="checkbox" ${cfg.requireLossReason ? 'checked' : ''}> Exigir motivo al marcar un prospecto como Perdido</label></div>
            <div class="field full"><label class="checkbox-row"><input id="cfg-consent" type="checkbox" ${cfg.requireConsentForCampaigns ? 'checked' : ''}> Excluir contactos sin permiso verificado en campañas</label></div>
          </div>
          <div class="actions" style="margin-top:16px">
            <button class="btn primary" id="cfg-save-general">Guardar cambios</button>
          </div>
        </div>
      `;
    } else if (activeTab === 'catalogos') {
      tabHtml = `
        <div class="grid two-col-eq">
          <div class="card panel">
            <h3>Catálogo de productos</h3>
            <p>Sin precios ni cuotas inventadas. Configura los productos de referencia.</p>
            <div class="tag-row" style="margin-bottom:12px">
              ${cfg.products.map(p => `<span class="pill blue">${esc(p)}</span>`).join('')}
            </div>
            <div style="display:flex;gap:8px">
              <input id="cfg-new-prod" class="input" style="flex:1" placeholder="Nuevo producto...">
              <button class="btn sm primary" id="cfg-add-prod">Añadir</button>
            </div>
          </div>
          <div class="card panel">
            <h3>Etiquetas configurables</h3>
            <p>Disponibles en la Ficha 360° de cada prospecto.</p>
            <div class="tag-row" style="margin-bottom:12px">
              ${cfg.tags.map(t => `<span class="pill teal">${esc(t)} <button type="button" data-rm-tag="${esc(t)}" style="color:inherit;font-weight:800;padding:0 2px" aria-label="Eliminar etiqueta ${esc(t)}">×</button></span>`).join('')}
            </div>
            <div style="display:flex;gap:8px">
              <input id="cfg-new-tag" class="input" style="flex:1" placeholder="Nueva etiqueta...">
              <button class="btn sm primary" id="cfg-add-tag">Añadir</button>
            </div>
          </div>
        </div>
        <div class="card panel" style="margin-top:16px">
          <h3>Etapas del embudo comercial (${st.stages.length})</h3>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Orden</th><th>Etapa</th><th>Descripción</th></tr></thead>
              <tbody>
                ${st.stages.map((s, i) => `<tr><td>${i + 1}</td><td><span class="pill ${s.color}">${esc(s.label)}</span></td><td>${esc(s.desc)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'supresion') {
      tabHtml = `
        <div class="card panel">
          <h3>Lista de supresión y exclusiones</h3>
          <p>Contactos que solicitaron baja o no desean recibir comunicaciones promocionales. Se excluyen automáticamente en Campañas.</p>
          <div class="form-grid" style="margin-bottom:14px;grid-template-columns:1fr 1fr 1fr auto;align-items:end">
            <div class="field"><label for="sup-phone">Teléfono</label><input id="sup-phone" class="input" placeholder="900 123 456"></div>
            <div class="field"><label for="sup-name">Nombre (opcional)</label><input id="sup-name" class="input" placeholder="Nombre ficticio"></div>
            <div class="field"><label for="sup-reason">Motivo</label><input id="sup-reason" class="input" placeholder="Solicitud de baja"></div>
            <button class="btn primary" id="sup-add">Agregar exclusión</button>
          </div>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Teléfono</th><th>Contacto</th><th>Motivo</th><th>Fecha</th><th></th></tr></thead>
              <tbody>
                ${cfg.suppressionList.map(s => `<tr>
                  <td><b>${esc(formatPhone(s.phone))}</b></td>
                  <td>${esc(s.name)}</td>
                  <td>${esc(s.reason)}</td>
                  <td>${esc(s.date)}</td>
                  <td><button class="btn xs danger" data-sup-rm="${esc(s.phone)}">Quitar</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'ia') {
      tabHtml = `
        <div class="card panel">
          <h3>Límites y gobernanza de IA asistencial</h3>
          <p>${esc(cfg.aiGuardrails.disclaimer)}</p>
          <div class="callout green" style="margin-bottom:12px">✓ Envío automático de mensajes: <b>Deshabilitado permanentemente en este prototipo</b></div>
          <div class="callout green" style="margin-bottom:12px">✓ Cambio automático de temperatura/probabilidad: <b>Deshabilitado (requiere aprobación humana)</b></div>
          <div class="callout blue">✓ Los pendientes de validación comercial con el cliente se mantienen configurables antes de conectar un modelo real.</div>
        </div>
        <div class="card panel" style="margin-top:16px">
          <h3>Datos de demostración</h3>
          <p>Todos tus cambios se guardan en el navegador mediante <code>localStorage</code>. Usa esta opción para restaurar el escenario inicial de presentación.</p>
          <button class="btn danger" id="cfg-reset-demo">↺ Restablecer datos de demostración</button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Administración</div>
          <h1>Configuración</h1>
          <div class="sub">Catálogos, etiquetas, horarios, lista de supresión y parámetros del entorno de validación.</div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${activeTab === 'general' ? 'active' : ''}" data-cfg-tab="general">General y horarios</button>
        <button class="tab-btn ${activeTab === 'catalogos' ? 'active' : ''}" data-cfg-tab="catalogos">Productos, etiquetas y etapas</button>
        <button class="tab-btn ${activeTab === 'supresion' ? 'active' : ''}" data-cfg-tab="supresion">Exclusiones y supresión</button>
        <button class="tab-btn ${activeTab === 'ia' ? 'active' : ''}" data-cfg-tab="ia">IA y datos demo</button>
      </div>

      ${tabHtml}
    `;

    const rerender = () => renderSettings(container);
    container.querySelectorAll('[data-cfg-tab]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.cfgTab; rerender(); }));

    const saveGen = container.querySelector('#cfg-save-general');
    if (saveGen) saveGen.addEventListener('click', () => {
      CRM.store.updateSettings({
        orgName: container.querySelector('#cfg-org').value.trim(),
        countryCode: container.querySelector('#cfg-cc').value.trim() || '+51',
        businessHoursStart: container.querySelector('#cfg-start').value,
        businessHoursEnd: container.querySelector('#cfg-end').value,
        slaFirstResponseMin: Number(container.querySelector('#cfg-sla').value) || 5,
        assignmentRule: container.querySelector('#cfg-rule').value,
        requireLossReason: container.querySelector('#cfg-loss').checked,
        requireConsentForCampaigns: container.querySelector('#cfg-consent').checked
      });
      toast('Configuración guardada', 'Cambios aplicados en almacenamiento local.', 'success');
    });

    const addProd = container.querySelector('#cfg-add-prod');
    if (addProd) addProd.addEventListener('click', () => {
      const val = container.querySelector('#cfg-new-prod').value;
      if (CRM.store.addProduct(val)) { toast('Producto añadido', val, 'success'); rerender(); }
    });
    const addTag = container.querySelector('#cfg-add-tag');
    if (addTag) addTag.addEventListener('click', () => {
      const val = container.querySelector('#cfg-new-tag').value;
      if (CRM.store.addTag(val)) { toast('Etiqueta añadida', val, 'success'); rerender(); }
    });
    container.querySelectorAll('[data-rm-tag]').forEach(b => b.addEventListener('click', () => {
      CRM.store.removeTag(b.dataset.rmTag); rerender();
    }));

    const supAdd = container.querySelector('#sup-add');
    if (supAdd) supAdd.addEventListener('click', () => {
      const phone = container.querySelector('#sup-phone').value;
      if (!CRM.utils.isValidPhone(phone)) { toast('Teléfono inválido', '', 'error'); return; }
      CRM.store.addSuppression({
        phone,
        name: container.querySelector('#sup-name').value.trim(),
        reason: container.querySelector('#sup-reason').value.trim()
      });
      toast('Contacto excluido', 'No se incluirá en campañas simuladas.', 'success');
      rerender();
    });
    container.querySelectorAll('[data-sup-rm]').forEach(b => b.addEventListener('click', () => {
      CRM.store.removeSuppression(b.dataset.supRm); rerender();
    }));

    const rst = container.querySelector('#cfg-reset-demo');
    if (rst) rst.addEventListener('click', () => {
      confirmDialog({
        title: '¿Restablecer datos de demostración?',
        message: 'Se borrarán los cambios locales guardados y se volverán a cargar los datos ficticios iniciales.',
        confirmText: 'Restablecer ahora',
        danger: true,
        onConfirm() {
          CRM.store.resetDemoData();
          toast('Datos restablecidos', 'Entorno demo reiniciado.', 'success');
          rerender();
        }
      });
    });
  };
})(window.ConectaCRM);
