const http = require('http');
const W = 'https://kickoff-alerts.kickoff-beshoy.workers.dev';
const send = (res, code, body, type) => { res.writeHead(code, { 'content-type': type || 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' }); res.end(body); };
http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/' || u.pathname === '/ping') {
      let w = 'not reached';
      try { const r = await fetch(W + '/fx?p=' + encodeURIComponent('/status'), { signal: AbortSignal.timeout(15000) }); w = 'reached (answered ' + r.status + ', 403 is expected without the app key)'; } catch (e) { w = 'FAILED: ' + e.message; }
      return send(res, 200, '<html><body style="font-family:sans-serif;font-size:22px;padding:24px"><h2>Kickoff relay OK</h2><p>This page is loading from the relay host.</p><p>Worker: ' + w + '</p></body></html>', 'text/html; charset=utf-8');
    }
    if (u.pathname === '/fx' || u.pathname === '/register') {
      const chunks = []; for await (const c of req) chunks.push(c);
      const body = Buffer.concat(chunks);
      const h = { 'x-key': req.headers['x-key'] || '', 'content-type': req.headers['content-type'] || 'application/json' };
      const r = await fetch(W + u.pathname + u.search, { method: req.method, headers: h, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body, signal: AbortSignal.timeout(25000) });
      return send(res, r.status, Buffer.from(await r.arrayBuffer()), r.headers.get('content-type') || 'application/json');
    }
    send(res, 404, 'not found');
  } catch (e) { send(res, 502, 'relay error'); }
}).listen(process.env.PORT || 10000);
