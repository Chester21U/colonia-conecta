const CENTRO = [13.4833, -88.1833];
const CLAVE = 'coloniaConecta.v2';

const ROLES = {
  visitante: { nombre: 'Visitante', color: '#8AA4B8', desc: 'Solo información pública' },
  usuario: { nombre: 'Vecino', color: '#72C9E8', desc: 'Reporta, vota y emprende' },
  moderador: { nombre: 'Moderador', color: '#39BFD3', desc: 'Revisa y modera contenido' },
  administrador: { nombre: 'Administrador', color: '#247BA0', desc: 'Directiva de la ADESCO' },
  supervisor: { nombre: 'Supervisor', color: '#0B3D6B', desc: 'Revisa todo, solo lectura' }
};

const INFO_ROLES = [
  { rol: 'administrador', quien: 'Directiva de la ADESCO', items: ['Verifica y aprueba vecinos.', 'Publica comunicados, proyectos, alertas y eventos.', 'Cambia el estado de los reportes.', 'Suspende a quien rompe las normas.'] },
  { rol: 'moderador', quien: 'Voluntarios de comités', items: ['Revisa reportes y publicaciones.', 'Oculta contenido que rompe las normas.', 'Aprueba los emprendimientos nuevos.', 'Ve los reportes privados para la ADESCO.'] },
  { rol: 'usuario', quien: 'Vecinos y emprendedores', items: ['Crea y sigue sus reportes.', 'Apoya reportes de otros vecinos.', 'Vota en encuestas y confirma asistencia.', 'Publica su negocio en el catálogo.'] },
  { rol: 'supervisor', quien: 'Contraloría o asamblea', items: ['Consulta todos los reportes.', 'Revisa estadísticas en el panel.', 'Vigila que se cumplan las normas.', 'Solo lectura: no edita contenido.'] }
];

const PERMISOS = {
  ver: ['visitante', 'usuario', 'moderador', 'administrador', 'supervisor'],
  reportar: ['usuario'],
  apoyar: ['usuario'],
  votar: ['usuario'],
  emprender: ['usuario'],
  verAdesco: ['moderador', 'administrador', 'supervisor'],
  ocultar: ['moderador', 'administrador'],
  aprobarNegocio: ['moderador', 'administrador'],
  cambiarEstado: ['administrador'],
  publicar: ['administrador'],
  verificar: ['administrador'],
  panel: ['administrador', 'supervisor']
};

const FILAS_PERMISOS = [
  ['Ver comunicados, calendario y catálogo', 'ver'],
  ['Crear reportes con foto y ubicación', 'reportar'],
  ['Votar en encuestas y apoyar reportes', 'votar'],
  ['Publicar un emprendimiento', 'emprender'],
  ['Ver reportes enviados «Solo ADESCO»', 'verAdesco'],
  ['Ocultar contenido que rompe las normas', 'ocultar'],
  ['Aprobar emprendimientos', 'aprobarNegocio'],
  ['Cambiar el estado de los reportes', 'cambiarEstado'],
  ['Publicar comunicados y eventos', 'publicar'],
  ['Verificar y suspender vecinos', 'verificar'],
  ['Ver el panel de estadísticas', 'panel']
];

const MENSAJE_ROL = {
  visitante: 'Modo visitante: puedes ver la información pública.',
  usuario: 'Ahora eres vecino: crea reportes, vota y publica tu negocio.',
  moderador: 'Ahora eres moderador: revisa reportes y aprueba emprendimientos.',
  administrador: 'Ahora eres administrador: cambia estados, publica y verifica vecinos.',
  supervisor: 'Ahora eres supervisor: revisas todo en modo solo lectura.'
};

const ESTADOS = {
  recibido: { t: 'Recibido', c: 'info', color: '#247BA0' },
  proceso: { t: 'En proceso', c: 'warn', color: '#D98B0B' },
  solucionado: { t: 'Solucionado', c: 'ok', color: '#2E9E5B' }
};

const TIPOS = ['Alumbrado público', 'Calle dañada', 'Basura', 'Inseguridad', 'Agua potable', 'Otro'];
const CATS = ['Alimentos', 'Ropa', 'Belleza', 'Tecnología', 'Servicios'];
const TIPOS_POST = {
  comunicado: { t: 'Comunicado oficial', c: 'info' },
  proyecto: { t: 'Proyecto', c: 'ok' },
  alerta: { t: 'Alerta', c: 'alert' }
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ahora = () => new Date().toISOString();
const dias = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };
const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-SV', { day: 'numeric', month: 'short', year: 'numeric' });
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="Sí" role="img"><path d="M20 6 9 17l-5-5"/></svg>';

function semilla() {
  const c = CENTRO;
  return {
    v: 2,
    sesion: { rol: 'visitante', usuarioId: null },
    usuarios: [
      { id: 'u1', nombre: 'María López', tel: '7000-0001', dir: 'Pasaje 3, casa 12', verificado: true, suspendido: false, fecha: dias(-60) },
      { id: 'u2', nombre: 'José Martínez', tel: '7000-0002', dir: 'Pasaje 5, casa 4', verificado: true, suspendido: false, fecha: dias(-45) },
      { id: 'u3', nombre: 'Ana Rivera', tel: '7000-0003', dir: 'Pasaje 7, casa 9', verificado: false, suspendido: false, fecha: dias(-2) }
    ],
    reportes: [
      { id: 'r1', tipo: 'Alumbrado público', desc: 'La lámpara del pasaje 3 lleva una semana apagada y el pasaje queda muy oscuro.', dest: 'todos', estado: 'recibido', autor: 'u1', fecha: dias(-3), lat: c[0] + 0.0012, lng: c[1] - 0.0015, foto: null, video: null, apoyos: ['u2'], oculto: false, historial: [{ e: 'recibido', t: dias(-3) }] },
      { id: 'r2', tipo: 'Calle dañada', desc: 'Bache grande en la entrada del pasaje 5; los carros se suben a la acera para esquivarlo.', dest: 'todos', estado: 'proceso', autor: 'u2', fecha: dias(-10), lat: c[0] - 0.0009, lng: c[1] + 0.0011, foto: null, video: null, apoyos: ['u1', 'u3'], oculto: false, historial: [{ e: 'recibido', t: dias(-10) }, { e: 'proceso', t: dias(-6) }] },
      { id: 'r3', tipo: 'Basura', desc: 'Basura acumulada junto a la cancha después del fin de semana.', dest: 'todos', estado: 'solucionado', autor: 'u1', fecha: dias(-20), lat: c[0] + 0.0004, lng: c[1] + 0.0019, foto: null, video: null, apoyos: [], oculto: false, historial: [{ e: 'recibido', t: dias(-20) }, { e: 'proceso', t: dias(-18) }, { e: 'solucionado', t: dias(-15) }] },
      { id: 'r4', tipo: 'Inseguridad', desc: 'Por la noche hay poca iluminación y se reúnen personas desconocidas en la esquina del pasaje 7.', dest: 'adesco', estado: 'recibido', autor: 'u2', fecha: dias(-1), lat: c[0] - 0.0016, lng: c[1] - 0.0007, foto: null, video: null, apoyos: [], oculto: false, historial: [{ e: 'recibido', t: dias(-1) }] }
    ],
    posts: [
      { id: 'p1', tipo: 'comunicado', titulo: 'Reunión general de vecinos', texto: 'La directiva convoca a todos los vecinos a la reunión general para presentar el plan de trabajo y escuchar propuestas.', fecha: dias(-1), avance: 0 },
      { id: 'p2', tipo: 'proyecto', titulo: 'Mejora del alumbrado del pasaje principal', texto: 'Gestión con la alcaldía para cambiar las lámparas dañadas del pasaje principal.', fecha: dias(-12), avance: 40 },
      { id: 'p3', tipo: 'alerta', titulo: 'Corte de agua programado', texto: 'Se anunció un corte de agua en la zona. Almacena agua con anticipación y revisa los avisos.', fecha: dias(-2), avance: 0 }
    ],
    eventos: [
      { id: 'e1', titulo: 'Jornada de limpieza comunitaria', fecha: dias(6).slice(0, 10), hora: '07:00', lugar: 'Cancha de la colonia', asistentes: ['u2'] },
      { id: 'e2', titulo: 'Reunión general de vecinos', fecha: dias(13).slice(0, 10), hora: '18:00', lugar: 'Casa comunal', asistentes: [] },
      { id: 'e3', titulo: 'Torneo de fútbol juvenil', fecha: dias(20).slice(0, 10), hora: '15:00', lugar: 'Cancha de la colonia', asistentes: ['u3'] }
    ],
    encuesta: {
      pregunta: '¿Qué proyecto debería priorizar la ADESCO el próximo año?',
      opciones: [
        { t: 'Más alumbrado público', votos: ['u2'] },
        { t: 'Reparación de calles', votos: ['u3'] },
        { t: 'Mejoras a la cancha y zonas verdes', votos: [] },
        { t: 'Cámaras de seguridad', votos: [] }
      ]
    },
    negocios: [
      { id: 's1', nombre: 'Pupusería del pasaje', cat: 'Alimentos', desc: 'Pupusas de queso, revueltas y frijol con queso.', precio: '', promo: '', wa: '', ubic: 'Pasaje [N.º]', owner: 'u2', estado: 'aprobado' },
      { id: 's2', nombre: 'Salón de belleza', cat: 'Belleza', desc: 'Cortes, tintes y peinados para toda la familia.', precio: '', promo: '', wa: '', ubic: 'Calle principal', owner: 'u3', estado: 'aprobado' },
      { id: 's3', nombre: 'Reparación de celulares', cat: 'Tecnología', desc: 'Cambio de pantallas, baterías y puertos de carga.', precio: '', promo: '', wa: '', ubic: 'Pasaje [N.º]', owner: 'u2', estado: 'aprobado' },
      { id: 's4', nombre: 'Ropa y accesorios', cat: 'Ropa', desc: 'Ropa casual, uniformes y accesorios.', precio: '', promo: '', wa: '', ubic: 'Pasaje [N.º]', owner: 'u1', estado: 'aprobado' },
      { id: 's5', nombre: 'Panadería casera', cat: 'Alimentos', desc: 'Pan dulce y francés recién horneado por las tardes.', precio: '', promo: '', wa: '', ubic: 'Pasaje 3', owner: 'u1', estado: 'pendiente' }
    ],
    notifs: [
      { id: 'n1', para: 'adesco', txt: 'Nuevo reporte privado: Inseguridad en el pasaje 7.', t: dias(-1), leido: [] },
      { id: 'n2', para: 'u1', txt: 'Tu reporte «Basura» fue marcado como Solucionado.', t: dias(-15), leido: [] },
      { id: 'n3', para: 'todos', txt: 'Nuevo comunicado: Reunión general de vecinos.', t: dias(-1), leido: [] },
      { id: 'n4', para: 'adesco', txt: 'Ana Rivera pidió verificación como vecina.', t: dias(-2), leido: [] }
    ]
  };
}

function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && d.v === 2) return d;
  } catch (e) {}
  return semilla();
}

let S = cargar();

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(S));
    return true;
  } catch (e) {
    return false;
  }
}

const ui = { filtro: 'todos', cat: 'Todos', borrador: nuevoBorrador(), formNegocio: false };

function nuevoBorrador() {
  return { dest: 'adesco', lat: null, lng: null, foto: null, video: null };
}

const rol = () => S.sesion.rol;
const puede = (p) => PERMISOS[p].includes(rol());
const esStaff = () => ['moderador', 'administrador', 'supervisor'].includes(rol());

function yo() {
  if (rol() !== 'usuario') return null;
  return S.usuarios.find((u) => u.id === S.sesion.usuarioId) || S.usuarios.find((u) => u.id === 'u1');
}

const activo = () => { const u = yo(); return !!(u && u.verificado && !u.suspendido); };
const miClave = () => (rol() === 'usuario' ? yo().id : rol());

function nombreDe(id) {
  const u = S.usuarios.find((x) => x.id === id);
  return u ? u.nombre : 'Vecino';
}

function notificar(para, txt) {
  S.notifs.unshift({ id: uid('n'), para, txt, t: ahora(), leido: [] });
}

function misNotifs() {
  return S.notifs.filter((n) => n.para === 'todos' || (rol() === 'usuario' && n.para === yo().id) || (esStaff() && n.para === 'adesco'));
}

function reportesVisibles() {
  return S.reportes.filter((r) => {
    if (r.oculto && !(puede('ocultar') || rol() === 'supervisor' || (rol() === 'usuario' && r.autor === yo().id))) return false;
    if (r.dest === 'adesco' && !(puede('verAdesco') || (rol() === 'usuario' && r.autor === yo().id))) return false;
    return true;
  });
}

let toastTimer = null;
function toast(txt) {
  const t = $('#toast');
  t.textContent = txt;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

function persistir(msg) {
  if (!guardar()) {
    toast('El navegador no tiene espacio para guardar. Intenta con una foto más pequeña.');
    return false;
  }
  renderDatos();
  if (msg) toast(msg);
  return true;
}

function renderCabecera() {
  const r = ROLES[rol()];
  const u = yo();
  document.body.className = `rol-${rol()}` + (puede('panel') ? ' can-panel' : '') + (puede('publicar') ? ' can-publish' : '');
  $('#roleName').textContent = u ? `Vecino: ${u.nombre.split(' ')[0]}` : r.nombre;
  $('#roleDot').style.background = r.color;
  $('#roleMenu').innerHTML = '<p class="dd-title">Probar la plataforma como…</p>' + Object.entries(ROLES).map(([k, v]) => `
    <button class="dd-item ${k === rol() ? 'on' : ''}" role="menuitem" data-act="rol" data-rol="${k}">
      <i class="role-dot" style="background:${v.color}"></i>
      <span><strong>${v.nombre}</strong><small>${v.desc}</small></span>
    </button>`).join('');
  const extra = u ? ` (${esc(u.nombre)}${u.verificado ? '' : ', pendiente de verificación'}${u.suspendido ? ', suspendido' : ''})` : '';
  $('#demoText').innerHTML = `Estás viendo la plataforma como <b>${r.nombre}${extra}</b>. Los datos son de demostración y se guardan solo en este navegador.`;
}

function renderNotifs() {
  const lista = misNotifs();
  const clave = miClave();
  const sinLeer = lista.filter((n) => !n.leido.includes(clave)).length;
  const b = $('#bellCount');
  b.hidden = sinLeer === 0;
  b.textContent = sinLeer;
  $('#notifMenu').innerHTML = `
    <div class="dd-head"><p class="dd-title">Notificaciones</p>${sinLeer ? '<button class="link-btn" data-act="leerTodo">Marcar como leídas</button>' : ''}</div>
    ${lista.length ? lista.slice(0, 8).map((n) => `<div class="notif ${n.leido.includes(clave) ? '' : 'new'}"><p>${esc(n.txt)}</p><small>${fechaCorta(n.t)}</small></div>`).join('') : '<p class="empty">No tienes notificaciones.</p>'}`;
}

function animarNumero(el, n) {
  const ini = performance.now();
  const paso = (t) => {
    const p = Math.min(1, (t - ini) / 700);
    el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

function renderStats() {
  const vis = S.reportes.filter((r) => !r.oculto);
  const hoyStr = new Date().toISOString().slice(0, 10);
  const datos = [
    [vis.length, 'reportes recibidos'],
    [vis.filter((r) => r.estado === 'solucionado').length, 'solucionados'],
    [S.negocios.filter((n) => n.estado === 'aprobado').length, 'emprendimientos'],
    [S.eventos.filter((e) => e.fecha >= hoyStr).length, 'próximas actividades']
  ];
  $('#heroStats').innerHTML = datos.map(([n, t]) => `<div class="stat"><strong data-n="${n}">0</strong><span>${t}</span></div>`).join('');
  document.querySelectorAll('#heroStats strong').forEach((el) => animarNumero(el, +el.dataset.n));
}

function renderCajaReporte() {
  const box = $('#reportBox');
  const u = yo();
  if (rol() === 'visitante') {
    box.innerHTML = `<div class="locked">
      <span class="lock-ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
      <h3>Crea un reporte</h3>
      <p>Para reportar problemas debes ser vecino verificado de la Colonia España. Así evitamos reportes falsos.</p>
      <div class="cta-row"><a href="#registro" class="btn btn-primary">Registrarme</a><button class="btn btn-ghost" data-act="rol" data-rol="usuario">Probar como vecino</button></div>
    </div>`;
    return;
  }
  if (rol() === 'usuario' && !activo()) {
    box.innerHTML = `<div class="locked">
      <h3>${u.suspendido ? 'Tu cuenta está suspendida' : 'Tu cuenta está en revisión'}</h3>
      <p>${u.suspendido ? 'La ADESCO suspendió tu cuenta por no cumplir las normas de uso. Comunícate con la directiva.' : `Hola, ${esc(u.nombre)}. La ADESCO está verificando que vives en la Colonia España. Cuando te verifiquen podrás crear reportes.`}</p>
      ${u.suspendido ? '' : '<p class="muted">Para probarlo: cambia a <b>Administrador</b> y verifícate en el Panel ADESCO.</p><button class="btn btn-ghost" data-act="rol" data-rol="administrador">Entrar como Administrador</button>'}
    </div>`;
    return;
  }
  if (esStaff()) {
    const notas = {
      moderador: 'Como <b>Moderador</b> revisas los reportes y ocultas los que no cumplen las normas. Los vecinos son quienes los crean.',
      administrador: 'Como <b>Administrador</b> cambias el estado de cada reporte desde la lista. El vecino recibe una notificación automática.',
      supervisor: 'Como <b>Supervisor</b> revisas todos los reportes, incluso los privados, en modo solo lectura.'
    };
    box.innerHTML = `<div class="locked">
      <span class="role-chip" style="background:${ROLES[rol()].color}">${ROLES[rol()].nombre}</span>
      <h3>Gestión de reportes</h3>
      <p>${notas[rol()]}</p>
      <button class="btn btn-ghost" data-act="rol" data-rol="usuario">Probar como vecino</button>
    </div>`;
    return;
  }
  const b = ui.borrador;
  box.innerHTML = `<form id="reportForm" class="form">
    <div class="form-top"><h3>Crear reporte</h3><span class="muted">Como ${esc(u.nombre)}</span></div>
    <label>Tipo de problema<select name="tipo">${TIPOS.map((t) => `<option>${t}</option>`).join('')}</select></label>
    <label>Describe la situación<textarea name="desc" rows="3" required minlength="10" placeholder="Ej.: La lámpara del pasaje 3 lleva una semana apagada."></textarea></label>
    <fieldset class="seg"><legend>¿Quién puede verlo?</legend>
      <button type="button" class="seg-btn ${b.dest === 'adesco' ? 'on' : ''}" data-act="dest" data-v="adesco">Solo ADESCO</button>
      <button type="button" class="seg-btn ${b.dest === 'todos' ? 'on' : ''}" data-act="dest" data-v="todos">Toda la comunidad</button>
    </fieldset>
    <div class="file-row">
      <label class="btn btn-ghost btn-sm file-btn">Adjuntar foto o video<input type="file" accept="image/*,video/*" id="fotoInput" hidden></label>
      <span id="fotoPrev" class="muted">${b.foto ? `<img src="${b.foto}" alt="Vista previa">` : b.video ? esc(b.video) : 'Opcional'}</span>
    </div>
    <p class="loc" id="locTxt"></p>
    <button class="btn btn-primary" type="submit">Enviar reporte</button>
  </form>`;
  actualizarUbicacion();
}

function actualizarUbicacion() {
  const el = $('#locTxt');
  if (!el) return;
  const b = ui.borrador;
  el.innerHTML = b.lat ? `<span class="dot ok"></span> Ubicación marcada en el mapa. <button type="button" class="link-btn" data-act="quitarUbic">Quitar</button>` : `<span class="dot"></span> Toca el mapa para marcar dónde está el problema (opcional).`;
}

function renderFiltrosReportes() {
  const f = [['todos', 'Todos'], ['recibido', 'Recibido'], ['proceso', 'En proceso'], ['solucionado', 'Solucionado']];
  if (rol() === 'usuario') f.push(['mios', 'Mis reportes']);
  if (!f.some(([k]) => k === ui.filtro)) ui.filtro = 'todos';
  $('#reportFilters').innerHTML = f.map(([k, t]) => `<button class="chip ${ui.filtro === k ? 'on' : ''}" data-act="filtro" data-v="${k}">${t}</button>`).join('');
}

function tarjetaReporte(r) {
  const e = ESTADOS[r.estado];
  const u = yo();
  const mio = u && r.autor === u.id;
  const apoyado = u && r.apoyos.includes(u.id);
  let acciones = '';
  if (puede('apoyar') && activo() && !mio && r.dest === 'todos') {
    acciones += `<button class="btn btn-sm ${apoyado ? 'btn-primary' : 'btn-ghost'}" data-act="apoyar" data-id="${r.id}">${apoyado ? 'Apoyado' : 'Yo también lo veo'}</button>`;
  }
  if (puede('cambiarEstado')) {
    acciones += `<label class="inline-sel">Estado<select data-act="estado" data-id="${r.id}">${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${k === r.estado ? 'selected' : ''}>${v.t}</option>`).join('')}</select></label>`;
  }
  if (puede('ocultar')) {
    acciones += `<button class="btn btn-sm btn-ghost" data-act="ocultar" data-id="${r.id}">${r.oculto ? 'Mostrar' : 'Ocultar'}</button>`;
  }
  if (puede('cambiarEstado')) {
    acciones += `<button class="btn btn-sm btn-danger" data-act="eliminar" data-id="${r.id}">Eliminar</button>`;
  }
  if (rol() === 'supervisor') acciones += '<span class="tag gray">Solo lectura</span>';
  if (r.lat) acciones += `<button class="btn btn-sm btn-ghost" data-act="verMapa" data-id="${r.id}">Ver en mapa</button>`;
  const pasos = ['recibido', 'proceso', 'solucionado'];
  const idx = pasos.indexOf(r.estado);
  return `<article class="rep ${r.oculto ? 'is-hidden' : ''}">
    ${r.foto ? `<button class="rep-photo" data-act="verFoto" data-id="${r.id}" aria-label="Ver foto del reporte"><img src="${r.foto}" alt=""></button>` : ''}
    <div class="rep-body">
      <div class="rep-top"><h4>${esc(r.tipo)}</h4><span class="tag ${e.c}">${e.t}</span></div>
      <p>${esc(r.desc)}</p>
      ${r.video ? `<p class="muted">Video adjunto: ${esc(r.video)}</p>` : ''}
      <div class="steps">${pasos.map((p, i) => `<span class="${i <= idx ? 'done' : ''}">${ESTADOS[p].t}</span>`).join('')}</div>
      <div class="meta">
        <span>${esc(nombreDe(r.autor))}${mio ? ' (tú)' : ''} · ${fechaCorta(r.fecha)}</span>
        <span class="tag ${r.dest === 'adesco' ? 'navy' : 'soft'}">${r.dest === 'adesco' ? 'Solo ADESCO' : 'Toda la comunidad'}</span>
        ${r.apoyos.length ? `<span>${r.apoyos.length} ${r.apoyos.length === 1 ? 'vecino apoya' : 'vecinos apoyan'}</span>` : ''}
        ${r.oculto ? '<span class="tag gray">Oculto por moderación</span>' : ''}
      </div>
      ${acciones ? `<div class="rep-actions">${acciones}</div>` : ''}
    </div>
  </article>`;
}

function renderReportes() {
  renderFiltrosReportes();
  let lista = reportesVisibles();
  if (ui.filtro === 'mios') lista = lista.filter((r) => r.autor === yo().id);
  else if (ui.filtro !== 'todos') lista = lista.filter((r) => r.estado === ui.filtro);
  lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
  $('#reportList').innerHTML = lista.length ? lista.map(tarjetaReporte).join('') : '<p class="empty card">No hay reportes con este filtro.</p>';
}

let mapa = null;
let capa = null;
let marcaBorrador = null;

function iniciarMapa() {
  if (!window.L) {
    $('#map').innerHTML = '<div class="map-fallback">No se pudo cargar el mapa. Revisa tu conexión a internet y recarga la página.</div>';
    return;
  }
  mapa = L.map('map', { scrollWheelZoom: false }).setView(CENTRO, 16);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(mapa);
  capa = L.layerGroup().addTo(mapa);
  mapa.on('click', (ev) => {
    if (!(puede('reportar') && activo())) {
      toast('Para marcar un reporte en el mapa entra como vecino verificado.');
      return;
    }
    ui.borrador.lat = ev.latlng.lat;
    ui.borrador.lng = ev.latlng.lng;
    pintarBorrador();
    actualizarUbicacion();
  });
}

function pintarBorrador() {
  if (!mapa) return;
  if (marcaBorrador) { mapa.removeLayer(marcaBorrador); marcaBorrador = null; }
  const b = ui.borrador;
  if (b.lat && puede('reportar')) {
    marcaBorrador = L.circleMarker([b.lat, b.lng], { radius: 12, color: '#0B3D6B', weight: 3, dashArray: '4 4', fillColor: '#39BFD3', fillOpacity: 0.6 }).addTo(mapa).bindTooltip('Tu nuevo reporte', { permanent: true, direction: 'top', offset: [0, -10] });
  }
}

function pintarMapa() {
  if (!mapa) return;
  capa.clearLayers();
  reportesVisibles().filter((r) => r.lat).forEach((r) => {
    const m = L.circleMarker([r.lat, r.lng], { radius: 10, color: '#FFFFFF', weight: 3, fillColor: ESTADOS[r.estado].color, fillOpacity: r.oculto ? 0.35 : 1 });
    m.bindPopup(`<strong>${esc(r.tipo)}</strong><br>${esc(r.desc)}<br><em>${ESTADOS[r.estado].t}</em>`);
    m.reporteId = r.id;
    capa.addLayer(m);
  });
  pintarBorrador();
  $('#mapHint').textContent = puede('reportar') && activo() ? 'Haz clic en el mapa para ubicar tu reporte' : 'Toca un punto para ver el reporte';
}

function verEnMapa(id) {
  if (!mapa) return;
  $('#map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  capa.eachLayer((m) => {
    if (m.reporteId === id) {
      mapa.setView(m.getLatLng(), 17);
      setTimeout(() => m.openPopup(), 400);
    }
  });
}

function renderPublicar() {
  if (!puede('publicar')) { $('#publishBox').innerHTML = ''; return; }
  $('#publishBox').innerHTML = `<form id="pubForm" class="form" data-tipo="comunicado">
    <div class="form-top"><h3>Publicar en la comunidad</h3><span class="tag info">Solo Administrador</span></div>
    <div class="form-grid">
      <label>Tipo<select name="tipo" data-act="pubTipo"><option value="comunicado">Comunicado oficial</option><option value="proyecto">Proyecto o mejora</option><option value="alerta">Aviso o alerta</option><option value="evento">Evento del calendario</option></select></label>
      <label>Título<input name="titulo" required maxlength="80"></label>
      <label class="span2 not-evento">Descripción<textarea name="texto" rows="2" maxlength="300"></textarea></label>
      <label class="only-evento">Fecha<input type="date" name="fecha"></label>
      <label class="only-evento">Hora<input type="time" name="hora" value="08:00"></label>
      <label class="only-evento">Lugar<input name="lugar" placeholder="Casa comunal"></label>
      <label class="only-proyecto">Avance (%)<input type="number" name="avance" min="0" max="100" value="0"></label>
    </div>
    <button class="btn btn-primary" type="submit">Publicar</button>
  </form>`;
}

function renderPosts() {
  const lista = [...S.posts].sort((a, b) => b.fecha.localeCompare(a.fecha));
  $('#postList').innerHTML = lista.map((p) => {
    const t = TIPOS_POST[p.tipo];
    return `<article class="card post">
      <div class="rep-top"><span class="tag ${t.c}">${t.t}</span><small class="muted">${fechaCorta(p.fecha)}</small></div>
      <h4>${esc(p.titulo)}</h4>
      ${p.texto ? `<p>${esc(p.texto)}</p>` : ''}
      ${p.tipo === 'proyecto' ? `<div class="progress" role="progressbar" aria-valuenow="${p.avance}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance del proyecto"><span style="width:${p.avance}%"></span></div><small class="muted">Avance: ${p.avance}%</small>` : ''}
      ${puede('publicar') ? `<div class="rep-actions">${p.tipo === 'proyecto' && p.avance < 100 ? `<button class="btn btn-sm btn-ghost" data-act="avance" data-id="${p.id}">+10% de avance</button>` : ''}<button class="btn btn-sm btn-danger" data-act="borrarPost" data-id="${p.id}">Eliminar</button></div>` : ''}
    </article>`;
  }).join('') || '<p class="empty card">Todavía no hay publicaciones.</p>';
}

function renderEventos() {
  const u = yo();
  const lista = [...S.eventos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  $('#eventList').innerHTML = lista.map((e) => {
    const d = new Date(e.fecha + 'T12:00:00');
    const voy = u && e.asistentes.includes(u.id);
    return `<article class="card event">
      <div class="date"><small>${d.toLocaleDateString('es-SV', { month: 'short' })}</small><strong>${d.getDate()}</strong></div>
      <div class="event-body">
        <h4>${esc(e.titulo)}</h4>
        <p class="muted">${esc(e.hora)} · ${esc(e.lugar)} · ${e.asistentes.length} ${e.asistentes.length === 1 ? 'asistente' : 'asistentes'}</p>
        <div class="rep-actions">
          ${puede('votar') && activo() ? `<button class="btn btn-sm ${voy ? 'btn-primary' : 'btn-ghost'}" data-act="asistir" data-id="${e.id}">${voy ? 'Asistiré' : 'Confirmar asistencia'}</button>` : ''}
          ${puede('publicar') ? `<button class="btn btn-sm btn-danger" data-act="borrarEvento" data-id="${e.id}">Eliminar</button>` : ''}
        </div>
      </div>
    </article>`;
  }).join('') || '<p class="empty card">No hay actividades programadas.</p>';
}

function renderEncuesta() {
  const enc = S.encuesta;
  const u = yo();
  const total = enc.opciones.reduce((s, o) => s + o.votos.length, 0);
  const yaVoto = u && enc.opciones.some((o) => o.votos.includes(u.id));
  const puedeVotar = puede('votar') && activo() && !yaVoto;
  $('#pollBox').innerHTML = `<h4>${esc(enc.pregunta)}</h4>
    <div class="poll">${enc.opciones.map((o, i) => {
      const pct = total ? Math.round((o.votos.length / total) * 100) : 0;
      const mia = u && o.votos.includes(u.id);
      return puedeVotar
        ? `<button class="poll-opt" data-act="votar" data-i="${i}">${esc(o.t)}</button>`
        : `<div class="poll-res ${mia ? 'mine' : ''}"><div class="poll-bar" style="width:${pct}%"></div><span>${esc(o.t)}${mia ? ' (tu voto)' : ''}</span><b>${pct}%</b></div>`;
    }).join('')}</div>
    <p class="muted">${total} ${total === 1 ? 'voto' : 'votos'} · ${puedeVotar ? 'Elige una opción para votar.' : yaVoto ? 'Gracias por participar.' : 'Solo los vecinos verificados pueden votar.'}</p>`;
}

function renderFormNegocio() {
  const box = $('#shopFormBox');
  box.hidden = !(ui.formNegocio && puede('emprender') && activo());
  if (box.hidden) { box.innerHTML = ''; return; }
  box.innerHTML = `<form id="shopForm" class="form">
    <div class="form-top"><h3>Registrar mi emprendimiento</h3><span class="muted">Lo revisa un moderador antes de publicarlo</span></div>
    <div class="form-grid">
      <label>Nombre del negocio<input name="nombre" required maxlength="50"></label>
      <label>Categoría<select name="cat">${CATS.map((c) => `<option>${c}</option>`).join('')}</select></label>
      <label class="span2">¿Qué ofreces?<textarea name="desc" rows="2" required maxlength="160"></textarea></label>
      <label>Precio o rango<input name="precio" placeholder="Desde $1.00"></label>
      <label>Promoción (opcional)<input name="promo" placeholder="2x1 los viernes"></label>
      <label>WhatsApp<input name="wa" required inputmode="numeric" placeholder="70000000" pattern="[0-9 -]{8,9}"></label>
      <label>Ubicación en la colonia<input name="ubic" required placeholder="Pasaje 3, casa 12"></label>
    </div>
    <button class="btn btn-primary" type="submit">Enviar para revisión</button>
  </form>`;
}

function renderNegocios() {
  const u = yo();
  const pend = S.negocios.filter((n) => n.estado === 'pendiente');
  let pendHtml = '';
  if (puede('aprobarNegocio') && pend.length) {
    pendHtml = `<div class="card pend-box"><h3>Emprendimientos por aprobar (${pend.length})</h3>${pend.map((n) => `
      <div class="pend-row"><div><strong>${esc(n.nombre)}</strong> <span class="tag soft">${esc(n.cat)}</span><p class="muted">${esc(n.desc)} · de ${esc(nombreDe(n.owner))}</p></div>
      <div class="rep-actions"><button class="btn btn-sm btn-primary" data-act="aprobar" data-id="${n.id}">Aprobar</button><button class="btn btn-sm btn-danger" data-act="rechazar" data-id="${n.id}">Rechazar</button></div></div>`).join('')}</div>`;
  } else if (rol() === 'supervisor' && pend.length) {
    pendHtml = `<p class="card muted">${pend.length} emprendimiento(s) esperan aprobación de un moderador.</p>`;
  } else if (u) {
    const mios = pend.filter((n) => n.owner === u.id);
    if (mios.length) pendHtml = `<p class="card notice">Tu emprendimiento <b>${mios.map((n) => esc(n.nombre)).join(', ')}</b> está en revisión. Te avisaremos cuando un moderador lo apruebe.</p>`;
  }
  $('#pendingShops').innerHTML = pendHtml;

  $('#shopFilters').innerHTML = ['Todos', ...CATS].map((c) => `<button class="chip ${ui.cat === c ? 'on' : ''}" data-act="cat" data-v="${c}">${c}</button>`).join('');
  const lista = S.negocios.filter((n) => n.estado === 'aprobado' && (ui.cat === 'Todos' || n.cat === ui.cat));
  $('#shopList').innerHTML = lista.map((n) => {
    const num = (n.wa || '').replace(/\D/g, '');
    const link = num.length === 8 ? `https://wa.me/503${num}?text=${encodeURIComponent(`Hola, vi tu negocio «${n.nombre}» en Colonia Conecta.`)}` : '';
    return `<article class="shop">
      <div class="shop-img">[FOTO DEL PRODUCTO]${n.promo ? `<span class="promo">${esc(n.promo)}</span>` : ''}</div>
      <div class="shop-body">
        <span class="tag soft">${esc(n.cat)}</span>
        <h4>${esc(n.nombre)}</h4>
        <p>${esc(n.desc)}</p>
        <p class="muted">${esc(n.ubic)} · ${n.precio ? esc(n.precio) : '[PRECIO]'}</p>
        ${link ? `<a class="btn btn-wa" href="${link}" target="_blank" rel="noopener">Escribir por WhatsApp</a>` : '<button class="btn btn-wa" data-act="sinWa">Escribir por WhatsApp</button>'}
        ${puede('ocultar') ? `<button class="btn btn-sm btn-ghost" data-act="retirar" data-id="${n.id}">Retirar del catálogo</button>` : ''}
      </div>
    </article>`;
  }).join('') || '<p class="empty card">No hay emprendimientos en esta categoría.</p>';
  $('#shopToggle').textContent = ui.formNegocio && activo() ? 'Cerrar formulario' : 'Registrar mi emprendimiento';
}

function renderRoles() {
  $('#roleCards').innerHTML = INFO_ROLES.map((i) => {
    const r = ROLES[i.rol];
    const actual = rol() === i.rol;
    return `<article class="role-card ${actual ? 'current' : ''}" style="border-top-color:${r.color}">
      <h3>${i.rol === 'usuario' ? 'Usuario' : r.nombre}</h3>
      <span class="who">${i.quien}</span>
      <ul>${i.items.map((x) => `<li>${x}</li>`).join('')}</ul>
      <button class="btn ${actual ? 'btn-primary' : 'btn-ghost'} btn-sm" data-act="rol" data-rol="${i.rol}" ${actual ? 'aria-pressed="true"' : ''}>${actual ? 'Rol actual' : 'Probar este rol'}</button>
    </article>`;
  }).join('');
  const cols = ['visitante', 'usuario', 'moderador', 'administrador', 'supervisor'];
  $('#permTable').innerHTML = `<caption>Matriz de permisos por rol</caption>
    <thead><tr><th scope="col">Acción</th>${cols.map((c) => `<th scope="col" class="${c === rol() ? 'cur' : ''}">${c === 'usuario' ? 'Usuario' : ROLES[c].nombre}</th>`).join('')}</tr></thead>
    <tbody>${FILAS_PERMISOS.map(([t, p]) => `<tr><th scope="row">${t}</th>${cols.map((c) => `<td class="${c === rol() ? 'cur' : ''}">${PERMISOS[p].includes(c) ? CHECK : '<span class="no" aria-label="No">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

function renderPanel() {
  if (!puede('panel')) return;
  const rs = S.reportes;
  const sol = rs.filter((r) => r.estado === 'solucionado').length;
  const stats = [
    [rs.length, 'Reportes totales'],
    [rs.filter((r) => r.estado === 'recibido').length, 'Recibidos sin atender'],
    [rs.filter((r) => r.estado === 'proceso').length, 'En proceso'],
    [rs.length ? Math.round((sol / rs.length) * 100) + '%' : '0%', 'Reportes solucionados'],
    [rs.filter((r) => r.dest === 'adesco').length, 'Reportes privados'],
    [rs.filter((r) => r.oculto).length, 'Ocultos por moderación'],
    [S.usuarios.filter((u) => !u.verificado).length, 'Vecinos por verificar'],
    [S.negocios.filter((n) => n.estado === 'pendiente').length, 'Negocios por aprobar']
  ];
  $('#panelStats').innerHTML = stats.map(([n, t]) => `<div class="pstat"><strong>${n}</strong><span>${t}</span></div>`).join('');
  $('#panelNote').innerHTML = rol() === 'administrador' ? 'Gestiona vecinos, reportes y publicaciones de la colonia.' : '<b>Modo solo lectura:</b> como Supervisor puedes revisar todo, pero no modificar.';
  $('#usersTable').innerHTML = `<thead><tr><th scope="col">Vecino</th><th scope="col">Teléfono</th><th scope="col">Dirección</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
    <tbody>${S.usuarios.map((u) => `<tr>
      <td><strong>${esc(u.nombre)}</strong><br><small class="muted">Desde ${fechaCorta(u.fecha)}</small></td>
      <td>${esc(u.tel)}</td>
      <td>${esc(u.dir)}</td>
      <td>${u.suspendido ? '<span class="tag alert">Suspendido</span>' : u.verificado ? '<span class="tag ok">Verificado</span>' : '<span class="tag warn">Pendiente</span>'}</td>
      <td>${puede('verificar') ? `${!u.verificado ? `<button class="btn btn-sm btn-primary" data-act="verificar" data-id="${u.id}">Verificar</button>` : ''} <button class="btn btn-sm ${u.suspendido ? 'btn-ghost' : 'btn-danger'}" data-act="suspender" data-id="${u.id}">${u.suspendido ? 'Reactivar' : 'Suspender'}</button>` : '<span class="tag gray">Solo lectura</span>'}</td>
    </tr>`).join('')}</tbody>`;
}

function renderDatos() {
  renderCabecera();
  renderNotifs();
  renderStats();
  renderReportes();
  pintarMapa();
  renderPosts();
  renderEventos();
  renderEncuesta();
  renderNegocios();
  renderRoles();
  renderPanel();
}

function renderTodo() {
  renderCajaReporte();
  renderPublicar();
  renderFormNegocio();
  renderDatos();
}

function cambiarRol(r) {
  S.sesion.rol = r;
  ui.borrador = nuevoBorrador();
  ui.formNegocio = false;
  guardar();
  renderTodo();
  cerrarMenus();
  toast(MENSAJE_ROL[r]);
}

function cerrarMenus() {
  document.querySelectorAll('.dd-menu.open').forEach((m) => m.classList.remove('open'));
  $('#roleBtn').setAttribute('aria-expanded', 'false');
  $('#bellBtn').setAttribute('aria-expanded', 'false');
}

function abrirMenu(btn, menu) {
  const abierto = menu.classList.contains('open');
  cerrarMenus();
  if (!abierto) {
    menu.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
}

function abrirModal(html) {
  $('#modalBody').innerHTML = html;
  $('#modal').hidden = false;
  $('#modalX').focus();
}

function cerrarModal() {
  $('#modal').hidden = true;
  $('#modalBody').innerHTML = '';
}

function buscar(lista, id) {
  return lista.find((x) => x.id === id);
}

const acciones = {
  rol: (d) => cambiarRol(d.rol),
  filtro: (d) => { ui.filtro = d.v; renderReportes(); },
  cat: (d) => { ui.cat = d.v; renderNegocios(); },
  dest: (d, el) => {
    ui.borrador.dest = d.v;
    el.parentElement.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('on', b === el));
  },
  quitarUbic: () => { ui.borrador.lat = null; ui.borrador.lng = null; pintarBorrador(); actualizarUbicacion(); },
  apoyar: (d) => {
    const r = buscar(S.reportes, d.id);
    const id = yo().id;
    r.apoyos = r.apoyos.includes(id) ? r.apoyos.filter((x) => x !== id) : [...r.apoyos, id];
    persistir(r.apoyos.includes(id) ? 'Apoyaste el reporte. La ADESCO verá que más vecinos lo notan.' : 'Quitaste tu apoyo.');
  },
  ocultar: (d) => {
    const r = buscar(S.reportes, d.id);
    r.oculto = !r.oculto;
    if (r.oculto) notificar(r.autor, `Tu reporte «${r.tipo}» fue ocultado por no cumplir las normas de uso.`);
    persistir(r.oculto ? 'Reporte ocultado. Solo lo ven moderación y su autor.' : 'El reporte vuelve a estar visible.');
  },
  eliminar: (d) => {
    if (!confirm('¿Eliminar este reporte definitivamente?')) return;
    S.reportes = S.reportes.filter((r) => r.id !== d.id);
    persistir('Reporte eliminado.');
  },
  verMapa: (d) => verEnMapa(d.id),
  verFoto: (d) => {
    const r = buscar(S.reportes, d.id);
    abrirModal(`<h3 id="modalTitle">${esc(r.tipo)}</h3><img src="${r.foto}" alt="Foto del reporte" class="modal-img"><p>${esc(r.desc)}</p>`);
  },
  avance: (d) => {
    const p = buscar(S.posts, d.id);
    p.avance = Math.min(100, p.avance + 10);
    if (p.avance === 100) notificar('todos', `Proyecto terminado: ${p.titulo}.`);
    persistir(`Avance actualizado a ${p.avance}%.`);
  },
  borrarPost: (d) => {
    if (!confirm('¿Eliminar esta publicación?')) return;
    S.posts = S.posts.filter((p) => p.id !== d.id);
    persistir('Publicación eliminada.');
  },
  asistir: (d) => {
    const e = buscar(S.eventos, d.id);
    const id = yo().id;
    e.asistentes = e.asistentes.includes(id) ? e.asistentes.filter((x) => x !== id) : [...e.asistentes, id];
    persistir(e.asistentes.includes(id) ? '¡Te esperamos! Confirmaste tu asistencia.' : 'Cancelaste tu asistencia.');
  },
  borrarEvento: (d) => {
    if (!confirm('¿Eliminar esta actividad del calendario?')) return;
    S.eventos = S.eventos.filter((e) => e.id !== d.id);
    persistir('Actividad eliminada.');
  },
  votar: (d) => {
    S.encuesta.opciones[+d.i].votos.push(yo().id);
    persistir('¡Gracias! Tu voto fue registrado.');
  },
  aprobar: (d) => {
    const n = buscar(S.negocios, d.id);
    n.estado = 'aprobado';
    notificar(n.owner, `Tu emprendimiento «${n.nombre}» fue aprobado y ya aparece en el catálogo.`);
    persistir('Emprendimiento aprobado y publicado.');
  },
  rechazar: (d) => {
    const n = buscar(S.negocios, d.id);
    notificar(n.owner, `Tu emprendimiento «${n.nombre}» no fue aprobado. Revisa las normas de uso.`);
    S.negocios = S.negocios.filter((x) => x.id !== d.id);
    persistir('Emprendimiento rechazado.');
  },
  retirar: (d) => {
    const n = buscar(S.negocios, d.id);
    n.estado = 'pendiente';
    persistir('El negocio se retiró del catálogo y volvió a revisión.');
  },
  sinWa: () => toast('Este emprendimiento de demostración no tiene número. Los que registres sí abrirán WhatsApp.'),
  verificar: (d) => {
    const u = buscar(S.usuarios, d.id);
    u.verificado = true;
    notificar(u.id, '¡Bienvenido! La ADESCO verificó tu cuenta. Ya puedes crear reportes y votar.');
    persistir(`${u.nombre} ahora es vecino verificado.`);
    renderCajaReporte();
  },
  suspender: (d) => {
    const u = buscar(S.usuarios, d.id);
    u.suspendido = !u.suspendido;
    if (u.suspendido) notificar(u.id, 'Tu cuenta fue suspendida por no cumplir las normas de uso.');
    persistir(u.suspendido ? `${u.nombre} fue suspendido.` : `${u.nombre} fue reactivado.`);
  },
  leerTodo: () => {
    const c = miClave();
    misNotifs().forEach((n) => { if (!n.leido.includes(c)) n.leido.push(c); });
    guardar();
    renderNotifs();
  }
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (el && el.tagName !== 'SELECT' && acciones[el.dataset.act]) {
    ev.preventDefault();
    acciones[el.dataset.act](el.dataset, el);
    return;
  }
  if (!ev.target.closest('.dd')) cerrarMenus();
  if (ev.target.closest('.nav a')) {
    $('#nav').classList.remove('open');
    $('#burger').setAttribute('aria-expanded', 'false');
  }
});

document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset.act === 'estado') {
    const r = buscar(S.reportes, el.dataset.id);
    r.estado = el.value;
    r.historial.push({ e: el.value, t: ahora() });
    notificar(r.autor, `Tu reporte «${r.tipo}» ahora está: ${ESTADOS[r.estado].t}.`);
    persistir(`Estado cambiado a «${ESTADOS[r.estado].t}». Se notificó al vecino.`);
  }
  if (el.dataset.act === 'pubTipo') el.form.dataset.tipo = el.value;
  if (el.id === 'fotoInput' && el.files[0]) cargarArchivo(el.files[0]);
});

function cargarArchivo(file) {
  const prev = $('#fotoPrev');
  if (file.type.startsWith('video/')) {
    ui.borrador.video = file.name;
    ui.borrador.foto = null;
    prev.textContent = file.name;
    return;
  }
  const lector = new FileReader();
  lector.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 720;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k);
      cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      ui.borrador.foto = cv.toDataURL('image/jpeg', 0.7);
      ui.borrador.video = null;
      prev.innerHTML = `<img src="${ui.borrador.foto}" alt="Vista previa">`;
    };
    img.src = lector.result;
  };
  lector.readAsDataURL(file);
}

document.addEventListener('submit', (ev) => {
  const f = ev.target;
  ev.preventDefault();
  const datos = Object.fromEntries(new FormData(f));
  if (f.id === 'reportForm') {
    if ((datos.desc || '').trim().length < 10) { toast('Describe el problema con un poco más de detalle.'); return; }
    const u = yo();
    const b = ui.borrador;
    const r = { id: uid('r'), tipo: datos.tipo, desc: datos.desc.trim(), dest: b.dest, estado: 'recibido', autor: u.id, fecha: ahora(), lat: b.lat, lng: b.lng, foto: b.foto, video: b.video, apoyos: [], oculto: false, historial: [{ e: 'recibido', t: ahora() }] };
    S.reportes.push(r);
    notificar('adesco', `Nuevo reporte${r.dest === 'adesco' ? ' privado' : ''}: ${r.tipo}, de ${u.nombre}.`);
    if (!guardar()) {
      r.foto = null;
      if (!guardar()) { S.reportes.pop(); toast('No se pudo guardar el reporte.'); return; }
      toast('El reporte se guardó sin la foto porque el navegador no tiene espacio.');
    }
    ui.borrador = nuevoBorrador();
    ui.filtro = 'todos';
    renderCajaReporte();
    renderDatos();
    toast('Reporte enviado. La ADESCO ya lo recibió y te avisará de cada cambio.');
    $('#reportList').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (f.id === 'pubForm') {
    if (!datos.titulo.trim()) { toast('Escribe un título.'); return; }
    if (datos.tipo === 'evento') {
      if (!datos.fecha) { toast('Elige la fecha del evento.'); return; }
      S.eventos.push({ id: uid('e'), titulo: datos.titulo.trim(), fecha: datos.fecha, hora: datos.hora || '', lugar: datos.lugar.trim() || 'Por definir', asistentes: [] });
      notificar('todos', `Nueva actividad en el calendario: ${datos.titulo.trim()}.`);
    } else {
      S.posts.push({ id: uid('p'), tipo: datos.tipo, titulo: datos.titulo.trim(), texto: datos.texto.trim(), fecha: ahora(), avance: Math.max(0, Math.min(100, +datos.avance || 0)) });
      notificar('todos', `${TIPOS_POST[datos.tipo].t}: ${datos.titulo.trim()}.`);
    }
    f.reset();
    f.dataset.tipo = 'comunicado';
    persistir('Publicado. Todos los vecinos recibieron una notificación.');
  }
  if (f.id === 'shopForm') {
    const num = datos.wa.replace(/\D/g, '');
    if (num.length !== 8) { toast('El WhatsApp debe tener 8 dígitos.'); return; }
    const u = yo();
    S.negocios.push({ id: uid('s'), nombre: datos.nombre.trim(), cat: datos.cat, desc: datos.desc.trim(), precio: datos.precio.trim(), promo: datos.promo.trim(), wa: num, ubic: datos.ubic.trim(), owner: u.id, estado: 'pendiente' });
    notificar('adesco', `Nuevo emprendimiento por aprobar: ${datos.nombre.trim()}.`);
    ui.formNegocio = false;
    renderFormNegocio();
    persistir('Enviado. Un moderador lo revisará antes de publicarlo.');
  }
  if (f.id === 'joinForm') {
    if (!datos.nombre.trim() || !datos.tel.trim() || !datos.dir.trim()) { toast('Completa todos los campos.'); return; }
    if (!datos.acepto) { toast('Debes aceptar las normas de uso.'); return; }
    const u = { id: uid('u'), nombre: datos.nombre.trim(), tel: datos.tel.trim(), dir: datos.dir.trim(), verificado: false, suspendido: false, fecha: ahora() };
    S.usuarios.push(u);
    S.sesion.usuarioId = u.id;
    notificar('adesco', `${u.nombre} pidió verificación como vecino.`);
    f.reset();
    cambiarRol('usuario');
    toast('Solicitud enviada. La ADESCO verificará tus datos y te avisará.');
  }
});

$('#roleBtn').addEventListener('click', (ev) => { ev.stopPropagation(); abrirMenu($('#roleBtn'), $('#roleMenu')); });
$('#bellBtn').addEventListener('click', (ev) => { ev.stopPropagation(); abrirMenu($('#bellBtn'), $('#notifMenu')); });
$('#burger').addEventListener('click', () => {
  const abierto = $('#nav').classList.toggle('open');
  $('#burger').setAttribute('aria-expanded', String(abierto));
});
$('#shopToggle').addEventListener('click', () => {
  if (!(puede('emprender') && activo())) {
    toast(rol() === 'usuario' ? 'Tu cuenta debe estar verificada para publicar un negocio.' : 'Solo los vecinos registrados pueden publicar su emprendimiento.');
    return;
  }
  ui.formNegocio = !ui.formNegocio;
  renderFormNegocio();
  $('#shopToggle').textContent = ui.formNegocio ? 'Cerrar formulario' : 'Registrar mi emprendimiento';
});
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('¿Borrar los cambios y volver a los datos de demostración?')) return;
  localStorage.removeItem(CLAVE);
  S = semilla();
  ui.filtro = 'todos';
  ui.cat = 'Todos';
  ui.borrador = nuevoBorrador();
  ui.formNegocio = false;
  renderTodo();
  toast('Datos de demostración restablecidos.');
});
$('#modalX').addEventListener('click', cerrarModal);
$('#modal').addEventListener('click', (ev) => { if (ev.target.id === 'modal') cerrarModal(); });
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { cerrarMenus(); cerrarModal(); }
});

window.addEventListener('scroll', () => {
  $('#topbar').classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      observador.unobserve(e.target);
      if (mapa && e.target.classList.contains('map-card')) setTimeout(() => mapa.invalidateSize(), 350);
    }
  });
}, { threshold: 0.12 });

iniciarMapa();
renderTodo();
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  observador.observe(el);
});
