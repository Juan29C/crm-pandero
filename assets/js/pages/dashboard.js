/* Conecta CRM — Módulo Dashboard gerencial */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  let period = '7d';

  CRM.pages.dashboard = function renderDashboard(container) {
    const st = CRM.store.getState();
    const { esc, getUser, getChannel, formatShortDate, exportCsv } = CRM.utils;
    const { tempBadge, probBadge, stageBadge, avatar, openLeadFormModal, openLeadDrawer, toast } = CRM.ui;

    const leads = st.leads;
    const hotCount = leads.filter(l => l.temperatura === 'caliente').length;
    const warmCount = leads.filter(l => l.temperatura === 'tibio').length;
    const coldCount = leads.filter(l => l.temperatura === 'frio').length;
    const pendingAttention = st.conversations.filter(c => c.status === 'abierta' && c.unread > 0).length + leads.filter(l => !l.ownerId).length;
    const overdueTasks = st.tasks.filter(t => t.status === 'vencida').length;
    const upcomingTasks = st.tasks.filter(t => t.status === 'pendiente' || t.status === 'en_progreso').length;
    const todayAppts = st.appointments.filter(a => a.date === '2026-12-18' && a.status !== 'cancelada').length;
    const upcomingAppts = st.appointments.filter(a => a.date >= '2026-12-18' && (a.status === 'programada' || a.status === 'confirmada')).length;
    const activeUsers = st.users.filter(u => u.active).length;

    const channelStats = st.channels.map(ch => ({
      ...ch,
      count: leads.filter(l => l.channel === ch.id).length
    })).sort((a, b) => b.count - a.count);
    const maxCh = Math.max(1, ...channelStats.map(c => c.count));

    const chartLabels = period === '7d'
      ? ['Sáb 12', 'Dom 13', 'Lun 14', 'Mar 15', 'Mié 16', 'Jue 17', 'Vie 18']
      : ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Actual'];
    const leadSeries = period === '7d' ? [22, 18, 34, 41, 36, 48, 52] : [160, 185, 204, 198, 228, 241, 284];
    const convSeries = period === '7d' ? [4, 3, 7, 9, 8, 12, 14] : [18, 22, 26, 25, 31, 34, 39];
    const maxY = period === '7d' ? 60 : 300;
    const pts = arr => arr.map((v, i) => {
      const x = 40 + i * (590 / (arr.length - 1));
      const y = 175 - (v / maxY) * 150;
      return [Math.round(x), Math.round(y)];
    });
    const lp = pts(leadSeries);
    const cp = pts(convSeries);
    const linePath = arr => arr.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]} ${p[1]}`).join(' ');
    const areaPath = `${linePath(lp)} L${lp[lp.length - 1][0]} 175 L${lp[0][0]} 175 Z`;

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Resumen gerencial · Datos de demostración</div>
          <h1>¡Buenos días, ${esc(CRM.utils.getUser(st.currentUserId)?.name.split(' ')[0] || 'Juan')}!</h1>
          <div class="sub">Operación comercial demostrativa · ${activeUsers} de ${st.users.length} usuarios activos · Base total simulada: ${st.baseTotalSimulada.toLocaleString('es-PE')} contactos (${leads.length} detallados en prototipo).</div>
        </div>
        <div class="actions">
          <button class="btn" id="dash-demo-guide">▶ Recorrido demo</button>
          <button class="btn" id="dash-export">↓ Exportar resumen CSV</button>
          <button class="btn primary" id="dash-new-lead">＋ Nuevo prospecto</button>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi clickable" data-go="leads">
          <div class="kpi-top">Base total simulada <span class="kpi-icon">♙</span></div>
          <div class="kpi-value">${st.baseTotalSimulada.toLocaleString('es-PE')}</div>
          <div class="trend"><span>${leads.length} prospectos interactivos</span></div>
        </div>
        <div class="card kpi clickable" data-go="inbox">
          <div class="kpi-top">Pendientes de atención <span class="kpi-icon orange">◷</span></div>
          <div class="kpi-value">${pendingAttention}</div>
          <div class="trend orange">● Mensajes sin leer / sin asignar</div>
        </div>
        <div class="card kpi clickable" data-go="agenda">
          <div class="kpi-top">Citas hoy / próximas <span class="kpi-icon green">▦</span></div>
          <div class="kpi-value">${todayAppts} <span style="font-size:15px;color:var(--muted);font-weight:600">/ ${upcomingAppts}</span></div>
          <div class="trend"><span>Agenda interna (demo)</span></div>
        </div>
        <div class="card kpi clickable" data-go="tasks">
          <div class="kpi-top">Seguimientos vencidos <span class="kpi-icon red">!</span></div>
          <div class="kpi-value" style="color:${overdueTasks ? 'var(--red)' : 'var(--navy)'}">${overdueTasks}</div>
          <div class="trend ${overdueTasks ? 'red' : ''}"><span>${upcomingTasks} pendientes próximos</span></div>
        </div>
      </div>

      <div class="grid kpis-3">
        <div class="card kpi clickable" data-filter-temp="caliente">
          <div class="kpi-top">Temperatura: Calientes <span class="pill green"><span class="dot-s"></span>Caliente</span></div>
          <div class="kpi-value">${hotCount}</div>
          <div class="sub">${Math.round((hotCount / Math.max(1, leads.length)) * 100)}% de los prospectos visibles</div>
        </div>
        <div class="card kpi clickable" data-filter-temp="tibio">
          <div class="kpi-top">Temperatura: Tibios <span class="pill orange"><span class="dot-s"></span>Tibio</span></div>
          <div class="kpi-value">${warmCount}</div>
          <div class="sub">${Math.round((warmCount / Math.max(1, leads.length)) * 100)}% de los prospectos visibles</div>
        </div>
        <div class="card kpi clickable" data-filter-temp="frio">
          <div class="kpi-top">Temperatura: Fríos <span class="pill muted"><span class="dot-s"></span>Frío</span></div>
          <div class="kpi-value">${coldCount}</div>
          <div class="sub">${Math.round((coldCount / Math.max(1, leads.length)) * 100)}% de los prospectos visibles</div>
        </div>
      </div>

      <div class="grid dashboard-grid">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Actividad comercial (simulada)</h3>
              <p>Prospectos recibidos y conversiones de referencia</p>
            </div>
            <select id="dash-period" class="select" aria-label="Periodo del gráfico">
              <option value="7d" ${period === '7d' ? 'selected' : ''}>Últimos 7 días</option>
              <option value="30d" ${period === '30d' ? 'selected' : ''}>Últimos 30 días</option>
            </select>
          </div>
          <div class="chart-wrap">
            <svg class="chart" viewBox="0 0 660 190" preserveAspectRatio="none" role="img" aria-label="Gráfico de actividad comercial simulada">
              <defs>
                <linearGradient id="dashArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stop-color="#16AA9D" stop-opacity=".22"/>
                  <stop offset="1" stop-color="#16AA9D" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <g stroke="#edf1f5" stroke-width="1">
                <path d="M40 25H630M40 62H630M40 100H630M40 137H630M40 175H630"/>
              </g>
              <g fill="#7e8ea1" font-size="10">
                <text x="4" y="29">${maxY}</text>
                <text x="4" y="66">${Math.round(maxY * 0.75)}</text>
                <text x="4" y="104">${Math.round(maxY * 0.5)}</text>
                <text x="4" y="141">${Math.round(maxY * 0.25)}</text>
                <text x="16" y="178">0</text>
              </g>
              <path d="${areaPath}" fill="url(#dashArea)"/>
              <path d="${linePath(lp)}" fill="none" stroke="#16AA9D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="${linePath(cp)}" fill="none" stroke="#1762A5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <g fill="#16AA9D" stroke="#fff" stroke-width="2">
                ${lp.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join('')}
              </g>
              <g fill="#1762A5" stroke="#fff" stroke-width="2">
                ${cp.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5"/>`).join('')}
              </g>
            </svg>
            <div class="chart-labels">${chartLabels.map(l => `<span>${l}</span>`).join('')}</div>
          </div>
          <div class="legend">
            <span><i style="background:#16AA9D"></i>Prospectos</span>
            <span><i style="background:#1762A5"></i>Conversiones</span>
            <span style="margin-left:auto;font-size:10.5px">Métricas referenciales (demo)</span>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>Prospectos por canal</h3>
              <p>Haz clic para filtrar la base</p>
            </div>
            <button class="btn sm" data-go="reports">Ver reportes</button>
          </div>
          <div class="source-list">
            ${channelStats.map(c => {
              const pct = Math.round((c.count / Math.max(1, leads.length)) * 100);
              return `<div class="source-row clickable" data-filter-channel="${c.id}">
                <div class="source-ico" style="color:${c.color}">${c.icon}</div>
                <div class="source-info">
                  <b>${esc(c.label)}</b>
                  <small>${c.count} prospectos visibles</small>
                  <div class="bar"><span style="width:${Math.round((c.count / maxCh) * 100)}%;background:${c.color}"></span></div>
                </div>
                <div class="source-num">${pct}%</div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="grid bottom-grid">
        <div class="card table-card">
          <div class="card-head">
            <div>
              <h3>Prospectos recientes</h3>
              <p>Haz clic en cualquier fila para abrir su Ficha 360°</p>
            </div>
            <button class="btn sm" data-go="leads">Ver todos →</button>
          </div>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Prospecto</th><th>Canal</th><th>Temperatura</th><th>Probabilidad</th><th>Etapa</th><th>Ejecutivo</th></tr></thead>
              <tbody>
                ${leads.slice(0, 6).map(l => {
                  const owner = getUser(l.ownerId);
                  return `<tr class="clickable" data-open-lead="${l.id}">
                    <td><div class="person">${avatar(l.name)}<div><b>${esc(l.name)}</b><small>${esc(l.code)} · ${esc(l.product)}</small></div></div></td>
                    <td>${getChannel(l.channel).icon} ${esc(getChannel(l.channel).short)}</td>
                    <td>${tempBadge(l.temperatura)}</td>
                    <td>${probBadge(l.probabilidad)}</td>
                    <td>${stageBadge(l.etapa)}</td>
                    <td>${owner ? esc(owner.name.split(' ')[0] + ' ' + (owner.name.split(' ')[1]?.[0] || '') + '.') : '<span class="pill orange">Sin asignar</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>Actividad reciente</h3>
              <p>Actualizada en tiempo real con tus acciones</p>
            </div>
            <button class="btn sm" data-go="users">Equipo (${st.users.length})</button>
          </div>
          <div class="activity">
            ${st.activities.slice(0, 6).map(a => `
              <div class="activity-item">
                <div class="activity-symbol ${a.type === 'appt' ? 'blue' : a.type === 'compliance' ? 'red' : ''}">${a.type === 'chat' ? '▤' : a.type === 'lead' ? '＋' : a.type === 'appt' ? '▦' : a.type === 'import' ? '⇧' : a.type === 'compliance' ? '!' : '↗'}</div>
                <div class="activity-text">${a.text}<small>${esc(a.meta)}</small></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#dash-period').addEventListener('change', e => {
      period = e.target.value;
      renderDashboard(container);
    });
    container.querySelector('#dash-new-lead').addEventListener('click', () => openLeadFormModal(null, () => renderDashboard(container)));
    container.querySelector('#dash-demo-guide').addEventListener('click', () => CRM.openDemoGuide());
    container.querySelector('#dash-export').addEventListener('click', () => {
      exportCsv(
        'conecta_crm_resumen_demo.csv',
        ['Código', 'Nombre', 'Teléfono', 'Producto', 'Temperatura', 'Probabilidad', 'Etapa', 'Canal', 'Permiso'],
        leads.map(l => [l.code, l.name, l.phone, l.product, l.temperatura, l.probabilidad, l.etapa, l.channel, l.consentimiento])
      );
      toast('Exportación generada', 'Archivo CSV descargado localmente.', 'success');
    });
    container.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => CRM.navigate(el.dataset.go)));
    container.querySelectorAll('[data-filter-temp]').forEach(el => el.addEventListener('click', () => CRM.navigate('leads', { temperatura: el.dataset.filterTemp })));
    container.querySelectorAll('[data-filter-channel]').forEach(el => el.addEventListener('click', () => CRM.navigate('leads', { channel: el.dataset.filterChannel })));
    container.querySelectorAll('[data-open-lead]').forEach(el => el.addEventListener('click', () => openLeadDrawer(el.dataset.openLead)));
  };
})(window.ConectaCRM);
