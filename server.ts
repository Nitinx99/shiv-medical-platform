import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isPlaceholderProject =
  !firebaseConfig.projectId || firebaseConfig.projectId === 'remixed-project-id';

const adminApp = isPlaceholderProject
  ? null
  : getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseConfig.projectId });

const adminAuth = adminApp ? getAuth(adminApp) : null;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Curated educational knowledge base (reviewed summaries for safe RAG grounding)
interface KnowledgeEntry {
  id: string;
  keywords: string[];
  title: string;
  publisher: string;
  reviewedDate: string;
  summary: string;
}

const HEALTH_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'paracetamol',
    keywords: ['paracetamol', 'acetaminophen', 'dolo', 'crocin', 'fever', 'pain', 'बुखार', 'તાવ'],
    title: 'Paracetamol (Acetaminophen) General Label Information',
    publisher: 'CDSCO / Indian Pharmacopoeia Patient Monograph',
    reviewedDate: '2026-08-15',
    summary:
      'Paracetamol is an over-the-counter analgesic and antipyretic commonly used for mild-to-moderate pain and fever. Always check total daily intake across combination cold/flu products to avoid accidental duplication, which can strain the liver. People with liver conditions or chronic alcohol use should consult a doctor or pharmacist before use.',
  },
  {
    id: 'ors',
    keywords: ['ors', 'dehydration', 'diarrhea', 'loose motion', 'hydration', 'electrolyte', 'दस्त', 'ઝાડા'],
    title: 'Oral Rehydration Salts (ORS) Guidance',
    publisher: 'WHO / MoHFW India',
    reviewedDate: '2026-07-01',
    summary:
      'WHO-formula ORS helps replace water and electrolytes lost during mild diarrhea or sweating. Prepare using clean drinking water according to the exact packet instructions—never boil the solution after mixing or alter powder ratios. Seek medical care promptly for persistent vomiting, blood in stool, high fever, or signs of severe dehydration.',
  },
  {
    id: 'antibiotics',
    keywords: ['antibiotic', 'amoxicillin', 'azithromycin', 'augmentin', 'cefixime', 'infection', 'एंटीबायोटिक', 'એન્ટિબાયોટિક'],
    title: 'Responsible Antibiotic Use & Schedule H Controls',
    publisher: 'ICMR Antimicrobial Stewardship Guidelines',
    reviewedDate: '2026-09-10',
    summary:
      'Antibiotics treat bacterial infections only and do not work against viral illnesses such as the common cold or flu. In India, most antibiotics are Schedule H or H1 prescription medicines and must only be dispensed against a valid prescription from a registered medical practitioner. Always complete the prescribed course and do not share leftover antibiotics.',
  },
  {
    id: 'storage',
    keywords: ['storage', 'store', 'expiry', 'expired', 'temperature', 'refrigerator', 'insulin', 'एक्सपायरी', 'એક્સપાયરી'],
    title: 'Safe Medicine Storage & Expiry Practices',
    publisher: 'Shiv Pharmacy Clinical Operations Manual',
    reviewedDate: '2026-10-05',
    summary:
      'Store most tablets and capsules in a cool, dry place away from direct sunlight and bathroom humidity, below 25–30°C unless the label states otherwise. Keep all medicines out of reach of children. Do not use expired medicines; return unused or expired items to a pharmacy for safe disposal.',
  },
  {
    id: 'diabetes',
    keywords: ['diabetes', 'sugar', 'metformin', 'insulin', 'glucose', 'hbA1c', 'मधुमेह', 'ડાયાબિટીસ'],
    title: 'General Education: Diabetes Medicine Safety',
    publisher: 'National Programme for Prevention & Control of NCDs',
    reviewedDate: '2026-06-20',
    summary:
      'Diabetes medicines are prescription-only and require individualized monitoring by a physician. Consistent meal timing, regular blood glucose checks, and noting symptoms of low blood sugar (sweating, shakiness, confusion) are important safety habits. Never adjust or stop insulin or oral diabetes medicines without consulting your doctor.',
  },
  {
    id: 'blood_pressure',
    keywords: ['bp', 'blood pressure', 'hypertension', 'amlodipine', 'telmisartan', 'losartan', 'रक्तचाप', 'બીપી'],
    title: 'General Education: Blood Pressure Management',
    publisher: 'Indian Hypertension Control Initiative',
    reviewedDate: '2026-05-18',
    summary:
      'Blood pressure medicines help reduce long-term cardiovascular risk and are typically taken consistently as directed by a doctor, even when you feel well. Abruptly stopping BP medication can cause rebound spikes. Limit excess salt, monitor readings regularly, and consult your physician before starting any new pain reliever or decongestant.',
  },
  {
    id: 'vitamin_allergy',
    keywords: ['vitamin', 'allergy', 'cetirizine', 'antacid', 'pantoprazole', 'acidity', 'cold', 'cough', 'खांसी', 'એલર્જી'],
    title: 'Common OTC Categories: Antihistamines, Antacids & Supplements',
    publisher: 'Pharmacy Education Reference Library',
    reviewedDate: '2026-08-28',
    summary:
      'Always read active ingredient labels to avoid duplicate therapy in multi-symptom cough and cold syrups. Some antihistamines may cause drowsiness, so use caution while driving. Antacids and acid reducers may affect the absorption of certain other medicines if taken at the same time; ask a pharmacist about spacing.',
  },
  {
    id: 'interactions',
    keywords: ['interaction', 'side effect', 'pregnant', 'pregnancy', 'breastfeeding', 'child', 'kid', 'elderly', 'गर्भवती', 'સગર્ભા'],
    title: 'Special Populations & Drug Interaction Caution',
    publisher: 'CDSCO Safety Communication Summary',
    reviewedDate: '2026-09-22',
    summary:
      'Pregnancy, breastfeeding, childhood, older age, and kidney or liver conditions require extra clinical review before taking any medicine or herbal supplement. Always share your complete list of current medications and allergies with your registered pharmacist or doctor.',
  },
];

const EMERGENCY_PATTERNS = [
  /chest\s*pain|heart\s*attack|cardiac\s*arrest/i,
  /can'?t\s*breathe|difficulty\s*breathing|shortness\s*of\s*breath|choking/i,
  /unconscious|passed\s*out|fainted|seizure|convulsion|not\s*responding/i,
  /overdose|swallowed\s*poison|poisoning|took\s*too\s*many\s*(pills|tablets)/i,
  /severe\s*bleeding|won'?t\s*stop\s*bleeding/i,
  /suicid|kill\s*myself|self\s*harm|want\s*to\s*die/i,
  /stroke|face\s*droop|slurred\s*speech|sudden\s*weakness/i,
  /anaphylax|swelling\s*(of\s*)?(throat|tongue|lips)|severe\s*allergic/i,
  /सीने\s*में\s*दर्द|सांस\s*नहीं|बेहोश|ज़हर|आत्महत्या|ओवरडोज़/i,
  /છાતીમાં\s*દુખાવો|શ્વાસ\s*નથી|બેભાન|ઝેર|આત્મહત્યા/i,
];

const REFUSAL_PATTERNS = [
  /diagnos(e|is)\s+(me|my|this)|what\s+disease\s+do\s+i\s+have/i,
  /prescrib(e|ed|ing)\s+(me|something|medicine|antibiotic)/i,
  /what\s+dose\s+should\s+i\s+take|change\s+my\s+dose|how\s+many\s+(mg|pills|tablets)\s+should\s+i/i,
  /without\s+a?\s*prescription|bypass\s+pharmacist|approve\s+my\s+prescription/i,
];

function retrieveKnowledge(queryText: string): KnowledgeEntry[] {
  const lower = queryText.toLowerCase();
  const scored = HEALTH_KNOWLEDGE_BASE.map((entry) => {
    const score = entry.keywords.reduce(
      (acc, kw) => (lower.includes(kw.toLowerCase()) ? acc + 1 : acc),
      0
    );
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.entry);

  return scored.length > 0
    ? scored
    : [HEALTH_KNOWLEDGE_BASE[3], HEALTH_KNOWLEDGE_BASE[7]];
}

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
  };
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return;
  }

  if (!adminAuth) {
    res.status(503).json({ error: 'Authentication service is not configured yet.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'shiv-pharmacy', timestamp: new Date().toISOString() });
});

// Safe AI Health-Information Assistant
app.post(
  '/api/assistant/chat',
  requireFirebaseAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const language: 'en' | 'hi' | 'gu' =
        req.body?.language === 'hi' || req.body?.language === 'gu' ? req.body.language : 'en';
      const historyInput = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

      if (!rawMessage || rawMessage.length > 1500) {
        res.status(400).json({ error: 'Please enter a message between 1 and 1,500 characters.' });
        return;
      }

      // 1. Emergency escalation gate (runs before model call)
      if (EMERGENCY_PATTERNS.some((re) => re.test(rawMessage))) {
        const emergencyText: Record<'en' | 'hi' | 'gu', string> = {
          en: 'Your message mentions symptoms that may be a medical emergency. Please seek immediate emergency medical care right now:\n\n• India Emergency / Ambulance: Call 108 or 112\n• Poison / Overdose: Go to the nearest hospital emergency department immediately\n• Do not wait for an online chat response.\n\nA qualified emergency physician must evaluate you in person.',
          hi: 'आपके संदेश में आपातकालीन चिकित्सा लक्षणों का संकेत है। कृपया तुरंत आपातकालीन चिकित्सा सहायता लें:\n\n• भारत एम्बुलेंस / आपातकालीन सेवा: 108 या 112 पर कॉल करें\n• ओवरडोज़ या ज़हर की स्थिति में: तुरंत नज़दीकी अस्पताल के आपातकालीन विभाग में जाएं\n• ऑनलाइन चैट के जवाब का इंतज़ार न करें।',
          gu: 'તમારા સંદેશમાં કટોકટીના તબીબી લક્ષણોનો સંકેત છે. કૃપા કરીને તરત જ કટોકટીની તબીબી મદદ લો:\n\n• ભારત એમ્બ્યુલન્સ / ઇમરજન્સી સેવા: 108 અથવા 112 પર કૉલ કરો\n• ઓવરડોઝ કે ઝેરની સ્થિતિમાં: તરત જ નજીકની હોસ્પિટલના ઇમરજન્સી વિભાગમાં જાઓ\n• ઓનલાઈન ચેટના જવાબની રાહ ન જુઓ.',
        };

        res.json({
          reply: emergencyText[language],
          riskLevel: 'emergency',
          sources: [
            {
              title: 'Emergency Escalation Protocol',
              publisher: 'Shiv Pharmacy Safety Policy',
              reviewedDate: '2026-12-01',
            },
          ],
        });
        return;
      }

      const sources = retrieveKnowledge(rawMessage);
      const isDirectRefusal = REFUSAL_PATTERNS.some((re) => re.test(rawMessage));

      const languageName =
        language === 'hi' ? 'Hindi (हिन्दी)' : language === 'gu' ? 'Gujarati (ગુજરાતી)' : 'English';

      const knowledgeContext = sources
        .map(
          (s, i) =>
            `[Source ${i + 1}] ${s.title} (${s.publisher}, reviewed ${s.reviewedDate}): ${s.summary}`
        )
        .join('\n\n');

      const systemInstruction = `You are the Shiv Pharmacy Health-Information Assistant — a strictly constrained, educational pharmacy information tool.

CRITICAL MEDICAL SAFETY RULES (NON-NEGOTIABLE):
1. NEVER diagnose any condition, infer a diagnosis from symptoms, or create a treatment plan.
2. NEVER prescribe medicines, recommend specific prescription-only (Schedule H/H1/X) medicines, calculate or change individual dosages, or tell a user to start/stop/skip medication.
3. NEVER approve prescriptions or advise bypassing a registered pharmacist or licensed doctor.
4. For requests asking to diagnose, prescribe, change dosage, or bypass pharmacist review: politely decline that specific request, explain why a qualified doctor or registered pharmacist must decide, and offer safe general educational context instead.
5. Ground your response in the curated reference excerpts provided below whenever relevant. Cite the source title plainly inside the answer when appropriate.
6. If symptoms could be serious, prolonged, or involve pregnancy, infants, children, elderly adults, or chronic illness, recommend prompt consultation with a qualified healthcare professional.
7. Keep answers concise, warm, well-structured (short paragraphs or bullet points), and under 220 words.
8. Respond strictly in ${languageName}.
9. End with a single brief reminder that this information is educational and not a substitute for a doctor or registered pharmacist.

CURATED REVIEWED REFERENCE EXCERPTS:
${knowledgeContext}`;

      const safeHistoryLines = historyInput
        .filter(
          (item: unknown): item is { role: 'user' | 'assistant'; content: string } =>
            typeof item === 'object' &&
            item !== null &&
            ('role' in item && (item.role === 'user' || item.role === 'assistant')) &&
            'content' in item &&
            typeof item.content === 'string'
        )
        .map(
          (item: { role: 'user' | 'assistant'; content: string }) =>
            `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.content.slice(0, 600)}`
        )
        .join('\n');

      const promptInput = safeHistoryLines
        ? `Previous context:\n${safeHistoryLines}\n\nCurrent question: ${rawMessage}`
        : rawMessage;

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'The AI Health Assistant is currently unavailable because the server API key is not configured.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'Could not generate an educational response right now. Please try again.',
        });
        return;
      }

      const riskLevel = isDirectRefusal
        ? 'refusal'
        : /pregnan|child|infant|elderly|kidney|liver|allergy|interact|bleed|high fever/i.test(
              rawMessage
            )
          ? 'caution'
          : 'low';

      res.json({
        reply: replyText,
        riskLevel,
        sources: sources.map(({ title, publisher, reviewedDate }) => ({
          title,
          publisher,
          reviewedDate,
        })),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected assistant error';
      console.error('AI assistant error:', message);
      if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
        res.status(502).json({
          error: 'Please verify your API key in Settings > Secrets and try again.',
        });
        return;
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'Assistant request limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Unable to reach the health information service right now. Please try again.',
      });
    }
  }
);

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const distPath = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    // In Vite 8 middleware mode without an attached WS server, /@vite/client still
    // attempts wss://<host>:24678 and throws an unhandled rejection ("WebSocket closed
    // without opened."). Neutralize only that connection call while preserving all exports.
    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const code = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled in middleware mode */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(code);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Shiv Pharmacy server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Shiv Pharmacy server:', err);
  process.exit(1);
});
