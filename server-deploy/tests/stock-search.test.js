'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

async function search(query) {
  const root = path.join(__dirname, '..');
  const calls = [];
  const fakeMysql = { createPool: () => ({ query: (sql, params, callback) => {
    calls.push({ sql, params: Array.from(params) });
    callback(null, sql.includes('COUNT(*)') ? [{ total: 0 }] : []);
  } }) };
  const sandbox = {
    require: name => name === 'mysql' ? fakeMysql : name === './scale-barcode' ? require('../scale-barcode') : require(name),
    module: { exports: {} }, __dirname: root, process, console, Buffer, setTimeout, clearTimeout
  };
  const source = fs.readFileSync(path.join(root, 'server.js'), 'utf8').replace(/startServer\(\);\s*$/, 'module.exports = app;');
  vm.runInNewContext(source, sandbox, { filename: 'server.js' });
  const handler = sandbox.module.exports._router.stack.find(layer => layer.route && layer.route.path === '/api/barang' && layer.route.methods.get).route.stack[0].handle;
  let status = 200;
  let body;
  await handler({ query }, { status(value) { status = value; return this; }, json(value) { body = value; return this; } });
  return { calls, body, status };
}

test('search combines words across product, group and supplier with filters and pagination', async () => {
  const { calls, body } = await search({ search: 'mangga lokal', filterKdKel: 'BU', page: '2', limit: '20' });
  assert.equal(body.success, true);
  for (const { sql, params } of calls) {
    assert.match(sql, /s\.ScalePLU LIKE \?/);
    assert.match(sql, /k\.NMKEL LIKE \?/);
    assert.match(sql, /supplier\.NmSupp LIKE \?/);
    assert.match(sql, /s\.KdKel = \?/);
    assert.equal(params.filter(value => value === '%mangga%').length, 12);
    assert.equal(params.filter(value => value === '%lokal%').length, 12);
    assert.ok(params.includes('BU'));
  }
  assert.deepEqual(calls[1].params.slice(-2), [20, 20]);
});

test('numeric search matches prices and stock and escapes wildcard characters', async () => {
  const { calls } = await search({ search: '20.000' });
  assert.match(calls[0].sql, /s\.HJual = \?/);
  assert.equal(calls[0].params.filter(value => value === 20000).length, 4);
  assert.match(calls[0].sql, /ROUND\(CASE WHEN s\.HBeli/);
  const special = await search({ search: 'a%_b' });
  assert.equal(special.calls[0].params[0], '%a\\%\\_b%');
});

test('legacy filters remain supported without a global search', async () => {
  const { calls } = await search({ searchName: 'apel', searchBarcode: '123', filterStokMin: '0' });
  assert.match(calls[0].sql, /s\.Nmbar LIKE \?/);
  assert.match(calls[0].sql, /s\.Barcode LIKE \?/);
  assert.deepEqual(calls[0].params, ['%apel%', '%123%', 0]);
});

test('rejects excessively long searches instead of ignoring input', async () => {
  const result = await search({ search: 'x'.repeat(101) });
  assert.equal(result.status, 400);
  assert.equal(result.calls.length, 0);
});
