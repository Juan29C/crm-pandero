/* Conecta CRM — Módulo Reportes dinámicos */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  CRM.pages.reports = function renderReports(container) {
    const st = CRM.store.getState();
    const { esc, getUser, getTeam, exportCsv } = CRM.utils;
    const { toast } = CRM.ui;

    const leads = st.leads;
    const byStage = st.stages.map(s => ({ ...s, count: leads.filter(l => l.etapa === s.id).length }));
    const maxStage = Math.max(1, ...byStage.map(s => s.count));

    const byTeam = st.teams.map(t => {
      const tl = leads.filter(l => l.teamId === t.id);
      const won = tl.filter(l => l.etapa === 'ganado').length;
      return { ...t, total: tl.length, won, conv: tl.length ? ((won / tl.length) * 100).toFixed(1) : '0.0' };
    });

    const byChannel = st.channels.map(ch => {
      const cl = leads.filter(l => l.channel === ch.id);
      const hot = cl.filter(l => l.temperatura === 'caliente').length;
      const won = cl.filter(l => l.etapa === 'ganado').length;
      return { ...ch, total: cl.length, hot, won };
    }).sort((a, b) => b.total - a.total);

    const apDone = st.appointments.filter(a => a.status === 'realizada').length;
    const apNoShow = st.appointments.filter(a => a.status === 'no_asistio').length;
    const apCancel = st.appointments.filter(a => a.status === 'cancelada').length;
    const tkDone = st.tasks.filter(t => t.status === 'completada').length;
    const tkOver = st.tasks.filter(t => t.status === 'vencida').length;

    const topExecs = st.users.filter(u => u.role === 'ejecutivo' || u.role === 'supervisor').map(u => {
      const ul = leads.filter(l => l.ownerId === u.id);
      const won = ul.filter(l => l.etapa === 'ganado').length;
      return { u, assigned: ul.length, won, conv: ul.length ? ((won / ul.length) * 100).toFixed(1) : '0.0' };
    }).filter(x => x.assigned > 0).sort((a, b) => b.assigned - a.assigned).slice(0, 8);

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Inteligencia comercial · Datos demostrativos</div>
          <h1>Reportes y rendimiento</h1>
          <div class="sub">Indicadores calculados en vivo sobre los datos locales del prototipo.</div>
        </div>
        <div class="actions">
          <button class="btn primary" id="rep-export">↓ Exportar reporte CSV</button>
        </div>
      </div>

      <div class="grid kpis">
        <div class="card kpi"><div class="kpi-top">1ra respuesta prom. (simulado)</div><div class="kpi-value">4m 18s</div><div class="trend"><span>Objetivo ref.: 5 min</span></div></div>
        <div class="card kpi"><div class="kpi-top">Citas realizadas / no asistió</div><div class="kpi-value">${apDone} / ${apNoShow}</div><div class="sub">${apCancel} canceladas</div></div>
        <div class="card kpi"><div class="kpi-top">Tareas completadas / vencidas</div><div class="kpi-value">${tkDone} / ${tkOver}</div></div>
        <div class="card kpi"><div class="kpi-top">Prospectos recuperables</div><div class="kpi-value">${leads.filter(l => l.etapa === 'seguimiento' && l.consentimiento !== 'baja').length}</div></div>
      </div>

      <div class="grid two-col-eq" style="margin-bottom:16px">
        <div class="card panel">
          <h3>Distribución por etapa del embudo</h3>
          <p>Refleja inmediatamente cualquier movimiento realizado en Kanban o Ficha 360°.</p>
          ${byStage.map(s => `<div class="source-row">
            <div class="source-info">
              <div style="display:flex;justify-content:space-between"><b>${esc(s.label)}</b><span class="source-num">${s.count}</span></div>
              <div class="bar"><span style="width:${Math.round((s.count / maxStage) * 100)}%;background:${s.color === 'green' ? 'var(--green)' : s.color === 'red' ? 'var(--red)' : s.color === 'orange' ? 'var(--orange)' : 'var(--blue)'}"></span></div>
            </div>
          </div>`).join('')}
        </div>

        <div class="card panel">
          <h3>Conversión por equipo</h3>
          <p>Resumen de los 4 equipos configurados para la operación de 50 usuarios.</p>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Equipo</th><th>Prospectos</th><th>Ganados</th><th>Conversión</th></tr></thead>
              <tbody>
                ${byTeam.map(t => `<tr>
                  <td><b>${esc(t.name)}</b><div class="sub">${esc(t.sede)}</div></td>
                  <td>${t.total}</td>
                  <td>${t.won}</td>
                  <td><span class="pill ${Number(t.conv) > 0 ? 'green' : 'muted'}">${t.conv}%</span></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <h3 style="margin-top:18px">Prospectos por canal / origen</h3>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Canal</th><th>Total</th><th>Calientes</th><th>Ganados</th></tr></thead>
              <tbody>
                ${byChannel.map(c => `<tr><td>${c.icon} ${esc(c.short)}</td><td>${c.total}</td><td>${c.hot}</td><td>${c.won}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card table-card">
        <div class="card-head"><div><h3>Actividad por ejecutivo (top con carga en demo)</h3><p>Basado en prospectos asignados actualmente</p></div></div>
        <div class="table-scroll">
          <table class="table">
            <thead><tr><th>Ejecutivo</th><th>Equipo</th><th>Rol</th><th>Asignados (demo)</th><th>Ganados</th><th>Conversión</th></tr></thead>
            <tbody>
              ${topExecs.map(x => `<tr>
                <td><b>${esc(x.u.name)}</b></td>
                <td>${esc(getTeam(x.u.teamId)?.name || '—')}</td>
                <td><span class="pill muted">${esc(x.u.role)}</span></td>
                <td>${x.assigned}</td>
                <td>${x.won}</td>
                <td><span class="pill ${Number(x.conv) > 0 ? 'green' : 'blue'}">${x.conv}%</span></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#rep-export').addEventListener('click', () => {
      exportCsv(
        'conecta_crm_reporte_ejecutivos_demo.csv',
        ['Ejecutivo', 'Equipo', 'Rol', 'Asignados_Demo', 'Ganados_Demo', 'Conversion_%'],
        topExecs.map(x => [x.u.name, getTeam(x.u.teamId)?.name || '', x.u.role, x.assigned, x.won, x.conv])
      );
      toast('Reporte exportado', 'CSV generado localmente.', 'success');
    });
  };
})(window.ConectaCRM);
