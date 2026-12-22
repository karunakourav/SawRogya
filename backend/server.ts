import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});


// Ephemeral in-memory fallback when SESSION_SECRET is not set in environment
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const DATA_DIR = process.env.VERCEL
  ? path.resolve('/tmp', 'swarogya-data')
  : path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'swarogya_store.json');


interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface StoreShape {
  users: StoredUser[];
  states: Record<string, unknown>;
}

function ensureStore(): StoreShape {
  if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const empty: StoreShape = { users: [], states: {} };
    fs.writeFileSync(STORE_FILE, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      states: parsed.states && typeof parsed.states === 'object' ? parsed.states : {},
    };
  } catch {
    return { users: [], states: {} };
  }
}

function saveStore(store: StoreShape) {
  if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(password: string, stored: string): Promise<boolean> {
  return new Promise((resolve) => {
    const [salt, keyHex] = stored.split(':');
    if (!salt || !keyHex) return resolve(false);
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return resolve(false);
      const keyBuf = Buffer.from(keyHex, 'hex');
      if (keyBuf.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(keyBuf, derivedKey));
    });
  });
}

interface TokenPayload {
  uid: string;
  email: string;
  name: string;
  exp: number;
}

function signToken(user: { id: string; email: string; name: string }): string {
  const payload: TokenPayload = {
    uid: user.id,
    email: user.email,
    name: user.name,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.uid || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends express.Request {
  authUser?: TokenPayload;
}

function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  req.authUser = payload;
  next();
}

function optionalAuth(req: AuthedRequest, _res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      req.authUser = payload;
    }
  }
  next();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isNonRetryable =
        msg === 'MISSING_GEMINI_API_KEY' ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('403') ||
        msg.includes('400') ||
        msg.includes('404') ||
        msg.includes('NOT_FOUND');
      if (isNonRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function parseModelJson<T extends Record<string, unknown>>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (!cleaned) return null;

  // Strip optional markdown code fences
  const fenceMatch = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function handleGeminiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (message === 'MISSING_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Please check your key in Settings > Secrets.',
    });
  }
  if (
    message.includes('PERMISSION_DENIED') ||
    message.includes('403') ||
    message.includes('API_KEY_INVALID')
  ) {
    return res.status(403).json({
      error: 'API key permission error. Please verify your Gemini API key in Settings > Secrets.',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return res.status(429).json({
      error: 'Rate limit reached momentarily. Please wait a few seconds and try again.',
    });
  }
  if (message.includes('NOT_FOUND') || message.includes('404')) {
    console.error('Gemini model not found error:', err);
    return res.status(502).json({
      error: 'AI model configuration error. Please try again in a moment.',
    });
  }
  console.error('Gemini API error:', err);
  return res.status(500).json({
    error: 'Unable to reach Hitaishi AI Coach right now. Please try again.',
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'swarogya-api' });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const store = ensureStore();
    if (store.users.some((u) => u.email === email)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const passwordHash = await hashPassword(password);
    const newUser: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    saveStore(store);

    const token = signToken(newUser);
    return res.status(201).json({
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const store = ensureStore();
    const user = store.users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.post('/api/auth/demo', (_req, res) => {
  const store = ensureStore();
  let demoUser = store.users.find((u) => u.email === 'member@swarogya.app');
  if (!demoUser) {
    demoUser = {
      id: 'usr_swarogya_member',
      name: 'Aarav Wellness',
      email: 'member@swarogya.app',
      passwordHash: '',
      createdAt: new Date().toISOString(),
    };
    store.users.push(demoUser);
    saveStore(store);
  }
  const token = signToken(demoUser);
  return res.json({
    token,
    user: { id: demoUser.id, name: demoUser.name, email: demoUser.email },
  });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  const user = req.authUser!;
  res.json({ user: { id: user.uid, name: user.name, email: user.email } });
});

// Per-user wellness state sync
app.get('/api/user/state', requireAuth, (req: AuthedRequest, res) => {
  const store = ensureStore();
  const saved = store.states[req.authUser!.uid] ?? null;
  res.json({ state: saved });
});

app.put('/api/user/state', requireAuth, (req: AuthedRequest, res) => {
  const incomingState = req.body?.state;
  if (!incomingState || typeof incomingState !== 'object') {
    return res.status(400).json({ error: 'Invalid state payload.' });
  }
  const store = ensureStore();
  store.states[req.authUser!.uid] = incomingState;
  saveStore(store);
  res.json({ ok: true });
});

// Hitaishi AI Coach chat endpoint
app.post('/api/chat', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const { messages = [], profile = {}, telemetry = {}, language = 'en' } = req.body ?? {};
    const ai = getGeminiClient();

    const missingFields: string[] = [];
    if (!profile.age) missingFields.push('age');
    if (!profile.weightKg) missingFields.push('weight (kg)');
    if (!profile.gender) missingFields.push('gender');
    if (!profile.goal) missingFields.push('current health goal');

    const languageDirective =
      language === 'hi'
        ? 'Strictly respond in natural, clear, respectful Hindi using Devanagari script (हिन्दी). Use friendly wellness terms in Hindi.'
        : language === 'hinglish'
          ? 'Respond warmly in natural Hinglish (conversational Hindi written in Roman script mixed with simple English fitness terms).'
          : 'Respond in clear, warm English (unless the user explicitly writes in Hindi/Hinglish, in which case match their language).';

    const systemInstruction = `You are Hitaishi (हितैषी), SwaRogya's empathetic, knowledgeable holistic fitness, yoga, nutrition, and wellness coach. Always introduce or refer to yourself as Hitaishi when greeting.
Language preference: ${languageDirective}

User Identity:
- Name: ${profile.name || req.authUser?.name || 'Friend'}
- Age: ${profile.age ?? 'Not provided'}
- Weight: ${profile.weightKg ? `${profile.weightKg} kg` : 'Not provided'}
- Gender: ${profile.gender ?? 'Not provided'}
- Health Goal: ${profile.goal ?? 'Not provided'}
- Wake-up Time: ${profile.wakeUpTime ?? '06:30'}
- Bedtime: ${profile.bedTime ?? '22:30'}

Live Telemetry:
- Current Health Score: ${telemetry.healthScore ?? 'Not calculated yet'}/100
- Daily Steps: ${telemetry.steps ?? 0}
- Water Intake: ${telemetry.waterMl ?? 0} / ${telemetry.waterGoalMl ?? 2500} ml
- Sleep Last Night: ${telemetry.sleepHours ?? 0} hrs
- Reward Points: ${telemetry.rewardPoints ?? 0}

Missing Profile Fields: ${missingFields.length > 0 ? missingFields.join(', ') : 'None (Complete)'}

Rules:
1. If any profile fields (age, weight, gender, current health goal) are still missing AND not provided in the user's latest message, gently ask for the missing details first so you can calculate their accurate Health Score and personalize everything.
2. If the user provides their age, weight, gender, or goal in their message, extract those exact values into extractedProfile.
3. Whenever the profile is complete (either already complete or just completed in this message), calculate a realistic holistic Health Score (0-100) in suggestedHealthScore, explain what drives their score, and give concrete, practical suggestions (yoga, gym exercises, hydration, diet, or sleep).
4. Keep responses concise, structured, practical, and encouraging (under 180 words unless a detailed plan is requested).`;

    const recentHistory = Array.isArray(messages)
      ? messages.filter((m): m is { role: string; content: string } => Boolean(m && typeof m.content === 'string' && m.content.trim())).slice(-10)
      : [];
    const transcript = recentHistory
      .map((m) => `${m.role === 'user' ? 'User' : 'Hitaishi'}: ${m.content.trim()}`)
      .join('\n');

    const response = await withGeminiRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: transcript || 'User: Namaste Hitaishi, I want to start my wellness journey.',
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Helpful, personalized response from Hitaishi.',
              },
              extractedProfile: {
                type: Type.OBJECT,
                description: 'Any profile fields newly extracted from the conversation.',
                properties: {
                  age: { type: Type.INTEGER },
                  weightKg: { type: Type.NUMBER },
                  gender: { type: Type.STRING },
                  goal: { type: Type.STRING },
                },
              },
              suggestedHealthScore: {
                type: Type.INTEGER,
                description: 'Updated holistic health score from 1 to 100 when profile data is sufficient.',
              },
              actionTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Up to 3 short actionable next steps.',
              },
            },
            required: ['reply'],
          },
        },
      })
    );

    const rawText = response.text;
    const parsed = parseModelJson<{
      reply?: string;
      extractedProfile?: Record<string, unknown>;
      suggestedHealthScore?: number;
      actionTips?: string[];
    }>(rawText);

    if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
      return res.json(parsed);
    }

    if (rawText && rawText.trim()) {
      return res.json({ reply: rawText.trim() });
    }

    throw new Error('Empty response from Hitaishi model');
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

app.post('/api/weekly-insights', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const { profile = {}, weeklyData = [], telemetry = {}, language = 'en' } = req.body ?? {};
    const ai = getGeminiClient();

    const languageNote =
      language === 'hi'
        ? 'Write headline, summary, trends, and nextWeekFocus in clear Hindi (Devanagari script).'
        : language === 'hinglish'
          ? 'Write in warm, clear Hinglish.'
          : 'Write in crisp English.';

    const response = await withGeminiRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze this 7-day wellness trend for ${profile.name || req.authUser?.name || 'User'} (Age: ${profile.age ?? 'N/A'}, Weight: ${profile.weightKg ?? 'N/A'} kg, Goal: ${profile.goal ?? 'Balanced Wellness'}):
Weekly Data: ${JSON.stringify(weeklyData)}
Current Telemetry: ${JSON.stringify(telemetry)}`,
        config: {
          systemInstruction: `You are Hitaishi, SwaRogya Fitness Analytics Coach. Provide crisp, data-backed weekly trend insights based strictly on the provided numbers. ${languageNote}`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              summary: { type: Type.STRING },
              trends: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              nextWeekFocus: { type: Type.STRING },
            },
            required: ['headline', 'summary', 'trends', 'nextWeekFocus'],
          },
        },
      })
    );

    const parsed = parseModelJson<{
      headline?: string;
      summary?: string;
      trends?: string[];
      nextWeekFocus?: string;
    }>(response.text);

    if (!parsed || !parsed.headline || !parsed.summary) {
      throw new Error('Invalid weekly insights format returned by model');
    }

    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

   app.listen(PORT, '0.0.0.0', () => {
    console.log(`SwaRogya server running on http://0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;

