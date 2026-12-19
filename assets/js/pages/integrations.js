/* Conecta CRM — Módulo Integraciones (sin pedir tokens ni simular conexiones reales) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  CRM.pages.integrations = function renderIntegrations(container) {
    const st = CRM.store.getState();
    const { esc } = CRM.utils;
    const { openModal } = CRM.ui;

    const badgeClass = status => {
      if (status === 'simulado') return 'teal';
      if (status === 'pendiente') return 'orange';
      if (status === 'no_disponible') return 'red';
      return 'blue';
    };

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Conectividad futura · Sin conexiones reales</div>
          <h1>Integraciones</h1>
          <div class="sub">WhatsApp Business es la prioridad principal. Ninguna integración real ni solicitud de credenciales está activa en esta maqueta.</div>
        </div>
        <div class="actions">
          <button class="btn" id="int-arch">Ver nota técnica de arquitectura</button>
        </div>
      </div>

      <div class="callout blue" style="margin-bottom:16px">
        <b>Estado referencial:</b> Diferenciamos claramente entre <b>Conectado (simulado)</b>, <b>Planificado</b>, <b>Pendiente de credenciales</b> y <b>No disponible</b>. No se almacenan tokens ni secretos en este prototipo.
      </div>

      <div class="grid integration-grid">
        ${st.integrations.map(item => `
          <div class="card integration-card">
            <div class="integration-top">
              <div class="integration-logo">${item.icon}</div>
              <div style="min-width:0;flex:1">
                <b>${esc(item.name)}</b>
                <small>${esc(item.category)} · ${esc(item.priority)}</small>
              </div>
            </div>
            <div><span class="pill ${badgeClass(item.status)}">${esc(item.statusLabel)}</span></div>
            <p class="integration-desc">${esc(item.desc)}</p>
            <div class="setting-card-foot">
              <button class="btn xs" data-int-detail="${item.id}">Ver requisitos</button>
              <button class="btn xs" disabled title="Disponible en fase productiva">${item.status === 'simulado' ? 'Simulación activa' : 'Próximamente'}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelector('#int-arch').addEventListener('click', () => {
      openModal({
        title: 'Arquitectura futura de integraciones',
        subtitle: 'Referencia de docs/FUTURE_TECHNICAL_ARCHITECTURE.md',
        bodyHtml: `
          <ul style="margin:0;padding-left:18px;line-height:1.7;font-size:12.5px">
            <li><b>WhatsApp Business Platform:</b> Exclusivamente API oficial (Cloud API o BSP autorizado). Sin automatización no oficial de WhatsApp Web ni rotación de números.</li>
            <li><b>Meta (Instagram, Messenger, Lead Ads):</b> Webhooks verificados, permisos y revisión de app Meta.</li>
            <li><b>TikTok Lead Generation:</b> Integración separada orientada a captación de leads (no se promete mensajería bidireccional automática).</li>
            <li><b>Facebook Marketplace:</b> Requiere validación específica; no se promete lectura automática de conversaciones.</li>
            <li><b>Google Calendar y Outlook:</b> Conectores OAuth independientes con scopes mínimos.</li>
          </ul>
        `,
        footerHtml: `<button class="btn primary" data-modal-close>Cerrar</button>`
      });
    });

    container.querySelectorAll('[data-int-detail]').forEach(btn => btn.addEventListener('click', () => {
      const item = st.integrations.find(x => x.id === btn.dataset.intDetail);
      if (!item) return;
      openModal({
        title: item.name,
        subtitle: `${item.category} · Estado: ${item.statusLabel}`,
        size: 'sm',
        bodyHtml: `
          <p style="margin-top:0;line-height:1.6">${esc(item.desc)}</p>
          <div style="font-weight:700;font-size:12px;margin:12px 0 6px;color:var(--navy)">Requisitos previos a producción</div>
          <ul style="margin:0;padding-left:18px;line-height:1.7;font-size:12.5px">
            ${(item.reqs || []).map(r => `<li>${esc(r)}</li>`).join('')}
          </ul>
          <div class="callout orange" style="margin-top:14px">
            Esta maqueta no solicita tokens ni conecta cuentas reales.
          </div>
        `,
        footerHtml: `<button class="btn primary" data-modal-close>Entendido</button>`
      });
    }));
  };
})(window.ConectaCRM);
