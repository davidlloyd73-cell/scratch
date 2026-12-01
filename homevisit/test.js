// End-to-end smoke test: `node test.js`
const assert = require('assert');
const { server, suggestPrice, platformFee, CFG } = require('./server');

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const post = (p, b) => fetch(base + p, { method: 'POST', body: JSON.stringify(b) }).then(async r => ({ s: r.status, j: await r.json() }));

  // pricing sanity
  const noon = new Date('2026-12-02T12:00:00'), night = new Date('2026-12-02T23:30:00');
  const a = suggestPrice({ distanceKm: 5, urgency: 'routine', now: noon, onlineGps: 3, openRequests: 1 });
  const b = suggestPrice({ distanceKm: 5, urgency: 'urgent', now: night, onlineGps: 3, openRequests: 1 });
  assert(b.price > a.price, 'urgent night costs more');
  const capped = suggestPrice({ distanceKm: 5, urgency: 'urgent', now: night, onlineGps: 1, openRequests: 10, escalations: 4 });
  assert(capped.breakdown.cappedAt === 2.5 && capped.price <= Math.round(75 * 2.5 / 5) * 5, 'cap holds');

  // red flag never broadcast
  const rf = await post('/api/requests', { location: { lat: 51.58, lon: -0.33 }, urgency: 'urgent', complaint: 'crushing chest pain' });
  assert.equal(rf.s, 422);

  // two GPs, one in range, one far away
  const g1 = (await post('/api/gp/login', { name: 'Near', lat: 51.579, lon: -0.334 })).j.id;
  const g2 = (await post('/api/gp/login', { name: 'Also near', lat: 51.585, lon: -0.340 })).j.id;
  const far = (await post('/api/gp/login', { name: 'Far', lat: 52.5, lon: -1.9 })).j.id;

  const r = await post('/api/requests', { location: { lat: 51.5927, lon: -0.3811 }, urgency: 'same_day', complaint: 'UTI, frail', area: 'Pinner' });
  assert.equal(r.s, 201); assert.equal(r.j.notified, 2, 'far GP not notified');

  // race: both accept at once, exactly one wins
  const [x, y] = await Promise.all([post(`/api/requests/${r.j.id}/accept`, { gpId: g1 }), post(`/api/requests/${r.j.id}/accept`, { gpId: g2 })]);
  assert.deepStrictEqual([x.s, y.s].sort(), [200, 409]);
  const lose = await post(`/api/requests/${r.j.id}/accept`, { gpId: far });
  assert.equal(lose.s, 409);

  // service levels: ANP < GP < extended slot, same urgency
  const sv = s => suggestPrice({ distanceKm: 4, urgency: 'same_day', service: s, now: noon, onlineGps: 3, openRequests: 1 }).price;
  assert(sv('anp') < sv('gp') && sv('gp') < sv('extended'), 'service tiers ordered');

  // percentage fee is capped per visit
  assert.equal(platformFee(100), 12);
  assert.equal(platformFee(1000), CFG.platformFeeCap);

  // an ANP is not offered, and cannot accept, a GP-level visit
  const anp = (await post('/api/gp/login', { name: 'ANP', grade: 'anp', lat: 51.58, lon: -0.335 })).j.id;
  const r2 = await post('/api/requests', { location: { lat: 51.5927, lon: -0.3811 }, urgency: 'routine', complaint: 'leg ulcer dressing', service: 'gp' });
  assert.equal((await post(`/api/requests/${r2.j.id}/accept`, { gpId: anp })).s, 403);
  const r3 = await post('/api/requests', { location: { lat: 51.5927, lon: -0.3811 }, urgency: 'routine', complaint: 'leg ulcer dressing', service: 'anp' });
  assert.equal((await post(`/api/requests/${r3.j.id}/accept`, { gpId: anp })).s, 200);

  console.log('all checks passed; winner paid', (x.s === 200 ? x : y).j.gpFee, 'GBP net');
  server.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
