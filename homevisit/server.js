// GP Home Visit marketplace - prototype. Zero dependencies: `node server.js`
// In-memory store. Node is single-threaded, so the accept step is atomic here;
// in production use a conditional UPDATE (see CONCEPT.md).

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const CFG = {
  baseFee: 60,            // GBP, flat call-out
  perKm: 3,               // GBP per km from GP to patient
  broadcastRadiusKm: 8,   // only GPs this close hear about the visit
  urgencyMult: { routine: 1.0, same_day: 1.3, urgent: 1.7 },   // RESPONSE tier: set by the triaging clinician, never bought
  responseMins: { routine: 1440, same_day: 360, urgent: 120 },  // target time to visit
  serviceMult: { anp: 0.8, gp: 1.0, extended: 1.5 },            // SERVICE level: a genuine choice (grade / longer slot)
  platformFeeCap: 25,     // GBP: percentage fee never exceeds this per visit
  escalateEverySec: 120,  // no taker -> raise the offer
  escalateStep: 0.10,     // +10% each time
  maxEscalations: 4,
  maxMultiplier: 2.5,     // hard cap on total uplift (fairness / regulation)
  platformFeePct: 0.12,
  expireAfterSec: 20 * 60,
};

// ---- state ---------------------------------------------------------------
const gps = new Map();       // id -> {id,name,lat,lon,online,res:Set}
const requests = new Map();  // id -> request
const reqStreams = new Map(); // requestId -> Set<res>

// ---- helpers -------------------------------------------------------------
function km(a, b) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Red-flag screen: these must never enter a marketplace. Real version = clinician-led triage.
const RED_FLAGS = /chest pain|not breathing|can'?t breathe|unconscious|unresponsive|stroke|seizure|severe bleeding|anaphylaxis|overdose|suicid/i;

function isNight(d) { const h = d.getHours(); return h >= 22 || h < 7; }

function suggestPrice({ distanceKm, urgency, service = 'gp', now = new Date(), onlineGps, openRequests, escalations = 0 }) {
  const base = CFG.baseFee + CFG.perKm * distanceKm;
  const timeMult = isNight(now) ? 1.4 : (now.getDay() === 0 || now.getDay() === 6 ? 1.2 : 1.0);
  const ratio = openRequests / Math.max(1, onlineGps);          // demand / supply
  const surge = Math.min(1.5, 1 + 0.25 * Math.max(0, ratio - 1)); // only bites when demand > supply
  const esc = 1 + CFG.escalateStep * escalations;
  let mult = CFG.urgencyMult[urgency] * CFG.serviceMult[service] * timeMult * surge * esc;
  mult = Math.min(mult, CFG.maxMultiplier);
  const price = Math.round(base * mult / 5) * 5;                 // round to nearest GBP 5
  return { price, breakdown: { base: +base.toFixed(2), urgency: CFG.urgencyMult[urgency], service: CFG.serviceMult[service], time: timeMult, surge: +surge.toFixed(2), escalation: +esc.toFixed(2), cappedAt: CFG.maxMultiplier } };
}

// Percentage fee taken from the GP side, capped per visit.
function platformFee(price) { return Math.min(Math.round(price * CFG.platformFeePct), CFG.platformFeeCap); }

// An ANP can take 'anp' visits only; a GP can take any visit.
function eligible(g, r) { return g.grade === 'gp' || (g.grade === 'anp' && r.service === 'anp'); }

function publicReq(r) {
  const { gpOffers, ...rest } = r; return rest;
}

function sse(res, event, data) { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }

function openRequests() { return [...requests.values()].filter(r => r.status === 'open'); }

function broadcast(r, event = 'new_request') {
  let sent = 0;
  for (const g of gps.values()) {
    if (!g.online || !eligible(g, r)) continue;
    const d = km(g, r.location);
    if (d > CFG.broadcastRadiusKm) continue;
    const { price } = suggestPrice({ distanceKm: d, urgency: r.urgency, service: r.service, onlineGps: onlineCount(), openRequests: openRequests().length, escalations: r.escalations });
    for (const res of g.res) sse(res, event, { ...publicReq(r), distanceKm: +d.toFixed(1), offer: price, gpFee: price - platformFee(price), platformFee: platformFee(price) });
    sent++; // in range + on duty (production: push notification, not just open SSE)
  }
  return sent;
}

function onlineCount() { return [...gps.values()].filter(g => g.online).length; }

function notifyRequester(r, event) {
  for (const res of reqStreams.get(r.id) || []) sse(res, event, publicReq(r));
}

// ---- escalation / expiry loop -------------------------------------------
setInterval(() => {
  const now = Date.now();
  for (const r of openRequests()) {
    if (now - r.createdAt > CFG.expireAfterSec * 1000) {
      r.status = 'expired'; notifyRequester(r, 'expired');
      for (const g of gps.values()) for (const res of g.res) sse(res, 'withdrawn', { id: r.id });
      continue;
    }
    if (r.escalations < CFG.maxEscalations && now - r.lastBroadcast > CFG.escalateEverySec * 1000) {
      r.escalations++; r.lastBroadcast = now;
      const q = suggestPrice({ distanceKm: 0, urgency: r.urgency, service: r.service, onlineGps: onlineCount(), openRequests: openRequests().length, escalations: r.escalations });
      r.suggestedPrice = q.price; // headline (distance-free) price shown to requester
      notifyRequester(r, 'escalated');
      broadcast(r, 'price_update');
    }
  }
}, 5000).unref();

// ---- HTTP ----------------------------------------------------------------
function body(req) {
  return new Promise((ok, bad) => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 1e5) req.destroy(); });
    req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { bad(e); } });
  });
}
function json(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); }
function openStream(res) {
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
  res.write(': connected\n\n');
  const ka = setInterval(() => res.write(': ka\n\n'), 20000); res.on('close', () => clearInterval(ka));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    // static
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
      return res.writeHead(200, { 'content-type': 'text/html' }), res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
    }

    // GP signs on
    if (req.method === 'POST' && p === '/api/gp/login') {
      const b = await body(req);
      if (!b.name || typeof b.lat !== 'number' || typeof b.lon !== 'number') return json(res, 400, { error: 'name, lat, lon required' });
      const id = crypto.randomUUID();
      gps.set(id, { id, name: b.name, grade: b.grade === 'anp' ? 'anp' : 'gp', lat: b.lat, lon: b.lon, online: true, res: new Set() });
      return json(res, 201, { id });
    }
    let m;
    // GP live feed
    if (req.method === 'GET' && (m = p.match(/^\/api\/gp\/([\w-]+)\/stream$/))) {
      const g = gps.get(m[1]); if (!g) return json(res, 404, { error: 'unknown gp' });
      openStream(res); g.res.add(res); res.on('close', () => g.res.delete(res));
      // replay currently open jobs in range
      for (const r of openRequests()) {
        if (!eligible(g, r)) continue;
        const d = km(g, r.location); if (d > CFG.broadcastRadiusKm) continue;
        const { price } = suggestPrice({ distanceKm: d, urgency: r.urgency, service: r.service, onlineGps: onlineCount(), openRequests: openRequests().length, escalations: r.escalations });
        sse(res, 'new_request', { ...publicReq(r), distanceKm: +d.toFixed(1), offer: price, gpFee: price - platformFee(price), platformFee: platformFee(price) });
      }
      return;
    }
    // go on/off duty
    if (req.method === 'POST' && (m = p.match(/^\/api\/gp\/([\w-]+)\/status$/))) {
      const g = gps.get(m[1]); if (!g) return json(res, 404, { error: 'unknown gp' });
      g.online = !!(await body(req)).online; return json(res, 200, { online: g.online });
    }

    // practice / triage clinician creates a request
    if (req.method === 'POST' && p === '/api/requests') {
      const b = await body(req);
      if (!b.location || typeof b.location.lat !== 'number' || typeof b.location.lon !== 'number') return json(res, 400, { error: 'location{lat,lon} required' });
      if (!CFG.urgencyMult[b.urgency]) return json(res, 400, { error: 'urgency must be routine|same_day|urgent' });
      if (RED_FLAGS.test(`${b.complaint || ''} ${b.notes || ''}`)) {
        return json(res, 422, { error: 'RED_FLAG', message: 'Possible emergency - call 999. This request has not been broadcast.' });
      }
      const service = b.service || 'gp';
      if (!CFG.serviceMult[service]) return json(res, 400, { error: 'service must be anp|gp|extended' });
      const nOnline = onlineCount();
      const q = suggestPrice({ distanceKm: 0, urgency: b.urgency, service, onlineGps: nOnline, openRequests: openRequests().length + 1 });
      const r = {
        id: crypto.randomUUID(), status: 'open', createdAt: Date.now(), lastBroadcast: Date.now(), escalations: 0,
        urgency: b.urgency, service, respondWithinMins: CFG.responseMins[b.urgency], complaint: String(b.complaint || '').slice(0, 200), // NO patient name/NHS no. until accepted
        area: String(b.area || '').slice(0, 40), location: b.location, requestedBy: String(b.requestedBy || 'practice').slice(0, 60),
        suggestedPrice: q.price, priceBreakdown: q.breakdown,
      };
      requests.set(r.id, r);
      r.notified = broadcast(r);
      return json(res, 201, publicReq(r));
    }
    if (req.method === 'GET' && p === '/api/requests') return json(res, 200, [...requests.values()].map(publicReq));
    if (req.method === 'GET' && (m = p.match(/^\/api\/requests\/([\w-]+)\/stream$/))) {
      const r = requests.get(m[1]); if (!r) return json(res, 404, { error: 'not found' });
      openStream(res);
      if (!reqStreams.has(r.id)) reqStreams.set(r.id, new Set());
      reqStreams.get(r.id).add(res); res.on('close', () => reqStreams.get(r.id).delete(res));
      sse(res, 'state', publicReq(r)); return;
    }

    // GP accepts - first valid accept wins
    if (req.method === 'POST' && (m = p.match(/^\/api\/requests\/([\w-]+)\/accept$/))) {
      const r = requests.get(m[1]); const b = await body(req); const g = gps.get(b.gpId);
      if (!r) return json(res, 404, { error: 'not found' });
      if (!g || !g.online) return json(res, 403, { error: 'GP not on duty' });
      if (!eligible(g, r)) return json(res, 403, { error: 'not eligible for this service level' });
      if (r.status !== 'open') return json(res, 409, { error: 'TAKEN', message: `Already ${r.status}` });
      const d = km(g, r.location);
      if (d > CFG.broadcastRadiusKm) return json(res, 403, { error: 'out of range' });
      const { price } = suggestPrice({ distanceKm: d, urgency: r.urgency, service: r.service, onlineGps: onlineCount(), openRequests: openRequests().length, escalations: r.escalations });
      r.status = 'accepted'; r.acceptedBy = { id: g.id, name: g.name }; r.agreedPrice = price;
      r.gpFee = price - platformFee(price); r.platformFee = platformFee(price); r.acceptedAt = Date.now();
      // tell everyone else it's gone, tell requester who is coming
      for (const o of gps.values()) if (o.id !== g.id) for (const s of o.res) sse(s, 'withdrawn', { id: r.id });
      notifyRequester(r, 'accepted');
      return json(res, 200, { ...publicReq(r), distanceKm: +d.toFixed(1) });
    }

    json(res, 404, { error: 'not found' });
  } catch (e) { json(res, 500, { error: e.message }); }
});

if (require.main === module) server.listen(PORT, () => console.log(`Home visit prototype on http://localhost:${PORT}`));
module.exports = { server, suggestPrice, platformFee, km, CFG };
