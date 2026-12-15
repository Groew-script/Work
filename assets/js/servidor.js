const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.resolve(__dirname, '..');
const MESSAGES_FILE = path.join(ROOT_DIR, 'mensagens.json');
const RECIPIENT_EMAIL = 'williammateta.dev@gmail.com';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

const BLOCKED_FILES = new Set([
  '.env',
  '.env.example',
  'servidor.js',
  'mensagens.json',
  'package.json',
  'package-lock.json',
]);

/**
 * Carrega variáveis de um ficheiro .env local (se existir) sem dependências externas.
 */
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function saveMessageLocally(entry) {
  let list = [];
  if (fs.existsSync(MESSAGES_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  list.push(entry);
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(list, null, 2), 'utf8');
}

async function trySendEmail(entry) {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) return false;

  let nodemailer;
  try {
    nodemailer = require('nodemailer');
  } catch {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: smtpUser, pass: smtpPass },
  });

  await transporter.sendMail({
    from: `"Portfólio WM.dev" <${smtpUser}>`,
    to: process.env.CONTACT_TO || RECIPIENT_EMAIL,
    replyTo: entry.email,
    subject: entry.subject || `Contacto via Portfólio — ${entry.name}`,
    text: `Nome: ${entry.name}\nEmail: ${entry.email}\n\nMensagem:\n${entry.message}`,
  });

  return true;
}

async function handleContact(req, res) {
  let payload;
  try {
    const raw = await readRequestBody(req);
    payload = JSON.parse(raw || '{}');
  } catch (err) {
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { ok: false, error: 'Mensagem demasiado grande.' });
    }
    return sendJson(res, 400, { ok: false, error: 'Formato JSON inválido.' });
  }

  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const subject = String(payload.subject || '').trim();
  const message = String(payload.message || '').trim();

  if (!name) {
    return sendJson(res, 400, { ok: false, error: 'Por favor, preenche o teu nome.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Por favor, insere um e-mail válido.' });
  }
  if (!message) {
    return sendJson(res, 400, { ok: false, error: 'Por favor, escreve a tua mensagem.' });
  }

  const entry = {
    id: Date.now(),
    name,
    email,
    subject: subject || `Contacto via Portfólio — ${name}`,
    message,
    createdAt: new Date().toISOString(),
  };

  saveMessageLocally(entry);

  let emailed = false;
  try {
    emailed = await trySendEmail(entry);
  } catch (err) {
    console.error('[SMTP] Falha ao enviar e-mail:', err.message);
  }

  console.log(`[Contacto] Nova mensagem de ${entry.name} <${entry.email}> (e-mail: ${emailed ? 'enviado' : 'guardado localmente'})`);
  return sendJson(res, 200, {
    ok: true,
    emailed,
    message: emailed
      ? 'Mensagem enviada com sucesso para o meu e-mail!'
      : 'Mensagem recebida e guardada com sucesso!',
  });
}

function serveStatic(req, res, urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  const relativePath = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const fullPath = path.normalize(path.join(ROOT_DIR, relativePath));

  // Bloqueia acesso fora da pasta e a ficheiros/pastas ocultas ou de servidor
  if (!fullPath.startsWith(ROOT_DIR + path.sep) || path.basename(fullPath).startsWith('.') || BLOCKED_FILES.has(path.basename(fullPath)) || relativePath.startsWith('api/')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Ficheiro não encontrado');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

loadEnvFile();

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (req.method === 'POST' && urlPath === '/api/contact') {
    return handleContact(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, req.url || '/');
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Método não permitido');
});

server.listen(PORT, () => {
  console.log(`Servidor do portfólio ativo em http://localhost:${PORT}`);
});
