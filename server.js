import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const RATE_LIMIT = 50;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_RATE_KEYS = 5000;

const rateBuckets = new Map();

function pruneRateBuckets(now) {
  const cutoff = now - RATE_WINDOW_MS;
  for (const [key, timestamps] of rateBuckets) {
    const active = timestamps.filter((t) => t > cutoff);
    if (active.length === 0) {
      rateBuckets.delete(key);
    } else if (active.length !== timestamps.length) {
      rateBuckets.set(key, active);
    }
  }
}

function field(data, key) {
  const value = data[key];
  return typeof value === 'string' ? value.trim() : '';
}

function oneLine(text) {
  return text.replace(/[\r\n\t]+/g, ' ').trim();
}

function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.post(
    '/contact.php',
    express.json({ limit: '20kb' }),
    async (req, res) => {
      const contentType = req.headers['content-type'] ?? '';
      const mediaType = contentType.split(';')[0].trim().toLowerCase();
      if (mediaType !== 'application/json') {
        res.status(415).json({ success: false });
        return;
      }

      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        res.status(400).json({ success: false });
        return;
      }

      const now = Date.now();
      const ip = req.ip || 'unknown';
      if (rateBuckets.size >= MAX_RATE_KEYS) {
        pruneRateBuckets(now);
      }
      if (!rateBuckets.has(ip) && rateBuckets.size >= MAX_RATE_KEYS) {
        res.status(429).json({ success: false });
        return;
      }
      const recent = (rateBuckets.get(ip) ?? []).filter(
        (t) => t > now - RATE_WINDOW_MS
      );
      if (recent.length >= RATE_LIMIT) {
        rateBuckets.set(ip, recent);
        res.status(429).json({ success: false });
        return;
      }
      recent.push(now);
      rateBuckets.set(ip, recent);

      const data = req.body;

      // Honeypot spam trap
      if (field(data, 'website') !== '') {
        res.status(200).json({ success: true });
        return;
      }

      const name = oneLine(field(data, 'name'));
      const company = oneLine(field(data, 'company'));
      const phone = oneLine(field(data, 'phone'));
      const email = oneLine(field(data, 'email'));
      const service = oneLine(field(data, 'service'));
      const message = field(data, 'message');

      if (!name || Buffer.byteLength(name, 'utf8') > 320) {
        res.status(422).json({ success: false });
        return;
      }
      if (!/^[0-9+ \-]{7,20}$/.test(phone)) {
        res.status(422).json({ success: false });
        return;
      }
      if (!message || Buffer.byteLength(message, 'utf8') > 8000) {
        res.status(422).json({ success: false });
        return;
      }
      if (
        Buffer.byteLength(company, 'utf8') > 400 ||
        Buffer.byteLength(service, 'utf8') > 100
      ) {
        res.status(422).json({ success: false });
        return;
      }
      if (email && !isValidEmail(email)) {
        res.status(422).json({ success: false });
        return;
      }

      const apiKey = process.env.BREVO_API_KEY?.trim();
      const sender = process.env.BREVO_SENDER?.trim();
      const toEmail = process.env.CONTACT_TO_EMAIL?.trim();

      if (!apiKey || !sender || !toEmail || !isValidEmail(sender) || !isValidEmail(toEmail)) {
        res.status(500).json({ success: false });
        return;
      }

      const body =
        `Name: ${name}\nCompany: ${company}\nPhone: ${phone}\n` +
        `Email: ${email}\nService: ${service}\n\nMessage:\n${message}\n`;

      const mail = {
        sender: { name: 'Water Bird Website', email: sender },
        to: [{ email: toEmail }],
        subject: 'New website enquiry',
        textContent: body,
      };
      if (email) {
        mail.replyTo = { email };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(mail),
          signal: controller.signal,
        });
        const sent = brevoRes.status === 201;
        res.status(sent ? 200 : 500).json({ success: sent });
      } catch {
        res.status(500).json({ success: false });
      } finally {
        clearTimeout(timeout);
      }
    }
  );

  // Handle body-parser JSON errors for /contact.php
  app.use((err, _req, res, next) => {
    if (err && (err.type === 'entity.too.large' || err.status === 413)) {
      res.status(413).json({ success: false });
      return;
    }
    if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
      res.status(400).json({ success: false });
      return;
    }
    next(err);
  });

  app.all('/contact.php', (_req, res) => {
    res.status(405).json({ success: false });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { dotfiles: 'ignore' }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Water Bird server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
