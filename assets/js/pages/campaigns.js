/* Conecta CRM — Módulo Campañas y reactivación (Simulación segura con filtro de consentimiento) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const seg = {
    name: 'Reactivación demostración',
    temperatura: 'tibio',
    product: '',
    etapa: '',
    channel: 'whatsapp',
    template: 'Hola {{nombre}}, retomamos tu consulta sobre {{producto}}. Si deseas recibir orientación general de un asesor, responde a este mensaje. Si prefieres no recibir más avisos, responde BAJA.'
  };

  CRM.pages.campaigns = function renderCampaigns(container) {
    const st = CRM.store.getState();
    const { esc, isSuppressed, formatPhone } = CRM.utils;
    const { tempBadge, consentBadge, channelBadge, toast, openLeadDrawer } = CRM.ui;

    const matchingAll = st.leads.filter(l => {
      if (seg.temperatura && l.temperatura !== seg.temperatura) return false;
      if (seg.product && l.product !== seg.product) return false;
      if (seg.etapa && l.etapa !== seg.etapa) return false;
      return true;
    });
    const eligible = matchingAll.filter(l => l.consentimiento === 'verificado' && !isSuppressed(l.phone));
    const excluded = matchingAll.filter(l => l.consentimiento !== 'verificado' || isSuppressed(l.phone));

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Reactivación y origen · Sin envíos reales</div>
          <h1>Campañas y segmentación</h1>
          <div class="sub">Segmenta audiencias, previsualiza destinatarios elegibles y excluye automáticamente contactos sin permiso o en lista de supresión.</div>
        </div>
        <div class="actions">
          <span class="pill orange">Simulación · No realiza envíos masivos</span>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">Campañas registradas</div><div class="kpi-value">${st.campaigns.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Segmento coincide</div><div class="kpi-value">${matchingAll.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Elegibles con permiso</div><div class="kpi-value" style="color:var(--green)">${eligible.length}</div></div>
        <div class="card kpi"><div class="kpi-top">Excluidos automáticamente</div><div class="kpi-value" style="color:var(--red)">${excluded.length}</div></div>
      </div>

      <div class="grid two-col" style="margin-bottom:16px">
        <div class="card panel">
          <h3>Constructor de segmento de reactivación</h3>
          <p>Solo se incluyen en la simulación contactos con <b>Permiso verificado</b> y fuera de la lista de supresión.</p>
          <div class="form-grid" style="margin-bottom:12px">
            <div class="field full"><label for="cp-name">Nombre de campaña (demo)</label><input id="cp-name" class="input" value="${esc(seg.name)}"></div>
            <div class="field">
              <label for="cp-temp">Temperatura</label>
              <select id="cp-temp" class="select">
                <option value="">Todas</option>
                ${st.temperatures.map(t => `<option value="${t.id}" ${seg.temperatura === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="cp-prod">Producto</label>
              <select id="cp-prod" class="select">
                <option value="">Todos</option>
                ${st.settings.products.map(p => `<option value="${esc(p)}" ${seg.product === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="cp-stage">Etapa</label>
              <select id="cp-stage" class="select">
                <option value="">Todas</option>
                ${st.stages.map(s => `<option value="${s.id}" ${seg.etapa === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="cp-ch">Canal de plantilla (ejemplo)</label>
              <select id="cp-ch" class="select">
                <option value="whatsapp" ${seg.channel === 'whatsapp' ? 'selected' : ''}>WhatsApp Business (plantilla futura)</option>
                <option value="instagram" ${seg.channel === 'instagram' ? 'selected' : ''}>Instagram (referencial)</option>
                <option value="facebook" ${seg.channel === 'facebook' ? 'selected' : ''}>Facebook (referencial)</option>
              </select>
            </div>
            <div class="field full">
              <label for="cp-tpl">Plantilla de ejemplo (no se envía)</label>
              <textarea id="cp-tpl" class="textarea">${esc(seg.template)}</textarea>
              <span class="hint">En producción, WhatsApp exige plantillas aprobadas por Meta fuera de la ventana de atención.</span>
            </div>
          </div>
          <div class="actions">
            <button class="btn primary" id="cp-simulate" ${eligible.length ? '' : 'disabled'}>▶ Simular campaña (${eligible.length} elegibles)</button>
          </div>
        </div>

        <div class="card panel">
          <h3>Previsualización de audiencia</h3>
          <p>Elegibles: <b style="color:var(--green)">${eligible.length}</b> · Excluidos por permiso o baja: <b style="color:var(--red)">${excluded.length}</b></p>
          <div style="max-height:280px;overflow-y:auto">
            ${matchingAll.length ? matchingAll.map(l => {
              const ok = l.consentimiento === 'verificado' && !isSuppressed(l.phone);
              return `<div class="activity-item" style="align-items:center">
                <div class="activity-symbol ${ok ? '' : 'red'}">${ok ? '✓' : '⊘'}</div>
                <div class="activity-text">
                  <button class="btn xs ghost" data-open-lead="${l.id}" style="padding:0;font-weight:700;color:var(--navy)">${esc(l.name)}</button>
                  <small>${esc(formatPhone(l.phone))} · ${tempBadge(l.temperatura)} ${consentBadge(l.consentimiento)}</small>
                </div>
                <span class="pill ${ok ? 'green' : 'red'}">${ok ? 'Incluido' : 'Excluido'}</span>
              </div>`;
            }).join('') : '<div class="sub">Ningún prospecto coincide con el filtro actual.</div>'}
          </div>
        </div>
      </div>

      <div class="card table-card">
        <div class="card-head"><div><h3>Campañas de captación y simulaciones</h3><p>Atribución de origen y resultados ficticios</p></div></div>
        <div class="table-scroll">
          <table class="table">
            <thead><tr><th>Campaña</th><th>Tipo</th><th>Canal</th><th>Producto</th><th>Leads atribuidos</th><th>Envíos simulados</th><th>Estado</th></tr></thead>
            <tbody>
              ${st.campaigns.map(c => `<tr>
                <td><b>${esc(c.name)}</b></td>
                <td><span class="pill ${c.type === 'reactivacion' ? 'orange' : 'blue'}">${c.type === 'reactivacion' ? 'Reactivación' : 'Captación'}</span></td>
                <td>${channelBadge(c.channel)}</td>
                <td>${esc(c.product)}</td>
                <td>${c.leadsAttributed}</td>
                <td>${c.simulatedSent}</td>
                <td><span class="pill ${c.status === 'activa' ? 'green' : c.status === 'simulada' ? 'teal' : 'muted'}">${esc(c.status)}</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const rerender = () => renderCampaigns(container);
    container.querySelector('#cp-name').addEventListener('input', e => seg.name = e.target.value);
    container.querySelector('#cp-tpl').addEventListener('input', e => seg.template = e.target.value);
    [['#cp-temp', 'temperatura'], ['#cp-prod', 'product'], ['#cp-stage', 'etapa'], ['#cp-ch', 'channel']].forEach(([sel, key]) => {
      container.querySelector(sel).addEventListener('change', e => { seg[key] = e.target.value; rerender(); });
    });
    container.querySelector('#cp-simulate').addEventListener('click', () => {
      if (!seg.name.trim()) { toast('Falta nombre', 'Escribe un nombre para la campaña simulada.', 'warning'); return; }
      CRM.store.createCampaign({
        name: seg.name,
        type: 'reactivacion',
        channel: seg.channel,
        product: seg.product || 'Mixto',
        status: 'simulada',
        simulatedSent: eligible.length,
        template: seg.template
      });
      toast('Campaña simulada registrada', `${eligible.length} incluidos, ${excluded.length} excluidos por permiso/baja. Sin envíos reales.`, 'success');
      rerender();
    });
    container.querySelectorAll('[data-open-lead]').forEach(b => b.addEventListener('click', () => openLeadDrawer(b.dataset.openLead)));
  };
})(window.ConectaCRM);
