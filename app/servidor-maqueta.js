/* Wuaki · maqueta navegable: servidor de mentiras que corre en el navegador (Web Worker).
   Imita Google Apps Script (hojas en memoria) y carga el mismo código del servidor real.
   No se conecta a internet ni toca datos reales. */
var console = self.console;
function crearLibro() {
  var hojas = {};
  function hoja(nombre) {
    var datos = [];
    var h = {
      getName: function () { return nombre; },
      getLastRow: function () { var n = datos.length; while (n && datos[n - 1].every(function (v) { return v === '' || v === undefined; })) n--; return n; },
      getLastColumn: function () { return datos.reduce(function (m, r) { return Math.max(m, r.length); }, 0); },
      appendRow: function (fila) { datos.push(fila.slice()); },
      setFrozenRows: function () { return h; },
      getRange: function (r, c, nr, nc) { nr = nr || 1; nc = nc || 1; return {
        setValues: function (vals) { for (var i = 0; i < nr; i++) { while (datos.length < r + i) datos.push([]); for (var j = 0; j < nc; j++) datos[r - 1 + i][c - 1 + j] = vals[i][j]; } return { setFontWeight: function () { } }; },
        getValues: function () { var out = []; for (var i = 0; i < nr; i++) { var f = []; for (var j = 0; j < nc; j++) { var v = (datos[r - 1 + i] || [])[c - 1 + j]; f.push(v === undefined ? '' : v); } out.push(f); } return out; },
        setFontWeight: function () { },
        clearContent: function () { for (var i = 0; i < nr; i++) { var f = datos[r - 1 + i]; if (f) for (var j = 0; j < nc; j++) f[c - 1 + j] = ''; } }
      }; },
      _datos: datos
    };
    return h;
  }
  return { getSheetByName: function (n) { return hojas[n] || null; }, getSheets: function () { return Object.keys(hojas).map(function (k) { return hojas[k]; }); }, insertSheet: function (n) { return (hojas[n] = hoja(n)); }, getName: function () { return 'Maqueta'; }, getUrl: function () { return 'https://maqueta.wuaki'; }, getId: function () { return 'maqueta'; }, _hojas: hojas };
}
function fmt(d, tz, f) {
  var p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
  var g = function (t) { return p.find(function (x) { return x.type === t; }).value; };
  var H = g('hour') === '24' ? '00' : g('hour');
  return f.replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace("'T'", 'T').replace('HH', H).replace('mm', g('minute')).replace('ss', g('second'));
}
/* SHA-256 síncrono (Apps Script lo calcula sin esperar) */
function sha256(bytes) {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var l = bytes.length, m = Array.from(bytes); m.push(0x80); while ((m.length % 64) !== 56) m.push(0);
  var bits = l * 8; for (var i = 7; i >= 0; i--) m.push(i >= 4 ? 0 : (bits >>> (i * 8)) & 255);
  var w = new Array(64), r = function (x, n) { return (x >>> n) | (x << (32 - n)); };
  for (var o = 0; o < m.length; o += 64) {
    for (var t = 0; t < 16; t++) w[t] = (m[o + t * 4] << 24) | (m[o + t * 4 + 1] << 16) | (m[o + t * 4 + 2] << 8) | m[o + t * 4 + 3];
    for (t = 16; t < 64; t++) { var s0 = r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ (w[t - 15] >>> 3), s1 = r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ (w[t - 2] >>> 10); w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0; }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (t = 0; t < 64; t++) { var S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[t] + w[t]) | 0, S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0; h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    H = [H[0] + a | 0, H[1] + b | 0, H[2] + c | 0, H[3] + d | 0, H[4] + e | 0, H[5] + f | 0, H[6] + g | 0, H[7] + h | 0];
  }
  var out = []; H.forEach(function (x) { out.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255); }); return out;
}
var utf8 = function (s) { return Array.from(new TextEncoder().encode(String(s))); };
var b64 = function (arr) { var s = ''; arr.forEach(function (x) { s += String.fromCharCode((x + 256) % 256); }); return btoa(s); };
var LIBRO = crearLibro(), PROPS = {}, CACHE = {};
var SpreadsheetApp = { getActiveSpreadsheet: function () { return LIBRO; }, openById: function () { return LIBRO; }, create: function () { return LIBRO; } };
var PropertiesService = { getScriptProperties: function () { return { getProperty: function (k) { return PROPS[k] || null; }, setProperty: function (k, v) { PROPS[k] = v; } }; } };
var LockService = { getScriptLock: function () { return { tryLock: function () { return true; }, releaseLock: function () { } }; } };
var CacheService = { getScriptCache: function () { return { get: function (k) { return CACHE[k] || null; }, put: function (k, v) { CACHE[k] = v; }, remove: function (k) { delete CACHE[k]; } }; } };
var ContentService = { createTextOutput: function (s) { return { s: s, setMimeType: function () { return this; } }; }, MimeType: { JSON: 'json' } };
var Utilities = {
  formatDate: fmt, getUuid: function () { return crypto.randomUUID ? crypto.randomUUID() : 'u' + Date.now() + Math.random().toString(16).slice(2); },
  DigestAlgorithm: { SHA_256: 'sha256' },
  computeDigest: function (alg, s) { return sha256(typeof s === 'string' ? utf8(s) : s).map(function (x) { return x > 127 ? x - 256 : x; }); },
  base64EncodeWebSafe: function (b) { return b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  base64Decode: function (s) { var t = atob(s); var o = []; for (var i = 0; i < t.length; i++) { var x = t.charCodeAt(i); o.push(x > 127 ? x - 256 : x); } return o; },
  base64Encode: function (b) { return typeof b === 'string' ? b64(utf8(b)) : b64(b); },
  Charset: { UTF_8: 'UTF-8' },
  newBlob: function (bytes, mime, nombre) { return { bytes: bytes, mime: mime, nombre: nombre, getBytes: function () { return bytes; }, getContentType: function () { return mime; } }; },
  sleep: function () { }
};
var DriveApp = (function () {
  var archivos = {}, n = 0; var nuevoId = function () { return 'drv' + String(++n).padStart(4, '0') + 'xxxxxxxxxxxxxxxxxxxxxxxx'; };
  var archivo = function (id) { return { getId: function () { return id; }, getUrl: function () { return 'https://drive.google.com/file/d/' + id + '/view'; }, getBlob: function () { return (archivos[id] || {}).b; }, setSharing: function () { }, setTrashed: function () { }, makeCopy: function () { var c = nuevoId(); archivos[c] = {}; return archivo(c); } }; };
  var carpeta = { getId: function () { return 'carpeta1'; }, getUrl: function () { return ''; }, createFile: function (b) { var id = nuevoId(); archivos[id] = { b: b }; return archivo(id); }, getFiles: function () { return { hasNext: function () { return false; } }; } };
  return { createFolder: function () { return carpeta; }, getFolderById: function () { return carpeta; }, getFileById: function (id) { return archivo(id); }, Access: { ANYONE_WITH_LINK: 1 }, Permission: { VIEW: 1 } };
})();
var UrlFetchApp = { fetch: function () { return { getResponseCode: function () { return 401; }, getContentText: function () { return '{}'; } }; } };
var MailApp = { sendEmail: function () { } }, GmailApp = MailApp, ScriptApp = { getService: function () { return { getUrl: function () { return ''; } }; } };


/* ===== WuakaV2.gs ===== */
/**
 * ============================================================================
 *  LA WUAKA · MÓDULO V2 (servidor, Google Apps Script)
 *  Cumplimiento legal + caja diaria + fiado + PQR con radicado + ficha legal
 *  de cada tienda + reglas para licor y droguería.
 *
 *  Este archivo NO reemplaza tu servidor actual: se agrega como un archivo
 *  nuevo dentro del mismo proyecto de Apps Script y se conecta con UNA línea.
 *  Lee docs/GUIA-ACTUALIZACION.md antes de instalarlo.
 *
 *  Todas sus acciones empiezan por "wk." y responden con el mismo formato que
 *  el resto del servidor: { ok: true, data } o { ok: false, error, code }.
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

/* ---------------------------------------------------------------------------
 * 1. CONEXIÓN CON TU SERVIDOR
 * ------------------------------------------------------------------------- */

/**
 * Punto de entrada. Llámalo como PRIMERA línea dentro de tu función api():
 *
 *   function api(action, payload, token) {
 *     var wk = wkApi_(action, payload, token); if (wk) return wk;
 *     ... (tu código de siempre)
 *
 * Devuelve null cuando la acción no es del módulo V2, para que tu servidor siga igual.
 */
function wkApi_(action, payload, token) {
  if (typeof action !== 'string' || action.indexOf('wk.') !== 0) return null;
  TR_P = payload || {};
  try {
    var fn = WK_ACCIONES[action] || wkExtra_('acciones')[action] || null;
    if (!fn) return wkErr_('Acción no disponible: ' + action, 'NOPE');
    return { ok: true, data: fn(payload || {}, token || '') };
  } catch (e) {
    if (e && e.wk) return wkErr_(e.message, e.code);
    console.error('Módulo V2', action, e && e.stack ? e.stack : e);
    return wkErr_('No se pudo completar la operación. Intenta de nuevo.', 'SRV');
  }
}

/**
 * Solo si tu doPost NO llama a api(): pon esta línea como PRIMERA dentro de doPost(e).
 *
 *   function doPost(e) {
 *     var wkRes = wkDoPost_(e); if (wkRes) return wkRes;
 *     ...
 */
function wkDoPost_(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { return null; }
  var r = wkApi_(body.a, body.p, body.t);
  if (!r) return null;
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Cómo sabe el módulo quién es el usuario: le pregunta a tu propio servidor con
 * la acción "boot", que ya devuelve { user, tienda }. Así no hay que tocar tu
 * sistema de sesiones. El resultado se guarda 10 minutos en caché.
 */
var WK_FUNCION_SERVIDOR = 'api';   // nombre de tu función principal del servidor
var WK_ACCION_SESION = 'boot';     // acción que devuelve el usuario de la sesión

/* ---------------------------------------------------------------------------
 * 2. HOJAS Y CONFIGURACIÓN
 * ------------------------------------------------------------------------- */

var WK_ZONA = 'America/Bogota';

var WK_HOJAS = {
  WK_Config: ['clave', 'valor', 'actualizado', 'usuario'],
  WK_Consentimientos: ['id', 'fecha', 'canal', 'version', 'usuario_id', 'rol', 'nombre', 'email', 'telefono', 'acepta_terminos', 'acepta_datos', 'acepta_ubicacion', 'mayor_edad', 'navegador'],
  WK_PQR: ['radicado', 'fecha', 'tipo', 'estado', 'vence', 'nombre', 'email', 'telefono', 'usuario_id', 'tienda_id', 'pedido', 'asunto', 'descripcion', 'respuesta', 'fecha_respuesta', 'respondido_por'],
  WK_Caja: ['id', 'tienda_id', 'estado', 'apertura', 'abierta_por', 'base', 'cierre', 'cerrada_por', 'efectivo_esperado', 'efectivo_contado', 'diferencia', 'total_ventas', 'nota'],
  WK_CajaMov: ['id', 'caja_id', 'tienda_id', 'fecha', 'tipo', 'metodo', 'valor', 'concepto', 'pedido_id', 'usuario'],
  WK_FiadoClientes: ['id', 'tienda_id', 'nombre', 'telefono', 'cupo', 'nota', 'activo', 'creado', 'usuario'],
  WK_FiadoMov: ['id', 'cliente_id', 'tienda_id', 'fecha', 'tipo', 'valor', 'concepto', 'metodo', 'usuario'],
  WK_TiendaLegal: ['tienda_id', 'nombre_legal', 'tipo_doc', 'documento', 'direccion', 'telefono', 'correo', 'autorizacion_sanitaria', 'director_tecnico', 'vende_licor', 'palabras_licor', 'palabras_formula', 'actualizado', 'usuario']
};

/** Valores iniciales. Se editan desde la app: Panel → Operador y legal. */
var WK_CFG_DEFECTO = {
  OPERADOR_TIPO: 'NATURAL',
  OPERADOR_RAZON_SOCIAL: 'Rosembergth Castro Cervantes',
  OPERADOR_NIT: '',
  OPERADOR_REPRESENTANTE: 'Rosembergth Castro Cervantes',
  OPERADOR_DIRECCION: '',
  OPERADOR_MUNICIPIO: 'San Martín de Loba, Bolívar',
  OPERADOR_CORREO: 'prod.axv@gmail.com',
  OPERADOR_CORREO_DATOS: 'prod.axv@gmail.com',
  OPERADOR_TELEFONO: '333 601 7008',
  LEGAL_VERSION: '2026-12-27',
  LEGAL_NOTA: 'Los negocios, productos, precios y pedidos son de ejemplo. Lo que escribas aquí se guarda solo en tu navegador: no se envía a un servidor. No uses datos reales.',
  TARIFA_MENSUAL: 'en cabecera municipal: Vitrina $22.900, Negocio $39.900 y Negocio + Factura desde $64.900 al mes; en zona rural: $16.900, $29.900 y desde $48.900; en zona urbana: $28.900, $49.900 y Negocio + Factura a consultar',
  PQR_PLAZO_DIAS: '15',
  MOSTRAR_DEMO: 'NO',
  PALABRAS_LICOR: 'cerveza,aguardiente,ron,whisky,whiskey,vodka,tequila,vino,licor,champaña,champagne,brandy,ginebra,gin,anisado,sangría,sangria,michelada,guaro,pola,six pack,sixpack,águila,aguila,poker,club colombia,costeña,costenita,old parr,buchanan,medellín añejo,tres esquinas,antioqueño',
  PALABRAS_FORMULA: 'amoxicilina,ampicilina,azitromicina,claritromicina,cefalexina,cefradina,ciprofloxacino,ciprofloxacina,levofloxacino,doxiciclina,clindamicina,metronidazol,trimetoprim,sulfametoxazol,nitrofurantoína,nitrofurantoina,penicilina,dicloxacilina,tramadol,codeína,codeina,morfina,oxicodona,clonazepam,alprazolam,lorazepam,diazepam,zolpidem,fluoxetina,sertralina,escitalopram,amitriptilina,quetiapina,risperidona,haloperidol,carbamazepina,ácido valproico,valproato,fenitoína,levetiracetam,pregabalina,gabapentina,losartán,losartan,enalapril,metformina,glibenclamida,insulina,warfarina,prednisona,prednisolona,dexametasona,sildenafil,tadalafil,misoprostol,isotretinoína,isotretinoina,levotiroxina,atorvastatina,simvastatina,hidroclorotiazida,furosemida,amlodipino'
};

function wkLibro_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('WK_SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var activo = null;
  try { activo = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { activo = null; }
  if (activo) return activo;
  var nuevo = SpreadsheetApp.create('La Wuaka · Módulo V2');
  props.setProperty('WK_SHEET_ID', nuevo.getId());
  return nuevo;
}

/** Módulos que se suman a este (V3 vitrina, V4 chat y tableros): sus acciones, hojas y configuración. */
function wkExtra_(que) {
  var out = {}; var g = wkGlobal_();
  [['WK_ACCIONES_V3', 'WK_HOJAS_V3', 'WK_CFG_V3'], ['WK_ACCIONES_V4', 'WK_HOJAS_V4', 'WK_CFG_V4'], ['WK_ACCIONES_V5', 'WK_HOJAS_V5', 'WK_CFG_V5']].forEach(function (m) {
    var o = g[m[que === 'acciones' ? 0 : que === 'hojas' ? 1 : 2]];
    if (o) Object.keys(o).forEach(function (k) { out[k] = o[k]; });
  });
  return out;
}
/** Columnas de una hoja del módulo (V2, V3, V4 o V5). */
function wkCols_(nombre) { return WK_HOJAS[nombre] || wkExtra_('hojas')[nombre] || null; }

var WK_MEMO = {};
function wkHoja_(nombre) {
  if (WK_MEMO[nombre]) return WK_MEMO[nombre];
  var libro = wkLibro_();
  var h = libro.getSheetByName(nombre);
  var cols = wkCols_(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    h.setFrozenRows(1);
  } else if (h.getLastColumn() < cols.length) {
    h.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
  }
  WK_MEMO[nombre] = h;
  return h;
}

function wkFilas_(nombre) {
  var h = wkHoja_(nombre); var cols = wkCols_(nombre);
  var n = h.getLastRow();
  if (n < 2) return [];
  var vals = h.getRange(2, 1, n - 1, cols.length).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var o = { _fila: i + 2 };
    for (var j = 0; j < cols.length; j++) o[cols[j]] = vals[i][j] instanceof Date ? wkFecha_(vals[i][j]) : vals[i][j];
    out.push(o);
  }
  return out;
}

function wkAgregar_(nombre, obj) {
  if (nombre === 'WK_CajaMov') obj = trMarca_(obj);
  var cols = wkCols_(nombre);
  wkHoja_(nombre).appendRow(cols.map(function (c) { return obj[c] === undefined ? '' : obj[c]; }));
  return obj;
}

function wkActualizar_(nombre, fila, obj) {
  var cols = wkCols_(nombre);
  wkHoja_(nombre).getRange(fila, 1, 1, cols.length).setValues([cols.map(function (c) { return obj[c] === undefined ? '' : obj[c]; })]);
  return obj;
}

function wkConCandado_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) wkFallar_('El servidor está ocupado. Intenta en unos segundos.', 'BUSY');
  try { return fn(); } finally { lock.releaseLock(); }
}

function wkCfg_() {
  var c = {};
  Object.keys(WK_CFG_DEFECTO).forEach(function (k) { c[k] = WK_CFG_DEFECTO[k]; });
  var ex = wkExtra_('cfg'); Object.keys(ex).forEach(function (k) { c[k] = ex[k]; });
  wkFilas_('WK_Config').forEach(function (r) { if (r.clave) c[String(r.clave)] = String(r.valor); });
  return c;
}

/* ---------------------------------------------------------------------------
 * 3. UTILIDADES
 * ------------------------------------------------------------------------- */

function wkGlobal_() { return typeof globalThis !== 'undefined' ? globalThis : Function('return this')(); }
function wkErr_(msg, code) { return { ok: false, error: msg, code: code || 'ERR' }; }
function wkFallar_(msg, code) { var e = new Error(msg); e.wk = true; e.code = code || 'ERR'; throw e; }
function wkAhora_() { return Utilities.formatDate(new Date(), WK_ZONA, "yyyy-MM-dd'T'HH:mm:ss"); }
function wkHoy_() { return Utilities.formatDate(new Date(), WK_ZONA, 'yyyy-MM-dd'); }
function wkFecha_(d) { return Utilities.formatDate(d, WK_ZONA, "yyyy-MM-dd'T'HH:mm:ss"); }
function wkId_(p) { return p + Utilities.getUuid().replace(/-/g, '').slice(0, 12); }

/** Texto seguro: recorta, quita saltos raros y evita fórmulas en Sheets (=, +, -, @). */
function wkTxt_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (max) s = s.slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
/** Pesos enteros. Acepta 50000, "50.000", "$ 50.000" o un número de la hoja. */
function wkNum_(v) { if (typeof v === 'number') return isFinite(v) ? Math.round(v) : 0; var s = String(v == null ? '' : v).trim(); var neg = /^-/.test(s); var n = Number(s.replace(/[^\d]/g, '')) || 0; return neg ? -n : n; }
function wkSi_(v) { return v === true || String(v).toUpperCase() === 'SI' || String(v).toLowerCase() === 'true'; }

var WK_METODOS = ['efectivo', 'nequi', 'daviplata', 'transferencia', 'datafono', 'otro'];
function wkMetodo_(v) {
  var s = String(v || '').toLowerCase().trim();
  if (!s || /efect|contra/.test(s)) return 'efectivo';
  if (/nequi/.test(s)) return 'nequi';
  if (/davi/.test(s)) return 'daviplata';
  if (/dat[aá]f|tarjeta/.test(s)) return 'datafono';
  if (/transf|banc/.test(s)) return 'transferencia';
  return WK_METODOS.indexOf(s) >= 0 ? s : 'otro';
}

/** Suma días hábiles (lunes a viernes). No descuenta festivos: el plazo real puede ser un poco mayor. */
function wkDiasHabiles_(dias) {
  var d = new Date(); var n = 0;
  while (n < dias) { d.setDate(d.getDate() + 1); var w = d.getDay(); if (w !== 0 && w !== 6) n++; }
  return Utilities.formatDate(d, WK_ZONA, 'yyyy-MM-dd');
}

/* ---------------------------------------------------------------------------
 * 4. SESIÓN Y PERMISOS
 * ------------------------------------------------------------------------- */

function wkUsuario_(token) {
  if (!token) return null;
  var cache = CacheService.getScriptCache();
  var clave = 'wku_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token))).slice(0, 40);
  var guardado = cache.get(clave);
  if (guardado) return guardado === '-' ? null : JSON.parse(guardado);
  var fn = wkGlobal_()[WK_FUNCION_SERVIDOR];
  if (typeof fn !== 'function') wkFallar_('El módulo V2 no encuentra la función ' + WK_FUNCION_SERVIDOR + '() del servidor. Revisa la guía de instalación.', 'CFG');
  var r = fn(WK_ACCION_SESION, {}, token);
  var d = r && r.ok ? r.data : null;
  var u = d && d.user ? d.user : null;
  if (!u) { cache.put(clave, '-', 120); return null; }
  var t = d.tienda || null;
  var yo = {
    id: String(u.id || ''), rol: String(u.rol || 'cliente'), cargo: String(u.cargo || (u.rol === 'vendedor' ? 'dueno' : '')),
    tienda_id: String(u.tienda_id || (t && t.id) || ''), nombre: String(u.nombre || ''), email: String(u.email || ''), telefono: String(u.telefono || '')
  };
  cache.put(clave, JSON.stringify(yo), 600);
  return yo;
}

function wkExigirSesion_(token) {
  var u = wkUsuario_(token);
  if (!u) wkFallar_('Tu sesión expiró. Ingresa de nuevo.', 'AUTH');
  return u;
}
function wkEsAdmin_(u) { return u && (u.rol === 'admin' || u.rol === 'gestor'); }
function wkEsJefe_(u) { return u && u.rol === 'vendedor' && u.cargo !== 'vendedor'; }

/** Devuelve la tienda sobre la que puede operar el usuario (la suya, o cualquiera si es administrador). */
function wkTiendaDe_(u, p) {
  if (wkEsAdmin_(u) && p.tienda_id) return String(p.tienda_id);
  if (u.rol === 'vendedor' && u.tienda_id) return u.tienda_id;
  wkFallar_('Esta sección es para los negocios.', 'PERM');
}

/* ---------------------------------------------------------------------------
 * 5. ACCIONES
 * ------------------------------------------------------------------------- */

var WK_CLAVES_PUBLICAS = ['OPERADOR_TIPO', 'LEGAL_NOTA', 'OPERADOR_RAZON_SOCIAL', 'OPERADOR_NIT', 'OPERADOR_REPRESENTANTE', 'OPERADOR_DIRECCION', 'OPERADOR_MUNICIPIO', 'OPERADOR_CORREO', 'OPERADOR_CORREO_DATOS', 'OPERADOR_TELEFONO', 'LEGAL_VERSION', 'TARIFA_MENSUAL', 'PQR_PLAZO_DIAS', 'MOSTRAR_DEMO', 'PALABRAS_LICOR', 'PALABRAS_FORMULA'];

var WK_ACCIONES = {

  /* ----- configuración pública y estado de la autorización del usuario ----- */
  'wk.boot': function (p, t) {
    var c = wkCfg_(); var pub = {};
    WK_CLAVES_PUBLICAS.forEach(function (k) { pub[k] = c[k]; });
    var u = wkUsuario_(t); var consent = null;
    if (u) {
      var ultima = null;
      wkFilas_('WK_Consentimientos').forEach(function (r) { if (String(r.usuario_id) === u.id) ultima = r; });
      consent = { vigente: !!(ultima && String(ultima.version) === String(c.LEGAL_VERSION)), version: ultima ? String(ultima.version) : '', fecha: ultima ? String(ultima.fecha) : '' };
    }
    return { cfg: pub, consent: consent, yo: u ? { rol: u.rol, cargo: u.cargo, tienda_id: u.tienda_id } : null, v: 2 };
  },

  'wk.cfg.set': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!u || u.rol !== 'admin') wkFallar_('Solo el superadministrador cambia la configuración.', 'PERM');
    var cambios = p.cambios || {};
    return wkConCandado_(function () {
      var filas = wkFilas_('WK_Config'); var hechas = [];
      Object.keys(cambios).forEach(function (k) {
        if (WK_CLAVES_PUBLICAS.indexOf(k) < 0) return;
        var v = wkTxt_(cambios[k], k.indexOf('PALABRAS') === 0 ? 4000 : 300);
        var f = filas.filter(function (r) { return r.clave === k; })[0];
        var obj = { clave: k, valor: v, actualizado: wkAhora_(), usuario: u.nombre || u.id };
        if (f) wkActualizar_('WK_Config', f._fila, obj); else wkAgregar_('WK_Config', obj);
        hechas.push(k);
      });
      return { guardadas: hechas };
    });
  },

  /* ----- autorizaciones de datos (Ley 1581 de 2012, Decreto 1377 de 2013) ----- */
  'wk.consent': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkSi_(p.acepta_terminos) || !wkSi_(p.acepta_datos)) wkFallar_('Debes aceptar los términos y la política de datos.', 'VAL');
    return wkConCandado_(function () {
      return wkGuardarConsent_({ canal: p.canal || 'actualizacion', usuario_id: u.id, rol: u.rol, nombre: u.nombre, email: u.email, telefono: u.telefono }, p);
    });
  },

  'wk.consentPublico': function (p) {
    if (!wkSi_(p.acepta_terminos) || !wkSi_(p.acepta_datos)) wkFallar_('Debes aceptar los términos y la política de datos.', 'VAL');
    if (!p.email && !p.telefono) wkFallar_('Falta el correo o el teléfono.', 'VAL');
    return wkConCandado_(function () {
      return wkGuardarConsent_({ canal: p.canal || 'formulario', usuario_id: '', rol: wkTxt_(p.rol, 30), nombre: wkTxt_(p.nombre, 80), email: wkTxt_(p.email, 120), telefono: wkTxt_(p.telefono, 20) }, p);
    });
  },

  'wk.consent.lista': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var filas = wkFilas_('WK_Consentimientos').reverse().slice(0, 500);
    filas.forEach(function (r) { delete r._fila; });
    return { filas: filas };
  },

  /* ----- PQR con radicado (Ley 1480 de 2011, art. 50 literal g) ----- */
  'wk.pqr.crear': function (p, t) {
    var u = wkUsuario_(t);
    var tipo = ['peticion', 'queja', 'reclamo', 'sugerencia', 'datos'].indexOf(p.tipo) >= 0 ? p.tipo : 'peticion';
    var nombre = wkTxt_(p.nombre || (u && u.nombre), 80); var email = wkTxt_(p.email || (u && u.email), 120); var tel = wkTxt_(p.telefono || (u && u.telefono), 20);
    var desc = wkTxt_(p.descripcion, 3000);
    if (nombre.length < 3) wkFallar_('Escribe tu nombre.', 'VAL');
    if (!email && tel.replace(/\D/g, '').length < 7) wkFallar_('Deja un correo o un celular para responderte.', 'VAL');
    if (desc.length < 10) wkFallar_('Cuéntanos con más detalle qué pasó.', 'VAL');
    var cfg = wkCfg_();
    return wkConCandado_(function () {
      var anio = wkHoy_().slice(0, 4);
      var clave = 'PQR_CONSECUTIVO_' + anio;
      var filas = wkFilas_('WK_Config');
      var f = filas.filter(function (r) { return r.clave === clave; })[0];
      var n = (f ? wkNum_(f.valor) : 0) + 1;
      var obj = { clave: clave, valor: String(n), actualizado: wkAhora_(), usuario: 'sistema' };
      if (f) wkActualizar_('WK_Config', f._fila, obj); else wkAgregar_('WK_Config', obj);
      var radicado = 'WK-' + anio + '-' + ('00000' + n).slice(-6);
      var vence = wkDiasHabiles_(wkNum_(cfg.PQR_PLAZO_DIAS) || 15);
      wkAgregar_('WK_PQR', {
        radicado: radicado, fecha: wkAhora_(), tipo: tipo, estado: 'recibida', vence: vence, nombre: nombre, email: email, telefono: tel,
        usuario_id: u ? u.id : '', tienda_id: wkTxt_(p.tienda_id, 40), pedido: wkTxt_(p.pedido, 40), asunto: wkTxt_(p.asunto, 120), descripcion: desc
      });
      return { radicado: radicado, vence: vence };
    });
  },

  'wk.pqr.consultar': function (p) {
    var rad = String(p.radicado || '').trim().toUpperCase();
    var contacto = String(p.contacto || '').trim().toLowerCase();
    if (!rad || !contacto) wkFallar_('Escribe el radicado y el correo o celular con que lo enviaste.', 'VAL');
    var r = wkFilas_('WK_PQR').filter(function (x) { return String(x.radicado).toUpperCase() === rad; })[0];
    var digitos = contacto.replace(/\D/g, '');
    var coincide = r && (String(r.email).toLowerCase() === contacto || (digitos.length >= 7 && String(r.telefono).replace(/\D/g, '').slice(-7) === digitos.slice(-7)));
    if (!coincide) wkFallar_('No encontramos ese radicado con esos datos.', 'NOTFOUND');
    return { radicado: r.radicado, fecha: r.fecha, tipo: r.tipo, estado: r.estado, vence: r.vence, asunto: r.asunto, respuesta: r.respuesta, fecha_respuesta: r.fecha_respuesta };
  },

  'wk.pqr.lista': function (p, t) {
    var u = wkExigirSesion_(t);
    var todas = wkFilas_('WK_PQR');
    var vis;
    if (wkEsAdmin_(u) || u.rol === 'soporte') vis = todas;
    else if (u.rol === 'vendedor' && u.tienda_id) vis = todas.filter(function (r) { return String(r.tienda_id) === u.tienda_id; });
    else vis = todas.filter(function (r) { return String(r.usuario_id) === u.id; });
    if (p.estado) vis = vis.filter(function (r) { return r.estado === p.estado; });
    vis = vis.reverse().slice(0, 300);
    vis.forEach(function (r) { delete r._fila; });
    return { filas: vis, hoy: wkHoy_() };
  },

  'wk.pqr.responder': function (p, t) {
    var u = wkExigirSesion_(t);
    var respuesta = wkTxt_(p.respuesta, 3000);
    var estado = ['en_tramite', 'respondida', 'cerrada'].indexOf(p.estado) >= 0 ? p.estado : 'respondida';
    if (respuesta.length < 5) wkFallar_('Escribe la respuesta.', 'VAL');
    return wkConCandado_(function () {
      var r = wkFilas_('WK_PQR').filter(function (x) { return x.radicado === p.radicado; })[0];
      if (!r) wkFallar_('No existe ese radicado.', 'NOTFOUND');
      var puede = wkEsAdmin_(u) || (u.rol === 'vendedor' && u.tienda_id && String(r.tienda_id) === u.tienda_id);
      if (!puede) wkFallar_('No puedes responder este radicado.', 'PERM');
      r.respuesta = respuesta; r.estado = estado; r.fecha_respuesta = wkAhora_(); r.respondido_por = u.nombre || u.id;
      wkActualizar_('WK_PQR', r._fila, r);
      return { radicado: r.radicado, estado: estado };
    });
  },

  /* ----- caja diaria con arqueo ----- */
  'wk.caja.estado': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var cajas = wkFilas_('WK_Caja').filter(function (c) { return String(c.tienda_id) === tid; });
    var abierta = cajas.filter(function (c) { return c.estado === 'abierta'; })[0] || null;
    var movs = abierta ? wkFilas_('WK_CajaMov').filter(function (m) { return m.caja_id === abierta.id; }) : [];
    movs.forEach(function (m) { delete m._fila; });
    var hist = cajas.filter(function (c) { return c.estado === 'cerrada'; }).reverse().slice(0, 30);
    hist.forEach(function (c) { delete c._fila; });
    if (abierta) delete abierta._fila;
    return { caja: abierta, movs: movs, resumen: abierta ? wkResumenCaja_(abierta, movs) : null, historial: hist };
  },

  'wk.caja.abrir': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var base = wkNum_(p.base); if (base < 0) wkFallar_('La base no puede ser negativa.', 'VAL');
    return wkConCandado_(function () {
      var ya = wkFilas_('WK_Caja').filter(function (c) { return String(c.tienda_id) === tid && c.estado === 'abierta'; })[0];
      if (ya) wkFallar_('Ya hay una caja abierta desde ' + ya.apertura + '. Ciérrala primero.', 'VAL');
      var c = { id: wkId_('cj'), tienda_id: tid, estado: 'abierta', apertura: wkAhora_(), abierta_por: u.nombre || u.id, base: base };
      wkAgregar_('WK_Caja', c);
      return { caja: c };
    });
  },

  'wk.caja.mov': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var tipo = ['venta', 'ingreso', 'egreso'].indexOf(p.tipo) >= 0 ? p.tipo : '';
    var valor = wkNum_(p.valor);
    if (!tipo) wkFallar_('Tipo de movimiento no válido.', 'VAL');
    if (valor <= 0) wkFallar_('Escribe un valor mayor que cero.', 'VAL');
    if (tipo !== 'venta' && wkTxt_(p.concepto, 140).length < 3) wkFallar_('Escribe el concepto del movimiento.', 'VAL');
    return wkConCandado_(function () {
      var caja = wkCajaAbierta_(tid);
      var m = { id: wkId_('mv'), caja_id: caja.id, tienda_id: tid, fecha: wkAhora_(), tipo: tipo, metodo: wkMetodo_(p.metodo), valor: valor, concepto: wkTxt_(p.concepto, 140), pedido_id: '', usuario: u.nombre || u.id };
      wkAgregar_('WK_CajaMov', m);
      return { mov: m };
    });
  },

  /** Agrega a la caja abierta los pedidos de la app ya entregados, sin repetir los que ya estén. */
  'wk.caja.importar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var lista = Array.isArray(p.pedidos) ? p.pedidos.slice(0, 200) : [];
    return wkConCandado_(function () {
      var caja = wkCajaAbierta_(tid);
      var ya = {};
      wkFilas_('WK_CajaMov').forEach(function (m) { if (String(m.tienda_id) === tid && m.pedido_id) ya[String(m.pedido_id)] = 1; });
      var n = 0; var total = 0;
      lista.forEach(function (x) {
        var pid = wkTxt_(x.id, 40); var v = wkNum_(x.total);
        if (!pid || ya[pid] || v <= 0) return;
        wkAgregar_('WK_CajaMov', { id: wkId_('mv'), caja_id: caja.id, tienda_id: tid, fecha: wkAhora_(), tipo: 'venta', metodo: wkMetodo_(x.metodo), valor: v, concepto: 'Pedido de la app ' + wkTxt_(x.codigo || pid, 30), pedido_id: pid, usuario: u.nombre || u.id });
        ya[pid] = 1; n++; total += v;
      });
      return { agregados: n, total: total };
    });
  },

  'wk.caja.cerrar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (p.contado === undefined || p.contado === '') wkFallar_('Cuenta el efectivo y escribe cuánto hay.', 'VAL');
    var contado = wkNum_(p.contado);
    return wkConCandado_(function () {
      var caja = wkCajaAbierta_(tid);
      var movs = wkFilas_('WK_CajaMov').filter(function (m) { return m.caja_id === caja.id; });
      var res = wkResumenCaja_(caja, movs);
      var c = wkFilas_('WK_Caja').filter(function (x) { return x.id === caja.id; })[0];
      c.estado = 'cerrada'; c.cierre = wkAhora_(); c.cerrada_por = u.nombre || u.id;
      c.efectivo_esperado = res.efectivo_esperado; c.efectivo_contado = contado; c.diferencia = contado - res.efectivo_esperado;
      c.total_ventas = res.total_ventas; c.nota = wkTxt_(p.nota, 300);
      wkActualizar_('WK_Caja', c._fila, c);
      delete c._fila;
      return { caja: c, resumen: res };
    });
  },

  /* ----- fiado: clientes, cargos y abonos ----- */
  'wk.fiado.lista': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var clientes = wkFilas_('WK_FiadoClientes').filter(function (c) { return String(c.tienda_id) === tid; });
    var movs = wkFilas_('WK_FiadoMov').filter(function (m) { return String(m.tienda_id) === tid; });
    var saldo = {}; var ultimo = {};
    movs.forEach(function (m) {
      var k = String(m.cliente_id); saldo[k] = (saldo[k] || 0) + (m.tipo === 'abono' ? -1 : 1) * wkNum_(m.valor);
      if (!ultimo[k] || m.fecha > ultimo[k]) ultimo[k] = m.fecha;
    });
    var out = clientes.map(function (c) {
      return { id: c.id, nombre: c.nombre, telefono: c.telefono, cupo: wkNum_(c.cupo), nota: c.nota, activo: c.activo !== false && String(c.activo) !== 'NO', saldo: saldo[c.id] || 0, ultimo: ultimo[c.id] || c.creado };
    }).sort(function (a, b) { return b.saldo - a.saldo; });
    var total = out.reduce(function (a, c) { return a + Math.max(0, c.saldo); }, 0);
    return { clientes: out, total: total };
  },

  'wk.fiado.cliente': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var nombre = wkTxt_(p.nombre, 80);
    if (nombre.length < 3) wkFallar_('Escribe el nombre del cliente.', 'VAL');
    return wkConCandado_(function () {
      var filas = wkFilas_('WK_FiadoClientes');
      if (p.id) {
        var c = filas.filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
        if (!c) wkFallar_('Cliente no encontrado.', 'NOTFOUND');
        if (!wkEsJefe_(u) && !wkEsAdmin_(u) && wkNum_(p.cupo) !== wkNum_(c.cupo)) wkFallar_('Solo el dueño o el administrador cambia el cupo.', 'PERM');
        c.nombre = nombre; c.telefono = wkTxt_(p.telefono, 20); c.cupo = wkNum_(p.cupo); c.nota = wkTxt_(p.nota, 200); c.activo = p.activo === false ? 'NO' : 'SI';
        wkActualizar_('WK_FiadoClientes', c._fila, c); delete c._fila;
        return { cliente: c };
      }
      var nuevo = { id: wkId_('fc'), tienda_id: tid, nombre: nombre, telefono: wkTxt_(p.telefono, 20), cupo: wkNum_(p.cupo), nota: wkTxt_(p.nota, 200), activo: 'SI', creado: wkAhora_(), usuario: u.nombre || u.id };
      wkAgregar_('WK_FiadoClientes', nuevo);
      return { cliente: nuevo };
    });
  },

  'wk.fiado.mov': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var tipo = p.tipo === 'abono' ? 'abono' : p.tipo === 'cargo' ? 'cargo' : '';
    var valor = wkNum_(p.valor);
    if (!tipo) wkFallar_('Tipo no válido.', 'VAL');
    if (valor <= 0) wkFallar_('Escribe un valor mayor que cero.', 'VAL');
    return wkConCandado_(function () {
      var c = wkFilas_('WK_FiadoClientes').filter(function (x) { return x.id === p.cliente_id && String(x.tienda_id) === tid; })[0];
      if (!c) wkFallar_('Cliente no encontrado.', 'NOTFOUND');
      var saldo = 0;
      wkFilas_('WK_FiadoMov').forEach(function (m) { if (m.cliente_id === c.id) saldo += (m.tipo === 'abono' ? -1 : 1) * wkNum_(m.valor); });
      if (tipo === 'cargo') {
        if (String(c.activo) === 'NO') wkFallar_('Este cliente tiene el fiado suspendido.', 'VAL');
        var cupo = wkNum_(c.cupo);
        if (cupo > 0 && saldo + valor > cupo && !(p.forzar && (wkEsJefe_(u) || wkEsAdmin_(u)))) wkFallar_('Supera el cupo de ' + cupo + '. Saldo actual: ' + saldo + '.', 'CUPO');
      } else if (valor > saldo) wkFallar_('El abono es mayor que lo que debe (' + saldo + ').', 'VAL');
      var m = { id: wkId_('fm'), cliente_id: c.id, tienda_id: tid, fecha: wkAhora_(), tipo: tipo, valor: valor, concepto: wkTxt_(p.concepto, 140), metodo: tipo === 'abono' ? wkMetodo_(p.metodo) : '', usuario: u.nombre || u.id };
      wkAgregar_('WK_FiadoMov', m);
      var enCaja = false;
      if (tipo === 'abono' && p.a_caja !== false) {
        var caja = wkFilas_('WK_Caja').filter(function (x) { return String(x.tienda_id) === tid && x.estado === 'abierta'; })[0];
        if (caja) {
          wkAgregar_('WK_CajaMov', { id: wkId_('mv'), caja_id: caja.id, tienda_id: tid, fecha: wkAhora_(), tipo: 'abono_fiado', metodo: m.metodo, valor: valor, concepto: 'Abono de ' + c.nombre, pedido_id: '', usuario: u.nombre || u.id });
          enCaja = true;
        }
      }
      return { mov: m, saldo: saldo + (tipo === 'abono' ? -valor : valor), en_caja: enCaja };
    });
  },

  'wk.fiado.detalle': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var c = wkFilas_('WK_FiadoClientes').filter(function (x) { return x.id === p.cliente_id && String(x.tienda_id) === tid; })[0];
    if (!c) wkFallar_('Cliente no encontrado.', 'NOTFOUND');
    delete c._fila;
    var movs = wkFilas_('WK_FiadoMov').filter(function (m) { return m.cliente_id === c.id; });
    var saldo = 0; movs.forEach(function (m) { delete m._fila; saldo += (m.tipo === 'abono' ? -1 : 1) * wkNum_(m.valor); });
    return { cliente: c, movs: movs.reverse(), saldo: saldo };
  },

  /* ----- ficha legal de la tienda (Ley 1480, art. 53) y reglas de licor y droguería ----- */
  'wk.tienda.info': function (p) {
    var r = wkFilas_('WK_TiendaLegal').filter(function (x) { return String(x.tienda_id) === String(p.tienda_id); })[0];
    if (!r) return { tienda_id: p.tienda_id, completa: false };
    var doc = String(r.documento || '').replace(/^'/, '');
    var esNit = r.tipo_doc === 'NIT';
    return {
      tienda_id: r.tienda_id, completa: !!(r.nombre_legal && r.documento && r.direccion && r.telefono),
      nombre_legal: r.nombre_legal, tipo_doc: r.tipo_doc, documento: esNit ? doc : (doc.length > 4 ? '••••' + doc.slice(-4) : doc),
      direccion: r.direccion, telefono: r.telefono, correo: r.correo, autorizacion_sanitaria: r.autorizacion_sanitaria, director_tecnico: r.director_tecnico,
      vende_licor: String(r.vende_licor) === 'SI', palabras_licor: r.palabras_licor, palabras_formula: r.palabras_formula, actualizado: r.actualizado
    };
  },

  'wk.tienda.propia': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var r = wkFilas_('WK_TiendaLegal').filter(function (x) { return String(x.tienda_id) === tid; })[0] || { tienda_id: tid };
    delete r._fila;
    return r;
  },

  'wk.tienda.legal.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM');
    var tipo = ['CC', 'NIT', 'CE', 'PPT'].indexOf(p.tipo_doc) >= 0 ? p.tipo_doc : 'CC';
    var obj = {
      tienda_id: tid, nombre_legal: wkTxt_(p.nombre_legal, 120), tipo_doc: tipo, documento: tipo === 'NIT' ? wkTxt_(p.documento, 20).replace(/[^\d\-.]/g, '') : wkTxt_(p.documento, 20).replace(/[^\dA-Za-z]/g, ''),
      direccion: wkTxt_(p.direccion, 160), telefono: wkTxt_(p.telefono, 20), correo: wkTxt_(p.correo, 120),
      autorizacion_sanitaria: wkTxt_(p.autorizacion_sanitaria, 120), director_tecnico: wkTxt_(p.director_tecnico, 120),
      vende_licor: wkSi_(p.vende_licor) ? 'SI' : 'NO', palabras_licor: wkTxt_(p.palabras_licor, 1500), palabras_formula: wkTxt_(p.palabras_formula, 1500),
      actualizado: wkAhora_(), usuario: u.nombre || u.id
    };
    if (obj.nombre_legal.length < 3 || obj.documento.length < 5 || obj.direccion.length < 5 || obj.telefono.replace(/\D/g, '').length < 7) wkFallar_('Completa nombre o razón social, documento, dirección y teléfono.', 'VAL');
    return wkConCandado_(function () {
      var r = wkFilas_('WK_TiendaLegal').filter(function (x) { return String(x.tienda_id) === tid; })[0];
      if (r) wkActualizar_('WK_TiendaLegal', r._fila, obj); else wkAgregar_('WK_TiendaLegal', obj);
      return obj;
    });
  },

  'wk.reglas.multi': function (p) {
    var ids = (Array.isArray(p.ids) ? p.ids : []).map(String).slice(0, 50);
    var out = {};
    wkFilas_('WK_TiendaLegal').forEach(function (r) {
      if (ids.indexOf(String(r.tienda_id)) >= 0) out[r.tienda_id] = { vende_licor: String(r.vende_licor) === 'SI', palabras_licor: r.palabras_licor, palabras_formula: r.palabras_formula };
    });
    return out;
  }
};

/* ---------------------------------------------------------------------------
 * 6. AYUDANTES DE CAJA Y CONSENTIMIENTO
 * ------------------------------------------------------------------------- */

function wkCajaAbierta_(tid) {
  var c = wkFilas_('WK_Caja').filter(function (x) { return String(x.tienda_id) === tid && x.estado === 'abierta'; })[0];
  if (!c) wkFallar_('Primero abre la caja del día.', 'CAJA');
  return c;
}

function wkResumenCaja_(caja, movs) {
  var porMetodo = {}; var ventas = 0; var ingresos = 0; var egresos = 0; var abonos = 0; var efectivo = wkNum_(caja.base);
  movs.forEach(function (m) {
    var v = wkNum_(m.valor); var met = m.metodo || 'efectivo';
    if (m.tipo === 'venta') { ventas += v; porMetodo[met] = (porMetodo[met] || 0) + v; }
    if (m.tipo === 'abono_fiado') { abonos += v; porMetodo[met] = (porMetodo[met] || 0) + v; }
    if (m.tipo === 'ingreso') ingresos += v;
    if (m.tipo === 'egreso') egresos += v;
    if (met === 'efectivo') efectivo += (m.tipo === 'egreso' ? -v : v);
  });
  return { base: wkNum_(caja.base), total_ventas: ventas, abonos_fiado: abonos, ingresos: ingresos, egresos: egresos, por_metodo: porMetodo, efectivo_esperado: efectivo, movimientos: movs.length };
}

function wkGuardarConsent_(quien, p) {
  var cfg = wkCfg_();
  var r = {
    id: wkId_('ck'), fecha: wkAhora_(), canal: wkTxt_(quien.canal, 40), version: wkTxt_(p.version || cfg.LEGAL_VERSION, 20),
    usuario_id: quien.usuario_id, rol: quien.rol, nombre: quien.nombre, email: quien.email, telefono: quien.telefono,
    acepta_terminos: 'SI', acepta_datos: 'SI', acepta_ubicacion: wkSi_(p.acepta_ubicacion) ? 'SI' : 'NO', mayor_edad: wkSi_(p.mayor_edad) ? 'SI' : 'NO',
    navegador: wkTxt_(p.navegador, 200)
  };
  wkAgregar_('WK_Consentimientos', r);
  return { id: r.id, fecha: r.fecha, version: r.version };
}

/* ---------------------------------------------------------------------------
 * 7. INSTALACIÓN Y PRUEBA (ejecutar desde el editor de Apps Script)
 * ------------------------------------------------------------------------- */

/** Ejecuta esta función UNA vez desde el editor: crea las hojas y pide los permisos. */
function wkInstalar() {
  Object.keys(WK_HOJAS).forEach(function (n) { wkHoja_(n); });
  Object.keys(wkExtra_('hojas')).forEach(function (n) { wkHoja_(n); });
  var filas = wkFilas_('WK_Config'); var existentes = {};
  filas.forEach(function (r) { existentes[r.clave] = 1; });
  var defecto = {}; Object.keys(WK_CFG_DEFECTO).forEach(function (k) { defecto[k] = WK_CFG_DEFECTO[k]; });
  var ex = wkExtra_('cfg'); Object.keys(ex).forEach(function (k) { defecto[k] = ex[k]; });
  Object.keys(defecto).forEach(function (k) {
    if (!existentes[k]) wkAgregar_('WK_Config', { clave: k, valor: defecto[k], actualizado: wkAhora_(), usuario: 'instalación' });
  });
  if (typeof wkInstalarV3_ === 'function') wkInstalarV3_();
  if (typeof wkInstalarV4_ === 'function') wkInstalarV4_();
  if (typeof wkInstalarV5_ === 'function') wkInstalarV5_();
  var libro = wkLibro_();
  console.log('Módulo V2 instalado en: ' + libro.getName() + ' (' + libro.getUrl() + ')');
  console.log('Función del servidor encontrada: ' + (typeof wkGlobal_()[WK_FUNCION_SERVIDOR] === 'function' ? 'sí' : 'NO, revisa WK_FUNCION_SERVIDOR'));
  return libro.getUrl();
}

/** Prueba rápida sin sesión: debe imprimir la configuración pública. */
function wkProbar() {
  var r = wkApi_('wk.boot', {}, '');
  console.log(JSON.stringify(r, null, 2));
  return r;
}


/* ===== WuakaV3.gs ===== */
/**
 * ============================================================================
 *  LA WUAKA · MÓDULO V3 · VITRINA (servidor, Google Apps Script)
 *  Pautas con texto animado (etiqueta, precio, precio antes), tipos de
 *  negocio con foto (incluye Billares), perfil público de cada tienda
 *  (dueño, promoción de la semana y cupones visibles).
 *
 *  Va como un archivo más del proyecto, junto a WuakaV2.gs. No necesita otra
 *  línea en tu servidor: usa la misma conexión del módulo V2 (wkApi_).
 *  Todas las respuestas tienen el mismo formato: { ok, data } o { ok, error }.
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_HOJAS_V3 = {
  WK_PautaExtra: ['clave', 'etiqueta', 'precio', 'precio_antes', 'tienda_id', 'referencial', 'actualizado', 'usuario'],
  WK_Tipos: ['nombre', 'foto', 'orden', 'activo', 'actualizado', 'usuario'],
  WK_TiendaPerfil: ['tienda_id', 'dueno_nombre', 'dueno_foto', 'dueno_rol', 'dueno_frase', 'desde', 'promo_titulo', 'promo_texto', 'promo_foto', 'cupones', 'actualizado', 'usuario']
};

/** Valores iniciales de la vitrina (quedan en la hoja WK_Config). */
var WK_CFG_V3 = {
  PAUTAS_SOLO_IMAGEN: 'OCULTAR',   // OCULTAR = las pautas que son solo una imagen con el texto pegado no salen en el slider animado
  FOTOS_MUESTRA: 'SI',             // SI = mientras no haya fotos reales, se usan fotos de referencia marcadas como tales
  BOTON_INICIO: 'Entra a la vitrina del territorio'   // texto del botón grande de la bienvenida (se cambia en Tipos de negocio)
};

/** Los tipos de negocio del ZODE de Loba (nov. 2026), en el orden de la portada. */
var WK_TIPOS_DEFECTO = ['Comercio', 'Gastronomía', 'Cantinas', 'Discotecas', 'Billares', 'Almacén', 'Ferretería', 'Hoteles', 'Carnicería', 'Farmacia', 'Depósitos', 'Gastro bar', 'Educación', 'Deporte', 'Artesanías', 'Servicios', 'Muebles', 'Ropa', 'Calzado', 'Bebés y niños', 'Gimnasio', 'Hogar a crédito', 'Papelería', 'Viajes y carga', 'Panadería', 'Belleza'];

var WK_PAUTAS_CLAVES = ['BANNER_1', 'BANNER_2', 'BANNER_3', 'BANNER_4', 'BANNER_5', 'PROMO_1', 'PROMO_2'];
var WK_CACHE_VITRINA = 'wk3_vitrina';

function wkUrl_(v) {
  var s = String(v == null ? '' : v).trim();
  return /^https:\/\/[^\s"'<>]+$/i.test(s) && s.length <= 600 ? s : '';
}
function wkTiendaPerfilCache_(tid) { return 'wk3_perfil_' + String(tid).replace(/[^\w-]/g, '').slice(0, 60); }
function wkOlvidarVitrina_(tid) {
  var c = CacheService.getScriptCache();
  c.remove(WK_CACHE_VITRINA);
  if (tid) c.remove(wkTiendaPerfilCache_(tid));
}

function wkTiposLista_() {
  var filas = wkFilas_('WK_Tipos');
  if (!filas.length) return WK_TIPOS_DEFECTO.map(function (n, i) { return { nombre: n, foto: '', orden: i + 1, activo: true }; });
  return filas.filter(function (r) { return r.nombre; }).map(function (r) {
    return { nombre: String(r.nombre), foto: wkUrl_(r.foto), orden: Number(r.orden) || 99, activo: String(r.activo).toUpperCase() !== 'NO' };
  }).sort(function (a, b) { return a.orden - b.orden; });
}

function wkCupones_(v) {
  var lista = [];
  try { lista = JSON.parse(String(v || '[]')); } catch (e) { lista = []; }
  if (!Array.isArray(lista)) return [];
  return lista.slice(0, 3).map(function (c) {
    return { codigo: String(c.codigo || '').toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 20), titulo: String(c.titulo || '').slice(0, 30), condicion: String(c.condicion || '').slice(0, 60), vence: String(c.vence || '').slice(0, 40) };
  }).filter(function (c) { return c.codigo && c.titulo; });
}

function wkPerfilPublico_(r, tid) {
  r = r || {};
  var legal = wkFilas_('WK_TiendaLegal').filter(function (x) { return String(x.tienda_id) === String(tid); })[0];
  return {
    tienda_id: String(tid),
    dueno_nombre: String(r.dueno_nombre || ''), dueno_foto: wkUrl_(r.dueno_foto), dueno_rol: String(r.dueno_rol || ''), dueno_frase: String(r.dueno_frase || ''), desde: String(r.desde || ''),
    promo_titulo: String(r.promo_titulo || ''), promo_texto: String(r.promo_texto || ''), promo_foto: wkUrl_(r.promo_foto),
    cupones: wkCupones_(r.cupones),
    identificado: !!(legal && legal.nombre_legal && legal.documento && legal.direccion && legal.telefono),
    vende_licor: !!(legal && String(legal.vende_licor) === 'SI')
  };
}

var WK_ACCIONES_V3 = {

  /* ----- todo lo que necesita la portada, en una sola llamada (con caché de 5 minutos) ----- */
  'wk.vitrina': function () {
    var cache = CacheService.getScriptCache();
    var g = cache.get(WK_CACHE_VITRINA);
    if (g) return JSON.parse(g);
    var c = wkCfg_();
    var pautas = {};
    wkFilas_('WK_PautaExtra').forEach(function (r) {
      if (WK_PAUTAS_CLAVES.indexOf(String(r.clave)) < 0) return;
      pautas[r.clave] = { etiqueta: String(r.etiqueta || ''), precio: wkNum_(r.precio), precio_antes: wkNum_(r.precio_antes), tienda_id: String(r.tienda_id || ''), referencial: String(r.referencial).toUpperCase() === 'SI' };
    });
    var out = { cfg: { PAUTAS_SOLO_IMAGEN: c.PAUTAS_SOLO_IMAGEN || 'OCULTAR', FOTOS_MUESTRA: c.FOTOS_MUESTRA || 'SI', BOTON_INICIO: String(c.BOTON_INICIO || WK_CFG_V3.BOTON_INICIO).replace(/^'(?=[=+\-@])/, '') }, pautas: pautas, tipos: wkTiposLista_() };
    cache.put(WK_CACHE_VITRINA, JSON.stringify(out), 300);
    return out;
  },

  /* ----- datos extra de una pauta (lo demás se guarda con pautaSave, como siempre) ----- */
  'wk.pauta.extra': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkEsAdmin_(u)) wkFallar_('Solo la administración maneja las pautas.', 'PERM');
    var k = String(p.clave || '');
    if (WK_PAUTAS_CLAVES.indexOf(k) < 0) wkFallar_('Pauta desconocida.', 'VAL');
    var precio = Math.max(0, wkNum_(p.precio)); var antes = Math.max(0, wkNum_(p.precio_antes));
    if (antes && precio && antes <= precio) wkFallar_('El precio anterior debe ser mayor que el precio de ahora.', 'VAL');
    if (antes && !precio) wkFallar_('Si pones precio anterior, pon también el precio de ahora.', 'VAL');
    var obj = { clave: k, etiqueta: wkTxt_(p.etiqueta, 30), precio: precio || '', precio_antes: antes || '', tienda_id: wkTxt_(p.tienda_id, 60), referencial: p.referencial ? 'SI' : 'NO', actualizado: wkAhora_(), usuario: u.nombre || u.id };
    return wkConCandado_(function () {
      var f = wkFilas_('WK_PautaExtra').filter(function (r) { return r.clave === k; })[0];
      if (f) wkActualizar_('WK_PautaExtra', f._fila, obj); else wkAgregar_('WK_PautaExtra', obj);
      wkOlvidarVitrina_();
      return { clave: k };
    });
  },

  /* ----- opciones de la vitrina ----- */
  'wk.vitrina.cfg': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkEsAdmin_(u)) wkFallar_('Solo la administración cambia estas opciones.', 'PERM');
    var cambios = {};
    if (p.PAUTAS_SOLO_IMAGEN) cambios.PAUTAS_SOLO_IMAGEN = p.PAUTAS_SOLO_IMAGEN === 'MOSTRAR' ? 'MOSTRAR' : 'OCULTAR';
    if (p.FOTOS_MUESTRA) cambios.FOTOS_MUESTRA = p.FOTOS_MUESTRA === 'NO' ? 'NO' : 'SI';
    if (p.BOTON_INICIO !== undefined) { var bt = wkTxt_(String(p.BOTON_INICIO).replace(/\s+/g, ' ').trim(), 32); if (bt.length < 3) wkFallar_('Escribe el texto del botón (de 3 a 32 letras).', 'VAL'); cambios.BOTON_INICIO = bt; }
    return wkConCandado_(function () {
      var filas = wkFilas_('WK_Config');
      Object.keys(cambios).forEach(function (k) {
        var f = filas.filter(function (r) { return r.clave === k; })[0];
        var obj = { clave: k, valor: cambios[k], actualizado: wkAhora_(), usuario: u.nombre || u.id };
        if (f) wkActualizar_('WK_Config', f._fila, obj); else wkAgregar_('WK_Config', obj);
      });
      wkOlvidarVitrina_();
      return { guardadas: Object.keys(cambios) };
    });
  },

  /* ----- tipos de negocio con su foto y su orden ----- */
  'wk.tipos.set': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkEsAdmin_(u)) wkFallar_('Solo la administración cambia los tipos de negocio.', 'PERM');
    var lista = Array.isArray(p.tipos) ? p.tipos.slice(0, 30) : [];
    var vistos = {};
    var filas = lista.map(function (x, i) {
      var n = wkTxt_(x.nombre, 40);
      if (!n || vistos[n.toLowerCase()]) return null; vistos[n.toLowerCase()] = 1;
      return [n, wkUrl_(x.foto), i + 1, x.activo === false ? 'NO' : 'SI', wkAhora_(), u.nombre || u.id];
    }).filter(Boolean);
    if (!filas.length) wkFallar_('Deja al menos un tipo de negocio.', 'VAL');
    return wkConCandado_(function () {
      var h = wkHoja_('WK_Tipos'); var n = h.getLastRow();
      if (n > 1) h.getRange(2, 1, n - 1, WK_HOJAS_V3.WK_Tipos.length).clearContent();
      h.getRange(2, 1, filas.length, WK_HOJAS_V3.WK_Tipos.length).setValues(filas);
      wkOlvidarVitrina_();
      return { tipos: wkTiposLista_() };
    });
  },

  /* ----- perfil público de una tienda (con caché de 5 minutos) ----- */
  'wk.tienda.perfil': function (p) {
    var tid = String(p.tienda_id || ''); if (!tid) wkFallar_('Falta la tienda.', 'VAL');
    var cache = CacheService.getScriptCache(); var k = wkTiendaPerfilCache_(tid);
    var g = cache.get(k); if (g) return JSON.parse(g);
    var r = wkFilas_('WK_TiendaPerfil').filter(function (x) { return String(x.tienda_id) === tid; })[0];
    var out = wkPerfilPublico_(r, tid);
    cache.put(k, JSON.stringify(out), 300);
    return out;
  },

  'wk.tienda.perfil.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM');
    var cupones = wkCupones_(JSON.stringify(Array.isArray(p.cupones) ? p.cupones : []));
    var obj = {
      tienda_id: tid, dueno_nombre: wkTxt_(p.dueno_nombre, 60), dueno_foto: wkUrl_(p.dueno_foto), dueno_rol: wkTxt_(p.dueno_rol, 80), dueno_frase: wkTxt_(p.dueno_frase, 220), desde: wkTxt_(p.desde, 4).replace(/[^\d]/g, ''),
      promo_titulo: wkTxt_(p.promo_titulo, 50), promo_texto: wkTxt_(p.promo_texto, 120), promo_foto: wkUrl_(p.promo_foto),
      cupones: JSON.stringify(cupones), actualizado: wkAhora_(), usuario: u.nombre || u.id
    };
    return wkConCandado_(function () {
      var f = wkFilas_('WK_TiendaPerfil').filter(function (r) { return String(r.tienda_id) === tid; })[0];
      if (f) wkActualizar_('WK_TiendaPerfil', f._fila, obj); else wkAgregar_('WK_TiendaPerfil', obj);
      wkOlvidarVitrina_(tid);
      return wkPerfilPublico_(obj, tid);
    });
  }
};

/** La llama wkInstalar(): deja los 12 tipos de negocio en su hoja si está vacía. */
function wkInstalarV3_() {
  Object.keys(WK_HOJAS_V3).forEach(function (n) { wkHoja_(n); });
  if (!wkFilas_('WK_Tipos').length) {
    WK_TIPOS_DEFECTO.forEach(function (n, i) { wkAgregar_('WK_Tipos', { nombre: n, foto: '', orden: i + 1, activo: 'SI', actualizado: wkAhora_(), usuario: 'instalación' }); });
  }
  wkOlvidarVitrina_();
  console.log('Módulo V3 (vitrina) listo: ' + WK_TIPOS_DEFECTO.length + ' tipos de negocio.');
}

/** Prueba rápida sin sesión: debe imprimir los tipos de negocio y las opciones de la vitrina. */
function wkProbarV3() {
  var r = wkApi_('wk.vitrina', {}, '');
  console.log(JSON.stringify(r, null, 2));
  return r;
}


/* ===== WuakaV4.gs ===== */
/**
 * ============================================================================
 *  LA WUAKA · MÓDULO V4 · CHAT Y TABLEROS POR TIPO DE NEGOCIO (servidor)
 *
 *  1. Chat interno por pedido (cliente ↔ negocio, cliente ↔ domiciliario) y por
 *     solicitud (reservas, cotizaciones, apartados), con mensajes sin leer.
 *  2. Tableros: mesas y billares con cuenta y tiempo, comandas, habitaciones,
 *     cover de discoteca, apartados con abonos, cotizaciones con flete.
 *     Todo lo que se cobra entra a la Caja del día del módulo V2.
 *  3. Solicitudes del cliente al negocio: reservar mesa o habitación, pedir
 *     cotización o apartado. El negocio confirma o rechaza.
 *
 *  Va como un archivo más del proyecto, junto a WuakaV2.gs y WuakaV3.gs.
 *  No necesita otra línea en tu servidor.
 *
 *  Quién puede ver un chat de pedido lo decide TU servidor: el módulo le pide
 *  el pedido con el token del usuario (acción "get"). Si tu servidor se lo
 *  entrega, el usuario es parte del pedido. Así no se duplican los permisos.
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_HOJAS_V4 = {
  WK_Chat: ['id', 'ref', 'hilo', 'fecha', 'ms', 'de_id', 'de_rol', 'de_nombre', 'texto', 'tienda_id', 'cliente_id', 'domi_id', 'titulo', 'reporte'],
  WK_ChatLeido: ['clave', 'usuario_id', 'ref', 'hilo', 'ms'],
  WK_TableroCfg: ['tienda_id', 'cfg', 'actualizado', 'usuario'],
  WK_Recursos: ['id', 'tienda_id', 'tipo', 'nombre', 'detalle', 'tarifa', 'unidad', 'estado', 'desde', 'cuenta_id', 'orden', 'activo'],
  WK_Cuentas: ['id', 'tienda_id', 'recurso_id', 'recurso_nombre', 'estado', 'apertura', 'apertura_ms', 'cierre', 'items', 'tiempo_min', 'valor_tiempo', 'total', 'metodo', 'cliente', 'nota', 'abierta_por', 'cerrada_por'],
  WK_Cover: ['id', 'tienda_id', 'noche', 'fecha', 'cantidad', 'valor_unit', 'total', 'metodo', 'usuario'],
  WK_Solicitudes: ['id', 'tienda_id', 'tienda_nombre', 'tipo', 'cliente_id', 'cliente_nombre', 'telefono', 'fecha', 'hora', 'personas', 'noches', 'detalle', 'direccion', 'estado', 'respuesta', 'valor', 'creado', 'actualizado'],
  WK_Apartados: ['id', 'tienda_id', 'cliente', 'telefono', 'detalle', 'total', 'abonado', 'estado', 'vence', 'creado', 'usuario', 'abonos'],
  WK_Cotizaciones: ['id', 'tienda_id', 'numero', 'cliente', 'telefono', 'direccion', 'items', 'flete', 'total', 'estado', 'solicitud_id', 'creado', 'usuario']
};

var WK_CFG_V4 = {
  CHAT_HORAS_CIERRE: '48',        // horas que el chat de un pedido sigue abierto después de entregado o cancelado
  NOTIFICAR_FUNCION: ''           // opcional: nombre de la función de TU servidor que crea notificaciones (ver la guía)
};

var WK_ESTADOS_FINALES = ['entregado', 'cancelado', 'rechazado'];
var WK_TIPOS_SOL = { reserva_mesa: 'Reserva de mesa', reserva_habitacion: 'Reserva de habitación', cotizacion: 'Cotización', apartado: 'Apartado' };

/* ---------------------------------------------------------------------------
 * Ayudantes
 * ------------------------------------------------------------------------- */
function wkMs_() { return Date.now(); }
function wkJson_(v, def) { try { var x = JSON.parse(String(v || '')); return x == null ? def : x; } catch (e) { return def; } }
function wkLimite_(clave, max, seg) {
  var c = CacheService.getScriptCache(); var k = 'wk4_lim_' + clave; var n = Number(c.get(k) || 0);
  if (n >= max) wkFallar_('Vas muy rápido. Espera un momento y vuelve a intentar.', 'LIM');
  c.put(k, String(n + 1), seg);
}
function wkEsStaffDe_(u, tid) { return wkEsAdmin_(u) || (u.rol === 'vendedor' && String(u.tienda_id) === String(tid)); }
function wkTableroCfg_(tid) {
  var r = wkFilas_('WK_TableroCfg').filter(function (x) { return String(x.tienda_id) === String(tid); })[0];
  return r ? wkJson_(r.cfg, {}) : {};
}
function wkOlvidarTablero_(tid) { CacheService.getScriptCache().remove('wk4_pub_' + String(tid).replace(/[^\w-]/g, '').slice(0, 60)); }
function wkNotificar_(usuarios, titulo, mensaje, ref) {
  var nombre = String(wkCfg_().NOTIFICAR_FUNCION || '').trim(); if (!nombre) return;
  var fn = wkGlobal_()[nombre]; if (typeof fn !== 'function') return;
  usuarios.filter(Boolean).forEach(function (id) { try { fn(String(id), titulo, mensaje, ref); } catch (e) { console.warn('Notificación no enviada: ' + e.message); } });
}
/** Pide el pedido a TU servidor con el token del usuario. Si no se lo entrega, no es parte del pedido. */
function wkPedido_(id, token) {
  var fn = wkGlobal_()[WK_FUNCION_SERVIDOR];
  if (typeof fn !== 'function') wkFallar_('El módulo no encuentra la función del servidor.', 'CFG');
  var r = fn('get', { e: 'Pedidos', id: String(id) }, token);
  if (!r || !r.ok || !r.data) wkFallar_('No tienes acceso a este pedido.', 'PERM');
  return r.data;
}
/** Quién es el usuario en la conversación y si puede escribir. */
function wkConversacion_(ref, hilo, u, token) {
  ref = String(ref || ''); hilo = hilo === 'domi' ? 'domi' : 'tienda';
  var cache = CacheService.getScriptCache(); var ck = 'wk4_cv_' + u.id + '_' + ref.replace(/[^\w:-]/g, '').slice(0, 60) + '_' + hilo;
  var g = cache.get(ck); if (g) return JSON.parse(g);
  var c;
  if (/^P:[\w-]+$/.test(ref)) {
    var o = wkPedido_(ref.slice(2), token);
    var rol = String(o.cliente_id) === u.id ? 'cliente' : (u.rol === 'vendedor' && String(o.tienda_id) === u.tienda_id) ? 'tienda' : (u.rol === 'repartidor' && String(o.repartidor_id) === u.id) ? 'domi' : '';
    if (!rol || (hilo === 'tienda' && rol === 'domi') || (hilo === 'domi' && rol === 'tienda')) wkFallar_('Esta conversación no es tuya.', 'PERM');
    if (hilo === 'domi' && !o.repartidor_id) wkFallar_('El pedido todavía no tiene domiciliario.', 'VAL');
    var fin = WK_ESTADOS_FINALES.indexOf(String(o.estado)) >= 0;
    var horas = Number(wkCfg_().CHAT_HORAS_CIERRE) || 48; var upd = Number(o.upd) || 0;
    c = { ref: ref, hilo: hilo, rol: rol, tienda_id: String(o.tienda_id || ''), cliente_id: String(o.cliente_id || ''), domi_id: String(o.repartidor_id || ''),
      titulo: 'Pedido ' + (o.codigo || o.id), tienda_nombre: String(o.tienda_nombre || ''), cliente_nombre: String(o.cliente_nombre || ''), domi_nombre: String(o.repartidor_nombre || ''),
      cerrado: fin && upd > 0 && (wkMs_() - upd) > horas * 3600000 };
  } else if (/^S:[\w-]+$/.test(ref)) {
    var s = wkFilas_('WK_Solicitudes').filter(function (x) { return x.id === ref.slice(2); })[0];
    if (!s) wkFallar_('La solicitud no existe.', 'VAL');
    var r2 = String(s.cliente_id) === u.id ? 'cliente' : wkEsStaffDe_(u, s.tienda_id) && u.rol === 'vendedor' ? 'tienda' : '';
    if (!r2 || hilo !== 'tienda') wkFallar_('Esta conversación no es tuya.', 'PERM');
    c = { ref: ref, hilo: 'tienda', rol: r2, tienda_id: String(s.tienda_id), cliente_id: String(s.cliente_id), domi_id: '', titulo: (WK_TIPOS_SOL[s.tipo] || 'Solicitud'), tienda_nombre: String(s.tienda_nombre || ''), cliente_nombre: String(s.cliente_nombre || ''), domi_nombre: '', cerrado: false };
  } else wkFallar_('Conversación no válida.', 'VAL');
  cache.put(ck, JSON.stringify(c), 90);
  return c;
}
function wkMensaje_(c, u, texto, auto) {
  var m = { id: wkId_('ms'), ref: c.ref, hilo: c.hilo, fecha: wkAhora_(), ms: wkMs_(), de_id: u.id, de_rol: c.rol, de_nombre: c.rol === 'tienda' ? (c.tienda_nombre || u.nombre) : (u.nombre || ''), texto: texto, tienda_id: c.tienda_id, cliente_id: c.cliente_id, domi_id: c.domi_id, titulo: c.titulo, reporte: '' };
  wkAgregar_('WK_Chat', m);
  var cache = CacheService.getScriptCache();
  [c.cliente_id, c.domi_id, 'T' + c.tienda_id].forEach(function (x) { if (x) cache.remove('wk4_pend_' + x); });
  if (!auto) {
    var para = c.rol === 'cliente' ? (c.hilo === 'domi' ? [c.domi_id] : []) : [c.cliente_id];
    wkNotificar_(para, 'Mensaje de ' + (m.de_nombre || 'La Wuaka'), texto.slice(0, 120), c.ref);
  }
  delete m.reporte; return m;
}
function wkLeido_(u, ref, hilo, ms) {
  var clave = u.id + '|' + ref + '|' + hilo;
  var f = wkFilas_('WK_ChatLeido').filter(function (x) { return x.clave === clave; })[0];
  if (f) { if (Number(f.ms) < ms) wkActualizar_('WK_ChatLeido', f._fila, { clave: clave, usuario_id: u.id, ref: ref, hilo: hilo, ms: ms }); }
  else wkAgregar_('WK_ChatLeido', { clave: clave, usuario_id: u.id, ref: ref, hilo: hilo, ms: ms });
  CacheService.getScriptCache().remove('wk4_pend_' + (u.rol === 'vendedor' ? 'T' + u.tienda_id : u.id));
}
/** Valor del tiempo: por hora en bloques de 15 minutos; por noche en noches completas. Redondeado a $100. */
function wkValorTiempo_(tarifa, unidad, min) {
  tarifa = wkNum_(tarifa); if (!tarifa || min <= 0) return 0;
  if (unidad === 'noche') return tarifa * Math.max(1, Math.ceil(min / 1440));
  if (unidad === 'hora') return Math.round(tarifa * Math.ceil(min / 15) / 4 / 100) * 100;
  return 0;
}
function wkItems_(lista) {
  return (Array.isArray(lista) ? lista : []).slice(0, 80).map(function (x) {
    return { n: wkTxt_(x.n, 80), p: Math.max(0, wkNum_(x.p)), c: Math.max(0, Math.min(999, Number(x.c) || 0)), e: ['pedido', 'listo', 'servido'].indexOf(x.e) >= 0 ? x.e : 'pedido', id: wkTxt_(x.id, 40) };
  }).filter(function (x) { return x.n && x.c > 0; });
}
function wkSumaItems_(items) { return items.reduce(function (a, x) { return a + x.p * Math.round(x.c * 1000) / 1000; }, 0); }
function wkCajaMov_(tid, tipo, metodo, valor, concepto, u) {
  var caja = wkCajaAbierta_(tid);
  var m = { id: wkId_('mv'), caja_id: caja.id, tienda_id: tid, fecha: wkAhora_(), tipo: tipo, metodo: wkMetodo_(metodo), valor: Math.round(valor), concepto: wkTxt_(concepto, 140), pedido_id: '', usuario: u.nombre || u.id };
  wkAgregar_('WK_CajaMov', m); return m;
}
function wkNoche_() { var d = new Date(wkMs_() - 6 * 3600000); return Utilities.formatDate(d, 'America/Bogota', 'yyyy-MM-dd'); }
/** Quita la comilla que protege de fórmulas en la hoja, solo para mostrar. */
function wkTextoVer_(s) { return String(s == null ? '' : s).replace(/^'(?=[=+\-@])/, ''); }
function wkSinFila_(r) { if (r) delete r._fila; return r; }
function wkRecursoPub_(r) { return { id: r.id, tipo: r.tipo, nombre: String(r.nombre), detalle: String(r.detalle || ''), tarifa: wkNum_(r.tarifa), unidad: String(r.unidad || ''), estado: String(r.estado || 'libre') }; }

var WK_ACCIONES_V4 = {

  /* ======================= CHAT ======================= */
  'wk.chat.enviar': function (p, t) {
    var u = wkExigirSesion_(t);
    var texto = String(p.texto == null ? '' : p.texto).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
    if (!texto) wkFallar_('Escribe el mensaje.', 'VAL');
    if (texto.length > 600) wkFallar_('El mensaje es muy largo (máximo 600 caracteres).', 'VAL');
    wkLimite_('msg_' + u.id, 20, 60);
    var c = wkConversacion_(p.ref, p.hilo, u, t);
    if (c.cerrado) wkFallar_('Esta conversación se cerró porque el pedido terminó. Si tienes un problema, radica una PQR.', 'CERRADO');
    return wkConCandado_(function () { var m = wkMensaje_(c, u, wkTxt_(texto, 600), false); wkLeido_(u, c.ref, c.hilo, m.ms); return { mensaje: m }; });
  },

  'wk.chat.leer': function (p, t) {
    var u = wkExigirSesion_(t);
    var c = wkConversacion_(p.ref, p.hilo, u, t);
    var desde = Number(p.desde) || 0;
    var msgs = wkFilas_('WK_Chat').filter(function (m) { return m.ref === c.ref && m.hilo === c.hilo && Number(m.ms) > desde; })
      .slice(-200).map(function (m) { return { id: m.id, ms: Number(m.ms), fecha: m.fecha, de_id: m.de_id, de_rol: m.de_rol, de_nombre: m.de_nombre, texto: wkTextoVer_(m.texto), mio: m.de_id === u.id }; });
    if (msgs.length) wkConCandado_(function () { wkLeido_(u, c.ref, c.hilo, msgs[msgs.length - 1].ms); });
    var otro = c.rol === 'cliente' ? (c.hilo === 'domi' ? c.domi_nombre || 'Domiciliario' : c.tienda_nombre || 'Negocio') : (c.cliente_nombre || 'Cliente');
    return { info: { ref: c.ref, hilo: c.hilo, titulo: c.titulo, con: otro, yo: c.rol, cerrado: c.cerrado }, mensajes: msgs };
  },

  /** Conversaciones del usuario con su último mensaje y cuántos no ha leído. */
  'wk.chat.pendientes': function (p, t) {
    var u = wkExigirSesion_(t);
    var staff = u.rol === 'vendedor' && u.tienda_id;
    var cache = CacheService.getScriptCache(); var ck = 'wk4_pend_' + (staff ? 'T' + u.tienda_id : u.id);
    var g = cache.get(ck); if (g && !staff) return JSON.parse(g);
    var leidos = {};
    wkFilas_('WK_ChatLeido').forEach(function (x) { if (x.usuario_id === u.id) leidos[x.ref + '|' + x.hilo] = Number(x.ms) || 0; });
    var convs = {};
    wkFilas_('WK_Chat').forEach(function (m) {
      var mia = m.cliente_id === u.id || (staff && m.tienda_id === u.tienda_id && m.hilo === 'tienda') || (u.rol === 'repartidor' && m.domi_id === u.id && m.hilo === 'domi');
      if (!mia) return;
      var k = m.ref + '|' + m.hilo;
      var cv = convs[k] || (convs[k] = { ref: m.ref, hilo: m.hilo, titulo: m.titulo, ultimo: '', ms: 0, de: '', sin_leer: 0, con: '' });
      var ms = Number(m.ms) || 0;
      if (ms >= cv.ms) { cv.ms = ms; cv.ultimo = wkTextoVer_(m.texto).slice(0, 90); cv.de = m.de_nombre; }
      var yo = m.cliente_id === u.id ? 'cliente' : (m.hilo === 'domi' ? 'domi' : 'tienda');
      if (m.de_rol !== yo) { cv.con = m.de_nombre || cv.con; if (ms > (leidos[k] || 0)) cv.sin_leer++; }
    });
    var lista = Object.keys(convs).map(function (k) { return convs[k]; }).sort(function (a, b) { return b.ms - a.ms; }).slice(0, 60);
    var out = { total: lista.reduce(function (a, c) { return a + c.sin_leer; }, 0), conversaciones: lista };
    if (!staff) cache.put(ck, JSON.stringify(out), 15);
    return out;
  },

  'wk.chat.reportar': function (p, t) {
    var u = wkExigirSesion_(t);
    var motivo = wkTxt_(p.motivo, 200); if (motivo.length < 3) wkFallar_('Cuéntanos por qué reportas el mensaje.', 'VAL');
    return wkConCandado_(function () {
      var m = wkFilas_('WK_Chat').filter(function (x) { return x.id === p.id; })[0];
      if (!m) wkFallar_('El mensaje no existe.', 'VAL');
      wkConversacion_(m.ref, m.hilo, u, t);
      if (m.de_id === u.id) wkFallar_('No puedes reportar tu propio mensaje.', 'VAL');
      m.reporte = wkAhora_() + ' · ' + (u.nombre || u.id) + ': ' + motivo;
      wkActualizar_('WK_Chat', m._fila, m);
      return { reportado: true };
    });
  },

  'wk.chat.reportados': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    return wkFilas_('WK_Chat').filter(function (m) { return m.reporte; }).reverse().slice(0, 100).map(function (m) { return { id: m.id, fecha: m.fecha, ref: m.ref, titulo: m.titulo, de: m.de_nombre, de_rol: m.de_rol, texto: m.texto, reporte: m.reporte }; });
  },

  /* ======================= CONFIGURACIÓN DEL TABLERO ======================= */
  /** Lo público de un negocio: opciones y estado de mesas o habitaciones (sin cuentas ni clientes). Caché de 20 s. */
  'wk.tablero.pub': function (p) {
    var tid = String(p.tienda_id || ''); if (!tid) wkFallar_('Falta la tienda.', 'VAL');
    var cache = CacheService.getScriptCache(); var ck = 'wk4_pub_' + tid.replace(/[^\w-]/g, '').slice(0, 60);
    var g = cache.get(ck); if (g) return JSON.parse(g);
    var cfg = wkTableroCfg_(tid);
    var rec = wkFilas_('WK_Recursos').filter(function (r) { return String(r.tienda_id) === tid && String(r.activo) !== 'NO'; })
      .sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); }).map(wkRecursoPub_);
    var out = { cfg: { cover_precio: wkNum_(cfg.cover_precio), cover_nota: String(cfg.cover_nota || ''), reservas_mesa: !!cfg.reservas_mesa, reservas_habitacion: !!cfg.reservas_habitacion, cotizaciones: !!cfg.cotizaciones, apartados: !!cfg.apartados, paso_a_paso: cfg.paso_a_paso !== false, mesas_publicas: !!cfg.mesas_publicas, cobro_billar: cfg.cobro_billar === 'chico' ? 'chico' : 'hora', precio_chico: wkNum_(cfg.precio_chico), nota_publica: String(cfg.nota_publica || '') }, recursos: cfg.mesas_publicas || rec.some(function (r) { return r.tipo !== 'mesa'; }) ? rec : [] };
    cache.put(ck, JSON.stringify(out), 20);
    return out;
  },

  'wk.tablero.cfg.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM');
    var c = p.cfg || {};
    var cfg = { cover_precio: Math.max(0, wkNum_(c.cover_precio)), cover_nota: wkTxt_(c.cover_nota, 120), reservas_mesa: !!c.reservas_mesa, reservas_habitacion: !!c.reservas_habitacion, cotizaciones: !!c.cotizaciones, apartados: !!c.apartados, paso_a_paso: c.paso_a_paso !== false, mesas_publicas: !!c.mesas_publicas, cobro_billar: c.cobro_billar === 'chico' ? 'chico' : 'hora', precio_chico: Math.max(0, wkNum_(c.precio_chico)), nota_publica: wkTxt_(c.nota_publica, 160) };
    return wkConCandado_(function () {
      var f = wkFilas_('WK_TableroCfg').filter(function (x) { return String(x.tienda_id) === tid; })[0];
      var obj = { tienda_id: tid, cfg: JSON.stringify(cfg), actualizado: wkAhora_(), usuario: u.nombre || u.id };
      if (f) wkActualizar_('WK_TableroCfg', f._fila, obj); else wkAgregar_('WK_TableroCfg', obj);
      wkOlvidarTablero_(tid);
      return { cfg: cfg };
    });
  },

  /* ======================= MESAS, BILLARES Y HABITACIONES ======================= */
  'wk.recursos': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var cuentas = {};
    wkFilas_('WK_Cuentas').forEach(function (c) { if (String(c.tienda_id) === tid && c.estado === 'abierta') cuentas[c.id] = c; });
    var rec = wkFilas_('WK_Recursos').filter(function (r) { return String(r.tienda_id) === tid; }).sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); });
    var sueltas = Object.keys(cuentas).map(function (k) { return cuentas[k]; }).filter(function (c) { return !c.recurso_id; });
    return {
      cfg: wkTableroCfg_(tid),
      recursos: rec.map(function (r) { var c = cuentas[r.cuenta_id]; var o = wkSinFila_(r); o.tarifa = wkNum_(o.tarifa); o.cuenta = c ? { id: c.id, apertura: c.apertura, apertura_ms: Number(c.apertura_ms), items: wkJson_(c.items, []), cliente: c.cliente, nota: c.nota } : null; return o; }),
      sueltas: sueltas.map(function (c) { return { id: c.id, apertura: c.apertura, apertura_ms: Number(c.apertura_ms), items: wkJson_(c.items, []), cliente: c.cliente, nota: c.nota }; }),
      ahora: wkMs_()
    };
  },

  'wk.recurso.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM');
    var tipo = ['mesa', 'billar', 'habitacion'].indexOf(p.tipo) >= 0 ? p.tipo : 'mesa';
    var nombre = wkTxt_(p.nombre, 40); if (!nombre) wkFallar_('Escribe el nombre o número.', 'VAL');
    var unidad = tipo === 'habitacion' ? 'noche' : tipo === 'billar' ? 'hora' : '';
    return wkConCandado_(function () {
      var f = p.id ? wkFilas_('WK_Recursos').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0] : null;
      if (p.id && !f) wkFallar_('No existe.', 'VAL');
      var n = wkFilas_('WK_Recursos').filter(function (x) { return String(x.tienda_id) === tid; }).length;
      if (!f && n >= 60) wkFallar_('Máximo 60 mesas o habitaciones por negocio.', 'VAL');
      var obj = { id: f ? f.id : wkId_('rc'), tienda_id: tid, tipo: tipo, nombre: nombre, detalle: wkTxt_(p.detalle, 60), tarifa: Math.max(0, wkNum_(p.tarifa)), unidad: unidad, estado: f ? f.estado : 'libre', desde: f ? f.desde : '', cuenta_id: f ? f.cuenta_id : '', orden: p.orden != null ? Number(p.orden) || 0 : (f ? f.orden : n + 1), activo: p.activo === false ? 'NO' : 'SI' };
      if (f) wkActualizar_('WK_Recursos', f._fila, obj); else wkAgregar_('WK_Recursos', obj);
      wkOlvidarTablero_(tid);
      return { recurso: obj };
    });
  },

  'wk.recurso.borrar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM');
    return wkConCandado_(function () {
      var f = wkFilas_('WK_Recursos').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!f) wkFallar_('No existe.', 'VAL');
      if (f.cuenta_id) wkFallar_('Tiene una cuenta abierta. Ciérrala primero.', 'VAL');
      f.activo = 'NO'; f.nombre = f.nombre + ' (quitada)'; wkActualizar_('WK_Recursos', f._fila, f);
      wkOlvidarTablero_(tid);
      return { quitado: true };
    });
  },

  'wk.recurso.estado': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var est = ['libre', 'reservada', 'aseo'].indexOf(p.estado) >= 0 ? p.estado : '';
    if (!est) wkFallar_('Estado no válido.', 'VAL');
    return wkConCandado_(function () {
      var f = wkFilas_('WK_Recursos').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!f) wkFallar_('No existe.', 'VAL');
      if (f.cuenta_id) wkFallar_('Tiene una cuenta abierta. Ciérrala primero.', 'VAL');
      f.estado = est; f.desde = est === 'libre' ? '' : wkAhora_(); wkActualizar_('WK_Recursos', f._fila, f);
      wkOlvidarTablero_(tid);
      return { recurso: wkSinFila_(f) };
    });
  },

  /** Abre una cuenta: en una mesa, billar o habitación (queda ocupada y empieza el tiempo) o suelta (para llevar). */
  'wk.cuenta.abrir': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkConCandado_(function () {
      var r = null;
      if (p.recurso_id) {
        r = wkFilas_('WK_Recursos').filter(function (x) { return x.id === p.recurso_id && String(x.tienda_id) === tid; })[0];
        if (!r || String(r.activo) === 'NO') wkFallar_('No existe.', 'VAL');
        if (r.cuenta_id) wkFallar_(r.nombre + ' ya tiene una cuenta abierta.', 'VAL');
      }
      var c = { id: wkId_('ct'), tienda_id: tid, recurso_id: r ? r.id : '', recurso_nombre: r ? r.nombre : 'Para llevar', estado: 'abierta', apertura: wkAhora_(), apertura_ms: wkMs_(), cierre: '', items: JSON.stringify(wkItems_(p.items)), tiempo_min: '', valor_tiempo: '', total: '', metodo: '', cliente: wkTxt_(p.cliente, 60), nota: wkTxt_(p.nota, 120), abierta_por: u.nombre || u.id, cerrada_por: '' };
      wkAgregar_('WK_Cuentas', c);
      if (r) { r.estado = 'ocupada'; r.desde = c.apertura; r.cuenta_id = c.id; wkActualizar_('WK_Recursos', r._fila, r); wkOlvidarTablero_(tid); }
      c.items = wkJson_(c.items, []); return { cuenta: c };
    });
  },

  'wk.cuenta.items': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var items = wkItems_(p.items);
    return wkConCandado_(function () {
      var c = wkFilas_('WK_Cuentas').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!c || c.estado !== 'abierta') wkFallar_('La cuenta ya no está abierta.', 'VAL');
      c.items = JSON.stringify(items); if (p.cliente != null) c.cliente = wkTxt_(p.cliente, 60); if (p.nota != null) c.nota = wkTxt_(p.nota, 120);
      wkActualizar_('WK_Cuentas', c._fila, c);
      return { items: items, subtotal: wkSumaItems_(items) };
    });
  },

  /** Cierra la cuenta: suma tiempo + consumo y lo registra como venta en la caja abierta. */
  'wk.cuenta.cerrar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var anular = !!p.anular;
    if (anular && !wkEsJefe_(u) && !wkEsAdmin_(u)) wkFallar_('Solo el dueño o el administrador anula una cuenta.', 'PERM');
    return wkConCandado_(function () {
      var c = wkFilas_('WK_Cuentas').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!c || c.estado !== 'abierta') wkFallar_('La cuenta ya no está abierta.', 'VAL');
      var r = c.recurso_id ? wkFilas_('WK_Recursos').filter(function (x) { return x.id === c.recurso_id; })[0] : null;
      var min = Math.max(0, Math.round((wkMs_() - (Number(c.apertura_ms) || wkMs_())) / 60000));
      var items = wkJson_(c.items, []);
      var vt = r ? wkValorTiempo_(r.tarifa, r.unidad, min) : 0;
      var total = Math.round(vt + wkSumaItems_(items));
      var mov = null;
      if (!anular && total > 0 && !p.sin_caja) mov = wkCajaMov_(tid, 'venta', p.metodo, total, (r ? r.nombre : 'Cuenta') + (vt ? ' · ' + min + ' min' : '') + (items.length ? ' · ' + items.length + ' productos' : ''), u);
      c.estado = anular ? 'anulada' : 'cerrada'; c.cierre = wkAhora_(); c.tiempo_min = min; c.valor_tiempo = vt; c.total = total; c.metodo = wkMetodo_(p.metodo); c.cerrada_por = u.nombre || u.id;
      if (anular) c.nota = (c.nota ? c.nota + ' · ' : '') + 'Anulada: ' + wkTxt_(p.motivo, 80);
      wkActualizar_('WK_Cuentas', c._fila, c);
      if (r) { r.estado = r.tipo === 'habitacion' ? 'aseo' : 'libre'; r.desde = r.tipo === 'habitacion' ? wkAhora_() : ''; r.cuenta_id = ''; wkActualizar_('WK_Recursos', r._fila, r); wkOlvidarTablero_(tid); }
      return { cuenta: { id: c.id, recurso: c.recurso_nombre, tiempo_min: min, valor_tiempo: vt, consumo: total - vt, total: total, metodo: c.metodo, estado: c.estado }, en_caja: !!mov };
    });
  },

  'wk.cuentas.hist': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkFilas_('WK_Cuentas').filter(function (c) { return String(c.tienda_id) === tid && c.estado !== 'abierta'; }).reverse().slice(0, 60)
      .map(function (c) { return { id: c.id, recurso: c.recurso_nombre, apertura: c.apertura, cierre: c.cierre, tiempo_min: Number(c.tiempo_min) || 0, total: wkNum_(c.total), metodo: c.metodo, estado: c.estado, cerrada_por: c.cerrada_por }; });
  },

  /* ======================= COVER DE DISCOTECA ======================= */
  'wk.cover.registrar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var n = Math.floor(Number(p.cantidad) || 0); if (n < 1 || n > 200) wkFallar_('Cantidad no válida.', 'VAL');
    var vu = wkNum_(p.valor_unit) || wkNum_(wkTableroCfg_(tid).cover_precio); if (vu <= 0) wkFallar_('Define el valor del cover.', 'VAL');
    return wkConCandado_(function () {
      var mov = wkCajaMov_(tid, 'venta', p.metodo, n * vu, 'Cover · ' + n + (n === 1 ? ' entrada' : ' entradas'), u);
      wkAgregar_('WK_Cover', { id: wkId_('cv'), tienda_id: tid, noche: wkNoche_(), fecha: wkAhora_(), cantidad: n, valor_unit: vu, total: n * vu, metodo: mov.metodo, usuario: u.nombre || u.id });
      return WK_ACCIONES_V4['wk.cover.noche']({ tienda_id: tid }, t);
    });
  },

  'wk.cover.noche': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); var noche = wkNoche_();
    var regs = wkFilas_('WK_Cover').filter(function (c) { return String(c.tienda_id) === tid && c.noche === noche; });
    return { noche: noche, entradas: regs.reduce(function (a, c) { return a + (Number(c.cantidad) || 0); }, 0), total: regs.reduce(function (a, c) { return a + wkNum_(c.total); }, 0), registros: regs.reverse().slice(0, 30).map(function (c) { return { fecha: c.fecha, cantidad: Number(c.cantidad), total: wkNum_(c.total), metodo: c.metodo, usuario: c.usuario }; }) };
  },

  /* ======================= SOLICITUDES DEL CLIENTE ======================= */
  'wk.sol.crear': function (p, t) {
    var u = wkExigirSesion_(t);
    var tid = wkTxt_(p.tienda_id, 60); var tipo = WK_TIPOS_SOL[p.tipo] ? p.tipo : '';
    if (!tid || !tipo) wkFallar_('Solicitud no válida.', 'VAL');
    var cfg = wkTableroCfg_(tid);
    var permitido = { reserva_mesa: cfg.reservas_mesa, reserva_habitacion: cfg.reservas_habitacion, cotizacion: cfg.cotizaciones, apartado: cfg.apartados }[tipo];
    if (!permitido) wkFallar_('Este negocio no recibe ese tipo de solicitud por la app.', 'VAL');
    var tel = String(p.telefono || u.telefono || '').replace(/[^\d]/g, '').slice(-10);
    if (tel.length < 7) wkFallar_('Escribe un teléfono de contacto.', 'VAL');
    var detalle = wkTxt_(p.detalle, 500);
    if ((tipo === 'cotizacion' || tipo === 'apartado') && detalle.length < 4) wkFallar_('Cuéntale al negocio qué necesitas.', 'VAL');
    if (tipo.indexOf('reserva') === 0 && !/^\d{4}-\d{2}-\d{2}$/.test(String(p.fecha || ''))) wkFallar_('Elige la fecha.', 'VAL');
    wkLimite_('sol_' + u.id, 6, 3600);
    return wkConCandado_(function () {
      var abiertas = wkFilas_('WK_Solicitudes').filter(function (s) { return s.cliente_id === u.id && String(s.tienda_id) === tid && s.estado === 'pendiente'; }).length;
      if (abiertas >= 3) wkFallar_('Ya tienes 3 solicitudes pendientes con este negocio. Espera su respuesta.', 'VAL');
      var s = { id: wkId_('sl'), tienda_id: tid, tienda_nombre: wkTxt_(p.tienda_nombre, 80), tipo: tipo, cliente_id: u.id, cliente_nombre: u.nombre || '', telefono: tel, fecha: wkTxt_(p.fecha, 10), hora: wkTxt_(p.hora, 5), personas: Math.max(0, Math.min(500, Number(p.personas) || 0)) || '', noches: Math.max(0, Math.min(60, Number(p.noches) || 0)) || '', detalle: detalle, direccion: wkTxt_(p.direccion, 160), estado: 'pendiente', respuesta: '', valor: '', creado: wkAhora_(), actualizado: wkAhora_() };
      wkAgregar_('WK_Solicitudes', s);
      var resumen = WK_TIPOS_SOL[tipo] + (s.fecha ? ' para el ' + s.fecha : '') + (s.hora ? ' a las ' + s.hora : '') + (s.personas ? ' · ' + s.personas + ' personas' : '') + (s.noches ? ' · ' + s.noches + ' noches' : '') + (detalle ? '\n' + detalle : '') + (s.direccion ? '\nDirección: ' + s.direccion : '');
      var c = { ref: 'S:' + s.id, hilo: 'tienda', rol: 'cliente', tienda_id: tid, cliente_id: u.id, domi_id: '', titulo: WK_TIPOS_SOL[tipo], tienda_nombre: s.tienda_nombre, cliente_nombre: s.cliente_nombre };
      wkMensaje_(c, u, resumen, true);
      return { solicitud: s };
    });
  },

  'wk.sol.mias': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkFilas_('WK_Solicitudes').filter(function (s) { return s.cliente_id === u.id; }).reverse().slice(0, 60).map(wkSinFila_);
  },

  'wk.sol.tienda': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkFilas_('WK_Solicitudes').filter(function (s) { return String(s.tienda_id) === tid; }).reverse().slice(0, 100).map(wkSinFila_);
  },

  'wk.sol.responder': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var est = ['confirmada', 'rechazada', 'atendida'].indexOf(p.estado) >= 0 ? p.estado : '';
    if (!est) wkFallar_('Elige confirmar, rechazar o marcar como atendida.', 'VAL');
    var resp = wkTxt_(p.respuesta, 400); if (est === 'rechazada' && resp.length < 3) wkFallar_('Cuéntale al cliente por qué no se puede.', 'VAL');
    return wkConCandado_(function () {
      var s = wkFilas_('WK_Solicitudes').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!s) wkFallar_('No existe.', 'VAL');
      if (s.estado === 'cancelada') wkFallar_('El cliente canceló esta solicitud.', 'VAL');
      s.estado = est; s.respuesta = resp; s.valor = wkNum_(p.valor) || ''; s.actualizado = wkAhora_();
      wkActualizar_('WK_Solicitudes', s._fila, s);
      var c = { ref: 'S:' + s.id, hilo: 'tienda', rol: 'tienda', tienda_id: tid, cliente_id: s.cliente_id, domi_id: '', titulo: WK_TIPOS_SOL[s.tipo], tienda_nombre: s.tienda_nombre, cliente_nombre: s.cliente_nombre };
      var txt = (est === 'confirmada' ? '✅ Confirmada' : est === 'rechazada' ? '❌ No se puede' : '✔️ Atendida') + (s.valor ? ' · Valor: $' + String(s.valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '') + (resp ? '\n' + resp : '');
      wkMensaje_(c, u, txt, false);
      return { solicitud: wkSinFila_(s) };
    });
  },

  'wk.sol.cancelar': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      var s = wkFilas_('WK_Solicitudes').filter(function (x) { return x.id === p.id && x.cliente_id === u.id; })[0];
      if (!s) wkFallar_('No existe.', 'VAL');
      if (['pendiente', 'confirmada'].indexOf(s.estado) < 0) wkFallar_('Esta solicitud ya terminó.', 'VAL');
      s.estado = 'cancelada'; s.actualizado = wkAhora_(); wkActualizar_('WK_Solicitudes', s._fila, s);
      var c = { ref: 'S:' + s.id, hilo: 'tienda', rol: 'cliente', tienda_id: s.tienda_id, cliente_id: u.id, domi_id: '', titulo: WK_TIPOS_SOL[s.tipo], tienda_nombre: s.tienda_nombre, cliente_nombre: s.cliente_nombre };
      wkMensaje_(c, u, 'Cancelé la solicitud.', true);
      return { solicitud: wkSinFila_(s) };
    });
  },

  /* ======================= APARTADOS CON ABONOS ======================= */
  'wk.apartados': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkFilas_('WK_Apartados').filter(function (a) { return String(a.tienda_id) === tid; }).reverse().slice(0, 150).map(function (a) { a = wkSinFila_(a); a.total = wkNum_(a.total); a.abonado = wkNum_(a.abonado); a.abonos = wkJson_(a.abonos, []); return a; });
  },

  'wk.apartado.crear': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var total = wkNum_(p.total); var abono = wkNum_(p.abono);
    var cliente = wkTxt_(p.cliente, 60); var detalle = wkTxt_(p.detalle, 200);
    if (!cliente || !detalle) wkFallar_('Escribe el cliente y lo que aparta.', 'VAL');
    if (total <= 0) wkFallar_('Escribe el valor total.', 'VAL');
    if (abono > total) wkFallar_('El abono no puede ser mayor que el total.', 'VAL');
    return wkConCandado_(function () {
      var a = { id: wkId_('ap'), tienda_id: tid, cliente: cliente, telefono: wkTxt_(p.telefono, 20).replace(/[^\d+ ]/g, ''), detalle: detalle, total: total, abonado: 0, estado: 'activo', vence: wkTxt_(p.vence, 10), creado: wkAhora_(), usuario: u.nombre || u.id, abonos: '[]' };
      if (abono > 0) { var m = wkCajaMov_(tid, 'ingreso', p.metodo, abono, 'Abono apartado · ' + cliente, u); a.abonado = abono; a.abonos = JSON.stringify([{ f: m.fecha, v: abono, m: m.metodo }]); }
      wkAgregar_('WK_Apartados', a);
      a.abonos = wkJson_(a.abonos, []); return { apartado: a };
    });
  },

  'wk.apartado.abonar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); var v = wkNum_(p.valor);
    if (v <= 0) wkFallar_('Escribe el valor del abono.', 'VAL');
    return wkConCandado_(function () {
      var a = wkFilas_('WK_Apartados').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!a || a.estado !== 'activo') wkFallar_('El apartado no está activo.', 'VAL');
      var saldo = wkNum_(a.total) - wkNum_(a.abonado);
      if (v > saldo) wkFallar_('El abono supera el saldo ($' + saldo + ').', 'VAL');
      var m = wkCajaMov_(tid, 'ingreso', p.metodo, v, 'Abono apartado · ' + a.cliente, u);
      var ab = wkJson_(a.abonos, []); ab.push({ f: m.fecha, v: v, m: m.metodo });
      a.abonado = wkNum_(a.abonado) + v; a.abonos = JSON.stringify(ab); wkActualizar_('WK_Apartados', a._fila, a);
      return { abonado: a.abonado, saldo: wkNum_(a.total) - a.abonado };
    });
  },

  'wk.apartado.estado': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var est = ['entregado', 'cancelado'].indexOf(p.estado) >= 0 ? p.estado : ''; if (!est) wkFallar_('Estado no válido.', 'VAL');
    return wkConCandado_(function () {
      var a = wkFilas_('WK_Apartados').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!a || a.estado !== 'activo') wkFallar_('El apartado no está activo.', 'VAL');
      if (est === 'entregado' && wkNum_(a.abonado) < wkNum_(a.total)) wkFallar_('Falta pagar $' + (wkNum_(a.total) - wkNum_(a.abonado)) + '. Registra el último abono antes de entregar.', 'VAL');
      a.estado = est; wkActualizar_('WK_Apartados', a._fila, a);
      return { estado: est };
    });
  },

  /* ======================= COTIZACIONES CON FLETE ======================= */
  'wk.cots': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkFilas_('WK_Cotizaciones').filter(function (c) { return String(c.tienda_id) === tid; }).reverse().slice(0, 100).map(function (c) { c = wkSinFila_(c); c.items = wkJson_(c.items, []); c.flete = wkNum_(c.flete); c.total = wkNum_(c.total); return c; });
  },

  'wk.cot.guardar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var items = wkItems_(p.items); if (!items.length) wkFallar_('Agrega al menos un producto.', 'VAL');
    var flete = Math.max(0, wkNum_(p.flete)); var total = Math.round(wkSumaItems_(items) + flete);
    return wkConCandado_(function () {
      var todas = wkFilas_('WK_Cotizaciones').filter(function (c) { return String(c.tienda_id) === tid; });
      var f = p.id ? todas.filter(function (c) { return c.id === p.id; })[0] : null;
      if (p.id && !f) wkFallar_('No existe.', 'VAL');
      if (f && f.estado === 'vendida') wkFallar_('Ya se vendió; crea una nueva.', 'VAL');
      var obj = { id: f ? f.id : wkId_('cq'), tienda_id: tid, numero: f ? f.numero : 'COT-' + ('0000' + (todas.length + 1)).slice(-4), cliente: wkTxt_(p.cliente, 60), telefono: wkTxt_(p.telefono, 20).replace(/[^\d+ ]/g, ''), direccion: wkTxt_(p.direccion, 160), items: JSON.stringify(items), flete: flete, total: total, estado: ['borrador', 'enviada', 'aceptada'].indexOf(p.estado) >= 0 ? p.estado : 'borrador', solicitud_id: wkTxt_(p.solicitud_id, 40), creado: f ? f.creado : wkAhora_(), usuario: u.nombre || u.id };
      if (f) wkActualizar_('WK_Cotizaciones', f._fila, obj); else wkAgregar_('WK_Cotizaciones', obj);
      obj.items = items; return { cotizacion: obj };
    });
  },

  'wk.cot.vender': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    return wkConCandado_(function () {
      var c = wkFilas_('WK_Cotizaciones').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!c) wkFallar_('No existe.', 'VAL'); if (c.estado === 'vendida') wkFallar_('Ya se vendió.', 'VAL');
      wkCajaMov_(tid, 'venta', p.metodo, wkNum_(c.total), c.numero + ' · ' + (c.cliente || 'Cotización'), u);
      c.estado = 'vendida'; wkActualizar_('WK_Cotizaciones', c._fila, c);
      return { estado: 'vendida' };
    });
  }
};

/** La llama wkInstalar(). */
function wkInstalarV4_() {
  Object.keys(WK_HOJAS_V4).forEach(function (n) { wkHoja_(n); });
  console.log('Módulo V4 (chat y tableros) listo.');
}

/** Opcional (activador de tiempo, una vez al mes): borra los mensajes de chat de más de 180 días. */
function wkLimpiarChat() {
  var h = wkHoja_('WK_Chat'); var lim = Date.now() - 180 * 86400000;
  var filas = wkFilas_('WK_Chat'); var borrar = filas.filter(function (m) { return Number(m.ms) < lim && !m.reporte; }).map(function (m) { return m._fila; }).sort(function (a, b) { return b - a; });
  borrar.forEach(function (f) { h.deleteRow(f); });
  console.log('Mensajes borrados: ' + borrar.length);
}

function wkProbarV4() {
  var r = wkApi_('wk.tablero.pub', { tienda_id: 'prueba' }, '');
  console.log(JSON.stringify(r, null, 2));
  return r;
}


/* ===== WuakaV5.gs ===== */
/**
 * ============================================================================
 *  LA WUAKA · MÓDULO V5 · PUNTO DE VENTA E INVENTARIO (servidor)
 *
 *  1. Inventario de cada negocio: código de barras o QR, existencias, mínimo,
 *     tallas y colores (Almacén), lote y fecha de vencimiento (Farmacia) y
 *     productos que se venden con fórmula médica.
 *  2. Punto de venta: vende por código, por QR o por nombre; calcula el cambio,
 *     descuenta el inventario (primero lo que vence antes) y registra la venta
 *     en la Caja del día del módulo V2.
 *  3. Historial de movimientos de inventario y anulación de ventas.
 *
 *  Va como un archivo más del proyecto, junto a WuakaV2, V3 y V4.
 *  No necesita otra línea en tu servidor.
 *
 *  El precio de cada producto lo pone el catálogo de siempre (tu servidor):
 *  el módulo lo pide con la acción "get" y nunca confía en el precio que llega
 *  del celular. Si el producto controla existencias en el catálogo, al vender
 *  se descuentan también allí (acción "save" de tu servidor).
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_HOJAS_V5 = {
  WK_Inventario: ['id', 'tienda_id', 'producto_id', 'nombre', 'variante', 'talla', 'color', 'codigo', 'stock', 'stock_min', 'precio', 'lote', 'vence', 'formula', 'activo', 'actualizado', 'usuario'],
  WK_InvMov: ['id', 'tienda_id', 'inv_id', 'producto_id', 'fecha', 'tipo', 'cantidad', 'saldo', 'referencia', 'nota', 'usuario'],
  WK_Ventas: ['id', 'tienda_id', 'numero', 'fecha', 'ms', 'items', 'total', 'metodo', 'recibido', 'cambio', 'formula', 'estado', 'motivo', 'usuario', 'stock_web']
};
var WK_CFG_V5 = {
  POS_DESCONTAR_CATALOGO: 'SI',   // SI = al vender, también baja las existencias del producto en el catálogo de la app
  POS_DIAS_VENCE: '60'            // días antes del vencimiento en que el inventario avisa
};

/* ---------------------------------------------------------------------------
 * Ayudantes
 * ------------------------------------------------------------------------- */
function wkEsJefeDe_(u, tid) { return wkEsAdmin_(u) || (wkEsJefe_(u) && String(u.tienda_id) === String(tid)); }
function wkExigirStaff_(u, tid) { if (!wkEsStaffDe_(u, tid)) wkFallar_('Solo el equipo de este negocio.', 'PERM'); }
function wkExigirJefe_(u, tid) { if (!wkEsJefeDe_(u, tid)) wkFallar_('Solo el dueño o el administrador del negocio.', 'PERM'); }
function wkSi_(v) { return v === true || String(v).toUpperCase() === 'SI' || String(v).toLowerCase() === 'true'; }
function wkFecha_(v) { var s = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function wkSumarDias_(fecha, dias) { var d = new Date(fecha + 'T12:00:00'); d.setDate(d.getDate() + dias); return Utilities.formatDate(d, WK_ZONA, 'yyyy-MM-dd'); }
function wkCodigo_(v) { return String(v == null ? '' : v).replace(/[^\w\-.:/]/g, '').slice(0, 64); }

/** Llama a TU servidor con el token del usuario. */
function wkBase_(accion, payload, token) {
  var fn = wkGlobal_()[WK_FUNCION_SERVIDOR];
  if (typeof fn !== 'function') wkFallar_('El módulo no encuentra la función del servidor.', 'CFG');
  return fn(accion, payload, token);
}
/** Producto del catálogo, visto con el permiso del usuario. */
function wkProducto_(id, token, cache) {
  id = String(id || ''); if (!id) wkFallar_('Falta el producto.', 'VAL');
  if (cache && cache[id]) return cache[id];
  var r = wkBase_('get', { e: 'Productos', id: id }, token);
  if (!r || !r.ok || !r.data) wkFallar_('Ese producto no existe en el catálogo.', 'VAL');
  if (cache) cache[id] = r.data;
  return r.data;
}
function wkInvPub_(r) {
  return { id: r.id, producto_id: String(r.producto_id || ''), nombre: wkTextoVer_(r.nombre), variante: wkTextoVer_(r.variante), talla: wkTextoVer_(r.talla), color: wkTextoVer_(r.color),
    codigo: String(r.codigo || ''), stock: wkNum_(r.stock), stock_min: wkNum_(r.stock_min), precio: wkNum_(r.precio), lote: wkTextoVer_(r.lote), vence: wkFecha_(r.vence),
    formula: wkSi_(r.formula), activo: String(r.activo) !== 'NO', actualizado: String(r.actualizado || '') };
}
function wkInvDe_(tid) { return wkFilas_('WK_Inventario').filter(function (r) { return String(r.tienda_id) === String(tid) && String(r.activo) !== 'NO'; }); }
function wkMov_(tid, inv, tipo, cantidad, saldo, ref, nota, u) {
  wkAgregar_('WK_InvMov', { id: wkId_('im'), tienda_id: tid, inv_id: inv.id, producto_id: inv.producto_id, fecha: wkAhora_(), tipo: tipo, cantidad: cantidad, saldo: saldo, referencia: wkTxt_(ref, 40), nota: wkTxt_(nota, 140), usuario: u.nombre || u.id });
}
/** Lee un código escaneado: QR propio (WUAKA:I:<id>) o código de barras. */
function wkLeerCodigo_(v) {
  var s = String(v || '').trim(); var m = s.match(/^(?:WUAKA|MUAKA):I:([\w-]+)$/i);
  return m ? { inv_id: m[1] } : { codigo: wkCodigo_(s) };
}

var WK_ACCIONES_V5 = {

  /* ======================= INVENTARIO ======================= */
  'wk.inv.list': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var hoy = wkHoy_(); var lim = wkSumarDias_(hoy, Math.max(1, wkNum_(wkCfg_().POS_DIAS_VENCE) || 60));
    var items = wkInvDe_(tid).map(wkInvPub_);
    var alertas = { bajos: 0, por_vencer: 0, vencidos: 0 };
    items.forEach(function (x) {
      x.bajo = x.stock_min > 0 && x.stock <= x.stock_min;
      x.vencido = !!x.vence && x.vence < hoy && x.stock > 0;
      x.por_vencer = !!x.vence && !x.vencido && x.vence <= lim && x.stock > 0;
      if (x.bajo) alertas.bajos++; if (x.vencido) alertas.vencidos++; if (x.por_vencer) alertas.por_vencer++;
    });
    items.sort(function (a, b) { return a.nombre.localeCompare(b.nombre) || a.variante.localeCompare(b.variante) || (a.vence || '9').localeCompare(b.vence || '9'); });
    return { items: items, alertas: alertas, hoy: hoy, dias_vence: wkNum_(wkCfg_().POS_DIAS_VENCE) || 60 };
  },

  'wk.inv.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid);
    var prod = wkProducto_(p.producto_id, t);
    if (String(prod.tienda_id) !== String(tid)) wkFallar_('Ese producto es de otro negocio.', 'PERM');
    var talla = wkTxt_(p.talla, 20), color = wkTxt_(p.color, 30);
    var variante = [talla ? 'Talla ' + String(talla).replace(/^'/, '') : '', String(color).replace(/^'/, '')].filter(String).join(' · ');
    var codigo = wkCodigo_(p.codigo); var vence = wkFecha_(p.vence);
    if (p.vence && !vence) wkFallar_('La fecha de vencimiento no es válida.', 'VAL');
    var stockMin = Math.max(0, wkNum_(p.stock_min)); var precio = Math.max(0, wkNum_(p.precio));
    return wkConCandado_(function () {
      var todas = wkFilas_('WK_Inventario').filter(function (r) { return String(r.tienda_id) === tid; });
      var f = p.id ? todas.filter(function (r) { return r.id === p.id; })[0] : null;
      if (p.id && !f) wkFallar_('Ese registro de inventario no existe.', 'VAL');
      if (codigo && todas.some(function (r) { return r.codigo === codigo && String(r.activo) !== 'NO' && (!f || r.id !== f.id) && !(String(r.producto_id) === String(prod.id) && String(r.variante) === wkTxt_(variante, 60)); }))
        wkFallar_('Ese código ya lo tiene otro producto de tu inventario.', 'VAL');
      if (!f && todas.length >= 3000) wkFallar_('Máximo 3.000 registros de inventario por negocio.', 'VAL');
      var obj = { id: f ? f.id : wkId_('iv'), tienda_id: tid, producto_id: String(prod.id), nombre: wkTxt_(prod.nombre, 120), variante: wkTxt_(variante, 60), talla: talla, color: color, codigo: codigo,
        stock: f ? wkNum_(f.stock) : Math.max(0, wkNum_(p.stock)), stock_min: stockMin, precio: precio, lote: wkTxt_(p.lote, 30), vence: vence, formula: wkSi_(p.formula) ? 'SI' : 'NO', activo: 'SI', actualizado: wkAhora_(), usuario: u.nombre || u.id };
      if (f) wkActualizar_('WK_Inventario', f._fila, obj); else wkAgregar_('WK_Inventario', obj);
      if (!f && obj.stock) wkMov_(tid, obj, 'entrada', obj.stock, obj.stock, '', 'Existencias iniciales', u);
      return { item: wkInvPub_(obj) };
    });
  },

  /** Entrada de mercancía (suma) o conteo (deja la cantidad contada). */
  'wk.inv.mov': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid);
    var tipo = p.tipo === 'conteo' ? 'conteo' : p.tipo === 'entrada' ? 'entrada' : '';
    if (!tipo) wkFallar_('Elige entrada o conteo.', 'VAL');
    var n = wkNum_(p.cantidad);
    if (tipo === 'entrada' && n <= 0) wkFallar_('Escribe cuántas unidades entraron.', 'VAL');
    if (tipo === 'conteo' && n < 0) wkFallar_('El conteo no puede ser negativo.', 'VAL');
    if (n > 1000000) wkFallar_('Esa cantidad es demasiado grande.', 'VAL');
    return wkConCandado_(function () {
      var f = wkFilas_('WK_Inventario').filter(function (r) { return r.id === p.id && String(r.tienda_id) === tid; })[0];
      if (!f) wkFallar_('Ese registro de inventario no existe.', 'VAL');
      var antes = wkNum_(f.stock); var nuevo = tipo === 'entrada' ? antes + n : n;
      f.stock = nuevo; f.actualizado = wkAhora_(); f.usuario = u.nombre || u.id;
      if (p.lote !== undefined && tipo === 'entrada') f.lote = wkTxt_(p.lote, 30) || f.lote;
      if (p.vence && tipo === 'entrada') { var v = wkFecha_(p.vence); if (!v) wkFallar_('La fecha de vencimiento no es válida.', 'VAL'); f.vence = v; }
      var fila = f._fila; delete f._fila; wkActualizar_('WK_Inventario', fila, f);
      wkMov_(tid, f, tipo, tipo === 'entrada' ? n : nuevo - antes, nuevo, '', p.nota, u);
      return { item: wkInvPub_(f), antes: antes };
    });
  },

  'wk.inv.borrar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid);
    return wkConCandado_(function () {
      var f = wkFilas_('WK_Inventario').filter(function (r) { return r.id === p.id && String(r.tienda_id) === tid; })[0];
      if (!f) wkFallar_('Ese registro de inventario no existe.', 'VAL');
      f.activo = 'NO'; f.actualizado = wkAhora_(); var fila = f._fila; delete f._fila; wkActualizar_('WK_Inventario', fila, f);
      return { ok: true };
    });
  },

  'wk.inv.movs': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    return wkFilas_('WK_InvMov').filter(function (m) { return String(m.tienda_id) === tid && (!p.inv_id || m.inv_id === p.inv_id); }).reverse().slice(0, 60)
      .map(function (m) { return { fecha: String(m.fecha), tipo: m.tipo, cantidad: wkNum_(m.cantidad), saldo: wkNum_(m.saldo), referencia: wkTextoVer_(m.referencia), nota: wkTextoVer_(m.nota), usuario: wkTextoVer_(m.usuario), inv_id: m.inv_id }; });
  },

  /** Busca lo escaneado o escrito: QR propio, código de barras o nombre. */
  'wk.inv.buscar': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var q = wkLeerCodigo_(p.q); var inv = wkInvDe_(tid);
    var hits = q.inv_id ? inv.filter(function (r) { return r.id === q.inv_id; }) : q.codigo ? inv.filter(function (r) { return r.codigo === q.codigo; }) : [];
    return { items: hits.map(wkInvPub_) };
  },

  /** Público: tallas y colores con existencias de un producto (sin cantidades exactas). */
  'wk.inv.pub': function (p) {
    var pid = String(p.producto_id || ''); if (!pid) return { variantes: [] };
    var vs = {}; wkFilas_('WK_Inventario').forEach(function (r) {
      if (String(r.producto_id) !== pid || String(r.activo) === 'NO' || !r.variante || wkNum_(r.stock) <= 0) return;
      vs[r.variante] = { variante: wkTextoVer_(r.variante), talla: wkTextoVer_(r.talla), color: wkTextoVer_(r.color), pocas: wkNum_(r.stock) <= 2 };
    });
    return { variantes: Object.keys(vs).map(function (k) { return vs[k]; }) };
  },

  /* ======================= PUNTO DE VENTA ======================= */
  /**
   * items: [{ inv_id } | { producto_id }, c]. Sin inv_id, vende del primer
   * registro con existencias que venza antes (o sin control si no hay registro).
   */
  'wk.pos.vender': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var pedido = (Array.isArray(p.items) ? p.items : []).slice(0, 80);
    if (!pedido.length) wkFallar_('Agrega al menos un producto.', 'VAL');
    var hoy = wkHoy_(); var cache = {};
    // Precios del catálogo, antes del candado (tu servidor puede usar su propio candado).
    var mapa = {}; wkInvDe_(tid).forEach(function (r) { mapa[r.id] = String(r.producto_id); });
    pedido.forEach(function (x) { var pid = x.inv_id ? mapa[x.inv_id] : x.producto_id; if (pid && !cache[pid]) wkProducto_(pid, t, cache); });
    wkCajaAbierta_(tid);
    var res = wkConCandado_(function () {
      wkCajaAbierta_(tid);
      var filas = wkFilas_('WK_Inventario').filter(function (r) { return String(r.tienda_id) === tid && String(r.activo) !== 'NO'; });
      var usado = {}; var lineas = []; var total = 0; var conFormula = false;
      pedido.forEach(function (x) {
        var c = wkNum_(x.c); if (c <= 0 || c > 9999) wkFallar_('Revisa las cantidades.', 'VAL');
        var origen = [];
        if (x.inv_id) {
          var f = filas.filter(function (r) { return r.id === x.inv_id; })[0];
          if (!f) wkFallar_('Un producto ya no está en el inventario. Vuelve a buscarlo.', 'VAL');
          origen = [f];
        } else {
          origen = filas.filter(function (r) { return String(r.producto_id) === String(x.producto_id) && !r.variante; })
            .sort(function (a, b) { return (wkFecha_(a.vence) || '9999').localeCompare(wkFecha_(b.vence) || '9999'); });
        }
        var prod = wkProducto_(origen[0] ? origen[0].producto_id : x.producto_id, t, cache);
        if (String(prod.tienda_id) !== tid) wkFallar_('Hay un producto de otro negocio en la venta.', 'PERM');
        var nombre = String(prod.nombre || (origen[0] && origen[0].nombre) || 'Producto');
        if (!origen.length) {   // sin control de inventario en este módulo
          var pu = wkNum_(prod.precio); if (pu <= 0) wkFallar_('"' + nombre + '" no tiene precio en el catálogo.', 'VAL');
          lineas.push({ inv_id: '', producto_id: String(prod.id), n: nombre, v: '', lote: '', c: c, p: pu }); total += pu * c; return;
        }
        var falta = c;
        var vivas = origen.filter(function (r) { return !(wkFecha_(r.vence) && wkFecha_(r.vence) < hoy); });
        if (!vivas.length) wkFallar_('"' + nombre + '" está vencido. No se puede vender.', 'VENCIDO');
        vivas.forEach(function (r) {
          if (falta <= 0) return;
          var disp = wkNum_(r.stock) - (usado[r.id] || 0); if (disp <= 0) return;
          var toma = Math.min(disp, falta); falta -= toma; usado[r.id] = (usado[r.id] || 0) + toma;
          var precio = wkNum_(r.precio) || wkNum_(prod.precio); if (precio <= 0) wkFallar_('"' + nombre + '" no tiene precio.', 'VAL');
          if (wkSi_(r.formula)) conFormula = true;
          lineas.push({ inv_id: r.id, producto_id: String(prod.id), n: nombre, v: wkTextoVer_(r.variante), lote: wkTextoVer_(r.lote), vence: wkFecha_(r.vence), c: toma, p: precio, rx: wkSi_(r.formula) });
          total += precio * toma;
        });
        if (falta > 0) wkFallar_('No alcanza "' + nombre + '": faltan ' + falta + ' unidades en el inventario.', 'STOCK');
      });
      var formula = null;
      if (conFormula) {
        var fx = p.formula || {};
        formula = { numero: wkTxt_(fx.numero, 30), fecha: wkFecha_(fx.fecha), prescriptor: wkTxt_(fx.prescriptor, 80), registro: wkTxt_(fx.registro, 30), verificada: fx.verificada === true };
        if (!formula.verificada || !formula.numero || !formula.prescriptor || !formula.fecha) wkFallar_('Esta venta tiene productos con fórmula médica: registra el número, la fecha y quién la formuló, y confirma que viste la fórmula.', 'FORMULA');
        if (formula.fecha > hoy) wkFallar_('La fecha de la fórmula no puede ser futura.', 'FORMULA');
      }
      var metodo = wkMetodo_(p.metodo); var recibido = wkNum_(p.recibido);
      if (metodo === 'efectivo' && recibido && recibido < total) wkFallar_('Lo recibido no alcanza para el total.', 'VAL');
      var n = wkFilas_('WK_Ventas').filter(function (v) { return String(v.tienda_id) === tid; }).length + 1;
      var venta = { id: wkId_('vt'), tienda_id: tid, numero: 'V-' + ('00000' + n).slice(-6), fecha: wkAhora_(), ms: wkMs_(), items: JSON.stringify(lineas), total: total, metodo: metodo,
        recibido: metodo === 'efectivo' ? (recibido || total) : total, cambio: metodo === 'efectivo' && recibido ? recibido - total : 0, formula: formula ? JSON.stringify(formula) : '', estado: 'vigente', motivo: '', usuario: u.nombre || u.id, stock_web: '' };
      // inventario
      Object.keys(usado).forEach(function (id) {
        var f = wkFilas_('WK_Inventario').filter(function (r) { return r.id === id; })[0];
        var nuevo = wkNum_(f.stock) - usado[id]; f.stock = nuevo; f.actualizado = wkAhora_(); var fila = f._fila; delete f._fila;
        wkActualizar_('WK_Inventario', fila, f); wkMov_(tid, f, 'venta', -usado[id], nuevo, venta.numero, '', u);
      });
      wkCajaMov_(tid, 'venta', metodo, total, 'Venta ' + venta.numero + ' (punto de venta)', u);
      wkAgregar_('WK_Ventas', venta);
      return { venta: venta, lineas: lineas };
    });
    // Existencias del catálogo de la app, fuera del candado.
    var web = wkDescontarCatalogo_(res.lineas, t, cache, -1);
    wkMarcarStockWeb_(res.venta.id, web); res.venta.stock_web = web;
    return { venta: wkVentaPub_(res.venta) };
  },

  'wk.pos.ventas': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var dia = wkFecha_(p.fecha) || wkHoy_();
    var l = wkFilas_('WK_Ventas').filter(function (v) { return String(v.tienda_id) === tid && String(v.fecha).slice(0, 10) === dia; }).reverse().map(wkVentaPub_);
    var res = { total: 0, cantidad: 0, por_metodo: {} };
    l.forEach(function (v) { if (v.estado !== 'vigente') return; res.total += v.total; res.cantidad++; res.por_metodo[v.metodo] = (res.por_metodo[v.metodo] || 0) + v.total; });
    return { fecha: dia, ventas: l, resumen: res };
  },

  'wk.pos.anular': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid);
    var motivo = wkTxt_(p.motivo, 140); if (!motivo) wkFallar_('Escribe el motivo de la anulación.', 'VAL');
    var res = wkConCandado_(function () {
      var v = wkFilas_('WK_Ventas').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0];
      if (!v) wkFallar_('Esa venta no existe.', 'VAL');
      if (v.estado !== 'vigente') wkFallar_('Esa venta ya estaba anulada.', 'VAL');
      wkCajaAbierta_(tid);
      var lineas = wkJson_(v.items, []);
      lineas.forEach(function (l) {
        if (!l.inv_id) return;
        var f = wkFilas_('WK_Inventario').filter(function (r) { return r.id === l.inv_id; })[0]; if (!f) return;
        var nuevo = wkNum_(f.stock) + wkNum_(l.c); f.stock = nuevo; f.actualizado = wkAhora_(); var fila = f._fila; delete f._fila;
        wkActualizar_('WK_Inventario', fila, f); wkMov_(tid, f, 'anulacion', wkNum_(l.c), nuevo, v.numero, motivo, u);
      });
      wkCajaMov_(tid, 'venta', v.metodo, -wkNum_(v.total), 'Anulación ' + v.numero + ': ' + motivo, u);
      v.estado = 'anulada'; v.motivo = motivo; var fila = v._fila; delete v._fila; wkActualizar_('WK_Ventas', fila, v);
      return { venta: v, lineas: lineas, devolver: v.stock_web === 'ok' };
    });
    if (res.devolver) wkDescontarCatalogo_(res.lineas, t, {}, 1);
    return { venta: wkVentaPub_(res.venta) };
  }
};

function wkMarcarStockWeb_(id, estado) {
  wkConCandado_(function () {
    var v = wkFilas_('WK_Ventas').filter(function (x) { return x.id === id; })[0]; if (!v) return;
    v.stock_web = estado; var fila = v._fila; delete v._fila; wkActualizar_('WK_Ventas', fila, v);
  });
}
function wkVentaPub_(v) {
  return { id: v.id, numero: v.numero, fecha: String(v.fecha), ms: wkNum_(v.ms), items: typeof v.items === 'string' ? wkJson_(v.items, []) : v.items, total: wkNum_(v.total), metodo: v.metodo,
    recibido: wkNum_(v.recibido), cambio: wkNum_(v.cambio), formula: v.formula ? (typeof v.formula === 'string' ? wkJson_(v.formula, null) : v.formula) : null,
    estado: v.estado, motivo: wkTextoVer_(v.motivo), usuario: wkTextoVer_(v.usuario), stock_web: v.stock_web };
}

/**
 * Baja (signo -1) o devuelve (signo 1) existencias en el catálogo de tu servidor
 * para los productos que allí controlan existencias. Si tu servidor no lo
 * permite, la venta sigue valiendo y se informa "no".
 */
function wkDescontarCatalogo_(lineas, token, cache, signo) {
  if (String(wkCfg_().POS_DESCONTAR_CATALOGO || 'SI').toUpperCase() !== 'SI') return 'apagado';
  var porProd = {}; lineas.forEach(function (l) { porProd[l.producto_id] = (porProd[l.producto_id] || 0) + wkNum_(l.c); });
  var estado = 'ok';
  Object.keys(porProd).forEach(function (pid) {
    try {
      var prod = cache[pid] || wkProducto_(pid, token);
      if (prod.controla_stock !== true && String(prod.controla_stock).toUpperCase() !== 'TRUE') return;
      var rec = {}; Object.keys(prod).forEach(function (k) { if (!/__/.test(k) && k !== '_fila') rec[k] = prod[k]; });
      rec.stock = Math.max(0, wkNum_(prod.stock) + signo * porProd[pid]);
      var r = wkBase_('save', { e: 'Productos', rec: rec }, token);
      if (!r || !r.ok) estado = 'no';
      else cache[pid] = Object.assign({}, prod, { stock: rec.stock });
    } catch (e) { estado = 'no'; }
  });
  return estado;
}

/* ---------------------------------------------------------------------------
 * Instalación y prueba (se ejecutan desde el editor)
 * ------------------------------------------------------------------------- */
function wkInstalarV5_() {
  Object.keys(WK_HOJAS_V5).forEach(function (n) { wkHoja_(n); });
  console.log('Módulo V5 (punto de venta e inventario) listo.');
}

function wkProbarV5() {
  var r = wkApi_('wk.inv.pub', { producto_id: 'prueba' }, '');
  console.log(JSON.stringify(r, null, 2));
  return r;
}


/* ===== WuakiV6.gs ===== */
/**
 * ============================================================================
 *  WUAKI · MÓDULO V6 (servidor, Google Apps Script)
 *
 *  1. Videos de producto (máx. 30 s) para el inicio tipo "feed":
 *     el negocio sube el video → el ORIGINAL queda en Google Drive y la COPIA
 *     liviana (comprimida en el celular) espera la revisión del administrador.
 *     Al aprobarlo, el servidor publica la copia en GitHub Pages (misma
 *     dirección de la app), para que se reproduzca sola y sin cortes.
 *  2. Domiciliarios aliados (opción A): cada domiciliario se vincula a uno o
 *     varios negocios y el dueño lo aprueba.
 *  3. Ofertas de domicilio estilo inDrive: el cliente propone el valor, los
 *     domiciliarios aliados del negocio aceptan o contraofertan y el cliente elige.
 *     El domicilio se paga directo al domiciliario: Wuaki no cobra ni recibe dinero.
 *
 *  Va como un archivo más del proyecto, DEBAJO de WuakaV2, V3, V4 y V5.
 *  No necesita otra línea en tu servidor: se suma solo al módulo V2.
 *
 *  Propiedades del script (Configuración del proyecto → Propiedades del script):
 *    WK_GH_TOKEN    token de GitHub (fine-grained, SOLO el repositorio de la app,
 *                   permiso "Contents: Read and write"). Nunca va en el código.
 *    WK_GH_REPO     dueño/repositorio            (por defecto adsxervus-ctei/shop)
 *    WK_GH_RAMA     rama que publica GitHub Pages (por defecto main)
 *    WK_GH_CARPETA  carpeta de los videos        (por defecto muaka/videos/feed)
 *    WK_GH_WEB      dirección de GitHub Pages    (por defecto https://adsxervus-ctei.github.io/shop/)
 *    WK_APP_URL     dirección de la app          (por defecto https://adsxervus-ctei.github.io/shop/muaka/)
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_HOJAS_V6 = {
  WK_Videos: ['id', 'tienda_id', 'tienda_nombre', 'municipio_id', 'producto_id', 'producto_nombre', 'descripcion', 'duracion', 'formato',
    'drive_original', 'drive_copia', 'drive_portada', 'portada', 'url', 'ruta_repo', 'sha', 'sha_portada', 'revision', 'motivo',
    'patrocinado', 'licor', 'vistas', 'compartidos', 'reportes', 'creado', 'usuario', 'revisado', 'revisado_por', 'mini', 'compartir',
    'tienda_logo', 'drive_tarjeta', 'tarjeta'],  // 6.3: logo del negocio e imagen para compartir (1200 × 630)
  WK_VideoReportes: ['id', 'video_id', 'fecha', 'motivo', 'detalle', 'usuario_id', 'dispositivo'],
  WK_DomiNegocios: ['id', 'repartidor_id', 'repartidor_nombre', 'repartidor_tel', 'tienda_id', 'tienda_nombre', 'estado', 'solicitado', 'respondido', 'respondido_por'],
  WK_DomiPedidos: ['pedido_id', 'codigo', 'tienda_id', 'tienda_nombre', 'cliente_id', 'zona', 'valor_cliente', 'estado', 'creado', 'vence', 'repartidor_id', 'repartidor_nombre', 'valor_final', 'tomado'],
  WK_Ofertas: ['id', 'pedido_id', 'repartidor_id', 'repartidor_nombre', 'vehiculo', 'valor', 'tipo', 'estado', 'creado', 'actualizado']
};
var WK_CFG_V6 = {
  FEED_ACTIVO: 'SI',              // SI = el inicio del cliente es el feed de videos
  VIDEO_FEED_MAX_SEG: '30',       // duración máxima del video de producto
  VIDEO_FEED_MAX_MB: '25',        // peso máximo del video ORIGINAL que se guarda en Drive
  VIDEOS_POR_NEGOCIO: '3',        // videos activos (en revisión + publicados) por negocio
  VIDEO_REPORTES_OCULTAR: '3',    // con estos reportes el video se oculta hasta que el administrador lo revise
  TEMPORADA: 'AUTO',              // AUTO, NINGUNA o una fija: navidad, velitas, anonuevo, carnaval, semanasanta, madre, padre, patria, amistad, halloween, fiestas
  TEMPORADA_ESTILO: 'NIEVE',      // Navidad: NIEVE (luces y nieve) o CARIBE (luces y estrellas doradas)
  FIESTAS_LOCALES: '',            // MM-DD|MM-DD|Nombre ; separadas por punto y coma. Ej: 02-01|02-03|Fiestas de la Candelaria
  OFERTAS_MINUTOS: '10',          // tiempo que el pedido busca domiciliario
  DOMICILIO_MINIMO: '2000',       // valor mínimo que el cliente puede proponer
  ESTADOS_EXPLORAR: 'NO',         // SI = vuelve la fila de estados (círculos de los negocios) en Explorar
  DATOS_EPOCA: ''                 // la pone el reinicio a cero: los celulares borran su carrito y favoritos viejos
};
var WK_PUBLICAS_V6 = ['FEED_ACTIVO', 'VIDEO_FEED_MAX_SEG', 'VIDEO_FEED_MAX_MB', 'VIDEOS_POR_NEGOCIO', 'TEMPORADA', 'TEMPORADA_ESTILO', 'FIESTAS_LOCALES', 'OFERTAS_MINUTOS', 'DOMICILIO_MINIMO', 'ESTADOS_EXPLORAR', 'DATOS_EPOCA'];

/* ---------------------------------------------------------------------------
 * Ayudantes
 * ------------------------------------------------------------------------- */
function wk6Props_() { return PropertiesService.getScriptProperties(); }
function wk6Gh_() {
  var p = wk6Props_();
  var web = String(p.getProperty('WK_GH_WEB') || 'https://adsxervus-ctei.github.io/shop/');
  return {
    token: p.getProperty('WK_GH_TOKEN') || '',
    repo: String(p.getProperty('WK_GH_REPO') || 'adsxervus-ctei/shop').replace(/^\/+|\/+$/g, ''),
    rama: String(p.getProperty('WK_GH_RAMA') || 'main'),
    carpeta: String(p.getProperty('WK_GH_CARPETA') || 'muaka/videos/feed').replace(/^\/+|\/+$/g, ''),
    web: web.charAt(web.length - 1) === '/' ? web : web + '/',
    app: (function (a) { a = String(a || 'https://adsxervus-ctei.github.io/shop/muaka/'); return a.charAt(a.length - 1) === '/' ? a : a + '/'; })(p.getProperty('WK_APP_URL'))
  };
}
/** Llamada a la API de GitHub con el token de las propiedades del script. El token nunca sale del servidor. */
function wk6GhApi_(metodo, ruta, cuerpo) {
  var g = wk6Gh_();
  if (!g.token) wkFallar_('Falta el token de GitHub: agrégalo en Propiedades del script con el nombre WK_GH_TOKEN.', 'CFG');
  var op = { method: metodo, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + g.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } };
  if (cuerpo) { op.contentType = 'application/json'; op.payload = JSON.stringify(cuerpo); }
  var r = UrlFetchApp.fetch('https://api.github.com/repos/' + g.repo + ruta, op);
  var txt = r.getContentText(); var js = null;
  try { js = txt ? JSON.parse(txt) : null; } catch (e) { js = null; }
  return { code: r.getResponseCode(), data: js };
}
function wk6GhRuta_(nombre) { var g = wk6Gh_(); return g.carpeta + '/' + nombre; }
function wk6GhUrl_(nombre) { var g = wk6Gh_(); return g.web + wk6GhRuta_(nombre) + '?v=' + Date.now().toString(36); }
/**
 * Un solo "commit" con varios archivos (video, portada y página para compartir) y, si hace falta, archivos a borrar.
 * Así GitHub Pages publica una sola vez por video (Pages publica unas 10 veces por hora como máximo).
 * archivos: [{ ruta, b64 }]; borrar: [ruta]. Devuelve el sha del commit.
 */
function wk6GhCommit_(archivos, borrar, mensaje) {
  var g = wk6Gh_();
  for (var intento = 0; intento < 2; intento++) {
    var ref = wk6GhApi_('get', '/git/ref/heads/' + encodeURIComponent(g.rama));
    if (ref.code !== 200 || !ref.data || !ref.data.object) wkFallar_(wk6GhError_(ref), 'GH');
    var base = ref.data.object.sha;
    var com = wk6GhApi_('get', '/git/commits/' + base);
    if (com.code !== 200 || !com.data || !com.data.tree) wkFallar_(wk6GhError_(com), 'GH');
    var arbol = [];
    (archivos || []).forEach(function (f) {
      var bl = wk6GhApi_('post', '/git/blobs', { content: f.b64, encoding: 'base64' });
      if (bl.code !== 201 || !bl.data) wkFallar_(wk6GhError_(bl), 'GH');
      arbol.push({ path: f.ruta, mode: '100644', type: 'blob', sha: bl.data.sha });
    });
    (borrar || []).forEach(function (r) {
      if (!r) return;
      var ex = wk6GhApi_('get', '/contents/' + encodeURI(r) + '?ref=' + encodeURIComponent(g.rama));
      if (ex.code === 200) arbol.push({ path: r, mode: '100644', type: 'blob', sha: null });
    });
    if (!arbol.length) return base;
    var tr = wk6GhApi_('post', '/git/trees', { base_tree: com.data.tree.sha, tree: arbol });
    if (tr.code !== 201 || !tr.data) wkFallar_(wk6GhError_(tr), 'GH');
    var nc = wk6GhApi_('post', '/git/commits', { message: mensaje, tree: tr.data.sha, parents: [base] });
    if (nc.code !== 201 || !nc.data) wkFallar_(wk6GhError_(nc), 'GH');
    var up = wk6GhApi_('patch', '/git/refs/heads/' + encodeURIComponent(g.rama), { sha: nc.data.sha, force: false });
    if (up.code === 200) return nc.data.sha;
    if (up.code !== 422 && up.code !== 409) wkFallar_(wk6GhError_(up), 'GH'); // 422: alguien más publicó al tiempo → se repite
  }
  wkFallar_('GitHub estaba ocupado publicando otra cosa. Intenta de nuevo en un minuto.', 'GH');
}
/** Rutas del repositorio de un video: video, portada y página para compartir. */
function wk6Rutas_(v) {
  var base = v.ruta_repo ? String(v.ruta_repo).replace(/\.\w+$/, '') : wk6GhRuta_(v.id);
  return [v.ruta_repo || '', base + '.jpg', base + '-c.jpg', base + '.html'].filter(String);
}
function wk6Https_(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/i.test(u) && u.length <= 600 ? u : ''; }
function wk6Esc_(t) { return String(t || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
/** Página mínima para compartir: WhatsApp y Facebook leen su foto y su título, y lleva a la app en ese video. */
function wk6PaginaCompartir_(v, urlVideo, urlPortada, urlPagina, esTarjeta) {
  var g = wk6Gh_(); var nom = (wkCfg_().APP_NOMBRE && !/^la wuaka$/i.test(wkCfg_().APP_NOMBRE)) ? wkCfg_().APP_NOMBRE : 'Wuaki';
  var destino = g.app + '#/feed/' + v.id;
  var tit = (v.producto_nombre || v.descripcion || 'Video') + ' · ' + (v.tienda_nombre || '');
  var des = (v.descripcion ? v.descripcion + ' · ' : '') + 'Míralo en ' + nom + ': los negocios de tu territorio en videos.';
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + wk6Esc_(tit) + ' | ' + wk6Esc_(nom) + '</title>' +
    '<meta property="og:type" content="video.other"><meta property="og:site_name" content="' + wk6Esc_(nom) + '"><meta property="og:locale" content="es_CO">' +
    '<meta property="og:title" content="' + wk6Esc_(tit) + '"><meta property="og:description" content="' + wk6Esc_(des) + '">' +
    (urlPortada ? '<meta property="og:image" content="' + wk6Esc_(urlPortada) + '"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="' + wk6Esc_(tit) + '">' +
      (esTarjeta ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : '') : '') +
    '<meta property="og:video" content="' + wk6Esc_(urlVideo) + '"><meta property="og:url" content="' + wk6Esc_(urlPagina) + '"><meta name="twitter:card" content="summary_large_image">' +
    '<meta http-equiv="refresh" content="0;url=' + wk6Esc_(destino) + '"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#062a2e;color:#fff;font:16px system-ui,sans-serif}a{color:#c6f432}</style></head>' +
    '<body><p>Abriendo ' + wk6Esc_(nom) + '… <a href="' + wk6Esc_(destino) + '">toca aquí si no abre</a></p><script>location.replace(' + JSON.stringify(destino) + ')</script></body></html>';
}
/** 6.3: la imagen para compartir (si hay) y la página que leen WhatsApp y Facebook, listas para el mismo "commit" del video. */
function wk6ArchivosCompartir_(v, nombreVideo) {
  var g = wk6Gh_(); var limpio = function (n) { return g.web + wk6GhRuta_(n); };
  var archivos = []; var img = ''; var esTarjeta = false;
  if (v.drive_tarjeta) {
    try { archivos.push({ ruta: wk6GhRuta_(v.id + '-c.jpg'), b64: Utilities.base64Encode(DriveApp.getFileById(v.drive_tarjeta).getBlob().getBytes()) }); img = limpio(v.id + '-c.jpg'); esTarjeta = true; } catch (e) { /* la borraron de Drive: queda la portada */ }
  }
  if (!img && v.drive_portada) img = limpio(v.id + '.jpg');
  var pagina = limpio(v.id + '.html');
  archivos.push({ ruta: wk6GhRuta_(v.id + '.html'), b64: Utilities.base64Encode(wk6PaginaCompartir_(v, limpio(nombreVideo), img, pagina, esTarjeta), Utilities.Charset.UTF_8) });
  return { archivos: archivos, pagina: pagina, tarjeta: esTarjeta ? img : '' };
}
function wk6GhError_(r) {
  if (r.code === 401) return 'GitHub rechazó el token (vencido o mal copiado). Crea uno nuevo y cámbialo en WK_GH_TOKEN.';
  if (r.code === 403) return 'El token de GitHub no tiene permiso de escritura en el repositorio (Contents: Read and write).';
  if (r.code === 404) return 'GitHub no encuentra el repositorio o la rama. Revisa WK_GH_REPO y WK_GH_RAMA.';
  if (r.code === 409 || r.code === 422) return 'GitHub no aceptó el archivo (' + r.code + '). Intenta de nuevo en un minuto.';
  return 'GitHub respondió ' + r.code + '. Intenta de nuevo.';
}

/** Carpeta de Drive de los videos (se crea la primera vez). */
function wk6Carpeta_() {
  var p = wk6Props_(); var id = p.getProperty('WK_DRIVE_VIDEOS');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* la borraron: se crea otra */ } }
  var f = DriveApp.createFolder('Wuaki · Videos de productos');
  p.setProperty('WK_DRIVE_VIDEOS', f.getId());
  return f;
}
/** data:...;base64,XXXX → { mime, b64, bytes } */
function wk6Data_(dataUrl, tipos, maxMB) {
  var m = /^data:([\w.+\-]+\/[\w.+\-]+)(?:;[\w=.\-]+)*;base64,([A-Za-z0-9+\/=\s]+)$/.exec(String(dataUrl || ''));
  if (!m) wkFallar_('El archivo no llegó completo. Intenta de nuevo.', 'VAL');
  var mime = m[1].toLowerCase();
  if (tipos.indexOf(mime) < 0) wkFallar_('Formato no permitido: ' + mime + '.', 'VAL');
  var b64 = m[2].replace(/\s/g, '');
  var bytes = Math.floor(b64.length * 3 / 4);
  if (bytes > maxMB * 1048576) wkFallar_('El archivo pesa más de ' + maxMB + ' MB.', 'VAL');
  return { mime: mime, b64: b64, bytes: bytes };
}
function wk6GuardarDrive_(d, nombre, publico) {
  var blob = Utilities.newBlob(Utilities.base64Decode(d.b64), d.mime, nombre);
  var f = wk6Carpeta_().createFile(blob);
  if (publico) { try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* dominio restringido */ } }
  return f.getId();
}
var WK6_VIDEO_MIME = ['video/mp4', 'video/webm', 'video/quicktime'];
var WK6_IMG_MIME = ['image/jpeg', 'image/png', 'image/webp'];
function wk6Ext_(mime) { return mime === 'video/webm' ? 'webm' : mime === 'video/quicktime' ? 'mov' : mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : 'mp4'; }

function wk6Video_(id) {
  var v = null; wkFilas_('WK_Videos').forEach(function (r) { if (String(r.id) === String(id)) v = r; });
  if (!v) wkFallar_('Ese video no existe.', 'VAL');
  return v;
}
/** Lo que ve el público de un video: nunca los enlaces de Drive ni los datos de quién lo subió. */
function wk6VideoPub_(r) {
  return { id: String(r.id), tienda_id: String(r.tienda_id), tienda_nombre: String(r.tienda_nombre), municipio_id: String(r.municipio_id || ''),
    producto_id: String(r.producto_id || ''), producto_nombre: String(r.producto_nombre || ''), descripcion: String(r.descripcion || ''),
    duracion: Number(r.duracion) || 0, portada: String(r.portada || ''), url: String(r.url || ''), compartir: String(r.compartir || ''), patrocinado: wkSi_(r.patrocinado), licor: wkSi_(r.licor), creado: String(r.creado || ''),
    tienda_logo: wk6Https_(r.tienda_logo) };
}
function wk6VideoStaff_(r) {
  var o = wk6VideoPub_(r);
  o.revision = String(r.revision); o.motivo = String(r.motivo || ''); o.vistas = Number(r.vistas) || 0; o.compartidos = Number(r.compartidos) || 0; o.reportes = Number(r.reportes) || 0;
  o.formato = String(r.formato || ''); o.tiene_original = !!r.drive_original; o.tiene_tarjeta = !!r.drive_tarjeta; o.tarjeta = String(r.tarjeta || '');
  o.vista_previa = r.drive_copia ? 'https://drive.google.com/file/d/' + r.drive_copia + '/preview' : '';
  o.portada_previa = r.portada || String(r.mini || '') || (r.drive_portada ? 'https://drive.google.com/thumbnail?id=' + r.drive_portada + '&sz=w640' : '');
  return o;
}
/** Misma lista de palabras del módulo V2 (PALABRAS_LICOR): marca el video para mayores de 18. */
function wk6EsLicor_(texto, c) {
  var n = ' ' + String(texto || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ') + ' ';
  return String(c.PALABRAS_LICOR || '').split(',').some(function (w) { w = w.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return w && n.indexOf(' ' + w + ' ') >= 0; });
}
function wk6Activo_(r) { return ['pendiente', 'aprobado', 'revisar'].indexOf(String(r.revision)) >= 0; }

/** Negocios a los que está vinculado (y aprobado) un domiciliario. */
function wk6NegociosDe_(uid) {
  var out = {}; wkFilas_('WK_DomiNegocios').forEach(function (r) { if (String(r.repartidor_id) === String(uid) && r.estado === 'activo') out[String(r.tienda_id)] = true; });
  return out;
}
function wk6Pedido_(id, token) {
  var r = wkBase_('get', { e: 'Pedidos', id: String(id || '') }, token);
  if (!r || !r.ok || !r.data) wkFallar_('No encontramos ese pedido.', 'VAL');
  return r.data;
}
function wk6Vencido_(r) { return (Number(r.vence) || 0) < Date.now(); }  // vence en milisegundos: un número no lo convierte Sheets en fecha
function wk6DomiPed_(pid) { var x = null; wkFilas_('WK_DomiPedidos').forEach(function (r) { if (String(r.pedido_id) === String(pid)) x = r; }); return x; }

/* ---------------------------------------------------------------------------
 * Acciones
 * ------------------------------------------------------------------------- */
var WK_ACCIONES_V6 = {

  /* ===== Feed público ===== */
  'wk.feed': function (p) {
    var mun = String(p.municipio_id || '');
    var lista = wkFilas_('WK_Videos').filter(function (r) { return r.revision === 'aprobado' && r.url && (!mun || !r.municipio_id || String(r.municipio_id) === mun); });
    lista.sort(function (a, b) { return (wkSi_(b.patrocinado) - wkSi_(a.patrocinado)) || String(b.revisado || b.creado).localeCompare(String(a.revisado || a.creado)); });
    // Que no salgan dos seguidos del mismo negocio
    var out = []; var resto = lista.slice();
    while (resto.length) {
      var i = 0; var ult = out.length ? out[out.length - 1].tienda_id : '';
      while (i < resto.length && String(resto[i].tienda_id) === String(ult)) i++;
      if (i >= resto.length) i = 0;
      out.push(resto.splice(i, 1)[0]);
    }
    return { videos: out.slice(0, 60).map(wk6VideoPub_) };
  },

  /** Vistas y compartidos en lote (la app los acumula y los manda cada rato). */
  'wk.video.contar': function (p) {
    var vis = p.vistas || {}; var com = p.compartidos || {};
    var ids = Object.keys(vis).concat(Object.keys(com)); if (!ids.length) return { ok: true };
    return wkConCandado_(function () {
      wkFilas_('WK_Videos').forEach(function (r) {
        var a = Math.min(50, Number(vis[r.id]) || 0); var b = Math.min(20, Number(com[r.id]) || 0);
        if (a || b) { r.vistas = (Number(r.vistas) || 0) + a; r.compartidos = (Number(r.compartidos) || 0) + b; wkActualizar_('WK_Videos', r._fila, r); }
      });
      return { ok: true };
    });
  },

  'wk.video.reportar': function (p, t) {
    var u = wkUsuario_(t);
    var motivo = wkTxt_(p.motivo, 60); if (!motivo) wkFallar_('Elige el motivo del reporte.', 'VAL');
    var dev = wkTxt_(p.dispositivo, 40);
    return wkConCandado_(function () {
      var v = wk6Video_(p.id);
      var ya = wkFilas_('WK_VideoReportes').some(function (r) { return String(r.video_id) === String(v.id) && ((u && String(r.usuario_id) === u.id) || (dev && String(r.dispositivo) === dev)); });
      if (!ya) {
        wkAgregar_('WK_VideoReportes', { id: wkId_('VR'), video_id: v.id, fecha: wkAhora_(), motivo: motivo, detalle: wkTxt_(p.detalle, 300), usuario_id: u ? u.id : '', dispositivo: dev });
        v.reportes = (Number(v.reportes) || 0) + 1;
        if (v.revision === 'aprobado' && v.reportes >= (Number(wkCfg_().VIDEO_REPORTES_OCULTAR) || 3)) v.revision = 'revisar';
        wkActualizar_('WK_Videos', v._fila, v);
      }
      return { ok: true };
    });
  },

  /* ===== Negocio: sus videos ===== */
  'wk.videos.mios': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    var c = wkCfg_();
    var l = wkFilas_('WK_Videos').filter(function (r) { return String(r.tienda_id) === tid && r.revision !== 'borrado'; }).reverse().map(wk6VideoStaff_);
    return { videos: l, max: Number(c.VIDEOS_POR_NEGOCIO) || 3, max_seg: Number(c.VIDEO_FEED_MAX_SEG) || 30, max_mb: Number(c.VIDEO_FEED_MAX_MB) || 25 };
  },

  /** Recibe la copia liviana (y la portada). El original llega aparte con wk.video.original. */
  'wk.video.subir': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wkEsAdmin_(u) && !wkEsJefe_(u)) wkFallar_('Solo el dueño o el administrador del negocio sube videos.', 'PERM');
    var c = wkCfg_(); var maxSeg = Number(c.VIDEO_FEED_MAX_SEG) || 30;
    var dur = Number(p.duracion) || 0;
    if (dur <= 0 || dur > maxSeg + 0.6) wkFallar_('El video debe durar máximo ' + maxSeg + ' segundos.', 'VAL');
    var copia = wk6Data_(p.copia, WK6_VIDEO_MIME, 12);
    var portada = wk6Data_(p.portada, WK6_IMG_MIME, 2);
    var prod = p.producto_id ? wkProducto_(p.producto_id, t) : null;
    if (prod && String(prod.tienda_id) !== tid) wkFallar_('Ese producto no es de tu negocio.', 'PERM');
    var tienda = wkBase_('get', { e: 'Tiendas', id: tid }, t); var td = tienda && tienda.ok ? tienda.data : {};
    var activos = wkFilas_('WK_Videos').filter(function (r) { return String(r.tienda_id) === tid && wk6Activo_(r); }).length;
    if (activos >= (Number(c.VIDEOS_POR_NEGOCIO) || 3)) wkFallar_('Ya tienes ' + activos + ' videos activos. Borra uno para subir otro.', 'LIM');
    var id = wkId_('VD');
    var idCopia = wk6GuardarDrive_(copia, id + '-copia.' + wk6Ext_(copia.mime), true);
    var idPortada = wk6GuardarDrive_(portada, id + '-portada.' + wk6Ext_(portada.mime), true);
    var idTarjeta = p.tarjeta ? wk6GuardarDrive_(wk6Data_(p.tarjeta, ['image/jpeg'], 1), id + '-compartir.jpg', false) : '';
    var licor = wkSi_(p.licor) || wk6EsLicor_((prod ? prod.nombre + ' ' : '') + (p.descripcion || ''), c);
    var v = { id: id, tienda_id: tid, tienda_nombre: String(td.nombre || p.tienda_nombre || ''), municipio_id: String(td.municipio_id || ''),
      producto_id: prod ? String(prod.id) : '', producto_nombre: prod ? String(prod.nombre) : '', descripcion: wkTxt_(p.descripcion, 160),
      duracion: Math.round(dur * 10) / 10, formato: copia.mime, drive_original: '', drive_copia: idCopia, drive_portada: idPortada, portada: '', url: '',
      ruta_repo: '', sha: '', sha_portada: '', revision: 'pendiente', motivo: '', patrocinado: 'NO', licor: licor ? 'SI' : 'NO', vistas: 0, compartidos: 0, reportes: 0,
      creado: wkAhora_(), usuario: u.id, revisado: '', revisado_por: '', compartir: '',
      tienda_logo: wk6Https_(td.logo || td.logo_url || ''), drive_tarjeta: idTarjeta, tarjeta: '',
      mini: /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+\/=]+$/.test(String(p.mini || '')) && String(p.mini).length < 45000 ? String(p.mini) : '' };
    wkConCandado_(function () { wkAgregar_('WK_Videos', v); });
    return wk6VideoStaff_(v);
  },

  'wk.video.original': function (p, t) {
    var u = wkExigirSesion_(t);
    var v = wk6Video_(p.id);
    if (!wkEsAdmin_(u) && !(wkEsJefe_(u) && String(u.tienda_id) === String(v.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
    var d = wk6Data_(p.data, WK6_VIDEO_MIME, Number(wkCfg_().VIDEO_FEED_MAX_MB) || 25);
    var idOri = wk6GuardarDrive_(d, v.id + '-original.' + wk6Ext_(d.mime), false);
    return wkConCandado_(function () { var x = wk6Video_(p.id); x.drive_original = idOri; wkActualizar_('WK_Videos', x._fila, x); return { ok: true }; });
  },

  'wk.video.borrar': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      var v = wk6Video_(p.id);
      if (!wkEsAdmin_(u) && !(wkEsJefe_(u) && String(u.tienda_id) === String(v.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
      if (v.ruta_repo) { try { wk6GhCommit_([], wk6Rutas_(v), 'Wuaki: retira video ' + v.id); } catch (e) { /* sin token: queda en el repositorio */ } }
      v.revision = 'borrado'; v.url = ''; v.compartir = ''; v.revisado = wkAhora_(); v.revisado_por = u.id;
      wkActualizar_('WK_Videos', v._fila, v);
      return { ok: true };
    });
  },

  /** Vista previa para el dueño y la administración: la copia liviana, sin depender del reproductor de Drive. */
  'wk.video.ver': function (p, t) {
    var u = wkExigirSesion_(t); var v = wk6Video_(p.id);
    if (!wkEsAdmin_(u) && !(u.rol === 'vendedor' && String(u.tienda_id) === String(v.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
    if (v.url) return { url: String(v.url) };
    if (!v.drive_copia) wkFallar_('Este video no tiene copia.', 'VAL');
    var b = DriveApp.getFileById(v.drive_copia).getBlob();
    return { data: 'data:' + (v.formato || 'video/mp4') + ';base64,' + Utilities.base64Encode(b.getBytes()) };
  },

  /* ===== Administración: revisión y publicación ===== */
  'wk.videos.revision': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var est = String(p.estado || 'pendiente');
    var l = wkFilas_('WK_Videos').filter(function (r) { return est === 'todos' ? r.revision !== 'borrado' : est === 'pendiente' ? (r.revision === 'pendiente' || r.revision === 'revisar') : r.revision === est; }).reverse();
    var gh = wk6Gh_();
    return { videos: l.map(wk6VideoStaff_), github: { configurado: !!gh.token, repo: gh.repo, rama: gh.rama, carpeta: gh.carpeta, web: gh.web } };
  },

  'wk.video.aprobar': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var v = wk6Video_(p.id);
    if (!v.drive_copia) wkFallar_('El video no tiene copia para publicar.', 'VAL');
    // 6.3: si el video es de antes, la app del administrador manda la imagen para compartir junto con la aprobación
    var nuevaTarjeta = p.tarjeta ? wk6GuardarDrive_(wk6Data_(p.tarjeta, ['image/jpeg'], 1), v.id + '-compartir.jpg', false) : '';
    if (nuevaTarjeta) v.drive_tarjeta = nuevaTarjeta;
    var ext = v.formato === 'video/webm' ? 'webm' : 'mp4';
    var nombre = v.id + '.' + ext; var ruta = wk6GhRuta_(nombre);
    var archivos = [{ ruta: ruta, b64: Utilities.base64Encode(DriveApp.getFileById(v.drive_copia).getBlob().getBytes()) }];
    if (v.drive_portada) archivos.push({ ruta: wk6GhRuta_(v.id + '.jpg'), b64: Utilities.base64Encode(DriveApp.getFileById(v.drive_portada).getBlob().getBytes()) });
    var pub = wk6ArchivosCompartir_(v, nombre);
    archivos = archivos.concat(pub.archivos);
    var sha = wk6GhCommit_(archivos, [], 'Wuaki: publica video ' + v.id + ' (' + v.tienda_nombre + ')');
    return wkConCandado_(function () {
      var x = wk6Video_(p.id);
      x.ruta_repo = ruta; x.sha = sha; x.sha_portada = ''; x.url = wk6GhUrl_(nombre); x.portada = v.drive_portada ? wk6GhUrl_(v.id + '.jpg') : ''; x.compartir = pub.pagina; x.tarjeta = pub.tarjeta;
      if (nuevaTarjeta) x.drive_tarjeta = nuevaTarjeta;
      x.revision = 'aprobado'; x.motivo = ''; x.patrocinado = wkSi_(p.patrocinado) ? 'SI' : 'NO'; if (p.licor !== undefined) x.licor = wkSi_(p.licor) ? 'SI' : 'NO';
      x.revisado = wkAhora_(); x.revisado_por = u.id;
      wkActualizar_('WK_Videos', x._fila, x);
      return wk6VideoStaff_(x);
    });
  },

  /** 6.3: la portada del video (para que la app arme la imagen para compartir sin depender de Drive). */
  'wk.video.portada': function (p, t) {
    var u = wkExigirSesion_(t); var v = wk6Video_(p.id);
    if (!wkEsAdmin_(u) && !(u.rol === 'vendedor' && String(u.tienda_id) === String(v.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
    if (!v.drive_portada) wkFallar_('Este video no tiene portada.', 'VAL');
    var b = DriveApp.getFileById(v.drive_portada).getBlob();
    return { data: 'data:' + (b.getContentType() || 'image/jpeg') + ';base64,' + Utilities.base64Encode(b.getBytes()), tienda_logo: wk6Https_(v.tienda_logo) };
  },

  /** 6.3: guarda (o cambia) la imagen para compartir de un video. Si ya está publicado, la sube a GitHub con su página. */
  'wk.video.tarjeta': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var v = wk6Video_(p.id);
    var d = wk6Data_(p.data, ['image/jpeg'], 1);
    var nuevo = wk6GuardarDrive_(d, v.id + '-compartir.jpg', false);
    var viejo = String(v.drive_tarjeta || '');
    v.drive_tarjeta = nuevo;
    var pub = null;
    if ((v.revision === 'aprobado' || v.revision === 'revisar') && v.ruta_repo) {   // "revisar": oculto por reportes, pero sigue en GitHub
      pub = wk6ArchivosCompartir_(v, String(v.ruta_repo).split('/').pop());
      wk6GhCommit_(pub.archivos, [], 'Wuaki: imagen para compartir del video ' + v.id);
    }
    if (viejo) { try { DriveApp.getFileById(viejo).setTrashed(true); } catch (e) { /* ya no está */ } }
    return wkConCandado_(function () {
      var x = wk6Video_(p.id); x.drive_tarjeta = nuevo;
      if (pub) { x.tarjeta = pub.tarjeta; x.compartir = pub.pagina; }
      wkActualizar_('WK_Videos', x._fila, x);
      return wk6VideoStaff_(x);
    });
  },

  'wk.video.rechazar': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var motivo = wkTxt_(p.motivo, 200); if (!motivo) wkFallar_('Escribe el motivo para que el negocio lo corrija.', 'VAL');
    return wkConCandado_(function () {
      var v = wk6Video_(p.id);
      if (v.ruta_repo) { try { wk6GhCommit_([], wk6Rutas_(v), 'Wuaki: retira video ' + v.id); } catch (e) { /* sigue */ } }
      v.revision = 'rechazado'; v.motivo = motivo; v.url = ''; v.compartir = ''; v.revisado = wkAhora_(); v.revisado_por = u.id;
      wkActualizar_('WK_Videos', v._fila, v);
      return wk6VideoStaff_(v);
    });
  },

  /** Revisa que el token y el repositorio funcionen (no devuelve el token). */
  'wk.gh.probar': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var g = wk6Gh_(); if (!g.token) return { ok: false, mensaje: 'Falta WK_GH_TOKEN en las propiedades del script.' };
    var r = wk6GhApi_('get', '');
    if (r.code !== 200) return { ok: false, mensaje: wk6GhError_(r) };
    var puede = r.data && r.data.permissions ? !!r.data.permissions.push : true;
    return { ok: puede, mensaje: puede ? 'Conectado a ' + g.repo + ' (rama ' + g.rama + '). Los videos irán a ' + g.web + g.carpeta + '/' : 'El token puede leer pero no escribir: dale "Contents: Read and write".' };
  },

  /* ===== Domiciliarios aliados (opción A) ===== */
  'wk.domi.vinculos': function (p, t) {
    var u = wkExigirSesion_(t);
    var l = wkFilas_('WK_DomiNegocios').filter(function (r) {
      if (r.estado === 'retirado') return false;
      if (u.rol === 'repartidor') return String(r.repartidor_id) === u.id;
      if (wkEsAdmin_(u)) return !p.tienda_id || String(r.tienda_id) === String(p.tienda_id);
      return u.rol === 'vendedor' && String(r.tienda_id) === u.tienda_id;
    });
    return l.map(function (r) { return { id: r.id, repartidor_id: r.repartidor_id, repartidor_nombre: r.repartidor_nombre, repartidor_tel: wkEsJefe_(u) || wkEsAdmin_(u) ? r.repartidor_tel : '', tienda_id: r.tienda_id, tienda_nombre: r.tienda_nombre, estado: r.estado, solicitado: r.solicitado }; });
  },

  'wk.domi.vincular': function (p, t) {
    var u = wkExigirSesion_(t); if (u.rol !== 'repartidor') wkFallar_('Solo para domiciliarios.', 'PERM');
    var tid = String(p.tienda_id || ''); if (!tid) wkFallar_('Elige el negocio.', 'VAL');
    var r = wkBase_('get', { e: 'Tiendas', id: tid }, t); if (!r || !r.ok || !r.data) wkFallar_('Ese negocio no existe.', 'VAL');
    return wkConCandado_(function () {
      var ya = null; wkFilas_('WK_DomiNegocios').forEach(function (x) { if (String(x.repartidor_id) === u.id && String(x.tienda_id) === tid) ya = x; });
      if (ya && ya.estado !== 'retirado') return { id: ya.id, estado: ya.estado };
      var o = { id: wkId_('DN'), repartidor_id: u.id, repartidor_nombre: u.nombre, repartidor_tel: u.telefono, tienda_id: tid, tienda_nombre: String(r.data.nombre || ''), estado: 'pendiente', solicitado: wkAhora_(), respondido: '', respondido_por: '' };
      if (ya) { o.id = ya.id; wkActualizar_('WK_DomiNegocios', ya._fila, o); } else wkAgregar_('WK_DomiNegocios', o);
      return { id: o.id, estado: o.estado };
    });
  },

  /** El dueño aprueba, rechaza o retira a un domiciliario aliado. El domiciliario también puede retirarse. */
  'wk.domi.responder': function (p, t) {
    var u = wkExigirSesion_(t); var acc = String(p.accion || '');
    if (['aprobar', 'rechazar', 'retirar'].indexOf(acc) < 0) wkFallar_('Acción no válida.', 'VAL');
    return wkConCandado_(function () {
      var x = null; wkFilas_('WK_DomiNegocios').forEach(function (r) { if (String(r.id) === String(p.id)) x = r; });
      if (!x) wkFallar_('Ese vínculo no existe.', 'VAL');
      var esDomi = u.rol === 'repartidor' && String(x.repartidor_id) === u.id;
      if (!(wkEsAdmin_(u) || (wkEsJefe_(u) && String(u.tienda_id) === String(x.tienda_id)) || (esDomi && acc === 'retirar'))) wkFallar_('Sin permiso.', 'PERM');
      x.estado = acc === 'aprobar' ? 'activo' : 'retirado'; x.respondido = wkAhora_(); x.respondido_por = u.id;
      wkActualizar_('WK_DomiNegocios', x._fila, x);
      return { id: x.id, estado: x.estado };
    });
  },

  /* ===== Ofertas de domicilio (estilo inDrive) ===== */
  /** El cliente, recién hecho el pedido, propone el valor del domicilio. */
  'wk.domi.solicitar': function (p, t) {
    var u = wkExigirSesion_(t); var c = wkCfg_();
    var o = wk6Pedido_(p.pedido_id, t);
    if (String(o.cliente_id) !== u.id) wkFallar_('Ese pedido no es tuyo.', 'PERM');
    if (o.tipo_entrega && o.tipo_entrega !== 'domicilio') wkFallar_('Ese pedido es para recoger en tienda.', 'VAL');
    var valor = wkNum_(p.valor); var min = Number(c.DOMICILIO_MINIMO) || 0;
    if (valor < min) wkFallar_('El valor mínimo que puedes proponer es $' + min + '.', 'VAL');
    var mins = Number(c.OFERTAS_MINUTOS) || 10;
    var vence = Date.now() + mins * 60000;
    return wkConCandado_(function () {
      var x = wk6DomiPed_(o.id);
      var fila = { pedido_id: String(o.id), codigo: String(o.codigo || ''), tienda_id: String(o.tienda_id), tienda_nombre: String(o.tienda_nombre || ''), cliente_id: u.id,
        zona: wkTxt_(p.zona || o.zona_id__n || '', 60), valor_cliente: valor, estado: 'buscando', creado: wkAhora_(), vence: vence, repartidor_id: '', repartidor_nombre: '', valor_final: '', tomado: '' };
      if (x) { if (x.estado === 'asignado') wkFallar_('Ese pedido ya tiene domiciliario.', 'VAL'); wkActualizar_('WK_DomiPedidos', x._fila, fila); } else wkAgregar_('WK_DomiPedidos', fila);
      return { pedido_id: fila.pedido_id, estado: 'buscando', vence: vence, valor: valor };
    });
  },

  /** Lo que ve el cliente mientras busca: ofertas recibidas. */
  'wk.domi.ofertas': function (p, t) {
    var u = wkExigirSesion_(t);
    var x = wk6DomiPed_(p.pedido_id); if (!x) return { estado: 'sin_solicitud', ofertas: [] };
    if (String(x.cliente_id) !== u.id && !wkEsAdmin_(u) && !(u.rol === 'vendedor' && String(u.tienda_id) === String(x.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
    var est = x.estado === 'buscando' && wk6Vencido_(x) ? 'vencido' : x.estado;
    var of = wkFilas_('WK_Ofertas').filter(function (r) { return String(r.pedido_id) === String(x.pedido_id) && (r.estado === 'abierta' || r.estado === 'elegida'); })
      .map(function (r) { return { id: r.id, repartidor_id: r.repartidor_id, repartidor_nombre: r.repartidor_nombre, vehiculo: r.vehiculo, valor: Number(r.valor) || 0, tipo: r.tipo, estado: r.estado, creado: r.creado }; });
    return { estado: est, valor_cliente: Number(x.valor_cliente) || 0, vence: x.vence, ofertas: of, repartidor_nombre: x.repartidor_nombre, valor_final: Number(x.valor_final) || 0, tomado: !!x.tomado };
  },

  /** Lo que ve el domiciliario: pedidos de SUS negocios aliados buscando domiciliario (sin dirección exacta ni teléfono). */
  'wk.domi.disponibles': function (p, t) {
    var u = wkExigirSesion_(t); if (u.rol !== 'repartidor') wkFallar_('Solo para domiciliarios.', 'PERM');
    var neg = wk6NegociosDe_(u.id);
    var mias = {}; wkFilas_('WK_Ofertas').forEach(function (r) { if (String(r.repartidor_id) === u.id) mias[String(r.pedido_id)] = r; });
    var lista = wkFilas_('WK_DomiPedidos').filter(function (r) { return neg[String(r.tienda_id)] && r.estado === 'buscando' && !wk6Vencido_(r); })
      .map(function (r) { var m = mias[String(r.pedido_id)]; return { pedido_id: r.pedido_id, codigo: r.codigo, tienda_id: r.tienda_id, tienda_nombre: r.tienda_nombre, zona: r.zona, valor_cliente: Number(r.valor_cliente) || 0, creado: r.creado, vence: r.vence, mi_oferta: m && m.estado === 'abierta' ? Number(m.valor) : 0 }; });
    var elegidos = wkFilas_('WK_DomiPedidos').filter(function (r) { return String(r.repartidor_id) === u.id && r.estado === 'asignado' && !r.tomado; })
      .map(function (r) { return { pedido_id: r.pedido_id, codigo: r.codigo, tienda_nombre: r.tienda_nombre, valor_final: Number(r.valor_final) || 0 }; });
    return { pedidos: lista, elegidos: elegidos, negocios: Object.keys(neg).length };
  },

  'wk.domi.ofertar': function (p, t) {
    var u = wkExigirSesion_(t); if (u.rol !== 'repartidor') wkFallar_('Solo para domiciliarios.', 'PERM');
    var valor = wkNum_(p.valor);
    return wkConCandado_(function () {
      var x = wk6DomiPed_(p.pedido_id);
      if (!x || x.estado !== 'buscando' || wk6Vencido_(x)) wkFallar_('Este pedido ya no está buscando domiciliario.', 'VAL');
      if (!wk6NegociosDe_(u.id)[String(x.tienda_id)]) wkFallar_('Solo los domiciliarios aliados de ' + x.tienda_nombre + ' pueden ofertar.', 'PERM');
      var base = Number(x.valor_cliente) || 0;
      if (valor < base) valor = base;                    // nadie oferta por debajo de lo que propuso el cliente
      if (valor > base * 3 + 20000) wkFallar_('La contraoferta es demasiado alta.', 'VAL');
      var ya = null; wkFilas_('WK_Ofertas').forEach(function (r) { if (String(r.pedido_id) === String(x.pedido_id) && String(r.repartidor_id) === u.id) ya = r; });
      var o = { id: ya ? ya.id : wkId_('OF'), pedido_id: x.pedido_id, repartidor_id: u.id, repartidor_nombre: u.nombre, vehiculo: wkTxt_(p.vehiculo, 20),
        valor: valor, tipo: valor === base ? 'acepta' : 'contraoferta', estado: 'abierta', creado: ya ? ya.creado : wkAhora_(), actualizado: wkAhora_() };
      if (ya) wkActualizar_('WK_Ofertas', ya._fila, o); else wkAgregar_('WK_Ofertas', o);
      return { id: o.id, valor: o.valor, tipo: o.tipo };
    });
  },

  'wk.domi.retirar': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      wkFilas_('WK_Ofertas').forEach(function (r) { if (String(r.pedido_id) === String(p.pedido_id) && String(r.repartidor_id) === u.id && r.estado === 'abierta') { r.estado = 'retirada'; r.actualizado = wkAhora_(); wkActualizar_('WK_Ofertas', r._fila, r); } });
      return { ok: true };
    });
  },

  /** El cliente elige una oferta. */
  'wk.domi.elegir': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      var of = null; wkFilas_('WK_Ofertas').forEach(function (r) { if (String(r.id) === String(p.oferta_id)) of = r; });
      if (!of || of.estado !== 'abierta') wkFallar_('Esa oferta ya no está disponible.', 'VAL');
      var x = wk6DomiPed_(of.pedido_id);
      if (!x || String(x.cliente_id) !== u.id) wkFallar_('Sin permiso.', 'PERM');
      if (x.estado !== 'buscando') wkFallar_('Ya elegiste domiciliario para este pedido.', 'VAL');
      wkFilas_('WK_Ofertas').forEach(function (r) {
        if (String(r.pedido_id) !== String(x.pedido_id) || r.estado !== 'abierta') return;
        r.estado = String(r.id) === String(of.id) ? 'elegida' : 'descartada'; r.actualizado = wkAhora_(); wkActualizar_('WK_Ofertas', r._fila, r);
      });
      x.estado = 'asignado'; x.repartidor_id = of.repartidor_id; x.repartidor_nombre = of.repartidor_nombre; x.valor_final = of.valor;
      wkActualizar_('WK_DomiPedidos', x._fila, x);
      return { pedido_id: x.pedido_id, repartidor_nombre: x.repartidor_nombre, valor_final: Number(x.valor_final) };
    });
  },

  /** El domiciliario elegido confirma que ya tomó el pedido en la app (acción "tomar" del servidor). */
  'wk.domi.tomado': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      var x = wk6DomiPed_(p.pedido_id);
      if (!x || String(x.repartidor_id) !== u.id) wkFallar_('Ese pedido no te fue asignado.', 'PERM');
      x.tomado = wkAhora_(); wkActualizar_('WK_DomiPedidos', x._fila, x);
      return { ok: true };
    });
  },

  /** El cliente cancela la búsqueda (por ejemplo, para recoger en tienda). */
  'wk.domi.cancelar': function (p, t) {
    var u = wkExigirSesion_(t);
    return wkConCandado_(function () {
      var x = wk6DomiPed_(p.pedido_id);
      if (!x || (String(x.cliente_id) !== u.id && !wkEsAdmin_(u))) wkFallar_('Sin permiso.', 'PERM');
      if (x.estado === 'buscando') { x.estado = 'cancelado'; wkActualizar_('WK_DomiPedidos', x._fila, x); }
      return { estado: x.estado };
    });
  },

  /** Para el negocio: a quién eligió el cliente (se muestra al asignar domiciliario). */
  'wk.domi.elegido': function (p, t) {
    var u = wkExigirSesion_(t);
    var x = wk6DomiPed_(p.pedido_id); if (!x) return null;
    if (!wkEsAdmin_(u) && !(u.rol === 'vendedor' && String(u.tienda_id) === String(x.tienda_id))) wkFallar_('Sin permiso.', 'PERM');
    return { estado: x.estado, repartidor_id: x.repartidor_id, repartidor_nombre: x.repartidor_nombre, valor_final: Number(x.valor_final) || 0, valor_cliente: Number(x.valor_cliente) || 0 };
  }
};

/* ---------------------------------------------------------------------------
 * Corrección para V2 a V5: WuakaV5.gs redefinió wkFecha_ solo para textos y, como
 * en Apps Script gana la última definición, las celdas que Sheets convierte en fecha
 * (por ejemplo, el vencimiento "2027-01-15" del inventario) se leían vacías.
 * Esta versión acepta las dos cosas y, por ir en el último archivo, es la que queda.
 * ------------------------------------------------------------------------- */
function wkFecha_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, WK_ZONA, "yyyy-MM-dd'T'HH:mm:ss");
  var s = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

/* ---------------------------------------------------------------------------
 * Instalación y prueba (ejecútalas una vez desde el editor)
 * ------------------------------------------------------------------------- */
function wkInstalarV6() {
  Object.keys(WK_HOJAS_V6).forEach(function (n) { wkHoja_(n); });
  var f = wk6Carpeta_();
  console.log('Módulo V6 listo. Hojas creadas y carpeta de Drive: ' + f.getUrl());
  var g = wk6Gh_();
  console.log(g.token ? 'Token de GitHub encontrado. Prueba la conexión con wkProbarGitHub().' : 'Aún no hay token de GitHub (WK_GH_TOKEN). Los videos se guardan, pero no se publican hasta que lo agregues.');
}
function wkProbarGitHub() {
  var g = wk6Gh_(); if (!g.token) { console.log('Falta WK_GH_TOKEN.'); return; }
  var r = wk6GhApi_('get', '');
  console.log(r.code === 200 ? 'OK: ' + g.repo + ' · escribir: ' + (r.data && r.data.permissions ? r.data.permissions.push : '¿?') : wk6GhError_(r));
}

/* ---------------------------------------------------------------------------
 * Conexión con el módulo V2 (sin tocar WuakaV2.gs). Va al final: aquí ya existen las acciones de arriba.
 * ------------------------------------------------------------------------- */
(function () {
  if (typeof WK_ACCIONES === 'undefined' || typeof WK_HOJAS === 'undefined') return; // WuakiV6 debe ir debajo de WuakaV2
  Object.keys(WK_HOJAS_V6).forEach(function (k) { WK_HOJAS[k] = WK_HOJAS_V6[k]; });
  Object.keys(WK_CFG_V6).forEach(function (k) { if (!(k in WK_CFG_DEFECTO)) WK_CFG_DEFECTO[k] = WK_CFG_V6[k]; });
  WK_PUBLICAS_V6.forEach(function (k) { if (WK_CLAVES_PUBLICAS.indexOf(k) < 0) WK_CLAVES_PUBLICAS.push(k); });
  Object.keys(WK_ACCIONES_V6).forEach(function (k) { WK_ACCIONES[k] = WK_ACCIONES_V6[k]; });
})();


/* ===== WuakiReinicio.gs ===== */
/**
 * ============================================================================
 *  WUAKI · REINICIO A CERO (versión 6.3)
 *
 *  Borra los datos de prueba y deja la app como nueva, con un solo usuario:
 *  el superadministrador. Se queda la configuración (pestañas Configuracion y
 *  WK_Config), los municipios, localidades y zonas, las categorías, los tipos
 *  de negocio y las pautas del carrusel de Explorar.
 *
 *  CÓMO SE USA (una sola vez):
 *   1. Escribe el correo del superadministrador en WK_REINICIO_CORREO (abajo).
 *   2. Arriba, en la lista de funciones, elige wkReinicioRevisar y pulsa
 *      Ejecutar. NO BORRA NADA: muestra en el registro qué va a hacer con
 *      cada pestaña, cuántas filas quita y cuántos archivos manda a la papelera.
 *   3. Si todo está bien, elige wkReinicioCero y pulsa Ejecutar. Primero guarda
 *      una COPIA COMPLETA de la hoja en tu Drive; después borra.
 *   4. Cuando termine, borra este archivo del proyecto (ya no se necesita).
 *
 *  - Las pestañas que no están en las listas de abajo NO se tocan.
 *  - Los archivos de Drive (videos, fotos y logos de los datos borrados) van a
 *    la PAPELERA: se pueden recuperar durante 30 días.
 *  - Las copias de los videos en GitHub se borran en un solo cambio.
 *  - La app no puede ejecutar estas funciones: solo se corren desde el editor.
 *  Va en el mismo proyecto, debajo de WuakaV2 … WuakiV6. Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_REINICIO_CORREO = '';   // ← escribe aquí el correo del superadministrador, entre las comillas

var WK_REINICIO = {
  // Se quedan como están (configuración del sistema)
  DEJAR: ['Configuracion', 'WK_Config', 'Municipios', 'Localidades', 'Zonas', 'Categorias', 'WK_Tipos', 'WK_PautaExtra'],
  // Se vacían (queda solo la fila de títulos)
  VACIAR: [
    'Tiendas', 'WK_TiendaPerfil', 'WK_TiendaLegal', 'WK_TableroCfg', 'WK_Recursos', 'WK_Cover',          // negocios
    'Productos', 'WK_Inventario', 'WK_InvMov',                                                          // productos
    'Pedidos', 'WK_Ventas', 'WK_Caja', 'WK_CajaMov', 'WK_Cuentas', 'WK_FiadoClientes', 'WK_FiadoMov',   // ventas y dinero
    'WK_Apartados', 'WK_Cotizaciones', 'WK_Solicitudes', 'Cupones', 'Cuotas',
    'WK_DomiNegocios', 'WK_DomiPedidos', 'WK_Ofertas',                                                  // domicilios
    'WK_Videos', 'WK_VideoReportes',                                                                    // videos
    'WK_Chat', 'WK_ChatLeido', 'Notificaciones', 'Estados',                                             // mensajes y avisos
    'WK_PQR', 'Tickets', 'Asistencia'                                                                   // soporte
  ],
  USUARIOS: 'Usuarios',                    // se queda solo la fila del superadministrador
  CONSENTIMIENTOS: 'WK_Consentimientos',   // se queda solo el consentimiento del superadministrador
  AUDITORIA: 'Auditoria',                  // se vacía y queda una línea con el reinicio
  PAUTAS: 'WK_PautaExtra'                  // se queda, pero sin el enlace a negocios que ya no existen
};

/* ---------------------------------------------------------------------------
 * Ayudantes (terminan en _ para que no salgan en la lista de "Ejecutar")
 * ------------------------------------------------------------------------- */
function wkRzTabla_(h) {
  var nr = h.getLastRow(), nc = h.getLastColumn();
  if (nr < 1 || nc < 1) return { cab: [], filas: [] };
  var v = h.getRange(1, 1, nr, nc).getValues();
  return { cab: v[0].map(function (x) { return String(x).trim(); }), filas: v.slice(1) };
}
function wkRzN_(n) { return n + (n === 1 ? ' fila' : ' filas'); }
function wkRzCol_(cab, re) { for (var i = 0; i < cab.length; i++) if (re.test(cab[i])) return i; return -1; }
function wkRzCorreo_() {
  var c = String(WK_REINICIO_CORREO || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) throw new Error('Escribe el correo del superadministrador en WK_REINICIO_CORREO (arriba del archivo) y vuelve a ejecutar.');
  return c;
}
var WK_RZ_DRIVE = /(?:\/d\/|[?&]id=|\/file\/d\/|\/folders\/)([-\w]{25,})/g;
function wkRzIdsDrive_(valores, salida) {
  valores.forEach(function (fila) {
    fila.forEach(function (x) {
      var s = String(x == null ? '' : x); var m; WK_RZ_DRIVE.lastIndex = 0;
      while ((m = WK_RZ_DRIVE.exec(s))) salida[m[1]] = true;
    });
  });
  return salida;
}

/**
 * Arma el plan: qué pasa con cada pestaña. No cambia nada.
 */
function wkRzPlan_() {
  var correo = wkRzCorreo_();
  var libro = wkLibro_();
  var hojas = libro.getSheets();
  var plan = { correo: correo, libro: libro, pestanas: [], sinTocar: [], drive: {}, conservar: {}, tiendas: {}, superadmin: null, errores: [] };

  // 1. Usuarios: el superadministrador tiene que existir
  var hu = libro.getSheetByName(WK_REINICIO.USUARIOS);
  if (!hu) throw new Error('No encontré la pestaña ' + WK_REINICIO.USUARIOS + '.');
  var tu = wkRzTabla_(hu);
  var cEmail = wkRzCol_(tu.cab, /^(e-?mail|correo|correo_electronico)$/i);
  var cId = wkRzCol_(tu.cab, /^id$/i);
  var cRol = wkRzCol_(tu.cab, /^rol$/i);
  var filaSa = -1;
  tu.filas.forEach(function (f, i) {
    if (filaSa >= 0) return;
    var hay = cEmail >= 0 ? String(f[cEmail]).trim().toLowerCase() === correo : f.some(function (x) { return String(x).trim().toLowerCase() === correo; });
    if (hay) filaSa = i;
  });
  if (filaSa < 0) throw new Error('No encontré a ' + correo + ' en la pestaña Usuarios. Revisa que el correo esté bien escrito. No se borró nada.');
  plan.superadmin = { fila: tu.filas[filaSa], id: cId >= 0 ? String(tu.filas[filaSa][cId]) : '', rol: cRol >= 0 ? String(tu.filas[filaSa][cRol]) : '' };
  if (plan.superadmin.rol && !/admin/i.test(plan.superadmin.rol)) throw new Error(correo + ' aparece con el rol "' + plan.superadmin.rol + '", no como administrador. No se borró nada.');
  var otros = tu.filas.length - 1;
  plan.pestanas.push({ nombre: WK_REINICIO.USUARIOS, filas: tu.filas.length, quita: otros, accion: 'Quedan solo los títulos y el superadministrador (' + correo + '). Se borran ' + otros + ' usuarios.' });
  wkRzIdsDrive_(tu.filas.filter(function (f, i) { return i !== filaSa; }), plan.drive);
  wkRzIdsDrive_([plan.superadmin.fila], plan.conservar);

  // 2. Negocios que se borran (para limpiar enlaces de las pautas y filas de negocio en las pestañas que se quedan)
  var ht = libro.getSheetByName('Tiendas');
  if (ht) { var tt = wkRzTabla_(ht); var ci = wkRzCol_(tt.cab, /^id$/i); if (ci >= 0) tt.filas.forEach(function (f) { if (String(f[ci]).trim()) plan.tiendas[String(f[ci]).trim()] = true; }); }

  // 3. Cada pestaña del libro
  hojas.forEach(function (h) {
    var n = h.getName();
    if (n === WK_REINICIO.USUARIOS) return;
    var t = wkRzTabla_(h);
    if (WK_REINICIO.VACIAR.indexOf(n) >= 0) {
      plan.pestanas.push({ nombre: n, filas: t.filas.length, quita: t.filas.length, accion: t.filas.length ? 'Se vacía (' + wkRzN_(t.filas.length) + ').' : 'Ya está vacía.' });
      wkRzIdsDrive_(t.filas, plan.drive);
      if (n === 'WK_Videos') {
        ['drive_original', 'drive_copia', 'drive_portada', 'drive_tarjeta'].forEach(function (k) {
          var c = wkRzCol_(t.cab, new RegExp('^' + k + '$')); if (c >= 0) t.filas.forEach(function (f) { var id = String(f[c]).trim(); if (/^[-\w]{20,}$/.test(id)) plan.drive[id] = true; });
        });
      }
    } else if (n === WK_REINICIO.CONSENTIMIENTOS) {
      var cu = wkRzCol_(t.cab, /^usuario_id$/i), ce = wkRzCol_(t.cab, /^(e-?mail|correo)$/i);
      var quedan = t.filas.filter(function (f) { return (ce >= 0 && String(f[ce]).trim().toLowerCase() === correo) || (cu >= 0 && plan.superadmin.id && String(f[cu]) === plan.superadmin.id); });
      plan.pestanas.push({ nombre: n, filas: t.filas.length, quita: t.filas.length - quedan.length, accion: 'Queda solo el consentimiento del superadministrador. Se borran ' + (t.filas.length - quedan.length) + '.', quedan: quedan });
    } else if (n === WK_REINICIO.AUDITORIA) {
      plan.pestanas.push({ nombre: n, filas: t.filas.length, quita: t.filas.length, accion: 'Se vacía (' + wkRzN_(t.filas.length) + ') y queda una línea que registra este reinicio.' });
    } else if (WK_REINICIO.DEJAR.indexOf(n) >= 0) {
      wkRzIdsDrive_(t.filas, plan.conservar);
      var ct = wkRzCol_(t.cab, /^tienda_id$/i); var conTienda = ct >= 0 ? t.filas.filter(function (f) { return String(f[ct]).trim(); }).length : 0;
      var enlaces = 0;
      if (n !== WK_REINICIO.PAUTAS && ct < 0) t.filas.forEach(function (f) { f.forEach(function (x) { if (wkRzEnlaceTienda_(x, plan.tiendas)) enlaces++; }); });
      var acc = 'Se queda.';
      if (n === WK_REINICIO.PAUTAS && conTienda) acc = 'Se queda; a ' + conTienda + ' pauta(s) se les quita el enlace al negocio.';
      else if (conTienda) acc = 'Se queda, pero se quitan ' + wkRzN_(conTienda) + ' que eran de un negocio.';
      else if (enlaces) acc = 'Se queda; se borran ' + enlaces + ' enlace(s) a negocios que ya no van a existir.';
      plan.pestanas.push({ nombre: n, filas: t.filas.length, quita: n === WK_REINICIO.PAUTAS ? 0 : conTienda, accion: acc, deja: true, colTienda: ct, enlaces: enlaces, cambia: conTienda > 0 || enlaces > 0 });
    } else {
      plan.sinTocar.push(n + ' (' + wkRzN_(t.filas.length) + ')');
    }
  });
  // 4. Archivos de Drive: los de los datos borrados, menos los que siguen en uso, la hoja y la carpeta de videos
  var carpeta = '';
  try { var idc = PropertiesService.getScriptProperties().getProperty('WK_DRIVE_VIDEOS'); if (idc) carpeta = idc; } catch (e) { /* sin carpeta */ }
  Object.keys(plan.conservar).concat([libro.getId(), carpeta]).forEach(function (id) { delete plan.drive[id]; });
  plan.carpetaVideos = carpeta;
  return plan;
}
function wkRzEnlaceTienda_(x, tiendas) {
  var s = String(x == null ? '' : x).trim(); if (!s) return false;
  if (tiendas[s]) return true;
  var m = /#\/t\/([\w-]+)/.exec(s); return !!(m && tiendas[m[1]]);
}

/** Paso 2: revisa sin borrar nada. */
function wkReinicioRevisar() {
  var plan = wkRzPlan_();
  var l = ['REVISIÓN DEL REINICIO A CERO (no se borró nada)', 'Superadministrador: ' + plan.correo + (plan.superadmin.rol ? ' · rol ' + plan.superadmin.rol : ''), ''];
  plan.pestanas.forEach(function (p) { l.push('• ' + p.nombre + ': ' + p.accion); });
  l.push('');
  l.push(plan.sinTocar.length ? 'Pestañas que NO se tocan (no están en ninguna lista): ' + plan.sinTocar.join(', ') : 'Todas las pestañas están en alguna lista.');
  l.push('Archivos de Drive que irán a la papelera (recuperables 30 días): ' + Object.keys(plan.drive).length + (plan.carpetaVideos ? ' + los que estén en la carpeta "Wuaki · Videos de productos"' : '') + '.');
  var g = wk6Gh_(); l.push(g.token ? 'GitHub: se borran los videos de ' + g.repo + '/' + g.carpeta + ' (queda LEEME.txt).' : 'GitHub: no hay token (WK_GH_TOKEN); los videos publicados quedarían en el repositorio.');
  l.push(''); l.push('Si todo está bien, ejecuta wkReinicioCero.');
  console.log(l.join('\n'));
  return { pestanas: plan.pestanas.map(function (p) { return { nombre: p.nombre, filas: p.filas, quita: p.quita, accion: p.accion }; }), sinTocar: plan.sinTocar, drive: Object.keys(plan.drive).length };
}

/** Paso 3: respaldo y reinicio. */
function wkReinicioCero() {
  var plan = wkRzPlan_();   // si falta el correo o el superadministrador, se detiene aquí sin tocar nada
  var libro = plan.libro;
  var log = ['REINICIO A CERO · ' + wkAhora_() + ' · superadministrador ' + plan.correo];
  var lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) throw new Error('El servidor está ocupado. Intenta en un minuto.');
  try {
    // 1. Copia completa de la hoja
    var copia = DriveApp.getFileById(libro.getId()).makeCopy('Wuaki · RESPALDO antes del reinicio · ' + wkAhora_().replace('T', ' '));
    log.push('1. Respaldo guardado en tu Drive: ' + copia.getUrl());

    // 2. Pestañas
    plan.pestanas.forEach(function (p) {
      var h = libro.getSheetByName(p.nombre); if (!h) return;
      var nr = h.getLastRow(), nc = h.getLastColumn();
      if (p.nombre === WK_REINICIO.USUARIOS) {
        if (nr > 1) h.getRange(2, 1, nr - 1, nc).clearContent();
        h.getRange(2, 1, 1, plan.superadmin.fila.length).setValues([plan.superadmin.fila]);
      } else if (p.nombre === WK_REINICIO.CONSENTIMIENTOS) {
        if (nr > 1) h.getRange(2, 1, nr - 1, nc).clearContent();
        if (p.quedan.length) h.getRange(2, 1, p.quedan.length, p.quedan[0].length).setValues(p.quedan);
      } else if (p.deja) {
        if (!p.cambia) return;
        var t = wkRzTabla_(h);
        if (p.nombre === WK_REINICIO.PAUTAS) t.filas.forEach(function (f) { f[p.colTienda] = ''; });
        else if (p.colTienda >= 0) t.filas = t.filas.filter(function (f) { return !String(f[p.colTienda]).trim(); });
        else t.filas.forEach(function (f) { f.forEach(function (x, j) { if (wkRzEnlaceTienda_(x, plan.tiendas)) f[j] = ''; }); });
        if (nr > 1) h.getRange(2, 1, nr - 1, nc).clearContent();
        if (t.filas.length) h.getRange(2, 1, t.filas.length, nc).setValues(t.filas);
      } else if (nr > 1) {
        h.getRange(2, 1, nr - 1, nc).clearContent();
      }
    });
    log.push('2. Pestañas: ' + plan.pestanas.map(function (p) { return p.nombre + (p.quita ? ' (−' + p.quita + ')' : ''); }).join(', ') + '.');

    // 3. Auditoría: una línea con el reinicio
    var ha = libro.getSheetByName(WK_REINICIO.AUDITORIA);
    if (ha) {
      var cab = wkRzTabla_(ha).cab; var fila = cab.map(function () { return ''; }); var puesto = false;
      cab.forEach(function (c, j) {
        if (/fecha|hora|creado/i.test(c)) { fila[j] = wkAhora_(); puesto = true; }
        else if (/usuario|email|correo|quien|actor/i.test(c)) fila[j] = plan.correo;
        else if (/accion|acción|evento|tipo/i.test(c)) fila[j] = 'REINICIO_A_CERO';
        else if (/detalle|descrip|nota|mensaje/i.test(c)) fila[j] = 'Se borraron los datos de prueba. Respaldo: ' + copia.getUrl();
      });
      if (!puesto) fila = [wkAhora_(), plan.correo, 'REINICIO_A_CERO', 'Se borraron los datos de prueba. Respaldo: ' + copia.getUrl()];
      ha.appendRow(fila);
    }

    // 4. Drive: a la papelera
    var ok = 0, no = 0;
    Object.keys(plan.drive).forEach(function (id) { try { DriveApp.getFileById(id).setTrashed(true); ok++; } catch (e) { no++; } });
    if (plan.carpetaVideos) {
      try { var it = DriveApp.getFolderById(plan.carpetaVideos).getFiles(); while (it.hasNext()) { var fa = it.next(); if (plan.conservar[fa.getId()]) continue; try { fa.setTrashed(true); ok++; } catch (e) { no++; } } } catch (e) { /* no está la carpeta */ }
    }
    log.push('3. Drive: ' + ok + ' archivo(s) a la papelera' + (no ? '; ' + no + ' no se pudieron (no son tuyos o ya no existen)' : '') + '.');

    // 5. GitHub: los videos publicados
    var g = wk6Gh_();
    if (g.token) {
      try {
        var r = wk6GhApi_('get', '/contents/' + encodeURI(g.carpeta) + '?ref=' + encodeURIComponent(g.rama));
        var rutas = r.code === 200 && r.data && r.data.length ? r.data.filter(function (f) { return f.type === 'file' && !/LEEME\.txt$/i.test(f.path); }).map(function (f) { return f.path; }) : [];
        if (rutas.length) wk6GhCommit_([], rutas, 'Wuaki: reinicio a cero (borra ' + rutas.length + ' archivos de videos de prueba)');
        log.push('4. GitHub: ' + rutas.length + ' archivo(s) borrados de ' + g.carpeta + '.');
      } catch (e) { log.push('4. GitHub: no se pudo (' + e.message + '). Bórralos a mano en ' + g.repo + '/' + g.carpeta + '.'); }
    } else log.push('4. GitHub: sin token; si había videos publicados, bórralos a mano.');

    // 6. Los celulares olvidan su carrito y favoritos viejos; la vitrina se vuelve a armar
    var hc = wkHoja_('WK_Config'); var tc = wkFilas_('WK_Config'); var epoca = String(Date.now());
    var ya = tc.filter(function (x) { return x.clave === 'DATOS_EPOCA'; })[0];
    if (ya) wkActualizar_('WK_Config', ya._fila, { clave: 'DATOS_EPOCA', valor: epoca, actualizado: wkAhora_(), usuario: plan.correo });
    else wkAgregar_('WK_Config', { clave: 'DATOS_EPOCA', valor: epoca, actualizado: wkAhora_(), usuario: plan.correo });
    try { if (typeof wkOlvidarVitrina_ === 'function') wkOlvidarVitrina_(''); } catch (e) { /* sin caché */ }
    log.push('5. Los celulares borran su carrito y favoritos viejos la próxima vez que abran la app. En 10 minutos se vencen las sesiones guardadas.');
    if (plan.sinTocar.length) log.push('No se tocaron: ' + plan.sinTocar.join(', ') + '.');
    log.push('Listo. Ya puedes borrar este archivo (WuakiReinicio) del proyecto.');
    console.log(log.join('\n'));
    return { ok: true, respaldo: copia.getUrl(), log: log };
  } finally { lock.releaseLock(); }
}


/* ===== WuakiV68.gs ===== */
/**
 * ============================================================================
 *  WUAKI · MÓDULO 6.8 (servidor, Google Apps Script)
 *
 *  Mejoras que salen de la comparación con Puvesoft. Wuaki NO emite factura
 *  electrónica: deja los datos listos para conectar un proveedor por API.
 *
 *  1. Datos fiscales
 *     - Perfil fiscal del negocio: si está obligado a facturar, régimen,
 *       si entrega factura electrónica por su cuenta y su NIT.
 *     - Tarifa de cada producto: excluido, exento, IVA 5 %, IVA 19 % o
 *       impuesto al consumo 8 %.
 *     - El comprador puede pedir factura al hacer el pedido: tipo y número
 *       de documento, DV, nombre y correo. El negocio la ve en "Impuestos y
 *       factura" y la marca como entregada.
 *  2. Planes y precios públicos (WK_Config) y demo sin registro (en la app).
 *  3. Referidos: código por usuario, negocio referido y su estado.
 *  4. Venta sin señal: la caja guarda la venta en el teléfono con un número
 *     propio (cid) y la envía al volver internet. El servidor nunca registra
 *     dos veces la misma venta.
 *
 *  Va como un archivo más del proyecto, DEBAJO de todos los demás
 *  (WuakaV2 … WuakiV6 y WuakiReinicio). No necesita otra línea en tu servidor.
 *  Después de pegarlo: ejecuta una vez wkInstalarV68() y publica una
 *  versión nueva de la implementación.
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */

var WK_HOJAS_V68 = {
  WK_TiendaFiscal: ['tienda_id', 'obligado', 'regimen', 'entrega_factura', 'nit', 'actualizado', 'usuario'],
  WK_ProdFiscal: ['producto_id', 'tienda_id', 'tarifa', 'actualizado', 'usuario'],
  WK_PedidoFiscal: ['id', 'pedido_id', 'codigo', 'tienda_id', 'tienda_nombre', 'cliente_id', 'tipo_doc', 'numero', 'dv', 'nombre', 'correo', 'estado', 'creado', 'entregada', 'usuario'],
  WK_RefCodigos: ['usuario_id', 'codigo', 'nombre', 'creado'],
  WK_Referidos: ['id', 'codigo', 'dueno_id', 'dueno_nombre', 'referido_id', 'referido_nombre', 'tienda_id', 'tienda_nombre', 'estado', 'creado', 'actualizado', 'usuario'],
  WK_VentasCid: ['cid', 'tienda_id', 'venta_id', 'numero', 'fecha_local', 'sincronizado', 'usuario']
};
var WK_CFG_V68 = {
  PLAN_VITRINA_PRECIO: '$22.900',   // cabecera municipal, mensual. Texto libre. Vacío = "Pregunta por el precio"
  PLAN_NEGOCIO_PRECIO: '$39.900',
  PLAN_FACTURA_PRECIO: 'desde $64.900',
  PLANES_PRUEBA_DIAS: '10',         // días de prueba gratis
  PLANES_NOTA: 'Sin cobro automático al terminar la prueba.',
  CONTACTO_WHATSAPP: '',            // número para "Escríbenos" (solo dígitos, con o sin 57)
  DEMO_ACTIVA: 'SI',                // SI = botón "Probar sin registrarme"
  REFERIDOS_ACTIVO: 'SI',
  REFERIDOS_PREMIO: 'Un mes gratis cuando el negocio que invitaste pague su primera mensualidad.',
  FACTURA_PEDIDO: 'SI'              // SI = el comprador puede pedir factura en el pedido
};
var WK_PUBLICAS_V68 = Object.keys(WK_CFG_V68);

var WK68_TARIFAS = { '': 'Sin definir', EXCL: 'Excluido', EXEN: 'Exento (0 %)', IVA5: 'IVA 5 %', IVA19: 'IVA 19 %', INC8: 'Impuesto al consumo 8 %' };
var WK68_DOCS = ['CC', 'NIT', 'CE', 'PP', 'TI'];
var WK68_REF_ESTADOS = ['registrado', 'activo', 'pago', 'premiado', 'anulado'];

/* ---------------------------------------------------------------------------
 * Ayudantes
 * ------------------------------------------------------------------------- */
function wk68Accion_(nombre) {
  var fn = WK_ACCIONES[nombre] || wkExtra_('acciones')[nombre];
  if (!fn) wkFallar_('Falta el módulo que tiene la acción ' + nombre + '.', 'CFG');
  return fn;
}
function wk68EsJefeDe_(u, tid) { return wkEsAdmin_(u) || (wkEsJefe_(u) && String(u.tienda_id) === String(tid)); }
function wk68Perfil_(tid) {
  var r = wkFilas_('WK_TiendaFiscal').filter(function (x) { return String(x.tienda_id) === String(tid); })[0];
  return r || null;
}
function wk68PerfilPub_(r) {
  return r ? { obligado: String(r.obligado || ''), regimen: String(r.regimen || ''), entrega_factura: wkSi_(r.entrega_factura), nit: String(r.nit || ''), actualizado: String(r.actualizado || '') }
    : { obligado: '', regimen: '', entrega_factura: false, nit: '', actualizado: '' };
}
function wk68Correo_(v) { var s = String(v || '').trim().toLowerCase().slice(0, 120); return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(s) ? s : ''; }
function wk68Digitos_(v, max) { return String(v == null ? '' : v).replace(/\D/g, '').slice(0, max || 15); }
function wk68PedFiscalPub_(r) {
  return { id: r.id, pedido_id: String(r.pedido_id), codigo: String(r.codigo || ''), tipo_doc: String(r.tipo_doc), numero: String(r.numero), dv: String(r.dv || ''), nombre: String(r.nombre),
    correo: String(r.correo), estado: String(r.estado || 'pendiente'), creado: String(r.creado || ''), entregada: String(r.entregada || '') };
}
/** Lista de productos del negocio con el permiso del usuario (servidor de siempre). */
function wk68Productos_(tid, token) {
  var r = wkBase_('list', { e: 'Productos', g: 1, f: { tienda_id: tid }, q: '', s: 'nombre', d: 1, n: 500, p: 1 }, token);
  if (!r || !r.ok || !r.data) return [];
  var d = r.data; var c = d.c || []; var filas = d.r || [];
  return filas.map(function (f) { var o = {}; c.forEach(function (k, i) { o[k] = f[i]; }); return o; });
}
function wk68CodigoNuevo_() {
  var usados = {}; wkFilas_('WK_RefCodigos').forEach(function (r) { usados[String(r.codigo)] = true; });
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (var i = 0; i < 50; i++) {
    var s = 'WK-'; var hex = Utilities.getUuid().replace(/-/g, '');
    for (var j = 0; j < 6; j++) s += abc.charAt(parseInt(hex.substr(j * 2, 2), 16) % abc.length);
    if (!usados[s]) return s;
  }
  wkFallar_('No se pudo crear el código. Intenta de nuevo.', 'SRV');
}
function wk68Codigo_(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12); }
function wk68RefPub_(r) { return { id: r.id, tienda_nombre: String(r.tienda_nombre || ''), referido_nombre: String(r.referido_nombre || ''), estado: String(r.estado || 'registrado'), creado: String(r.creado || '') }; }
function wk68PrimerNombre_(n) { return String(n || '').trim().split(/\s+/)[0].slice(0, 30); }

/* ---------------------------------------------------------------------------
 * Acciones
 * ------------------------------------------------------------------------- */
var WK_ACCIONES_V68 = {

  /* ===== 1. Datos fiscales del negocio ===== */
  /** Perfil fiscal, tarifa de cada producto y pedidos en los que el cliente pidió factura. */
  'wk.fiscal.datos': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var tarifas = {};
    wkFilas_('WK_ProdFiscal').forEach(function (r) { if (String(r.tienda_id) === tid) tarifas[String(r.producto_id)] = String(r.tarifa || ''); });
    var pedidos = wkFilas_('WK_PedidoFiscal').filter(function (r) { return String(r.tienda_id) === tid; }).reverse().slice(0, 200).map(wk68PedFiscalPub_);
    return { perfil: wk68PerfilPub_(wk68Perfil_(tid)), tarifas: tarifas, pedidos: pedidos, nombres: WK68_TARIFAS, puede: wk68EsJefeDe_(u, tid) };
  },

  'wk.fiscal.perfil.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wk68EsJefeDe_(u, tid)) wkFallar_('Solo el dueño o el administrador del negocio cambia estos datos.', 'PERM');
    var obligado = ['si', 'no', 'nose'].indexOf(String(p.obligado)) >= 0 ? String(p.obligado) : '';
    var regimen = ['no_responsable', 'responsable', 'simple', 'nose'].indexOf(String(p.regimen)) >= 0 ? String(p.regimen) : '';
    var nit = wk68Digitos_(p.nit, 12);
    if (nit && nit.length < 6) wkFallar_('Revisa el NIT o la cédula: parece incompleto.', 'VAL');
    return wkConCandado_(function () {
      var r = wk68Perfil_(tid);
      var obj = { tienda_id: tid, obligado: obligado, regimen: regimen, entrega_factura: p.entrega_factura === true ? 'SI' : 'NO', nit: nit, actualizado: wkAhora_(), usuario: u.nombre || u.id };
      if (r) wkActualizar_('WK_TiendaFiscal', r._fila, obj); else wkAgregar_('WK_TiendaFiscal', obj);
      return { perfil: wk68PerfilPub_(obj) };
    });
  },

  /** Tarifa de uno o varios productos del negocio: { items: [{ producto_id, tarifa }] } */
  'wk.fiscal.tarifas.set': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p);
    if (!wk68EsJefeDe_(u, tid)) wkFallar_('Solo el dueño o el administrador del negocio cambia las tarifas.', 'PERM');
    var items = (Array.isArray(p.items) ? p.items : []).slice(0, 500);
    if (!items.length) wkFallar_('No hay cambios para guardar.', 'VAL');
    items.forEach(function (x) { if (!(String(x.tarifa || '') in WK68_TARIFAS)) wkFallar_('Tarifa no válida: ' + String(x.tarifa).slice(0, 10), 'VAL'); });
    var mios = {}; wk68Productos_(tid, t).forEach(function (x) { if (String(x.tienda_id || tid) === tid) mios[String(x.id)] = true; });
    items.forEach(function (x) { if (!mios[String(x.producto_id)]) wkFallar_('Hay un producto que no es de tu negocio.', 'PERM'); });
    return wkConCandado_(function () {
      var filas = wkFilas_('WK_ProdFiscal'); var hechas = 0;
      items.forEach(function (x) {
        var pid = String(x.producto_id); var tar = String(x.tarifa || '');
        var f = filas.filter(function (r) { return String(r.producto_id) === pid && String(r.tienda_id) === tid; })[0];
        var obj = { producto_id: pid, tienda_id: tid, tarifa: tar, actualizado: wkAhora_(), usuario: u.nombre || u.id };
        if (f) wkActualizar_('WK_ProdFiscal', f._fila, obj); else { wkAgregar_('WK_ProdFiscal', obj); filas = wkFilas_('WK_ProdFiscal'); }
        hechas++;
      });
      return { guardadas: hechas };
    });
  },

  /** Tarifas públicas de unos productos (para mostrar "IVA incluido" en la ficha). */
  'wk.fiscal.pub': function (p) {
    var ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 200).map(String); var out = {};
    if (!ids.length) return { tarifas: out };
    wkFilas_('WK_ProdFiscal').forEach(function (r) { if (ids.indexOf(String(r.producto_id)) >= 0 && r.tarifa) out[String(r.producto_id)] = String(r.tarifa); });
    return { tarifas: out };
  },

  /* ===== 1b. El comprador pide factura en su pedido ===== */
  'wk.pedido.fiscal': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkSi_(wkCfg_().FACTURA_PEDIDO)) wkFallar_('Pedir factura no está activo.', 'OFF');
    var tipo = WK68_DOCS.indexOf(String(p.tipo_doc)) >= 0 ? String(p.tipo_doc) : '';
    var numero = String(p.tipo_doc) === 'PP' ? String(p.numero || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15) : wk68Digitos_(p.numero, 15);
    var dv = tipo === 'NIT' ? wk68Digitos_(p.dv, 1) : '';
    var nombre = wkTxt_(p.nombre, 120); var correo = wk68Correo_(p.correo);
    if (!tipo) wkFallar_('Elige el tipo de documento.', 'VAL');
    if (numero.length < 5) wkFallar_('Escribe el número de documento completo.', 'VAL');
    if (tipo === 'NIT' && dv === '') wkFallar_('Escribe el dígito de verificación (DV) del NIT.', 'VAL');
    if (nombre.length < 3) wkFallar_('Escribe el nombre o la razón social como aparece en el RUT.', 'VAL');
    if (!correo) wkFallar_('Escribe un correo válido: allí llega la factura.', 'VAL');
    var ped = wk6Pedido_(p.pedido_id, t);
    if (String(ped.cliente_id || '') !== u.id) wkFallar_('Ese pedido no es tuyo.', 'PERM');
    return wkConCandado_(function () {
      var r = wkFilas_('WK_PedidoFiscal').filter(function (x) { return String(x.pedido_id) === String(ped.id); })[0];
      var obj = { id: r ? r.id : wkId_('PF'), pedido_id: String(ped.id), codigo: String(ped.codigo || ''), tienda_id: String(ped.tienda_id || ''), tienda_nombre: wkTxt_(ped.tienda_nombre, 80),
        cliente_id: u.id, tipo_doc: tipo, numero: numero, dv: dv, nombre: nombre, correo: correo, estado: r ? r.estado : 'pendiente', creado: r ? r.creado : wkAhora_(), entregada: r ? r.entregada : '', usuario: u.nombre || u.id };
      if (r) wkActualizar_('WK_PedidoFiscal', r._fila, obj); else wkAgregar_('WK_PedidoFiscal', obj);
      var perfil = wk68Perfil_(obj.tienda_id);
      return { ok: true, entrega: !!(perfil && wkSi_(perfil.entrega_factura)) };
    });
  },

  'wk.factura.estado': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var est = ['pendiente', 'entregada', 'no_aplica'].indexOf(String(p.estado)) >= 0 ? String(p.estado) : '';
    if (!est) wkFallar_('Estado no válido.', 'VAL');
    return wkConCandado_(function () {
      var r = wkFilas_('WK_PedidoFiscal').filter(function (x) { return x.id === String(p.id) && String(x.tienda_id) === tid; })[0];
      if (!r) wkFallar_('No encontramos esa solicitud de factura.', 'VAL');
      r.estado = est; r.entregada = est === 'entregada' ? wkAhora_() : ''; r.usuario = u.nombre || u.id;
      var fila = r._fila; delete r._fila; wkActualizar_('WK_PedidoFiscal', fila, r);
      return { solicitud: wk68PedFiscalPub_(r) };
    });
  },

  /* ===== 3. Referidos ===== */
  'wk.ref.mio': function (p, t) {
    var u = wkExigirSesion_(t); var c = wkCfg_();
    var fila = wkFilas_('WK_RefCodigos').filter(function (r) { return String(r.usuario_id) === u.id; })[0];
    var codigo = fila ? String(fila.codigo) : '';
    if (!codigo && wkSi_(c.REFERIDOS_ACTIVO)) {
      codigo = wkConCandado_(function () {
        var otra = wkFilas_('WK_RefCodigos').filter(function (r) { return String(r.usuario_id) === u.id; })[0];
        if (otra) return String(otra.codigo);
        var nuevo = wk68CodigoNuevo_();
        wkAgregar_('WK_RefCodigos', { usuario_id: u.id, codigo: nuevo, nombre: wkTxt_(u.nombre, 80), creado: wkAhora_() });
        return nuevo;
      });
    }
    var mios = wkFilas_('WK_Referidos').filter(function (r) { return String(r.dueno_id) === u.id && r.estado !== 'anulado'; }).reverse().map(wk68RefPub_);
    var yo = u.tienda_id ? wkFilas_('WK_Referidos').filter(function (r) { return String(r.tienda_id) === String(u.tienda_id) && r.estado !== 'anulado'; })[0] : null;
    return { activo: wkSi_(c.REFERIDOS_ACTIVO), codigo: codigo, premio: String(c.REFERIDOS_PREMIO || ''), referidos: mios,
      me_refirio: yo ? wk68PrimerNombre_(yo.dueno_nombre) : '', puede_usar: !!(u.tienda_id && wkEsJefe_(u) && !yo) };
  },

  /** Público: nombre de pila de quien invita (para el saludo del enlace). */
  'wk.ref.quien': function (p) {
    var cod = wk68Codigo_(p.codigo); if (!cod) return { nombre: '' };
    var r = wkFilas_('WK_RefCodigos').filter(function (x) { return String(x.codigo) === cod; })[0];
    return { nombre: r ? wk68PrimerNombre_(r.nombre) : '', valido: !!r };
  },

  /** El dueño de un negocio nuevo dice quién lo invitó (una sola vez por negocio). */
  'wk.ref.usar': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!wkSi_(wkCfg_().REFERIDOS_ACTIVO)) wkFallar_('El programa de referidos no está activo.', 'OFF');
    if (!(wkEsJefe_(u) && u.tienda_id)) wkFallar_('El código de invitación lo registra el dueño de un negocio.', 'PERM');
    wkLimite_('ref_' + u.id, 8, 600);
    var cod = wk68Codigo_(p.codigo); if (!cod) wkFallar_('Escribe el código que te compartieron.', 'VAL');
    return wkConCandado_(function () {
      var dueno = wkFilas_('WK_RefCodigos').filter(function (x) { return String(x.codigo) === cod; })[0];
      if (!dueno) wkFallar_('Ese código no existe. Revísalo con quien te invitó.', 'VAL');
      if (String(dueno.usuario_id) === u.id) wkFallar_('No puedes usar tu propio código.', 'VAL');
      var ya = wkFilas_('WK_Referidos').filter(function (r) { return String(r.tienda_id) === String(u.tienda_id) && r.estado !== 'anulado'; })[0];
      if (ya) wkFallar_('Tu negocio ya tiene registrado quién lo invitó.', 'VAL');
      var tn = wkTxt_(p.tienda_nombre, 80);
      wkAgregar_('WK_Referidos', { id: wkId_('RF'), codigo: cod, dueno_id: String(dueno.usuario_id), dueno_nombre: String(dueno.nombre || ''), referido_id: u.id, referido_nombre: wkTxt_(u.nombre, 80),
        tienda_id: String(u.tienda_id), tienda_nombre: tn, estado: 'registrado', creado: wkAhora_(), actualizado: wkAhora_(), usuario: u.nombre || u.id });
      return { ok: true, quien: wk68PrimerNombre_(dueno.nombre) };
    });
  },

  'wk.ref.lista': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var l = wkFilas_('WK_Referidos').reverse().map(function (r) {
      return { id: r.id, codigo: String(r.codigo), dueno_nombre: String(r.dueno_nombre || ''), referido_nombre: String(r.referido_nombre || ''), tienda_id: String(r.tienda_id || ''), tienda_nombre: String(r.tienda_nombre || ''), estado: String(r.estado), creado: String(r.creado || ''), actualizado: String(r.actualizado || '') };
    });
    return { referidos: l, estados: WK68_REF_ESTADOS };
  },

  'wk.ref.estado': function (p, t) {
    var u = wkExigirSesion_(t); if (!wkEsAdmin_(u)) wkFallar_('Solo la administración.', 'PERM');
    var est = String(p.estado || ''); if (WK68_REF_ESTADOS.indexOf(est) < 0) wkFallar_('Estado no válido.', 'VAL');
    return wkConCandado_(function () {
      var r = wkFilas_('WK_Referidos').filter(function (x) { return x.id === String(p.id); })[0];
      if (!r) wkFallar_('No encontramos ese referido.', 'VAL');
      r.estado = est; r.actualizado = wkAhora_(); r.usuario = u.nombre || u.id;
      var fila = r._fila; delete r._fila; wkActualizar_('WK_Referidos', fila, r);
      return { ok: true };
    });
  },

  /* ===== 4. Venta sin señal ===== */
  /**
   * Igual que wk.pos.vender, pero con un número propio de la venta (cid) que pone el teléfono.
   * Si la misma venta llega dos veces (se cortó la señal en la respuesta), devuelve la primera.
   */
  'wk.pos.sinc': function (p, t) {
    var u = wkExigirSesion_(t); var tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    var cid = String(p.cid || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (cid.length < 8) wkFallar_('Falta el número de la venta.', 'VAL');
    var previa = function () {
      var h = wkFilas_('WK_VentasCid').filter(function (r) { return String(r.cid) === cid; })[0];
      if (!h) return null;
      var v = wkFilas_('WK_Ventas').filter(function (x) { return x.id === String(h.venta_id); })[0];
      return { venta: v ? wkVentaPub_(v) : { id: String(h.venta_id), numero: String(h.numero) }, repetida: true, cid: cid };
    };
    var ya = previa(); if (ya) return ya;
    var cache = CacheService.getScriptCache(); var k = 'wk68_cid_' + cid;
    if (cache.get(k)) wkFallar_('Esta venta se está registrando. Espera un momento.', 'BUSY');
    cache.put(k, '1', 120);
    try {
      ya = previa(); if (ya) return ya;
      var r = wk68Accion_('wk.pos.vender')(p, t);
      wkConCandado_(function () {
        wkAgregar_('WK_VentasCid', { cid: cid, tienda_id: tid, venta_id: r.venta.id, numero: r.venta.numero, fecha_local: wkTxt_(p.fecha_local, 25), sincronizado: wkAhora_(), usuario: u.nombre || u.id });
      });
      r.cid = cid; r.repetida = false;
      return r;
    } finally { cache.remove(k); }
  }
};

/* ---------------------------------------------------------------------------
 * Instalación y prueba (ejecútalas una vez desde el editor)
 * ------------------------------------------------------------------------- */
function wkInstalarV68() {
  Object.keys(WK_HOJAS_V68).forEach(function (n) { wkHoja_(n); });
  console.log('Módulo 6.8 listo: hojas ' + Object.keys(WK_HOJAS_V68).join(', ') + '. Publica una versión nueva de la implementación.');
}
function wkProbarV68() {
  var r = wkApi_('wk.boot', {}, '');
  console.log(r && r.ok ? 'OK. Precio plan Negocio: "' + (r.data.cfg.PLAN_NEGOCIO_PRECIO || '(sin precio)') + '" · prueba: ' + r.data.cfg.PLANES_PRUEBA_DIAS + ' días' : JSON.stringify(r));
}

/* ---------------------------------------------------------------------------
 * Conexión con el módulo V2 (sin tocar WuakaV2.gs). Va al final.
 * ------------------------------------------------------------------------- */
(function () {
  if (typeof WK_ACCIONES === 'undefined' || typeof WK_HOJAS === 'undefined') return; // WuakiV68 debe ir debajo de WuakaV2
  Object.keys(WK_HOJAS_V68).forEach(function (k) { WK_HOJAS[k] = WK_HOJAS_V68[k]; });
  Object.keys(WK_CFG_V68).forEach(function (k) { if (!(k in WK_CFG_DEFECTO)) WK_CFG_DEFECTO[k] = WK_CFG_V68[k]; });
  WK_PUBLICAS_V68.forEach(function (k) { if (WK_CLAVES_PUBLICAS.indexOf(k) < 0) WK_CLAVES_PUBLICAS.push(k); });
  Object.keys(WK_ACCIONES_V68).forEach(function (k) { WK_ACCIONES[k] = WK_ACCIONES_V68[k]; });
  // El reinicio a cero también vacía las hojas nuevas (si WuakiReinicio.gs está en el proyecto)
  if (typeof WK_REINICIO !== 'undefined' && WK_REINICIO.VACIAR) ['WK_TiendaFiscal', 'WK_ProdFiscal', 'WK_PedidoFiscal', 'WK_Referidos', 'WK_RefCodigos', 'WK_VentasCid'].forEach(function (n) { if (WK_REINICIO.VACIAR.indexOf(n) < 0) WK_REINICIO.VACIAR.push(n); });
})();


/* ===========================================================================
 * Wuaki 6.10 · Plan y zona de cada negocio
 * Precios por zona (rural, cabecera, urbana), anual (12 por 10) y precio fundador.
 * Con el plan Vitrina el negocio sale con fotos y recibe pedidos para recoger:
 * no publica videos en el feed ni ofrece domicilios.
 * Powered by AXERVUS CTeI
 * ------------------------------------------------------------------------- */
var WK_HOJAS_V610 = { WK_TiendaPlan: ['tienda_id', 'plan', 'zona', 'fundador', 'actualizado', 'usuario'] };
var WK610_PLANES = ['vitrina', 'negocio', 'factura'];
var WK610_ZONAS = ['rural', 'cabecera', 'urbana'];
var WK_CFG_V610 = {
  // mensual por zona (la cabecera usa PLAN_*_PRECIO)
  PLAN_VITRINA_RURAL: '$16.900', PLAN_NEGOCIO_RURAL: '$29.900', PLAN_FACTURA_RURAL: 'desde $48.900',
  PLAN_VITRINA_URBANA: '$28.900', PLAN_NEGOCIO_URBANA: '$49.900', PLAN_FACTURA_URBANA: 'A consultar',
  // anual: 12 meses por el precio de 10
  PLAN_VITRINA_ANUAL: '$229.000', PLAN_NEGOCIO_ANUAL: '$399.000', PLAN_FACTURA_ANUAL: 'desde $649.000',
  PLAN_VITRINA_ANUAL_RURAL: '$169.000', PLAN_NEGOCIO_ANUAL_RURAL: '$299.000', PLAN_FACTURA_ANUAL_RURAL: 'desde $489.000',
  PLAN_VITRINA_ANUAL_URBANA: '$289.000', PLAN_NEGOCIO_ANUAL_URBANA: '$499.000', PLAN_FACTURA_ANUAL_URBANA: 'A consultar',
  // 3 meses (5 % menos) y 6 meses (10 % menos)
  PLAN_VITRINA_TRIMESTRE: '$64.900', PLAN_NEGOCIO_TRIMESTRE: '$113.500', PLAN_FACTURA_TRIMESTRE: 'desde $184.900', PLAN_VITRINA_SEMESTRE: '$123.000', PLAN_NEGOCIO_SEMESTRE: '$215.000', PLAN_FACTURA_SEMESTRE: 'desde $350.000',
  PLAN_VITRINA_TRIMESTRE_RURAL: '$48.000', PLAN_NEGOCIO_TRIMESTRE_RURAL: '$85.000', PLAN_FACTURA_TRIMESTRE_RURAL: 'desde $139.000', PLAN_VITRINA_SEMESTRE_RURAL: '$91.000', PLAN_NEGOCIO_SEMESTRE_RURAL: '$161.000', PLAN_FACTURA_SEMESTRE_RURAL: 'desde $264.000',
  PLAN_VITRINA_TRIMESTRE_URBANA: '$82.000', PLAN_NEGOCIO_TRIMESTRE_URBANA: '$142.000', PLAN_FACTURA_TRIMESTRE_URBANA: 'A consultar', PLAN_VITRINA_SEMESTRE_URBANA: '$156.000', PLAN_NEGOCIO_SEMESTRE_URBANA: '$269.000', PLAN_FACTURA_SEMESTRE_URBANA: 'A consultar',
  // precio fundador (los primeros negocios, durante unos meses). Vacío = no aplica en esa zona
  FUNDADOR_ACTIVO: 'SI', FUNDADOR_CUPO: '50', FUNDADOR_MESES: '12',
  // saludo de Wuaki: tres (por defecto), tilde o grave
  WUAKI_SALUDO: 'tres',
  FUNDADOR_VITRINA: '$19.900', FUNDADOR_NEGOCIO: '$34.900',
  FUNDADOR_VITRINA_RURAL: '$14.900', FUNDADOR_NEGOCIO_RURAL: '$25.900',
  FUNDADOR_VITRINA_URBANA: '', FUNDADOR_NEGOCIO_URBANA: ''
};
function wk610Plan_(tid) {
  var r = null; wkFilas_('WK_TiendaPlan').forEach(function (x) { if (String(x.tienda_id) === String(tid)) r = x; });
  var plan = r && WK610_PLANES.indexOf(String(r.plan)) >= 0 ? String(r.plan) : 'negocio';
  var zona = r && WK610_ZONAS.indexOf(String(r.zona)) >= 0 ? String(r.zona) : 'cabecera';
  return { plan: plan, zona: zona, fundador: !!(r && wkSi_(r.fundador)) };
}
function wk610EsVitrina_(tid) { return !!tid && wk610Plan_(tid).plan === 'vitrina'; }
var WK610_MSG_VIDEO = 'Los videos en el feed son del plan Negocio. Con Vitrina tu negocio sale con fotos y recibe pedidos para recoger.';
var WK_ACCIONES_V610 = {
  /** Plan y zona de todos los negocios (público: la app lo usa para mostrar "solo para recoger"). */
  'wk.plan.tiendas': function () {
    var out = {}; var usados = 0;
    wkFilas_('WK_TiendaPlan').forEach(function (r) { var x = wk610Plan_(r.tienda_id); out[String(r.tienda_id)] = x; if (x.fundador) usados++; });
    return { planes: out, defecto: { plan: 'negocio', zona: 'cabecera', fundador: false }, fundadores: usados };
  },
  /** La administración cambia el plan, la zona o el precio fundador de un negocio. */
  'wk.plan.set': function (p, t) {
    var u = wkExigirSesion_(t);
    if (!u || u.rol !== 'admin') wkFallar_('Solo el superadministrador cambia el plan de un negocio.', 'PERM');
    var tid = String(p.tienda_id || ''); if (!tid) wkFallar_('Elige el negocio.', 'VAL');
    var plan = String(p.plan || ''); var zona = String(p.zona || '');
    if (WK610_PLANES.indexOf(plan) < 0) wkFallar_('Ese plan no existe.', 'VAL');
    if (WK610_ZONAS.indexOf(zona) < 0) wkFallar_('Esa zona no existe.', 'VAL');
    return wkConCandado_(function () {
      var f = null; wkFilas_('WK_TiendaPlan').forEach(function (x) { if (String(x.tienda_id) === tid) f = x; });
      var fund = p.fundador === true || wkSi_(p.fundador);
      if (fund && !(f && wkSi_(f.fundador))) {
        var cupo = Number(wkCfg_().FUNDADOR_CUPO) || 0;
        var usados = wkFilas_('WK_TiendaPlan').filter(function (x) { return wkSi_(x.fundador); }).length;
        if (cupo && usados >= cupo) wkFallar_('Ya se usaron los ' + cupo + ' cupos de precio fundador.', 'LIM');
      }
      var obj = { tienda_id: tid, plan: plan, zona: zona, fundador: fund ? 'SI' : 'NO', actualizado: wkAhora_(), usuario: u.nombre || u.id };
      if (f) wkActualizar_('WK_TiendaPlan', f._fila, obj); else wkAgregar_('WK_TiendaPlan', obj);
      return { tienda_id: tid, plan: wk610Plan_(tid) };
    });
  }
};
function wkInstalarV610() { Object.keys(WK_HOJAS_V610).forEach(function (n) { wkHoja_(n); }); }
(function () {
  if (typeof WK_ACCIONES === 'undefined' || typeof WK_HOJAS === 'undefined') return;
  Object.keys(WK_HOJAS_V610).forEach(function (k) { WK_HOJAS[k] = WK_HOJAS_V610[k]; });
  Object.keys(WK_CFG_V610).forEach(function (k) { if (!(k in WK_CFG_DEFECTO)) WK_CFG_DEFECTO[k] = WK_CFG_V610[k]; });
  Object.keys(WK_CFG_V610).forEach(function (k) { if (WK_CLAVES_PUBLICAS.indexOf(k) < 0) WK_CLAVES_PUBLICAS.push(k); });
  Object.keys(WK_ACCIONES_V610).forEach(function (k) { WK_ACCIONES[k] = WK_ACCIONES_V610[k]; });
  // Vitrina: no sube videos, y sus videos no salen en el feed
  var subir = WK_ACCIONES['wk.video.subir'];
  if (subir) WK_ACCIONES['wk.video.subir'] = function (p, t) { var u = wkExigirSesion_(t); if (!wkEsAdmin_(u) && wk610EsVitrina_(wkTiendaDe_(u, p))) wkFallar_(WK610_MSG_VIDEO, 'PLAN'); return subir(p, t); };
  var feed = WK_ACCIONES['wk.feed'];
  if (feed) WK_ACCIONES['wk.feed'] = function (p, t) { var r = feed(p, t); if (r && r.videos) r.videos = r.videos.filter(function (v) { return !wk610EsVitrina_(v.tienda_id); }); return r; };
  // Vitrina: no se vincula con domiciliarios aliados
  var vinc = WK_ACCIONES['wk.domi.vincular'];
  if (vinc) WK_ACCIONES['wk.domi.vincular'] = function (p, t) { if (wk610EsVitrina_(p && p.tienda_id)) wkFallar_('Ese negocio tiene el plan Vitrina: recibe pedidos para recoger, sin domicilios.', 'PLAN'); return vinc(p, t); };
  var sol = WK_ACCIONES['wk.domi.solicitar'];
  if (sol) WK_ACCIONES['wk.domi.solicitar'] = function (p, t) { var o = wk6Pedido_(p.pedido_id, t); if (wk610EsVitrina_(o.tienda_id)) wkFallar_('Ese negocio tiene el plan Vitrina: recibe pedidos para recoger, sin domicilios.', 'PLAN'); return sol(p, t); };
  if (typeof WK_REINICIO !== 'undefined' && WK_REINICIO.VACIAR && WK_REINICIO.VACIAR.indexOf('WK_TiendaPlan') < 0) WK_REINICIO.VACIAR.push('WK_TiendaPlan');
})();


if (typeof wkFechaMov_ === 'undefined') var wkFechaMov_ = function (p) { return String((p && p.fecha_local) || wkAhora_()); };
/**
 * ============================================================================
 *  WUAKI · PRESENTACIONES (servidor, versión 7.3.7)
 *
 *  1. Un producto se vende por unidad y también por caja, blíster o paquete,
 *     con un solo inventario: la caja de 20 descuenta 20 unidades.
 *  2. El Excel trae código de barras, lote y vencimiento, y se cargan juntos.
 *  3. La caja recibe todos los productos del negocio en una sola consulta,
 *     con su foto y su categoría.
 *  4. Las existencias del catálogo y las del inventario se mantienen iguales:
 *     lo que entra al inventario se ve en la app, y el pedido que el negocio
 *     acepta sale del inventario (del lote que vence antes).
 *
 *  Va como un archivo nuevo, DEBAJO de todos los demás. No cambia los otros.
 *  Powered by AXERVUS CTeI
 * ============================================================================
 */
var WK_PRES_COLS = ['id', 'tienda_id', 'producto_id', 'unidad', 'nombre', 'contiene', 'precio', 'codigo', 'activo', 'actualizado', 'usuario'];
var WK_INV_MAX = 5000;

/** Dos códigos son el mismo aunque la hoja les haya quitado los ceros de la izquierda. */
function pzCod_(v) { return String(v == null ? '' : v).trim().replace(/^0+(?=\d)/, ''); }
function pzPub_(r) { return { id: r.id, producto_id: String(r.producto_id), unidad: wkTextoVer_(r.unidad), nombre: wkTextoVer_(r.nombre), contiene: wkNum_(r.contiene), precio: wkNum_(r.precio), codigo: String(r.codigo || '') }; }
function pzDe_(tid) { return wkFilas_('WK_Presentaciones').filter(function (r) { return String(r.tienda_id) === String(tid) && String(r.activo) !== 'NO'; }); }
/** Agrega muchas filas de una vez, como texto, para que la hoja no cambie códigos, lotes ni fechas. */
function pzAgrega_(nombre, objs) {
  if (!objs.length) return;
  var cols = wkCols_(nombre), h = wkHoja_(nombre), i = h.getLastRow() + 1, fin = i + objs.length - 1;
  if (h.getMaxRows && fin > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), fin - h.getMaxRows() + 200);
  h.getRange(i, 1, objs.length, cols.length).setNumberFormat('@').setValues(objs.map(function (o) { return cols.map(function (c) { return o[c] === undefined || o[c] === null ? '' : String(o[c]); }); }));
}
/** Cambia varias filas de una hoja con una sola escritura. */
function pzCambia_(nombre, filas) {
  if (!filas.length) return;
  var cols = wkCols_(nombre), h = wkHoja_(nombre), n = filas.map(function (f) { return f._fila; }), a = Math.min.apply(null, n), b = Math.max.apply(null, n);
  if (filas.length < 4 || b - a > 6000) { filas.forEach(function (f) { h.getRange(f._fila, 1, 1, cols.length).setNumberFormat('@').setValues([cols.map(function (c) { return String(f[c] == null ? '' : f[c]); })]); }); return; }
  var todas = wkFilas_(nombre), por = {}; filas.forEach(function (f) { por[f._fila] = f; });
  h.getRange(a, 1, b - a + 1, cols.length).setNumberFormat('@').setValues(todas.slice(a - 2, b - 1).map(function (r) { var f = por[r._fila] || r; return cols.map(function (c) { return String(f[c] == null ? '' : f[c]); }); }));
}
/** Todos los productos de un negocio, publicados o no. */
function pzProductos_(tid, token) {
  if (typeof getIx_ === 'function' && typeof readRows_ === 'function') {
    var P = ixDef_('Productos').p;
    return readRows_('Productos', getIx_('Productos').r.filter(function (r) { return !r[P.del] && String(r[P.tienda_id]) === String(tid); }).map(function (r) { return r[0]; }));
  }
  var out = [], p = 1, r; do { r = wkBase_('list', { e: 'Productos', g: 0, f: { tienda_id: tid }, q: '', s: 'nombre', d: 1, n: 50, p: p++ }, token); if (!r || !r.ok) break; (r.data.recs || (r.data.r || []).map(function (f) { var o = {}; r.data.c.forEach(function (c, i) { o[c] = f[i]; }); return o; })).forEach(function (o) { out.push(o); }); } while (out.length < (r.data.t || 0) && p < 90);
  return out;
}
/** Una fecha que existe de verdad: el 31 de febrero no pasa. */
function pzFecha_(v) { var s = String(v || '').trim(), d = new Date(s + 'T12:00:00Z'); return /^20\d{2}-\d{2}-\d{2}$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : ''; }
function pzTrue_(v) { return v === true || /^(true|si|sí|1)$/i.test(String(v)); }
/** Saca unidades de los lotes, primero del que vence antes. */
function pzToma_(origen, falta, usado, hoy, nombre) {
  var vivas = origen.filter(function (r) { return !(wkFecha_(r.vence) && wkFecha_(r.vence) < hoy); });
  if (origen.length && !vivas.length) wkFallar_('"' + nombre + '" está vencido. No se puede vender.', 'VENCIDO');
  var out = []; vivas.forEach(function (r) { if (falta <= 0) return; var d = wkNum_(r.stock) - (usado[r.id] || 0); if (d <= 0) return; var t = Math.min(d, falta); falta -= t; usado[r.id] = (usado[r.id] || 0) + t; out.push({ r: r, c: t }); });
  if (origen.length && falta > 0) wkFallar_('No alcanza "' + nombre + '": faltan ' + falta + ' unidades en el inventario.', 'STOCK');
  return out;
}

/** Deja las existencias del catálogo iguales a las del inventario, menos lo que ya está pedido y sin aceptar. Se llama cuando ya se soltó el candado del inventario. */
function pzIguala_(tid, pids) {
  if (typeof updateMany_ !== 'function' || String(wkCfg_().POS_DESCONTAR_CATALOGO || 'SI').toUpperCase() !== 'SI') return;
  try { withLock_(function () {
    var hoy = wkHoy_(), suma = {}, va = {}; pids.forEach(function (x) { va[x] = 1; });
    wkInvDe_(tid).forEach(function (r) { var k = String(r.producto_id); if (!va[k]) return; if (suma[k] === undefined) suma[k] = 0; if (!(wkFecha_(r.vence) && wkFecha_(r.vence) < hoy)) suma[k] += wkNum_(r.stock); });
    var ks = Object.keys(suma); if (!ks.length) return; var Q = ixDef_('Pedidos').p, pend = getIx_('Pedidos').r.filter(function (r) { return !r[Q.del] && r[Q.estado] === 'pendiente' && String(r[Q.tienda_id]) === String(tid); }).map(function (r) { return r[0]; });
    if (pend.length) readRows_('Pedidos', pend).forEach(function (o) { itemsOf_(o).forEach(function (i) { if (suma[i[0]] !== undefined) suma[i[0]] -= Number(i[3]) || 0; }); });
    var P = ixDef_('Productos').p, filas = getIx_('Productos').r.filter(function (r) { return !r[P.del] && suma[String(r[P.id])] !== undefined; }).map(function (r) { return r[0]; }), pares = [];
    readRows_('Productos', filas).forEach(function (o, i) { var n = Math.max(0, suma[String(o.id)]); if (o.controla_stock !== true || Number(o.stock) === n) return; o.stock = n; pares.push([filas[i], o]); });
    if (pares.length) updateMany_('Productos', pares);
  }); } catch (e) { console.warn('igualar existencias: ' + e); }
}
/** El pedido aceptado sale del inventario; si después se cancela, vuelve a los mismos lotes. */
function pzPedido_(o, to, u) {
  var sale = to === 'aceptado'; if (!sale && to !== 'cancelado' && to !== 'rechazado') return;
  var tid = String(o.tienda_id), inv = wkInvDe_(tid); if (!inv.length) return; var yo = { id: (u && u.id) || '', nombre: (u && (u.n || u.nombre)) || '' };
  var ya = wkFilas_('WK_InvMov').filter(function (m) { return String(m.tienda_id) === tid && m.tipo === 'pedido' && String(m.referencia) === String(o.codigo); }), cambia = [];
  if (sale) {
    if (ya.length) return; var hoy = wkHoy_();
    itemsOf_(o).forEach(function (i) {
      var falta = Number(i[3]) || 0; inv.filter(function (r) { return String(r.producto_id) === String(i[0]) && !r.variante && !(wkFecha_(r.vence) && wkFecha_(r.vence) < hoy); }).sort(function (a, b) { return (wkFecha_(a.vence) || '9999').localeCompare(wkFecha_(b.vence) || '9999'); })
        .forEach(function (r) { var t = Math.min(wkNum_(r.stock), falta); if (t <= 0) return; falta -= t; r.stock = wkNum_(r.stock) - t; r.actualizado = wkAhora_(); cambia.push([r, -t]); });
    });
  } else {
    var por = {}; ya.forEach(function (m) { por[m.inv_id] = (por[m.inv_id] || 0) - wkNum_(m.cantidad); });
    inv.forEach(function (r) { if (!(por[r.id] > 0)) return; r.stock = wkNum_(r.stock) + por[r.id]; r.actualizado = wkAhora_(); cambia.push([r, por[r.id]]); });
  }
  pzCambia_('WK_Inventario', cambia.map(function (x) { return x[0]; }).filter(function (r, i, l) { return l.indexOf(r) === i; }));
  cambia.forEach(function (x) { wkMov_(tid, x[0], 'pedido', x[1], wkNum_(x[0].stock), o.codigo, sale ? 'Pedido por la app' : 'Pedido cancelado', yo); });
}

var WK_ACCIONES_PRES = {
  /** Lo que la caja necesita para vender: [id, nombre, precio, controla, existencias, publicado, código, imagen]. */
  'wk.pos.catalogo': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid); var l = pzProductos_(tid, t), fotos = l.length <= 400;
    var cats = {}; try { if (typeof refMap_ === 'function') cats = refMap_('Categorias') || {}; else if (typeof DATOS !== 'undefined' && DATOS.cats737) DATOS.cats737().forEach(function (c) { cats[c.id] = c.nombre; }); } catch (e) { cats = {}; }
    return { items: l.map(function (o) { return [String(o.id), String(o.nombre || ''), wkNum_(o.precio), pzTrue_(o.controla_stock) ? 1 : 0, wkNum_(o.stock), o.activo === false || /^(false|no)$/i.test(String(o.activo)) ? 0 : 1, String(o.sku || ''), fotos ? String(o.imagen || '') : '', String(o.categoria_id__n || cats[o.categoria_id] || '')]; }), pres: pzDe_(tid).map(pzPub_) };
  },
  'wk.pres.set': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid); var prod = wkProducto_(p.producto_id, t);
    if (String(prod.tienda_id) !== String(tid)) wkFallar_('Ese producto es de otro negocio.', 'PERM');
    return wkConCandado_(function () {
      var l = pzDe_(tid), f = p.id ? l.filter(function (r) { return r.id === p.id; })[0] : null; if (p.id && !f) wkFallar_('Esa presentación ya no existe.', 'VAL');
      if (p.borrar) { if (f) { f.activo = 'NO'; f.actualizado = wkAhora_(); pzCambia_('WK_Presentaciones', [f]); } return { ok: true }; }
      var o = pzValida_(p, tid, l, null, f, String(prod.id)); o.id = f ? f.id : wkId_('ps'); o.tienda_id = tid; o.producto_id = String(prod.id); o.activo = 'SI'; o.actualizado = wkAhora_(); o.usuario = u.nombre || u.id;
      if (!f && l.filter(function (r) { return String(r.producto_id) === String(prod.id); }).length >= 4) wkFallar_('Máximo 4 presentaciones por producto.', 'VAL');
      if (f) { o._fila = f._fila; pzCambia_('WK_Presentaciones', [o]); delete o._fila; } else pzAgrega_('WK_Presentaciones', [o]);
      return { pres: pzPub_(o) };
    });
  },
  /** Código de barras, lote, vencimiento y presentaciones que vienen en el Excel. Los productos ya se crearon con «importProductos». */
  'wk.inv.importar': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid); var filas = (Array.isArray(p.filas) ? p.filas : []).slice(0, 250); if (!filas.length) wkFallar_('No hay filas para cargar.', 'VAL');
    var prods = pzProductos_(tid, t), nom = {}, sku = {}; var N = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
    prods.forEach(function (o) { nom[N(o.nombre)] = o; if (o.sku) sku[N(o.sku)] = o; });
    var toca = [], R = wkConCandado_(function () {
      var inv = wkInvDe_(tid), pres = pzDe_(tid), nuevos = [], cambios = [], movs = [], pN = [], pC = [], errs = [], res = { creados: 0, actualizados: 0, presentaciones: 0 };
      filas.forEach(function (x) {
        try {
          var prod = (x.sku && sku[N(x.sku)]) || nom[N(x.nombre)]; if (!prod) wkFallar_('el producto no quedó creado', 'VAL'); var pid = String(prod.id);
          var cod = wkCodigo_(x.codigo), lote = wkTxt_(x.lote, 30), vence = pzFecha_(x.vence); if (x.vence && !vence) wkFallar_('la fecha de vencimiento no es válida', 'VAL');
          var hay = String(x.existencias == null ? '' : x.existencias).trim() !== '', mios = inv.filter(function (r) { return String(r.producto_id) === pid && !r.variante; });
          if (!lote && mios.length > 1 && (hay || vence) && !mios.some(function (r) { return !wkTextoVer_(r.lote); })) { toca.push(pid); wkFallar_('tiene ' + mios.length + ' lotes en el inventario: escribe el lote en cada fila', 'VAL'); }
          if (cod || lote || vence || wkSi_(x.formula) || (hay && mios.length === 1)) {
            var dueno = cod ? inv.concat(nuevos).filter(function (r) { return pzCod_(r.codigo) === pzCod_(cod) && String(r.producto_id) !== pid; })[0] : null; if (dueno) wkFallar_('ese código de barras ya lo tiene «' + wkTextoVer_(dueno.nombre) + '»', 'VAL');
            var f = mios.filter(function (r) { return String(wkTextoVer_(r.lote)).toLowerCase() === String(wkTextoVer_(lote)).toLowerCase(); })[0] || (!lote && mios.length === 1 ? mios[0] : null); if (!f && !hay) wkFallar_('escribe cuántos hay en «Existencias»', 'VAL');
            var n = Math.max(0, wkNum_(x.existencias)); if (n > 1000000) wkFallar_('las existencias son demasiado grandes', 'VAL');
            if (f) {
              var antes = wkNum_(f.stock); if (hay) f.stock = n; if (cod) f.codigo = cod; if (vence) f.vence = vence; if (String(x.minimo || '').trim() !== '') f.stock_min = Math.max(0, wkNum_(x.minimo)); if (String(x.formula || '').trim()) f.formula = wkSi_(x.formula) ? 'SI' : 'NO'; f.nombre = wkTxt_(prod.nombre, 120); f.actualizado = wkAhora_(); f.usuario = u.nombre || u.id;
              if (cambios.indexOf(f) < 0) cambios.push(f); if (hay && n !== antes) movs.push([f, 'conteo', n - antes, n, 'Cargado del Excel']); res.actualizados++;
            } else {
              if (nuevos.some(function (r) { return r.producto_id === pid && r.lote.toLowerCase() === lote.toLowerCase(); })) wkFallar_('el mismo producto y lote está dos veces', 'VAL'); if (inv.length + nuevos.length >= WK_INV_MAX) wkFallar_('el negocio llegó al máximo de ' + WK_INV_MAX + ' registros de inventario', 'VAL');
              var o = { id: wkId_('iv'), tienda_id: tid, producto_id: pid, nombre: wkTxt_(prod.nombre, 120), variante: '', talla: '', color: '', codigo: cod, stock: n, stock_min: Math.max(0, wkNum_(x.minimo)), precio: 0, lote: lote, vence: vence, formula: wkSi_(x.formula) ? 'SI' : 'NO', activo: 'SI', actualizado: wkAhora_(), usuario: u.nombre || u.id };
              nuevos.push(o); if (n) movs.push([o, 'entrada', n, n, 'Existencias iniciales']); res.creados++;
            }
          }
          if (String(x.pres || '').trim() || wkNum_(x.contiene) || wkNum_(x.precio_caja)) {
            var px = { unidad: x.unidad, nombre: x.pres, contiene: x.contiene, precio: x.precio_caja, codigo: x.codigo_caja }, T = pres.concat(pN), g = T.filter(function (r) { return String(r.producto_id) === pid && wkNum_(r.contiene) === wkNum_(x.contiene); })[0], q = pzValida_(px, tid, T, inv.concat(nuevos), g, pid);
            if (g) { Object.keys(q).forEach(function (k) { g[k] = q[k]; }); g.actualizado = wkAhora_(); if (g._fila && pC.indexOf(g) < 0) pC.push(g); }
            else { q.id = wkId_('ps'); q.tienda_id = tid; q.producto_id = pid; q.activo = 'SI'; q.actualizado = wkAhora_(); q.usuario = u.nombre || u.id; pN.push(q); }
            res.presentaciones++;
          }
        } catch (e) { if (!e || !e.wk) throw e; errs.push({ fila: x._f || '', nombre: String(x.nombre || '').slice(0, 60), msg: e.message }); }
      });
      pzAgrega_('WK_Inventario', nuevos); pzCambia_('WK_Inventario', cambios); pzAgrega_('WK_Presentaciones', pN); pzCambia_('WK_Presentaciones', pC);
      pzAgrega_('WK_InvMov', movs.map(function (m) { return { id: wkId_('im'), tienda_id: tid, inv_id: m[0].id, producto_id: m[0].producto_id, fecha: wkAhora_(), tipo: m[1], cantidad: m[2], saldo: m[3], referencia: '', nota: m[4], usuario: u.nombre || u.id }; }));
      toca = toca.concat(nuevos.concat(cambios).map(function (r) { return String(r.producto_id); })); res.errores = errs; return res;
    });
    if (toca.length) pzIguala_(tid, toca); return R;
  },
  'wk.inv.buscar': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid); var q = wkLeerCodigo_(p.q), k = pzCod_(q.codigo);
    var hits = q.inv_id || k ? wkInvDe_(tid).filter(function (r) { return q.inv_id ? r.id === q.inv_id : pzCod_(r.codigo) === k; }) : [];
    return { items: hits.map(wkInvPub_), pres: k ? pzDe_(tid).filter(function (r) { return pzCod_(r.codigo) === k; }).map(pzPub_) : [] };
  },
  /** items: [{ inv_id } | { producto_id } | { producto_id, pres_id }, c]. */
  'wk.pos.vender': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid); var pedido = (Array.isArray(p.items) ? p.items : []).slice(0, 80); if (!pedido.length) wkFallar_('Agrega al menos un producto.', 'VAL');
    var hoy = wkHoy_(), cache = {}, mapa = {}; wkInvDe_(tid).forEach(function (r) { mapa[r.id] = String(r.producto_id); });
    var PR = {}; if (pedido.some(function (x) { return x.pres_id; })) pzDe_(tid).forEach(function (r) { PR[r.id] = r; });
    pedido.forEach(function (x) { if (x.pres_id) { if (!PR[x.pres_id]) wkFallar_('Una presentación ya no existe. Vuelve a buscar el producto.', 'VAL'); x.producto_id = String(PR[x.pres_id].producto_id); } var pid = x.inv_id ? mapa[x.inv_id] : x.producto_id; if (pid && !cache[pid]) wkProducto_(pid, t, cache); });
    wkCajaAbierta_(tid);
    var res = wkConCandado_(function () {
      wkCajaAbierta_(tid); var filas = wkInvDe_(tid), porId = {}; filas.forEach(function (r) { porId[r.id] = r; });
      var usado = {}, lineas = [], total = 0, conFormula = false;
      pedido.forEach(function (x) {
        var c = wkNum_(x.c); if (c <= 0 || c > 9999) wkFallar_('Revisa las cantidades.', 'VAL'); var origen;
        if (x.inv_id) { if (!porId[x.inv_id]) wkFallar_('Un producto ya no está en el inventario. Vuelve a buscarlo.', 'VAL'); origen = [porId[x.inv_id]]; }
        else origen = filas.filter(function (r) { return String(r.producto_id) === String(x.producto_id) && !r.variante; }).sort(function (a, b) { return (wkFecha_(a.vence) || '9999').localeCompare(wkFecha_(b.vence) || '9999'); });
        var prod = wkProducto_(origen[0] ? origen[0].producto_id : x.producto_id, t, cache); if (String(prod.tienda_id) !== tid) wkFallar_('Hay un producto de otro negocio en la venta.', 'PERM');
        var nombre = String(prod.nombre || (origen[0] && origen[0].nombre) || 'Producto'), ps = x.pres_id ? PR[x.pres_id] : null;
        if (ps) { // una caja es un renglón; por dentro se sabe de qué lotes salió
          var k = wkNum_(ps.contiene), pc = wkNum_(ps.precio), tom = pzToma_(origen, c * k, usado, hoy, nombre), rx = tom.some(function (m) { return wkSi_(m.r.formula); }); if (rx) conFormula = true;
          lineas.push({ inv_id: '', producto_id: String(prod.id), pres_id: ps.id, n: nombre, v: wkTextoVer_(ps.nombre) + ' × ' + k, lote: tom.map(function (m) { return wkTextoVer_(m.r.lote); }).filter(String).join(', '), vence: tom.length === 1 ? wkFecha_(tom[0].r.vence) : '', c: c, p: pc, u: c * k, rx: rx, lotes: tom.map(function (m) { return { inv_id: m.r.id, c: m.c }; }) }); total += pc * c; return;
        }
        if (!origen.length) { var pu = wkNum_(prod.precio); if (pu <= 0) wkFallar_('"' + nombre + '" no tiene precio en el catálogo.', 'VAL'); lineas.push({ inv_id: '', producto_id: String(prod.id), n: nombre, v: '', lote: '', c: c, p: pu }); total += pu * c; return; }
        pzToma_(origen, c, usado, hoy, nombre).forEach(function (m) {
          var r = m.r, precio = wkNum_(r.precio) || wkNum_(prod.precio); if (precio <= 0) wkFallar_('"' + nombre + '" no tiene precio.', 'VAL'); if (wkSi_(r.formula)) conFormula = true;
          lineas.push({ inv_id: r.id, producto_id: String(prod.id), n: nombre, v: wkTextoVer_(r.variante), lote: wkTextoVer_(r.lote), vence: wkFecha_(r.vence), c: m.c, p: precio, rx: wkSi_(r.formula) }); total += precio * m.c;
        });
      });
      var formula = null;
      if (conFormula) {
        var fx = p.formula || {}; formula = { numero: wkTxt_(fx.numero, 30), fecha: wkFecha_(fx.fecha), prescriptor: wkTxt_(fx.prescriptor, 80), registro: wkTxt_(fx.registro, 30), verificada: fx.verificada === true };
        if (!formula.verificada || !formula.numero || !formula.prescriptor || !formula.fecha) wkFallar_('Esta venta tiene productos con fórmula médica: registra el número, la fecha y quién la formuló, y confirma que viste la fórmula.', 'FORMULA');
        if (formula.fecha > hoy) wkFallar_('La fecha de la fórmula no puede ser futura.', 'FORMULA');
      }
      var metodo = wkMetodo_(p.metodo), recibido = wkNum_(p.recibido); if (metodo === 'efectivo' && recibido && recibido < total) wkFallar_('Lo recibido no alcanza para el total.', 'VAL');
      var n = wkFilas_('WK_Ventas').filter(function (v) { return String(v.tienda_id) === tid; }).length + 1;
      var venta = { id: wkId_('vt'), tienda_id: tid, numero: 'V-' + ('00000' + n).slice(-6), fecha: wkFechaMov_(p), ms: wkMs_(), items: JSON.stringify(lineas), total: total, metodo: metodo, recibido: metodo === 'efectivo' ? (recibido || total) : total, cambio: metodo === 'efectivo' && recibido ? recibido - total : 0, formula: formula ? JSON.stringify(formula) : '', estado: 'vigente', motivo: '', usuario: u.nombre || u.id, stock_web: '' };
      var ids = Object.keys(usado); ids.forEach(function (id) { var f = porId[id]; f.stock = wkNum_(f.stock) - usado[id]; f.actualizado = wkAhora_(); }); pzCambia_('WK_Inventario', ids.map(function (id) { return porId[id]; }));
      ids.forEach(function (id) { wkMov_(tid, porId[id], 'venta', -usado[id], wkNum_(porId[id].stock), venta.numero, '', u); });
      wkCajaMov_(tid, 'venta', metodo, total, 'Venta ' + venta.numero + ' (punto de venta)', u); wkAgregar_('WK_Ventas', venta); return { venta: venta, lineas: lineas };
    });
    var web = wkDescontarCatalogo_(res.lineas.map(pzUni_), t, cache, -1); wkMarcarStockWeb_(res.venta.id, web); res.venta.stock_web = web; return { venta: wkVentaPub_(res.venta) };
  },
  'wk.pos.anular': function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirJefe_(u, tid); var motivo = wkTxt_(p.motivo, 140); if (!motivo) wkFallar_('Escribe el motivo de la anulación.', 'VAL');
    var res = wkConCandado_(function () {
      var v = wkFilas_('WK_Ventas').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0]; if (!v) wkFallar_('Esa venta no existe.', 'VAL'); if (v.estado !== 'vigente') wkFallar_('Esa venta ya estaba anulada.', 'VAL'); wkCajaAbierta_(tid);
      var lineas = wkJson_(v.items, []), suma = {}; lineas.forEach(function (l) { (l.lotes || (l.inv_id ? [{ inv_id: l.inv_id, c: l.c }] : [])).forEach(function (m) { suma[m.inv_id] = (suma[m.inv_id] || 0) + wkNum_(m.c); }); });
      var fs = wkFilas_('WK_Inventario').filter(function (r) { return suma[r.id]; }); fs.forEach(function (f) { f.stock = wkNum_(f.stock) + suma[f.id]; f.actualizado = wkAhora_(); }); pzCambia_('WK_Inventario', fs); fs.forEach(function (f) { wkMov_(tid, f, 'anulacion', suma[f.id], wkNum_(f.stock), v.numero, motivo, u); });
      wkCajaMov_(tid, 'venta', v.metodo, -wkNum_(v.total), 'Anulación ' + v.numero + ': ' + motivo, u); v.estado = 'anulada'; v.motivo = motivo; var fila = v._fila; delete v._fila; wkActualizar_('WK_Ventas', fila, v); return { venta: v, lineas: lineas, devolver: v.stock_web === 'ok' };
    });
    if (res.devolver) wkDescontarCatalogo_(res.lineas.map(pzUni_), t, {}, 1); return { venta: wkVentaPub_(res.venta) };
  }
};
/** Para las existencias del catálogo, una caja cuenta como las unidades que trae. */
function pzUni_(l) { return { producto_id: l.producto_id, c: l.u || l.c }; }
function pzValida_(p, tid, pres, inv, f, pid) {
  var nombre = wkTxt_(p.nombre, 24) || 'Caja', contiene = wkNum_(p.contiene), precio = wkNum_(p.precio), codigo = wkCodigo_(p.codigo), unidad = wkTxt_(p.unidad, 20) || 'unidad';
  if (contiene < 2 || contiene > 10000) wkFallar_('Escribe cuántas unidades trae: 2 o más.', 'VAL'); if (precio <= 0) wkFallar_('Escribe el precio de la presentación.', 'VAL');
  if (codigo) { var k = pzCod_(codigo); if (pres.some(function (r) { return pzCod_(r.codigo) === k && r !== f; }) || (inv || wkInvDe_(tid)).some(function (r) { return pzCod_(r.codigo) === k; })) wkFallar_('Ese código de barras ya lo tiene otro producto.', 'VAL'); }
  if (pres.some(function (r) { return r !== f && String(r.producto_id) === pid && wkNum_(r.contiene) === contiene; })) wkFallar_('Ya hay una presentación de ' + contiene + ' unidades.', 'VAL');
  return { unidad: unidad, nombre: nombre, contiene: contiene, precio: precio, codigo: codigo };
}

/* Conexión con los otros archivos. Va al final. */
(function () {
  if (typeof WK_ACCIONES === 'undefined' || typeof WK_HOJAS === 'undefined') return; // este archivo debe ir debajo de los demás
  WK_HOJAS.WK_Presentaciones = WK_PRES_COLS;
  var MSG = 'La caja y el inventario son del plan Negocio. Con Vitrina tu negocio sale con fotos y recibe pedidos para recoger.';
  Object.keys(WK_ACCIONES_PRES).forEach(function (k) {
    var fn = WK_ACCIONES_PRES[k]; if (!/^wk\.(pos\.vender|pres\.set|inv\.importar)$/.test(k)) { WK_ACCIONES[k] = fn; return; }
    WK_ACCIONES[k] = function (p, t) { var u = wkExigirSesion_(t); if (!wkEsAdmin_(u) && u.tienda_id && typeof wk610EsVitrina_ === 'function' && wk610EsVitrina_(u.tienda_id)) wkFallar_(MSG, 'PLAN'); return fn(p, t); };
  });
  /* el código y el lote quedan escritos tal cual, con sus ceros */
  var set = WK_ACCIONES['wk.inv.set'] || (typeof wkExtra_ === 'function' ? wkExtra_('acciones')['wk.inv.set'] : null);
  if (set) WK_ACCIONES['wk.inv.set'] = function (p, t) {
    var r = set(p, t); if (/^0|e/i.test(String(p.codigo || '')) || p.lote) wkConCandado_(function () { var f = wkFilas_('WK_Inventario').filter(function (x) { return x.id === r.item.id; })[0]; if (!f) return; f.codigo = wkCodigo_(p.codigo); f.lote = wkTxt_(p.lote, 30); pzCambia_('WK_Inventario', [f]); r.item = wkInvPub_(f); }); if (!p.id && r.item && r.item.stock) pzIguala_(wkTiendaDe_(wkExigirSesion_(t), p), [String(r.item.producto_id)]); return r;
  };
  var mov = WK_ACCIONES['wk.inv.mov'] || (typeof wkExtra_ === 'function' ? wkExtra_('acciones')['wk.inv.mov'] : null);
  if (mov) WK_ACCIONES['wk.inv.mov'] = function (p, t) { var r = mov(p, t); pzIguala_(wkTiendaDe_(wkExigirSesion_(t), p), [String(r.item.producto_id)]); return r; };
  if (typeof cambiarEstado_ === 'function') { var ce = cambiarEstado_; cambiarEstado_ = function (ped, to, u, actor, motivo) { ce(ped, to, u, actor, motivo); try { pzPedido_(ped.o, to, u); } catch (e) { console.warn('inventario del pedido: ' + e); } }; }
})();

pzAgrega_ = function (n, l) { l.forEach(function (o) { wkAgregar_(n, o); }); }; pzCambia_ = function (n, l) { l.forEach(function (f) { var o = Object.assign({}, f), i = o._fila; delete o._fila; wkActualizar_(n, i, o); }); };
/* ===== datos de la maqueta (negocios de ejemplo) ===== */
var DATOS = (function () {
// Maqueta de prueba con 8 negocios de ejemplo (fotos libres de Pexels, ver img/creditos.csv). Datos simulados: no tocan el servidor real.
/** Datos mínimos que imitan al servidor actual de La Wuaka (solo para pruebas). */
const ahora = () => new Date().toISOString();
const tabla = (c, filas) => ({ c, r: filas.map(o => c.map(k => o[k] === undefined ? '' : o[k])), t: filas.length, p: 1, n: filas.length });

const USUARIOS = {
  'tok-admin': { id: 'u1', rol: 'admin', nombre: 'Jorge Castro', email: 'admin@wuaki.co', telefono: '3000000001' },  // superadministrador
  'tok-gestor': { id: 'u2', rol: 'gestor', nombre: 'Marcela Ospino', email: 'gestion@wuaki.co', telefono: '3000000002' },  // administradora de la plataforma
  'tok-cli': { id: 'u4', rol: 'cliente', nombre: 'Ana Cliente', email: 'ana@correo.co', telefono: '3000000004' },
  'tok-domi': { id: 'u6', rol: 'repartidor', nombre: 'Carlos Domi', email: 'carlos@domi.co', telefono: '3000000006' },
  'tok-domi2': { id: 'u7', rol: 'repartidor', nombre: 'Luis Mejía', email: 'luis@domi.co', telefono: '3000000007' },
  'tok-domi3': { id: 'u8', rol: 'repartidor', nombre: 'Yeison Pérez', email: 'yeison@domi.co', telefono: '3000000008' },
  // Droguería con dos sedes: cada sede tiene su propio administrador (hasta que exista el selector de sucursal)
  'tok-esp-centro': { id: 'u20', rol: 'vendedor', cargo: 'dueno', tienda_id: 't20', nombre: 'Marlene Ortiz', email: 'centro@laesperanza.demo', telefono: '3000000020' },
  'tok-esp-flores': { id: 'u21', rol: 'vendedor', cargo: 'dueno', tienda_id: 't21', nombre: 'Andrés Pérez', email: 'flores@laesperanza.demo', telefono: '3000000021' },
  'tok-esp-dueno': { id: 'u30', rol: 'vendedor', cargo: 'dueno', tienda_id: 't20', nombre: 'Gloria Díaz', email: 'gloria@laesperanza.demo', telefono: '3000000030' },
  'tok-gloria-flores': { id: 'u30', rol: 'vendedor', cargo: 'dueno', tienda_id: 't21', nombre: 'Gloria Díaz', email: 'gloria@laesperanza.demo', telefono: '3000000030' },
  'tok-esp-caja': { id: 'u26', rol: 'vendedor', cargo: 'vendedor', tienda_id: 't20', nombre: 'Cajera Sofía', email: 'caja@laesperanza.demo', telefono: '3000000026' },
  'tok-piston': { id: 'u22', rol: 'vendedor', cargo: 'dueno', tienda_id: 't22', nombre: 'Mauricio Cerpa', email: 'mauricio@elpiston.demo', telefono: '3000000022' },
  'tok-chepe': { id: 'u23', rol: 'vendedor', cargo: 'dueno', tienda_id: 't23', nombre: 'Chepe', email: 'chepe@tienda.demo', telefono: '3000000023' },
  'tok-campana-1': { id: 'u51', rol: 'cliente', campana: 'c1', nombre: 'Campaña Laura Ejemplo', email: 'campana1@ejemplo.demo', telefono: '3000000051', municipio_id: 'm1' },
  'tok-campana-2': { id: 'u52', rol: 'cliente', campana: 'c2', nombre: 'Campaña Andrés Muestra', email: 'campana2@ejemplo.demo', telefono: '3000000052', municipio_id: 'm1' },
  'tok-mesera-billar': { id: 'u41', rol: 'vendedor', cargo: 'mesero', tienda_id: 't24', nombre: 'Kelly Mesera', email: 'kelly@dondekno.demo', telefono: '3000000041' },
  'tok-billar': { id: 'u24', rol: 'vendedor', cargo: 'dueno', tienda_id: 't24', nombre: 'Don Cano', email: 'cano@dondekno.demo', telefono: '3000000024' },
  'tok-esquina': { id: 'u25', rol: 'vendedor', cargo: 'dueno', tienda_id: 't25', nombre: 'Yesenia', email: 'yesenia@esquina.demo', telefono: '3000000025' },
  'tok-friorico': { id: 'u27', rol: 'vendedor', cargo: 'dueno', tienda_id: 't26', nombre: 'Camila', email: 'camila@friorico.demo', telefono: '3000000027' },
  'tok-rancho': { id: 'u29', rol: 'vendedor', cargo: 'dueno', tienda_id: 't28', nombre: 'Don Efraín', email: 'efrain@ranchocosteno.demo', telefono: '3000000029' },
  'tok-vibe': { id: 'u31', rol: 'vendedor', cargo: 'dueno', tienda_id: 't29', nombre: 'Sebastián Ruiz', email: 'sebastian@vibesmobile.demo', telefono: '3000000031' },
  'tok-mesero': { id: 'u40', rol: 'vendedor', cargo: 'mesero', tienda_id: 't28', nombre: 'Rosa Mesera', email: 'rosa@ranchocosteno.demo', telefono: '3000000040' },
  'tok-agua': { id: 'u60', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't30', nombre: "Nubia Rocío", email: 'agua@ejemplo.demo', telefono: '3000000060' },
  'tok-agua-adm': { id: 'u61', rol: 'vendedor', cargo: 'administrador', tienda_id: 't30', nombre: "Wilmer Administra", email: 'agua-adm@ejemplo.demo', telefono: '3000000061' },
  'tok-agua-caja': { id: 'u62', rol: 'vendedor', cargo: 'vendedor', puesto: "Vendedora de mostrador", tienda_id: 't30', nombre: "Yulis Ventas", email: 'agua-caja@ejemplo.demo', telefono: '3000000062' },
  'tok-agua-planta': { id: 'u63', rol: 'vendedor', cargo: 'vendedor', puesto: "Operario de planta", tienda_id: 't30', nombre: "Édgar Planta", email: 'agua-planta@ejemplo.demo', telefono: '3000000063' },
  'tok-tecni': { id: 'u66', rol: 'vendedor', cargo: 'dueno', tienda_id: 't31', nombre: "Óscar Sistemas", email: 'tecni@ejemplo.demo', telefono: '3000000066' },
  'tok-tecni-2': { id: 'u67', rol: 'vendedor', cargo: 'vendedor', puesto: "Técnica", tienda_id: 't31', nombre: "Diana Soporte", email: 'tecni-2@ejemplo.demo', telefono: '3000000067' },
  'tok-ruedas': { id: 'u70', rol: 'vendedor', cargo: 'dueno', puesto: "Director", tienda_id: 't32', nombre: "Profe Marcos", email: 'ruedas@ejemplo.demo', telefono: '3000000070' },
  'tok-ruedas-prof': { id: 'u71', rol: 'vendedor', cargo: 'vendedor', puesto: "Profesora", tienda_id: 't32', nombre: "Karina Entrenadora", email: 'ruedas-prof@ejemplo.demo', telefono: '3000000071' },
  'tok-ruedas-caja': { id: 'u72', rol: 'vendedor', cargo: 'vendedor', puesto: "Vendedor de mostrador", tienda_id: 't32', nombre: "Jhon Mostrador", email: 'ruedas-caja@ejemplo.demo', telefono: '3000000072' },
  'tok-luz': { id: 'u74', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't33', nombre: "Seño Luz", email: 'luz@ejemplo.demo', telefono: '3000000074' },
  'tok-manos': { id: 'u76', rol: 'vendedor', cargo: 'dueno', puesto: "Líder del grupo", tienda_id: 't34', nombre: "Marleidis", email: 'manos@ejemplo.demo', telefono: '3000000076' },
  'tok-manos-2': { id: 'u77', rol: 'vendedor', cargo: 'vendedor', puesto: "Artesana", tienda_id: 't34', nombre: "Yaneth Artesana", email: 'manos-2@ejemplo.demo', telefono: '3000000077' },
  'tok-profe': { id: 'u79', rol: 'vendedor', cargo: 'dueno', tienda_id: 't35', nombre: "Profe Julián", email: 'profe@ejemplo.demo', telefono: '3000000079' },
  'tok-tambor': { id: 'u81', rol: 'vendedor', cargo: 'dueno', puesto: "Directora", tienda_id: 't36', nombre: "Maestra Delfina", email: 'tambor@ejemplo.demo', telefono: '3000000081' },
  'tok-tambor-prof': { id: 'u82', rol: 'vendedor', cargo: 'vendedor', puesto: "Profesor", tienda_id: 't36', nombre: "Rafa Tamborero", email: 'tambor-prof@ejemplo.demo', telefono: '3000000082' },
  'tok-artes': { id: 'u84', rol: 'vendedor', cargo: 'dueno', tienda_id: 't37', nombre: "Camilo Produce", email: 'artes@ejemplo.demo', telefono: '3000000084' },
  'tok-artes-prof': { id: 'u85', rol: 'vendedor', cargo: 'vendedor', puesto: "Profesora", tienda_id: 't37', nombre: "Sara Audiovisual", email: 'artes-prof@ejemplo.demo', telefono: '3000000085' },
  'tok-maderas': { id: 'u87', rol: 'vendedor', cargo: 'dueno', tienda_id: 't38', nombre: "Don Álvaro", email: 'maderas@ejemplo.demo', telefono: '3000000087' },
  'tok-maderas-2': { id: 'u88', rol: 'vendedor', cargo: 'vendedor', puesto: "Carpintero", tienda_id: 't38', nombre: "Jairo Carpintero", email: 'maderas-2@ejemplo.demo', telefono: '3000000088' },
  'tok-agua-domi': { id: 'u64', rol: 'repartidor', nombre: 'Chela Reparto', email: 'reparto@ejemplo.demo', telefono: '3000000064' },
  'tok-pasitos': { id: 'u94', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't39', nombre: "Milena Pasitos", email: 'pasitos@ejemplo.demo', telefono: '3000000094' },
  'tok-pasitos-2': { id: 'u95', rol: 'vendedor', cargo: 'vendedor', puesto: "Vendedora", tienda_id: 't39', nombre: "Kelis Vende", email: 'pasitos-2@ejemplo.demo', telefono: '3000000095' },
  'tok-firme': { id: 'u96', rol: 'vendedor', cargo: 'dueno', tienda_id: 't40', nombre: "Don Rafael", email: 'firme@ejemplo.demo', telefono: '3000000096' },
  'tok-firme-2': { id: 'u97', rol: 'vendedor', cargo: 'vendedor', puesto: "Vendedora y bodega", tienda_id: 't40', nombre: "Dayana Bodega", email: 'firme-2@ejemplo.demo', telefono: '3000000097' },
  'tok-closet': { id: 'u98', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't41', nombre: "Yuranis Clóset", email: 'closet@ejemplo.demo', telefono: '3000000098' },
  'tok-closet-2': { id: 'u99', rol: 'vendedor', cargo: 'vendedor', puesto: "Vendedor", tienda_id: 't41', nombre: "Brayan Vende", email: 'closet-2@ejemplo.demo', telefono: '3000000099' },
  'tok-gym': { id: 'u100', rol: 'vendedor', cargo: 'dueno', puesto: "Dueño y entrenador", tienda_id: 't42', nombre: "Marlon Fuerza", email: 'gym@ejemplo.demo', telefono: '3000000100' },
  'tok-gym-prof': { id: 'u101', rol: 'vendedor', cargo: 'vendedor', puesto: "Profesora de rumba", tienda_id: 't42', nombre: "Yesenia Ritmo", email: 'gym-prof@ejemplo.demo', telefono: '3000000101' },
  'tok-brasero': { id: 'u102', rol: 'vendedor', cargo: 'dueno', tienda_id: 't43', nombre: "Nacho Brasero", email: 'brasero@ejemplo.demo', telefono: '3000000102' },
  'tok-brasero-2': { id: 'u103', rol: 'vendedor', cargo: 'vendedor', puesto: "Parrilla y pedidos", tienda_id: 't43', nombre: "Luisa Pedidos", email: 'brasero-2@ejemplo.demo', telefono: '3000000103' },
  'tok-casa': { id: 'u104', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't44', nombre: "Doña Mercedes", email: 'casa@ejemplo.demo', telefono: '3000000104' },
  'tok-casa-cob': { id: 'u105', rol: 'vendedor', cargo: 'vendedor', puesto: "Cobrador", tienda_id: 't44', nombre: "Wílmer Cobra", email: 'casa-cob@ejemplo.demo', telefono: '3000000105' },
  'tok-tablero': { id: 'u106', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't45', nombre: "Rocío Tablero", email: 'tablero@ejemplo.demo', telefono: '3000000106' },
  'tok-tablero-2': { id: 'u107', rol: 'vendedor', cargo: 'vendedor', puesto: "Impresiones", tienda_id: 't45', nombre: "Andrés Copias", email: 'tablero-2@ejemplo.demo', telefono: '3000000107' },
  'tok-via': { id: 'u108', rol: 'vendedor', cargo: 'dueno', puesto: "Dueño", tienda_id: 't46', nombre: "Capitán Eliécer", email: 'via@ejemplo.demo', telefono: '3000000108' },
  'tok-via-2': { id: 'u109', rol: 'vendedor', cargo: 'vendedor', puesto: "Reservas", tienda_id: 't46', nombre: "Tatiana Tiquetes", email: 'via-2@ejemplo.demo', telefono: '3000000109' },
  'tok-carga': { id: 'u110', rol: 'vendedor', cargo: 'dueno', puesto: "Dueño y motorista", tienda_id: 't47', nombre: "Don Abel Puerto", email: 'carga@ejemplo.demo', telefono: '3000000110' },
  'tok-carga-2': { id: 'u111', rol: 'vendedor', cargo: 'vendedor', puesto: "Reservas y carga", tienda_id: 't47', nombre: "Keiner Bodega", email: 'carga-2@ejemplo.demo', telefono: '3000000111' },
  'tok-volt': { id: 'u112', rol: 'vendedor', cargo: 'dueno', puesto: "Dueño y técnico", tienda_id: 't48', nombre: "Joel", email: 'volt@ejemplo.demo', telefono: '3000000112' },
  'tok-volt-2': { id: 'u113', rol: 'vendedor', cargo: 'vendedor', puesto: "Técnica en refrigeración", tienda_id: 't48', nombre: "Darwin Técnica", email: 'volt-2@ejemplo.demo', telefono: '3000000113' },
  'tok-yunque': { id: 'u114', rol: 'vendedor', cargo: 'dueno', tienda_id: 't49', nombre: "Don Fermín", email: 'yunque@ejemplo.demo', telefono: '3000000114' },
  'tok-yunque-2': { id: 'u115', rol: 'vendedor', cargo: 'vendedor', puesto: "Mostrador y bodega", tienda_id: 't49', nombre: "Lina Mostrador", email: 'yunque-2@ejemplo.demo', telefono: '3000000115' },
  'tok-novilla': { id: 'u116', rol: 'vendedor', cargo: 'dueno', tienda_id: 't50', nombre: "Don Chucho", email: 'novilla@ejemplo.demo', telefono: '3000000116' },
  'tok-novilla-2': { id: 'u117', rol: 'vendedor', cargo: 'vendedor', puesto: "Carnicero", tienda_id: 't50', nombre: "Edwin Cortes", email: 'novilla-2@ejemplo.demo', telefono: '3000000117' },
  'tok-trigo': { id: 'u118', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't51', nombre: "Señora Amparo", email: 'trigo@ejemplo.demo', telefono: '3000000118' },
  'tok-trigo-2': { id: 'u119', rol: 'vendedor', cargo: 'vendedor', puesto: "Vitrina y caja", tienda_id: 't51', nombre: "Yuli Vitrina", email: 'trigo-2@ejemplo.demo', telefono: '3000000119' },
  'tok-navaja': { id: 'u120', rol: 'vendedor', cargo: 'dueno', puesto: "Barbero", tienda_id: 't52', nombre: "Stiven Navaja", email: 'navaja@ejemplo.demo', telefono: '3000000120' },
  'tok-navaja-2': { id: 'u121', rol: 'vendedor', cargo: 'vendedor', puesto: "Estilista · Reservas", tienda_id: 't52', nombre: "Paola Color", email: 'navaja-2@ejemplo.demo', telefono: '3000000121' },
  'tok-posada': { id: 'u122', rol: 'vendedor', cargo: 'dueno', puesto: "Dueña", tienda_id: 't53', nombre: "Doña Ester", email: 'posada@ejemplo.demo', telefono: '3000000122' },
  'tok-posada-2': { id: 'u123', rol: 'vendedor', cargo: 'vendedor', puesto: "Recepción y reservas", tienda_id: 't53', nombre: "Iván Recepción", email: 'posada-2@ejemplo.demo', telefono: '3000000123' },
  'tok-nidia': { id: 'u124', rol: 'cliente', nombre: "Nidia Pérez", email: 'nidia@ejemplo.demo', telefono: '3000000124' },
  'tok-elkin': { id: 'u125', rol: 'cliente', nombre: "Elkin Rivera", email: 'elkin@ejemplo.demo', telefono: '3000000125' },
  'tok-jac': { id: 'u130', rol: 'cliente', junta: 'j1', cargojac: 'presidente', nombre: "Yamile Beleño", email: 'jac@ejemplo.demo', telefono: '3000000130' },
  'tok-jac-sec': { id: 'u131', rol: 'cliente', junta: 'j1', cargojac: 'secretaria', nombre: "Katia Ospino", email: 'jac-sec@ejemplo.demo', telefono: '3000000131' },
  'tok-jac-tes': { id: 'u132', rol: 'cliente', junta: 'j1', cargojac: 'tesorera', nombre: "Tomás Rangel", email: 'jac-tes@ejemplo.demo', telefono: '3000000132' },
  'tok-jac-fis': { id: 'u133', rol: 'cliente', junta: 'j1', cargojac: 'fiscal', nombre: "Nubia Medrano", email: 'jac-fis@ejemplo.demo', telefono: '3000000133' },
  'tok-jac-cerro': { id: 'u134', rol: 'cliente', junta: 'j2', cargojac: 'presidente', nombre: "Hernando Vides", email: 'jac-cerro@ejemplo.demo', telefono: '3000000134' },
  'tok-jac-papayal': { id: 'u135', rol: 'cliente', junta: 'j3', cargojac: 'presidente', nombre: "Marlenis Ospino", email: 'jac-papayal@ejemplo.demo', telefono: '3000000135' },
  'tok-jac-playitas': { id: 'u136', rol: 'cliente', junta: 'j4', cargojac: 'presidente', nombre: "Néstor Medrano", email: 'jac-playitas@ejemplo.demo', telefono: '3000000136' },
  'tok-jac-varal': { id: 'u137', rol: 'cliente', junta: 'j5', cargojac: 'presidente', nombre: "Osiris Navarro", email: 'jac-varal@ejemplo.demo', telefono: '3000000137' },
  'tok-cosecha': { id: 'u28', rol: 'vendedor', cargo: 'dueno', tienda_id: 't27', nombre: 'Don Hernando', email: 'hernando@lacosecha.demo', telefono: '3000000028' }
};
const IMG = n => 'https://img.wuaka.test/' + n + '.webp';
var TA618 = {"p391": "0-3 m,3-6 m,6-12 m", "p392": "0-3 m,3-6 m,6-12 m", "p393": "0-3 m,3-6 m", "p396": "0-12 m,1-3 años", "p394": "4,6,8,10,12", "p395": "4,6,8,10,12", "p399": "4,6,8,10,12", "p401": "16,17,18", "p402": "26,28,30,32,34,36,38,40,42", "p403": "36,37,38,39,40,41,42,43", "p404": "38,39,40,41,42,43,44", "p405": "38,39,40,41,42,43,44", "p410": "38,39,40,41,42,43", "p406": "34,35,36,37,38,39", "p407": "34,35,36,37,38,39", "p408": "34,35,36,37,38,39", "p409": "35,36,37,38,39,40,41,42", "p411": "S,M,L,XL", "p412": "6,8,10,12,14,28,30,32,34", "p413": "S,M,L,XL", "p419": "S,M,L,XL", "p414": "S,M,L,XL", "p415": "S,M,L,XL", "p416": "S,M,L,XL", "p418": "4,6,8,10,12", "p417": "4,6,8,10,12"}, GR618 = {"p201": "fiebre", "p202": "higiene", "p203": "heridas", "p211": "higiene", "p212": "vitaminas", "p213": "control", "p221": "llantas", "p222": "arrastre", "p223": "seguridad", "p224": "servicio", "p231": "granos", "p232": "fresco", "p233": "fresco", "p234": "granos", "p271": "fruta", "p272": "verdura", "p273": "verdura", "p274": "verdura", "p291": "celulares", "p292": "audio", "p293": "carga", "p294": "proteccion", "p295": "servicio", "p296": "servicio", "p321": "patines", "p322": "patines", "p323": "uniforme", "p324": "proteccion", "p325": "patines", "p391": "bebe", "p392": "bebe", "p393": "bebe", "p396": "bebe", "p398": "bebe", "p397": "accesorio", "p394": "nino", "p395": "nina", "p399": "nino", "p401": "bebe", "p402": "ninos", "p403": "hombre", "p404": "hombre", "p405": "hombre", "p410": "hombre", "p406": "mujer", "p407": "mujer", "p408": "mujer", "p409": "mujer", "p411": "hombre", "p412": "hombre", "p413": "hombre", "p419": "hombre", "p414": "mujer", "p415": "mujer", "p416": "mujer", "p418": "ninos", "p417": "ninos", "p204": "heridas", "p205": "heridas", "p206": "higiene", "p207": "vitaminas", "p208": "control", "p214": "heridas", "p215": "higiene", "p216": "fiebre", "p217": "heridas", "p225": "frenos", "p275": "fruta", "p276": "fruta", "p277": "verdura", "p297": "audio", "p298": "audio", "p235": "fresco", "p236": "fresco", "p237": "bebida", "pg401": "plan", "pg402": "plan", "pg403": "plan", "pg404": "clase", "pg405": "clase", "pg406": "clase", "p431": "combo", "p432": "combo", "p433": "combo", "p434": "chorizo", "p435": "porcion", "p436": "chorizo", "p437": "bebida", "p438": "bebida", "p439": "bebida", "p440": "bebida", "cr441": "cocina", "cr442": "cocina", "cr443": "alcoba", "cr444": "alcoba", "cr445": "bano", "cr446": "bano", "rv451": "servicio", "rv452": "servicio", "p453": "escolar", "p454": "escolar", "p455": "oficina", "p456": "escolar", "p457": "oficina", "rv461": "viaje", "rv462": "viaje", "rv463": "viaje", "rv464": "viaje", "rv465": "viaje", "rv466": "encomienda", "rv471": "carga", "rv472": "carga", "rv473": "carga", "pg481": "aire", "pg482": "aire", "pg483": "electrico", "pg484": "fabrica", "pg485": "fabrica", "pg486": "fabrica", "p491": "herramienta", "p492": "herramienta", "p493": "herramienta", "p494": "pintura", "p495": "tornilleria", "p501": "res", "p502": "res", "p503": "res", "p504": "cerdo", "p505": "cerdo", "p511": "pan", "p512": "pan", "p513": "hojaldre", "p514": "hojaldre", "p515": "dulce", "p516": "bebida", "rv521": "corte", "rv522": "corte", "rv523": "corte", "rv524": "peinado", "rv525": "peinado", "rv531": "habitacion", "rv532": "habitacion", "rv533": "habitacion", "rv534": "habitacion"};
const TIENDAS = [
  { id: 't20', nombre: 'Droguería La Esperanza · Sede Centro', rubro: 'Farmacia', portada: IMG('botiquin'), descripcion: 'Sede principal. Medicamentos de venta libre, cuidado personal y equipos de salud.', direccion: 'Calle Real # 4-12, Barranco de Loba', horario: 'Abierto hasta las 9 p. m.', rating: 4.8, rating_n: 31, tiempo_prep: 10 },
  { id: 't21', nombre: 'Droguería La Esperanza · Sede Las Flores', rubro: 'Farmacia', portada: IMG('tensiometro'), descripcion: 'Segunda sede, con su propio inventario y su propio administrador.', direccion: 'Barrio Las Flores, Cra. 2 # 9-30', horario: 'Abierto hasta las 8 p. m.', rating: 4.7, rating_n: 14, tiempo_prep: 10 },
  { id: 't22', nombre: 'MotoRepuestos y Taller El Pistón', rubro: 'Ferretería', portada: IMG('llanta-moto'), descripcion: 'Repuestos para moto y taller: mantenimiento, cambio de aceite, frenos y kit de arrastre.', direccion: 'Calle Principal, San Martín de Loba', horario: 'Abierto hasta las 6 p. m.', rating: 4.6, rating_n: 22, tiempo_prep: 45 },
  { id: 't23', nombre: 'Tienda Donde Chepe', rubro: 'Comercio', portada: IMG('huevos'), descripcion: 'La tienda del barrio: granos, huevos, pan del día y lo de la casa.', direccion: 'Barrio Abajo, Calle 6 # 3-18', horario: 'Abierto hasta las 10 p. m.', rating: 4.9, rating_n: 57, tiempo_prep: 15 },
  { id: 't24', nombre: 'Billares Donde Kno', rubro: 'Billares', portada: IMG('mesa-pool'), descripcion: '6 mesas: 4 de pool y 2 de tres bandas. Tinto y gaseosa en la mesa.', direccion: 'Plaza principal, local 3', horario: 'Abierto hasta la medianoche', rating: 4.5, rating_n: 18, tiempo_prep: 5 },
  { id: 't25', nombre: 'Comidas Rápidas La Esquina del Sabor', rubro: 'Gastronomía', portada: IMG('hamburguesa'), descripcion: 'Hamburguesas, perros, salchipapas y jugos naturales. Domicilio y para llevar.', direccion: 'Esquina del parque, Hatillo de Loba', horario: 'Abierto de 5 p. m. a 11 p. m.', rating: 4.8, rating_n: 64, tiempo_prep: 25 },
  { id: 't26', nombre: 'La Estación · Coctelería y bebidas frías', rubro: 'Gastronomía', portada: IMG('postre-vaso'), descripcion: 'Malteadas, batidos, frappés y postres en vaso.', direccion: 'Calle del Comercio # 5-40, San Martín de Loba', horario: 'Abierto hasta las 10 p. m.', rating: 4.9, rating_n: 40, tiempo_prep: 12 },
  { id: 't27', nombre: 'Súper Fruver La Cosecha', rubro: 'Comercio', portada: IMG('canasta-frutas'), descripcion: 'Frutas y verduras frescas de la región, todos los días.', direccion: 'Mercado municipal, puesto 12, Hatillo de Loba', horario: 'Abierto hasta las 7 p. m.', rating: 4.7, rating_n: 29, tiempo_prep: 20 },
  { id: 't28', nombre: 'Restaurante Rancho Costeño', rubro: 'Gastronomía', portada: IMG('mojarra-frita'), descripcion: 'Comida costeña al fogón: mojarra frita, sancocho y carne asada. Mesas al aire libre.', direccion: 'Calle del Puerto, San Martín de Loba', horario: 'Abierto de 11 a. m. a 9 p. m.', rating: 4.9, rating_n: 48, tiempo_prep: 30 },
  { id: 't29', nombre: 'Vibes Mobile · Celulares y accesorios', rubro: 'Comercio', portada: IMG('tecnico-microscopio'), descripcion: 'Tu amigo experto en tecnología. Venta y reparación de celulares, accesorios y soporte técnico. Soluciones reales, sin engaños: buena vibra, honestidad y confianza.', direccion: 'Calle del Comercio # 6-15, Hatillo de Loba', horario: 'Abierto hasta las 8 p. m.', rating: 4.8, rating_n: 36, tiempo_prep: 20 },
  { id: 't30', nombre: "Aguas del Rocío", rubro: 'Comercio', portada: IMG('agua-paca'), descripcion: "Agua potable tratada en bolsa. Venta por bolsa, por paca y al por mayor para tiendas, con reparto propio.", direccion: "Hatillo de Loba (dirección de ejemplo)", horario: "Abierto de 6 a. m. a 6 p. m.", rating: 4.8, rating_n: 26, tiempo_prep: 15, agenda: '', planta: true },
  { id: 't31', nombre: "TecniSistemas Loba", rubro: 'Servicios', portada: IMG('tec-portatil'), descripcion: "Soporte técnico, diagnóstico y mantenimiento de computadores, portátiles e impresoras Epson. En el taller o en tu casa.", direccion: "Calle Real, Barranco de Loba (ejemplo)", horario: "Abierto de 8 a. m. a 6 p. m.", rating: 4.7, rating_n: 19, tiempo_prep: 0, agenda: 'servicios' },
  { id: 't32', nombre: "Academia de Patinaje Sobre Ruedas", rubro: 'Deporte', portada: IMG('pat-grupo'), descripcion: "Clases y prácticas en el patinódromo por categorías, y tienda de patines, uniformes y protección.", direccion: "Patinódromo municipal, San Martín de Loba (ejemplo)", horario: "Clases de lunes a sábado", rating: 4.9, rating_n: 34, tiempo_prep: 30, agenda: 'clases' },
  { id: 't33', nombre: "Refuerzo Escolar Seño Luz", rubro: 'Educación', portada: IMG('ref-cuadernos'), descripcion: "Refuerzo de primaria en casa, con una normalista superior. Grupos pequeños y tareas dirigidas.", direccion: "Barrio Arriba, Barranco de Loba (ejemplo)", horario: "Lunes a viernes, 2 a 6 p. m.", rating: 4.9, rating_n: 17, tiempo_prep: 0, agenda: 'clases' },
  { id: 't34', nombre: "Manos de Loba · Bisutería artesanal", rubro: 'Artesanías', portada: IMG('man-tejido'), descripcion: "Grupo de emprendedoras que teje manillas, collares y aretes a mano. Piezas únicas y por encargo.", direccion: "Casa de la Cultura, Barranco de Loba (ejemplo)", horario: "Abierto de 9 a. m. a 5 p. m.", rating: 4.8, rating_n: 22, tiempo_prep: 20, agenda: '' },
  { id: 't35', nombre: "ProfeSistemas · Clases particulares", rubro: 'Educación', portada: IMG('sis-excel'), descripcion: "Clases particulares de sistemas: ofimática, sistema operativo, ensamble y mantenimiento de computadores.", direccion: "Hatillo de Loba (ejemplo)", horario: "Con cita, todos los días", rating: 4.8, rating_n: 12, tiempo_prep: 0, agenda: 'clases' },
  { id: 't36', nombre: "Academia Sociocultural Tambor y Río", rubro: 'Educación', portada: IMG('cul-danza'), descripcion: "Danza, baile, baile cantado, música y percusión del territorio, para niños, jóvenes y adultos.", direccion: "Barranco de Loba (ejemplo)", horario: "Clases de lunes a sábado", rating: 4.9, rating_n: 28, tiempo_prep: 0, agenda: 'clases' },
  { id: 't37', nombre: "Academia Creativa Cuatro Artes", rubro: 'Educación', portada: IMG('pro-musical'), descripcion: "Producción gráfica, literaria, musical y audiovisual. Se aprende haciendo un proyecto propio.", direccion: "San Martín de Loba (ejemplo)", horario: "Clases de martes a sábado", rating: 4.8, rating_n: 15, tiempo_prep: 0, agenda: 'clases' },
  { id: 't38', nombre: "Maderas del Río · Muebles a la medida", rubro: 'Muebles', portada: IMG('mue-closet'), descripcion: "Clósets, armarios, repisas y bibliotecas hechos a la medida, con visita para tomar medidas.", direccion: "Vía al puerto, Barranco de Loba (ejemplo)", horario: "Abierto de 7 a. m. a 5 p. m.", rating: 4.9, rating_n: 21, tiempo_prep: 0, agenda: 'medida' },
  { id: 't39', nombre: "Pasitos · Bebés, niñas y niños", rubro: 'Bebés y niños', portada: IMG('beb-tienda'), descripcion: "Ropa y accesorios para bebés, niñas y niños: conjuntos, pijamas, zapaticos, cobijas y peluches.", direccion: "Calle del Comercio, Barranco de Loba (ejemplo)", horario: "Abierto de 8 a. m. a 7 p. m.", rating: 4.9, rating_n: 18, tiempo_prep: 15, agenda: '' },
  { id: 't40', nombre: "Paso Firme · Calzado para toda la familia", rubro: 'Calzado', portada: IMG('cal-estante'), descripcion: "Solo calzado: desde el primer zapatico hasta la talla 44. Tenis, sandalias, botas y zapatos formales.", direccion: "Parque principal, San Martín de Loba (ejemplo)", horario: "Abierto de 8 a. m. a 7 p. m.", rating: 4.8, rating_n: 27, tiempo_prep: 15, agenda: '' },
  { id: 't41', nombre: "Clóset Caribe · Ropa para toda la familia", rubro: 'Ropa', portada: IMG('rop-perchero'), descripcion: "Ropa para todas las edades: camisetas, jeans, vestidos y camisas para mujer, hombre, niñas y niños.", direccion: "Calle Real, Hatillo de Loba (ejemplo)", horario: "Abierto de 8 a. m. a 8 p. m.", rating: 4.8, rating_n: 31, tiempo_prep: 15, agenda: '' },
  { id: 't42', nombre: "Fuerza Ribereña · Gimnasio", rubro: 'Gimnasio', portada: IMG('gym-sala'), descripcion: "Sala de pesas, clases en grupo y plan de entrenamiento. Pagas por mes, quincena o día.", direccion: "Calle 10, San Martín de Loba (ejemplo)", horario: "Abierto de 5 a. m. a 9 p. m.", rating: 4.9, rating_n: 36, tiempo_prep: 0, agenda: 'clases' },
  { id: 't43', nombre: "El Brasero · Chorizos artesanales", rubro: 'Gastronomía', portada: IMG('cho-carbon'), descripcion: "Chorizo artesanal al carbón, en combo con papa, yuca o bollo limpio.", direccion: "Parque principal, San Martín de Loba (ejemplo)", horario: "Abierto de 4 p. m. a 11 p. m.", rating: 4.9, rating_n: 58, tiempo_prep: 15, agenda: '' },
  { id: 't44', nombre: "Casa Cumplida · Hogar a crédito", rubro: 'Hogar a crédito', portada: IMG('cre-ollas'), descripcion: "Ollas, cobijas, sábanas y cosas para la casa. Te las llevas hoy y las pagas por cuotas, con cobro en tu puerta.", direccion: "Barrio Centro, San Martín de Loba (ejemplo)", horario: "Abierto de 8 a. m. a 6 p. m.", rating: 4.7, rating_n: 41, tiempo_prep: 0, agenda: '' },
  { id: 't45', nombre: "El Tablero · Papelería e impresiones", rubro: 'Papelería', portada: IMG('pap-colores'), descripcion: "Útiles escolares, impresiones a color y en blanco y negro, copias, escaneo y anillado.", direccion: "Frente al colegio, Barranco de Loba (ejemplo)", horario: "Abierto de 7 a. m. a 7 p. m.", rating: 4.8, rating_n: 33, tiempo_prep: 10, agenda: '' },
  { id: 't46', nombre: "Vía Loba · Viajes", rubro: 'Viajes y carga', portada: IMG('via-amanecer'), descripcion: "Viajes a Bucaramanga, Bogotá, Barranquilla, Cartagena y Santa Marta, dos veces por semana. También encomiendas.", direccion: "Terminal, San Martín de Loba (ejemplo)", horario: "Oficina de 6 a. m. a 6 p. m.", rating: 4.8, rating_n: 47, tiempo_prep: 0, agenda: '' },
  { id: 't47', nombre: "El Baluarte · Carga por el río", rubro: 'Viajes y carga', portada: IMG('rio-carga'), descripcion: "Johnson de carga entre El Banco, San Martín y Chimí. Bultos, mercado, materiales y trasteos.", direccion: "Puerto principal, San Martín de Loba (ejemplo)", horario: "Zarpamos de 6 a. m. a 4 p. m.", rating: 4.8, rating_n: 29, tiempo_prep: 0, agenda: '' },
  { id: 't48', nombre: "Iron Volt · Electricidad y aires", rubro: 'Servicios', portada: IMG('vol-tablero'), descripcion: "Aire acondicionado, instalaciones eléctricas, y fabricación de elevadores, estabilizadores y protectores de voltaje.", direccion: "San Martín de Loba (dirección de ejemplo)", horario: "Abierto de 7 a. m. a 6 p. m.", rating: 4.9, rating_n: 38, tiempo_prep: 0, agenda: 'servicios' },
  { id: 't49', nombre: "El Yunque · Ferretería", rubro: 'Ferretería', portada: IMG('fer-herramientas'), descripcion: "Herramientas, pinturas, tornillería y lo que hace falta para la obra o el arreglo de la casa.", direccion: "Calle del Puerto, Hatillo de Loba (ejemplo)", horario: "Abierto de 7 a. m. a 6 p. m.", rating: 4.8, rating_n: 44, tiempo_prep: 20, agenda: '' },
  { id: 't50', nombre: "La Novilla · Carnes", rubro: 'Carnicería', portada: IMG('car-corte'), descripcion: "Res y cerdo por libra, cortados como los pides y empacados para llevar.", direccion: "Mercado público, Barranco de Loba (ejemplo)", horario: "Abierto de 5 a. m. a 1 p. m.", rating: 4.8, rating_n: 52, tiempo_prep: 15, agenda: '' },
  { id: 't51', nombre: "Trigo y Río · Panadería", rubro: 'Panadería', portada: IMG('pan-vitrina'), descripcion: "Pan caliente desde la madrugada, hojaldres, tortas por encargo y café.", direccion: "Calle Real, San Martín de Loba (ejemplo)", horario: "Abierto de 5 a. m. a 9 p. m.", rating: 4.9, rating_n: 63, tiempo_prep: 10, agenda: '' },
  { id: 't52', nombre: "Navaja & Peine · Barbería y peluquería", rubro: 'Belleza', portada: IMG('pel-local'), descripcion: "Cortes, barba, peinados y color. Separas la hora y llegas sin hacer fila.", direccion: "Calle del Comercio, Barranco de Loba (ejemplo)", horario: "Abierto de 9 a. m. a 8 p. m.", rating: 4.9, rating_n: 49, tiempo_prep: 0, agenda: '' },
  { id: 't53', nombre: "Posada La Atarraya · Hotel", rubro: 'Hoteles', portada: IMG('hot-madera'), descripcion: "Habitaciones frescas a una cuadra del río, con aire o ventilador, wifi y desayuno.", direccion: "Frente al río, Hatillo de Loba (ejemplo)", horario: "Recepción las 24 horas", rating: 4.8, rating_n: 40, tiempo_prep: 0, agenda: '' }
].map(t => Object.assign({ abierta: true, logo: '', municipio_id: 'm1', estado: 'publicada', demo: true }, t, { logo: IMG('logo-' + {"t20": "esperanza", "t21": "esperanza", "t22": "piston", "t23": "chepe", "t24": "dondekno", "t25": "esquina", "t26": "estacion", "t27": "cosecha", "t28": "rancho", "t29": "vibes", "t30": "t30", "t31": "t31", "t32": "t32", "t33": "t33", "t34": "t34", "t35": "t35", "t36": "t36", "t37": "t37", "t38": "t38", "t39": "t39", "t40": "t40", "t41": "t41", "t42": "t42", "t43": "t43", "t44": "t44", "t45": "t45", "t46": "t46", "t47": "t47", "t48": "t48", "t49": "t49", "t50": "t50", "t51": "t51", "t52": "t52", "t53": "t53"}[t.id]) }));
const MUN_DE = { t20: 'm1', t21: 'm1', t23: 'm1', t24: 'm1', t22: 'm2', t26: 'm2', t28: 'm2', t29: 'm2', t25: 'm3', t27: 'm3', t30: 'm3', t31: 'm1', t32: 'm2', t33: 'm1', t34: 'm1', t35: 'm3', t36: 'm1', t37: 'm2', t38: 'm1', t39: 'm1', t40: 'm2', t41: 'm3', t42: 'm2', t43: 'm2', t44: 'm2', t45: 'm1', t46: 'm2', t47: 'm2', t48: 'm2', t49: 'm3', t50: 'm1', t51: 'm2', t52: 'm1', t53: 'm3' };
TIENDAS.forEach(t => { t.municipio_id = MUN_DE[t.id] || t.municipio_id; });
const MUNS = [{ id: 'm1', nombre: 'Barranco de Loba' }, { id: 'm2', nombre: 'San Martín de Loba' }, { id: 'm3', nombre: 'Hatillo de Loba' }];
const LOCS = [
  { id: 'l1', nombre: 'Barranco de Loba', municipio_id: 'm1', centro: '8.9486,-74.1053', radio_km: 8, activo: true },
  { id: 'l2', nombre: 'San Martín de Loba', municipio_id: 'm2', centro: '8.9436,-74.0417', radio_km: 8, activo: true },
  { id: 'l3', nombre: 'Chimí', municipio_id: 'm2', centro: '8.9100,-73.9900', radio_km: 5, activo: true },
  { id: 'l4', nombre: 'Hatillo de Loba', municipio_id: 'm3', centro: '8.9586,-74.0808', radio_km: 8, activo: true }
];
const munDeTienda = id => { const t = TIENDAS.find(x => x.id === id); return t ? t.municipio_id : ''; };
// búsqueda: sin tildes, sin plurales, con sinónimos del pueblo
const quitaTildes = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const PARADAS = ['de', 'la', 'el', 'los', 'las', 'con', 'para', 'y', 'en', 'un', 'una', 'por', 'del'];
const SINONIMOS = { hamburguesa: ['hamburgues', 'burger', 'hamburges'], medicina: ['medicament', 'drogueria', 'farmacia', 'pastilla', 'tableta', 'botiquin', 'salud'], celular: ['celular', 'telefono', 'movil', 'smartphone', 'forro', 'cargador', 'pantalla'], billar: ['billar', 'pool', 'carambola', 'mesa'], gaseosa: ['gaseosa', 'bebida', 'refresco'], helado: ['helado', 'malteada', 'postre', 'batido'], pescado: ['pescado', 'mojarra', 'bocachico'], moto: ['moto', 'llanta', 'repuesto', 'aceite', 'taller'] };
const raiz = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w;
function gruposQ(q) {
  return quitaTildes(q).split(/[^a-z0-9ñ]+/).filter(w => w && !PARADAS.includes(w)).map(w => {
    const r = raiz(w); const g = [r];
    Object.keys(SINONIMOS).forEach(k => { if (raiz(k) === r || SINONIMOS[k].some(x => x === r || r.startsWith(x))) g.push(raiz(k), ...SINONIMOS[k]); });
    return g;
  });
}
function coincide(texto, grupos) { const t = quitaTildes(texto); return grupos.every(g => g.some(x => t.includes(x))); }
// [id, nombre, precio, precio_antes, foto, tienda, categoría, vendidos, existencias, descripción]
const PRODUCTOS = [
  ['p201', 'Termómetro digital', 18000, 22000, 'termometro-digital', 't20', 'c5', 35, 9, 'Lectura en 60 segundos, punta flexible.'],
  ['p202', 'Tapabocas desechables caja x 50', 12000, 0, 'tapabocas', 't20', 'c5', 48, 40, 'Tres capas, con elástico.'],
  ['p203', 'Botiquín básico de primeros auxilios', 45000, 52000, 'botiquin', 't20', 'c5', 12, 6, 'Gasas, curitas, vendas, esparadrapo y tijeras.'],
  ['p211', 'Gel antibacterial 500 ml', 9500, 0, 'gel-antibacterial', 't21', 'c5', 30, 25, 'Alcohol al 70 %, con dosificador.'],
  ['p212', 'Vitamina C x 100 tabletas', 24000, 28000, 'vitaminas', 't21', 'c5', 19, 14, 'Suplemento de venta libre.'],
  ['p213', 'Tensiómetro digital de brazo', 115000, 0, 'tensiometro', 't21', 'c5', 7, 3, 'Brazalete ajustable y memoria de lecturas.'],
  ['p221', 'Llanta trasera 90/90-18', 115000, 128000, 'llanta-moto', 't22', 'c6', 16, 8, 'Para uso urbano y destapado.'],
  ['p222', 'Kit de arrastre (cadena, piñón y corona)', 98000, 0, 'kit-arrastre', 't22', 'c6', 11, 5, 'Incluye la instalación en el taller.'],
  ['p223', 'Casco abierto con visera', 145000, 0, 'casco', 't22', 'c6', 9, 4, 'Certificado, tallas M, L y XL.'],
  ['p224', 'Mantenimiento general de la moto (servicio)', 35000, 0, 'mantenimiento-moto', 't22', 'c6', 26, 0, 'Revisión de frenos, cadena, luces y ajuste general. Mano de obra.'],
  ['p231', 'Arroz blanco 500 g', 3200, 0, 'arroz', 't23', 'c1', 80, 60, ''],
  ['p232', 'Huevos AA cubeta x 30', 18500, 19500, 'huevos', 't23', 'c1', 41, 12, ''],
  ['p233', 'Pan campesino del día', 2500, 0, 'pan', 't23', 'c1', 66, 30, ''],
  ['p234', 'Aceite vegetal 3 L', 24900, 0, 'aceite', 't23', 'c1', 14, 9, ''],
  ['p241', 'Ronda para la mesa de pool (4 cervezas)', 14000, 0, 'mesa-pool', 't24', 'c7', 120, 0, 'El tiempo de mesa no se cobra: se paga lo que se consume.'],
  ['p242', 'Ronda para tres bandas (3 cervezas)', 10500, 0, 'mesa-tres-bandas', 't24', 'c7', 64, 0, 'Mesa de carambola. El tiempo no se cobra.'],
  ['p243', 'Tinto', 1000, 0, 'tinto', 't24', 'c3', 210, 0, ''],
  ['p244', 'Gaseosa personal', 2500, 0, 'gaseosa', 't24', 'c3', 95, 48, ''],
  ['p245', 'Cerveza nacional', 3500, 0, 'cerveza', 't24', 'c3', 180, 96, 'Fría, en botella.'],
  ['p246', 'Agua en bolsa', 500, 0, 'agua-bolsa', 't24', 'c3', 300, 200, ''],
  ['p251', 'Hamburguesa con papas', 16000, 18000, 'hamburguesa', 't25', 'c2', 88, 0, 'Carne a la plancha, queso, lechuga, tomate y papas a la francesa.'],
  ['p252', 'Perro caliente sencillo', 7000, 0, 'perro-caliente', 't25', 'c2', 73, 0, 'Salchicha, salsas y papita triturada.'],
  ['p253', 'Salchipapa personal', 12000, 0, 'salchipapa', 't25', 'c2', 59, 0, 'Papa a la francesa con salchicha y salsas.'],
  ['p254', 'Jugo natural en agua', 4000, 0, 'jugo-natural', 't25', 'c3', 44, 0, 'Naranja, mango, maracuyá o guayaba.'],
  ['p255', 'Hamburguesa doble con papas', 22000, 0, 'hamburguesa', 't25', 'c2', 40, 0, 'Doble carne, doble queso, lechuga, tomate y papas a la francesa.'],
  ['p256', 'Perro especial con tocineta', 11000, 0, 'perro-caliente', 't25', 'c2', 50, 0, 'Salchicha, tocineta, queso, salsas y papita triturada.'],
  ['p257', 'Salchipapa familiar', 24000, 0, 'salchipapa', 't25', 'c2', 30, 0, 'Para compartir entre 3 o 4: papa, salchicha, maíz tierno y salsas.'],
  ['p258', 'Tacos de res (3 unidades)', 18000, 0, 'tacos-res', 't25', 'c2', 35, 0, 'Tortilla de maíz, carne de res a la plancha, cebolla, cilantro y limón.'],
  ['p259', 'Empanadas con ají (3 unidades)', 6000, 0, 'empanadas', 't25', 'c13', 60, 0, 'Crujientes, rellenas de carne y papa. Con ají casero.'],
  ['p25a', 'Empanadas con ají (6 unidades)', 11000, 12000, 'empanadas', 't25', 'c13', 60, 0, 'La media docena, con ají casero.'],
  ['p25b', 'Jugo natural en leche', 5500, 0, 'jugo-natural', 't25', 'c3', 44, 0, 'Mango, guayaba, mora o maracuyá, licuado en leche.'],
  ['p261', 'Malteada de fresa', 11000, 0, 'malteada-fresa', 't26', 'c9', 52, 0, 'Con helado, crema batida y fresa.'],
  ['p262', 'Batido de mango', 7000, 0, 'batido-mango', 't26', 'c9', 38, 0, 'En leche o en agua.'],
  ['p263', 'Postre de banano en vaso', 8500, 9500, 'postre-vaso', 't26', 'c9', 27, 12, 'Capas de crema, galleta y banano.'],
  ['p264', 'Frappé de café', 9500, 0, 'frappe-cafe', 't26', 'c9', 31, 0, 'Café frío licuado con hielo y leche.'],
  ['p271', 'Canasta de frutas tropicales', 35000, 40000, 'canasta-frutas', 't27', 'c8', 15, 6, 'Surtido de temporada, ideal para regalar.'],
  ['p272', 'Plátano verde x 3', 2500, 0, 'platano', 't27', 'c8', 90, 120, ''],
  ['p273', 'Aguacate (unidad)', 3000, 0, 'aguacate', 't27', 'c8', 47, 35, ''],
  ['p274', 'Tomate chonto por libra', 2800, 0, 'tomate', 't27', 'c8', 63, 40, ''],
  ['p281', 'Mojarra frita con patacón y arroz', 28000, 0, 'mojarra-frita', 't28', 'c10', 77, 0, 'Mojarra del río, arroz con coco, patacón y ensalada.'],
  ['p282', 'Sancocho de gallina (plato)', 18000, 0, 'sancocho', 't28', 'c10', 54, 0, 'Con yuca, ñame, mazorca y arroz aparte. Los fines de semana.'],
  ['p283', 'Carne asada con arroz', 24000, 26000, 'carne-asada', 't28', 'c10', 39, 0, 'Al carbón, con arroz, ensalada y patacón.'],
  ['p284', 'Limonada natural', 4500, 0, 'limonada', 't28', 'c3', 66, 0, 'De limón, de coco o cerezada.'],
  ['p285', 'Pollo asado con arroz, fríjol y patacón', 22000, 0, 'pollo-asado', 't28', 'c10', 45, 0, 'Presa de pollo asada al carbón, arroz con fríjol y patacón.'],
  ['p286', 'Limonada de coco', 6500, 0, 'limonada', 't28', 'c3', 40, 0, 'Limón con crema de coco, bien fría.'],
  ['p291', 'Celular gama media 128 GB', 649000, 699000, 'celular', 't29', 'c11', 14, 6, 'Libre para cualquier operador. Doble SIM, cámara de 50 MP y batería de 5.000 mAh. Garantía de un año.'],
  ['p292', 'Audífonos inalámbricos', 89000, 0, 'audifonos', 't29', 'c11', 41, 18, 'Bluetooth 5.3 y estuche de carga. Hasta 24 horas de batería.'],
  ['p293', 'Cargador rápido con cable USB-C', 35000, 42000, 'cargador', 't29', 'c11', 63, 30, 'Carga rápida de 25 W. Sirve para la mayoría de celulares.'],
  ['p294', 'Forro + vidrio templado instalado', 25000, 0, 'tienda-forros', 't29', 'c11', 88, 50, 'Escoge el color. El vidrio te lo instalamos en el momento.'],
  ['p295', 'Cambio de pantalla (servicio)', 120000, 0, 'reparacion', 't29', 'c12', 22, 0, 'Precio desde. Depende del modelo. Repuesto de calidad y garantía de 3 meses.'],
  ['p296', 'Diagnóstico técnico (servicio)', 10000, 0, 'tecnico-microscopio', 't29', 'c12', 57, 0, 'Revisamos tu celular y te decimos qué tiene. Si lo reparas aquí, el diagnóstico es gratis.'],
  ["p301", "Bolsa de agua 300 ml", 500, 0, 'agua-bolsa', 't30', 'c14', 420, 600, "Agua potable tratada, en bolsa sellada."],
  ["p302", "Paca de agua x 20 bolsas", 7000, 0, 'agua-paca', 't30', 'c14', 260, 140, "Veinte bolsas de 300 ml. Domicilio en la cabecera."],
  ["p303", "5 pacas para tienda (100 bolsas)", 32000, 35000, 'agua-paca', 't30', 'c14', 88, 30, "Precio al por mayor para tiendas, billares y eventos."],
  ["p304", "Paca de agua fría x 20 bolsas", 8500, 0, 'agua-bolsa', 't30', 'c14', 140, 40, "Lista para repartir. Ideal para eventos y partidos."],
  ["p321", "Patines en línea ajustables", 260000, 290000, 'pat-patin-casco', 't32', 'c16', 24, 8, "Para iniciación. Tallas 31 a 42, ajustables en tres puntos."],
  ["p322", "Patines semiprofesionales", 480000, 0, 'pat-patines-negros', 't32', 'c16', 9, 4, "Bota firme y ruedas de 90 mm, para nivel intermedio."],
  ["p323", "Uniforme de la academia", 95000, 0, 'pat-uniforme', 't32', 'c16', 31, 20, "Trusa de competencia con los colores de la academia."],
  ["p324", "Casco y kit de protección", 110000, 125000, 'pat-casco', 't32', 'c16', 27, 12, "Casco, rodilleras, coderas y muñequeras."],
  ["p325", "Juego de 8 ruedas con rodamientos", 85000, 0, 'pat-ruedas', 't32', 'c16', 14, 10, "Repuesto de 80 mm. Incluye el cambio en la academia."],
  ["p341", "Manilla tejida en hilo", 8000, 0, 'man-hilo', 't34', 'c17', 96, 40, "Tejida a mano, ajustable. Escoge los colores."],
  ["p342", "Manilla dorada con cascabeles", 18000, 0, 'man-dorada', 't34', 'c17', 33, 12, "Cuentas doradas y cierre de nudo."],
  ["p343", "Pulseras de cuentas (unidad)", 12000, 15000, 'man-pulseras', 't34', 'c17', 54, 25, "Cuentas de colores. Cada pieza es distinta."],
  ["p344", "Collar de cuentas de colores", 35000, 0, 'man-collares', 't34', 'c17', 21, 9, "Largo, hecho a mano por el grupo."],
  ["p345", "Juego de collar y manilla turquesa", 55000, 62000, 'man-turquesa', 't34', 'c17', 12, 5, "Collar y manilla en tonos turquesa."],
  ["p346", "Aretes y dije azul", 28000, 0, 'man-aretes', 't34', 'c17', 18, 7, "Juego de aretes y dije."],
  ["pg311", "Diagnóstico de computador o portátil", 20000, 0, 'tec-diagnostico', 't31', 'c12', 64, 0, "Revisamos el equipo y te decimos qué tiene. Si lo reparas aquí, el diagnóstico se descuenta.", 'desde'],
  ["pg312", "Mantenimiento preventivo de portátil", 55000, 0, 'tec-portatil', 't31', 'c12', 47, 0, "Limpieza interna, cambio de pasta térmica y revisión general.", 'desde'],
  ["pg313", "Limpieza de ventilador y pasta térmica", 40000, 0, 'tec-ventilador', 't31', 'c12', 29, 0, "Para equipos que se calientan o se apagan.", 'desde'],
  ["pg314", "Instalación de sistema y programas", 50000, 0, 'sis-programas', 't31', 'c12', 38, 0, "Sistema operativo, controladores y programas. Traes tu licencia o te orientamos.", 'desde'],
  ["pg315", "Mantenimiento de impresora Epson", 45000, 0, 'tec-impresora', 't31', 'c12', 41, 0, "Limpieza general, almohadillas y pruebas de impresión. Servicio independiente, no autorizado por la marca.", 'desde'],
  ["pg316", "Destape de cabezal y recarga de tinta Epson", 60000, 0, 'tec-cabezal', 't31', 'c12', 25, 0, "Para impresoras de tanque o cartucho que imprimen con rayas. Servicio independiente.", 'desde'],
  ["pg317", "Cambio a disco sólido y copia de archivos", 70000, 0, 'tec-disco', 't31', 'c12', 18, 0, "Mano de obra. El disco se cotiza aparte según la capacidad.", 'desde'],
  ["pg321", "Patinaje · Iniciación", 60000, 0, 'pat-iniciacion', 't32', 'c15', 24, 0, "Equilibrio, frenado y desplazamiento. No necesitas experiencia.", 'mes'],
  ["pg322", "Patinaje · Intermedio", 70000, 0, 'pat-ajuste', 't32', 'c15', 16, 0, "Técnica de curva, cruce y resistencia en el patinódromo.", 'mes'],
  ["pg323", "Patinaje · Velocidad y competencia", 90000, 0, 'pat-uniforme', 't32', 'c15', 11, 0, "Preparación para válidas departamentales. Requiere prueba de nivel.", 'mes'],
  ["pg324", "Práctica libre en el patinódromo", 5000, 0, 'pat-grupo', 't32', 'c15', 52, 0, "Una hora con instructor de turno. Patines en alquiler según disponibilidad.", 'clase'],
  ["pg331", "Refuerzo de matemáticas · primaria", 70000, 0, 'ref-matematicas', 't33', 'c15', 14, 0, "Operaciones, problemas y tablas, con ejercicios del colegio.", 'mes'],
  ["pg332", "Lectura y escritura", 70000, 0, 'ref-lectura', 't33', 'c15', 11, 0, "Lectura en voz alta, comprensión y ortografía.", 'mes'],
  ["pg333", "Tareas dirigidas", 50000, 0, 'ref-tareas', 't33', 'c15', 18, 0, "Acompañamiento diario con las tareas y las exposiciones.", 'mes'],
  ["pg334", "Preparación de evaluaciones", 12000, 0, 'ref-examen', 't33', 'c15', 9, 0, "Una clase para llegar listo al examen. Se agenda con dos días.", 'clase'],
  ["pg351", "Ofimática: Word, Excel y PowerPoint", 25000, 0, 'sis-ofimatica', 't35', 'c15', 22, 0, "Desde cero o para el trabajo. Una hora y media por clase.", 'clase'],
  ["pg352", "Computación básica para adultos", 20000, 0, 'sis-basico', 't35', 'c15', 15, 0, "Prender, escribir, internet y correo, con paciencia.", 'clase'],
  ["pg353", "Sistema operativo e instalación de programas", 30000, 0, 'sis-programas', 't35', 'c15', 8, 0, "Instalar, organizar y proteger el equipo.", 'clase'],
  ["pg354", "Ensamble y mantenimiento de computadores", 150000, 0, 'sis-ensamble', 't35', 'c15', 10, 0, "Ocho clases prácticas. Armas y pruebas un equipo completo.", 'curso'],
  ["pg361", "Danza folclórica", 45000, 0, 'cul-cumbia', 't36', 'c15', 26, 0, "Cumbia, chandé, mapalé y ritmos del río, con montaje para presentaciones.", 'mes'],
  ["pg362", "Baile social", 45000, 0, 'cul-danza', 't36', 'c15', 17, 0, "Vallenato, champeta, salsa y porro.", 'mes'],
  ["pg363", "Baile cantado y tambora", 40000, 0, 'cul-tambores', 't36', 'c15', 19, 0, "Canto, palmas y tambora, la tradición de la Depresión Momposina.", 'mes'],
  ["pg364", "Percusión: tambor alegre, llamador y tambora", 50000, 0, 'cul-percusion', 't36', 'c15', 13, 0, "Golpes básicos, toques y ensamble. Hay tambores para la clase.", 'mes'],
  ["pg365", "Guitarra y música", 55000, 0, 'cul-guitarra', 't36', 'c15', 12, 0, "Acordes, ritmo y repertorio. Trae tu instrumento o usa el de la academia.", 'mes'],
  ["pg371", "Producción gráfica", 80000, 0, 'pro-grafica', 't37', 'c15', 14, 0, "Afiches, logotipos y piezas para redes. Terminas con tu portafolio.", 'mes'],
  ["pg372", "Producción literaria", 60000, 0, 'pro-literaria', 't37', 'c15', 9, 0, "Cuento, crónica y canción, hasta publicar un librito del grupo.", 'mes'],
  ["pg373", "Producción musical", 95000, 0, 'pro-consola', 't37', 'c15', 12, 0, "Grabación, mezcla y maestro de tu propia canción.", 'mes'],
  ["pg374", "Producción audiovisual", 95000, 0, 'pro-audiovisual', 't37', 'c15', 15, 0, "Guion, cámara, luz y edición. Se graba un corto en el territorio.", 'mes'],
  ["pg381", "Clóset a la medida", 1450000, 0, 'mue-closet', 't38', 'c19', 12, 0, "Repisas, tubos y cajones según tu ropa y tu espacio.", 'desde'],
  ["pg382", "Armario de dos puertas", 980000, 0, 'mue-armario', 't38', 'c19', 15, 0, "Con entrepaños y manija. Escoges color y acabado.", 'desde'],
  ["pg383", "Repisas flotantes (juego de 3)", 180000, 0, 'mue-flotantes', 't38', 'c19', 37, 0, "Instaladas y niveladas en tu pared.", 'desde'],
  ["pg384", "Repisa decorativa con marco", 150000, 0, 'mue-repisa', 't38', 'c19', 22, 0, "Tres entrepaños en marco metálico.", 'desde'],
  ["pg385", "Biblioteca de pared", 1900000, 0, 'mue-biblioteca', 't38', 'c19', 6, 0, "De piso a techo, con módulo para televisor si lo quieres.", 'desde'],
  ["pg386", "Mueble de pared con luz", 1650000, 0, 'mue-pared', 't38', 'c19', 5, 0, "Nichos con luz cálida para sala o recibidor.", 'desde'],
  ["p391", "Conjunto de bebé en algodón", 48000, 56000, 'beb-conjunto', 't39', 'c22', 38, 14, "Body, pantalón y gorro en algodón suave."],
  ["p392", "Pijama con pantuflas", 42000, 49000, 'beb-pijama', 't39', 'c22', 29, 11, "Pijama enteriza con broches y pantuflas a juego."],
  ["p393", "Zapaticos tejidos", 22000, 0, 'beb-zapaticos', 't39', 'c22', 44, 20, "Tejidos a mano, para los primeros meses."],
  ["p396", "Medias antideslizantes x 3", 15000, 0, 'beb-medias', 't39', 'c22', 61, 35, "Tres pares con puntos antideslizantes."],
  ["p398", "Cobija de elefantes", 52000, 0, 'beb-cobija', 't39', 'c22', 17, 9, "Cobija para cuna de 90 × 110 cm."],
  ["p397", "Oso de peluche", 45000, 0, 'beb-peluche', 't39', 'c22', 23, 12, "Peluche suave de 35 cm."],
  ["p394", "Suéter tejido para niño", 58000, 0, 'beb-sueter', 't39', 'c22', 19, 10, "Suéter de rayas o liso, en tonos tierra."],
  ["p395", "Vestido de flores para niña", 65000, 74000, 'beb-vestido', 't39', 'c22', 26, 8, "Vestido con mangas y cuello, para ocasiones especiales."],
  ["p399", "Camisa de lino para niño", 49000, 0, 'beb-lino', 't39', 'c22', 14, 9, "Fresca y fácil de lavar."],
  ["p401", "Primeros zapaticos", 26000, 0, 'beb-zapaticos', 't40', 'c21', 33, 16, "Tejidos y blandos, antes de caminar."],
  ["p402", "Tenis de lona blancos", 59000, 69000, 'cal-lona', 't40', 'c21', 88, 42, "Lona lavable y suela de caucho. De niño a adulto."],
  ["p403", "Tenis urbanos", 98000, 0, 'cal-urbano', 't40', 'c21', 52, 24, "Grises con negro, plantilla acolchada."],
  ["p404", "Zapatos de cuero café", 145000, 165000, 'cal-cuero', 't40', 'c21', 21, 12, "Cuero repujado con cordón."],
  ["p405", "Zapatos formales", 135000, 0, 'cal-formal', 't40', 'c21', 18, 10, "Para grados, matrimonios y trabajo."],
  ["p410", "Botas de cuero", 189000, 0, 'cal-botas', 't40', 'c21', 16, 8, "Costura reforzada, para el campo y el pueblo."],
  ["p406", "Sandalias de cuero", 79000, 0, 'cal-sandalias', 't40', 'c21', 47, 22, "En negro, crema o miel."],
  ["p407", "Sandalia negra con hebilla", 82000, 92000, 'cal-negra', 't40', 'c21', 35, 14, "Suela flexible y tacón bajo."],
  ["p408", "Sandalia plana verde oliva", 49000, 0, 'cal-chancla', 't40', 'c21', 64, 30, "Cómoda para todos los días."],
  ["p409", "Sandalia de dos hebillas", 68000, 0, 'cal-playa', 't40', 'c21', 40, 18, "Con plantilla moldeada. Unisex."],
  ["p411", "Camiseta básica de algodón", 28000, 0, 'rop-camisetas', 't41', 'c20', 120, 60, "Negra o menta. Algodón peinado."],
  ["p412", "Jean clásico", 79000, 92000, 'rop-jean', 't41', 'c20', 74, 32, "Azul índigo, corte recto. Hombre y mujer."],
  ["p413", "Camisa manga larga", 69000, 0, 'rop-camisa', 't41', 'c20', 38, 18, "En verde, mostaza o crema."],
  ["p419", "Camiseta tipo polo", 46000, 0, 'rop-polos', 't41', 'c20', 55, 26, "Tela fresca para el calor."],
  ["p414", "Vestido largo estampado", 95000, 110000, 'rop-vestido', 't41', 'c20', 31, 11, "Fresco y con caída, para salir."],
  ["p415", "Vestido amarillo con lazo", 92000, 0, 'rop-amarillo', 't41', 'c20', 27, 10, "Escote halter y lazo a la cintura."],
  ["p416", "Buzo con cuello", 74000, 0, 'rop-buzo', 't41', 'c20', 22, 14, "Para las noches frescas del río. Unisex."],
  ["p418", "Vestido de flores para niña", 48000, 0, 'rop-nina', 't41', 'c20', 33, 12, "Algodón estampado con vuelo."],
  ["p417", "Camiseta blanca para niño", 19000, 0, 'rop-blanca', 't41', 'c20', 69, 40, "Para el colegio y la casa."],
  ["p204", "Kit de vendas y gasas", 16000, 0, 'far-gasas', 't20', 'c5', 34, 22, "Venda elástica, gasa y pinza."],
  ["p205", "Kit de curación", 28000, 32000, 'far-curacion', 't20', 'c5', 21, 12, "Tijera, pinza, copitos y cinta."],
  ["p206", "Gel antibacterial 500 ml", 9500, 0, 'gel-antibacterial', 't20', 'c5', 58, 30, "Para la casa, el negocio o el carro."],
  ["p207", "Vitamina C x 100 tabletas", 24000, 0, 'vitaminas', 't20', 'c5', 26, 15, "Suplemento dietario."],
  ["p208", "Tensiómetro digital de brazo", 118000, 0, 'tensiometro', 't20', 'c5', 9, 5, "Con pantalla grande y brazalete ajustable."],
  ["p214", "Kit de vendas y gasas", 16500, 0, 'far-gasas', 't21', 'c5', 19, 14, "Venda elástica, gasa y pinza."],
  ["p215", "Tapabocas caja x 50", 12500, 0, 'tapabocas', 't21', 'c5', 40, 25, "Desechables de tres capas."],
  ["p216", "Termómetro digital", 18500, 0, 'termometro-digital', 't21', 'c5', 17, 10, "Lectura en pantalla."],
  ["p217", "Botiquín básico", 46000, 0, 'botiquin', 't21', 'c5', 8, 6, "Lo básico para la casa."],
  ["p225", "Disco de freno trasero", 85000, 96000, 'mot-disco', 't22', 'c6', 14, 7, "Verifica la referencia de tu moto antes de pedir."],
  ["p275", "Papaya (unidad)", 6000, 0, 'fru-papaya', 't27', 'c8', 52, 28, "Madura o pintona, tú dices."],
  ["p276", "Mano de banano", 4500, 0, 'fru-banano', 't27', 'c8', 71, 36, "De la región."],
  ["p277", "Mercado de verduras para la semana", 42000, 48000, 'fru-verduras', 't27', 'c8', 33, 12, "Surtido para una familia de cuatro."],
  ["p297", "Parlante portátil con agarradera", 68000, 79000, 'tec-parlante', 't29', 'c11', 37, 15, "Inalámbrico y recargable."],
  ["p298", "Parlante compacto", 85000, 0, 'tec-parlante-claro', 't29', 'c11', 19, 9, "Para la casa o el paseo."],
  ["p235", "Plátano verde x 3", 2600, 0, 'platano', 't23', 'c8', 44, 30, ""],
  ["p236", "Tomate por libra", 2900, 0, 'tomate', 't23', 'c8', 38, 25, ""],
  ["p237", "Paca de agua x 20 bolsas", 7500, 0, 'agua-paca', 't23', 'c14', 51, 18, ""],
  ["pg401", "Mensualidad completa", 70000, 80000, 'gym-mancuernas', 't42', 'c23', 96, 0, "Sala de pesas todos los días y clases en grupo incluidas.", "mes"],
  ["pg402", "Quincena", 40000, 0, 'gym-equipo', 't42', 'c23', 38, 0, "Quince días de sala de pesas.", "quincena"],
  ["pg403", "Día suelto", 8000, 0, 'gym-pesas', 't42', 'c23', 140, 0, "Entras hoy a la sala de pesas.", "dia"],
  ["pg404", "Rumba y cardio", 12000, 0, 'gym-sala', 't42', 'c23', 54, 0, "Clase en grupo de 50 minutos. Incluida en la mensualidad.", "clase"],
  ["pg405", "Entrenamiento funcional", 12000, 0, 'gym-equipo', 't42', 'c23', 41, 0, "Circuito en grupo con peso libre. Incluido en la mensualidad.", "clase"],
  ["pg406", "Plan personalizado", 150000, 0, 'gym-pesas', 't42', 'c23', 17, 0, "Un mes con rutina propia y acompañamiento del entrenador.", "mes"],
  ["p431", "Combo brasero: chorizo, papa y bebida", 18000, 21000, 'cho-carbon', 't43', 'c10', 188, 60, "Chorizo al carbón, papa dorada, ají de la casa y gaseosa o jugo."],
  ["p432", "Combo ribereño: chorizo, yuca y bollo limpio", 19000, 0, 'cho-parrilla', 't43', 'c10', 164, 50, "Con yuca cocida, bollo limpio y suero."],
  ["p433", "Combo familiar: 6 chorizos", 62000, 72000, 'cho-humo', 't43', 'c10', 71, 25, "Seis chorizos, papa, yuca, bollo limpio y bebida grande."],
  ["p434", "Chorizo solo", 8000, 0, 'cho-parrilla', 't43', 'c10', 240, 90, "Con limón y ají."],
  ["p435", "Porción de papa dorada", 6000, 0, 'cho-papa', 't43', 'c13', 130, 60, "Papa criolla con sal y ajo."],
  ["p436", "Paquete de chorizo crudo x 5", 28000, 0, 'cho-humo', 't43', 'c13', 45, 30, "Para asar en la casa. Mantener refrigerado."],
  ["p437", "Jugo natural", 5000, 0, 'jugo-natural', 't43', 'c3', 102, 40, "Maracuyá, mango o corozo."],
  ["p438", "Chicha de maíz o de arroz", 4000, 0, 'limonada', 't43', 'c3', 88, 40, "Bien fría, hecha en casa."],
  ["p439", "Gaseosa", 3500, 0, 'gaseosa', 't43', 'c3', 150, 70, "Personal, fría."],
  ["p440", "Agua en bolsa", 1000, 0, 'agua-bolsa', 't43', 'c3', 90, 80, "Bolsa de 300 ml, fría."],
  ["cr441", "Batería de ollas de 5 piezas", 180000, 0, 'cre-ollas', 't44', 'c24', 34, 9, "Acero inoxidable con tapa de vidrio.", "cuota"],
  ["cr442", "Juego de ollas grandes", 240000, 0, 'cre-olla2', 't44', 'c24', 19, 6, "Para el fogón o la estufa, tres tamaños.", "cuota"],
  ["cr443", "Juego de sábanas doble", 90000, 0, 'cre-sabanas', 't44', 'c24', 47, 14, "Sábana, sobresábana y dos fundas.", "cuota"],
  ["cr444", "Cobija tejida", 75000, 0, 'cre-cobijas', 't44', 'c24', 52, 16, "Escoge el color cuando te la llevemos.", "cuota"],
  ["cr445", "Juego de toallas", 60000, 0, 'cre-toallas', 't44', 'c24', 38, 12, "Cuatro toallas de algodón.", "cuota"],
  ["cr446", "Espejo y repisa para el baño", 110000, 0, 'mue-repisa', 't44', 'c24', 11, 5, "Se instala con cuatro tornillos.", "cuota"],
  ["rv451", "Impresión y copias", 300, 0, 'pap-impresora', 't45', 'c25', 420, 0, "Manda el archivo, escoge color y tamaño, y ve el valor antes de enviarlo.", "hoja"],
  ["rv452", "Escaneo de documentos", 800, 0, 'pap-impresora', 't45', 'c25', 96, 0, "Te lo dejamos en PDF y te lo enviamos.", "hoja"],
  ["p453", "Caja de colores x 12", 14000, 16500, 'pap-colores', 't45', 'c25', 84, 40, "Punta resistente, para el colegio."],
  ["p454", "Cuaderno cosido 100 hojas", 6500, 0, 'ref-cuadernos', 't45', 'c25', 190, 90, "Cuadriculado o rayado."],
  ["p455", "Block de notas de colores", 7000, 0, 'pap-utiles', 't45', 'c25', 63, 30, "Con gancho para colgar."],
  ["p456", "Kit escolar completo", 58000, 68000, 'pap-colores', 't45', 'c25', 39, 18, "Cinco cuadernos, colores, lápices, regla, borrador y tajalápiz."],
  ["p457", "Resma de papel carta", 24000, 0, 'pap-impresora', 't45', 'c25', 57, 22, "500 hojas de 75 gramos."],
  ["rv461", "San Martín de Loba → Barranquilla", 95000, 0, 'via-amanecer', 't46', 'c26', 132, 0, "Salida martes y viernes. Pasa por El Banco.", "puesto"],
  ["rv462", "San Martín de Loba → Cartagena", 100000, 0, 'via-sillas', 't46', 'c26', 118, 0, "Salida martes y viernes. Pasa por Magangué.", "puesto"],
  ["rv463", "San Martín de Loba → Santa Marta", 100000, 0, 'via-amanecer', 't46', 'c26', 87, 0, "Salida miércoles y sábado. Pasa por El Banco.", "puesto"],
  ["rv464", "San Martín de Loba → Bucaramanga", 110000, 0, 'via-sillas', 't46', 'c26', 94, 0, "Salida lunes y jueves. Pasa por Aguachica.", "puesto"],
  ["rv465", "San Martín de Loba → Bogotá", 150000, 0, 'via-amanecer', 't46', 'c26', 101, 0, "Salida lunes y jueves. Llega al día siguiente.", "puesto"],
  ["rv466", "Encomienda", 15000, 0, 'via-amanecer', 't46', 'c26', 76, 0, "Sobres, cajas y paquetes en las mismas rutas.", "desde"],
  ["rv471", "El Banco ↔ San Martín de Loba", 4000, 0, 'rio-carga', 't47', 'c26', 210, 0, "Carga por bulto o por kilo, todos los días.", "bulto"],
  ["rv472", "El Banco ↔ Chimí", 5000, 0, 'rio-lancha', 't47', 'c26', 143, 0, "Carga por bulto o por kilo, lunes, miércoles y viernes.", "bulto"],
  ["rv473", "Trasteo o viaje completo", 280000, 0, 'rio-carga', 't47', 'c26', 22, 0, "Todo el johnson para tu carga. Se cotiza según el destino.", "desde"],
  ["pg481", "Mantenimiento de aire acondicionado", 90000, 0, 'vol-aire', 't48', 'c12', 88, 0, "Lavado de filtros y serpentines, y revisión de carga y presión.", "desde"],
  ["pg482", "Instalación de aire acondicionado", 220000, 0, 'vol-aire', 't48', 'c12', 43, 0, "Con soporte, desagüe y punto eléctrico revisado.", "desde"],
  ["pg483", "Instalación y arreglo eléctrico", 60000, 0, 'vol-tablero', 't48', 'c12', 74, 0, "Tomas, breakers, tableros y acometidas en casa o negocio.", "desde"],
  ["pg484", "Elevador de voltaje hecho a la medida", 320000, 0, 'vol-soldar', 't48', 'c12', 57, 0, "Para las casas donde la luz llega bajita. Según la carga de tus equipos.", "desde"],
  ["pg485", "Estabilizador de voltaje", 260000, 0, 'vol-banco', 't48', 'c12', 39, 0, "Mantiene el voltaje parejo para nevera, aire o congelador.", "desde"],
  ["pg486", "Protector eléctrico para nevera o aire", 75000, 0, 'vol-tablero', 't48', 'c12', 91, 0, "Corta la corriente cuando el voltaje sube o baja mucho.", "desde"],
  ["p491", "Martillo de uña", 28000, 0, 'fer-tornillos', 't49', 'c27', 66, 25, "Mango antideslizante, 16 onzas."],
  ["p492", "Juego de herramientas de mano", 95000, 112000, 'fer-herramientas', 't49', 'c27', 31, 12, "Martillo, alicate, destornilladores y llaves."],
  ["p493", "Taladro con brocas", 189000, 0, 'fer-taladro', 't49', 'c27', 24, 8, "Para madera, metal y pared."],
  ["p494", "Pintura de color por galón", 62000, 0, 'fer-pintura', 't49', 'c27', 58, 30, "Tipo dos, lavable. Pregunta por el color."],
  ["p495", "Caja de tornillos y chazos x 100", 14000, 0, 'fer-tornillos', 't49', 'c27', 120, 60, "Surtida, con chazo plástico."],
  ["p501", "Carne de res para guisar (libra)", 13000, 0, 'car-corte', 't50', 'c28', 260, 80, "En trozos o entera, como la pidas."],
  ["p502", "Lomo de res (libra)", 19000, 0, 'car-vitrina', 't50', 'c28', 140, 30, "En bistec delgado o grueso."],
  ["p503", "Costilla de res (libra)", 12000, 13500, 'car-bloque', 't50', 'c28', 122, 40, "Para el sancocho."],
  ["p504", "Carne de cerdo (libra)", 11500, 0, 'car-corte', 't50', 'c28', 118, 45, "Pierna o brazo."],
  ["p505", "Chuleta de cerdo (libra)", 12500, 0, 'car-vitrina', 't50', 'c28', 87, 30, "Corte parejo, lista para freír."],
  ["p511", "Pan aliñado x 6", 5000, 0, 'pan', 't51', 'c29', 320, 90, "Sale caliente a las 5 a. m. y a las 4 p. m."],
  ["p512", "Pan de hogaza", 9000, 0, 'pan-hogazas', 't51', 'c29', 84, 20, "Corteza dorada, para partir en la mesa."],
  ["p513", "Croissant de queso", 4500, 0, 'pan-hojaldres', 't51', 'c29', 176, 50, "Hojaldre con queso costeño."],
  ["p514", "Bandeja surtida para reunión", 42000, 48000, 'pan-vitrina', 't51', 'c29', 39, 15, "Veinticuatro piezas entre pan, hojaldres y dulces."],
  ["p515", "Ponqué pequeño con cubierta", 6000, 0, 'pan-hojaldres', 't51', 'c29', 98, 30, "Vainilla o chocolate."],
  ["p516", "Tinto", 1500, 0, 'tinto', 't51', 'c29', 410, 99, "Recién hecho."],
  ["rv521", "Corte de cabello", 15000, 0, 'pel-local', 't52', 'c30', 310, 0, "Clásico o con degradado.", "cita"],
  ["rv522", "Corte y barba", 22000, 0, 'pel-maquina', 't52', 'c30', 204, 0, "Con toalla caliente y navaja.", "cita"],
  ["rv523", "Corte para niño", 12000, 0, 'pel-sillas', 't52', 'c30', 142, 0, "Con paciencia y silla alta.", "cita"],
  ["rv524", "Cepillado y peinado", 30000, 0, 'pel-sillas', 't52', 'c30', 96, 0, "Para el diario o para un evento.", "cita"],
  ["rv525", "Tinte o mechas", 85000, 0, 'pel-local', 't52', 'c30', 41, 0, "Desde este valor, según el largo.", "desde"],
  ["rv531", "Habitación sencilla con ventilador", 50000, 0, 'hot-clara', 't53', 'c31', 118, 0, "Una cama doble, baño privado y wifi.", "noche"],
  ["rv532", "Habitación doble con aire", 90000, 105000, 'hot-madera', 't53', 'c31', 97, 0, "Dos camas, aire acondicionado y desayuno.", "noche"],
  ["rv533", "Habitación familiar", 140000, 0, 'hot-doble', 't53', 'c31', 44, 0, "Hasta cuatro personas, con aire y desayuno.", "noche"],
  ["rv534", "Habitación especial", 170000, 0, 'hot-suite', 't53', 'c31', 26, 0, "Cama grande, sala pequeña y aire.", "noche"]
].map(x => { const t = TIENDAS.find(y => y.id === x[5]); return { id: x[0], nombre: x[1], precio: x[2], precio_antes: x[3], imagen: IMG(x[4]), tienda_id: x[5], tienda_id__n: t.nombre, tienda_logo: t.logo, categoria_id: x[6], vendidos: x[7], stock: x[8], controla_stock: x[8] > 0, tienda_abierta: true, descripcion: x[9], por: x[10] || '', tallas: TA618[x[0]] || '', grupo: GR618[x[0]] || '', activo: true }; });
const CATS = [{ id: 'c1', imagen: IMG('arroz-mini'), nombre: 'Mercado', icono: 'bag' }, { id: 'c2', imagen: IMG('hamburguesa-mini'), nombre: 'Comidas rápidas', icono: 'bag' }, { id: 'c3', imagen: IMG('limonada-mini'), nombre: 'Bebidas', icono: 'bag' }, { id: 'c13', imagen: IMG('empanadas-mini'), nombre: 'Para picar', icono: 'bag' }, { id: 'c5', imagen: IMG('botiquin-mini'), nombre: 'Salud y cuidado', icono: 'bag' }, { id: 'c6', imagen: IMG('llanta-moto-mini'), nombre: 'Motos y taller', icono: 'bag' }, { id: 'c7', imagen: IMG('mesa-pool-real-mini'), nombre: 'Billar', icono: 'bag' }, { id: 'c8', imagen: IMG('canasta-frutas-mini'), nombre: 'Frutas y verduras', icono: 'bag' }, { id: 'c9', imagen: IMG('malteada-fresa-mini'), nombre: 'Postres y bebidas frías', icono: 'bag' }, { id: 'c10', imagen: IMG('mojarra-frita-mini'), nombre: 'Comida costeña', icono: 'bag' }, { id: 'c11', imagen: IMG('celular-mini'), nombre: 'Celulares y accesorios', icono: 'bag' }, { id: 'c12', imagen: IMG('reparacion-mini'), nombre: 'Soporte técnico', icono: 'bag' }, { id: 'c14', imagen: IMG('agua-bolsa-mini'), nombre: 'Agua', icono: 'bag' }, { id: 'c15', imagen: IMG('ref-cuadernos-mini'), nombre: 'Clases y cursos', icono: 'bag' }, { id: 'c16', imagen: IMG('pat-patin-casco-mini'), nombre: 'Patines y deporte', icono: 'bag' }, { id: 'c17', imagen: IMG('man-hilo-mini'), nombre: 'Bisutería y artesanías', icono: 'bag' }, { id: 'c19', imagen: IMG('mue-repisa-mini'), nombre: 'Muebles a la medida', icono: 'bag' }, { id: 'c20', imagen: IMG('rop-perchero-mini'), nombre: 'Ropa', icono: 'bag' }, { id: 'c21', imagen: IMG('cal-lona-mini'), nombre: 'Calzado', icono: 'bag' }, { id: 'c22', imagen: IMG('beb-conjunto-mini'), nombre: 'Bebés, niñas y niños', icono: 'bag' }, { id: 'c23', imagen: IMG('gym-mancuernas-mini'), nombre: 'Gimnasio', icono: 'bag' }, { id: 'c24', imagen: IMG('cre-ollas-mini'), nombre: 'Hogar a crédito', icono: 'bag' }, { id: 'c25', imagen: IMG('pap-colores-mini'), nombre: 'Papelería e impresiones', icono: 'bag' }, { id: 'c26', imagen: IMG('rio-carga-mini'), nombre: 'Viajes y carga', icono: 'bag' }, { id: 'c27', imagen: IMG('fer-herramientas-mini'), nombre: 'Ferretería', icono: 'bag' }, { id: 'c28', imagen: IMG('car-corte-mini'), nombre: 'Carnes', icono: 'bag' }, { id: 'c29', imagen: IMG('pan-vitrina-mini'), nombre: 'Panadería', icono: 'bag' }, { id: 'c30', imagen: IMG('pel-local-mini'), nombre: 'Belleza y barbería', icono: 'bag' }, { id: 'c31', imagen: IMG('hot-madera-mini'), nombre: 'Hoteles', icono: 'bag' }];
var AG617 = {"pg401": {"tipo": "clase", "g": [["g1", "Sala de pesas", "Todos los días", "5 a. m. a 9 p. m.", 120, 96, "u100"]]}, "pg402": {"tipo": "clase", "g": [["g1", "Sala de pesas", "Todos los días", "5 a. m. a 9 p. m.", 60, 22, "u100"]]}, "pg403": {"tipo": "clase", "g": [["g1", "Hoy", "Todos los días", "5 a. m. a 9 p. m.", 40, 11, "u100"]]}, "pg404": {"tipo": "clase", "g": [["g1", "Mañana", "Lun, mié y vie", "6:00 a. m.", 25, 17, "u101"], ["g2", "Noche", "Lun a vie", "7:00 p. m.", 30, 28, "u101"]]}, "pg405": {"tipo": "clase", "g": [["g1", "Tarde", "Mar y jue", "5:30 p. m.", 18, 12, "u100"], ["g2", "Sábado", "Sábado", "7:00 a. m.", 18, 9, "u100"]]}, "pg406": {"tipo": "clase", "g": [["g1", "A tu hora", "Lun a vie", "La que acuerden", 12, 8, "u100"]]}, "pg481": {"tipo": "servicio"}, "pg482": {"tipo": "servicio"}, "pg483": {"tipo": "servicio"}, "pg484": {"tipo": "servicio"}, "pg485": {"tipo": "servicio"}, "pg486": {"tipo": "servicio"}, "pg311": {"tipo": "servicio"}, "pg312": {"tipo": "servicio"}, "pg313": {"tipo": "servicio"}, "pg314": {"tipo": "servicio"}, "pg315": {"tipo": "servicio"}, "pg316": {"tipo": "servicio"}, "pg317": {"tipo": "servicio"}, "pg321": {"tipo": "clase", "g": [["g1", "5 a 8 años", "Lun y mié", "4:00 p. m.", 12, 9, "u71"], ["g2", "9 a 13 años", "Mar y jue", "4:00 p. m.", 12, 12, "u71"], ["g3", "Jóvenes y adultos", "Sábado", "8:00 a. m.", 15, 6, "u70"]]}, "pg322": {"tipo": "clase", "g": [["g1", "8 a 12 años", "Lun, mié y vie", "5:15 p. m.", 14, 10, "u71"], ["g2", "13 años en adelante", "Lun, mié y vie", "6:30 p. m.", 14, 7, "u70"]]}, "pg323": {"tipo": "clase", "g": [["g1", "Todas las categorías", "Lun a vie", "5:30 a. m.", 16, 11, "u70"]]}, "pg324": {"tipo": "clase", "g": [["g1", "Todas las edades", "Domingo", "8:00 a. m.", 30, 13, "u70"]]}, "pg331": {"tipo": "clase", "g": [["g1", "1.º a 3.º", "Lun, mié y vie", "2:30 p. m.", 6, 4, "u74"], ["g2", "4.º y 5.º", "Lun, mié y vie", "4:00 p. m.", 6, 5, "u74"]]}, "pg332": {"tipo": "clase", "g": [["g1", "1.º a 3.º", "Mar y jue", "2:30 p. m.", 6, 3, "u74"], ["g2", "4.º y 5.º", "Mar y jue", "4:00 p. m.", 6, 2, "u74"]]}, "pg333": {"tipo": "clase", "g": [["g1", "Primaria", "Lun a vie", "5:00 p. m.", 8, 7, "u74"]]}, "pg334": {"tipo": "clase", "g": [["g1", "Individual", "Sábado", "9:00 a. m.", 4, 1, "u74"]]}, "pg351": {"tipo": "clase", "g": [["g1", "Individual", "Lun a vie", "6:00 p. m.", 5, 2, "u79"], ["g2", "Grupo de 3", "Sábado", "9:00 a. m.", 3, 1, "u79"]]}, "pg352": {"tipo": "clase", "g": [["g1", "Individual", "Mar y jue", "3:00 p. m.", 4, 1, "u79"]]}, "pg353": {"tipo": "clase", "g": [["g1", "Individual", "Mié y vie", "4:00 p. m.", 4, 1, "u79"]]}, "pg354": {"tipo": "clase", "g": [["g1", "Grupo de 6", "Sábado", "2:00 p. m.", 6, 4, "u79"]]}, "pg361": {"tipo": "clase", "g": [["g1", "6 a 12 años", "Lun y mié", "4:00 p. m.", 20, 15, "u81"], ["g2", "13 años en adelante", "Lun y mié", "6:00 p. m.", 20, 11, "u81"]]}, "pg362": {"tipo": "clase", "g": [["g1", "Jóvenes y adultos", "Mar y jue", "7:00 p. m.", 18, 9, "u81"]]}, "pg363": {"tipo": "clase", "g": [["g1", "Todas las edades", "Viernes", "5:00 p. m.", 25, 14, "u82"]]}, "pg364": {"tipo": "clase", "g": [["g1", "Iniciación", "Mar y jue", "4:00 p. m.", 10, 7, "u82"], ["g2", "Avanzado", "Sábado", "10:00 a. m.", 10, 4, "u82"]]}, "pg365": {"tipo": "clase", "g": [["g1", "Desde los 9 años", "Mié y vie", "4:30 p. m.", 8, 5, "u82"]]}, "pg371": {"tipo": "clase", "g": [["g1", "Desde los 14 años", "Mar y jue", "3:00 p. m.", 10, 6, "u84"]]}, "pg372": {"tipo": "clase", "g": [["g1", "Desde los 12 años", "Miércoles", "4:00 p. m.", 12, 5, "u84"]]}, "pg373": {"tipo": "clase", "g": [["g1", "Desde los 14 años", "Vie", "4:00 p. m.", 8, 6, "u84"], ["g2", "Avanzado", "Sábado", "3:00 p. m.", 6, 2, "u84"]]}, "pg374": {"tipo": "clase", "g": [["g1", "Desde los 14 años", "Sábado", "9:00 a. m.", 10, 8, "u85"], ["g2", "Con celular", "Jueves", "5:00 p. m.", 12, 5, "u85"]]}, "pg381": {"tipo": "medida"}, "pg382": {"tipo": "medida"}, "pg383": {"tipo": "medida"}, "pg384": {"tipo": "medida"}, "pg385": {"tipo": "medida"}, "pg386": {"tipo": "medida"}};
const PEDIDOS = [
  { id: 'pd1', codigo: 'A-101', tienda_id: 't23', tienda_nombre: 'Tienda Donde Chepe', estado: 'entregado', total: 25000, subtotal: 22000, descuento: 0, envio: 3000, metodo_pago: 'Efectivo contra entrega', creado: ahora(), cliente_nombre: 'Ana', items: '[]' },
  { id: 'pd2', codigo: 'A-102', tienda_id: 't23', tienda_nombre: 'Tienda Donde Chepe', estado: 'entregado', total: 13000, subtotal: 13000, descuento: 1000, envio: 0, metodo_pago: 'Transferencia (Nequi/Daviplata)', creado: ahora(), cliente_nombre: 'Luis', items: '[]' },
  { id: 'pd3', mq_cod: '4321', codigo: 'R-201', tienda_id: 't25', tienda_nombre: 'Comidas Rápidas La Esquina del Sabor', estado: 'en_camino', total: 39000, subtotal: 36000, descuento: 0, envio: 3000, metodo_pago: 'Efectivo contra entrega', creado: ahora(), cliente_nombre: 'Ana Cliente', cliente_id: 'u4', cliente_tel: '3000000004', items: '[["p251","Hamburguesa con papas",16000,2,""]]', tipo_entrega: 'domicilio', direccion: 'Calle 5 # 3-20', repartidor_id: 'u6', repartidor_nombre: 'Carlos Domi', vehiculo: 'moto', historial: '[]', upd: Date.now() },
  { id: 'pd4', codigo: 'R-150', tienda_id: 't25', tienda_nombre: 'Comidas Rápidas La Esquina del Sabor', estado: 'entregado', total: 18000, subtotal: 18000, descuento: 0, envio: 0, metodo_pago: 'Efectivo contra entrega', creado: ahora(), cliente_nombre: 'Ana Cliente', cliente_id: 'u4', items: '[]', tipo_entrega: 'recoger', historial: '[]', upd: Date.now() - 5 * 86400000 },
  { id: 'pd5', codigo: 'R-202', tienda_id: 't25', tienda_nombre: 'Comidas Rápidas La Esquina del Sabor', estado: 'preparando', total: 5000, subtotal: 5000, descuento: 0, envio: 0, metodo_pago: 'Efectivo contra entrega', creado: ahora(), cliente_nombre: 'Luis Cliente', cliente_id: 'u10', items: '[]', tipo_entrega: 'recoger', historial: '[]', upd: Date.now() }
];
const verPedido = (o, u) => !!u && (u.rol === 'admin' || u.rol === 'gestor' || o.cliente_id === u.id || (u.rol === 'vendedor' && o.tienda_id === u.tienda_id) || (u.rol === 'repartidor' && o.repartidor_id === u.id));

const CFG = {
  APP_NOMBRE: 'Wuaki', APP_ESLOGAN: 'Lo que conecta al Zode de Loba', MONEDA: 'COP', LOCALE: 'es-CO', WHATSAPP_SOPORTE: '3336017008', EMAIL_SOPORTE: 'prod.axv@gmail.com',
  RUBROS: 'Comercio,Gastronomía,Cantinas,Discotecas,Almacén,Ferretería,Hoteles,Carnicería,Farmacia,Depósitos,Gastro bar,Educación,Deporte,Artesanías,Servicios,Muebles,Ropa,Calzado,Bebés y niños,Gimnasio,Hogar a crédito,Papelería,Viajes y carga,Panadería,Belleza',
  BANNER_1: 'Todo nuestro comercio en la palma de tu mano | Tiendas, droguerías, restaurantes, billares, talleres y más del Zode de Loba. | Explorar negocios | #/tiendas | https://img.wuaka.test/portada-pueblo.webp | #0d3b40 |  | ', BANNER_2: 'Malteadas y batidos | La Estación: malteada de fresa, batido de mango y frappé. | Ver la carta | #/t/t26 | https://img.wuaka.test/malteada-fresa.webp | #4a1530 |  | ', BANNER_3: 'Hamburguesa con papas | La Esquina del Sabor: hoy a $16.000. | Pídela ya | #/t/t25 | https://img.wuaka.test/hamburguesa.webp | #3a1d0f |  | ', PROMO_1: 'Mercado a domicilio | Tiendas y fruvers del territorio | Ver tiendas | #/tiendas | https://img.wuaka.test/canasta-frutas.webp | #1e5a32', PROMO_2: '¿Tienes un negocio? | Vende en línea y lleva tu caja en el celular | Registrar mi negocio | #/vender | https://img.wuaka.test/negocio-caja.webp | #14181b',
  METODOS_PAGO: 'Efectivo contra entrega,Transferencia (Nequi/Daviplata),Datáfono', REGISTRO_ABIERTO: 'SI', SOLICITUD_TIENDA: 'SI', TERMINOS_URL: '', PAGINA_TAM: '24', SYNC_SEGUNDOS: '600', ENVIO_GRATIS_DESDE: '0', FEED_ACTIVO: 'SI'
};
const META = { Usuarios: { fields: [] }, Tiendas: { fields: [{ k: 'rubro', l: 'Rubro', t: 'sel', opts: ['Comercio', 'Gastronomía', 'Cantinas', 'Discotecas', 'Almacén', 'Ferretería', 'Hoteles', 'Carnicería', 'Farmacia', 'Depósitos', 'Gastro bar', 'Educación', 'Deporte', 'Artesanías', 'Servicios', 'Muebles', 'Ropa', 'Calzado', 'Bebés y niños', 'Gimnasio', 'Hogar a crédito', 'Papelería', 'Viajes y carga', 'Panadería', 'Belleza'] }], title: 'nombre', can: { l: 1, c: 1, u: 1, d: 1 } }, Productos: { fields: [{ k: 'nombre', l: 'Nombre', t: 'text' }, { k: 'precio', l: 'Precio', t: 'money' }, { k: 'stock', l: 'Existencias', t: 'num' }, { k: 'activo', l: 'Activo', t: 'bool' }], title: 'nombre', can: { l: 1, c: 1, u: 1, d: 1 } }, Pedidos: { fields: [], can: {} } };
// (pruebas de apariencia) los listados de gestión necesitan saber qué columnas mostrar
Object.assign(META.Tiendas, { label: 'Tiendas', icon: 'store' }); Object.assign(META.Productos, { label: 'Productos', icon: 'bag' }); META.Productos.fields.forEach(f => { f.f = f.t === 'bool'; f.o = f.k === 'precio'; });
META.Tiendas.fields = META.Tiendas.fields.concat([{ k: 'nombre', l: 'Nombre', t: 'text' }, { k: 'estado', l: 'Estado', t: 'sel', opts: ['pendiente', 'aprobada', 'activa', 'suspendida'] }]);

// Un estado con video guardado en Google Drive (como lo guarda el servidor al subir un video).
const ESTADOS = [{ id: 'e1', tienda_id: 't25', tienda_id__n: 'Comidas Rápidas La Esquina del Sabor', tipo: 'video', media: 'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrStUvWxYz0123456', portada: 'https://img.wuaka.test/salchipapa.webp', descripcion: 'Salchipapa + jugo natural a $14.000 este fin de semana.', cta: 'ninguno', producto_id: '', creado: new Date().toISOString(), aprobado: new Date().toISOString() }];
const ULTIMO = {};
/* ===== Fase B · estado y acciones de la maqueta (mq.*) ===== */
var MQ = { partidas: [], solis: [], seq: 300 };
var TOK_DUENO = { t24: 'tok-billar', t25: 'tok-esquina', t28: 'tok-rancho', t26: 'tok-friorico' };
var CONFIANZA = { default: ['u6'] };
function crearPedidos(p, user) {
  var por = {};
  (p.items || []).forEach(function (i) { var tl = String(i.id).split('~'); var pr = PRODUCTOS.find(function (x) { return x.id === tl[0]; }); if (!pr) return; (por[pr.tienda_id] = por[pr.tienda_id] || []).push([pr.id, pr.nombre + (tl[1] ? (tl[1][0] === '=' ? ': ' + tl[1].split('=')[1] : ' · talla ' + tl[1]) : ''), pr.precio, Number(i.c) || 1, pr.imagen]); });
  var out = [];
  Object.keys(por).forEach(function (tid) {
    var t = TIENDAS.find(function (x) { return x.id === tid; }) || {}; var items = por[tid];
    var sub = items.reduce(function (a, i) { return a + i[2] * i[3]; }, 0);
    var mesa = /^Mesa\s*(\d+)/i.exec(p.nota || ''); var dom = p.tipo_entrega === 'domicilio';
    var envio = dom ? 3000 : 0; var n = ++MQ.seq; var cod = String(1000 + (n * 7919) % 9000);
    var ped = { id: 'pd' + n, codigo: (t.rubro === 'restaurante' || /Rancho|Esquina|Estaci/.test(t.nombre || '') ? 'R-' : 'A-') + n, tienda_id: tid, tienda_nombre: t.nombre || '', estado: 'pendiente', total: sub + envio, subtotal: sub, descuento: 0, envio: envio, metodo_pago: p.metodo_pago || 'Efectivo contra entrega', creado: ahora(), cliente_nombre: user ? user.nombre : '', cliente_id: user ? user.id : '', items: JSON.stringify(items), tipo_entrega: mesa ? 'mesa' : (p.tipo_entrega || 'recoger'), zona_id: p.zona_id, direccion: p.direccion || '', nota: p.nota || '', telefono: p.telefono || '', mesa: mesa ? mesa[1] : '', mq_cod: cod, historial: JSON.stringify([['pendiente', ahora(), user ? user.nombre : '']]), upd: Date.now() };
    PEDIDOS.push(ped); out.push({ id: ped.id, codigo: ped.codigo, tienda_id: tid, tienda_nombre: ped.tienda_nombre, total: ped.total, mesa: ped.mesa, nota_recibida: p.nota || '' });
  });
  return out;
}
function mqErr(m) { return { ok: false, error: m }; }
function mqDueno(tid) { return TOK_DUENO[tid] || ''; }
function mqRec(tid, rid) { var d = llamar('wk.tablero.pub', { tienda_id: tid }, ''); var r = d.ok ? (d.data.recursos || []).filter(function (x) { return x.id === rid; })[0] : null; return r || null; }
function mqCuenta(pa) {
  var rec = mqRec(pa.tienda_id, pa.recurso_id) || {}; var min = Math.max(1, Math.round((Date.now() - pa.ini) / 60000)) + (pa.min_extra || 0);
  var vt = wkValorTiempo_(rec.tarifa, rec.unidad, min); var cons = (pa.consumo || []).reduce(function (a, i) { return a + i.p * i.c; }, 0);
  return { mesa: pa.mesa, tiempo_min: min, valor_tiempo: vt, consumo: cons, items: pa.consumo || [], total: Math.round(vt + cons) };
}
function mqPartidaOut(pa) { var o = JSON.parse(JSON.stringify(pa)); o.cuenta_ver = pa.cuenta_enviada ? pa.cuenta_enviada : null; o.min = Math.max(0, Math.round((Date.now() - pa.ini) / 60000)) + (pa.min_extra || 0); return o; }
function mqSimular(s) {
  var dt = Date.now() - s.creado; var pid = function (id) { return s.ofertas.some(function (o) { return o.domi_id === id; }); };
  if (s.estado !== 'buscando') return;
  if (dt > 7000 && !pid('u7')) s.ofertas.push({ id: 'of' + (++MQ.seq), domi_id: 'u7', nombre: 'Luis Mejía', vehiculo: 'Moto', rating: 4.8, entregas: 212, eta: 4, valor: s.oferta + 500, tipo: 'contra' });
  if (dt > 13000 && !pid('u8')) s.ofertas.push({ id: 'of' + (++MQ.seq), domi_id: 'u8', nombre: 'Yeison Pérez', vehiculo: 'Moto', rating: 4.6, entregas: 96, eta: 7, valor: s.oferta, tipo: 'acepta' });
}
function mqApi(action, p, user) {
  var ok = function (d) { return { ok: true, data: d }; };
  switch (action) {
    case 'mq.partida.iniciar': {
      if (!user) return mqErr('Ingresa para iniciar una partida.');
      var rec = mqRec(p.tienda_id, p.recurso_id); if (!rec) return mqErr('Esa mesa no existe.'); if (rec.estado !== 'libre') return mqErr('Esa mesa ya no está libre. Escoge otra.');
      var ab = llamar('wk.cuenta.abrir', { tienda_id: p.tienda_id, recurso_id: p.recurso_id }, mqDueno(p.tienda_id)); if (!ab.ok) return mqErr(ab.error || 'No se pudo abrir la mesa.');
      var cid = ab.data.cuenta.id; var f = wkFilas_('WK_Cuentas').filter(function (x) { return x.id === cid; })[0];
      if (f) { var ini = Date.now() - 38 * 60000; f.apertura_ms = ini; f.apertura = Utilities.formatDate(new Date(ini), WK_ZONA, "yyyy-MM-dd'T'HH:mm:ss"); f.cliente = user.nombre; wkActualizar_('WK_Cuentas', f._fila, f); }
      var js = (p.jugadores || []).slice(0, 4).map(function (n, i) { return { n: String(n || ('Jugador ' + (i + 1))).slice(0, 18), g: 0, eq: p.modo === '2v2' ? (i < 2 ? 'A' : 'B') : '' }; });
      var pa = { id: 'pa' + (++MQ.seq), tienda_id: p.tienda_id, recurso_id: p.recurso_id, mesa: rec.nombre, detalle: rec.detalle, cuenta_id: cid, cliente_id: user.id, juego: p.juego || 'bola8', modo: p.modo || '1v1', jugadores: js, apuesta: p.apuesta || '', a_cuantas: Number(p.a_cuantas) || 5, ini: Date.now() - 38 * 60000, min_extra: 0, consumo: [], estado: 'jugando', cuenta_pedida: false, cuenta_enviada: null, destino: '' };
      MQ.partidas.push(pa); return ok(mqPartidaOut(pa));
    }
    case 'mq.partida.get': { var g = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; return g ? ok(mqPartidaOut(g)) : mqErr('Esa partida ya terminó.'); }
    case 'mq.partida.mia': { if (!user) return ok(null); var m = MQ.partidas.filter(function (x) { return x.cliente_id === user.id && x.estado !== 'cerrada'; }).pop(); return ok(m ? mqPartidaOut(m) : null); }
    case 'mq.partida.punto': { var a = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; if (!a) return mqErr('No existe.'); var j = a.jugadores[p.idx]; if (!j) return mqErr('No existe.'); j.g = Math.max(0, j.g + (p.d > 0 ? 1 : -1)); return ok(mqPartidaOut(a)); }
    case 'mq.partida.consumo': {
      var c = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; if (!c) return mqErr('No existe.');
      var it = c.consumo.filter(function (x) { return x.id === p.item.id; })[0]; if (it) it.c += 1; else c.consumo.push({ id: p.item.id, n: p.item.n, p: p.item.p, c: 1, e: 'pedido' });
      llamar('wk.cuenta.items', { tienda_id: c.tienda_id, id: c.cuenta_id, items: c.consumo }, mqDueno(c.tienda_id)); return ok(mqPartidaOut(c));
    }
    case 'mq.partida.pedir': { var q = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; if (!q) return mqErr('No existe.'); q.cuenta_pedida = true; q.pedida_en = Date.now(); return ok(mqPartidaOut(q)); }
    case 'mq.partida.cola': {
      if (!user || !(user.rol === 'vendedor' || user.rol === 'admin')) return ok([]);
      return ok(MQ.partidas.filter(function (x) { return x.estado !== 'cerrada' && (user.rol === 'admin' || x.tienda_id === user.tienda_id); }).map(function (x) { var o = mqPartidaOut(x); o.cuenta_prev = mqCuenta(x); return o; }));
    }
    case 'mq.partida.enviar': {
      var e = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; if (!e) return mqErr('No existe.');
      e.cuenta_enviada = mqCuenta(e); e.destino = p.destino === 'mesera' ? 'mesera' : 'pantalla'; return ok(mqPartidaOut(e));
    }
    case 'mq.partida.cobrar': {
      var z = MQ.partidas.filter(function (x) { return x.id === p.id; })[0]; if (!z) return mqErr('No existe.');
      llamar('wk.cuenta.items', { tienda_id: z.tienda_id, id: z.cuenta_id, items: z.consumo, cliente: (z.jugadores[0] || {}).n }, mqDueno(z.tienda_id));
      var r = llamar('wk.cuenta.cerrar', { tienda_id: z.tienda_id, id: z.cuenta_id, metodo: p.metodo || 'efectivo' }, mqDueno(z.tienda_id)); if (!r.ok) return mqErr(r.error || 'No se pudo cerrar.');
      z.estado = 'cerrada'; z.cobrada = r.data.cuenta; return ok(mqPartidaOut(z));
    }
    case 'mq.domi.pedir': {
      if (!user || !(user.rol === 'vendedor' || user.rol === 'admin')) return mqErr('Solo el negocio pide domiciliario.');
      var pd = PEDIDOS.filter(function (x) { return x.id === p.pedido_id; })[0]; if (!pd) return mqErr('No existe el pedido.');
      if (wk610EsVitrina_(pd.tienda_id)) return mqErr('Con el plan Vitrina los pedidos son para recoger. Pasa a Negocio para tener domicilios.');
      MQ.solis = MQ.solis.filter(function (x) { return x.pedido_id !== pd.id; });
      var s = { id: 'sd' + (++MQ.seq), pedido_id: pd.id, codigo: pd.codigo, tienda_id: pd.tienda_id, tienda_nombre: pd.tienda_nombre, cliente: pd.cliente_nombre, direccion: pd.direccion || 'Barrio Centro, frente al parque', km: 1.2, oferta: Math.max(1500, Number(p.oferta) || 3000), confianza: !!p.confianza, todos: !p.confianza, estado: 'buscando', creado: Date.now(), ofertas: [], total: pd.total, items: JSON.parse(pd.items || '[]').length };
      MQ.solis.push(s); return ok(s);
    }
    case 'mq.domi.sol': { var ss = MQ.solis.filter(function (x) { return x.pedido_id === p.pedido_id; })[0]; if (!ss) return ok(null); mqSimular(ss); return ok(ss); }
    case 'mq.domi.todos': { var s2 = MQ.solis.filter(function (x) { return x.id === p.id; })[0]; if (s2) s2.todos = true; return ok(s2 || null); }
    case 'mq.domi.disponibles': {
      if (!user || user.rol !== 'repartidor') return ok([]);
      return ok(MQ.solis.filter(function (x) { return x.estado === 'buscando' && (x.todos || (Date.now() - x.creado > 18000) || (CONFIANZA.default.indexOf(user.id) >= 0)); }).map(function (x) { var o = JSON.parse(JSON.stringify(x)); o.mia = x.ofertas.filter(function (y) { return y.domi_id === user.id; })[0] || null; o.de_confianza = x.confianza && CONFIANZA.default.indexOf(user.id) >= 0; return o; }));
    }
    case 'mq.domi.responder': {
      var sr = MQ.solis.filter(function (x) { return x.id === p.id; })[0]; if (!sr || sr.estado !== 'buscando') return mqErr('Ese domicilio ya fue asignado.');
      sr.ofertas = sr.ofertas.filter(function (y) { return y.domi_id !== user.id; });
      if (p.accion === 'rechazar') return ok(sr);
      sr.ofertas.push({ id: 'of' + (++MQ.seq), domi_id: user.id, nombre: user.nombre, vehiculo: 'Moto', rating: 4.9, entregas: 340, eta: 3, valor: p.accion === 'aceptar' ? sr.oferta : Math.max(1000, Number(p.valor) || sr.oferta), tipo: p.accion === 'aceptar' ? 'acepta' : 'contra' }); return ok(sr);
    }
    case 'mq.domi.elegir': {
      var se = MQ.solis.filter(function (x) { return x.id === p.id; })[0]; if (!se) return mqErr('No existe.'); var of = se.ofertas.filter(function (y) { return y.id === p.oferta_id; })[0]; if (!of) return mqErr('Esa oferta ya no está.');
      var pe = PEDIDOS.filter(function (x) { return x.id === se.pedido_id; })[0]; se.estado = 'asignada'; se.elegido = of;
      if (pe) { pe.repartidor_id = of.domi_id; pe.repartidor_nombre = of.nombre; pe.envio = of.valor; pe.total = pe.subtotal + of.valor; pe.tipo_entrega = 'domicilio'; var h = JSON.parse(pe.historial || '[]'); h.push(['asignado', ahora(), 'Domiciliario: ' + of.nombre]); pe.historial = JSON.stringify(h); }
      return ok(se);
    }
    case 'mq.domi.mias': {
      if (!user || user.rol !== 'repartidor') return ok({ activas: [], hechas: [], gana_hoy: 0, n_hoy: 0 });
      var mine = PEDIDOS.filter(function (x) { return x.repartidor_id === user.id; });
      var hist = mine.filter(function (x) { return x.estado === 'entregado'; });
      var base = user.id === 'u6' ? 18500 : 0;
      return ok({ activas: mine.filter(function (x) { return x.estado !== 'entregado' && x.estado !== 'cancelado'; }), hechas: hist, gana_hoy: base + hist.reduce(function (a, x) { return a + (x.envio || 0); }, 0), n_hoy: (user.id === 'u6' ? 5 : 0) + hist.length });
    }
    case 'mq.domi.avanzar': {
      var px = PEDIDOS.filter(function (x) { return x.id === p.id && x.repartidor_id === (user && user.id); })[0]; if (!px) return mqErr('No es tu entrega.');
      if (p.a === 'entregado' && String(p.codigo || '') !== px.mq_cod) return mqErr('El código no coincide. Pídeselo al cliente.');
      var hh = JSON.parse(px.historial || '[]'); hh.push([p.a, ahora(), user.nombre]); px.historial = JSON.stringify(hh); px.estado = p.a; px.upd = Date.now(); return ok(px);
    }
  }
  return mqErr('Acción no soportada en la maqueta: ' + action);
}
/* ===== Wuaki 6.12 · avisos en la campana, asignación automática del domiciliario,
 *  códigos de retiro y de entrega, y pantalla de preparación (cocina y barra) ===== */
MQ.notifs = []; MQ.nseq = 0; MQ.prep = {}; MQ.prepT = {};
var PREP_COD = { t28: 'COC-4K7P', t25: 'COC-9X2M', t26: 'COC-5B8R', t24: 'COC-2H6W', t20: 'ALI-7D3Q', t21: 'ALI-3F6N', t23: 'ALI-8T2C', t27: 'ALI-4R9V', t22: 'TAL-5P8M', t29: 'TAL-6V1S', t30: 'ALI-2A6G', t34: 'ALI-9M4L' };
/** Tipo de pantalla según el negocio: preparación (comida y bebida), alistamiento (tiendas y droguerías) o trabajos (talleres y servicio técnico). */
function prepTipo612(tid) { var t = TIENDAS.filter(function (x) { return x.id === tid; })[0] || {}; var k = (t.rubro || '') + ' ' + (t.nombre || ''); if (/taller|repuest|t[eé]cni|celular|lavader|papeler|sastr|ferreter|mueble|carpinter/i.test(k)) return 'trabajos'; if (/gastro|restau|comida|r[aá]pida|panad|helad|bar\b|cantina|discot|caf[eé]|cocteler|pasteler|asader|pizz|billar|jugo/i.test(k)) return 'preparacion'; return 'alistamiento'; }
var NCOLS = ['id', 'titulo', 'mensaje', 'ref', 'tipo', 'creado', 'leida'];
var PCOLS = ['id', 'codigo', 'tienda_id', 'tienda_nombre', 'estado', 'total', 'subtotal', 'descuento', 'envio', 'metodo_pago', 'creado', 'cliente_nombre', 'cliente_id', 'items', 'tipo_entrega', 'repartidor_id', 'repartidor_nombre', 'historial', 'upd', 'mq_cod', 'mq_ret', 'mesa', 'direccion'];
var BEBIDA612 = /jugo|gaseosa|cerveza|malteada|batido|frapp|limonada|tinto|caf[eé]|agua|c[oó]ctel|michelada|bebida|soda|t[eé] helado|smoothie|chicha|avena|kumis|refresco|aguardiente|ron\b|whisky/i;
function m612(n) { return '$ ' + Number(n || 0).toLocaleString('es-CO'); }
function staff612(tid, cargo) {
  var ids = []; Object.keys(USUARIOS).forEach(function (k) { var u = USUARIOS[k]; if (u.rol === 'vendedor' && u.tienda_id === tid && (!cargo || u.cargo === cargo) && ids.indexOf(u.id) < 0) ids.push(u.id); });
  return ids;
}
function avisa612(uids, titulo, mensaje, ref, tipo) {
  (Array.isArray(uids) ? uids : [uids]).filter(Boolean).forEach(function (u) {
    MQ.notifs.push({ id: 'n' + (++MQ.nseq), seq: MQ.nseq, usuario_id: u, titulo: titulo, mensaje: mensaje, ref: ref || '', tipo: tipo || 'pedido', creado: new Date().toISOString(), leida: false });
  });
  if (MQ.notifs.length > 400) MQ.notifs = MQ.notifs.slice(-300);
}
function mis612(user) { return user ? MQ.notifs.filter(function (n) { return n.usuario_id === user.id; }) : []; }
function tipoTxt612(x) { return x.tipo_entrega === 'domicilio' ? 'Domicilio' : x.tipo_entrega === 'mesa' ? 'Mesa ' + (x.mesa || '') : 'Para recoger'; }
function ret612(x) { if (!x.mq_ret) { var n = Number(String(x.id).replace(/\D/g, '')) || 7; x.mq_ret = String(1000 + (n * 4999 + 311) % 9000); } return x.mq_ret; }
function hist612(x, est, quien) { var h = JSON.parse(x.historial || '[]'); h.push([est, ahora(), quien || '']); x.historial = JSON.stringify(h); x.upd = Date.now(); }

/** Asigna el domicilio a quien hizo la oferta y avisa a los tres: domiciliario, negocio y cliente. */
function asigna612(se, of) {
  var pe = PEDIDOS.filter(function (x) { return x.id === se.pedido_id; })[0]; se.estado = 'asignada'; se.elegido = of;
  if (!pe) return;
  pe.repartidor_id = of.domi_id; pe.repartidor_nombre = of.nombre; pe.envio = of.valor; pe.total = pe.subtotal + of.valor; pe.tipo_entrega = 'domicilio';
  ret612(pe); hist612(pe, 'asignado', 'Domiciliario: ' + of.nombre);
  avisa612(of.domi_id, 'Te escogieron para ' + pe.codigo, 'Recoge en ' + pe.tienda_nombre + ' · ' + m612(of.valor) + ' para ti. Código de retiro: ' + pe.mq_ret, pe.id, 'domiciliario');
  avisa612(staff612(pe.tienda_id), of.nombre + ' va por ' + pe.codigo, (of.vehiculo || 'Moto') + ' · llega en ' + (of.eta || 4) + ' min. Al recoger te muestra el código ' + pe.mq_ret + '.', pe.id, 'domiciliario');
  avisa612(pe.cliente_id, 'Tu pedido ' + pe.codigo + ' va con ' + of.nombre, 'Tu código de entrega es ' + pe.mq_cod + '. Dáselo al domiciliario solo cuando tengas tu pedido.', pe.id, 'pedido');
}

/* --- pedidos nuevos: aviso al negocio --- */
var _crear612 = crearPedidos;
crearPedidos = function (p, user) {
  var out = _crear612(p, user);
  out.forEach(function (o) {
    var x = PEDIDOS.filter(function (y) { return y.id === o.id; })[0]; if (!x) return; x.upd = Date.now();
    var interno = user && user.rol === 'vendedor' && user.tienda_id === x.tienda_id;   // lo tomó el mesero: va directo a la cocina
    if (interno) { x.estado = 'aceptado'; hist612(x, 'aceptado', user.nombre); x.cliente_nombre = (x.mesa ? 'Mesa ' + x.mesa + ' · ' : '') + 'atendió ' + String(user.nombre).split(' ')[0]; }
    avisa612(staff612(x.tienda_id).filter(function (id) { return !user || id !== user.id; }), (interno ? 'Comanda ' : 'Nuevo pedido ') + x.codigo, tipoTxt612(x) + ' · ' + m612(x.total) + ' · ' + (x.cliente_nombre || 'Cliente'), x.id, 'pedido');
  });
  return out;
};

/* --- cambios de estado hechos por el negocio --- */
function estado612(x, antes, user) {
  if (!x || x.estado === antes) return;
  var t = x.tienda_nombre, c = x.codigo, cli = x.cliente_id, dom = x.tipo_entrega === 'domicilio';
  var M = {
    aceptado: ['Aceptaron tu pedido ' + c, t + ' ya lo tiene. Te avisamos cuando lo estén preparando.'],
    preparando: ['Están preparando tu pedido ' + c, t + ' ya empezó a prepararlo.'],
    listo: dom ? ['Tu pedido ' + c + ' está listo', x.repartidor_nombre ? x.repartidor_nombre + ' va a recogerlo.' : 'Estamos buscando al domiciliario.'] : x.tipo_entrega === 'mesa' ? null : ['Tu pedido ' + c + ' está listo', 'Ya puedes recogerlo en ' + t + '.'],
    en_camino: ['Tu pedido ' + c + ' va en camino', (x.repartidor_nombre || 'El domiciliario') + ' ya salió. Tu código de entrega es ' + (x.mq_cod || '') + '.'],
    entregado: ['Pedido ' + c + ' entregado', '¡Gracias por comprar en ' + t + '! Califica cómo te fue.'],
    rechazado: ['No pudieron atender tu pedido ' + c, x.motivo || 'El negocio no pudo recibirlo.'],
    cancelado: ['Se canceló tu pedido ' + c, x.motivo || 'El negocio lo canceló.']
  }[x.estado];
  if (M && cli) avisa612(cli, M[0], M[1], x.id, 'pedido');
  if (x.estado === 'listo' && x.tipo_entrega === 'mesa') avisa612(staff612(x.tienda_id, 'mesero'), 'Mesa ' + (x.mesa || '') + ': listo para servir', c + ' · ' + JSON.parse(x.items || '[]').map(function (i) { return i[3] + '× ' + i[1]; }).join(', '), x.id, 'pedido');
  if (x.estado === 'entregado') avisa612(staff612(x.tienda_id), c + ' entregado', (x.repartidor_nombre ? x.repartidor_nombre + ' lo entregó a ' : 'Entregado a ') + (x.cliente_nombre || 'el cliente') + '.', x.id, 'pedido');
}

/* --- acciones de la maqueta (mq.*): domicilios y pantalla de preparación --- */
var _mq612 = mqApi;
mqApi = function (action, p, user) {
  var ok = function (d) { return { ok: true, data: d }; };
  p = p || {};
  if (action === 'mq.domi.responder' && p.accion === 'aceptar') {
    var sr = MQ.solis.filter(function (x) { return x.id === p.id; })[0];
    var r0 = _mq612(action, p, user); if (!r0.ok || !sr) return r0;
    var mia = sr.ofertas.filter(function (y) { return y.domi_id === user.id; })[0];
    if (mia && sr.estado === 'buscando') asigna612(sr, mia);   // aceptó el precio del negocio: el pedido es suyo
    return ok(sr);
  }
  if (action === 'mq.domi.responder' && p.accion === 'contra') {
    var r1 = _mq612(action, p, user); var s1 = r1.ok ? r1.data : null;
    if (s1) avisa612(staff612(s1.tienda_id), user.nombre + ' te ofrece ' + m612(p.valor) + ' por ' + s1.codigo, 'Escoge la oferta que más te convenga en el pedido.', s1.pedido_id, 'domiciliario');
    return r1;
  }
  if (action === 'mq.domi.elegir') {
    var se = MQ.solis.filter(function (x) { return x.id === p.id; })[0]; if (!se) return mqErr('No existe.');
    var of = se.ofertas.filter(function (y) { return y.id === p.oferta_id; })[0]; if (!of) return mqErr('Esa oferta ya no está.');
    asigna612(se, of); return ok(se);
  }
  if (action === 'mq.domi.pedir') {
    var r2 = _mq612(action, p, user);
    if (r2.ok) { var s2 = r2.data; avisa612(['u6'], 'Nueva solicitud de domicilio', s2.tienda_nombre + ' · ' + m612(s2.oferta) + ' · ' + s2.km + ' km', 'ENT', 'domiciliario'); }
    return r2;
  }
  if (action === 'mq.domi.avanzar') {
    var px = PEDIDOS.filter(function (x) { return x.id === p.id; })[0]; var antes = px ? px.estado : '';
    var r3 = _mq612(action, p, user); if (r3.ok && px) { px.upd = Date.now(); estado612(px, antes, user); }
    return r3;
  }
  if (action === 'mq.domi.mias') {
    var r4 = _mq612(action, p, user); if (r4.ok) (r4.data.activas || []).forEach(function (x) { ret612(x); });
    return r4;
  }
  if (/^mq\.prep\./.test(action)) return prep612(action, p, user);
  if (action === 'mq.domi.retiro') return retiro612(p, user);
  return _mq612(action, p, user);
};

/* ---------- pantalla de preparación ---------- */
function prepCfg612(tid) { var c = MQ.prep[tid]; if (!c) c = MQ.prep[tid] = { codigo: PREP_COD[tid] || ('COC-' + Math.random().toString(36).slice(2, 6).toUpperCase()), zonas: tid === 't28' }; return c; }
function prepTienda612(codigo) { var k = Object.keys(PREP_COD).concat(Object.keys(MQ.prep)).filter(function (tid) { return prepCfg612(tid).codigo === String(codigo || '').trim().toUpperCase(); })[0]; return k || ''; }
function zonaDe612(nombre) { return BEBIDA612.test(nombre || '') ? 'barra' : 'cocina'; }
function prepTickets612(tid, cfg) {
  var out = [], now = Date.now();
  PEDIDOS.filter(function (x) { return x.tienda_id === tid && ['aceptado', 'preparando', 'listo'].indexOf(x.estado) >= 0; }).forEach(function (x) {
    var items = JSON.parse(x.items || '[]').map(function (i) { return { n: i[1], c: i[3], z: cfg.zonas ? zonaDe612(i[1]) : 'cocina' }; });
    x.prep = x.prep || {};
    var h = JSON.parse(x.historial || '[]'); var acep = h.filter(function (e) { return e[0] === 'aceptado'; })[0];
    var desde = acep ? Date.parse(acep[1]) : Date.parse(x.creado);
    if (x.estado === 'listo') { var lis = h.filter(function (e) { return e[0] === 'listo'; }).pop(); if (lis && now - Date.parse(lis[1]) > 15 * 60000) return; }
    out.push({ id: x.id, fuente: 'pedido', codigo: x.codigo, tipo: x.tipo_entrega, mesa: x.mesa || '', cliente: x.cliente_nombre || '', nota: String(x.nota || '').replace(/^Mesa\s*\d+\s*·?\s*/i, ''), estado: x.estado, prep: x.prep, items: items, desde: desde || now, repartidor: x.repartidor_nombre || '' });
  });
  wkFilas_('WK_Cuentas').filter(function (c) { return String(c.tienda_id) === tid && c.estado === 'abierta'; }).forEach(function (c) {
    var its = wkJson_(c.items, []); var pend = [];
    its.forEach(function (it, i) { if (it.e !== 'pedido' && it.e !== 'preparando') return; var k = c.id + ':' + i + ':' + it.n; if (!MQ.prepT[k]) MQ.prepT[k] = now; pend.push({ i: i, n: it.n, c: it.c, z: cfg.zonas ? zonaDe612(it.n) : 'cocina', e: it.e, t: MQ.prepT[k] }); });
    if (!pend.length) return;
    out.push({ id: c.id, fuente: 'comanda', codigo: 'Comanda', tipo: 'mesa', mesa: String(c.recurso_nombre || '').replace(/\D/g, '') || c.recurso_nombre, cliente: c.cliente || '', nota: c.nota || '', estado: pend.some(function (x) { return x.e === 'preparando'; }) ? 'preparando' : 'aceptado', prep: {}, items: pend, desde: Math.min.apply(null, pend.map(function (x) { return x.t; })) });
  });
  return out.sort(function (a, b) { return a.desde - b.desde; });
}
function prep612(action, p, user) {
  var ok = function (d) { return { ok: true, data: d }; };
  if (action === 'mq.prep.cfg' || action === 'mq.prep.nuevo' || action === 'mq.prep.zonas') {
    if (!user || user.rol !== 'vendedor' || ['dueno', 'administrador'].indexOf(user.cargo || 'dueno') < 0) return mqErr('Solo el dueño o el administrador del negocio configura la pantalla.');
    var c = prepCfg612(user.tienda_id);
    if (action === 'mq.prep.nuevo') { var cod; do { cod = 'COC-' + Math.random().toString(36).slice(2, 6).toUpperCase(); } while (prepTienda612(cod)); c.codigo = cod; }
    if (action === 'mq.prep.zonas') c.zonas = !!p.zonas;
    return ok({ codigo: c.codigo, zonas: prepTipo612(user.tienda_id) === 'preparacion' ? c.zonas : false, tienda_id: user.tienda_id, tipo: prepTipo612(user.tienda_id) });
  }
  var tid = prepTienda612(p.codigo); if (!tid) return mqErr('Ese código no existe o el negocio generó uno nuevo. Pídele el código al dueño.');
  var cfg = prepCfg612(tid); var t = TIENDAS.filter(function (x) { return x.id === tid; })[0] || {};
  if (prepTipo612(tid) !== 'preparacion') cfg.zonas = false;
  if (action === 'mq.prep.entrar') return ok({ tienda_id: tid, tienda_nombre: t.nombre || '', zonas: cfg.zonas, tipo: prepTipo612(tid) });
  if (action === 'mq.prep.cola') { semilla612(tid); return ok({ tienda_nombre: t.nombre || '', zonas: cfg.zonas, tipo: prepTipo612(tid), tickets: prepTickets612(tid, cfg), ahora: Date.now() }); }
  if (action === 'mq.prep.marcar') {
    var z = p.zona === 'barra' ? 'barra' : 'cocina'; var e = p.estado === 'listo' ? 'listo' : 'preparando';
    if (p.fuente === 'comanda') {
      var cu = wkFilas_('WK_Cuentas').filter(function (x) { return x.id === p.id && String(x.tienda_id) === tid; })[0]; if (!cu) return mqErr('Esa comanda ya se cerró.');
      var its = wkJson_(cu.items, []); its.forEach(function (it) { if ((it.e === 'pedido' || it.e === 'preparando') && (!cfg.zonas || p.zona === 'todo' || zonaDe612(it.n) === z)) it.e = e; });
      cu.items = JSON.stringify(its); wkActualizar_('WK_Cuentas', cu._fila, cu);
      if (e === 'listo') avisa612(staff612(tid, 'mesero').concat(staff612(tid, 'dueno')), 'Mesa ' + String(cu.recurso_nombre || '').replace(/\D/g, '') + ': listo para servir', (p.zona === 'barra' ? 'Las bebidas' : 'La comida') + ' de la comanda ya salió.', 'MESAS', 'pedido');
      return ok({ id: cu.id });
    }
    var x = PEDIDOS.filter(function (y) { return y.id === p.id && y.tienda_id === tid; })[0]; if (!x) return mqErr('Ese pedido ya no está.');
    x.prep = x.prep || {}; var zonas = cfg.zonas ? ['cocina', 'barra'] : ['cocina'];
    var tiene = function (zz) { return JSON.parse(x.items || '[]').some(function (i) { return (cfg.zonas ? zonaDe612(i[1]) : 'cocina') === zz; }); };
    if (p.zona === 'todo' || !cfg.zonas) zonas.forEach(function (zz) { x.prep[zz] = e; }); else x.prep[z] = e;
    var antes = x.estado;
    if (e === 'preparando' && x.estado === 'aceptado') { x.estado = 'preparando'; hist612(x, 'preparando', 'Cocina'); }
    var todo = zonas.every(function (zz) { return !tiene(zz) || x.prep[zz] === 'listo'; });
    if (todo && x.estado !== 'listo') { if (x.estado === 'aceptado') hist612(x, 'preparando', 'Cocina'); x.estado = 'listo'; hist612(x, 'listo', 'Cocina'); }
    x.upd = Date.now(); estado612(x, antes, null);
    if (x.estado === 'listo' && antes !== 'listo') avisa612(staff612(tid, 'dueno').concat(staff612(tid, 'administrador'), staff612(tid, 'vendedor')), x.codigo + ' está listo', tipoTxt612(x) + (x.tipo_entrega === 'domicilio' && !x.repartidor_id ? ' · pide el domiciliario ahora' : ''), x.id, 'pedido');
    return ok({ id: x.id, estado: x.estado, prep: x.prep });
  }
  return mqErr('Acción no soportada en la maqueta: ' + action);
}


/** Pedidos de ejemplo la primera vez que se abre la pantalla de la droguería o del taller. */
function semilla612(tid) {
  MQ.sem612 = MQ.sem612 || {}; if (MQ.sem612[tid]) return; MQ.sem612[tid] = 1;
  var ana = USUARIOS['tok-cli'];
  var S = { t20: [[{ id: 'p203', c: 1 }, { id: 'p201', c: 1 }], 'domicilio', 'Calle 8 # 4-15, Barranco'], t22: [[{ id: 'p224', c: 1 }], 'recoger', 'Moto Bóxer 100, cambio de aceite incluido'], t29: [], t21: [], t23: [], t27: [] }[tid];
  if (!S || !S.length) return;
  var out = _crear612({ items: S[0], tipo_entrega: S[1], direccion: S[1] === 'domicilio' ? S[2] : '', nota: S[1] === 'domicilio' ? '' : S[2], metodo_pago: 'Efectivo contra entrega' }, ana);
  out.forEach(function (o) { var x = PEDIDOS.filter(function (y) { return y.id === o.id; })[0]; if (x) { x.estado = 'aceptado'; hist612(x, 'aceptado', 'Negocio'); } });
}
/** El negocio escribe el código de retiro que le dice el domiciliario: si coincide, el pedido sale en camino. */
function retiro612(p, user) {
  var x = PEDIDOS.filter(function (y) { return y.id === p.pedido_id; })[0];
  if (!x || !user || !((user.rol === 'vendedor' && user.tienda_id === x.tienda_id) || user.rol === 'admin')) return mqErr('No tienes acceso a este pedido.');
  if (!x.repartidor_id) return mqErr('Este pedido todavía no tiene domiciliario.');
  if (['aceptado', 'preparando', 'listo'].indexOf(x.estado) < 0) return mqErr('Este pedido ya salió o ya se entregó.');
  if (String(p.codigo || '').replace(/\D/g, '') !== String(ret612(x))) return mqErr('El código no coincide. Pídele al domiciliario que te lo repita; si no coincide, no entregues el pedido.');
  var antes = x.estado;
  if (x.estado !== 'listo') hist612(x, 'listo', user.nombre);
  x.estado = 'en_camino'; x.retirado = ahora(); hist612(x, 'en_camino', 'Recogió ' + x.repartidor_nombre);
  estado612(x, antes, user);
  avisa612(x.repartidor_id, 'Recogiste ' + x.codigo, 'Ve a entregar a ' + (x.cliente_nombre || 'el cliente') + '. Al llegar, pídele su código de entrega.', x.id, 'domiciliario');
  return { ok: true, data: Object.assign({}, x) };
}
/* ---------- avisos (campana) y sincronización ---------- */
var _datos612 = datosApp;
datosApp = function (action, p, user) {
  p = p || {};
  if (action === 'sync') {
    var v = p.v || {}, out = { v: {}, ch: {} };
    if (!user) return { ok: true, data: out };
    var mis = mis612(user);
    var nuevas = v.n612 === undefined ? mis.filter(function (n) { return !n.leida && !n.ent && Date.now() - Date.parse(n.creado) < 10 * 60000; }) : mis.filter(function (n) { return n.seq > Number(v.n612); });
    nuevas.forEach(function (n) { n.ent = true; });
    nuevas = nuevas.slice().sort(function (a, b) { return b.seq - a.seq; });
    if (nuevas.length) out.ch.Notificaciones = tabla(NCOLS, nuevas);
    out.v.n612 = MQ.nseq;
    if (v.p612 !== undefined) { var cam = PEDIDOS.filter(function (x) { return verPedido(x, user) && Number(x.upd || 0) > Number(v.p612); }); if (cam.length) out.ch.Pedidos = tabla(PCOLS, cam); }
    out.v.p612 = Date.now();
    out.nu = mis.filter(function (n) { return !n.leida; }).length;
    return { ok: true, data: out };
  }
  if (action === 'list' && p.e === 'Notificaciones') {
    var l = mis612(user).filter(function (n) { return !(p.f && p.f.leida === false) || !n.leida; }).slice().reverse().slice(0, Number(p.n) || 40);
    return { ok: true, data: tabla(NCOLS, l) };
  }
  if (action === 'bulk' && p.e === 'Notificaciones') { mis612(user).forEach(function (n) { if ((p.ids || []).indexOf(n.id) >= 0) n.leida = true; }); return { ok: true, data: {} }; }
  if (action === 'leer') { mis612(user).forEach(function (n) { n.leida = true; }); return { ok: true, data: {} }; }
  var prev = null, px = null;
  if (action === 'estado') { px = PEDIDOS.filter(function (y) { return y.id === p.id; })[0]; prev = px ? px.estado : null; }
  var r = _datos612(action, p, user);
  if (action === 'estado' && r && r.ok && px) { px.upd = Date.now(); estado612(px, prev, user); }
  if (action === 'list' && p.e === 'Pedidos' && r && r.ok) {   // la lista también lleva los códigos y la mesa
    var rows = PEDIDOS.filter(function (x) { return verPedido(x, user); });
    var c0 = r.data.c; ['mq_cod', 'mq_ret', 'mesa', 'direccion'].forEach(function (k) { if (c0.indexOf(k) < 0) { c0.push(k); r.data.r.forEach(function (row) { var id = row[c0.indexOf('id')]; var o = rows.filter(function (x) { return x.id === id; })[0] || {}; if (k === 'mq_cod' && !(user && o.cliente_id === user.id)) { row.push(''); return; } if (k === 'mq_ret' && !(user && (user.rol === 'vendedor' || user.rol === 'repartidor' || user.rol === 'admin'))) { row.push(''); return; } row.push(o[k] == null ? '' : o[k]); }); } });
  }
  return r;
};

/* ===== 6.14 · billar: personas de la mesa, formatos, apuesta por partida, cuenta dividida y mesa por QR ===== */
MQ.inv = MQ.inv || {}; MQ.qrsol = MQ.qrsol || [];
function plural614(txt, n) { if (Number(n) === 1) return txt; var corte = false; return String(txt).split(' ').map(function (w) { if (corte || !/^[a-záéíóúñ]+$/i.test(w) || /^(en|de|del|con|para|por|x|a|al|la|el)$/i.test(w)) { corte = true; return w; } return /[aeiouáéó]$/i.test(w) ? w + 's' : /z$/i.test(w) ? w.slice(0, -1) + 'ces' : w + 'es'; }).join(' '); }
function pa614(id) { return MQ.partidas.filter(function (x) { return x.id === id; })[0]; }
function staffDe614(user, tid) { return !!(user && (user.rol === 'admin' || (user.rol === 'vendedor' && user.tienda_id === tid))); }
function ids614(pa) { return pa.personas.map(function (x) { return x.id; }); }
function jug614(pa) { return pa.personas.filter(function (x) { return x.juega; }); }
function nom614(pa, ids) { return ids.map(function (i) { var x = pa.personas.filter(function (y) { return y.id === i; })[0]; return x ? x.n : '?'; }); }
function equipos614(pa) { var j = jug614(pa).map(function (x) { return x.id; }); return pa.formato === '2v2' ? [j.slice(0, 2), j.slice(2, 4)] : [j.slice(0, 1), j.slice(1, 2)]; }
/* Normaliza una partida vieja (antes de 6.14) para que funcione con lo nuevo */
function norm614(pa) {
  if (pa.personas) return pa;
  pa.formato = pa.modo || '1v1';
  pa.personas = (pa.jugadores || []).map(function (j, i) { return { id: 'j' + (i + 1), n: j.n, juega: true, wa: '' }; });
  pa.ap = { tipo: 'nada', mesa: /mesa/i.test(pa.apuesta || '') ? 'perdedor' : 'todos' };
  pa.hist = []; pa.serie = 1; pa.una = true; pa.reparto = { tipo: 'cada' }; pa.pagos = {};
  (pa.consumo || []).forEach(function (i) { if (!i.de) i.de = ids614(pa); });
  return pa;
}
/* Sincroniza los puntos de la vista vieja (jugadores[i].g) con el historial */
function puntos614(pa) {
  var g = {}; pa.personas.forEach(function (x) { g[x.id] = 0; });
  pa.hist.forEach(function (h) { if (h.serie === pa.serie || pa.formato === 'rueda' || pa.formato === 'todos') (h.gana || []).forEach(function (i) { g[i] = (g[i] || 0) + 1; }); });
  var j = jug614(pa); pa.jugadores = j.map(function (x) { return { n: x.n, g: g[x.id] || 0, eq: '', id: x.id }; });
  if (pa.formato === '2v2' && pa.jugadores.length === 4) { var a = pa.hist.filter(function (h) { return h.serie === pa.serie && h.gana[0] === pa.jugadores[0].id; }).length, b = pa.hist.filter(function (h) { return h.serie === pa.serie && h.gana[0] === pa.jugadores[2].id; }).length; pa.jugadores[0].g = pa.jugadores[1].g = a; pa.jugadores[2].g = pa.jugadores[3].g = b; }
}
function ganoSerie614(pa) { if (pa.formato !== '1v1' && pa.formato !== '2v2') return -1; var eq = equipos614(pa); var c = eq.map(function (e) { return pa.hist.filter(function (h) { return h.serie === pa.serie && h.gana[0] === e[0]; }).length; }); return c[0] >= pa.a_cuantas ? 0 : c[1] >= pa.a_cuantas ? 1 : -1; }
/* Lo que se apuesta en cada partida: se carga a quien pierde */
function cargaApuesta614(pa, pierde, k) {
  var ap = pa.ap || {}; if (!pierde.length) return;
  if (ap.tipo === 'producto' && ap.pid) { pa.consumo.push({ id: ap.pid, n: ap.n, p: Number(ap.p) || 0, c: Number(ap.cant) || 1, e: 'pedido', de: pierde.slice(), ap: true, k: k }); avisaBarra614(pa, (Number(ap.cant) || 1) + '× ' + ap.n + ' · invita quien perdió la partida ' + k); }
}
function avisaBarra614(pa, txt) { var ids = staff612(pa.tienda_id); avisa612(ids, pa.mesa + ': llevar a la mesa', txt, '', 'mesa'); }
function syncCuenta614(pa) { try { llamar('wk.cuenta.items', { tienda_id: pa.tienda_id, id: pa.cuenta_id, items: pa.consumo.filter(function (i) { return !i.din; }).map(function (i) { return { id: i.id, n: i.n, p: i.p, c: i.c, e: i.e }; }) }, mqDueno(pa.tienda_id)); } catch (e) { } }
function registra614(pa, gana, pierde, extra) {
  var k = pa.hist.length + 1; var h = Object.assign({ n: k, serie: pa.serie, gana: gana, pierde: pierde, t: Date.now() }, extra || {});
  pa.hist.push(h); cargaApuesta614(pa, pierde, k); syncCuenta614(pa); return h;
}
/* ---------- la cuenta repartida entre las personas ---------- */
function reparte614(monto, ids, out, linea) {
  if (!ids.length || !monto) return; var base = Math.floor(monto / ids.length / 50) * 50, resto = monto - base * ids.length;
  ids.forEach(function (i, n) { var v = base + (n === 0 ? resto : 0); if (!out[i]) return; out[i].monto += v; out[i].lineas.push([linea + (ids.length > 1 ? ' (entre ' + ids.length + ')' : ''), v]); });
}
function quienMesa614(pa) {
  var ap = pa.ap || {}; var todos = ids614(pa);
  if (ap.mesa !== 'perdedor') return todos;
  if (pa.formato === '1v1' || pa.formato === '2v2') { var eq = equipos614(pa); var c = eq.map(function (e) { return pa.hist.filter(function (h) { return h.gana[0] === e[0]; }).length; }); if (c[0] === c[1]) return todos; return eq[c[0] < c[1] ? 0 : 1]; }
  var per = {}; jug614(pa).forEach(function (x) { per[x.id] = 0; }); pa.hist.forEach(function (h) { (h.pierde || []).forEach(function (i) { if (per[i] !== undefined) per[i]++; }); });
  var max = Math.max.apply(null, Object.keys(per).map(function (k) { return per[k]; }).concat([0])); if (!max) return todos;
  return Object.keys(per).filter(function (k) { return per[k] === max; });
}
function cuenta614(pa) {
  var base = mqCuenta(pa); var out = {}; pa.personas.forEach(function (x) { out[x.id] = { id: x.id, n: x.n, wa: x.wa || '', monto: 0, lineas: [], pagado: !!(pa.pagos || {})[x.id] }; });
  var todos = ids614(pa); var r = pa.reparto || { tipo: 'cada' };
  var total = base.total;
  if (r.tipo === 'iguales' || r.tipo === 'algunos') {
    var q = r.tipo === 'algunos' ? (r.quienes || []).filter(function (i) { return out[i]; }) : todos; if (!q.length) q = todos;
    reparte614(total, q, out, 'Cuenta de la mesa');
  } else if (r.tipo === 'manual') {
    todos.forEach(function (i) { var v = Math.max(0, Math.round(Number((r.montos || {})[i]) || 0)); if (v) { out[i].monto += v; out[i].lineas.push(['Lo que acordaron', v]); } });
  } else {
    reparte614(base.valor_tiempo, quienMesa614(pa), out, 'Tiempo de mesa · ' + base.tiempo_min + ' min');
    var grp = {}, orden = [];   // agrupa lo mismo para las mismas personas: «10× Cerveza · apuesta (5 partidas)»
    (pa.consumo || []).forEach(function (i) { var de = (i.de && i.de.length ? i.de : todos).filter(function (x) { return out[x]; }); if (!de.length) de = todos; var k = i.id + '|' + (i.ap ? 'a' : '') + '|' + de.slice().sort().join(','); if (!grp[k]) { grp[k] = { n: i.n, p: i.p, c: 0, de: de, ap: !!i.ap, ks: [] }; orden.push(k); } grp[k].c += i.c; if (i.ap) grp[k].ks.push(i.k); });
    orden.forEach(function (k) { var g = grp[k]; reparte614(g.p * g.c, g.de, out, g.c + '× ' + g.n + (g.ap ? ' · invita (' + g.ks.length + (g.ks.length === 1 ? ' partida' : ' partidas') + ')' : '')); });
  }
  var partes = todos.map(function (i) { return out[i]; }).filter(function (x) { return x.monto > 0 || r.tipo === 'manual'; });
  var asignado = partes.reduce(function (a, x) { return a + x.monto; }, 0);
  return { mesa: pa.mesa, tiempo_min: base.tiempo_min, valor_tiempo: base.valor_tiempo, consumo: base.consumo, items: base.items, total: total, una: !!pa.una, reparto: r.tipo, partes: partes, falta: total - asignado, pagado: partes.length > 0 && partes.every(function (x) { return x.pagado; }) };
}
var _mqOut614 = mqPartidaOut;
mqPartidaOut = function (pa) { norm614(pa); puntos614(pa); var o = _mqOut614(pa); o.c614 = cuenta614(pa); o.gano_serie = ganoSerie614(pa); return o; };
var _mqCuenta614 = mqCuenta;
/* ---------- acciones nuevas y cambios a las de la partida ---------- */
var _mq614 = mqApi;
mqApi = function (action, p, user) {
  p = p || {}; var ok = function (d) { return { ok: true, data: d }; };
  if (/^mq\.partida\./.test(action) && p.id && action !== 'mq.partida.iniciar') { var px = pa614(p.id); if (px) norm614(px); }
  switch (action) {
    case 'mq.partida.iniciar': {
      var formato = ['1v1', '2v2', 'rueda', 'todos'].indexOf(p.formato || p.modo) >= 0 ? (p.formato || p.modo) : '1v1';
      var lista = (p.personas || (p.jugadores || []).map(function (n) { return { n: n, juega: true }; })).filter(function (x) { return x && String(x.n || '').trim(); }).slice(0, 10);
      var juegan = lista.filter(function (x) { return x.juega !== false; }).length;
      if (formato === '1v1' && juegan !== 2) return mqErr('Para 1 contra 1 deben jugar 2 personas.');
      if (formato === '2v2' && juegan !== 4) return mqErr('Para 2 contra 2 deben jugar 4 personas.');
      if ((formato === 'rueda' || formato === 'todos') && (juegan < 3 || juegan > 6)) return mqErr('En este formato juegan de 3 a 6 personas.');
      var r0 = _mq614('mq.partida.iniciar', Object.assign({}, p, { modo: formato, jugadores: lista.filter(function (x) { return x.juega !== false; }).map(function (x) { return x.n; }) }), user);
      if (!r0.ok) return r0; var pa = pa614(r0.data.id);
      pa.formato = formato; pa.modo = formato; pa.personas = lista.map(function (x, i) { return { id: 'j' + (i + 1), n: String(x.n).trim().slice(0, 18), juega: x.juega !== false, wa: String(x.wa || '').replace(/\D/g, '').slice(0, 12) }; });
      if (user && user.temporal && !pa.personas.some(function (x) { return x.wa; })) pa.personas[0].wa = user.telefono || '';
      var ap = p.ap || {}; pa.ap = { tipo: ['nada', 'producto'].indexOf(ap.tipo) >= 0 ? ap.tipo : 'nada', pid: ap.pid || '', n: ap.n || '', p: Number(ap.p) || 0, cant: Math.max(1, Math.min(12, Number(ap.cant) || 1)), valor: Number(ap.valor) || 0, mesa: ['perdedor', 'todos'].indexOf(ap.mesa) >= 0 ? ap.mesa : 'todos' };
      pa.apuesta = pa.ap.tipo === 'nada' && pa.ap.mesa === 'todos' ? 'Amistoso' : [pa.ap.tipo === 'producto' ? pa.ap.cant + ' ' + plural614(pa.ap.n.toLowerCase(), pa.ap.cant) + ' por partida' : '', pa.ap.mesa === 'perdedor' ? 'pierde paga la mesa' : ''].filter(Boolean).join(' · ');
      pa.hist = []; pa.serie = 1; pa.una = p.una !== false; pa.reparto = { tipo: pa.una ? 'iguales' : 'cada' }; pa.pagos = {};
      if (formato === 'rueda') { var jj = pa.personas.filter(function (x) { return x.juega; }).map(function (x) { return x.id; }); pa.enmesa = jj.slice(0, 2); pa.fila = jj.slice(2); }
      if (user && user.temporal) { pa.invitado = true; var so = MQ.qrsol.filter(function (s) { return s.uid === user.id && s.estado === 'ok'; }).pop(); if (so) { so.estado = 'jugando'; so.partida = pa.id; } }
      return ok(mqPartidaOut(pa));
    }
    case 'mq.partida.punto': {
      var a = pa614(p.id); if (!a) return mqErr('No existe.'); if (a.cuenta_enviada) return mqErr('Ya se pidió la cuenta.');
      if (a.formato !== '1v1' && a.formato !== '2v2') return mqErr('En este formato se anota quién ganó cada partida.');
      var eq = equipos614(a); var lado = eq[0].indexOf((a.jugadores[p.idx] || {}).id) >= 0 ? 0 : 1;
      if (p.d > 0) { if (ganoSerie614(a) >= 0) return mqErr('La partida ya terminó. Empiecen la revancha o pidan la cuenta.'); registra614(a, eq[lado], eq[1 - lado]); }
      else { for (var i = a.hist.length - 1; i >= 0; i--) { var h = a.hist[i]; if (h.serie === a.serie && h.gana[0] === eq[lado][0]) { quita614(a, i); break; } } }
      return ok(mqPartidaOut(a));
    }
    case 'mq.partida.resultado': {
      var b = pa614(p.id); if (!b) return mqErr('No existe.'); if (b.cuenta_enviada) return mqErr('Ya se pidió la cuenta.');
      if (b.formato === 'rueda') {
        var gana = p.gana; if (b.enmesa.indexOf(gana) < 0) return mqErr('Escoge a uno de los dos que están jugando.');
        var pierde = b.enmesa.filter(function (x) { return x !== gana; })[0]; var antes = { enmesa: b.enmesa.slice(), fila: b.fila.slice() };
        var sig = b.fila.shift(); b.fila.push(pierde); b.enmesa = [gana, sig];
        registra614(b, [gana], [pierde], { antes: antes, pos: [gana, pierde] }); return ok(mqPartidaOut(b));
      }
      if (b.formato === 'todos') {
        var pos = (p.pos || []).filter(function (x, i, arr) { return arr.indexOf(x) === i; }); var jg = jug614(b).map(function (x) { return x.id; });
        if (pos.length !== jg.length || pos.some(function (x) { return jg.indexOf(x) < 0; })) return mqErr('Marca el puesto de todos los que jugaron.');
        registra614(b, [pos[0]], [pos[pos.length - 1]], { pos: pos }); return ok(mqPartidaOut(b));
      }
      return mqErr('Usa el marcador para este formato.');
    }
    case 'mq.partida.deshacer': { var c = pa614(p.id); if (!c) return mqErr('No existe.'); if (!c.hist.length) return mqErr('No hay partidas para deshacer.'); if (c.cuenta_enviada) return mqErr('Ya se pidió la cuenta.'); quita614(c, c.hist.length - 1); return ok(mqPartidaOut(c)); }
    case 'mq.partida.revancha': { var d = pa614(p.id); if (!d) return mqErr('No existe.'); if (ganoSerie614(d) < 0) return mqErr('Todavía no hay ganador.'); d.serie++; return ok(mqPartidaOut(d)); }
    case 'mq.partida.consumo': {
      var e = pa614(p.id); if (!e) return mqErr('No existe.'); if (e.cuenta_enviada) return mqErr('Ya se pidió la cuenta.');
      var de = (p.de && p.de.length ? p.de : ids614(e)).filter(function (x) { return ids614(e).indexOf(x) >= 0; }); if (!de.length) de = ids614(e);
      var key = de.slice().sort().join(',');
      if (p.quitar) { var q = e.consumo.filter(function (x) { return x.id === p.item.id && !x.ap && (x.de || []).slice().sort().join(',') === key; })[0]; if (q) { q.c--; if (q.c <= 0) e.consumo.splice(e.consumo.indexOf(q), 1); } syncCuenta614(e); return ok(mqPartidaOut(e)); }
      var it = e.consumo.filter(function (x) { return x.id === p.item.id && !x.ap && (x.de || []).slice().sort().join(',') === key; })[0];
      if (it) it.c += 1; else e.consumo.push({ id: p.item.id, n: p.item.n, p: Number(p.item.p) || 0, c: 1, e: 'pedido', de: de });
      avisaBarra614(e, '1× ' + p.item.n + ' para ' + nom614(e, de).join(' y ')); syncCuenta614(e); return ok(mqPartidaOut(e));
    }
    case 'mq.partida.personas': {
      var f = pa614(p.id); if (!f) return mqErr('No existe.');
      if (p.nueva) { var nn = String(p.nueva.n || '').trim().slice(0, 18); if (!nn) return mqErr('Escribe el nombre.'); var nid = 'j' + (f.personas.reduce(function (m, x) { return Math.max(m, Number(x.id.slice(1)) || 0); }, 0) + 1); f.personas.push({ id: nid, n: nn, juega: !!p.nueva.juega && (f.formato === 'rueda' || f.formato === 'todos'), wa: String(p.nueva.wa || '').replace(/\D/g, '').slice(0, 12) }); if (f.formato === 'rueda' && p.nueva.juega) f.fila.push(nid); }
      if (p.editar) { var pe = f.personas.filter(function (x) { return x.id === p.editar.id; })[0]; if (pe) { if (p.editar.n) pe.n = String(p.editar.n).trim().slice(0, 18); if (p.editar.wa !== undefined) pe.wa = String(p.editar.wa).replace(/\D/g, '').slice(0, 12); } }
      return ok(mqPartidaOut(f));
    }
    case 'mq.partida.reparto': {
      var g = pa614(p.id); if (!g) return mqErr('No existe.'); var t = ['cada', 'iguales', 'algunos', 'manual'].indexOf(p.tipo) >= 0 ? p.tipo : 'cada';
      if (t === 'algunos' && !(p.quienes || []).length) return mqErr('Escoge quiénes pagan.');
      g.reparto = { tipo: t, quienes: p.quienes || [], montos: p.montos || {} }; g.una = t !== 'cada'; g.pagos = {};
      if (g.cuenta_enviada) g.cuenta_enviada = mqCuenta(g);
      g.cambios = (g.cambios || []).concat([[Date.now(), user ? user.nombre : 'Mesa', 'Cuenta: ' + ({ cada: 'cada quien lo suyo', iguales: 'partes iguales', algunos: 'pagan algunos', manual: 'montos a mano' })[t]]]).slice(-20);
      return ok(mqPartidaOut(g));
    }
    case 'mq.partida.pagar': {
      var hh = pa614(p.id); if (!hh) return mqErr('No existe.'); if (!staffDe614(user, hh.tienda_id)) return mqErr('Solo el negocio marca los pagos.');
      hh.pagos = hh.pagos || {}; hh.pagos[p.persona] = p.pagado === false ? undefined : (p.metodo || 'efectivo'); return ok(mqPartidaOut(hh));
    }
    case 'mq.partida.pedir': { var r3 = _mq614(action, p, user); var pq = pa614(p.id); if (r3.ok && pq) { pq.recibir = ['mesera', 'pantalla', 'whatsapp'].indexOf(p.recibir) >= 0 ? p.recibir : 'mesera'; avisa612(staff612(pq.tienda_id), pq.mesa + ' pidió la cuenta', ({ mesera: 'Que la lleve la mesera.', pantalla: 'En la pantalla de la mesa.', whatsapp: 'Por WhatsApp.' })[pq.recibir], '', 'mesa'); return ok(mqPartidaOut(pq)); } return r3; }
    case 'mq.partida.enviar': {
      var r1 = _mq614(action, p, user); var en = pa614(p.id); if (r1.ok && en) { if (p.destino === 'whatsapp') en.destino = 'whatsapp'; en.envios = (en.envios || 0) + 1; return ok(mqPartidaOut(en)); } return r1;
    }
    case 'mq.partida.cobrar': {
      var z = pa614(p.id); var r2 = _mq614(action, p, user); if (r2.ok && z && z.invitado) MQ.qrsol.forEach(function (s) { if (s.partida === z.id) s.estado = 'cerrada'; }); return r2;
    }
    /* ---------- mesa por QR, sin cuenta en Wuaki ---------- */
    case 'mq.mesa.qr': {
      var rec = mqRec(p.tienda_id, p.recurso_id); if (!rec) return mqErr('Esa mesa no existe.'); var tt = TIENDAS.filter(function (x) { return x.id === p.tienda_id; })[0] || {};
      var mia = user ? MQ.partidas.filter(function (x) { return x.recurso_id === p.recurso_id && x.estado !== 'cerrada' && x.cliente_id === user.id; })[0] : null;
      var sol = user ? MQ.qrsol.filter(function (s) { return s.uid === user.id && s.recurso_id === p.recurso_id && ['espera', 'ok', 'jugando'].indexOf(s.estado) >= 0; }).pop() : null;
      return ok({ mesa: rec.nombre, detalle: rec.detalle, tarifa: rec.tarifa, unidad: rec.unidad, estado: rec.estado, tienda: tt.nombre || '', tienda_id: p.tienda_id, recurso_id: p.recurso_id, partida: mia ? mia.id : '', sol: sol || null });
    }
    case 'mq.invitado.abrir': {
      if (!p.acepto) return mqErr('Para seguir, acepta el uso de tus datos.');
      var nom = String(p.nombre || '').trim().slice(0, 30), wa = String(p.wa || '').replace(/\D/g, '');
      if (nom.length < 2) return mqErr('Escribe tu nombre.'); if (!/^3\d{9}$/.test(wa)) return mqErr('Escribe un celular de 10 dígitos que empiece por 3.');
      var rc = mqRec(p.tienda_id, p.recurso_id); if (!rc) return mqErr('Esa mesa no existe.'); if (rc.estado !== 'libre') return mqErr('Esa mesa está ocupada. Pídele a la mesera otra mesa.');
      var u = user && user.temporal ? user : null; var tok = u ? Object.keys(MQ.inv).filter(function (k) { return MQ.inv[k].id === u.id; })[0] : '';
      if (!u) { var n2 = ++MQ.seq; tok = 'tok-inv-' + n2; u = { id: 'ui' + n2, rol: 'cliente', nombre: nom, telefono: wa, temporal: true, expira: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) }; MQ.inv[tok] = u; USUARIOS[tok] = u; }
      var s2 = { id: 'qs' + (++MQ.seq), uid: u.id, nombre: nom, wa: wa, tienda_id: p.tienda_id, recurso_id: p.recurso_id, mesa: rc.nombre, estado: 'espera', creado: Date.now() };
      MQ.qrsol = MQ.qrsol.filter(function (s) { return !(s.uid === u.id && s.estado === 'espera'); }); MQ.qrsol.push(s2);
      avisa612(staff612(p.tienda_id), rc.nombre + ': piden abrir la mesa', nom + ' escaneó el QR de la ' + rc.nombre + '. Confírmalo en «Mesas en juego».', '', 'mesa');
      return ok({ tok: tok, user: u, sol: s2 });
    }
    case 'mq.qr.cola': { if (!user || user.rol !== 'vendedor' && user.rol !== 'admin') return ok([]); return ok(MQ.qrsol.filter(function (s) { return s.estado === 'espera' && (user.rol === 'admin' || s.tienda_id === user.tienda_id); })); }
    case 'mq.qr.responder': {
      var s3 = MQ.qrsol.filter(function (s) { return s.id === p.id; })[0]; if (!s3) return mqErr('Esa solicitud ya no existe.'); if (!staffDe614(user, s3.tienda_id)) return mqErr('Solo el negocio confirma la mesa.');
      if (p.si) { var rr = mqRec(s3.tienda_id, s3.recurso_id); if (!rr || rr.estado !== 'libre') return mqErr('Esa mesa ya no está libre.'); s3.estado = 'ok'; s3.por = user.nombre; avisa612(s3.uid, 'Tu mesa está lista', user.nombre + ' confirmó la ' + s3.mesa + '. Ya pueden empezar.', '', 'mesa'); }
      else { s3.estado = 'no'; avisa612(s3.uid, 'No se pudo abrir la mesa', 'Habla con la mesera para que te asigne una mesa.', '', 'mesa'); }
      return ok(s3);
    }
  }
  return _mq614(action, p, user);
};
function quita614(pa, i) {
  var h = pa.hist[i]; if (!h) return; pa.hist.splice(i, 1);
  pa.consumo = pa.consumo.filter(function (x) { return !(x.ap && x.k === h.n); }); pa.deudas = (pa.deudas || []).filter(function (x) { return x.k !== h.n; });
  if (h.antes) { pa.enmesa = h.antes.enmesa; pa.fila = h.antes.fila; }
  pa.hist.forEach(function (x, j) { var viejo = x.n; x.n = j + 1; pa.consumo.forEach(function (c) { if (c.ap && c.k === viejo) c.k = x.n; }); (pa.deudas || []).forEach(function (c) { if (c.k === viejo) c.k = x.n; }); });
  syncCuenta614(pa);
}

/* ===== 6.15 · publicidad política: igual para todas las campañas, sin datos de votantes, sin beneficios ===== */
MQ.pol = MQ.pol || null;
function polIni615() {
  if (MQ.pol) return MQ.pol;
  var hoy = new Date().toISOString().slice(0, 10), fin = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
  MQ.pol = { cfg: { activa: true, demo: true, desde: '2027-08-05', hasta: '2027-10-24', tarifas: { explorar: [15000, 30000], foto: [25000, 50000], video: [40000, 80000], combo: [45000, 90000] } }, seq: 3, ads: [
    { id: 'pa1', campana: 'u51', candidato: 'Laura Ejemplo', cargo: 'Alcaldía de Barranco de Loba', partido: 'Movimiento Ejemplo Ciudadano', propuesta: 'Agua potable las 24 horas para todos los barrios y veredas, y un mercado campesino cada sábado en la plaza.', pagada_por: 'Campaña Laura Ejemplo Alcaldía', enlace: '', color: '#2F6FED', formato: 'combo', medio: IMG('pol/laura').replace('.webp', '.mp4'), portada: IMG('pol/laura'), muns: [], inicia: hoy, termina: fin, dias: 20, valor: 1800000, impF: 96, estado: 'activa', creado: Date.now() - 5 * 86400000, imp: { m1: 184, m2: 61, m3: 40 }, toq: { m1: 23, m2: 6, m3: 4 } },
    { id: 'pa2', campana: 'u52', candidato: 'Andrés Muestra', cargo: 'Concejo de Barranco de Loba', partido: 'Partido Demostración', propuesta: 'Vías terciarias arregladas con la comunidad y becas para que los jóvenes estudien en su propio municipio.', pagada_por: 'Campaña Andrés Muestra Concejo', enlace: '', color: '#0F766E', formato: 'foto', medio: IMG('pol/andres'), portada: '', muns: ['m1'], inicia: hoy, termina: fin, dias: 20, valor: 500000, impF: 279, estado: 'activa', creado: Date.now() - 4 * 86400000, imp: { m1: 279 }, toq: { m1: 31 } }] };
  return MQ.pol;
}
var POL_PROHIBIDO = /cup[oó]n|descuent|gratis|regal|rifa|ruleta|premio|sorteo|\bbono|promoci[oó]n|\d+\s?%|obsequi|mercado gratis|te pagamos|pago por (tu )?voto/i;
function polPub615(a) { return { id: a.id, candidato: a.candidato, cargo: a.cargo, partido: a.partido, propuesta: a.propuesta, pagada_por: a.pagada_por, enlace: a.enlace, color: a.color, formato: a.formato || 'explorar', medio: a.medio || '', portada: a.portada || '' }; }
function polSuma615(o) { return Object.keys(o || {}).reduce(function (s, k) { return s + (o[k] || 0); }, 0); }
function polStats615(a) { var mn = {}; MUNS.forEach(function (m) { mn[m.id] = m.nombre; }); var imp = a.imp || {}, toq = a.toq || {}; return { feed: a.impF || 0, impresiones: polSuma615(imp), toques: polSuma615(toq), por_municipio: Object.keys(Object.assign({}, imp, toq)).map(function (k) { return { municipio: mn[k] || 'Sin municipio', impresiones: imp[k] || 0, toques: toq[k] || 0 }; }).sort(function (x, y) { return y.impresiones - x.impresiones; }) }; }
function polVigente615(a, hoy) { return a.estado === 'activa' && (!a.inicia || a.inicia <= hoy) && (!a.termina || a.termina >= hoy); }
function polAdmins615() { return Object.keys(USUARIOS).map(function (k) { return USUARIOS[k]; }).filter(function (u) { return u.rol === 'admin'; }).map(function (u) { return u.id; }); }
var _mq615 = mqApi;
mqApi = function (action, p, user) {
  if (!/^pol\./.test(action)) return _mq615(action, p, user);
  p = p || {}; var P = polIni615(); var ok = function (d) { return { ok: true, data: d }; }; var hoy = new Date().toISOString().slice(0, 10);
  var esAdm = user && user.rol === 'admin'; var camp = user && user.campana ? user.id : '';
  switch (action) {
    case 'pol.ver': {
      var c = P.cfg; if (!c.activa || (!c.demo && (hoy < c.desde || hoy > c.hasta))) return ok(null); // demo: la versión de prueba enseña campañas ficticias antes del periodo legal
      var enFeed = p.lugar === 'feed', mun = String(p.mun || ''); var l = P.ads.filter(function (a) { var fo = a.formato || 'explorar'; return (enFeed ? fo !== 'explorar' : fo === 'explorar' || fo === 'combo') && polVigente615(a, hoy) && (!a.muns.length || !mun || a.muns.indexOf(mun) >= 0); });
      if (!l.length) return ok(null);
      // turno parejo: sale la pieza que menos se ha mostrado hoy; a igualdad, la que lleva más tiempo sin salir
      if (enFeed) {   // el feed lleva su propio turno; la vista se cuenta cuando la pieza sale en pantalla (pol.vista)
        l.forEach(function (a) { a.hoyF = a.hoyF && a.hoyF.d === hoy ? a.hoyF : { d: hoy, n: 0, t: 0 }; });
        var sal = [], q = Math.max(1, Math.min(6, Number(p.n) || 1));
        for (var z = 0; z < q; z++) { l.sort(function (x, y) { return x.hoyF.n - y.hoyF.n || x.hoyF.t - y.hoyF.t; }); l[0].hoyF.n++; l[0].hoyF.t = Date.now() + z; sal.push(polPub615(l[0])); }
        return ok(sal);
      }
      l.forEach(function (a) { a.hoy = a.hoy && a.hoy.d === hoy ? a.hoy : { d: hoy, n: 0, t: 0 }; });
      l.sort(function (x, y) { return x.hoy.n - y.hoy.n || x.hoy.t - y.hoy.t; });
      var a = l[0]; a.hoy.n++; a.hoy.t = Date.now(); var k = mun || 'otro'; a.imp[k] = (a.imp[k] || 0) + 1;
      return ok(polPub615(a));
    }
    case 'pol.vista': { var tv = P.ads.filter(function (a) { return a.id === p.id; })[0]; if (tv) { var kv = String(p.mun || 'otro'); tv.imp[kv] = (tv.imp[kv] || 0) + 1; tv.impF = (tv.impF || 0) + 1; } return ok({}); }
    case 'pol.toque': { var t = P.ads.filter(function (a) { return a.id === p.id; })[0]; if (t) { var k2 = String(p.mun || 'otro'); t.toq[k2] = (t.toq[k2] || 0) + 1; } return ok({}); }
    case 'pol.mis': {
      if (!camp) return mqErr('Esta sección es solo para usuarios de campaña.');
      return ok({ cfg: P.cfg, muns: MUNS, ads: P.ads.filter(function (a) { return a.campana === camp; }).map(function (a) { return Object.assign(polPub615(a), { estado: a.estado, motivo: a.motivo || '', muns: a.muns, inicia: a.inicia, termina: a.termina, dias: a.dias, valor: a.valor, creado: a.creado, stats: polStats615(a) }); }).sort(function (x, y) { return y.creado - x.creado; }) });
    }
    case 'pol.guardar': {
      if (!camp) return mqErr('Solo un usuario de campaña puede crear publicidad política.');
      var f = {}; ['candidato', 'cargo', 'partido', 'propuesta', 'pagada_por', 'enlace', 'color', 'inicia', 'formato', 'medio', 'portada'].forEach(function (x) { f[x] = String(p[x] || '').trim(); });
      if (f.candidato.length < 3 || f.cargo.length < 3 || f.partido.length < 2) return mqErr('Completa el nombre, el cargo al que aspira y el partido o movimiento.');
      if (f.propuesta.length < 20 || f.propuesta.length > 240) return mqErr('La propuesta debe tener entre 20 y 240 caracteres.');
      if (f.pagada_por.length < 3) return mqErr('Escribe quién paga la publicidad: así sale en el anuncio.');
      var todo = [f.candidato, f.cargo, f.partido, f.propuesta, f.pagada_por].join(' ');
      if (POL_PROHIBIDO.test(todo)) return mqErr('La publicidad política no puede ofrecer cupones, descuentos, regalos, rifas, premios ni beneficios de Wuaki. Quita esa parte del texto.');
      if (f.enlace && !/^https:\/\/[^\s]+\.[^\s]+$/.test(f.enlace)) return mqErr('El enlace debe empezar por https://');
      if (!/^#[0-9a-f]{6}$/i.test(f.color)) f.color = '#2F6FED';
      if (!P.cfg.tarifas[f.formato]) return mqErr('Escoge un formato.');
      if (f.formato === 'explorar') { f.medio = ''; f.portada = ''; } else if (!/^(https:|blob:https?:|data:image\/(webp|jpeg|png);base64,)/.test(f.medio)) return mqErr(f.formato === 'foto' ? 'Sube la foto de la pieza.' : 'Sube el video de la pieza.');
      var dias = Math.max(1, Math.min(30, Number(p.dias) || 7)); var c2 = P.cfg;
      if (!f.inicia || f.inicia < hoy) f.inicia = hoy; if (f.inicia < c2.desde) f.inicia = c2.desde;
      var term = new Date(new Date(f.inicia + 'T12:00:00').getTime() + (dias - 1) * 86400000).toISOString().slice(0, 10);
      if (term > c2.hasta) return mqErr('Las fechas pasan del periodo permitido para publicidad política (hasta ' + c2.hasta + ').');
      var muns = (p.muns || []).filter(function (m) { return MUNS.some(function (x) { return x.id === m; }); }); if (muns.length > 1) muns = []; // más de uno se cobra y sale como los tres
      var a2 = p.id ? P.ads.filter(function (a) { return a.id === p.id && a.campana === camp; })[0] : null;
      if (a2 && ['revision', 'rechazada'].indexOf(a2.estado) < 0) return mqErr('Una pieza aprobada no se puede cambiar. Crea una nueva.');
      if (!a2) { a2 = { id: 'pa' + (++P.seq), campana: camp, imp: {}, toq: {}, creado: Date.now() }; P.ads.push(a2); }
      Object.assign(a2, f, { muns: muns, dias: dias, termina: term, valor: dias * c2.tarifas[f.formato][muns.length ? 0 : 1], estado: 'revision', motivo: '' });
      avisa612(polAdmins615(), 'Publicidad política por revisar', f.candidato + ' (' + f.cargo + ') envió una pieza.', '', 'info');
      return ok(polPub615(a2));
    }
    case 'pol.pausar': {
      var a3 = P.ads.filter(function (a) { return a.id === p.id; })[0]; if (!a3) return mqErr('No existe.');
      if (!esAdm && a3.campana !== camp) return mqErr('No puedes cambiar esta pieza.');
      if (a3.estado === 'activa') a3.estado = 'pausada'; else if (a3.estado === 'pausada') { if (P.ads.some(function (x) { return x !== a3 && x.campana === a3.campana && x.estado === 'activa'; })) return mqErr('Cada campaña tiene una pieza activa a la vez. Pausa la otra primero.'); a3.estado = 'activa'; } else return mqErr('Esta pieza no está publicada.');
      return ok({ estado: a3.estado });
    }
    case 'pol.admin': {
      if (!esAdm) return mqErr('Solo el superadministrador maneja la publicidad política.');
      var nom = {}; Object.keys(USUARIOS).forEach(function (k) { nom[USUARIOS[k].id] = USUARIOS[k].nombre; });
      var ads = P.ads.map(function (a) { return Object.assign(polPub615(a), { campana: a.campana, campana_n: nom[a.campana] || a.campana, estado: a.estado, motivo: a.motivo || '', muns: a.muns, inicia: a.inicia, termina: a.termina, dias: a.dias, valor: a.valor, creado: a.creado, stats: polStats615(a) }); });
      var tot = ads.filter(function (a) { return a.estado === 'activa'; }).reduce(function (s, a) { return s + a.stats.impresiones; }, 0);
      return ok({ cfg: P.cfg, muns: MUNS, ads: ads, total_imp: tot });
    }
    case 'pol.cfg': {
      if (!esAdm) return mqErr('Solo el superadministrador.');
      var c3 = P.cfg; if (p.activa !== undefined) c3.activa = !!p.activa;
      if (p.desde && /^\d{4}-\d\d-\d\d$/.test(p.desde)) c3.desde = p.desde; if (p.hasta && /^\d{4}-\d\d-\d\d$/.test(p.hasta)) c3.hasta = p.hasta;
      if (c3.hasta < c3.desde) return mqErr('La fecha final no puede ser antes de la inicial.');
      if (p.tarifas) { var nt = {}; for (var kf in c3.tarifas) { nt[kf] = [0, 1].map(function (i) { return Math.round(Number((p.tarifas[kf] || [])[i]) || 0); }); if (nt[kf][0] < 1000 || nt[kf][1] < nt[kf][0]) return mqErr('Revisa las tarifas: cada una debe ser de $1.000 o más, y la de los tres municipios no puede ser menor que la de uno.'); } c3.tarifas = nt; }
      return ok(c3);
    }
    case 'pol.revisar': {
      if (!esAdm) return mqErr('Solo el superadministrador.');
      var a4 = P.ads.filter(function (a) { return a.id === p.id; })[0]; if (!a4 || a4.estado !== 'revision') return mqErr('Esa pieza ya no está en revisión.');
      if (p.si) { if (P.ads.some(function (x) { return x !== a4 && x.campana === a4.campana && x.estado === 'activa'; })) return mqErr('Esta campaña ya tiene una pieza activa. Cada campaña tiene una a la vez, para que todas salgan por igual.'); a4.estado = 'activa'; a4.aprobo = user.nombre; avisa612(a4.campana, 'Tu publicidad fue aprobada', a4.candidato + ': ya sale en Wuaki desde el ' + a4.inicia + '.', '', 'info'); }
      else { var mo = String(p.motivo || '').trim(); if (mo.length < 5) return mqErr('Escribe el motivo para que la campaña lo corrija.'); a4.estado = 'rechazada'; a4.motivo = mo; avisa612(a4.campana, 'Tu publicidad necesita cambios', mo, '', 'info'); }
      return ok({ estado: a4.estado });
    }
  }
  return mqErr('Acción desconocida.');
};

/* ===== 6.16 · prioridades del territorio: solo temas, conteos por municipio, sin guardar qué escogió cada quien ===== */
MQ.prio = MQ.prio || null;
var PRIO_T = ['agua', 'vias', 'salud', 'empleo', 'educacion', 'energia', 'internet', 'seguridad', 'campo', 'cultura'];
function prio616(action, p, user) {
  if (!MQ.prio) MQ.prio = { abierta: true, demo: true, ya: {}, m: {   // datos de ejemplo
    m1: { total: 64, cont: { agua: 41, vias: 37, salud: 28, empleo: 24, educacion: 14, energia: 17, internet: 9, seguridad: 6, campo: 8, cultura: 5 } },
    m2: { total: 112, cont: { agua: 58, vias: 49, salud: 63, empleo: 55, educacion: 26, energia: 31, internet: 19, seguridad: 14, campo: 11, cultura: 8 } },
    m3: { total: 38, cont: { agua: 19, vias: 27, salud: 15, empleo: 16, educacion: 9, energia: 8, internet: 6, seguridad: 3, campo: 7, cultura: 2 } } } };
  var Q = MQ.prio, MIN = 10; p = p || {};
  if (action === 'prio.votar') {
    if (!user || user.rol !== 'cliente' || user.campana) return mqErr('Para participar entra con tu cuenta de cliente.');
    if (!Q.abierta) return mqErr('La consulta está cerrada.');
    if (Q.ya[user.id]) return mqErr('Ya participaste. Cada cuenta participa una sola vez.');
    var t = (p.temas || []).filter(function (x, i, l) { return PRIO_T.indexOf(x) >= 0 && l.indexOf(x) === i; }); if (!t.length || t.length > 3) return mqErr('Escoge de uno a tres temas.');
    var m = Q.m[p.mun]; if (!m) return mqErr('Escoge tu municipio.');
    m.total++; t.forEach(function (x) { m.cont[x] = (m.cont[x] || 0) + 1; }); Q.ya[user.id] = 1;
  } else if (action === 'prio.cfg') { if (!user || user.rol !== 'admin') return mqErr('Solo el superadministrador.'); Q.abierta = !!p.abierta; }
  var suma = {}, tot = 0; PRIO_T.forEach(function (x) { suma[x] = 0; });
  var muns = MUNS.map(function (mu) {
    var d = Q.m[mu.id] || { total: 0, cont: {} }, lo = LOCS.filter(function (l) { return l.municipio_id === mu.id && l.nombre === mu.nombre; })[0], c = lo ? lo.centro.split(',').map(Number) : [0, 0], ve = d.total >= MIN;
    tot += d.total; PRIO_T.forEach(function (x) { suma[x] += d.cont[x] || 0; });
    return { id: mu.id, nombre: mu.nombre, lat: c[0], lon: c[1], total: d.total, cont: ve ? d.cont : {}, top: ve ? PRIO_T.slice().sort(function (a, b) { return (d.cont[b] || 0) - (d.cont[a] || 0); })[0] : '' };
  });
  return { ok: true, data: { abierta: Q.abierta, demo: Q.demo, minimo: MIN, ya: !!(user && Q.ya[user.id]), muns: muns, suma: tot >= MIN ? suma : {}, total: tot } };
}
/* ===== 6.17 · clases con cupos, servicios técnicos, trabajos a la medida y producción de la planta de agua ===== */
var AG_PASOS = { clase: ['solicitada', 'confirmada'], servicio: ['recibida', 'diagnostico', 'cotizada', 'aceptada', 'proceso', 'lista', 'entregada'], medida: ['recibida', 'medidas', 'cotizada', 'aceptada', 'proceso', 'lista', 'entregada'] };
MQ.ag = null; MQ.pl = null;
function agIni617() {
  if (MQ.ag) return MQ.ag; var h = new Date(), dia = function (n) { return new Date(h.getTime() + n * 864e5).toISOString(); };
  MQ.ag = { seq: 20, asis: {}, r: [
    { id: 'ag1', pid: 'pg321', g: 'g1', uid: 'u90', cliente: 'Paola Acudiente', persona: 'Samuel', acudiente: 'Paola Acudiente', tel: '3000000090', nota: 'Tiene patines propios.', estado: 'solicitada', creado: dia(-1) },
    { id: 'ag2', pid: 'pg321', g: 'g1', uid: 'u91', cliente: 'Leidy Acudiente', persona: 'Valeria', acudiente: 'Leidy Acudiente', tel: '3000000091', nota: '', estado: 'confirmada', creado: dia(-6) },
    { id: 'ag3', pid: 'pg331', g: 'g2', uid: 'u90', cliente: 'Paola Acudiente', persona: 'Samuel', acudiente: 'Paola Acudiente', tel: '3000000090', nota: 'Divisiones de dos cifras.', estado: 'solicitada', creado: dia(-1) },
    { id: 'ag4', pid: 'pg364', g: 'g1', uid: 'u92', cliente: 'Jesús Parra', persona: 'Jesús Parra', acudiente: '', tel: '3000000092', nota: '', estado: 'solicitada', creado: dia(-2) },
    { id: 'ag5', pid: 'pg374', g: 'g2', uid: 'u92', cliente: 'Jesús Parra', persona: 'Jesús Parra', acudiente: '', tel: '3000000092', nota: 'Quiero grabar un documental del río.', estado: 'solicitada', creado: dia(-1) },
    { id: 'ag6', pid: 'pg315', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', equipo: 'Impresora', modelo: 'Epson de tanque', falla: 'Imprime con rayas y no toma bien el papel.', donde: 'taller', estado: 'cotizada', valor: 65000, creado: dia(-2) },
    { id: 'ag7', pid: 'pg312', uid: 'u92', cliente: 'Jesús Parra', tel: '3000000092', equipo: 'Portátil', modelo: '15 pulgadas', falla: 'Se calienta y se apaga solo.', donde: 'casa', estado: 'recibida', creado: dia(0) },
    { id: 'ag8', pid: 'pg381', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', ancho: 220, alto: 240, fondo: 60, material: 'Madera cedro', nota: 'Con cuatro cajones y espejo por dentro.', estado: 'proceso', valor: 1720000, creado: dia(-9) },
    { id: 'ag9', pid: 'pg383', uid: 'u91', cliente: 'Leidy Acudiente', tel: '3000000091', ancho: 90, alto: 4, fondo: 22, material: 'MDF enchapado', nota: '', estado: 'recibida', creado: dia(0) },
    { id: 'ag10', pid: 'pg351', g: 'g1', uid: 'u92', cliente: 'Jesús Parra', persona: 'Jesús Parra', acudiente: '', tel: '3000000092', nota: 'Necesito Excel para el trabajo.', estado: 'confirmada', creado: dia(-3) },
    { id: 'ag11', pid: 'pg481', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', equipo: 'Aire acondicionado', modelo: '12.000 BTU', falla: 'Prende, pero no enfría y bota agua por dentro.', donde: 'resp', adj: [{ k: 'u:img/adj/video-aire.mp4', tipo: 'video' }, { k: 'u:img/adj/audio-ana.mp3', tipo: 'audio' }], diag: { causa: 'El desagüe puede estar tapado y los filtros sucios. Si después de lavarlo no enfría, toca revisar el gas.', sirve: 'Apágalo y pon un balde debajo.', ops: ['visita', 'taller'], visita: 25000, adj: [], por: 'Joel' }, estado: 'diagnostico', creado: dia(-1) },
    { id: 'ag12', pid: 'pg484', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', equipo: 'Instalación de la casa', modelo: '', falla: 'En la noche la luz baja y la nevera no arranca.', donde: 'resp', adj: [{ k: 'u:img/vol-tablero.webp', tipo: 'foto' }], estado: 'recibida', creado: dia(0) },
    { id: 'ag13', pid: 'pg401', g: 'g1', uid: 'u4', cliente: 'Ana Cliente', persona: 'Ana Cliente', acudiente: '', tel: '3000000004', nota: '', estado: 'solicitada', creado: dia(0) }] };
  return MQ.ag;
}
function agDef617(pid) { return AG617[pid] || null; }
function agP617(pid) { return PRODUCTOS.filter(function (x) { return x.id === pid; })[0]; }
function agItem617(x) {
  var d = agDef617(x.id), A = agIni617(); return { id: x.id, nombre: x.nombre, precio: x.precio, por: x.por, imagen: x.imagen, descripcion: x.descripcion, tienda_id: x.tienda_id, tienda: x.tienda_id__n, tipo: d.tipo, vendidos: x.vendidos,
    grupos: (d.g || []).map(function (g) { var n = A.r.filter(function (r) { return r.pid === x.id && r.g === g[0] && (r.estado === 'solicitada' || r.estado === 'confirmada'); }).length; return { id: g[0], n: g[1], dias: g[2], hora: g[3], cupos: g[4], tom: Math.min(g[4], g[5] + n), libres: Math.max(0, g[4] - g[5] - n), profe: g[6] }; }) };
}
function agOut617(r) { var x = agP617(r.pid) || {}, d = agDef617(r.pid) || {}, g = (d.g || []).filter(function (y) { return y[0] === r.g; })[0]; return Object.assign({}, r, { servicio: x.nombre, imagen: x.imagen, tienda: x.tienda_id__n, tienda_id: x.tienda_id, tipo: d.tipo, precio: x.precio, por: x.por, grupo: g ? g[1] : '', dias: g ? g[2] : '', hora: g ? g[3] : '', pasos: AG_PASOS[d.tipo] }); }
function txt617(v, n) { return String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n || 120); }
function ag617(action, p, user) {
  var A = agIni617(); p = p || {}; var ok = function (d) { return { ok: true, data: d }; };
  if (action === 'ag.pub') return ok({ items: PRODUCTOS.filter(function (x) { return x.tienda_id === p.tienda_id && agDef617(x.id); }).map(agItem617) });
  if (action === 'ag.item') { var it = agP617(p.id); return it && agDef617(p.id) ? ok(agItem617(it)) : mqErr('No existe.'); }
  if (!user) return mqErr('Entra con tu cuenta para continuar.');
  if (action === 'ag.mis') return ok({ list: A.r.filter(function (r) { return r.uid === user.id; }).map(agOut617).reverse() });
  if (action === 'ag.reservar') {
    if (user.rol !== 'cliente' || user.campana) return mqErr('Para reservar entra con tu cuenta de cliente.');
    var x = agP617(p.id), d = agDef617(p.id); if (!x || !d) return mqErr('Ese servicio ya no está disponible.');
    var tel = String(p.tel || '').replace(/\D/g, ''); if (tel.length < 10) return mqErr('Escribe un celular de 10 dígitos.');
    var r = { id: 'ag' + (++A.seq), pid: x.id, uid: user.id, cliente: user.nombre, tel: tel, nota: txt617(p.nota, 240), creado: new Date().toISOString() };
    if (d.tipo === 'clase') {
      var g = agItem617(x).grupos.filter(function (y) { return y.id === p.g; })[0]; if (!g) return mqErr('Escoge un horario.'); if (g.libres < 1) return mqErr('Ese horario ya está lleno.');
      r.g = g.id; r.persona = txt617(p.persona, 60); if (!r.persona) return mqErr('Escribe el nombre de quien toma la clase.');
      if (p.menor) { r.acudiente = txt617(p.acudiente, 60); if (!r.acudiente) return mqErr('Escribe el nombre del acudiente.'); if (!p.autoriza) return mqErr('El acudiente debe autorizar los datos del menor.'); } else r.acudiente = '';
      if (A.r.some(function (y) { return y.uid === user.id && y.pid === r.pid && y.g === r.g && y.persona.toLowerCase() === r.persona.toLowerCase() && y.estado !== 'cancelada'; })) return mqErr(r.persona + ' ya tiene cupo en ese horario.');
      r.estado = 'solicitada';
    } else if (d.tipo === 'servicio') { r.equipo = txt617(p.equipo, 40); r.modelo = txt617(p.modelo, 60); r.falla = txt617(p.falla, 240); r.donde = p.donde === 'casa' ? 'casa' : p.donde === 'resp' ? 'resp' : 'taller'; r.adj = (p.adj || []).slice(0, 9); r.dir = r.donde === 'casa' ? txt617(p.dir, 120) : ''; if (!r.falla && !r.adj.length) return mqErr('Cuéntanos qué pasa: escríbelo, díctalo o manda un video.'); if (!r.falla) r.falla = 'Está en el video, el audio o las fotos.'; if (r.donde === 'casa' && !r.dir) return mqErr('Escribe la dirección de la visita.'); r.estado = 'recibida'; }
    else { ['ancho', 'alto', 'fondo'].forEach(function (k) { r[k] = Math.round(Number(p[k]) || 0); }); r.material = txt617(p.material, 40); r.dir = txt617(p.dir, 120); if (!r.ancho || !r.alto || r.ancho > 1000 || r.alto > 1000 || r.fondo > 1000) return mqErr('Escribe las medidas aproximadas en centímetros.'); r.estado = 'recibida'; }
    A.r.push(r); avisa612(staff612(x.tienda_id, 'dueno').concat(d.tipo === 'clase' ? [(d.g.filter(function (y) { return y[0] === r.g; })[0] || [])[6]] : staff612(x.tienda_id, 'vendedor')).filter(function (v, i, l) { return v && l.indexOf(v) === i; }), d.tipo === 'clase' ? 'Nueva inscripción' : 'Nueva solicitud', (r.persona || user.nombre) + ' · ' + x.nombre, 'AGENDA', 'agenda');
    return ok(agOut617(r));
  }
  if (action === 'ag.staff') {
    if (user.rol !== 'vendedor') return mqErr('Solo para el equipo del negocio.'); var solo = /profesor/i.test(user.puesto || '');
    var its = PRODUCTOS.filter(function (y) { return y.tienda_id === user.tienda_id && agDef617(y.id); }).map(agItem617); if (solo) its = its.map(function (i) { i.grupos = i.grupos.filter(function (g) { return g.profe === user.id; }); return i; }).filter(function (i) { return i.grupos.length; });
    var hoy = new Date().toISOString().slice(0, 10);
    return ok({ items: its, solo: solo, hoy: hoy, asis: A.asis, list: A.r.filter(function (r) { var i = its.filter(function (y) { return y.id === r.pid; })[0]; return i && (!solo || i.grupos.some(function (g) { return g.id === r.g; })); }).map(agOut617).reverse() });
  }
  if (action === 'ag.estado') {
    var q = A.r.filter(function (y) { return y.id === p.id; })[0]; if (!q) return mqErr('No existe.'); var px = agP617(q.pid), dd = agDef617(q.pid), mio = q.uid === user.id, st = user.rol === 'vendedor' && user.tienda_id === px.tienda_id; if (!mio && !st) return mqErr('No tienes acceso.');
    if (mio && !st) { if (p.estado === 'aceptada' && q.estado === 'cotizada') q.estado = 'aceptada'; else if (p.estado === 'cancelada' && ['solicitada', 'confirmada', 'recibida', 'diagnostico', 'medidas', 'cotizada'].indexOf(q.estado) >= 0) q.estado = 'cancelada'; else return mqErr('Ya no se puede cambiar. Escríbele al negocio.'); avisa612(staff612(px.tienda_id, 'dueno'), q.estado === 'aceptada' ? 'Aceptaron la cotización' : 'Cancelaron una solicitud', q.cliente + ' · ' + px.nombre, 'AGENDA', 'agenda'); return ok(agOut617(q)); }
    if (p.estado !== 'cancelada' && AG_PASOS[dd.tipo].indexOf(p.estado) < 0) return mqErr('Estado no válido.');
    if (p.estado === 'aceptada') return mqErr('La cotización la acepta el cliente.');
    if (p.estado === 'cotizada') { var v = Math.round(Number(p.valor) || 0); if (v < 1000) return mqErr('Escribe el valor de la cotización.'); q.valor = v; }
    q.estado = p.estado; var N = { confirmada: 'Tu cupo quedó confirmado', cancelada: 'No se pudo atender tu solicitud', diagnostico: 'Tu equipo está en diagnóstico', medidas: 'Van a tomar las medidas', cotizada: 'Ya tienes cotización: ' + m612(q.valor), proceso: dd.tipo === 'medida' ? 'Tu mueble está en fabricación' : 'Tu equipo está en reparación', lista: 'Tu trabajo está listo', entregada: 'Trabajo entregado' };
    avisa612([q.uid], N[q.estado] || 'Tu solicitud cambió', px.nombre + ' · ' + px.tienda_id__n, 'AGENDA', 'agenda'); return ok(agOut617(q));
  }
  if (action === 'ag.asis') { if (user.rol !== 'vendedor') return mqErr('Sin permiso.'); A.asis[txt617(p.k, 60)] = (p.ids || []).slice(0, 60).map(function (z) { return txt617(z, 20); }); return ok({}); }
  if (/^pl\./.test(action)) {
    if (user.rol !== 'vendedor' || user.tienda_id !== 't30') return mqErr('Solo para el equipo de la planta.');
    if (!MQ.pl) { var H = new Date(), f = function (n) { return new Date(H.getTime() + n * 864e5).toISOString(); }; MQ.pl = { seq: 3, l: [{ id: 'L-0001', pid: 'p302', n: 60, vence: f(28).slice(0, 10), creado: f(-2), por: 'Édgar Planta', cloro: '1,0', ph: '7,2' }, { id: 'L-0002', pid: 'p304', n: 24, vence: f(29).slice(0, 10), creado: f(-1), por: 'Édgar Planta', cloro: '0,9', ph: '7,1' }, { id: 'L-0003', pid: 'p302', n: 48, vence: f(30).slice(0, 10), creado: f(0), por: 'Édgar Planta', cloro: '1,1', ph: '7,3' }] }; }
    if (action === 'pl.lote') { var pr = agP617(p.pid); if (!pr || pr.tienda_id !== 't30') return mqErr('Escoge el producto.'); var n = Math.round(Number(p.n) || 0); if (n < 1 || n > 5000) return mqErr('Escribe cuántas unidades salieron.'); var num1 = function (s) { return Number(String(s || '').replace(',', '.')); }, cl = num1(p.cloro), ph = num1(p.ph); if (!(cl >= .3 && cl <= 2)) return mqErr('El cloro residual debe estar entre 0,3 y 2,0 mg/L. Revisa antes de despachar.'); if (!(ph >= 6.5 && ph <= 9)) return mqErr('El pH debe estar entre 6,5 y 9,0. Revisa antes de despachar.');
      pr.stock = Number(pr.stock || 0) + n; MQ.pl.l.push({ id: 'L-' + ('000' + (++MQ.pl.seq)).slice(-4), pid: pr.id, n: n, vence: txt617(p.vence, 10), creado: new Date().toISOString(), por: user.nombre, cloro: String(p.cloro), ph: String(p.ph) }); MQ.plst = MQ.plst || {}; MQ.plst[pr.id] = pr.stock; }
    return ok({ prods: PRODUCTOS.filter(function (y) { return y.tienda_id === 't30'; }).map(function (y) { return { id: y.id, nombre: y.nombre, stock: y.stock, imagen: y.imagen }; }), lotes: MQ.pl.l.slice().reverse().map(function (l) { return Object.assign({}, l, { producto: (agP617(l.pid) || {}).nombre }); }) });
  }
  return mqErr('Acción no disponible.');
}
/* ===== 6.18 · tres negocios nuevos, tallas y seguimiento del domicilio (recorrido de ejemplo) ===== */
MQ.seg = {};
function seg618(action, p, user) {
  p = p || {}; var ok = function (d) { return { ok: true, data: d }; };
  if (!user) return mqErr('Entra con tu cuenta para continuar.');
  var x = PEDIDOS.filter(function (y) { return y.id === p.id; })[0]; if (!x || !verPedido(x, user)) return mqErr('No tienes acceso a este pedido.');
  if (x.tipo_entrega !== 'domicilio') return mqErr('Este pedido se recoge en la tienda.');
  MQ.seg = MQ.seg || {};
  if (action === 'seg.otra') { MQ.seg[x.id] = Date.now(); }
  if (x.estado === 'en_camino' && !MQ.seg[x.id]) MQ.seg[x.id] = Date.now();
  var t = TIENDAS.filter(function (y) { return y.id === x.tienda_id; })[0] || {};
  return ok({ id: x.id, estado: x.estado, ini: MQ.seg[x.id] || 0, dur: 75000, ahora: Date.now(), tienda: x.tienda_nombre, logo: t.logo || '', mun: t.municipio_id || 'm1', direccion: x.direccion || '', domi: x.repartidor_nombre || 'Tu domiciliario', codigo: x.codigo });
}
/* ===== 6.19 · doce negocios nuevos: reservas (viajes, carga, hotel, citas, impresión), venta a crédito con cobro y soporte con video, audio y fotos ===== */
var RV619 = {
  rv451: { t: 'impresion' }, rv452: { t: 'impresion', esc: 1 },
  rv461: { t: 'viaje', dias: [2, 5], sale: '5:00 a. m.', llega: '1:00 p. m.', de: 'San Martín de Loba', a: 'Barranquilla', veh: 'Buseta de 19 puestos', cupos: 19 }, rv462: { t: 'viaje', dias: [2, 5], sale: '5:30 a. m.', llega: '1:30 p. m.', de: 'San Martín de Loba', a: 'Cartagena', veh: 'Buseta de 19 puestos', cupos: 19 },
  rv463: { t: 'viaje', dias: [3, 6], sale: '5:00 a. m.', llega: '2:00 p. m.', de: 'San Martín de Loba', a: 'Santa Marta', veh: 'Buseta de 19 puestos', cupos: 19 }, rv464: { t: 'viaje', dias: [1, 4], sale: '6:00 a. m.', llega: '3:00 p. m.', de: 'San Martín de Loba', a: 'Bucaramanga', veh: 'Buseta de 19 puestos', cupos: 19 },
  rv465: { t: 'viaje', dias: [1, 4], sale: '3:00 p. m.', llega: '6:00 a. m.', de: 'San Martín de Loba', a: 'Bogotá', veh: 'Bus de 32 puestos', cupos: 32 }, rv466: { t: 'encomienda' },
  rv471: { t: 'carga', dias: [1, 2, 3, 4, 5, 6], sale: '7:00 a. m.', de: 'El Banco', a: 'San Martín de Loba', kilo: 120 }, rv472: { t: 'carga', dias: [1, 3, 5], sale: '8:00 a. m.', de: 'El Banco', a: 'Chimí', kilo: 150 }, rv473: { t: 'carga', todo: 1, dias: [1, 2, 3, 4, 5, 6], sale: '7:00 a. m.', de: 'El Banco', a: 'El destino que digas', kilo: 0 },
  rv521: { t: 'cita', min: 40, con: ['Stiven', 'Cualquiera'] }, rv522: { t: 'cita', min: 60, con: ['Stiven', 'Cualquiera'] }, rv523: { t: 'cita', min: 40, con: ['Stiven', 'Paola', 'Cualquiera'] }, rv524: { t: 'cita', min: 60, con: ['Paola'] }, rv525: { t: 'cita', min: 120, con: ['Paola'] },
  rv531: { t: 'hotel', hab: 4, per: 2 }, rv532: { t: 'hotel', hab: 5, per: 2 }, rv533: { t: 'hotel', hab: 2, per: 4 }, rv534: { t: 'hotel', hab: 1, per: 2 }
};
var RV_PASOS = { viaje: ['solicitada', 'confirmada', 'camino', 'terminada'], encomienda: ['solicitada', 'confirmada', 'camino', 'terminada'], carga: ['solicitada', 'confirmada', 'camino', 'terminada'], cita: ['solicitada', 'confirmada', 'terminada'], hotel: ['solicitada', 'confirmada', 'camino', 'terminada'], impresion: ['solicitada', 'confirmada', 'lista', 'terminada'] };
var RV_PUNTOS = { sm: ['Parque principal', 'Terminal', 'Puerto principal', 'Recogerme en mi casa'] };
var RV_HORAS = ['9:00 a. m.', '10:00 a. m.', '11:00 a. m.', '2:00 p. m.', '3:00 p. m.', '4:00 p. m.', '5:00 p. m.', '6:00 p. m.', '7:00 p. m.'];
var RV_IMP = { bn: { carta: 300, oficio: 400 }, color: { carta: 1000, oficio: 1300 }, esc: { carta: 800, oficio: 800 } };
MQ.rv = null; MQ.cr = null;
function dia619(n) { var h = new Date(Date.now() + n * 864e5); return new Date(h.getTime() - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
function prox619(dias, k) { var o = []; for (var i = 1; i < 40 && o.length < (k || 4); i++) { var f = dia619(i); if (dias.indexOf(new Date(f + 'T12:00:00').getDay()) >= 0) o.push(f); } return o; }
function rvIni619() {
  if (MQ.rv) return MQ.rv; var v = prox619([2, 5]), c = prox619([1, 2, 3, 4, 5, 6]), h = function (n) { return new Date(Date.now() + n * 36e5).toISOString(); };
  MQ.rv = { seq: 40, r: [
    { id: 'RV-0031', pid: 'rv461', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', fecha: v[0], n: 2, punto: 'Recogerme en mi casa', dir: 'Calle 8, casa azul', valor: 200000, nota: 'Llevo dos maletas.', estado: 'solicitada', creado: h(-5) },
    { id: 'RV-0032', pid: 'rv461', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', fecha: v[0], n: 1, punto: 'Terminal', valor: 95000, nota: '', estado: 'confirmada', creado: h(-30) },
    { id: 'RV-0033', pid: 'rv471', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', fecha: c[0], modo: 'bulto', n: 24, que: 'Arroz y abarrotes', recibe: 'Tienda La Esperanza', valor: 96000, nota: 'Va por cuenta de la tienda.', estado: 'camino', creado: h(-20), av: 2 },
    { id: 'RV-0034', pid: 'rv471', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', fecha: c[0], modo: 'kilo', n: 80, que: 'Una nevera', recibe: 'Ana Cliente', valor: 9600, nota: 'Frágil, va parada.', estado: 'solicitada', creado: h(-3) },
    { id: 'RV-0035', pid: 'rv522', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', fecha: dia619(0), hora: '4:00 p. m.', con: 'Stiven', n: 1, valor: 22000, nota: '', estado: 'confirmada', creado: h(-8) },
    { id: 'RV-0036', pid: 'rv521', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', fecha: dia619(1), hora: '10:00 a. m.', con: 'Cualquiera', n: 1, valor: 15000, nota: 'Es para mi hijo.', estado: 'solicitada', creado: h(-1) },
    { id: 'RV-0037', pid: 'rv532', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', fecha: dia619(2), hasta: dia619(4), n: 2, valor: 180000, nota: 'Llegamos en la noche.', estado: 'solicitada', creado: h(-2) },
    { id: 'RV-0038', pid: 'rv451', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', arch: 'Trabajo de sociales.pdf', n: 12, copias: 1, color: 'bn', tam: 'carta', acabado: 'Anillado', entrega: 'Recojo en la papelería', valor: 8600, nota: '', estado: 'lista', creado: h(-4) }] };
  return MQ.rv;
}
function rvLibres619(pid, fecha, hora) {
  var d = RV619[pid], A = rvIni619(), viva = function (r) { return r.estado !== 'cancelada' && r.estado !== 'terminada'; };
  if (d.t === 'viaje') { var base = (pid.charCodeAt(4) + Number(fecha.slice(8))) % 9 + 3; return Math.max(0, d.cupos - base - A.r.filter(function (r) { return r.pid === pid && r.fecha === fecha && viva(r); }).reduce(function (s, r) { return s + r.n; }, 0)); }
  if (d.t === 'cita') { return A.r.some(function (r) { return RV619[r.pid].t === 'cita' && r.fecha === fecha && r.hora === hora && viva(r); }) || (RV_HORAS.indexOf(hora) * 3 + Number(fecha.slice(8))) % 7 === 0 ? 0 : 1; }
  if (d.t === 'hotel') { var fin = hora; return Math.max(0, d.hab - A.r.filter(function (r) { return r.pid === pid && viva(r) && r.fecha < fin && r.hasta > fecha; }).length); }
  return 99;
}
function rvOut619(r) { var x = agP617(r.pid) || {}, d = RV619[r.pid] || {}; return Object.assign({}, r, { servicio: x.nombre, imagen: x.imagen, tienda: x.tienda_id__n, tienda_id: x.tienda_id, t: d.t, de: d.de, a: d.a, sale: d.sale, pasos: RV_PASOS[d.t] }); }
function rvValor619(x, d, p) {
  var n = Math.max(1, Math.round(Number(p.n) || 1));
  if (d.t === 'viaje') return x.precio * n + (p.punto === 'Recogerme en mi casa' ? 10000 : 0);
  if (d.t === 'encomienda') return n <= 2 ? 15000 : n <= 10 ? 25000 : 25000 + (n - 10) * 1500;
  if (d.t === 'carga') return d.todo ? 0 : p.modo === 'kilo' ? Math.max(4000, n * d.kilo) : n * x.precio;
  if (d.t === 'cita') return x.precio;
  if (d.t === 'hotel') return x.precio * Math.max(1, Math.round((new Date(p.hasta) - new Date(p.fecha)) / 864e5) || 1);
  var u = RV_IMP[d.esc ? 'esc' : p.color === 'color' ? 'color' : 'bn'][p.tam === 'oficio' ? 'oficio' : 'carta'], c = Math.max(1, Math.round(Number(p.copias) || 1)); return u * n * (d.esc ? 1 : c) + (p.acabado === 'Anillado' ? 5000 * c : p.acabado === 'Grapado' ? 200 * c : 0);
}
function rv619(action, p, user) {
  var A = rvIni619(); p = p || {}; var ok = function (d) { return { ok: true, data: d }; };
  if (action === 'rv.item') {
    var x = agP617(p.id), d = RV619[p.id]; if (!x || !d) return mqErr('No existe.'); var o = Object.assign({}, d, { id: x.id, nombre: x.nombre, precio: x.precio, por: x.por, imagen: x.imagen, descripcion: x.descripcion, tienda: x.tienda_id__n, tienda_id: x.tienda_id, hoy: dia619(0) });
    if (d.dias) o.fechas = prox619(d.dias, 6).map(function (f) { return { f: f, libres: rvLibres619(x.id, f) }; }); if (d.t === 'viaje') o.puntos = RV_PUNTOS.sm; if (d.t === 'impresion') o.tarifa = RV_IMP;
    if (d.t === 'cita') o.fechas = [0, 1, 2, 3, 4, 5].map(function (i) { var f = dia619(i); return { f: f, horas: RV_HORAS.map(function (h) { return { h: h, libre: rvLibres619(x.id, f, h) }; }) }; });
    return ok(o);
  }
  if (action === 'rv.tabla') return ok({ items: PRODUCTOS.filter(function (y) { return y.tienda_id === p.tienda_id && RV619[y.id]; }).map(function (y) { var e = RV619[y.id]; return { id: y.id, nombre: y.nombre, precio: y.precio, t: e.t, de: e.de, a: e.a, sale: e.sale, llega: e.llega, veh: e.veh, fechas: e.dias ? prox619(e.dias, 2).map(function (f) { return { f: f, libres: rvLibres619(y.id, f) }; }) : [] }; }) });
  if (action === 'rv.libres') { var dl = RV619[p.id]; if (!dl) return mqErr('No existe.'); return ok({ libres: rvLibres619(p.id, String(p.fecha || ''), String(p.hasta || '')) }); }
  if (action === 'rv.valor') { var xv = agP617(p.id); return xv && RV619[p.id] ? ok({ valor: rvValor619(xv, RV619[p.id], p) }) : mqErr('No existe.'); }
  if (!user) return mqErr('Entra con tu cuenta para continuar.');
  if (action === 'rv.mis') return ok({ list: A.r.filter(function (r) { return r.uid === user.id; }).map(rvOut619).reverse() });
  if (action === 'rv.staff') { if (user.rol !== 'vendedor') return mqErr('Solo para el equipo del negocio.'); return ok({ hoy: dia619(0), list: A.r.filter(function (r) { return (agP617(r.pid) || {}).tienda_id === user.tienda_id; }).map(rvOut619).reverse() }); }
  if (action === 'rv.pedir') {
    if (user.rol !== 'cliente' || user.campana) return mqErr('Para reservar entra con tu cuenta de cliente.'); var x2 = agP617(p.id), d2 = RV619[p.id]; if (!x2 || !d2) return mqErr('Ya no está disponible.');
    var tel = String(p.tel || '').replace(/\D/g, ''); if (tel.length < 10) return mqErr('Escribe un celular de 10 dígitos.'); var n = Math.round(Number(p.n) || 0);
    var r = { id: 'RV-' + ('000' + (++A.seq)).slice(-4), pid: x2.id, uid: user.id, cliente: user.nombre, tel: tel, n: n, nota: txt617(p.nota, 240), estado: 'solicitada', creado: new Date().toISOString() };
    if (d2.t !== 'impresion') { r.fecha = /^\d{4}-\d\d-\d\d$/.test(p.fecha || '') ? p.fecha : ''; if (!r.fecha || r.fecha < dia619(0)) return mqErr('Escoge la fecha.'); }
    if (d2.t === 'viaje') { if (n < 1 || n > 10) return mqErr('Escribe cuántos puestos.'); if (rvLibres619(x2.id, r.fecha) < n) return mqErr('No quedan tantos puestos ese día.'); r.punto = txt617(p.punto, 60); if (r.punto === 'Recogerme en mi casa') { r.dir = txt617(p.dir, 120); if (!r.dir) return mqErr('Escribe la dirección donde te recogen.'); } }
    if (d2.t === 'encomienda') { r.a2 = txt617(p.a2, 40); r.recibe = txt617(p.recibe, 60); r.que = txt617(p.que, 80); if (!r.que || !r.recibe) return mqErr('Escribe qué envías y quién lo recibe.'); if (n < 1 || n > 200) return mqErr('Escribe el peso en kilos.'); }
    if (d2.t === 'carga') { r.modo = p.modo === 'kilo' ? 'kilo' : 'bulto'; r.que = txt617(p.que, 80); r.recibe = txt617(p.recibe, 60); if (!r.que) return mqErr('Escribe qué carga es.'); if (!r.recibe) return mqErr('Escribe quién la recibe.'); if (n < 1 || n > 5000) return mqErr(r.modo === 'kilo' ? 'Escribe el peso en kilos.' : 'Escribe cuántos bultos.'); }
    if (d2.t === 'cita') { r.hora = txt617(p.hora, 12); r.con = txt617(p.con, 30); r.n = 1; if (RV_HORAS.indexOf(r.hora) < 0) return mqErr('Escoge la hora.'); if (!rvLibres619(x2.id, r.fecha, r.hora)) return mqErr('Esa hora ya está ocupada. Escoge otra.'); }
    if (d2.t === 'hotel') { r.hasta = p.hasta; if (!(r.hasta > r.fecha)) return mqErr('La salida debe ser después de la llegada.'); if (n < 1 || n > d2.per) return mqErr('Esta habitación es para ' + d2.per + ' personas.'); if (!rvLibres619(x2.id, r.fecha, r.hasta)) return mqErr('No hay de esa habitación en esas fechas. Prueba otras.'); }
    if (d2.t === 'impresion') { r.arch = txt617(p.arch, 90); if (!r.arch) return mqErr('Escoge el archivo.'); if (n < 1 || n > 500) return mqErr('Escribe cuántas páginas tiene.'); r.copias = Math.max(1, Math.round(Number(p.copias) || 1)); r.color = p.color === 'color' ? 'color' : 'bn'; r.tam = p.tam === 'oficio' ? 'oficio' : 'carta'; r.acabado = txt617(p.acabado, 20); r.entrega = txt617(p.entrega, 40); r.adj = p.adj || null; }
    r.valor = rvValor619(x2, d2, Object.assign({}, p, { n: n })); A.r.push(r); avisa612(staff612(x2.tienda_id, 'dueno').concat(staff612(x2.tienda_id, 'vendedor')).filter(function (v, i, l) { return v && l.indexOf(v) === i; }), d2.t === 'impresion' ? 'Nuevo archivo para imprimir' : 'Nueva reserva', user.nombre + ' · ' + x2.nombre, 'RESERVA', 'agenda');
    return ok(rvOut619(r));
  }
  if (action === 'rv.estado') {
    var q = A.r.filter(function (y) { return y.id === p.id; })[0]; if (!q) return mqErr('No existe.'); var px = agP617(q.pid), t = RV619[q.pid].t, st = user.rol === 'vendedor' && user.tienda_id === px.tienda_id, mio = q.uid === user.id; if (!st && !mio) return mqErr('No tienes acceso.');
    if (!st) { if (p.estado !== 'cancelada' || ['solicitada', 'confirmada'].indexOf(q.estado) < 0) return mqErr('Ya no se puede cancelar. Escríbele al negocio.'); q.estado = 'cancelada'; avisa612(staff612(px.tienda_id, 'dueno').concat(staff612(px.tienda_id, 'vendedor')), 'Cancelaron una reserva', q.cliente + ' · ' + px.nombre, 'RESERVA', 'agenda'); return ok(rvOut619(q)); }
    if (p.estado === 'avance') { q.av = Math.min(3, (q.av || 0) + 1); avisa612([q.uid], ['', 'Tu carga ya embarcó', 'Tu carga va por el río', 'Tu carga llegó al puerto'][q.av], px.nombre, 'RESERVA', 'agenda'); return ok(rvOut619(q)); }
    if (p.estado !== 'cancelada' && RV_PASOS[t].indexOf(p.estado) < 0) return mqErr('Estado no válido.'); if (RV619[q.pid].todo && p.estado === 'confirmada') { var vv = Math.round(Number(p.valor) || 0); if (vv < 1000) return mqErr('Escribe el valor del viaje.'); q.valor = vv; }
    q.estado = p.estado; if (p.estado === 'camino' && t === 'carga') q.av = 1; var N = { confirmada: { viaje: 'Tu puesto quedó separado', carga: 'Tu carga quedó separada', encomienda: 'Recibimos tu encomienda', cita: 'Tu cita quedó confirmada', hotel: 'Tu habitación quedó separada', impresion: 'Estamos imprimiendo tu archivo' }[t], cancelada: 'No se pudo atender tu reserva', lista: 'Tu impresión está lista', camino: { viaje: 'Tu viaje ya salió', hotel: '¡Bienvenido! Ya estás registrado', encomienda: 'Tu encomienda va en camino', carga: 'Tu carga ya embarcó' }[t], terminada: 'Servicio terminado. ¡Gracias!' };
    avisa612([q.uid], N[q.estado] || 'Tu reserva cambió', px.nombre + ' · ' + px.tienda_id__n, 'RESERVA', 'agenda'); return ok(rvOut619(q));
  }
  return mqErr('Acción no disponible.');
}
/* ---------- venta a crédito con cobro a domicilio: el cartón, en el celular de los tres ---------- */
function crIni619() {
  if (MQ.cr) return MQ.cr; var ab = function (cu, n, c0) { return Array.apply(null, Array(n)).map(function (_, i) { return { id: 'R-' + String(c0 + i).padStart(4, '0'), f: dia619(-(n - i) * 7), v: cu, por: 'Wílmer Cobra', medio: 'Efectivo', ok: i < n - 1 ? 1 : 0 }; }); };
  MQ.cr = { seq: 60, rec: 1200, vis: {}, l: [
    { id: 'C-0051', uid: 'u4', cliente: 'Ana Cliente', tel: '3000000004', dir: 'Calle 8 con carrera 5, casa azul', barrio: 'Centro', art: 'Batería de ollas de 5 piezas', foto: 'cre-ollas', valor: 180000, ini: 20000, cuota: 20000, frec: 'semanal', prox: dia619(0), ab: ab(20000, 3, 1101), creado: dia619(-24), estado: 'activo' },
    { id: 'C-0052', uid: 'u124', cliente: 'Nidia Pérez', tel: '3000000124', dir: 'Callejón del Puerto, frente a la tienda', barrio: 'El Puerto', art: 'Juego de sábanas doble y toallas', foto: 'cre-sabanas', valor: 150000, ini: 0, cuota: 15000, frec: 'semanal', prox: dia619(0), ab: ab(15000, 6, 1110), creado: dia619(-44), estado: 'activo' },
    { id: 'C-0053', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', dir: 'Barrio Arriba, casa de dos pisos', barrio: 'Barrio Arriba', art: 'Juego de ollas grandes', foto: 'cre-olla2', valor: 240000, ini: 40000, cuota: 50000, frec: 'quincenal', prox: dia619(-2), ab: ab(50000, 1, 1130), creado: dia619(-22), estado: 'activo' },
    { id: 'C-0054', uid: '', cliente: 'Señora Fanny', tel: '3000000126', dir: 'Calle 12, al lado de la escuela', barrio: 'Centro', art: 'Cobija tejida', foto: 'cre-cobijas', valor: 75000, ini: 15000, cuota: 10000, frec: 'semanal', prox: dia619(0), ab: ab(10000, 2, 1140), creado: dia619(-16), estado: 'activo' },
    { id: 'C-0055', uid: '', cliente: 'Don Wilberto', tel: '3000000127', dir: 'Vía a Chimí, primera casa', barrio: 'La Vía', art: 'Espejo y repisa para el baño', foto: 'mue-repisa', valor: 110000, ini: 30000, cuota: 20000, frec: 'quincenal', prox: dia619(5), ab: ab(20000, 1, 1150), creado: dia619(-12), estado: 'activo' }],
    sol: [{ id: 'S-1', pid: 'cr444', uid: 'u125', cliente: 'Elkin Rivera', tel: '3000000125', dir: 'Barrio Arriba, casa de dos pisos', barrio: 'Barrio Arriba', cuotas: 5, frec: 'quincenal', ini: 0, creado: dia619(-1), estado: 'pendiente' }] };
  return MQ.cr;
}
function crOut619(c) { var pag = c.ini + c.ab.reduce(function (s, a) { return s + a.v; }, 0); return Object.assign({}, c, { foto: IMG(c.foto), pagado: pag, saldo: Math.max(0, c.valor - pag), faltan: Math.ceil(Math.max(0, c.valor - pag) / c.cuota), visita: (crIni619().vis[c.id + dia619(0)]) || null, hoy: dia619(0) }); }
function cr619(action, p, user) {
  var A = crIni619(); p = p || {}; var ok = function (d) { return { ok: true, data: d }; }, paso = { diario: 1, semanal: 7, quincenal: 15 };
  if (!user) return mqErr('Entra con tu cuenta para continuar.');
  if (action === 'cr.mis') return ok({ list: A.l.filter(function (c) { return c.uid === user.id; }).map(crOut619), sol: A.sol.filter(function (s) { return s.uid === user.id && s.estado === 'pendiente'; }).map(function (s) { return Object.assign({ art: (agP617(s.pid) || {}).nombre }, s); }) });
  if (action === 'cr.pedir') {
    if (user.rol !== 'cliente' || user.campana) return mqErr('Entra con tu cuenta de cliente.'); var x = agP617(p.id); if (!x || !/^cr/.test(x.id)) return mqErr('No está disponible.'); var tel = String(p.tel || '').replace(/\D/g, ''); if (tel.length < 10) return mqErr('Escribe un celular de 10 dígitos.');
    var s = { id: 'S-' + (++A.seq), pid: x.id, uid: user.id, cliente: user.nombre, tel: tel, dir: txt617(p.dir, 120), barrio: txt617(p.barrio, 40), cuotas: Math.max(1, Math.min(24, Math.round(Number(p.cuotas) || 1))), frec: paso[p.frec] ? p.frec : 'semanal', ini: Math.max(0, Math.round(Number(p.ini) || 0)), creado: dia619(0), estado: 'pendiente' };
    if (!s.dir) return mqErr('Escribe la dirección donde te cobran.'); if (s.ini >= x.precio) return mqErr('La cuota inicial debe ser menor que el valor.'); if (!p.acepta) return mqErr('Acepta las condiciones para enviar la solicitud.'); A.sol.push(s); avisa612(staff612('t44', 'dueno'), 'Piden un crédito', user.nombre + ' · ' + x.nombre, 'CREDITO', 'agenda'); return ok({});
  }
  if (action === 'cr.conf') { var c0 = A.l.filter(function (c) { return c.uid === user.id && c.id === p.id; })[0], a0 = c0 && c0.ab.filter(function (a) { return a.id === p.r; })[0]; if (!a0) return mqErr('No existe.'); a0.ok = p.ok ? 1 : -1; if (!p.ok) avisa612(staff612('t44', 'dueno'), 'Revisa un abono', user.nombre + ' dice que no hizo el abono ' + a0.id, 'CREDITO', 'agenda'); return ok(crOut619(c0)); }
  if (user.rol !== 'vendedor' || user.tienda_id !== 't44') return mqErr('Solo para el equipo del negocio.'); var due = user.cargo === 'dueno', H = dia619(0);
  if (action === 'cr.ver') { var hoy = []; A.l.forEach(function (c) { c.ab.forEach(function (a) { if (a.f === H) hoy.push(Object.assign({ cliente: c.cliente, cid: c.id }, a)); }); });
    return ok({ hoy: H, dueno: due, list: A.l.map(crOut619), rec: hoy, sol: due ? A.sol.filter(function (z) { return z.estado === 'pendiente'; }).map(function (z) { var y = agP617(z.pid) || {}; return Object.assign({ art: y.nombre, valor: y.precio, foto: y.imagen }, z); }) : [], cierre: A.cierre && A.cierre.f === H ? A.cierre : null, prods: PRODUCTOS.filter(function (y) { return /^cr/.test(y.id); }).map(function (y) { return { id: y.id, nombre: y.nombre, precio: y.precio }; }) }); }
  var c = A.l.filter(function (y) { return y.id === p.id; })[0];
  if (action === 'cr.abono') { if (!c) return mqErr('No existe.'); var o = crOut619(c), v = Math.round(Number(p.v) || 0); if (v < 500) return mqErr('Escribe cuánto abonó.'); if (v > o.saldo) return mqErr('El abono no puede pasar del saldo: ' + m612(o.saldo) + '.');
    var r = { id: 'R-' + (++A.rec), f: H, v: v, por: user.nombre, medio: p.medio === 'Nequi' ? 'Nequi' : 'Efectivo', ok: 0, antes: o.saldo, queda: o.saldo - v, hora: new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) }; c.ab.push(r); c.prox = dia619(paso[c.frec]); if (r.queda <= 0) c.estado = 'pagado'; A.vis[c.id + H] = 'pagó';
    if (c.uid) avisa612([c.uid], r.queda <= 0 ? '¡Terminaste de pagar!' : 'Recibimos tu abono de ' + m612(v), (r.queda <= 0 ? c.art : 'Te queda un saldo de ' + m612(r.queda)) + ' · recibo ' + r.id, 'CREDITO', 'agenda'); return ok({ r: r, c: crOut619(c) }); }
  if (action === 'cr.visita') { if (!c) return mqErr('No existe.'); A.vis[c.id + H] = p.q === 'aplaza' ? 'pidió plazo' : 'no estaba'; if (p.q === 'aplaza') c.prox = dia619(Math.max(1, Math.min(15, Number(p.dias) || 3))); if (c.uid) avisa612([c.uid], p.q === 'aplaza' ? 'Corrimos tu cuota' : 'Pasamos a cobrar y no te encontramos', p.q === 'aplaza' ? 'Pasamos de nuevo el ' + c.prox : 'Escríbenos cuándo volvemos.', 'CREDITO', 'agenda'); return ok(crOut619(c)); }
  if (action === 'cr.cierre') { A.cierre = { f: H, contado: Math.round(Number(p.v) || 0), por: user.nombre }; avisa612(staff612('t44', 'dueno'), 'Entregaron el cobro de hoy', user.nombre + ' entrega ' + m612(A.cierre.contado), 'CREDITO', 'agenda'); return ok({}); }
  if (!due) return mqErr('Solo el dueño puede hacerlo.');
  if (action === 'cr.nuevo') { var y, z = null; if (p.sol) { z = A.sol.filter(function (q) { return q.id === p.sol; })[0]; if (!z) return mqErr('No existe.'); if (p.no) { z.estado = 'negada'; avisa612([z.uid], 'No se pudo aprobar tu crédito', 'Escríbenos y miramos otra forma de pago.', 'CREDITO', 'agenda'); return ok({}); } p = Object.assign({ pid: z.pid, cliente: z.cliente, tel: z.tel, dir: z.dir, barrio: z.barrio, cuotas: z.cuotas, frec: z.frec, ini: z.ini }, { x: 1 }); }
    y = agP617(p.pid); if (!y) return mqErr('Escoge el artículo.'); var nom = txt617(p.cliente, 60), ini = Math.max(0, Math.round(Number(p.ini) || 0)), k = Math.max(1, Math.round(Number(p.cuotas) || 0)); if (!nom) return mqErr('Escribe el nombre del cliente.'); if (!txt617(p.dir, 120)) return mqErr('Escribe la dirección de cobro.'); if (ini >= y.precio) return mqErr('La cuota inicial debe ser menor que el valor.');
    var n = { id: 'C-' + String(++A.seq).padStart(4, '0'), uid: z ? z.uid : '', cliente: nom, tel: String(p.tel || '').replace(/\D/g, ''), dir: txt617(p.dir, 120), barrio: txt617(p.barrio, 40), art: y.nombre, foto: String(y.imagen).replace(/^.*\/|\.webp$/g, ''), valor: y.precio, ini: ini, cuota: Math.ceil((y.precio - ini) / k / 500) * 500, frec: paso[p.frec] ? p.frec : 'semanal', prox: dia619(paso[p.frec] || 7), ab: [], creado: H, estado: 'activo' }; A.l.push(n); if (z) { z.estado = 'aprobada'; avisa612([z.uid], 'Aprobaron tu crédito', y.nombre + ' · ' + k + ' cuotas de ' + m612(n.cuota), 'CREDITO', 'agenda'); } return ok(crOut619(n)); }
  return mqErr('Acción no disponible.');
}
/* soporte técnico: respuesta con posible causa, forma de entrega y orden de entrada */
function sop619(action, p, user) {
  var A = agIni617(); p = p || {}; if (!user) return mqErr('Entra con tu cuenta.'); var r = A.r.filter(function (y) { return y.id === p.id; })[0]; if (!r || agDef617(r.pid).tipo !== 'servicio') return mqErr('No existe.'); var x = agP617(r.pid), st = user.rol === 'vendedor' && user.tienda_id === x.tienda_id, mio = r.uid === user.id; if (!st && !mio) return mqErr('No tienes acceso.'); var ok = { ok: true, data: null };
  if (action === 'sop.diag' && st) { r.diag = { causa: txt617(p.causa, 300), sirve: txt617(p.sirve, 200), ops: (p.ops || []).filter(function (o) { return ['visita', 'recoger', 'taller'].indexOf(o) >= 0; }), visita: Math.max(0, Math.round(Number(p.visita) || 0)), adj: p.adj || [], por: user.nombre }; if (!r.diag.causa) return mqErr('Escribe la posible causa.'); if (!r.diag.ops.length) return mqErr('Escoge al menos una forma de atenderlo.'); if (r.estado === 'recibida') r.estado = 'diagnostico'; avisa612([r.uid], 'El técnico te respondió', x.nombre + ' · mira la posible causa y escoge cómo lo atendemos', 'AGENDA', 'agenda'); }
  else if (action === 'sop.elige' && mio) { if (!r.diag || r.diag.ops.indexOf(p.op) < 0) return mqErr('Escoge una opción.'); r.elige = p.op; if (p.op !== 'taller') { r.dir = txt617(p.dir, 120) || r.dir; if (!r.dir) return mqErr('Escribe la dirección.'); } r.cuando = txt617(p.cuando, 60); avisa612(staff612(x.tienda_id, 'dueno').concat(staff612(x.tienda_id, 'vendedor')), { visita: 'Piden la visita', recoger: 'Piden que recojan el equipo', taller: 'Llevan el equipo al taller' }[p.op], r.cliente + ' · ' + x.nombre, 'AGENDA', 'agenda'); }
  else if (action === 'sop.orden' && st) { MQ.oe = (MQ.oe || 118) + 1; r.orden = { n: 'OE-' + String(MQ.oe).padStart(4, '0'), f: new Date().toISOString(), equipo: txt617(p.equipo, 60) || r.equipo, serial: txt617(p.serial, 40), trae: txt617(p.trae, 120), estado: txt617(p.estado, 160), por: user.nombre }; r.equipo = r.orden.equipo; avisa612([r.uid], 'Recibimos tu equipo · ' + r.orden.n, r.orden.equipo + ' · guarda este número', 'AGENDA', 'agenda'); }
  else return mqErr('Acción no disponible.');
  ok.data = agOut617(r); return ok;
}
/* ===== 6.20 · Juntas de Acción Comunal: afiliados, asambleas con quórum y acta, solicitudes, cuentas y obras ===== */
MQ.jac = null;
var JAC_PER = { presidente: ['cita', 'sol', 'noti', 'afi', 'asis', 'cierra'], secretaria: ['cita', 'noti', 'afi', 'asis', 'cierra'], tesorera: ['mov'], fiscal: [] };
function jacIni620() {
  if (MQ.jac) return MQ.jac;
  var NO = 'Rosalba,Eduardo,Yanelis,Tomás,Carmenza,Wilfrido,Nubia,Hernando,Osiris,Jairo,Luz Dary,Abelardo,Marlenis,Ubaldo,Delcy,Rafael,Elvia,Néstor,Yadira,Manuel,Betsy,Gilberto,Sixta,Álvaro,Nayibe,Orlando,Miriam,Fredy,Aura,Libardo'.split(','), AP = 'Martínez,Rangel,Ospino,Beleño,Vides,Cárcamo,Navarro,Tapia,Ortiz,Medrano'.split(','), SE = ['Barrio Centro', 'El Puerto', 'Barrio Arriba', 'La Vía'], CM = ['Obras', 'Salud', 'Deporte y cultura', 'Medio ambiente', 'Conciliación'];
  var gente = function (n, k) { return Array.apply(null, Array(n)).map(function (_, i) { return { n: String(i + 1).padStart(3, '0'), nombre: NO[(i * 7 + k * 3) % 30] + ' ' + AP[(i * 3 + k) % 10], sector: SE[(i + k) % 4], comite: CM[(i * 2 + k) % 5], desde: 2026 - (i * 5 + k) % 14, dia: (i + k) % 6 !== 0 }; }); };
  var dig = function (l) { return ['Presidencia', 'Vicepresidencia', 'Secretaría', 'Tesorería', 'Fiscalía'].map(function (c, i) { return [c, l[i]]; }); };
  var mk = function (k, id, lugar, foto, n, d, x) { return Object.assign({ id: id, lugar: lugar, nombre: 'Junta de Acción Comunal de ' + lugar, foto: foto, dig: dig(d), afi: gente(n, k), pend: [], seq: 20 }, x); };
  var J = [
    mk(1, 'j1', 'Chimí', 'rio-lancha', 30, ['Yamile Beleño', 'Eduardo Tapia', 'Katia Ospino', 'Tomás Rangel', 'Nubia Medrano'], { lema: 'Entre el río y la ciénaga, lo decidimos juntos.', salon: 'Salón comunal, Barrio Centro',
      pend: [{ id: 'P-1', nombre: 'Elkin Rivera', sector: 'La Vía', tel: '3000000125', uid: 'u125', f: dia619(-1) }],
      asa: [{ id: 'A-14', tit: 'Asamblea general', f: dia619(5), hora: '4:00 p. m.', lugar: 'Salón comunal', orden: ['Verificación del quórum', 'Lectura del acta anterior', 'Informe de tesorería', 'Arreglo del alumbrado del parque', 'Proposiciones y varios'], voy: ['u124'], asis: [], estado: 'citada' },
        { id: 'A-13', tit: 'Asamblea general', f: dia619(-32), hora: '4:00 p. m.', lugar: 'Salón comunal', orden: ['Verificación del quórum', 'Limpieza del caño', 'Fiestas patronales'], voy: [], asis: ['001', '002', '003', '004', '006', '007', '008', '010', '011', '013', '014', '016', '017', '019', '021', '022', '025', '028'], estado: 'cerrada', acta: { acu: 'Se aprueba la jornada de limpieza del caño para el primer sábado del mes. Se nombra una comisión de tres personas para las fiestas.', por: 'Katia Ospino' } }],
      sol: [{ id: 'S-9', tit: 'Bombillos dañados en el parque', txt: 'Hay cuatro postes sin luz desde hace dos semanas.', de: 'Nidia Pérez', uid: 'u124', sector: 'Barrio Centro', f: dia619(-6), estado: 'gestion', apoyo: ['u125', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10'], resp: 'Radicamos la solicitud en la Alcaldía. La respuesta se lee en la próxima asamblea.' },
        { id: 'S-10', tit: 'Limpiar la cuneta de La Vía', txt: 'Cuando llueve se mete el agua a tres casas.', de: 'Elkin Rivera', uid: 'u125', sector: 'La Vía', f: dia619(-2), estado: 'recibida', apoyo: ['u124', 'x1', 'x2', 'x3'], resp: '' },
        { id: 'S-7', tit: 'Préstamo de las sillas del salón', txt: 'Para el grado de los niños de la escuela.', de: 'Escuela de Chimí', uid: '', sector: 'Barrio Centro', f: dia619(-20), estado: 'resuelta', apoyo: ['x1', 'x2'], resp: 'Aprobado. Se entregaron 60 sillas.' }],
      cta: [['in', 'Rifa del Día del Campesino', 640000, -40], ['in', 'Alquiler de sillas y sonido', 180000, -28], ['out', 'Guadañas y combustible para el caño', 215000, -24], ['in', 'Aportes voluntarios de afiliados', 150000, -15], ['out', 'Pintura del salón comunal', 238000, -9], ['in', 'Alquiler de sillas y sonido', 90000, -3]],
      obr: [{ tit: 'Pintura del salón comunal', pct: 80, txt: 'Falta la fachada. Trabaja el comité de obras.' }, { tit: 'Alumbrado del parque', pct: 25, txt: 'Radicado en la Alcaldía. Esperamos respuesta.' }, { tit: 'Limpieza del caño', pct: 100, txt: 'Terminada con 34 vecinos.' }],
      not: [[-1, 'Jornada de vacunación', 'El sábado de 8 a. m. a 12 m. en el puesto de salud. Lleva el carné de los niños.'], [-7, 'Sillas y sonido en alquiler', 'Lo que se recoge entra a la tesorería de la junta. Pregunta en Secretaría.']] }),
    mk(2, 'j2', 'Cerro de Julio', 'via-amanecer', 26, ['Hernando Vides', 'Betsy Navarro', 'Delcy Martínez', 'Jairo Cárcamo', 'Aura Ortiz'], { lema: 'El camino se arregla entre todos.', salon: 'Escuela del corregimiento',
      asa: [{ id: 'A-8', tit: 'Asamblea extraordinaria: la vía', f: dia619(11), hora: '3:00 p. m.', lugar: 'Patio de la escuela', orden: ['Verificación del quórum', 'Estado de la vía', 'Turnos para el convite'], voy: [], asis: [], estado: 'citada' }],
      sol: [{ id: 'S-4', tit: 'Rellenar los huecos de la entrada', txt: 'Las motos se están cayendo en la curva.', de: 'Vecinos de la entrada', uid: '', sector: 'La Vía', f: dia619(-4), estado: 'gestion', apoyo: Array.apply(null, Array(19)).map(function (_, i) { return 'x' + i; }), resp: 'Pedimos la motoniveladora. Mientras tanto, convite el domingo.' }],
      cta: [['in', 'Bazar de noviembre', 520000, -35], ['out', 'Balastro para la entrada', 300000, -12], ['in', 'Aportes voluntarios de afiliados', 80000, -6]], obr: [{ tit: 'Arreglo de la entrada', pct: 45, txt: 'Dos volquetas puestas. Faltan tres.' }], not: [[-2, 'Convite el domingo', 'Nos vemos a las 6 a. m. en la entrada. Lleva pala o carretilla.']] }),
    mk(3, 'j3', 'Papayal', 'cul-cumbia', 28, ['Marlenis Ospino', 'Gilberto Rangel', 'Luz Dary Tapia', 'Orlando Beleño', 'Sixta Navarro'], { lema: 'Un pueblo organizado consigue más.', salon: 'Caseta comunal',
      asa: [{ id: 'A-11', tit: 'Asamblea general', f: dia619(12), hora: '4:30 p. m.', lugar: 'Caseta comunal', orden: ['Verificación del quórum', 'Cuentas del semestre', 'Torneo de fútbol'], voy: [], asis: [], estado: 'citada' }],
      sol: [{ id: 'S-6', tit: 'Arcos para la cancha', txt: 'Los de ahora están partidos.', de: 'Club juvenil', uid: '', sector: 'Barrio Arriba', f: dia619(-9), estado: 'recibida', apoyo: ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7'], resp: '' }],
      cta: [['in', 'Venta de comidas en el torneo', 410000, -21], ['out', 'Balones y mallas', 165000, -18]], obr: [{ tit: 'Cancha del corregimiento', pct: 35, txt: 'Nivelada. Faltan los arcos y las mallas.' }], not: [[-3, 'Inscripciones del torneo', 'Ocho equipos. Se inscriben con el comité de deporte.']] }),
    mk(4, 'j4', 'Las Playitas', 'rio-carga', 22, ['Néstor Medrano', 'Nayibe Vides', 'Yadira Cárcamo', 'Libardo Ortiz', 'Elvia Rangel'], { lema: 'Cuidamos la orilla y nos cuidamos.', salon: 'Junto al puerto',
      asa: [{ id: 'A-5', tit: 'Asamblea general', f: dia619(7), hora: '5:00 p. m.', lugar: 'Kiosco del puerto', orden: ['Verificación del quórum', 'Nivel del río y puntos de encuentro', 'Tesorería'], voy: [], asis: [], estado: 'citada' }],
      sol: [{ id: 'S-3', tit: 'Escalera para el puerto', txt: 'A las personas mayores les cuesta bajar a la lancha.', de: 'Pasajeros del puerto', uid: '', sector: 'El Puerto', f: dia619(-5), estado: 'recibida', apoyo: ['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9'], resp: '' }],
      cta: [['in', 'Aportes voluntarios de afiliados', 130000, -30], ['out', 'Tablas para el kiosco', 72000, -14]], obr: [{ tit: 'Kiosco del puerto', pct: 60, txt: 'Techo puesto. Falta el piso.' }], not: [[-1, 'Ojo con el nivel del río', 'Revisa las canoas en la noche y avisa si sube.']] }),
    mk(5, 'j5', 'El Varal', 'cul-tambores', 20, ['Osiris Navarro', 'Fredy Martínez', 'Miriam Beleño', 'Álvaro Tapia', 'Carmenza Vides'], { lema: 'Pocos, pero unidos.', salon: 'Casa comunal',
      asa: [{ id: 'A-3', tit: 'Asamblea general', f: dia619(14), hora: '4:00 p. m.', lugar: 'Casa comunal', orden: ['Verificación del quórum', 'Grupo de tambora', 'Tesorería'], voy: [], asis: [], estado: 'citada' }],
      sol: [], cta: [['in', 'Presentación del grupo de tambora', 200000, -16]], obr: [{ tit: 'Vestuario del grupo de tambora', pct: 50, txt: 'Listas ocho de dieciséis polleras.' }], not: [[-5, 'Ensayo abierto', 'Todos los jueves a las 6 p. m. en la casa comunal.']] })];
  J.forEach(function (j) { j.cta = j.cta.map(function (c, i) { return { id: 'M-' + (i + 1), t: c[0], que: c[1], v: c[2], f: dia619(c[3]), por: j.dig[3][1] }; }); j.not = j.not.map(function (n) { return { f: dia619(n[0]), tit: n[1], txt: n[2] }; }); });
  // Ana y Nidia (clientes de la maqueta) ya son afiliadas en Chimí
  J[0].afi[11] = Object.assign(J[0].afi[11], { nombre: 'Ana Cliente', uid: 'u4' }); J[0].afi[14] = Object.assign(J[0].afi[14], { nombre: 'Nidia Pérez', uid: 'u124' });
  return (MQ.jac = { l: J });
}
function jac620(action, p, user) {
  var A = jacIni620(); p = p || {}; var ok = function (d) { return { ok: true, data: d }; }, corto = function (n) { n = String(n || '').split(' '); return n[0] + (n[1] ? ' ' + n[1][0] + '.' : ''); };
  var J = A.l.filter(function (x) { return x.id === p.id; })[0], sum = function (j, t) { return j.cta.filter(function (c) { return c.t === t; }).reduce(function (s, c) { return s + c.v; }, 0); };
  var prox = function (j) { return j.asa.filter(function (a) { return a.estado !== 'cerrada'; }).sort(function (a, b) { return a.f < b.f ? -1 : 1; })[0] || null; };
  if (action === 'jac.lista') return ok({ mia: user && user.junta || '', list: A.l.map(function (j) { var a = prox(j); return { id: j.id, lugar: j.lugar, foto: IMG(j.foto), lema: j.lema, afi: j.afi.length, prox: a && { f: a.f, hora: a.hora, tit: a.tit }, sol: j.sol.filter(function (s) { return s.estado !== 'resuelta'; }).length, soy: !!(user && j.afi.some(function (x) { return x.uid === user.id; })) }; }) });
  if (action === 'jac.ver') {
    if (!J) return mqErr('No encontramos esa junta.'); var soy = user && (J.afi.filter(function (x) { return x.uid === user.id; })[0] || (user.junta === J.id && { n: '', nombre: user.nombre })), a = prox(J);
    return ok({ id: J.id, lugar: J.lugar, nombre: J.nombre, foto: IMG(J.foto), lema: J.lema, salon: J.salon, dig: J.dig, afi: J.afi.length, soy: soy || null, pide: !!(user && J.pend.some(function (x) { return x.uid === user.id; })), dir: !!(user && user.junta === J.id), prox: a && { id: a.id, tit: a.tit, f: a.f, hora: a.hora, lugar: a.lugar, orden: a.orden, van: a.voy.length, voy: !!(user && a.voy.indexOf(user.id) >= 0) },
      sol: J.sol.map(function (s) { return { id: s.id, tit: s.tit, txt: s.txt, de: /^u/.test(s.uid) ? corto(s.de) : s.de, sector: s.sector, f: s.f, estado: s.estado, n: s.apoyo.length, yo: !!(user && s.apoyo.indexOf(user.id) >= 0), mia: !!(user && s.uid === user.id), resp: s.resp }; }), obr: J.obr, not: J.not, act: J.asa.filter(function (x) { return x.estado === 'cerrada'; }).map(function (x) { return { id: x.id, tit: x.tit, f: x.f, asis: x.asis.length, acu: x.acta.acu }; }),
      cta: { in: sum(J, 'in'), out: sum(J, 'out'), mov: soy ? J.cta.slice().reverse().slice(0, 6) : null }, neg: ['t47', 't51', 't49'].map(function (t) { var x = TIENDAS.filter(function (y) { return y.id === t; })[0]; return x && { id: x.id, nombre: x.nombre, logo: x.logo, foto: x.portada }; }).filter(Boolean) });
  }
  if (!user) return mqErr('Entra con tu cuenta para continuar.');
  var dirs = function (j) { return Object.keys(USUARIOS).map(function (k) { return USUARIOS[k]; }).filter(function (u) { return u.junta === j.id; }); }, avisaD = function (j, cs, t, m) { avisa612(dirs(j).filter(function (u) { return cs.indexOf(u.cargojac) >= 0; }).map(function (u) { return u.id; }), t, m, 'JUNTA', 'agenda'); };
  if (action === 'jac.pide') { if (!J) return mqErr('No existe.'); var t = txt617(p.tit, 70), x = txt617(p.txt, 400); if (t.length < 5) return mqErr('Escribe en pocas palabras qué necesitas.'); if (!x) return mqErr('Cuenta qué pasa y dónde.'); J.sol.unshift({ id: 'S-' + (++J.seq), tit: t, txt: x, de: user.nombre, uid: user.id, sector: txt617(p.sector, 40), f: dia619(0), estado: 'recibida', apoyo: [user.id], resp: '' }); avisaD(J, ['presidente', 'secretaria'], 'Nueva solicitud de un vecino', t); return ok({}); }
  if (action === 'jac.apoya') { var s = J && J.sol.filter(function (y) { return y.id === p.s; })[0]; if (!s) return mqErr('No existe.'); var i = s.apoyo.indexOf(user.id); if (i < 0) s.apoyo.push(user.id); else if (s.uid === user.id) return mqErr('Es tu solicitud: tu apoyo ya cuenta.'); else s.apoyo.splice(i, 1); return ok({ n: s.apoyo.length, yo: i < 0 }); }
  if (action === 'jac.afilia') { if (!J) return mqErr('No existe.'); if (J.afi.concat(J.pend).some(function (y) { return y.uid === user.id; })) return mqErr('Ya estás en el libro o tu solicitud está en revisión.'); var tel = String(p.tel || '').replace(/\D/g, ''); if (!txt617(p.sector, 40)) return mqErr('Escribe dónde vives.'); if (tel.length < 10) return mqErr('Escribe un celular de 10 dígitos.'); if (!p.vive) return mqErr('Confirma que vives en ' + J.lugar + '.'); if (!p.acepta) return mqErr('Autoriza el uso de tus datos para continuar.'); J.pend.push({ id: 'P-' + (++J.seq), nombre: user.nombre, sector: txt617(p.sector, 40), tel: tel, uid: user.id, f: dia619(0) }); avisaD(J, ['presidente', 'secretaria'], 'Quieren afiliarse a la junta', user.nombre); return ok({}); }
  if (action === 'jac.voy') { var av = J && J.asa.filter(function (y) { return y.id === p.a; })[0]; if (!av) return mqErr('No existe.'); var k = av.voy.indexOf(user.id); if (k < 0) av.voy.push(user.id); else av.voy.splice(k, 1); return ok({ voy: k < 0, van: av.voy.length }); }
  /* ---- directivos ---- */
  var D = A.l.filter(function (x) { return x.id === user.junta; })[0]; if (!D) return mqErr('Esta pantalla es de los directivos de la junta.'); var per = JAC_PER[user.cargojac] || [], puede = function (q) { return per.indexOf(q) >= 0; };
  if (action === 'jac.panel') return ok({ id: D.id, lugar: D.lugar, nombre: D.nombre, cargo: user.cargojac, per: per, dig: D.dig, afi: D.afi, pend: D.pend, asa: D.asa, sol: D.sol.map(function (s) { return Object.assign({}, s, { apoyo: s.apoyo.length }); }), cta: D.cta, in: sum(D, 'in'), out: sum(D, 'out'), obr: D.obr, not: D.not, hoy: dia619(0) });
  var acc = action.slice(4); if (['cita', 'sol', 'noti', 'afi', 'asis', 'cierra', 'mov'].indexOf(acc) < 0) return mqErr('Acción no disponible.'); if (!puede(acc)) return mqErr('Con tu cargo puedes ver esto, pero no cambiarlo.');
  var asa = D.asa.filter(function (y) { return y.id === p.a; })[0], ids = D.afi.map(function (y) { return y.uid; }).filter(Boolean);
  if (acc === 'cita') { var ti = txt617(p.tit, 70), or = String(p.orden || '').split('\n').map(function (q) { return txt617(q, 120); }).filter(Boolean); if (!ti) return mqErr('Escribe el nombre de la asamblea.'); if (!/^\d{4}-\d\d-\d\d$/.test(p.f || '') || p.f < dia619(0)) return mqErr('Escoge la fecha.'); if (!txt617(p.hora, 12)) return mqErr('Escribe la hora.'); if (!or.length) return mqErr('Escribe el orden del día.'); D.asa.push({ id: 'A-' + (++D.seq), tit: ti, f: p.f, hora: txt617(p.hora, 12), lugar: txt617(p.lugar, 60) || D.salon, orden: or, voy: [], asis: [], estado: 'citada' }); avisa612(ids, 'La junta cita a asamblea', ti + ' · ' + txt617(p.hora, 12), 'JUNTA', 'agenda'); return ok({}); }
  if (acc === 'asis') { if (!asa || asa.estado === 'cerrada') return mqErr('Esa asamblea ya se cerró.'); var q = asa.asis.indexOf(p.n); if (q < 0) asa.asis.push(p.n); else asa.asis.splice(q, 1); return ok({ asis: asa.asis }); }
  if (acc === 'cierra') { if (!asa || asa.estado === 'cerrada') return mqErr('Esa asamblea ya se cerró.'); if (asa.asis.length < Math.ceil(D.afi.length * .2)) return mqErr('Con ' + asa.asis.length + ' asistentes no se puede sesionar. Se necesitan por lo menos ' + Math.ceil(D.afi.length * .2) + '.'); var ac = txt617(p.acu, 1200); if (!ac) return mqErr('Escribe lo que se decidió.'); asa.estado = 'cerrada'; asa.acta = { acu: ac, por: user.nombre }; return ok(asa); }
  if (acc === 'sol') { var so = D.sol.filter(function (y) { return y.id === p.s; })[0]; if (!so) return mqErr('No existe.'); if (['recibida', 'gestion', 'resuelta'].indexOf(p.estado) < 0) return mqErr('Escoge el estado.'); so.estado = p.estado; so.resp = txt617(p.resp, 400) || so.resp; if (so.uid) avisa612([so.uid], p.estado === 'resuelta' ? 'La junta resolvió tu solicitud' : 'La junta respondió tu solicitud', so.tit, 'JUNTA', 'agenda'); return ok({}); }
  if (acc === 'noti') { var nt = txt617(p.tit, 70), nx = txt617(p.txt, 400); if (!nt || !nx) return mqErr('Escribe el título y el aviso.'); D.not.unshift({ f: dia619(0), tit: nt, txt: nx }); avisa612(ids, nt, 'Aviso de la junta de ' + D.lugar, 'JUNTA', 'agenda'); return ok({}); }
  if (acc === 'afi') { var pe = D.pend.filter(function (y) { return y.id === p.p; })[0]; if (!pe) return mqErr('No existe.'); D.pend.splice(D.pend.indexOf(pe), 1); if (p.si) D.afi.push({ n: String(D.afi.length + 1).padStart(3, '0'), nombre: pe.nombre, uid: pe.uid, sector: pe.sector, comite: 'Por escoger', desde: Number(dia619(0).slice(0, 4)), dia: true }); avisa612([pe.uid], p.si ? 'Ya eres parte de la junta de ' + D.lugar : 'La junta revisó tu afiliación', p.si ? 'Quedaste en el libro de afiliados.' : 'Acércate a Secretaría para completar los datos.', 'JUNTA', 'agenda'); return ok({}); }
  var v = Math.round(Number(String(p.v || '').replace(/\D/g, '')) || 0), qu = txt617(p.que, 80); if (!qu) return mqErr('Escribe de qué es.'); if (v < 100) return mqErr('Escribe el valor.'); if (p.t === 'out' && v > sum(D, 'in') - sum(D, 'out')) return mqErr('El gasto supera lo que hay en tesorería.'); D.cta.push({ id: 'M-' + (++D.seq), t: p.t === 'out' ? 'out' : 'in', que: qu, v: v, f: dia619(0), por: user.nombre, sop: txt617(p.sop, 40) }); return ok({});
}
function mqSnap() { return JSON.stringify({ P: PEDIDOS, MQ: MQ }); }
function mqRest(t) { try { var o = JSON.parse(t); PEDIDOS.length = 0; o.P.forEach(function (x) { PEDIDOS.push(x); }); MQ.partidas = o.MQ.partidas; MQ.solis = o.MQ.solis; MQ.seq = o.MQ.seq; MQ.notifs = o.MQ.notifs || []; MQ.nseq = o.MQ.nseq || 0; MQ.prep = o.MQ.prep || {}; MQ.prepT = o.MQ.prepT || {}; MQ.sem612 = o.MQ.sem612 || {}; MQ.inv = o.MQ.inv || {}; MQ.qrsol = o.MQ.qrsol || []; MQ.pol = o.MQ.pol || null; MQ.prio = o.MQ.prio || null; MQ.ag = o.MQ.ag || null; MQ.seg = o.MQ.seg || {}; MQ.rv = o.MQ.rv || null; MQ.cr = o.MQ.cr || null; MQ.oe = o.MQ.oe || 0; MQ.jac = o.MQ.jac || null; MQ.pl = o.MQ.pl || null; MQ.plst = o.MQ.plst || {}; Object.keys(MQ.plst).forEach(function (k) { var x = PRODUCTOS.filter(function (y) { return y.id === k; })[0]; if (x) x.stock = MQ.plst[k]; }); Object.keys(MQ.inv).forEach(function (k) { USUARIOS[k] = MQ.inv[k]; }); } catch (e) { } }

function datosApp(action, p, user) {
  if (/^prio\./.test(action)) return prio616(action, p, user);
  if (/^(ag|pl)\./.test(action)) return ag617(action, p, user);
  if (/^seg\./.test(action)) return seg618(action, p, user);
  if (/^rv\./.test(action)) return rv619(action, p, user);
  if (/^cr\./.test(action)) return cr619(action, p, user);
  if (/^sop\./.test(action)) return sop619(action, p, user);
  if (/^jac\./.test(action)) return jac620(action, p, user);
  if (action === 'msj.enviar') { if (!user) return mqErr('Entra con tu cuenta.'); const tx = txt617(p.texto, 300); if (!tx) return mqErr('Escribe el mensaje.'); avisa612(staff612(p.tienda_id, 'dueno').concat(staff612(p.tienda_id, 'vendedor')).filter((v, i, l) => v && l.indexOf(v) === i), user.nombre + ' te escribió' + (p.de ? ' por ' + txt617(p.de, 60) : ''), tx, 'MSJ', 'agenda'); return { ok: true, data: {} }; }
  if (/^(mq|pol)\./.test(action)) return mqApi(action, p, user);
  const ok = data => ({ ok: true, data });
  switch (action) {
    case 'boot': return ok({ cfg: CFG, meta: META, cats: tabla(['id', 'nombre', 'icono', 'imagen'], CATS), zonas: tabla(['id', 'nombre', 'tarifa'], [{ id: 'z1', nombre: 'Centro', tarifa: 3000 }]), muns: tabla(['id', 'nombre'], MUNS), locs: tabla(['id', 'nombre', 'municipio_id', 'centro', 'radio_km', 'activo'], LOCS), sop: [], user: user ? Object.assign({ municipio_id: (user.tienda_id ? munDeTienda(user.tienda_id) : '') || 'm1' }, user) : null, tienda: user && user.tienda_id ? TIENDAS.find(t => t.id === user.tienda_id) : null, v: {} });
    case 'list': {
      const f = p.f || {};
      if (p.e === 'Tiendas') { const gq = p.q ? gruposQ(p.q) : null; return ok(tabla(['id', 'nombre', 'rubro', 'abierta', 'logo', 'portada', 'municipio_id', 'rating', 'rating_n', 'descripcion', 'direccion', 'horario'], TIENDAS.filter(t => (!f.rubro || t.rubro === f.rubro) && (!f._mun || t.municipio_id === f._mun) && (!gq || !gq.length || coincide(t.nombre + ' ' + t.rubro + ' ' + (t.descripcion || ''), gq))))); }
      if (p.e === 'Productos') {
        const propio = user && user.rol === 'vendedor' && (p.g || (Number(p.n) === 1 && !Object.keys(f).filter(k => k !== '_mun').length)) && user.tienda_id ? user.tienda_id : '';
        const gq = p.q ? gruposQ(p.q) : null;
        let l = PRODUCTOS.filter(x => (!propio || x.tienda_id === propio) && (!f.tienda_id || x.tienda_id === f.tienda_id) && (!f.categoria_id || x.categoria_id === f.categoria_id) && (!f.precio_antes__gte || Number(x.precio_antes) >= f.precio_antes__gte) && (propio || f.tienda_id || !f._mun || munDeTienda(x.tienda_id) === f._mun) && (!gq || !gq.length || coincide(x.nombre + ' ' + (x.descripcion || '') + ' ' + ((CATS.find(c => c.id === x.categoria_id) || {}).nombre || '') + ' ' + x.tienda_id__n, gq)));
        if (p.s === 'vendidos') l = l.slice().sort((a, b) => b.vendidos - a.vendidos);
        const tot = l.length; if (p.n) l = l.slice(0, p.n);
        const t = tabla(['id', 'nombre', 'precio', 'precio_antes', 'imagen', 'tienda_id', 'tienda_id__n', 'tienda_logo', 'categoria_id', 'stock', 'controla_stock', 'vendidos', 'tienda_abierta', 'por', 'tallas', 'grupo'], l); t.t = tot; return ok(t);
      }
      if (p.e === 'Estados') return ok(tabla(['id', 'tienda_id', 'tienda_id__n', 'tipo', 'media', 'portada', 'descripcion', 'cta', 'producto_id', 'creado', 'aprobado'], ESTADOS));
      if (p.e === 'Pedidos') return ok(tabla(['id', 'codigo', 'tienda_id', 'tienda_nombre', 'estado', 'total', 'subtotal', 'descuento', 'envio', 'metodo_pago', 'creado', 'cliente_nombre', 'cliente_id', 'items', 'tipo_entrega', 'repartidor_id', 'repartidor_nombre', 'historial', 'upd'], PEDIDOS.filter(x => verPedido(x, user) && (!f.estado__in || f.estado__in.split(',').includes(x.estado)))));
      return ok(tabla(['id', 'nombre'], []));
    }
    case 'get': {
      if (p.e === 'Tiendas') { const t = TIENDAS.find(x => x.id === p.id); return t ? ok(Object.assign({ whatsapp: '3001112233', metodos_pago: 'Efectivo,Nequi,Daviplata' }, t)) : { ok: false, error: 'No existe' }; }
      if (p.e === 'Productos') { const x = PRODUCTOS.find(y => y.id === p.id); return x ? ok(x) : { ok: false, error: 'No existe' }; }
      if (p.e === 'Pedidos') { const x = PEDIDOS.find(y => y.id === p.id); return x && verPedido(x, user) ? ok(Object.assign({}, x)) : { ok: false, error: 'No tienes acceso a este pedido.' }; }
      return { ok: false, error: 'No existe' };
    }
    case 'save': {
      if (p.e !== 'Productos' || !p.rec || !p.rec.id) return { ok: false, error: 'No soportado en la prueba' };
      const x = PRODUCTOS.find(y => y.id === p.rec.id); if (!x) return { ok: false, error: 'No existe' };
      if (!user || !(user.rol === 'admin' || (user.rol === 'vendedor' && user.tienda_id === x.tienda_id))) return { ok: false, error: 'Sin permiso' };
      Object.assign(x, p.rec); ULTIMO.save = p.rec; return ok(Object.assign({}, x));
    }
    case 'registro': { const tok = 'tok-nuevo-' + Date.now(); const u = { id: 'u9', rol: 'cliente', nombre: p.nombre, email: p.email, telefono: p.telefono }; USUARIOS[tok] = u; ULTIMO.registro = p; return ok({ tok, user: u }); }
    case 'login': return ok({ tok: 'tok-cli', user: USUARIOS['tok-cli'] });
    case 'checkout': { ULTIMO.checkout = p;
      if (p.tipo_entrega === 'domicilio') { const vit = [...new Set((p.items || []).map(i => (PRODUCTOS.find(x => x.id === String(i.id).split('~')[0]) || {}).tienda_id).filter(Boolean))].filter(tid => wk610EsVitrina_(tid)); if (vit.length) return mqErr(vit.map(tid => (TIENDAS.find(x => x.id === tid) || {}).nombre || 'Un negocio').join(', ') + ' recibe pedidos para recoger en la tienda. Elige "Recoger en tienda" o haz su pedido aparte.'); }
      const out = crearPedidos(p, user); return ok({ pedidos: out }); }
    case 'estado': {
      const x = PEDIDOS.find(y => y.id === p.id); if (!x || !verPedido(x, user)) return { ok: false, error: 'No tienes acceso a este pedido.' };
      const h = JSON.parse(x.historial || '[]'); h.push([p.estado, ahora(), user ? user.nombre : '']); x.historial = JSON.stringify(h); x.estado = p.estado; x.upd = Date.now();
      if (p.motivo) x.motivo = p.motivo; return ok(Object.assign({}, x));
    }
    case 'tomar': { const x = PEDIDOS.find(y => y.id === p.id); if (!x || !user || user.rol !== 'repartidor') return { ok: false, error: 'No se pudo tomar' }; x.repartidor_id = user.id; x.repartidor_nombre = user.nombre; ULTIMO.tomar = p; return ok(Object.assign({}, x)); }
    case 'viajeros': return ok({ local: true, list: [] });
    case 'equipo': {   // personas que trabajan en el negocio (o administradores de la plataforma)
      if (!user) return { ok: false, error: 'Inicia sesión.' };
      const tid = user.rol === 'vendedor' ? user.tienda_id : String(p.tienda_id || ''); const vistos = {};
      const gente = Object.keys(USUARIOS).map(k => USUARIOS[k]).filter(u => (p.sop ? u.rol === 'gestor' && p.sop === 'gestor' : tid && u.tienda_id === tid) && !vistos[u.id] && (vistos[u.id] = 1));
      return ok({ tienda: p.sop ? null : TIENDAS.find(t => t.id === tid) || null, soportes: 0, list: gente.map(u => ({ id: u.id, nombre: u.nombre, email: u.email, telefono: u.telefono, rol: u.rol, cargo: u.cargo || '', puesto: u.puesto || '', dueno: u.cargo === 'dueno', estado: 'activo', horario: u.cargo === 'dueno' ? '' : '07:00-17:00', tiendas_sop: [], ultimo_acceso: '' })) });
    }
    case 'registroDomi': return ok({ id: 'r1' });
    case 'upload': return ok({ url: 'https://img.wuaka.test/r-efrain.jpg' });
    case 'pautaSave': CFG[p.k] = [p.titulo, p.sub, p.cta, p.href, p.img, p.color, p.video, p.audio ? 'audio' : ''].join(' | '); return ok({});
    case 'cfgList': return ok(Object.keys(CFG).map(k => ({ k, v: CFG[k] })));
    case 'dash': {
      const dias = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.UTC(2026, 10, 20 + i)); return [d.toISOString().slice(0, 10), String(d.getUTCDate()), [0, 35000, 82000, 41000, 0, 120000, 96000, 54000, 30000, 0, 77000, 140000, 65000, 88000][i]]; });
      const negocio = user && user.rol === 'vendedor'; const mios = negocio ? PRODUCTOS.filter(x => x.tienda_id === user.tienda_id) : [];
      // los conteos salen de los pedidos que de verdad puede ver quien pregunta
      const st = {}; PEDIDOS.filter(x => verPedido(x, user)).forEach(x => { st[x.estado] = (st[x.estado] || 0) + 1; });
      return ok({ st: st, k: negocio ? [['pend', 'Pedidos nuevos', st.nuevo || 0, 'n', 'package'], ['vHoy', 'Ventas de hoy', 88000, 'm', 'cash'], ['prod', 'Productos publicados', mios.length, 'n', 'bag'], ['cli', 'Clientes del mes', 37, 'n', 'users']] : [['pend', 'Pedidos nuevos', st.nuevo || 0, 'n', 'package'], ['vHoy', 'Ventas de hoy', 88000, 'm', 'cash'], ['tPend', 'Tiendas por revisar', 3, 'n', 'store'], ['usr', 'Usuarios', 14, 'n', 'users']], s: dias, tienda: user && user.tienda_id ? TIENDAS.find(t => t.id === user.tienda_id) : null, v14: [], top: { tiendas: negocio ? [] : [['Comidas Rápidas La Esquina del Sabor', 420000, 't25'], ['Tienda Donde Chepe', 310000, 't23']], productos: (negocio ? mios : PRODUCTOS).slice().sort((a, b) => b.vendidos - a.vendidos).slice(0, 3).map(x => [x.nombre, x.vendidos, x.id]) }, bajo: (negocio ? mios : PRODUCTOS).filter(x => x.controla_stock && x.stock < 10).slice(0, 3).map(x => [x.id, x.nombre, x.stock]), roles: negocio ? undefined : { cliente: 9, vendedor: 4, repartidor: 1 } });
    }
    default: return ok({});
  }
}
/* ===================== Wuaki 6.22 · billar: solo consumo o consumo y tiempo; la cantinera lleva la cuenta ===================== */
function esBillar622(tid) { var t = TIENDAS.filter(function (x) { return x.id === tid; })[0]; return !!t && t.rubro === 'Billares'; }
function cobro622(tid) { return (MQ.cobro || {})[tid] === 'tiempo' ? 'tiempo' : 'consumo'; }
function aplicaCobro622(tid) {
  if (!esBillar622(tid)) return; MQ.tar = MQ.tar || {}; var modo = cobro622(tid);
  wkFilas_('WK_Recursos').filter(function (r) { return String(r.tienda_id) === tid && r.tipo === 'billar'; }).forEach(function (r) {
    var t = Number(r.tarifa) || 0; if (t) MQ.tar[r.id] = t; var q = modo === 'consumo' ? 0 : (MQ.tar[r.id] || 8000);
    if (t !== q) { r.tarifa = q; wkActualizar_('WK_Recursos', r._fila, r); }
  });
}
function anota622(pa, u, txt) { pa.bit = pa.bit || []; pa.bit.push({ t: Date.now(), q: (u && u.nombre || 'Cliente').split(' ')[0], m: !!(u && u.rol === 'vendedor'), x: txt }); if (pa.bit.length > 60) pa.bit.shift(); }
var _mqOut622 = mqPartidaOut;
mqPartidaOut = function (pa) { var o = _mqOut622(pa); o.cobra_tiempo = cobro622(pa.tienda_id) === 'tiempo' || !esBillar622(pa.tienda_id); return o; };
var QUIEN622 = ''; // a quien anota desde la barra no se le avisa lo que acaba de anotar
avisaBarra614 = function (pa, txt) { var ids = staff612(pa.tienda_id).filter(function (i) { return i !== QUIEN622; }); if (ids.length) avisa612(ids, pa.mesa + ': llevar a la mesa', txt, '', 'mesa'); };
var _mq622 = mqApi;
mqApi = function (action, p, user) {
  p = p || {}; var ok = function (d) { return { ok: true, data: d }; }; var staff = user && (user.rol === 'vendedor' || user.rol === 'admin');
  if (action === 'mq.cobro.get') { var tg = p.tienda_id || (user && user.tienda_id) || ''; return ok({ modo: cobro622(tg), billar: esBillar622(tg) }); }
  if (action === 'mq.cobro.set') {
    if (!user || user.rol !== 'vendedor' || (user.cargo !== 'dueno' && user.cargo !== 'administrador')) return mqErr('Solo el dueño cambia cómo se cobra.');
    MQ.cobro = MQ.cobro || {}; MQ.cobro[user.tienda_id] = p.modo === 'tiempo' ? 'tiempo' : 'consumo'; aplicaCobro622(user.tienda_id); return ok({ modo: cobro622(user.tienda_id) });
  }
  if (action === 'mq.partida.iniciar' && p.tienda_id) aplicaCobro622(p.tienda_id);
  if (action === 'mq.partida.mia' && staff) return ok(null);
  if (action === 'mq.partida.formato') {
    var a = pa614(p.id); if (!a) return mqErr('No existe.'); norm614(a); if (a.cuenta_enviada) return mqErr('Ya se pidió la cuenta.');
    var f = ['1v1', '2v2', 'rueda', 'todos'].indexOf(p.formato) >= 0 ? p.formato : '1v1'; var ids = (p.juegan || []).filter(function (x, i, l) { return ids614(a).indexOf(x) >= 0 && l.indexOf(x) === i; });
    if (f === '1v1' && ids.length !== 2) return mqErr('Escoge a los 2 que juegan.'); if (f === '2v2' && ids.length !== 4) return mqErr('Escoge a los 4 que juegan, en orden: 1 y 2 contra 3 y 4.');
    if ((f === 'rueda' || f === 'todos') && (ids.length < 3 || ids.length > 6)) return mqErr('En este formato juegan de 3 a 6 personas.');
    // la cuenta no se toca: cada consumo ya tiene dueño. Solo cambia quién juega y empieza un marcador nuevo.
    var orden = ids.map(function (i) { return a.personas.filter(function (x) { return x.id === i; })[0]; }); a.personas.forEach(function (x) { x.juega = ids.indexOf(x.id) >= 0; });
    a.personas = orden.concat(a.personas.filter(function (x) { return !x.juega; })); a.formato = f; a.modo = f; a.serie++;
    if (f === 'rueda') { a.enmesa = ids.slice(0, 2); a.fila = ids.slice(2); } if (p.cant) a.ap.cant = Math.max(1, Math.min(12, Number(p.cant) || 1));
    anota622(a, user, 'Cambió el juego a ' + ({ '1v1': '1 contra 1', '2v2': 'parejas', rueda: 'el que pierde sale', todos: 'todos contra todos' })[f]); return ok(mqPartidaOut(a));
  }
  QUIEN622 = staff ? user.id : ''; var r; try { r = _mq622(action, p, user); } finally { QUIEN622 = ''; }
  if (r && r.ok && /^mq\.partida\.(iniciar|punto|resultado|consumo|deshacer|personas|formato|enviar|cobrar)$/.test(action)) {
    var b = pa614(p.id || (r.data && r.data.id)) || MQ.partidas.filter(function (x) { return x.id === p.id; })[0];
    if (b) {
      var u = b.hist && b.hist[b.hist.length - 1], nom = function (l) { return nom614(b, l || []).join(' y '); };
      var tx = { 'mq.partida.iniciar': 'Abrió la mesa', 'mq.partida.punto': p.d > 0 ? (u ? 'Perdió ' + nom(u.pierde) : '') : 'Quitó una partida', 'mq.partida.resultado': u ? 'Perdió ' + nom(u.pierde) : '', 'mq.partida.consumo': (p.quitar ? 'Quitó 1 ' : 'Anotó 1 ') + ((p.item || {}).n || '') + (p.de && p.de.length ? ' a ' + nom(p.de) : ' para todos'), 'mq.partida.deshacer': 'Deshizo la última partida', 'mq.partida.personas': p.nueva ? 'Llegó ' + p.nueva.n : '', 'mq.partida.enviar': 'Mostró la cuenta', 'mq.partida.cobrar': 'Cobró y cerró la mesa' }[action];
      if (tx) anota622(b, user, tx); if (r.data && r.data.id) r.data.bit = (b.bit || []).slice();
    }
  }
  return r;
};
/* ===== Wuaki 7.3 en la maqueta: domicilios, planes, papeles y juntas con las mismas reglas de la versión real ===== */
MQ.d73 = { cfg: { t28: { transf: true, recoge: true, despues: true, cupo: 60000, confianza: ['u7'], quien: 'desde', desde: 50000, texto: 'gratis' } }, per: {}, fallas: [], pagos: [], fin: {}, refs: { j1: { persona: 23, negocio: 4, domiciliario: 2 }, j2: { persona: 9, negocio: 1, domiciliario: 0 } }, of: {} };
var PAP73 = { licencia: { t: 'si', v: '2031-04-18' }, soat: { t: 'si', v: '2027-08-02' }, tecno: { t: 'na', v: '' }, tarjeta: { t: 'si', v: '' } }, NPAP73 = { licencia: 'Licencia de conducción', soat: 'SOAT', tecno: 'Revisión técnico-mecánica', tarjeta: 'Tarjeta de propiedad' };
MQ.d73.per = { u6: { base: 80000, papeles: PAP73, visto: true }, u7: { base: 120000, papeles: PAP73, visto: true }, u8: { base: 0, papeles: { licencia: { t: 'si', v: '2029-02-10' }, soat: { t: 'no', v: '' }, tecno: { t: 'no', v: '' }, tarjeta: { t: 'si', v: '' } }, visto: false } };
var C73 = ['envio_rep', 'paga_envio', 'km', 'pago_dom', 'plata', 'pide_pago', 't_pedido', 't_llegue', 'culpa', 'devuelto', 'cod_entrega', 'cod_retiro', 'cliente_tel', 'motivo', 'tipo_rep', 'demo_cod', 'calificacion', 'nota', 'mesa', 'direccion'];
var VIV73 = ['aceptado', 'preparando', 'listo'];
function cfg73(t) { return MQ.d73.cfg[t] || { transf: true, recoge: true, despues: false, cupo: 50000, confianza: [], quien: 'cliente', desde: 0, texto: 'gratis' }; }
function per73(u) { return MQ.d73.per[u] || (MQ.d73.per[u] = { base: 0, papeles: {}, visto: false }); }
function r73(o) { return o.envio_rep == null || o.envio_rep === '' ? Number(o.envio) || 0 : Number(o.envio_rep); }
function n73(o) { return Math.max(0, Number(o.total) - r73(o)); }
function ef73(o) { return /efectivo/i.test(o.metodo_pago || ''); }
function cuatro73(no) { var c; do { c = String(1000 + Math.floor(Math.random() * 9000)); } while (c === no); return c; }
function domis73() { var v = {}; return Object.keys(USUARIOS).map(function (k) { return USUARIOS[k]; }).filter(function (u) { return u.rol === 'repartidor' && !v[u.id] && (v[u.id] = 1); }); }
function pide73(id, user, roles) { var o = PEDIDOS.filter(function (x) { return x.id === id; })[0]; if (!o || !user) throw 'No tienes acceso a este pedido.'; var a = user.rol === 'admin' || user.rol === 'gestor' ? 'admin' : user.rol === 'vendedor' && user.tienda_id === o.tienda_id ? 'vendedor' : user.rol === 'repartidor' && o.repartidor_id === user.id ? 'repartidor' : o.cliente_id === user.id ? 'cliente' : ''; if (roles.indexOf(a) < 0) throw 'No tienes permiso para esta acción.'; return o; }
function deuda73(rid, tid) { return PEDIDOS.filter(function (o) { return o.pago_dom === 'despues' && o.plata === 'pendiente' && ['en_camino', 'entregado'].indexOf(o.estado) >= 0 && (!rid || o.repartidor_id === rid) && (!tid || o.tienda_id === tid); }); }
function base73(u) { var p = per73(u); if (!p.base) return null; return p.base - PEDIDOS.filter(function (o) { return o.repartidor_id === u && o.pago_dom === 'recoge' && VIV73.concat('en_camino').indexOf(o.estado) >= 0; }).reduce(function (a, o) { return a + n73(o); }, 0); }
function forma73(o, u) { if (!ef73(o)) return 'transferencia'; var c = cfg73(o.tienda_id); if (u.tienda_id) return 'despues'; if (c.despues && c.confianza.indexOf(u.id) >= 0 && deuda73(u.id, o.tienda_id).reduce(function (a, x) { return a + n73(x); }, 0) + n73(o) <= c.cupo) return 'despues'; if (c.recoge) return 'recoge'; throw 'Este negocio solo entrega pedidos en efectivo a sus domiciliarios de confianza.'; }
function falta73(p) { var h = dia619(0); return Object.keys(NPAP73).filter(function (k) { var y = (p || {})[k]; if (!y || y.t === 'no') return true; if (y.t === 'na') return false; return k !== 'tarjeta' && (!y.v || y.v < h); }).map(function (k) { return { k: k, n: NPAP73[k] }; }); }
function ve73(o, u) { var x = Object.assign({}, o); delete x.mq_cod; delete x.mq_ret; x.prep = undefined; if (!(u && o.cliente_id === u.id)) x.cod_entrega = o.cod_entrega ? '••••' : ''; if (!(u && o.repartidor_id === u.id)) x.cod_retiro = o.cod_retiro ? '••••' : ''; if (!(u && u.rol === 'vendedor')) x.demo_cod = ''; return x; }
function toma73(o, u) {
  o.pago_dom = forma73(o, u); o.plata = o.plata === 'recibida' ? 'recibida' : 'pendiente'; o.cod_retiro = cuatro73(o.cod_entrega); o.repartidor_id = u.id; o.repartidor_nombre = u.nombre; o.tipo_rep = u.tienda_id ? 'propio' : 'zona'; if (!o.t_pedido) o.t_pedido = Date.now(); hist612(o, 'asignado', u.nombre);
  avisa612(staff612(o.tienda_id), u.nombre + ' lleva ' + o.codigo, 'Al llegar te dice su código de retiro. Escríbelo y el pedido sale.', o.id, 'pedido'); avisa612(o.cliente_id, u.nombre + ' lleva tu pedido', o.codigo + ' · te lo entrega cuando le des tu código.', o.id, 'pedido');
}
/** Si nadie entra como domiciliario, Luis acepta solo para poder seguir la prueba. */
function solo73() { PEDIDOS.forEach(function (o) { if (o.tipo_entrega !== 'domicilio' || o.repartidor_id || !o.t_pedido || VIV73.indexOf(o.estado) < 0 || Date.now() - o.t_pedido < 25000) return; var u = domis73().filter(function (x) { return x.id === 'u7'; })[0]; try { toma73(o, u); o.demo_cod = o.cod_retiro; } catch (e) { } }); }
var _crear73 = crearPedidos; crearPedidos = function (p, user) {
  var dom = p.tipo_entrega === 'domicilio'; if (dom && ef73({ metodo_pago: p.metodo_pago || 'efectivo' }) && user && MQ.d73.fallas.some(function (f) { return f.cid === user.id; })) throw 'Un domicilio anterior no se pudo entregar. Por ahora paga por transferencia o recoge tu pedido.';
  var out = _crear73(p, user); out.forEach(function (x) { var o = PEDIDOS.filter(function (y) { return y.id === x.id; })[0]; if (!o || o.tipo_entrega !== 'domicilio') return; var c = cob73(o.tienda_id, o.subtotal, p.ubicacion); o.envio = c.envio; o.envio_rep = c.rep; o.paga_envio = c.envio ? 'cliente' : 'negocio'; o.km = c.km; o.total = o.subtotal + c.envio; o.cod_entrega = o.mq_cod || cuatro73(); o.cliente_tel = (user && user.telefono) || ''; x.total = o.total; x.cod_entrega = o.cod_entrega; x.tipo_entrega = 'domicilio'; }); return out;
};
function cob73(tid, sub) { var km = [1.2, 1.8, 2.4, 0.9, 3.1][Number(String(tid).replace(/\D/g, '')) % 5], v = Math.max(3000, Math.ceil((2000 + km * 1000) / 500) * 500), c = cfg73(tid), l = c.quien === 'gratis' || (c.quien === 'desde' && c.desde && sub >= c.desde); return { envio: l ? 0 : v, rep: v, km: km, texto: c.texto, falta: c.quien === 'desde' && !l ? c.desde - sub : 0 }; }
function plan73(tid, user) {
  var t = TIENDAS.filter(function (x) { return x.id === tid; })[0] || {}, f = MQ.d73.fin[tid] || {}, L = MQ.d73.pagos.filter(function (p) { return p.tienda_id === tid; }), pg = L.filter(function (p) { return p.estado === 'pagado'; })[0], dias = f.dias !== undefined ? f.dias : tid === 't28' ? 3 : 12, v = pg ? pg.vence : dia619(dias), num = function (k) { return Number(String(wkCfg_()[k] || '').replace(/\D/g, '')) || 0; }, pr = {};
  ['vitrina', 'negocio'].forEach(function (k) { pr[k] = { mes: num('PLAN_' + k.toUpperCase() + '_PRECIO'), trimestre: num('PLAN_' + k.toUpperCase() + '_TRIMESTRE'), semestre: num('PLAN_' + k.toUpperCase() + '_SEMESTRE'), anual: num('PLAN_' + k.toUpperCase() + '_ANUAL') }; });
  return { fase: pg ? 'al_dia' : dias > 3 ? 'prueba' : dias > 0 ? 'aviso' : dias === 0 ? 'ultimo' : 'gracia', pagado: !!pg, dias: dias, vence: v, decision: f.decision || '', plan: wk610Plan_(tid), precios: pr, pago: { nequi: '', breb: '', banco: 'Cuenta de ejemplo 000-000000-00', titular: 'Titular de ejemplo', wa: '573336017008' }, revision: L.filter(function (p) { return p.estado === 'revision'; })[0] || null, pagos: L.slice().reverse(), jefe: ['dueno', 'administrador'].indexOf(user.cargo || 'dueno') >= 0 };
}
var PER73 = { mes: ['Un mes', 30], trimestre: ['Tres meses', 91], semestre: ['Seis meses', 182], anual: ['Un año', 365] };
function dm73(a, p, user) {
  var o, D = MQ.d73, R = function (x, q) { x.upd = Date.now(); return ve73(x, user); }, veh = function (u) { return u.id === 'u8' ? 'bici' : 'moto'; };
  if (a === 'dm.cotiza') { var q = {}; (p.tiendas || []).forEach(function (t) { q[t.id] = cob73(t.id, Number(t.sub) || 0); }); return q; }
  if (a === 'dm.ficha') return D.ficha && D.ficha[p.producto_id] ? D.ficha[p.producto_id] : {};
  if (!user) throw 'Entra con tu cuenta para continuar.';
  if (a === 'dm.sigue') return { on: p.on !== false };
  if (a === 'dm.retiro') {
    o = pide73(p.id, user, ['vendedor', 'admin']); if (!o.repartidor_id) throw 'Este pedido todavía no tiene domiciliario.'; if (VIV73.indexOf(o.estado) < 0) throw 'Este pedido ya salió.'; if (String(p.codigo) !== String(o.cod_retiro)) throw 'El código no coincide. No entregues el paquete y pídeselo otra vez.';
    if (o.plata !== 'recibida' && o.pago_dom !== 'despues') { if (!p.plata) { var e = new Error(o.pago_dom === 'recoge' ? String(o.repartidor_nombre).split(' ')[0] + ' debe pagarte ' + m612(n73(o)) + '. Confírmalo antes de entregar.' : 'Revisa que la transferencia de ' + m612(o.total) + ' haya entrado a tu cuenta.'); throw e.message; } o.plata = 'recibida'; hist612(o, 'plata', user.nombre); }
    var an = o.estado; if (o.estado !== 'listo') hist612(o, 'listo', user.nombre); o.estado = 'en_camino'; o.demo_cod = ''; hist612(o, 'en_camino', user.nombre); estado612(o, an, user); avisa612(o.repartidor_id, 'Sales con ' + o.codigo, 'Al llegar, pídele al cliente su código de entrega.', o.id, 'domiciliario'); return R(o);
  }
  if (a === 'dm.plata') { o = pide73(p.id, user, ['vendedor', 'admin']); o.plata = 'recibida'; if (!o.pago_dom && !ef73(o)) o.pago_dom = 'transferencia'; hist612(o, 'plata', user.nombre); if (o.repartidor_id && o.pago_dom === 'despues') avisa612(o.repartidor_id, o.tienda_nombre + ' recibió la plata', o.codigo + ' · ya no la debes.', o.id, 'domiciliario'); return R(o); }
  if (a === 'dm.llegue') { o = pide73(p.id, user, ['repartidor', 'vendedor', 'admin']); o.t_llegue = Date.now() - 8 * 6e4; hist612(o, 'llego', user.nombre); avisa612(o.cliente_id, String(o.repartidor_nombre).split(' ')[0] + ' llegó con tu pedido', 'Sal a recibirlo y ten tu código a la mano.', o.id, 'pedido'); return R(o); }
  if (a === 'dm.noentregado') {
    o = pide73(p.id, user, ['repartidor', 'vendedor', 'admin']); if (p.causa === 'cliente') { if (!o.t_llegue) throw 'Primero toca «Ya llegué» para avisarle al cliente.'; var f = Math.ceil((o.t_llegue + 6e5 - Date.now()) / 6e4); if (f > 0) throw 'Espera ' + f + (f === 1 ? ' minuto' : ' minutos') + ' más y llámalo antes de devolverte.'; D.fallas.push({ id: 'fa' + o.id, cid: o.cliente_id, tid: o.tienda_id, nombre: o.cliente_nombre, codigo: o.codigo, fecha: ahora() }); }
    o.culpa = p.causa; o.estado = 'no_entregado'; o.motivo = ({ cliente: 'El cliente no apareció o no recibió', direccion: 'La dirección estaba mal', producto: 'El producto no era el pedido o llegó dañado', domiciliario: 'Problema del domiciliario' })[p.causa] + (p.nota ? '. ' + p.nota : ''); hist612(o, 'no_entregado', user.nombre); avisa612(staff612(o.tienda_id), 'No se pudo entregar ' + o.codigo, o.motivo + '. Te devuelven el producto.', o.id, 'pedido'); avisa612(o.cliente_id, 'No se pudo entregar tu pedido', o.motivo + '. Escríbele a ' + o.tienda_nombre + '.', o.id, 'pedido'); return R(o);
  }
  if (a === 'dm.devuelto') { o = pide73(p.id, user, ['vendedor', 'admin']); o.devuelto = p.vuelve ? 'inventario' : 'perdido'; if (o.pago_dom === 'recoge' && o.plata === 'recibida' && o.culpa !== 'domiciliario') o.plata = 'devuelta'; else if (o.plata === 'pendiente') o.plata = ''; hist612(o, 'devuelto', user.nombre); return R(o); }
  if (a === 'dm.otropago') { o = pide73(p.id, user, ['vendedor', 'admin']); o.pide_pago = true; hist612(o, 'pide_pago', user.nombre); avisa612(o.cliente_id, 'Elige otra forma de pago', 'No hay un domiciliario que pueda llevar ' + o.codigo + ' en efectivo.', o.id, 'pedido'); return R(o); }
  if (a === 'dm.cambiapago') { o = pide73(p.id, user, ['cliente', 'admin']); if (p.a === 'recoger') { o.total -= o.envio; o.envio = 0; o.envio_rep = 0; o.tipo_entrega = 'recoger'; } else o.metodo_pago = 'Transferencia (Nequi/Daviplata)'; o.pide_pago = false; hist612(o, p.a === 'recoger' ? 'pasa_recoger' : 'pasa_transferencia', user.nombre); avisa612(staff612(o.tienda_id), o.codigo + (p.a === 'recoger' ? ' · el cliente pasa a recoger' : ' · paga por transferencia'), 'Revisa el pedido.', o.id, 'pedido'); return R(o); }
  if (a === 'dm.negocio') { var tid = user.tienda_id, c = cfg73(tid), por = {}; deuda73('', tid).forEach(function (x) { var k = x.repartidor_id; (por[k] = por[k] || { id: k, nombre: x.repartidor_nombre, total: 0, pedidos: [] }).total += n73(x); por[k].pedidos.push({ id: x.id, codigo: x.codigo, valor: n73(x), estado: x.estado, fecha: x.creado }); }); return { cfg: c, reps: domis73().filter(function (u) { return u.id === 'u6' || u.id === 'u7' || u.tienda_id === tid; }).map(function (u) { return { id: u.id, nombre: u.nombre, propio: u.tienda_id === tid, entregas: u.id === 'u7' ? 14 : 6 }; }), deudas: Object.keys(por).map(function (k) { return por[k]; }), fallas: D.fallas.filter(function (f) { return f.tid === tid; }), precio: { base: 2000, km: 1000, minimo: 3000, activo: true } }; }
  if (a === 'dm.cfg.set') { var g = p.cfg; if (!g.transf && !g.recoge && !g.despues) throw 'Deja al menos una forma de pago para los domicilios.'; g.cupo = Number(g.cupo) || 50000; g.desde = Number(g.desde) || 0; if (g.quien === 'desde' && g.desde < 1000) throw 'Escribe desde qué valor es gratis el domicilio.'; D.cfg[user.tienda_id] = g; return { cfg: g }; }
  if (a === 'dm.perdona') { D.fallas = D.fallas.filter(function (f) { return f.id !== p.id; }); return { ok: true }; }
  if (a === 'dm.ofertas') { var b = base73(user.id), l = {}; (p.ids || []).forEach(function (id) { var x = PEDIDOS.filter(function (y) { return y.id === id; })[0]; if (!x || (x.repartidor_id && x.repartidor_id !== user.id)) return; var fo = x.pago_dom || '', mal = ''; if (!x.repartidor_id) { try { fo = forma73(x, user); } catch (z) { mal = z; } if (fo === 'recoge' && b !== null && b < n73(x)) mal = 'Tu base de hoy no alcanza para este pedido.'; } l[id] = { forma: fo, neto: n73(x), total: x.total, gana: r73(x), km: x.km || 0, mal: mal }; }); return { base: b, l: l }; }
  if (a === 'dm.yo') { var pe = per73(user.id), po = {}; deuda73(user.id).forEach(function (x) { (po[x.tienda_id] = po[x.tienda_id] || { tienda: x.tienda_nombre, total: 0, n: 0 }).total += n73(x); }); return { base: pe.base, queda: base73(user.id), papeles: pe.papeles, visto: pe.visto, falta: falta73(pe.papeles), motor: veh(user) !== 'bici' || user.id === 'u8', propio: !!user.tienda_id, exige: !user.tienda_id, deudas: Object.keys(po).map(function (k) { return po[k]; }) }; }
  if (a === 'dm.base') { per73(user.id).base = Number(p.valor) || 0; return { base: per73(user.id).base }; }
  if (a === 'dm.papeles.set') { var u1 = per73(user.id); u1.papeles = p.papeles; u1.visto = false; return { falta: falta73(p.papeles) }; }
  if (a === 'dm.papeles.lista') return domis73().filter(function (u) { return !u.tienda_id; }).map(function (u) { var q = per73(u.id); return { id: u.id, nombre: u.nombre, telefono: u.telefono, vehiculo: 'moto', placa: { u6: 'KDM21F', u7: 'RTL48G', u8: 'WQB90E' }[u.id] || '', estado: 'activo', papeles: q.papeles, falta: falta73(q.papeles), visto: q.visto, visto_por: 'Superadministrador', visto_fecha: dia619(-9), motor: true }; });
  if (a === 'dm.papeles.visto') { per73(p.id).visto = p.ok !== false; avisa612(p.id, p.ok !== false ? 'Tus papeles están al día' : 'Revisa tus papeles', '', 'ENT', 'domiciliario'); return { ok: true }; }
  if (a === 'dm.plan') return plan73(user.tienda_id, user);
  if (a === 'dm.plan.seguir') { var P = plan73(user.tienda_id, user), v = P.precios[p.plan][p.periodo]; if (!p.comprobante) throw 'Sube la foto del comprobante.'; if (P.revision) throw 'Ya tienes un pago en revisión.'; var t1 = TIENDAS.filter(function (x) { return x.id === user.tienda_id; })[0]; var r1 = { id: 'pp' + (D.pagos.length + 1), numero: '', tienda_id: user.tienda_id, tienda: t1.nombre, plan: p.plan, periodo: p.periodo, periodo_n: PER73[p.periodo][0], valor: v, archivo: true, img: String(p.comprobante).length < 9e5 ? p.comprobante : '', estado: 'revision', nota: '', creado: ahora(), vence: '' }; D.pagos.push(r1); avisa612(['u1', 'u3'], 'Pago por revisar', t1.nombre + ' · ' + m612(v), user.tienda_id, 'plan'); return r1; }
  if (a === 'dm.plan.no') { D.fin[user.tienda_id] = Object.assign(D.fin[user.tienda_id] || {}, { decision: 'no' }); return { ok: true }; }
  if (a === 'dm.plan.lista') return D.pagos.slice().reverse();
  if (a === 'dm.plan.ver') { var r2 = D.pagos.filter(function (x) { return x.id === p.id; })[0]; return { data: r2 && r2.img }; }
  if (a === 'dm.plan.decidir') { var r3 = D.pagos.filter(function (x) { return x.id === p.id; })[0]; if (p.ok) { r3.estado = 'pagado'; r3.numero = 'R-' + ('00000' + D.pagos.filter(function (x) { return x.estado === 'pagado'; }).length).slice(-5); r3.vence = dia619(PER73[r3.periodo][1]); } else { r3.estado = 'rechazado'; r3.nota = p.nota; } avisa612(staff612(r3.tienda_id, 'dueno'), p.ok ? 'Tu pago quedó confirmado' : 'Revisa tu pago', p.ok ? 'Recibo ' + r3.numero : p.nota, r3.tienda_id, 'plan'); return r3; }
  throw 'Acción no disponible en la maqueta: ' + a;
}
function jac73(a, p, user) {
  var A = jacIni620(), D = MQ.d73, cta = function (id) { return D.refs[id] || (D.refs[id] = { persona: 0, negocio: 0, domiciliario: 0 }); };
  if (a === 'jac.yo') return { junta: (user && user.junta) || '', cargo: (user && user.cargojac) || '' }; if (a === 'jac.llego') return { ok: true };
  if (a === 'jac.adm.lista') return A.l.map(function (j) { return { id: j.id, lugar: j.lugar, activa: j.oculta !== true, afi: j.afi.length, dir: Object.keys(USUARIOS).map(function (k) { return USUARIOS[k]; }).filter(function (u, i, l) { return u.junta === j.id && l.indexOf(u) === i; }).map(function (u) { return { nombre: u.nombre, correo: u.email || '', cargo: u.cargojac }; }), llego: cta(j.id) }; });
  if (a === 'jac.adm.set') { var j1 = A.l.filter(function (x) { return x.id === p.id; })[0]; if (j1 && p.activa !== undefined) j1.oculta = !p.activa; if (!j1) throw 'En la maqueta no se agregan corregimientos.'; return {}; }
  if (a === 'jac.adm.dir') throw 'En la maqueta los directivos ya están nombrados.';
  var J = A.l.filter(function (x) { return x.id === (user && user.junta); })[0]; if (!J) throw 'Esta pantalla es de los directivos de la junta.';
  if (a === 'jac.pagina') { J.lema = txt617(p.lema, 90); J.salon = txt617(p.salon, 60); if (Array.isArray(p.dig)) J.dig = p.dig; return {}; }
  if (a === 'jac.obra') { var ob = J.obr.filter(function (x) { return x.tit === (p.era || p.tit); })[0], nv = { tit: txt617(p.tit, 70), pct: Math.max(0, Math.min(100, Number(p.pct) || 0)), txt: txt617(p.txt, 160) }; if (!nv.tit) throw 'Escribe el nombre de la obra.'; if (ob) Object.assign(ob, nv); else J.obr.unshift(nv); return {}; }
}
JAC_PER.presidente.push('pagina', 'obra'); JAC_PER.secretaria.push('obra');
var _datos73 = datosApp; datosApp = function (action, p, user) {
  p = p || {}; try {
    if (/^dm\./.test(action)) return { ok: true, data: dm73(action, p, user) };
    if (/^jac\.(yo|llego|pagina|obra|adm\.\w+)$/.test(action)) return { ok: true, data: jac73(action, p, user) };
    if (action === 'jac.panel') { var r0 = _datos73(action, p, user); if (r0.ok) { var J0 = jacIni620().l.filter(function (x) { return x.id === user.junta; })[0]; r0.data = Object.assign({}, r0.data, { lema: J0.lema, salon: J0.salon, llego: MQ.d73.refs[user.junta] || { persona: 0, negocio: 0, domiciliario: 0 } }); } return r0; }
    if (user && action === 'repartidores') { var o1 = PEDIDOS.filter(function (x) { return x.id === p.id; })[0]; return { ok: true, data: domis73().filter(function (u) { return u.tienda_id ? o1 && u.tienda_id === o1.tienda_id : true; }).map(function (u) { var b = base73(u.id), pe = per73(u.id); return { id: u.id, nombre: u.nombre, foto: '', vehiculo: 'moto', placa: { u6: 'KDM21F', u7: 'RTL48G', u8: 'WQB90E' }[u.id] || '', tel: u.telefono, tipo: u.tienda_id ? 'propio' : 'zona', disponible: u.tienda_id ? true : pe.visto && u.disponible !== false, entregas: { u6: 340, u7: 128, u8: 0 }[u.id] || 0, ocupado: PEDIDOS.some(function (x) { return x.repartidor_id === u.id && x.estado === 'en_camino'; }), sin_base: !!o1 && ef73(o1) && b !== null && b < n73(o1), tarifa: o1 ? r73(o1) : 0 }; }) }; }
    if (action === 'asignar') {
      var o2 = pide73(p.id, user, ['vendedor', 'admin']); if (o2.estado === 'pendiente') throw 'Primero acepta el pedido. Después pides el domiciliario.'; if (VIV73.indexOf(o2.estado) < 0) throw 'Ya no se puede cambiar el domiciliario.'; if (o2.pago_dom === 'recoge' && o2.plata === 'recibida') throw 'El domiciliario ya te pagó este pedido. Escribe su código de retiro.';
      o2.repartidor_id = ''; o2.repartidor_nombre = ''; o2.cod_retiro = ''; o2.demo_cod = ''; if (o2.pago_dom !== 'transferencia') { o2.pago_dom = ''; o2.plata = ''; }
      if (p.repartidor_id) { var u2 = domis73().filter(function (x) { return x.id === p.repartidor_id; })[0]; toma73(o2, u2); if (u2.id !== 'u6') o2.demo_cod = o2.cod_retiro; avisa612(u2.id, 'Te escogieron para ' + o2.codigo, 'Recoge en ' + o2.tienda_nombre + '. Ganas ' + m612(r73(o2)) + '.', 'ENT', 'domiciliario'); }
      else if (p.ofrecer) { o2.t_pedido = Date.now(); hist612(o2, 'ofrecido_' + p.ofrecer, user.nombre); avisa612(domis73().filter(function (x) { return per73(x.id).visto && (base73(x.id) === null || !ef73(o2) || base73(x.id) >= n73(o2)); }).map(function (x) { return x.id; }), 'Pedido disponible ' + o2.codigo, o2.tienda_nombre + ' · ganas ' + m612(r73(o2)) + (ef73(o2) ? ' · llevas ' + m612(n73(o2)) + ' para recoger' : ''), 'ENT', 'domiciliario'); } else { o2.t_pedido = ''; hist612(o2, 'liberado', user.nombre); }
      o2.upd = Date.now(); return { ok: true, data: ve73(o2, user) };
    }
    if (action === 'tomar') { var o3 = PEDIDOS.filter(function (x) { return x.id === p.id; })[0]; if (!o3 || !user || user.rol !== 'repartidor') throw 'No se pudo tomar.'; if (o3.repartidor_id) throw 'Otro domiciliario ya tomó este pedido.'; if (!per73(user.id).visto) throw 'Falta que el equipo de Wuaki vea tus papeles.'; toma73(o3, user); o3.upd = Date.now(); return { ok: true, data: ve73(o3, user) }; }
    if (action === 'soltar') { var o4 = pide73(p.id, user, ['repartidor']); if (VIV73.indexOf(o4.estado) < 0) throw 'Ya no puedes liberar este pedido.'; o4.repartidor_id = ''; o4.repartidor_nombre = ''; o4.cod_retiro = ''; o4.pago_dom = ''; o4.t_pedido = Date.now(); hist612(o4, 'liberado', user.nombre); avisa612(staff612(o4.tienda_id), o4.codigo + ' se quedó sin domiciliario', user.nombre + ' no puede llevarlo. Ya le avisamos a los demás.', o4.id, 'pedido'); return { ok: true, data: ve73(o4, user) }; }
    if (action === 'disponible') { if (p.on && !per73(user.id).visto && !user.tienda_id) throw falta73(per73(user.id).papeles).length ? 'Para ponerte disponible te falta: ' + falta73(per73(user.id).papeles).map(function (x) { return x.n.toLowerCase(); }).join(', ') + '. Complétalo en Mis papeles.' : 'Tus papeles están completos. Falta que el equipo de Wuaki los vea en persona.'; user.disponible = !!p.on; return { ok: true, data: { disponible: !!p.on } }; }
    if (action === 'estado') {
      var o5 = PEDIDOS.filter(function (x) { return x.id === p.id; })[0]; if (o5 && o5.tipo_entrega === 'domicilio') { if (p.estado === 'en_camino' && o5.repartidor_id && user.rol !== 'admin') throw 'Escribe el código de retiro que te dice el domiciliario.'; if (p.estado === 'entregado' && user.rol !== 'admin' && String(p.codigo || '') !== String(o5.cod_entrega) && !(user.rol === 'vendedor' && !p.codigo && String(p.motivo || '').length >= 5)) throw p.codigo ? 'Ese código no es. Pídeselo otra vez al cliente.' : 'Pídele al cliente su código de entrega de 4 dígitos.'; }
      var r5 = _datos73(action, p, user); if (r5.ok && o5) { if (p.estado === 'entregado') o5.motivo = ''; if (p.estado === 'entregado' && !o5.repartidor_id) o5.plata = 'recibida'; r5.data = ve73(o5, user); } return r5;
    }
    if (action === 'carnet' && user) { var tc = TIENDAS.filter(function (x) { return x.id === user.tienda_id; })[0], cg = { dueno: 'Dueño', administrador: 'Administrador', vendedor: 'Vendedor', mesero: 'Mesero' }; return { ok: true, data: { qr: 'WUAKI:MAQUETA:' + user.id, id: user.id, nombre: user.nombre, cargo: user.rol === 'vendedor' ? cg[user.cargo || 'dueno'] : user.rol === 'repartidor' ? 'Domiciliario' : 'Superadministrador', rol: user.rol, doc: user.telefono || '', org: tc ? tc.nombre : 'Wuaki', sub: tc ? tc.rubro || '' : 'by AXERVUS CTeI', foto: '', logo: '', color: '#16181D', acento: '#c6f432', expedido: dia619(0), app: 'Wuaki', horario: '', vence: dia619(365), email: '', municipio: 'San Martín de Loba', vehiculo: user.rol === 'repartidor' ? 'moto' : '', placa: user.rol === 'repartidor' ? 'KDM21F' : '', org_tel: '', org_dir: tc ? tc.direccion || '' : '', web: 'wuaki-pos.web.app', wuaki: !!tc, estilo: 'pro', palabra: '', fondo: '', reverso: '' } }; }
    if (action === 'registroDomi' && p.papeles) MQ.d73.ult = p.papeles;
    if (action === 'sync' || (action === 'list' && p.e === 'Pedidos') || (action === 'get' && p.e === 'Pedidos')) solo73();
    if (action === 'list' && p.e === 'Pedidos' && user) {
      var f6 = p.f || {}, L6 = PEDIDOS.filter(function (x) { return f6._vista === 'disponibles' ? user.rol === 'repartidor' && !x.repartidor_id && x.t_pedido && x.tipo_entrega === 'domicilio' && VIV73.indexOf(x.estado) >= 0 && per73(user.id).visto && user.disponible !== false && (!user.tienda_id || user.tienda_id === x.tienda_id) : f6._vista === 'compras' ? x.cliente_id === user.id : verPedido(x, user); }).filter(function (x) { return !f6.estado__in || f6.estado__in.split(',').indexOf(x.estado) >= 0; }).filter(function (x) { return !p.q || (x.codigo + x.cliente_nombre + x.tienda_nombre).toLowerCase().indexOf(String(p.q).toLowerCase()) >= 0; }).slice().reverse();
      var c6 = PCOLS.filter(function (k) { return k !== 'mq_cod' && k !== 'mq_ret' && C73.indexOf(k) < 0; }).concat(C73), t6 = tabla(c6, L6.map(function (x) { return ve73(x, user); })); t6.t = L6.length; return { ok: true, data: t6 };
    }
    var r = _datos73(action, p, user);
    if (action === 'get' && p.e === 'Pedidos' && r.ok) r.data = ve73(r.data, user);
    if (action === 'sync' && r.ok && r.data.ch && r.data.ch.Pedidos) { var c7 = r.data.ch.Pedidos.c, i7 = c7.indexOf('id'), L7 = r.data.ch.Pedidos.r.map(function (row) { return PEDIDOS.filter(function (x) { return x.id === row[i7]; })[0]; }).filter(Boolean); r.data.ch.Pedidos = tabla(PCOLS.filter(function (k) { return k !== 'mq_cod' && k !== 'mq_ret' && C73.indexOf(k) < 0; }).concat(C73), L7.map(function (x) { return ve73(x, user); })); }
    if (action === 'sync' && user && user.rol === 'repartidor' && r.ok) { r.data.gone = PEDIDOS.filter(function (x) { return x.repartidor_id && x.repartidor_id !== user.id; }).map(function (x) { return x.id; }); }
    return r;
  } catch (e) { if (typeof e === 'string') return mqErr(e); throw e; }
};
var _sn73 = mqRest; mqRest = function (t) { _sn73(t); try { var o = JSON.parse(t); if (o.MQ && o.MQ.d73) MQ.d73 = Object.assign(MQ.d73, o.MQ.d73); } catch (e) { } };
/* productos nuevos: se guardan en esta maqueta */
var _dat34 = datosApp;
function alta34(x) { if (!PRODUCTOS.some(function (y) { return y.id === x.id; })) PRODUCTOS.unshift(x); }
datosApp = function (action, p, user) {
  if (action === 'upload') return { ok: true, data: { url: 'https://img.wuaka.test/sub-' + (++MQ.seq) + '.webp' } };
  if (action === 'save' && p && p.e === 'Productos' && p.rec && !p.rec.id) {
    if (!user || user.rol !== 'vendedor' || !user.tienda_id) return { ok: false, error: 'Sin permiso' }; var t = TIENDAS.filter(function (x) { return x.id === user.tienda_id; })[0] || {}, base = PRODUCTOS.filter(function (x) { return x.tienda_id === user.tienda_id; })[0] || {};
    var x = Object.assign({ precio_antes: 0, descripcion: '', imagen: '', vendidos: 0, por: '', tallas: '', grupo: '' }, p.rec, { id: 'pn' + (++MQ.seq), tienda_id: user.tienda_id, tienda_id__n: t.nombre || '', tienda_logo: t.logo || '', tienda_abierta: true, tienda_tiempo: base.tienda_tiempo || 0, upd: Date.now(), creado: ahora() });
    alta34(x); (MQ.nuevos = MQ.nuevos || []).push(x); return { ok: true, data: Object.assign({}, x) };
  }
  return _dat34(action, p, user);
};
var _rest34 = mqRest; mqRest = function (t) { _rest34(t); try { var o = JSON.parse(t); MQ.nuevos = o.MQ.nuevos || []; MQ.nuevos.forEach(alta34); } catch (e) { /* sin datos */ } };
/* 7.3.6 · una droguería y una tienda de ejemplo que venden por caja y por unidad */
var siembra736 = function () { if (wkFilas_('WK_Presentaciones').length) return; var h = wkAhora_(), I = function (id, t, p, n, c, s, l, v) { return { id: id, tienda_id: t, producto_id: p, nombre: n, variante: '', talla: '', color: '', codigo: c, stock: s, stock_min: 12, precio: 0, lote: l, vence: v, formula: 'NO', activo: 'SI', actualizado: h, usuario: 'Ejemplo' }; };
  pzAgrega_('WK_Inventario', [I('ivdemo1', 't20', 'p206', 'Gel antibacterial 500 ml', '7700000000206', 20, 'G-114', '2027-08-31'), I('ivdemo2', 't20', 'p206', 'Gel antibacterial 500 ml', '7700000000206', 38, 'G-130', '2028-02-29')]);
  pzAgrega_('WK_Presentaciones', [{ id: 'psdemo1', tienda_id: 't20', producto_id: 'p206', unidad: 'frasco', nombre: 'Caja', contiene: 12, precio: 102000, codigo: '7700000001206', activo: 'SI', actualizado: h, usuario: 'Ejemplo' }]); };
return { datosApp, USUARIOS, CFG, TIENDAS, PRODUCTOS, mqSnap: mqSnap, siembra736: siembra736, cats737: function () { return CATS; }, mqRest: mqRest, billares622: function () { TIENDAS.forEach(function (t) { aplicaCobro622(t.id); }); } };

})();
var USUARIOS = DATOS.USUARIOS;

/* ---------- transferencias: se confirman en la cuenta antes de cerrar la venta ---------- */
var TR_P = {}, TR_PEND = ' · por confirmar', TR_OK = ' · confirmada', TR_NO = ' · no llegó';
/** Marca el movimiento de caja según lo que respondió quien cobra. Las ventas en efectivo no cambian. */
function trMarca_(m) {
  if (['SI', 'NO'].indexOf(TR_P.verif) < 0 || ['nequi', 'daviplata', 'transferencia'].indexOf(String(m.metodo)) < 0 || m.tipo === 'egreso' || !(Number(m.valor) > 0)) return m;
  m.concepto = (String(m.concepto || '').slice(0, 110) || 'Venta') + (TR_P.verif === 'SI' ? TR_OK : TR_PEND); return m;
}
function trEsPend_(m) { var c = String(m.concepto || ''); return c.slice(-TR_PEND.length) === TR_PEND; }
function trAcciones_() {
  WK_ACCIONES['wk.transf.lista'] = function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p); wkExigirStaff_(u, tid);
    return { lista: wkFilas_('WK_CajaMov').filter(function (m) { return String(m.tienda_id) === tid && trEsPend_(m); }).slice(-60).reverse().map(function (m) { return { id: m.id, fecha: String(m.fecha), metodo: m.metodo, valor: wkNum_(m.valor), concepto: String(m.concepto).slice(0, -TR_PEND.length), usuario: wkTextoVer_(m.usuario) }; }) };
  };
  WK_ACCIONES['wk.transf.marca'] = function (p, t) {
    var u = wkExigirSesion_(t), tid = wkTiendaDe_(u, p), ok = p.ok === true; wkExigirStaff_(u, tid);
    if (!ok) { wkExigirJefe_(u, tid); wkCajaAbierta_(tid); }
    var m = wkConCandado_(function () {
      var x = wkFilas_('WK_CajaMov').filter(function (r) { return r.id === p.id && String(r.tienda_id) === tid; })[0];
      if (!x || !trEsPend_(x)) wkFallar_('Esa transferencia ya no está pendiente.', 'VAL');
      x.concepto = String(x.concepto).slice(0, -TR_PEND.length) + (ok ? TR_OK : TR_NO); var f = x._fila; delete x._fila; wkActualizar_('WK_CajaMov', f, x); return x;
    });
    if (ok) return { ok: true };
    var n = /^Venta (V-\d+) \(punto de venta\)/.exec(String(m.concepto)), v = n && wkFilas_('WK_Ventas').filter(function (r) { return String(r.tienda_id) === tid && r.numero === n[1] && r.estado === 'vigente'; })[0];
    if (v) { WK_ACCIONES['wk.pos.anular'] ? WK_ACCIONES['wk.pos.anular']({ tienda_id: p.tienda_id, id: v.id, motivo: 'La transferencia no llegó' }, t) : wkExtra_('acciones')['wk.pos.anular']({ tienda_id: p.tienda_id, id: v.id, motivo: 'La transferencia no llegó' }, t); return { ok: true, anulada: v.numero }; }
    wkConCandado_(function () { wkCajaMov_(tid, m.tipo, m.metodo, -wkNum_(m.valor), 'No llegó: ' + String(m.concepto).slice(0, 100), u); });
    return { ok: true, fiado: m.tipo === 'abono_fiado' };
  };
}
trAcciones_();
function api(action, payload, token) {
  var wk = wkApi_(action, payload, token); if (wk) return wk;
  return DATOS.datosApp(action, payload || {}, token ? USUARIOS[token] || null : null);
}
function llamar(a, p, t) { return JSON.parse(JSON.stringify(api(a, p, t))); }
var LISTO = false, BASE = '', MQ_VER = '1798000000', SNAP_T = null;
function snapDb() {
  var h = {}; Object.keys(LIBRO._hojas).forEach(function (k) { h[k] = LIBRO._hojas[k]._datos; });
  return JSON.stringify({ v: MQ_VER, h: h, pr: PROPS, d: DATOS.mqSnap() });
}
function restDb(t) {
  try { var o = JSON.parse(t); if (!o || o.v !== MQ_VER) return false;
    // 6.21: los datos guardados de una versión anterior traían todos los videos en un solo municipio
    var mv = {}; wkFilas_('WK_Videos').forEach(function (r) { mv[r.id] = r.municipio_id; });
    Object.keys(o.h).forEach(function (k) { var hj = LIBRO.getSheetByName(k) || LIBRO.insertSheet(k); hj._datos.length = 0; o.h[k].forEach(function (f) { hj._datos.push(f); }); });
    Object.keys(o.pr || {}).forEach(function (k) { PROPS[k] = o.pr[k]; }); DATOS.mqRest(o.d); CACHE = {};
    wkFilas_('WK_Videos').forEach(function (r) { if (r.id in mv && String(r.municipio_id || '') !== String(mv[r.id] || '')) { r.municipio_id = mv[r.id]; wkActualizar_('WK_Videos', r._fila, r); } }); return true; } catch (e) { console.warn('restDb', e); return false; }
}
var LECTURA = /^(list|get|boot|mq\.prep\.(cola|entrar)|wk\.tablero\.pub|wk\.consent|mq\.partida\.(get|mia|cola)|mq\.mesa\.qr|mq\.cobro\.get|mq\.qr\.cola|pol\.(mis|admin)|prio\.ver|ag\.(pub|item|mis|staff)|pl\.ver|mq\.domi\.(sol|disponibles|mias))$/;
function iniciar() {
  try { wkInstalar(); } catch (e) { console.warn('wkInstalar', e); }
  try { wkInstalarV68(); } catch (e) { console.warn('wkInstalarV68', e); }
  try { wkInstalarV610();
    // plan de cada negocio de ejemplo: Súper Fruver La Cosecha queda en Vitrina; la droguería y Vibes Mobile facturan; Chepe tiene precio fundador
    [['t20', 'factura', 'cabecera', 'NO'], ['t21', 'factura', 'cabecera', 'NO'], ['t22', 'negocio', 'cabecera', 'NO'], ['t23', 'negocio', 'cabecera', 'SI'], ['t24', 'negocio', 'cabecera', 'NO'], ['t25', 'negocio', 'cabecera', 'SI'], ['t26', 'negocio', 'cabecera', 'NO'], ['t27', 'vitrina', 'cabecera', 'NO'], ['t28', 'negocio', 'rural', 'NO'], ['t29', 'factura', 'cabecera', 'NO'], ['t30', 'negocio', 'cabecera', 'NO'], ['t31', 'negocio', 'cabecera', 'NO'], ['t32', 'negocio', 'cabecera', 'NO'], ['t33', 'negocio', 'cabecera', 'NO'], ['t34', 'negocio', 'cabecera', 'NO'], ['t35', 'negocio', 'cabecera', 'NO'], ['t36', 'negocio', 'cabecera', 'NO'], ['t37', 'negocio', 'cabecera', 'NO'], ['t38', 'negocio', 'cabecera', 'NO'], ['t39', 'negocio', 'cabecera', 'NO'], ['t40', 'negocio', 'cabecera', 'NO'], ['t41', 'negocio', 'cabecera', 'NO'], ['t42', 'negocio', 'cabecera', 'NO'], ['t43', 'negocio', 'cabecera', 'NO'], ['t44', 'negocio', 'cabecera', 'NO'], ['t45', 'negocio', 'cabecera', 'NO'], ['t46', 'negocio', 'cabecera', 'NO'], ['t47', 'negocio', 'cabecera', 'NO'], ['t48', 'negocio', 'cabecera', 'NO'], ['t49', 'negocio', 'cabecera', 'NO'], ['t50', 'negocio', 'cabecera', 'NO'], ['t51', 'negocio', 'cabecera', 'NO'], ['t52', 'negocio', 'cabecera', 'NO'], ['t53', 'negocio', 'cabecera', 'NO']].forEach(function (x) { wkAgregar_('WK_TiendaPlan', { tienda_id: x[0], plan: x[1], zona: x[2], fundador: x[3], actualizado: wkAhora_(), usuario: 'maqueta' }); });
  } catch (e) { console.warn('wkInstalarV610', e); }
  try {
    const L = (a, p, t) => { const r = llamar(a, p, t); if (!r.ok) console.log('semilla', a, r.error); return r.data; };
    [['Mesa 1', 'Pool', 8000], ['Mesa 2', 'Pool', 8000], ['Mesa 3', 'Pool', 8000], ['Mesa 4', 'Pool', 8000], ['Mesa 5', 'Tres bandas', 10000], ['Mesa 6', 'Tres bandas', 10000]].forEach(([n, d, t]) => L('wk.recurso.set', { tipo: 'billar', nombre: n, detalle: d, tarifa: t }, 'tok-billar'));
    // Mesas de comidas rápidas (4) y del rancho (6), algunas ocupadas
    for (const [tok, n, det] of [['tok-esquina', 4, '4 puestos'], ['tok-rancho', 6, 'Al aire libre']]) { L('wk.tablero.cfg.set', { cfg: { mesas_publicas: true, paso_a_paso: true } }, tok); for (let i = 1; i <= n; i++) L('wk.recurso.set', { tipo: 'mesa', nombre: 'Mesa ' + i, detalle: det }, tok); const rr = (L('wk.recursos', {}, tok) || {}).recursos || []; [0, 2].forEach(i => { if (rr[i]) L('wk.cuenta.abrir', { recurso_id: rr[i].id, items: tok === 'tok-rancho' ? [{ id: 'p281', n: 'Mojarra frita con patacón y arroz', p: 28000, c: 2, e: 'servido' }, { id: 'p284', n: 'Limonada natural', p: 4500, c: 2, e: 'pedido' }] : [{ id: 'p251', n: 'Hamburguesa con papas', p: 16000, c: 1, e: 'servido' }, { id: 'p254', n: 'Jugo natural en agua', p: 4000, c: 1, e: 'servido' }] }, tok); }); if (rr[3]) L('wk.recurso.estado', { id: rr[3].id, estado: 'reservada' }, tok); }
    const recs = (L('wk.recursos', {}, 'tok-billar') || {}).recursos || [];
    [[0, [['p243', 'Tinto', 1000, 2]]], [2, [['p244', 'Gaseosa personal', 2500, 3]]], [4, []]].forEach(([i, it]) => { if (recs[i]) L('wk.cuenta.abrir', { recurso_id: recs[i].id, items: it.map(x => ({ id: x[0], n: x[1], p: x[2], c: x[3], e: 'servido' })) }, 'tok-billar'); });
    { const h = LIBRO.getSheetByName('WK_Cuentas'); if (h) { const d = h._datos, c = d[0].indexOf('apertura_ms'); const atras = [47, 85, 12, 35, 22, 9]; d.slice(1).forEach((f, i) => { if (c >= 0 && f[c]) f[c] = Number(f[c]) - atras[i % atras.length] * 60000; }); } }
  } catch (e) { console.warn('semillas', e); }
  // inventario y fiado de ejemplo en la tienda de Chepe (para que la caja, el inventario y el fiado no se vean vacíos)
  try {
    var hoy = new Date(); var en = function (d) { var x = new Date(hoy.getTime() + d * 86400000); return x.toISOString().slice(0, 10); };
    [['p231', 40, 10, 3200, '7701001000011', en(240)], ['p232', 4, 6, 18500, '7701001000028', en(18)], ['p233', 12, 15, 2500, '7701001000035', en(2)], ['p234', 9, 4, 24900, '7701001000042', en(300)]].forEach(function (x) {
      llamar('wk.inv.set', { producto_id: x[0], stock: x[1], stock_min: x[2], precio: x[3], codigo: x[4], vence: x[5] }, 'tok-chepe');
    });
    [['Doña Carmen Ruiz', '3001112233', 150000, [['cargo', 42500, 'Mercado de la semana'], ['abono', 20000, 'Abono en efectivo'], ['cargo', 18500, 'Cubeta de huevos']]], ['Luis Alberto Pérez', '3004445566', 100000, [['cargo', 26700, 'Arroz, aceite y pan']]], ['Marta Lucía Gómez', '3007778899', 80000, [['cargo', 12000, 'Pan y huevos'], ['abono', 12000, 'Pagó todo']]]].forEach(function (c) {
      var r = llamar('wk.fiado.cliente', { nombre: c[0], telefono: c[1], cupo: c[2] }, 'tok-chepe'); if (!r.ok) return;
      c[3].forEach(function (m) { llamar('wk.fiado.mov', { cliente_id: r.data.cliente.id, tipo: m[0], valor: m[1], nota: m[2], concepto: m[2] }, 'tok-chepe'); });
    });
  } catch (e) { console.warn('semilla chepe', e); }
  // cajas del día abiertas en los negocios con caja (la Sede Las Flores queda cerrada a propósito)
  [['tok-esp-caja', 100000], ['tok-chepe', 50000], ['tok-billar', 80000], ['tok-esquina', 60000], ['tok-rancho', 80000], ['tok-friorico', 50000], ['tok-cosecha', 60000], ['tok-piston', 100000], ['tok-vibe', 150000], ['tok-agua-caja', 60000], ['tok-ruedas-caja', 50000], ['tok-manos', 30000], ['tok-pasitos', 80000], ['tok-firme', 100000], ['tok-closet', 100000], ['tok-brasero', 80000], ['tok-tablero', 60000], ['tok-yunque', 120000], ['tok-novilla', 90000], ['tok-trigo', 70000]].forEach(function (x) { try { llamar('wk.caja.abrir', { base: x[1] }, x[0]); } catch (e) { } });
  // las personas de la maqueta ya aceptaron los términos (para no pedirlo en cada cambio de persona)
  Object.keys(USUARIOS).forEach(function (t) { try { llamar('wk.consent', { acepta_terminos: true, acepta_datos: true, mayor_edad: true, canal: 'maqueta' }, t); } catch (e) { } });
  // videos del feed (hechos con fotos libres de cada negocio; sin IA)
  (function () { var V = [{"id": "v20", "tienda": "t20", "prod": "p203", "pn": "Botiquín básico de primeros auxilios", "desc": "Lo básico para la casa, con domicilio en minutos."}, {"id": "v21", "tienda": "t21", "prod": "p213", "pn": "Tensiómetro digital de brazo", "desc": "Toma la presión en casa. Te lo llevamos hoy."}, {"id": "v22", "tienda": "t22", "prod": "p224", "pn": "Mantenimiento general de la moto (servicio)", "desc": "Tu moto a punto: aceite, frenos y kit de arrastre."}, {"id": "v23", "tienda": "t23", "prod": "p232", "pn": "Huevos AA cubeta x 30", "desc": "Lo de la casa, sin salir: huevos, pan del día y granos."}, {"id": "v24", "tienda": "t24", "prod": "p241", "pn": "Ronda para la mesa de pool", "desc": "Mira qué mesas están libres y aparta la tuya."}, {"id": "v25", "tienda": "t25", "prod": "p251", "pn": "Hamburguesa con papas", "desc": "Hamburguesa con papas a $16.000. Pídela ya."}, {"id": "v26", "tienda": "t26", "prod": "p261", "pn": "Malteada de fresa", "desc": "Malteadas, batidos y frappés bien fríos."}, {"id": "v27", "tienda": "t27", "prod": "p271", "pn": "Canasta de frutas tropicales", "desc": "Fruta fresca de la región, todos los días."}, {"id": "v28", "tienda": "t28", "prod": "p281", "pn": "Mojarra frita con patacón y arroz", "desc": "Comida costeña al fogón: mojarra, sancocho y carne asada."}, {"id": "v29", "tienda": "t29", "prod": "p291", "pn": "Celular gama media 128 GB", "desc": "Celulares, accesorios y reparación. Soluciones reales, sin engaños."}]; (function () { var N = [{"id": "v30", "tienda": "wuaki", "prod": "", "pn": "Todo nuestro comercio en la palma de tu mano", "desc": "Conoce Wuaki en 27 segundos: mira, pide, sigue tu pedido y paga al recibir."}, {"id": "v31", "tienda": "t38", "prod": "pg383", "pn": "Repisas flotantes (juego de 3)", "desc": "Clósets, armarios, repisas y bibliotecas a tu medida. Pide tu cotización."}, {"id": "v38", "tienda": "t36", "prod": "pg363", "pn": "Baile cantado y tambora", "desc": "Danza, baile cantado y percusión de nuestra tierra."}, {"id": "v34", "tienda": "t32", "prod": "pg321", "pn": "Patinaje · Iniciación", "desc": "Clases en el patinódromo, patines, uniformes y protección."}, {"id": "v32", "tienda": "t30", "prod": "p302", "pn": "Paca de agua x 20 bolsas", "desc": "Bolsas y pacas tratadas y selladas en la planta. Te las llevamos."}, {"id": "v36", "tienda": "t34", "prod": "p341", "pn": "Manilla tejida en hilo", "desc": "Manillas, collares y aretes hechos a mano, uno por uno."}, {"id": "v33", "tienda": "t31", "prod": "pg311", "pn": "Diagnóstico de computador o portátil", "desc": "Computadores, portátiles e impresoras Epson. Primero revisamos y tú decides."}, {"id": "v39", "tienda": "t37", "prod": "pg374", "pn": "Producción audiovisual", "desc": "Gráfica, literaria, musical y audiovisual: terminas con un proyecto tuyo."}, {"id": "v35", "tienda": "t33", "prod": "pg333", "pn": "Tareas dirigidas", "desc": "Refuerzo de primaria con normalista superior, en grupos pequeños."}, {"id": "v37", "tienda": "t35", "prod": "pg351", "pn": "Ofimática: Word, Excel y PowerPoint", "desc": "Clases a tu ritmo y también ensamble y mantenimiento de computadores."}], viejo = V, o = [N[0]]; for (var k = 0; k < Math.max(viejo.length, N.length - 1); k++) { if (viejo[k]) o.push(viejo[k]); if (N[k + 1]) o.push(N[k + 1]); } o.splice(1, 0, {"id": "v41", "tienda": "t39", "prod": "p391", "pn": "Conjunto de bebé en algodón", "desc": "Ropa, zapaticos y peluches para bebés, niñas y niños."}); o.splice(3, 0, {"id": "v42", "tienda": "t40", "prod": "p402", "pn": "Tenis de lona blancos", "desc": "Solo calzado, desde la talla 16 hasta la 44."}); o.splice(5, 0, {"id": "v43", "tienda": "t41", "prod": "p412", "pn": "Jean clásico", "desc": "Ropa para toda la familia: escoge tu talla y pídela."}); o.splice(8, 0, {"id": "v44", "tienda": "t38", "prod": "pg381", "pn": "Clóset a la medida", "desc": "Clóset a la medida: medimos, cotizamos y lo instalamos."}); o.splice(1, 0, {"id": "v45", "tienda": "t42", "prod": "pg401", "pn": "Mensualidad completa", "desc": "Sala de pesas y clases en grupo, todos los días."}); o.splice(3, 0, {"id": "v46", "tienda": "t43", "prod": "p432", "pn": "Combo ribereño: chorizo, yuca y bollo limpio", "desc": "Chorizo al carbón con yuca, bollo limpio y suero."}); o.splice(5, 0, {"id": "v47", "tienda": "t44", "prod": "cr441", "pn": "Batería de ollas de 5 piezas", "desc": "Llévatela hoy y págala por cuotas, con cobro en tu puerta."}); o.splice(8, 0, {"id": "v48", "tienda": "t45", "prod": "rv451", "pn": "Impresión y copias", "desc": "Manda el archivo desde el celular y recógelo listo."}); o.splice(10, 0, {"id": "v49", "tienda": "t46", "prod": "rv461", "pn": "San Martín de Loba → Barranquilla", "desc": "Separa tu puesto. Dos salidas por semana."}); o.splice(12, 0, {"id": "v50", "tienda": "t47", "prod": "rv471", "pn": "El Banco ↔ San Martín de Loba", "desc": "Tus bultos por el río, con seguimiento."}); o.splice(15, 0, {"id": "v51", "tienda": "t48", "prod": "pg484", "pn": "Elevador de voltaje hecho a la medida", "desc": "Para que la luz bajita no te dañe los equipos."}); o.splice(17, 0, {"id": "v52", "tienda": "t49", "prod": "p492", "pn": "Juego de herramientas de mano", "desc": "Lo que pide la obra, hasta tu puerta."}); o.splice(20, 0, {"id": "v53", "tienda": "t50", "prod": "p503", "pn": "Costilla de res (libra)", "desc": "Cortada como la pides, para el sancocho."}); o.splice(22, 0, {"id": "v54", "tienda": "t51", "prod": "p511", "pn": "Pan aliñado x 6", "desc": "Sale caliente a las cinco y a las cuatro."}); o.splice(25, 0, {"id": "v55", "tienda": "t52", "prod": "rv522", "pn": "Corte y barba", "desc": "Separa la hora y llega sin hacer fila."}); o.splice(28, 0, {"id": "v56", "tienda": "t53", "prod": "rv532", "pn": "Habitación doble con aire", "desc": "A una cuadra del río, con desayuno."}); V = o; })(); var T = DATOS.TIENDAS || []; V.forEach(function (v, i) { if (wk610EsVitrina_(v.tienda)) return; var t = T.filter(function (x) { return x.id === v.tienda; })[0] || (v.tienda === 'wuaki' ? { nombre: 'Wuaki', logo: BASE + 'icon-192.png' } : {});
    try { wkAgregar_('WK_Videos', { id: v.id, tienda_id: v.tienda, tienda_nombre: t.nombre || '', municipio_id: v.tienda === 'wuaki' ? '' : (t.municipio_id || ''), producto_id: v.prod, producto_nombre: v.pn, descripcion: v.desc, duracion: v.id === 'v30' ? 27 : ({"v45": 13, "v46": 13, "v47": 13, "v48": 12, "v20": 12, "v21": 12, "v22": 13, "v23": 12, "v24": 12, "v25": 13, "v26": 13, "v27": 12, "v28": 12, "v29": 12, "v32": 12, "v33": 13, "v34": 12, "v35": 12, "v36": 12, "v37": 12, "v38": 12, "v39": 12, "v41": 13, "v42": 13, "v43": 13, "v44": 12, "v49": 13, "v50": 12, "v51": 13, "v52": 12, "v53": 13, "v54": 12, "v55": 12, "v56": 13, "v31": 24})[v.id] || (v.id === 'v31' ? 24 : v.id === 'v44' ? 15 : v.id > 'v40' ? 15 : v.id > 'v31' ? 11 : 8), formato: 'mp4',
      portada: 'https://img.wuaka.test/feed/' + v.id + '.webp', url: 'https://img.wuaka.test/feed/' + v.id + '.mp4', revision: 'aprobado', patrocinado: '', licor: '', vistas: 40 + i * 13, compartidos: i, reportes: 0,
      creado: new Date(Date.now() - i * 3600000).toISOString(), revisado: new Date(Date.now() - i * 3600000).toISOString(), tienda_logo: t.logo || '' }); } catch (e) { console.warn('video', v.id, e); } }); })();
  LISTO = true;
}
self.onmessage = function (ev) {
  var m = ev.data || {};
  if (m.tipo === 'init') { BASE = m.base || ''; if (!LISTO) { iniciar(); if (m.db) restDb(m.db); try { DATOS.billares622(); DATOS.siembra736(); } catch (e) { console.warn('6.22', e); } } self.postMessage({ tipo: 'listo' }); return; }
  var txt;
  try { txt = JSON.stringify(api(m.a, m.p || {}, m.t || '')); }
  catch (e) { txt = JSON.stringify({ ok: false, error: (e && e.message) || 'Error en la maqueta', code: (e && e.code) || 'ERR' }); }
  txt = txt.split('https://img.wuaka.test/').join(BASE + 'img/');
  if (!LECTURA.test(m.a || '') && !SNAP_T) SNAP_T = setTimeout(function () { SNAP_T = null; try { self.postMessage({ tipo: 'snap', txt: snapDb() }); } catch (e) { } }, 30);
  self.postMessage({ id: m.id, txt: txt });
};
