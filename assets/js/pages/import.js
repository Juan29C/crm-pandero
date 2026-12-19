/* Conecta CRM — Módulo Importación Excel/CSV (5 pasos, local, sin servidor) */
window.ConectaCRM = window.ConectaCRM || {};
window.ConectaCRM.pages = window.ConectaCRM.pages || {};

(function (CRM) {
  'use strict';

  const sampleHeaders = ['Nombre completo', 'Celular', 'Correo', 'Producto', 'Temperatura inicial', 'Ciudad', 'Observación'];
  const sampleRows = [
    ['Mateo Paredes Demo', '900 101 001', 'mateo.duplicado@ejemplo.pe', 'Pandero Casa', 'Caliente', 'Trujillo', 'Teléfono coincide con María Rodríguez Demo'],
    ['Luciana Salazar Demo', '900 222 101', 'luciana.salazar@ejemplo.pe', 'Pandero Casa', 'Tibio', 'Lima', 'Interesada en asesoría de vivienda'],
    ['Tomás Aguilar Demo', '900 222 102', 'tomas.aguilar@ejemplo.pe', 'Pandero Auto', 'Frío', 'Arequipa', 'Base histórica 2025'],
    ['Inés Morales Demo', '900 12', 'correo-invalido', 'Pandero Casa', 'Tibio', 'Piura', 'Fila con teléfono y correo inválidos'],
    ['Sofía Medina Demo', '900 222 103', 'sofia.medina@ejemplo.pe', 'Pandero Auto', 'Caliente', 'Cusco', 'Solicitó información en feria'],
    ['Diego Castro Demo', '900 101 002', 'carlos.lopez@ejemplo.pe', 'Pandero Casa', 'Tibio', 'Arequipa', 'Coincide teléfono y correo con Carlos López Demo']
  ];

  const wizard = {
    step: 1,
    fileName: '',
    headers: [],
    rawRows: [],
    mapping: { name: 0, phone: 1, email: 2, product: 3, temperatura: 4, city: 5, notes: 6 },
    validated: [],
    result: null
  };

  function parseCsv(text) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim().length > 0);
    if (!lines.length) return { headers: [], rows: [] };
    const delim = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
    const splitLine = line => {
      const out = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = !inQ;
        else if (ch === delim && !inQ) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    };
    const headers = splitLine(lines[0]);
    const rows = lines.slice(1).map(splitLine);
    return { headers, rows };
  }

  function autoMap(headers) {
    const find = regex => headers.findIndex(h => regex.test(h.toLowerCase()));
    return {
      name: Math.max(0, find(/nombre|cliente|contacto/)),
      phone: find(/tel|cel|whats|movil|móvil|numero|número/),
      email: find(/correo|email|mail/),
      product: find(/prod|cert|interes|interés/),
      temperatura: find(/temp|clasif|estado/),
      city: find(/ciudad|sede|distrito/),
      notes: find(/obs|nota|coment/)
    };
  }

  function runValidation() {
    const { normalizePhone, isValidPhone, isValidEmail, findDuplicateLeads } = CRM.utils;
    wizard.validated = wizard.rawRows.map((row, idx) => {
      const get = col => (col >= 0 && row[col] != null ? String(row[col]).trim() : '');
      const name = get(wizard.mapping.name);
      const rawPhone = get(wizard.mapping.phone);
      const normPhone = normalizePhone(rawPhone);
      const email = get(wizard.mapping.email).toLowerCase();
      const product = get(wizard.mapping.product) || 'Pandero Casa';
      const tempRaw = get(wizard.mapping.temperatura).toLowerCase();
      const temperatura = /cal/.test(tempRaw) ? 'caliente' : /fr[ií]/.test(tempRaw) ? 'frio' : 'tibio';
      const city = get(wizard.mapping.city) || 'Lima';
      const notes = get(wizard.mapping.notes);

      const errors = [];
      if (!name) errors.push('Falta nombre');
      if (!isValidPhone(rawPhone)) errors.push('Teléfono inválido o incompleto');
      if (email && !isValidEmail(email)) errors.push('Correo inválido');

      const dups = (!errors.length || isValidPhone(rawPhone)) ? findDuplicateLeads({ phone: rawPhone, email }) : [];
      const match = dups.length ? dups[0] : null;
      const hasError = errors.length > 0;
      return {
        rowNum: idx + 2,
        name, rawPhone, phone: normPhone, email, product, temperatura, city, notes,
        consentimiento: 'pendiente',
        errors, hasError,
        matchId: match ? match.lead.id : '',
        matchName: match ? `${match.lead.name} (${match.lead.code})` : '',
        matchReason: match ? match.reasons.join(', ') : '',
        action: hasError ? 'skip' : (match ? 'skip' : 'create')
      };
    });
  }

  CRM.pages.import = function renderImport(container) {
    const st = CRM.store.getState();
    const { esc, exportCsv } = CRM.utils;
    const { toast, tempBadge } = CRM.ui;

    const steps = [
      { n: 1, t: 'Archivo', s: 'Seleccionar o demo' },
      { n: 2, t: 'Mapeo', s: 'Asignar columnas' },
      { n: 3, t: 'Validación', s: 'Teléfonos y errores' },
      { n: 4, t: 'Duplicados', s: 'Decisión manual' },
      { n: 5, t: 'Confirmar', s: 'Resumen final' }
    ];

    const validCount = wizard.validated.filter(r => !r.hasError).length;
    const errCount = wizard.validated.filter(r => r.hasError).length;
    const dupCount = wizard.validated.filter(r => !r.hasError && r.matchId).length;
    const toCreate = wizard.validated.filter(r => r.action === 'create' && !r.hasError).length;
    const toUpdate = wizard.validated.filter(r => r.action === 'update' && !r.hasError).length;
    const toSkip = wizard.validated.filter(r => r.action === 'skip' || r.hasError).length;

    let body = '';
    if (wizard.step === 1) {
      body = `
        <div class="grid two-col">
          <div class="card panel">
            <h3>1. Seleccionar archivo local o iniciar simulación</h3>
            <p>Puedes cargar un archivo <b>.csv</b> real (se lee únicamente en tu navegador, nunca se envía a ningún servidor) o iniciar una demostración con un archivo ficticio de ejemplo. Para <b>.xlsx</b>, esta maqueta ofrece simulación guiada.</p>
            <label class="upload-zone" for="imp-file" id="imp-drop">
              <div style="font-size:30px;color:var(--teal)">⇧</div>
              <strong>Arrastra tu archivo .csv / .xlsx aquí o haz clic</strong>
              <div class="sub">Base estimada del cliente: ~1,500 contactos · Lectura 100% local</div>
              <input id="imp-file" type="file" accept=".csv,.xlsx,.xls">
              <span class="btn primary" style="margin-top:12px">Seleccionar archivo</span>
            </label>
            <div class="callout orange" style="margin-top:14px">
              <b>⚠ Protección de consentimiento:</b> La presencia de un número en Excel <b>no equivale</b> a permiso para enviar mensajes promocionales. Todos los registros importados entran como <b>“Por confirmar”</b>.
            </div>
            <div class="actions" style="margin-top:14px">
              <button class="btn blue" id="imp-use-sample">▶ Usar archivo Excel ficticio de demostración (6 filas)</button>
              <button class="btn" id="imp-dl-template">↓ Descargar plantilla CSV</button>
            </div>
          </div>
          <div class="card panel">
            <h3>Historial reciente de lotes (demo)</h3>
            <p>Cada importación conserva origen, fecha, duplicados detectados y resumen de errores.</p>
            <div class="activity" style="padding:0">
              ${st.importHistory.map(h => `
                <div class="activity-item">
                  <div class="activity-symbol">⇧</div>
                  <div class="activity-text">
                    <b>${esc(h.fileName)}</b>
                    <small>${esc(h.date)} · ${h.totalRows} filas · ${h.imported} incorporadas · ${h.duplicates} duplicados · ${h.errors} errores</small>
                    <small>${esc(h.note || '')}</small>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (wizard.step === 2) {
      const fields = [
        ['name', 'Nombre y apellidos *'],
        ['phone', 'Teléfono / Celular *'],
        ['email', 'Correo electrónico'],
        ['product', 'Producto de interés'],
        ['temperatura', 'Temperatura inicial'],
        ['city', 'Ciudad'],
        ['notes', 'Observaciones']
      ];
      body = `
        <div class="card panel">
          <h3>2. Mapeo de columnas · ${esc(wizard.fileName)}</h3>
          <p>Relaciona las columnas detectadas (${wizard.headers.length}) con los campos de Conecta CRM. Se previsualizan ${wizard.rawRows.length} filas localmente.</p>
          <div class="form-grid" style="margin-bottom:16px">
            ${fields.map(([key, label]) => `
              <div class="field">
                <label for="map-${key}">${esc(label)}</label>
                <select id="map-${key}" class="select" data-map-key="${key}">
                  <option value="-1" ${wizard.mapping[key] < 0 ? 'selected' : ''}>— No importar —</option>
                  ${wizard.headers.map((h, i) => `<option value="${i}" ${wizard.mapping[key] === i ? 'selected' : ''}>Columna ${i + 1}: ${esc(h)}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
          <div class="actions">
            <button class="btn" id="imp-prev">← Volver</button>
            <button class="btn primary" id="imp-to-3">Validar registros →</button>
          </div>
        </div>
      `;
    } else if (wizard.step === 3) {
      body = `
        <div class="grid kpis">
          <div class="card kpi"><div class="kpi-top">Filas analizadas</div><div class="kpi-value">${wizard.validated.length}</div></div>
          <div class="card kpi"><div class="kpi-top">Filas válidas</div><div class="kpi-value" style="color:var(--green)">${validCount}</div></div>
          <div class="card kpi"><div class="kpi-top">Posibles duplicados</div><div class="kpi-value" style="color:var(--orange)">${dupCount}</div></div>
          <div class="card kpi"><div class="kpi-top">Filas con errores</div><div class="kpi-value" style="color:var(--red)">${errCount}</div></div>
        </div>
        <div class="card table-card">
          <div class="card-head">
            <div><h3>3. Validación y normalización de teléfonos</h3><p>Los teléfonos válidos se normalizan con código +51. Las filas con error se omiten automáticamente.</p></div>
            <button class="btn sm" id="imp-dl-errors" ${errCount ? '' : 'disabled'}>↓ Descargar reporte de errores</button>
          </div>
          <div class="table-scroll">
            <table class="table">
              <thead><tr><th>Fila</th><th>Nombre</th><th>Original</th><th>Normalizado</th><th>Correo</th><th>Temp.</th><th>Estado</th></tr></thead>
              <tbody>
                ${wizard.validated.map(r => `<tr>
                  <td>#${r.rowNum}</td>
                  <td><b>${esc(r.name || '—')}</b></td>
                  <td>${esc(r.rawPhone || '—')}</td>
                  <td>${esc(r.phone || '—')}</td>
                  <td>${esc(r.email || '—')}</td>
                  <td>${tempBadge(r.temperatura)}</td>
                  <td>${r.hasError ? `<span class="pill red">${esc(r.errors.join(' · '))}</span>` : (r.matchId ? '<span class="pill orange">Posible duplicado</span>' : '<span class="pill green">Válida</span>')}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="table-foot">
            <button class="btn sm" id="imp-prev">← Ajustar mapeo</button>
            <button class="btn sm primary" id="imp-to-4">Revisar duplicados →</button>
          </div>
        </div>
      `;
    } else if (wizard.step === 4) {
      const dups = wizard.validated.filter(r => !r.hasError && r.matchId);
      body = `
        <div class="card panel">
          <h3>4. Revisión manual de duplicados</h3>
          <p>Nunca sobrescribimos silenciosamente un registro existente. Decide qué hacer con cada coincidencia detectada por teléfono normalizado o correo.</p>
          ${dups.length ? `
            <div class="table-scroll">
              <table class="table">
                <thead><tr><th>Fila entrante</th><th>Coincide con</th><th>Motivo</th><th>Decisión</th></tr></thead>
                <tbody>
                  ${dups.map(r => {
                    const idx = wizard.validated.indexOf(r);
                    return `<tr>
                      <td><b>${esc(r.name)}</b><div class="sub">${esc(r.phone)} · ${esc(r.email || 'sin correo')}</div></td>
                      <td><b>${esc(r.matchName)}</b></td>
                      <td><span class="pill orange">${esc(r.matchReason)}</span></td>
                      <td>
                        <select class="select" data-dup-idx="${idx}" aria-label="Decisión para fila ${r.rowNum}">
                          <option value="skip" ${r.action === 'skip' ? 'selected' : ''}>Omitir fila (seguro)</option>
                          <option value="update" ${r.action === 'update' ? 'selected' : ''}>Actualizar solo campos vacíos</option>
                          <option value="create" ${r.action === 'create' ? 'selected' : ''}>Crear como nuevo registro</option>
                        </select>
                      </td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="callout green">No se encontraron duplicados contra la base actual del prototipo.</div>`}
          <div class="actions" style="margin-top:16px">
            <button class="btn" id="imp-prev">← Volver</button>
            <button class="btn primary" id="imp-to-5">Ir a confirmación →</button>
          </div>
        </div>
      `;
    } else if (wizard.step === 5) {
      if (wizard.result) {
        body = `
          <div class="card panel" style="text-align:center;padding:34px 20px">
            <div style="width:58px;height:58px;border-radius:50%;background:var(--green-soft);color:var(--green);display:grid;place-items:center;font-size:26px;margin:0 auto 12px">✓</div>
            <h3>Importación simulada completada</h3>
            <p style="max-width:480px;margin:0 auto 18px">Se actualizaron los datos locales del prototipo (no se envió información a ningún servidor). Todos los registros nuevos entraron con permiso <b>“Por confirmar”</b>.</p>
            <div class="grid kpis-3" style="max-width:540px;margin:0 auto 20px">
              <div class="card panel" style="box-shadow:none;background:#f8fafd"><b style="font-size:24px;color:var(--green)">${wizard.result.created}</b><div class="sub">Creados</div></div>
              <div class="card panel" style="box-shadow:none;background:#f8fafd"><b style="font-size:24px;color:var(--blue)">${wizard.result.updated}</b><div class="sub">Actualizados</div></div>
              <div class="card panel" style="box-shadow:none;background:#f8fafd"><b style="font-size:24px;color:var(--muted)">${wizard.result.skipped}</b><div class="sub">Omitidos</div></div>
            </div>
            <div class="actions" style="justify-content:center">
              <button class="btn" id="imp-restart">Nueva simulación</button>
              <button class="btn primary" id="imp-go-leads">Ver prospectos importados →</button>
            </div>
          </div>
        `;
      } else {
        body = `
          <div class="card panel">
            <h3>5. Resumen y confirmación de importación simulada</h3>
            <p>Archivo: <b>${esc(wizard.fileName)}</b>. Revisa los totales antes de incorporarlos al estado local del prototipo.</p>
            <div class="grid kpis-3" style="margin-bottom:16px">
              <div class="card panel" style="box-shadow:none;background:var(--green-soft)"><b style="font-size:24px;color:#146c4e">${toCreate}</b><div class="sub">Prospectos nuevos a crear</div></div>
              <div class="card panel" style="box-shadow:none;background:var(--blue-soft)"><b style="font-size:24px;color:#1a4d87">${toUpdate}</b><div class="sub">Coincidencias a complementar</div></div>
              <div class="card panel" style="box-shadow:none;background:#f1f5f9"><b style="font-size:24px;color:var(--muted)">${toSkip}</b><div class="sub">Filas omitidas (errores / duplicados)</div></div>
            </div>
            <div class="callout blue" style="margin-bottom:16px">
              Esta acción solo modifica los datos ficticios almacenados en tu navegador (<code>localStorage</code>). Puedes restablecerlos cuando quieras desde el menú lateral.
            </div>
            <div class="actions">
              <button class="btn" id="imp-prev">← Volver</button>
              <button class="btn primary" id="imp-commit">Confirmar importación simulada</button>
            </div>
          </div>
        `;
      }
    }

    container.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Carga inicial · Simulación local</div>
          <h1>Importar base Excel / CSV</h1>
          <div class="sub">Flujo guiado de 5 pasos: mapeo, validación, normalización, duplicados y confirmación.</div>
        </div>
        ${wizard.step > 1 ? `<button class="btn" id="imp-reset-top">Reiniciar asistente</button>` : ''}
      </div>
      <div class="stepper">
        ${steps.map(s => `<div class="step ${wizard.step === s.n ? 'active' : wizard.step > s.n ? 'done' : ''}">
          <div class="step-num">${wizard.step > s.n ? '✓' : s.n}</div>
          <div class="step-label"><b>${s.t}</b><small>${s.s}</small></div>
        </div>`).join('')}
      </div>
      ${body}
    `;

    const rerender = () => renderImport(container);
    const rt = container.querySelector('#imp-reset-top');
    if (rt) rt.addEventListener('click', () => { wizard.step = 1; wizard.result = null; rerender(); });
    const prev = container.querySelector('#imp-prev');
    if (prev) prev.addEventListener('click', () => { wizard.step--; rerender(); });

    // Step 1
    const dlTpl = container.querySelector('#imp-dl-template');
    if (dlTpl) dlTpl.addEventListener('click', () => {
      exportCsv('plantilla_conecta_crm_demo.csv', sampleHeaders, sampleRows.slice(0, 3));
      toast('Plantilla descargada', 'Usa datos ficticios para probar la lectura local.', 'success');
    });
    const useSample = container.querySelector('#imp-use-sample');
    if (useSample) useSample.addEventListener('click', () => {
      wizard.fileName = 'base_clientes_ejemplo_demo.xlsx';
      wizard.headers = sampleHeaders.slice();
      wizard.rawRows = sampleRows.map(r => r.slice());
      wizard.mapping = autoMap(wizard.headers);
      wizard.result = null;
      wizard.step = 2;
      rerender();
    });
    const fileInput = container.querySelector('#imp-file');
    if (fileInput) fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      if (/\.csv$/i.test(f.name)) {
        const reader = new FileReader();
        reader.onload = ev => {
          const parsed = parseCsv(String(ev.target.result || ''));
          if (!parsed.headers.length || !parsed.rows.length) {
            toast('Archivo vacío o no legible', 'Verifica que el CSV tenga encabezados y filas.', 'error');
            return;
          }
          wizard.fileName = f.name;
          wizard.headers = parsed.headers;
          wizard.rawRows = parsed.rows.slice(0, 100);
          wizard.mapping = autoMap(wizard.headers);
          wizard.result = null;
          wizard.step = 2;
          toast('CSV leído localmente', `${wizard.rawRows.length} filas detectadas (no subidas a servidor).`, 'success');
          rerender();
        };
        reader.readAsText(f, 'UTF-8');
      } else {
        wizard.fileName = f.name;
        wizard.headers = sampleHeaders.slice();
        wizard.rawRows = sampleRows.map(r => r.slice());
        wizard.mapping = autoMap(wizard.headers);
        wizard.result = null;
        wizard.step = 2;
        toast('Simulación para Excel', 'En esta maqueta sin backend, los archivos .xlsx usan filas de demostración.', 'warning');
        rerender();
      }
    });

    // Step 2
    container.querySelectorAll('[data-map-key]').forEach(sel => sel.addEventListener('change', () => {
      wizard.mapping[sel.dataset.mapKey] = Number(sel.value);
    }));
    const to3 = container.querySelector('#imp-to-3');
    if (to3) to3.addEventListener('click', () => {
      if (wizard.mapping.phone < 0) { toast('Mapeo incompleto', 'Asigna al menos la columna de teléfono.', 'warning'); return; }
      runValidation();
      wizard.step = 3;
      rerender();
    });

    // Step 3
    const dlErr = container.querySelector('#imp-dl-errors');
    if (dlErr) dlErr.addEventListener('click', () => {
      const errs = wizard.validated.filter(r => r.hasError);
      exportCsv('errores_importacion_demo.csv', ['Fila', 'Nombre', 'Teléfono', 'Correo', 'Errores'], errs.map(r => [r.rowNum, r.name, r.rawPhone, r.email, r.errors.join('; ')]));
      toast('Reporte de errores descargado', `${errs.length} fila(s) con error.`, 'info');
    });
    const to4 = container.querySelector('#imp-to-4');
    if (to4) to4.addEventListener('click', () => { wizard.step = 4; rerender(); });

    // Step 4
    container.querySelectorAll('[data-dup-idx]').forEach(sel => sel.addEventListener('change', () => {
      wizard.validated[Number(sel.dataset.dupIdx)].action = sel.value;
    }));
    const to5 = container.querySelector('#imp-to-5');
    if (to5) to5.addEventListener('click', () => { wizard.step = 5; rerender(); });

    // Step 5
    const commitBtn = container.querySelector('#imp-commit');
    if (commitBtn) commitBtn.addEventListener('click', () => {
      wizard.result = CRM.store.commitImport(wizard.validated, wizard.fileName);
      toast('Importación simulada lista', `${wizard.result.created} nuevos, ${wizard.result.updated} actualizados.`, 'success');
      rerender();
    });
    const restart = container.querySelector('#imp-restart');
    if (restart) restart.addEventListener('click', () => { wizard.step = 1; wizard.result = null; rerender(); });
    const goLeads = container.querySelector('#imp-go-leads');
    if (goLeads) goLeads.addEventListener('click', () => CRM.navigate('leads', { channel: 'excel' }));
  };
})(window.ConectaCRM);
