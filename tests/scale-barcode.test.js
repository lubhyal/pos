'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { decodeScaleBarcode } = require('../scale-barcode');

test('decodes the configured label and preserves PLU zeros', () => {
  assert.deepEqual(decodeScaleBarcode('2000041027002'), { plu: '00041', qty: 2.7 });
  assert.equal(decodeScaleBarcode('2000041000012').qty, 0.001);
  assert.equal(decodeScaleBarcode('2000041999996').qty, 99.999);
});

test('rejects invalid check digits, zero weights and other formats', () => {
  assert.throws(() => decodeScaleBarcode('2000041027003'), /pemeriksa/);
  assert.throws(() => decodeScaleBarcode('2000041000005'), /berat/i);
  assert.throws(() => decodeScaleBarcode('2100041027001'), /format/i);
});

function route(queryResult, routePath = '/api/scan-timbangan', method = 'get') {
  const root = path.join(__dirname, '..');
  const source = fs.readFileSync(path.join(root, 'server.js'), 'utf8').replace(/startServer\(\);\s*$/, 'module.exports = app;');
  const fakeMysql = { createPool: () => ({ query: (sql, params, callback) => {
    try { callback(null, queryResult(sql, params)); } catch (err) { callback(err); }
  } }) };
  const sandbox = {
    require: name => name === 'mysql' ? fakeMysql : name === './scale-barcode' ? require('../scale-barcode') : require(name),
    module: { exports: {} }, __dirname: root, process, console, Buffer, setTimeout, clearTimeout
  };
  vm.runInNewContext(source, sandbox, { filename: 'server.js' });
  return sandbox.module.exports._router.stack.find(layer => layer.route && layer.route.path === routePath && layer.route.methods[method]).route.stack[0].handle;
}

async function call(handler, req) {
  let status = 200;
  let body;
  await handler(req, {
    status(code) { status = code; return this; },
    json(value) { body = value; return this; }
  });
  return { status, body };
}

function scan(handler, barcode) { return call(handler, { query: { barcode } }); }

test('looks up the exact PLU and returns weight in kilograms', async () => {
  const handler = route((sql, params) => {
    if (sql.includes('s.Barcode = ?')) return [];
    assert.equal(params[0], '00041');
    return [{ KdBar: 'M01', SatKecil: 'KG', HJual: 20000 }];
  });
  const result = await scan(handler, '2000041027002');
  assert.equal(result.status, 200);
  assert.equal(result.body.data.KdBar, 'M01');
  assert.equal(result.body.qty, 2.7);
});

test('does not silently sell an unknown PLU or a non-kilogram item', async () => {
  for (const items of [[], [{ KdBar: 'M01', SatKecil: 'PCS' }]]) {
    const handler = route(sql => sql.includes('s.Barcode = ?') ? [] : items);
    const result = await scan(handler, '2000041027002');
    assert.equal(result.body.success, false);
    assert.ok([400, 404].includes(result.status));
  }
});

test('rejects invalid check digits before looking up the PLU', async () => {
  const handler = route(sql => {
    assert.match(sql, /s\.Barcode = \?/);
    return [];
  });
  const result = await scan(handler, '2000041027003');
  assert.equal(result.status, 400);
  assert.match(result.body.message, /pemeriksa/);
});

test('keeps an exact ordinary barcode as one item', async () => {
  const handler = route(sql => {
    assert.match(sql, /s\.Barcode = \?/);
    return [{ KdBar: 'REGULAR', SatKecil: 'PCS' }];
  });
  const result = await scan(handler, '2000041027002');
  assert.equal(result.body.data.KdBar, 'REGULAR');
  assert.equal(result.body.qty, 1);
});

test('registers a normalized PLU without replacing the ordinary barcode', async () => {
  let inserted;
  const handler = route((sql, params) => {
    if (sql.includes('INSERT INTO stock')) { inserted = params; return {}; }
    return [];
  }, '/api/barang', 'post');
  const result = await call(handler, { body: { KdBar: 'M01', Barcode: '12345', ScalePLU: '0041', KdKel: 'UM', Nmbar: 'Mangga', SatKecil: 'KG' } });
  assert.equal(result.status, 200);
  assert.deepEqual(Array.from(inserted.slice(0, 3)), ['M01', '12345', '00041']);
});

test('rejects duplicate PLUs and mismatched units', async () => {
  const handler = route(sql => sql.includes('WHERE ScalePLU') ? [{ KdBar: 'M02', Nmbar: 'Lain' }] : [], '/api/barang', 'post');
  const product = { KdBar: 'M01', ScalePLU: '41', KdKel: 'UM', Nmbar: 'Mangga', SatKecil: 'KG' };
  assert.equal((await call(handler, { body: product })).status, 409);
  assert.equal((await call(handler, { body: { ...product, SatKecil: 'PCS' } })).status, 400);
});

test('updates from older callers preserve the existing PLU', async () => {
  let updated;
  const handler = route((sql, params) => {
    if (sql.includes('SELECT KdBar, KdKel, ScalePLU')) return [{ KdBar: 'M01', KdKel: 'UM', ScalePLU: '00041' }];
    if (sql.includes('UPDATE stock')) { updated = params; return {}; }
    return [];
  }, '/api/barang/:kdBar', 'put');
  const result = await call(handler, { params: { kdBar: 'M01' }, body: { KdKel: 'UM', Nmbar: 'Mangga', SatKecil: 'KG' } });
  assert.equal(result.status, 200);
  assert.equal(updated[2], '00041');
});
