const nodemailer = require('nodemailer');

const RECIPIENT_EMAIL = 'williammateta.dev@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    return Promise.resolve(JSON.parse(req.body || '{}'));
  }

  return new Promise((resolve, reject) => {
    let total = 0;
    const maxBytes = 64 * 1024;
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

    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { ok: false, error: 'Método não permitido.' });
  }

  let payload;
  try {
    payload = await parseBody(req);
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
  if (!EMAIL_REGEX.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Por favor, insere um e-mail válido.' });
  }
  if (!message) {
    return sendJson(res, 400, { ok: false, error: 'Por favor, escreve a tua mensagem.' });
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Serviço de e-mail não configurado no servidor.',
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Portfólio WM.dev" <${smtpUser}>`,
      to: process.env.CONTACT_TO || RECIPIENT_EMAIL,
      replyTo: email,
      subject: subject || `Contacto via Portfólio — ${name}`,
      text: `Nome: ${name}\nEmail: ${email}\n\nMensagem:\n${message}`,
    });

    return sendJson(res, 200, {
      ok: true,
      emailed: true,
      message: 'Mensagem enviada com sucesso para o meu e-mail!',
    });
  } catch (err) {
    console.error('[SMTP] Falha ao enviar e-mail:', err.message);
    return sendJson(res, 500, {
      ok: false,
      error: 'Não foi possível enviar o e-mail neste momento. Tenta novamente mais tarde.',
    });
  }
};
