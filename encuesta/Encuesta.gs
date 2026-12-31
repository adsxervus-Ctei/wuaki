/**
 * Encuesta de Wuaki: recibe las respuestas y las guarda en esta hoja de cálculo.
 * Va en Extensiones > Apps Script de una hoja NUEVA. No lleva claves.
 * Powered by AXERVUS CTeI
 */
var CAMPOS = ['tipo', 'lugar', 'ventas', 'cuentas', 'fiado', 'domicilio', 'ayuda', 'usaria', 'pago', 'plan', 'frecuencia', 'pide', 'freno', 'primero', 'sirvio', 'uso', 'falla', 'sigue',
  /* 26-dic-2026 */ 'app', 'quien', 'senal', 'probaria', 'dejar', 'domipago',
  /* 27-dic-2026: domiciliarios */ 'vehiculo', 'llegan', 'cobra', 'horario', 'celular', 'papeles', 'preocupa', 'aporte',
  /* 31-dic-2026 */ 'conoce', 'nombre', 'internet', 'caja'];

/** Paso 1: ejecute esta función una sola vez. Crea las hojas y pide el permiso. */
function instalar() {
  hoja_('Respuestas', ['id', 'fecha', 'camino', 'encuestador', 'segundos'].concat(CAMPOS));
  columnas_();
  hoja_('Cupos', ['id', 'día', 'negocio', 'whatsapp', 'lugar', 'autorizó']);
  hoja_('Resumen', ['pregunta', 'respuesta', 'personas', '%']);
  SpreadsheetApp.getActive().setSpreadsheetTimeZone('America/Bogota');
  Logger.log('Listo. Ahora: Implementar > Nueva implementación > Aplicación web.');
}
/** Agrega al final las columnas nuevas, sin tocar las respuestas que ya existen. */
function columnas_() { var h = SpreadsheetApp.getActive().getSheetByName('Respuestas'), cab = h.getRange(1, 1, 1, h.getLastColumn()).getValues()[0]; CAMPOS.forEach(function (q) { if (cab.indexOf(q) < 0) { cab.push(q); h.getRange(1, cab.length).setValue(q).setFontWeight('bold'); } }); return cab; }
function onOpen() { SpreadsheetApp.getUi().createMenu('Wuaki').addItem('Actualizar el resumen', 'resumen').addToUi(); }
function hoja_(n, cab) { var s = SpreadsheetApp.getActive(), h = s.getSheetByName(n) || s.insertSheet(n); if (!h.getLastRow()) { h.appendRow(cab); h.setFrozenRows(1); h.getRange(1, 1, 1, cab.length).setFontWeight('bold'); } return h; }
/** Texto corto y sin fórmulas: nadie puede meter una fórmula en la hoja desde la página. */
function txt_(v, n) { var t = String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n || 120); return /^[=+\-@]/.test(t) ? "'" + t : t; }
function sale_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return sale_({ ok: true, encuesta: 'Wuaki' }); }
function doPost(e) {
  var x; try { x = JSON.parse(e.postData.contents.slice(0, 6000)); } catch (z) { return sale_({ ok: false, descarta: true }); }
  if (!x || !/^[\w-]{6,60}$/.test(x.id || '')) return sale_({ ok: false, descarta: true });
  var c = LockService.getScriptLock(); try { c.waitLock(15000); } catch (z) { return sale_({ ok: false }); }
  try {
    var k = CacheService.getScriptCache(); if (k.get(x.id)) return sale_({ ok: true });
    var h = SpreadsheetApp.getActive().getSheetByName(x.tipo === 'cupo' ? 'Cupos' : 'Respuestas'); if (!h) return sale_({ ok: false });
    if (h.getLastRow() > 5000) return sale_({ ok: false, descarta: true });
    if (h.getLastRow() > 1 && h.getRange(2, 1, h.getLastRow() - 1, 1).createTextFinder(x.id).matchEntireCell(true).findNext()) return sale_({ ok: true });
    var hoy = new Date();
    if (x.tipo === 'cupo') {
      var tel = String(x.tel || '').replace(/\D/g, ''); if (!/^3\d{9}$/.test(tel) || !x.autoriza) return sale_({ ok: false, descarta: true });
      h.appendRow([x.id, Utilities.formatDate(hoy, 'America/Bogota', 'yyyy-MM-dd'), txt_(x.negocio, 60), "'" + tel, txt_(x.lugar, 40), 'Sí']);
    } else {
      if (['negocio', 'comprador', 'domiciliario', 'prueba'].indexOf(x.via) < 0 || !x.r) return sale_({ ok: false, descarta: true });
      var cab = columnas_(), fila = { id: x.id, fecha: hoy, camino: x.via, encuestador: txt_(x.origen, 30), segundos: Math.min(9999, Number(x.seg) || 0) };
      CAMPOS.forEach(function (q) { var v = x.r[q]; fila[q] = Array.isArray(v) ? v.slice(0, 9).map(function (y) { return txt_(y, 60); }).join(' | ') : txt_(v, q === 'caja' ? 300 : 80); });
      h.appendRow(cab.map(function (c1) { return fila[c1] == null ? '' : fila[c1]; }));
    }
    k.put(x.id, '1', 21600); return sale_({ ok: true });
  } finally { c.releaseLock(); }
}
/** Cuenta cada respuesta por camino. Se ejecuta desde el menú Wuaki de la hoja. */
function resumen() {
  var h = SpreadsheetApp.getActive().getSheetByName('Respuestas'), d = h.getDataRange().getValues(), cab = d.shift(), s = hoja_('Resumen', []), out = [['pregunta', 'respuesta', 'personas', '%']];
  ['negocio', 'comprador', 'domiciliario', 'prueba'].forEach(function (v) {
    var f = d.filter(function (r) { return r[2] === v; }); if (!f.length) return; out.push([v.toUpperCase(), 'encuestas', f.length, '']);
    CAMPOS.forEach(function (q) { var i = cab.indexOf(q), n = {}, t = 0; f.forEach(function (r) { var y = String(r[i] || ''); if (!y) return; t++; y.split(' | ').forEach(function (o) { n[o] = (n[o] || 0) + 1; }); }); Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).forEach(function (o) { out.push([q, o, n[o], n[o] / t]); }); });
  });
  s.clear(); s.getRange(1, 1, out.length, 4).setValues(out); s.getRange(1, 1, 1, 4).setFontWeight('bold'); s.getRange(1, 4, out.length, 1).setNumberFormat('0 %'); s.setFrozenRows(1);
}
