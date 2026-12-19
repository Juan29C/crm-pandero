/* Conecta CRM — AppShell, router, búsqueda global, notificaciones y guía demo */
window.ConectaCRM = window.ConectaCRM || {};

(function (CRM) {
  'use strict';

  const NAV_LABELS = {
    dashboard: 'Dashboard',
    inbox: 'Bandeja omnicanal',
    leads: 'Prospectos',
    import: 'Importar base Excel',
    agenda: 'Agenda y citas',
    assistant: 'Asistente IA',
    pipeline: 'Embudo de ventas',
    tasks: 'Tareas y seguimientos',
    campaigns: 'Campañas y reactivación',
    reports: 'Reportes',
    integrations: 'Integraciones',
    automation: 'Automatizaciones',
    users: 'Usuarios y equipos',
    settings: 'Configuración'
  };

  let currentPage = 'dashboard';

  function updateSidebarBadges() {
    const st = CRM.store.getState();
    const unreadMsgs = st.conversations.filter(c => c.status === 'abierta').reduce((s, c) => s + (c.unread || 0), 0);
    const overdueTasks = st.tasks.filter(t => t.status === 'vencida').length;
    const inboxBadge = document.getElementById('badge-inbox');
    const tasksBadge = document.getElementById('badge-tasks');
    if (inboxBadge) {
      inboxBadge.textContent = unreadMsgs;
      inboxBadge.style.display = unreadMsgs > 0 ? '' : 'none';
    }
    if (tasksBadge) {
      tasksBadge.textContent = overdueTasks;
      tasksBadge.style.display = overdueTasks > 0 ? '' : 'none';
    }

    const unreadNotifs = st.notifications.filter(n => n.unread).length;
    const notifDot = document.getElementById('notif-dot');
    if (notifDot) {
      notifDot.textContent = unreadNotifs;
      notifDot.style.display = unreadNotifs > 0 ? 'grid' : 'none';
    }

    const user = CRM.utils.getUser(st.currentUserId);
    if (user) {
      const av = CRM.utils.initials(user.name);
      document.getElementById('sb-avatar').textContent = av;
      document.getElementById('tb-avatar').textContent = av;
      document.getElementById('sb-user-name').textContent = user.name;
      document.getElementById('sb-user-role').textContent = user.role[0].toUpperCase() + user.role.slice(1) + ' (vista demo)';
      const rs = document.getElementById('role-switcher');
      if (rs) rs.value = st.activeRoleView || 'administrador';
    }
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  }

  function navigate(pageId, params = {}) {
    if (!CRM.pages[pageId]) pageId = 'dashboard';
    currentPage = pageId;

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.page === pageId);
    });
    const crumb = document.getElementById('crumb-current');
    if (crumb) crumb.textContent = NAV_LABELS[pageId] || 'Dashboard';

    const container = document.getElementById('app-content');
    if (container) {
      CRM.pages[pageId](container, params);
    }
    updateSidebarBadges();
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openDemoGuide() {
    CRM.ui.openModal({
      title: 'Guía rápida de demostración (Flujos A–E)',
      subtitle: 'Recorrido sugerido para presentar y validar con el cliente',
      size: 'lg',
      bodyHtml: `
        <div class="callout teal" style="margin-bottom:14px">
          Todos los cambios que realices se guardan localmente en <code>localStorage</code> y se sincronizan entre módulos (Ficha 360°, Kanban, Bandeja, Agenda y Dashboard). Ningún envío es real.
        </div>
        <div class="activity" style="padding:0">
          <div class="activity-item">
            <div class="activity-symbol">A</div>
            <div class="activity-text"><b>Importar base Excel / CSV</b><small>Carga el archivo ficticio, revisa el mapeo, validación de teléfonos, duplicados manuales y confirma la importación.</small></div>
            <button class="btn xs primary" data-guide-go="import">Probar →</button>
          </div>
          <div class="activity-item">
            <div class="activity-symbol">B</div>
            <div class="activity-text"><b>Atender prospecto en Bandeja + IA</b><small>Selecciona un chat, edita/aprueba la sugerencia IA y envía un mensaje local con etiqueta “Simulación”.</small></div>
            <button class="btn xs primary" data-guide-go="inbox">Probar →</button>
          </div>
          <div class="activity-item">
            <div class="activity-symbol">C</div>
            <div class="activity-text"><b>Agenda, resultado y seguimiento</b><small>Crea una cita o registra resultado de una existente, genera una tarea vinculada y actualiza temperatura/probabilidad.</small></div>
            <button class="btn xs primary" data-guide-go="agenda">Probar →</button>
          </div>
          <div class="activity-item">
            <div class="activity-symbol">D</div>
            <div class="activity-text"><b>Supervisar equipo de 50 ejecutivos</b><small>Revisa carga de trabajo y distribuye equitativamente los prospectos sin asignar.</small></div>
            <button class="btn xs primary" data-guide-go="users">Probar →</button>
          </div>
          <div class="activity-item">
            <div class="activity-symbol">E</div>
            <div class="activity-text"><b>Campaña de reactivación segura</b><small>Filtra un segmento, observa cómo se excluyen bajas y contactos sin permiso, y simula la campaña.</small></div>
            <button class="btn xs primary" data-guide-go="campaigns">Probar →</button>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn primary" data-modal-close>Cerrar guía</button>`,
      onMount(wrap) {
        wrap.querySelectorAll('[data-guide-go]').forEach(btn => btn.addEventListener('click', () => {
          CRM.ui.closeModal();
          navigate(btn.dataset.guideGo);
        }));
      }
    });
  }

  function renderNotificationsPopover() {
    const pop = document.getElementById('notif-popover');
    if (!pop) return;
    const st = CRM.store.getState();
    const { esc } = CRM.utils;
    pop.innerHTML = `
      <div class="popover-head">
        <b>Notificaciones (demo)</b>
        <button class="btn xs ghost" id="notif-read-all">Marcar leídas</button>
      </div>
      <div class="popover-body">
        ${st.notifications.map(n => `
          <button type="button" class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${n.id}" data-notif-go="${n.targetPage}" data-notif-ref="${esc(n.refId || '')}">
            <div class="activity-symbol" style="width:26px;height:26px">${n.unread ? '•' : '✓'}</div>
            <div><b>${esc(n.title)}</b><small>${esc(n.detail)}</small><small>${esc(n.time)}</small></div>
          </button>
        `).join('')}
      </div>
    `;
    pop.querySelector('#notif-read-all').addEventListener('click', e => {
      e.stopPropagation();
      CRM.store.markAllNotificationsRead();
      renderNotificationsPopover();
    });
    pop.querySelectorAll('[data-notif-id]').forEach(btn => btn.addEventListener('click', () => {
      CRM.store.markNotificationRead(btn.dataset.notifId);
      pop.classList.remove('open');
      const params = btn.dataset.notifGo === 'inbox' && btn.dataset.notifRef ? { convId: btn.dataset.notifRef } : {};
      navigate(btn.dataset.notifGo, params);
    }));
  }

  function setupGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const results = document.getElementById('global-search-results');
    if (!input || !results) return;

    function runSearch() {
      const q = input.value.trim().toLowerCase();
      if (!q) { results.classList.remove('open'); results.innerHTML = ''; return; }
      const st = CRM.store.getState();
      const { esc, normalizePhone, formatPhone } = CRM.utils;
      const qNorm = q.replace(/\D/g, '');
      const leadHits = st.leads.filter(l =>
        l.name.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (qNorm && normalizePhone(l.phone).replace(/\D/g, '').includes(qNorm))
      ).slice(0, 5);
      const userHits = st.users.filter(u => u.name.toLowerCase().includes(q)).slice(0, 3);

      let html = '';
      if (leadHits.length) {
        html += `<div class="global-result-group">Prospectos (${leadHits.length})</div>`;
        html += leadHits.map(l => `<button type="button" class="global-result-item" data-gs-lead="${l.id}">
          ${CRM.ui.avatar(l.name)}
          <div><b>${esc(l.name)}</b><small>${esc(l.code)} · ${esc(formatPhone(l.phone))} · ${esc(CRM.utils.getStage(l.etapa).label)}</small></div>
        </button>`).join('');
      }
      if (userHits.length) {
        html += `<div class="global-result-group">Equipo (${userHits.length})</div>`;
        html += userHits.map(u => `<button type="button" class="global-result-item" data-gs-user="${u.id}">
          ${CRM.ui.avatar(u.name, 'blue')}
          <div><b>${esc(u.name)}</b><small>${esc(u.role)} · ${esc(CRM.utils.getTeam(u.teamId)?.name || '')}</small></div>
        </button>`).join('');
      }
      if (!html) {
        html = `<div style="padding:14px;text-align:center;color:var(--muted);font-size:12px">Sin coincidencias para “${esc(input.value)}”.</div>`;
      }
      results.innerHTML = html;
      results.classList.add('open');

      results.querySelectorAll('[data-gs-lead]').forEach(b => b.addEventListener('click', () => {
        results.classList.remove('open');
        input.value = '';
        CRM.ui.openLeadDrawer(b.dataset.gsLead);
      }));
      results.querySelectorAll('[data-gs-user]').forEach(b => b.addEventListener('click', () => {
        results.classList.remove('open');
        input.value = '';
        navigate('leads', { ownerId: b.dataset.gsUser });
      }));
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => { if (input.value.trim()) runSearch(); });
    document.addEventListener('click', e => {
      if (!e.target.closest('.global-search-wrap')) results.classList.remove('open');
      if (!e.target.closest('#notif-btn') && !e.target.closest('#notif-popover')) {
        document.getElementById('notif-popover')?.classList.remove('open');
      }
    });
  }

  function init() {
    // Sidebar nav
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.page));
    });

    // Mobile menu
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
      document.getElementById('sidebar')?.classList.toggle('open');
      document.getElementById('sidebar-backdrop')?.classList.toggle('open');
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

    // Role switcher (visual/demo)
    document.getElementById('role-switcher')?.addEventListener('change', e => {
      CRM.store.setRoleView(e.target.value);
      CRM.ui.toast('Vista de rol cambiada (demo)', `Simulando sesión como ${e.target.value}.`, 'info');
      navigate(currentPage);
    });

    // Reset demo data
    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
      CRM.ui.confirmDialog({
        title: '¿Restablecer datos de demostración?',
        message: 'Se restaurarán todos los prospectos, conversaciones, citas y tareas ficticias al estado inicial.',
        confirmText: 'Restablecer',
        danger: true,
        onConfirm() {
          CRM.store.resetDemoData();
          CRM.ui.toast('Datos restablecidos', 'El prototipo volvió al escenario inicial.', 'success');
          navigate('dashboard');
        }
      });
    });

    // Help / Demo guide
    document.getElementById('help-btn')?.addEventListener('click', openDemoGuide);

    // Notifications popover
    document.getElementById('notif-btn')?.addEventListener('click', e => {
      e.stopPropagation();
      const pop = document.getElementById('notif-popover');
      renderNotificationsPopover();
      pop.classList.toggle('open');
    });

    // Global search
    setupGlobalSearch();

    // React to store changes to keep header/sidebar badges always fresh
    CRM.store.subscribe(() => {
      updateSidebarBadges();
    });

    // Initial route
    navigate('dashboard');
  }

  CRM.navigate = navigate;
  CRM.openDemoGuide = openDemoGuide;
  document.addEventListener('DOMContentLoaded', init);
})(window.ConectaCRM);
