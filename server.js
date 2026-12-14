const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

// Built-in Node.js SQLite (Node 22.5+) with JSON file fallback — ZERO npm install required
let dbMode = 'json-file';
let sqliteDb = null;
const jsonDbPath = path.join(__dirname, 'kmutt_assets_db.json');

try {
  const { DatabaseSync } = require('node:sqlite');
  sqliteDb = new DatabaseSync(path.join(__dirname, 'kmutt_assets.db'));
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS kmutt_inventory_state (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  dbMode = 'sqlite (built-in)';
} catch (_) {
  dbMode = 'json-file';
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.sql': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (pathname === '/api/v1/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, database: dbMode, timestamp: new Date().toISOString() });
  }

  if (pathname === '/api/v1/sync' && req.method === 'GET') {
    try {
      if (sqliteDb) {
        const row = sqliteDb.prepare('SELECT payload, updated_at FROM kmutt_inventory_state WHERE id = ?').get('main');
        if (!row) return sendJson(res, 404, { error: 'No saved state yet' });
        const data = JSON.parse(row.payload);
        data.updated_at = row.updated_at;
        return sendJson(res, 200, data);
      }
      if (!fs.existsSync(jsonDbPath)) return sendJson(res, 404, { error: 'No saved state yet' });
      const data = JSON.parse(fs.readFileSync(jsonDbPath, 'utf8'));
      return sendJson(res, 200, data);
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/v1/sync' && req.method === 'POST') {
    try {
      const raw = await readRequestBody(req);
      const body = JSON.parse(raw || '{}');
      if (!body || !Array.isArray(body.assets) || !body.rooms) {
        return sendJson(res, 400, { error: 'Invalid inventory payload' });
      }
      const now = new Date().toISOString();
      if (sqliteDb) {
        sqliteDb.prepare(`
          INSERT INTO kmutt_inventory_state (id, payload, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at
        `).run('main', JSON.stringify(body), now);
      } else {
        body.updated_at = now;
        fs.writeFileSync(jsonDbPath, JSON.stringify(body, null, 2), 'utf8');
      }
      return sendJson(res, 200, { ok: true, database: dbMode, updated_at: now, asset_count: body.assets.length });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Serve static files (default: index.html)
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.join(__dirname, path.normalize(safePath).replace(/^(\.\.[/\\])+/, ''));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    return fs.createReadStream(filePath).pipe(res);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log('====================================================');
  console.log(`KMUTT Asset Inventory Server is running!`);
  console.log(`Open in browser : http://localhost:${PORT}`);
  console.log(`Database mode   : ${dbMode}`);
  console.log(`Sync API URL    : http://localhost:${PORT}/api/v1/sync`);
  console.log('====================================================');
});
