# Shiv Pharmacy — Complete Project Source Code

- **Generated:** 2026-12-30
- **Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Express (`server.ts`)
- **Active Backend:** Firebase Auth + Cloud Firestore + Gemini API (`/api/assistant/chat`)
- **Prepared Migration Layer:** Supabase (PostgreSQL schema, RLS, atomic RPCs, client helpers — not yet switched over)
- **Total Included Files:** 37
- **Total Source Lines:** 11,489
- **Total Source Size:** 436.3 KB

> **Note:** This is a read-only consolidated snapshot generated for documentation and review. Original project files were not modified.

## Table of Contents

### 1. Configuration & Project Metadata
- [`.env.example`](#file-env-example)
- [`.gitignore`](#file-gitignore)
- [`metadata.json`](#file-metadata-json)
- [`package.json`](#file-package-json)
- [`tsconfig.json`](#file-tsconfig-json)
- [`vite.config.ts`](#file-vite-config-ts)

### 2. Backend / Server
- [`server.ts`](#file-server-ts)

### 3. Frontend Entry, Styling & Types
- [`index.html`](#file-index-html)
- [`src/index.css`](#file-src-index-css)
- [`src/main.tsx`](#file-src-main-tsx)
- [`src/App.tsx`](#file-src-app-tsx)
- [`src/types.ts`](#file-src-types-ts)

### 4. Context & Integration Libraries
- [`src/context/AuthContext.tsx`](#file-src-context-authcontext-tsx)
- [`src/lib/firebase.ts`](#file-src-lib-firebase-ts)
- [`src/lib/pharmacyDb.ts`](#file-src-lib-pharmacydb-ts)
- [`src/lib/supabase.ts`](#file-src-lib-supabase-ts)
- [`src/lib/supabaseDb.ts`](#file-src-lib-supabasedb-ts)

### 5. Frontend Components
- [`src/components/AlertsView.tsx`](#file-src-components-alertsview-tsx)
- [`src/components/AppShell.tsx`](#file-src-components-appshell-tsx)
- [`src/components/AssistantView.tsx`](#file-src-components-assistantview-tsx)
- [`src/components/CustomersView.tsx`](#file-src-components-customersview-tsx)
- [`src/components/DashboardView.tsx`](#file-src-components-dashboardview-tsx)
- [`src/components/DeliveryView.tsx`](#file-src-components-deliveryview-tsx)
- [`src/components/ErrorBoundary.tsx`](#file-src-components-errorboundary-tsx)
- [`src/components/InventoryView.tsx`](#file-src-components-inventoryview-tsx)
- [`src/components/InvoiceModal.tsx`](#file-src-components-invoicemodal-tsx)
- [`src/components/LoginView.tsx`](#file-src-components-loginview-tsx)
- [`src/components/PosView.tsx`](#file-src-components-posview-tsx)
- [`src/components/PrescriptionsView.tsx`](#file-src-components-prescriptionsview-tsx)
- [`src/components/PurchasesView.tsx`](#file-src-components-purchasesview-tsx)
- [`src/components/ReportsView.tsx`](#file-src-components-reportsview-tsx)
- [`src/components/SettingsView.tsx`](#file-src-components-settingsview-tsx)
- [`src/components/ui.tsx`](#file-src-components-ui-tsx)

### 6. Database Configuration, Schemas & Security Rules
- [`firebase-applet-config.json`](#file-firebase-applet-config-json)
- [`firebase-blueprint.json`](#file-firebase-blueprint-json)
- [`firestore.rules`](#file-firestore-rules)
- [`supabase/schema.sql`](#file-supabase-schema-sql)

## Security & Redaction Summary

Secret values, API keys, and personal email addresses were replaced with `[REDACTED]`:

- **`src/lib/firebase.ts`**: Personal email address replaced with [REDACTED] (1 occurrence)
- **`firebase-applet-config.json`**: apiKey replaced with [REDACTED]; oAuthClientId replaced with [REDACTED]
- **`firestore.rules`**: Personal email address replaced with [REDACTED] (1 occurrence)
- **`supabase/schema.sql`**: Personal email address replaced with [REDACTED] (1 occurrence)

- **`.env.example`**: Contains variable names and placeholder text only (no real secrets).
- Sample pharmacy/customer emails in `src/lib/pharmacyDb.ts` are synthetic seed fixtures (not real personal information) and were preserved verbatim.

---

# 1. Configuration & Project Metadata


## File: .env.example

```dotenv
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
# Users configure this via the Secrets panel in the AI Studio UI.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
# AI Studio automatically injects this at runtime with the Cloud Run service URL.
# Used for self-referential links, OAuth callbacks, and API endpoints.
APP_URL="MY_APP_URL"

# Optional: External Supabase project credentials for this Vite app (never commit real keys).
# On a Next.js / Vercel repo, map these to NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```


## File: .gitignore

```gitignore
node_modules/
build/
dist/
coverage/
.DS_Store
*.log
.env*
!.env.example
```


## File: metadata.json

```json
{
  "name": "Shiv Pharmacy",
  "description": "Complete pharmacy management platform for inventory, batch expiry alerts, POS billing, GST invoices, purchases, customer records, home delivery, and a medically safe AI health information assistant.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```


## File: package.json

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "tsx server.ts",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@supabase/supabase-js": "^2.121.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "firebase": "^13.5.1",
    "firebase-admin": "^14.7.0",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "recharts": "^3.11.3",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "@types/express": "^4.17.21"
  }
}
```


## File: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
```


## File: vite.config.ts

```typescript
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
```


---

# 2. Backend / Server


## File: server.ts

```typescript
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
```


---

# 3. Frontend Entry, Styling & Types


## File: index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Shiv Pharmacy — Pharmacy Management Platform</title>
    <meta name="description" content="Complete pharmacy management platform for inventory, batch expiry alerts, POS billing, GST invoices, purchases, customer records, home delivery, and a medically safe AI health information assistant." />
    <meta property="og:title" content="Shiv Pharmacy — Pharmacy Management Platform" />
    <meta property="og:description" content="Complete pharmacy management platform for inventory, batch expiry alerts, POS billing, GST invoices, purchases, customer records, home delivery, and a medically safe AI health information assistant." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

```


## File: src/index.css

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --font-sans: "DM Sans", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  --color-brand-950: #220b4c;
  --color-brand-900: #361573;
  --color-brand-800: #451c8f;
  --color-brand-700: #5425a8;
  --color-brand-600: #6634be;
  --color-brand-500: #7c4fd1;
  --color-brand-400: #a07de0;
  --color-brand-200: #d8c8f6;
  --color-brand-100: #ede6fb;
  --color-brand-50: #f5f3fa;

  --color-silver-500: #8c90a0;
  --color-silver-400: #adb1c0;
  --color-silver-300: #c4c6d0;
  --color-silver-200: #dcdee6;
  --color-silver-100: #eceef3;
}

@layer base {
  :root {
    color-scheme: light;
    --surface-canvas: #f5f3fa;
    --surface-panel: #ffffff;
    --surface-subtle: #efecf6;
    --border-hairline: #dcdbe6;
    --text-primary: #171422;
    --text-secondary: #565269;
    --text-muted: #76728a;
  }

  .dark {
    color-scheme: dark;
    --surface-canvas: #11101a;
    --surface-panel: #191726;
    --surface-subtle: #221f33;
    --border-hairline: #2d2942;
    --text-primary: #f2f0f8;
    --text-secondary: #b7b3c9;
    --text-muted: #8b86a3;
  }

  html,
  body {
    font-family: var(--font-sans);
    background-color: var(--surface-canvas);
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1,
  h2,
  h3,
  h4 {
    font-family: var(--font-display);
    text-wrap: balance;
  }

  button,
  a,
  select,
  input,
  textarea {
    transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Subtle 3D silver-purple layered surface for hero & focal anchors */
.shiv-surface-3d {
  background: linear-gradient(145deg, #ffffff 0%, #f4f2f9 55%, #e8e5f2 100%);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.9) inset,
    0 16px 36px -18px rgba(84, 37, 168, 0.18),
    0 2px 6px rgba(23, 20, 34, 0.05);
}

.dark .shiv-surface-3d {
  background: linear-gradient(145deg, #211d33 0%, #191726 55%, #141220 100%);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.06) inset,
    0 20px 40px -20px rgba(0, 0, 0, 0.65);
}

.shiv-brand-3d {
  background: linear-gradient(135deg, #6b39c4 0%, #5425a8 52%, #3a177a 100%);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.25) inset,
    0 10px 22px -10px rgba(84, 37, 168, 0.55);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Print layout strictly isolates tax invoice */
@media print {
  body * {
    visibility: hidden;
  }
  #printable-invoice,
  #printable-invoice * {
    visibility: visible;
  }
  #printable-invoice {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    background: #ffffff !important;
    color: #000000 !important;
    box-shadow: none !important;
    border: none !important;
  }
  .no-print {
    display: none !important;
  }
}
```


## File: src/main.tsx

```tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
```


## File: src/App.tsx

```tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { AlertsView } from './components/AlertsView';
import { PurchasesView } from './components/PurchasesView';
import { PosView } from './components/PosView';
import { CustomersView } from './components/CustomersView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { DeliveryView } from './components/DeliveryView';
import { AssistantView } from './components/AssistantView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { ToastNotice } from './components/ui';
import { daysUntil, friendlyErrorMessage } from './lib/firebase';
import {
  DEFAULT_STORE_SETTINGS,
  fetchAllBatches,
  fetchAllMedicines,
  fetchAuditLogs,
  fetchCustomers,
  fetchDeliveries,
  fetchPrescriptions,
  fetchPurchases,
  fetchSales,
  fetchStockMovements,
  fetchStoreSettings,
  fetchSuppliers,
  fetchUsers,
  seedDemoPharmacyData,
} from './lib/pharmacyDb';
import {
  ROLE_ALLOWED_PAGES,
  type AuditLog,
  type Customer,
  type DeliveryOrder,
  type Medicine,
  type MedicineBatch,
  type PageRoute,
  type Prescription,
  type Purchase,
  type Sale,
  type StockMovement,
  type StoreSettings,
  type Supplier,
  type UserProfile,
} from './types';

function PharmacyWorkspace() {
  const { profile, authReady, logout } = useAuth();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('shiv-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [batches, setBatches] = useState<MedicineBatch[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('shiv-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const loadWorkspaceData = useCallback(async () => {
    if (!profile) return;
    setLoadingData(true);
    try {
      const role = profile.role;
      const isStaff = ['admin', 'pharmacist', 'sales', 'inventory', 'delivery'].includes(role);
      const isInventory = ['admin', 'pharmacist', 'inventory'].includes(role);
      const isSales = ['admin', 'pharmacist', 'sales'].includes(role);
      const isAdmin = role === 'admin';
      const isPharmacist = ['admin', 'pharmacist'].includes(role);

      const results = await Promise.allSettled([
        fetchStoreSettings(),
        fetchAllMedicines(),
        isStaff ? fetchAllBatches() : Promise.resolve([]),
        isInventory ? fetchSuppliers() : Promise.resolve([]),
        isInventory ? fetchPurchases() : Promise.resolve([]),
        fetchCustomers(profile),
        isSales || role === 'customer' ? fetchSales(profile) : Promise.resolve([]),
        isStaff ? fetchStockMovements() : Promise.resolve([]),
        fetchPrescriptions(profile),
        fetchDeliveries(profile),
        isAdmin ? fetchUsers() : Promise.resolve([]),
        isPharmacist ? fetchAuditLogs() : Promise.resolve([]),
      ]);

      if (results[0].status === 'fulfilled') setSettings(results[0].value);
      if (results[1].status === 'fulfilled') setMedicines(results[1].value);
      if (results[2].status === 'fulfilled') setBatches(results[2].value);
      if (results[3].status === 'fulfilled') setSuppliers(results[3].value);
      if (results[4].status === 'fulfilled') setPurchases(results[4].value);
      if (results[5].status === 'fulfilled') setCustomers(results[5].value);
      if (results[6].status === 'fulfilled') setSales(results[6].value);
      if (results[7].status === 'fulfilled') setMovements(results[7].value);
      if (results[8].status === 'fulfilled') setPrescriptions(results[8].value);
      if (results[9].status === 'fulfilled') setDeliveries(results[9].value);
      if (results[10].status === 'fulfilled') setAllUsers(results[10].value);
      if (results[11].status === 'fulfilled') setAuditLogs(results[11].value);
    } catch (err) {
      notify('error', friendlyErrorMessage(err));
    } finally {
      setLoadingData(false);
    }
  }, [profile, notify]);

  useEffect(() => {
    if (profile) {
      loadWorkspaceData();
    }
  }, [profile, loadWorkspaceData]);

  // Keep user on a permitted page if role changes
  useEffect(() => {
    if (!profile) return;
    const allowed = ROLE_ALLOWED_PAGES[profile.role] || ['dashboard'];
    if (!allowed.includes(activePage)) {
      setActivePage('dashboard');
    }
  }, [profile, activePage]);

  const handleSeedDemo = async () => {
    if (!profile || profile.role !== 'admin') return;
    setSeeding(true);
    try {
      await seedDemoPharmacyData(profile);
      await loadWorkspaceData();
      notify('success', 'Sample Shiv Pharmacy data loaded into Firestore.');
    } catch (err) {
      notify('error', friendlyErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const alertCount = useMemo(() => {
    const expCount = batches.filter(
      (b) => b.quantity > 0 && b.status !== 'blocked' && daysUntil(b.expiryDate) <= settings.expiryAlertDays
    ).length;
    const lowCount = medicines.filter((m) => m.totalStock <= m.reorderLevel).length;
    return expCount + lowCount;
  }, [batches, medicines, settings.expiryAlertDays]);

  const pendingRxCount = useMemo(
    () => prescriptions.filter((r) => r.status === 'pending').length,
    [prescriptions]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-xl shiv-brand-3d text-white flex items-center justify-center font-display font-bold mx-auto">
            SP
          </div>
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9]">Loading Shiv Pharmacy...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <LoginView />;
  }

  if (!profile.active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a] p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl p-8 text-center">
          <h1 className="text-xl font-bold text-[#171422] dark:text-[#f2f0f8]">
            Account Disabled
          </h1>
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-2">
            Your Shiv Pharmacy account is currently inactive. Please contact the pharmacy owner.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 px-5 py-2.5 rounded-lg bg-[#5425a8] text-white text-sm font-medium cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppShell
      user={profile}
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={logout}
      onRefresh={loadWorkspaceData}
      refreshing={loadingData}
      alertCount={alertCount}
      pendingRxCount={pendingRxCount}
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((d) => !d)}
      pharmacyName={settings.pharmacyName}
    >
      {activePage === 'dashboard' && (
        <DashboardView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          sales={sales}
          purchases={purchases}
          deliveries={deliveries}
          prescriptions={prescriptions}
          onNavigate={setActivePage}
          onSeedDemo={handleSeedDemo}
          seeding={seeding}
        />
      )}

      {activePage === 'inventory' && (
        <InventoryView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          suppliers={suppliers}
          movements={movements}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'alerts' && (
        <AlertsView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          onReload={loadWorkspaceData}
          onNavigate={setActivePage}
          onNotify={notify}
        />
      )}

      {activePage === 'purchases' && (
        <PurchasesView
          user={profile}
          settings={settings}
          medicines={medicines}
          suppliers={suppliers}
          purchases={purchases}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'pos' && (
        <PosView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          customers={customers}
          sales={sales}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'customers' && (
        <CustomersView
          user={profile}
          settings={settings}
          customers={customers}
          sales={sales}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'prescriptions' && (
        <PrescriptionsView
          user={profile}
          customers={customers}
          prescriptions={prescriptions}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'delivery' && (
        <DeliveryView
          user={profile}
          settings={settings}
          customers={customers}
          staffUsers={allUsers}
          deliveries={deliveries}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'assistant' && <AssistantView user={profile} onNotify={notify} />}

      {activePage === 'reports' && (
        <ReportsView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          sales={sales}
          purchases={purchases}
          onNotify={notify}
        />
      )}

      {activePage === 'settings' && (
        <SettingsView
          user={profile}
          settings={settings}
          allUsers={allUsers}
          auditLogs={auditLogs}
          onReload={loadWorkspaceData}
          onSeedDemo={handleSeedDemo}
          seeding={seeding}
          onNotify={notify}
        />
      )}

      <ToastNotice notice={notice} onDismiss={() => setNotice(null)} />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PharmacyWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
```


## File: src/types.ts

```typescript
export type UserRole =
  | 'admin'
  | 'pharmacist'
  | 'sales'
  | 'inventory'
  | 'delivery'
  | 'customer';

export type PageRoute =
  | 'dashboard'
  | 'inventory'
  | 'alerts'
  | 'purchases'
  | 'pos'
  | 'customers'
  | 'prescriptions'
  | 'delivery'
  | 'assistant'
  | 'reports'
  | 'settings';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  pharmacyName: string;
  tagline?: string;
  licenseNo?: string;
  gstin?: string;
  address?: string;
  phone?: string;
  email?: string;
  invoicePrefix: string;
  defaultGstPercent: number;
  lowStockThreshold: number;
  expiryAlertDays: number;
  currency: string;
  demoSeeded?: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export type ScheduleType = 'OTC' | 'H' | 'H1' | 'X';

export interface Medicine {
  id: string;
  genericName: string;
  brandName: string;
  strength: string;
  dosageForm: string;
  packSize?: string;
  category: string;
  barcode?: string;
  sku?: string;
  hsnCode?: string;
  gstPercent: number;
  scheduleType: ScheduleType;
  manufacturer?: string;
  reorderLevel: number;
  requiresPrescription: boolean;
  rackLocation?: string;
  totalStock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BatchStatus = 'active' | 'low' | 'blocked' | 'expired' | 'depleted';

export interface MedicineBatch {
  id: string;
  medicineId: string;
  medicineName?: string;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  supplierId?: string;
  supplierName?: string;
  purchaseRate: number;
  mrp: number;
  saleRate: number;
  quantity: number;
  initialQuantity: number;
  status: BatchStatus;
  receivedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  paymentTerms?: string;
  outstandingBalance?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PurchaseStatus =
  | 'draft'
  | 'ordered'
  | 'partially_received'
  | 'received'
  | 'cancelled'
  | 'returned';

export interface PurchaseLineItem {
  medicineId: string;
  medicineName: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  purchaseRate: number;
  mrp: number;
  gstPercent: number;
  discountPercent: number;
  lineTotal: number;
}

export interface Purchase {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseStatus;
  items?: PurchaseLineItem[];
  subtotal?: number;
  discountTotal?: number;
  taxTotal?: number;
  grandTotal: number;
  paidAmount?: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  pincode?: string;
  allergies?: string;
  notes?: string;
  dataConsent: boolean;
  aiChatConsent?: boolean;
  whatsappOptIn?: boolean;
  linkedUserId?: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

export type SaleStatus = 'completed' | 'returned' | 'partially_returned' | 'cancelled';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'mixed';

export interface SaleLineItem {
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNo: string;
  expiryDate: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  purchaseRate: number;
  discountPercent: number;
  gstPercent: number;
  taxAmount: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  saleDate: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerUserId?: string;
  status: SaleStatus;
  items?: SaleLineItem[];
  subtotal: number;
  discountTotal?: number;
  taxTotal: number;
  roundOff?: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'refunded';
  paymentReference?: string;
  cashierId: string;
  cashierName?: string;
  notes?: string;
  returnedFromSaleId?: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'stock_in'
  | 'stock_out'
  | 'sale'
  | 'sale_return'
  | 'purchase_receive'
  | 'purchase_return'
  | 'adjustment'
  | 'damage'
  | 'block'
  | 'unblock';

export interface StockMovement {
  id: string;
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNo: string;
  movementType: StockMovementType;
  quantityDelta: number;
  previousQty: number;
  newQty: number;
  referenceType?: string;
  referenceId?: string;
  reason?: string;
  userId: string;
  userName?: string;
  createdAt: string;
}

export type PrescriptionStatus = 'pending' | 'approved' | 'rejected' | 'needs_info';

export interface Prescription {
  id: string;
  customerId?: string;
  customerName: string;
  doctorName?: string;
  medicineNames: string;
  fileRef?: string;
  notes?: string;
  status: PrescriptionStatus;
  reviewerId?: string;
  reviewerName?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryStatus =
  | 'requested'
  | 'under_review'
  | 'approved'
  | 'packed'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'cancelled'
  | 'on_hold';

export interface DeliveryOrder {
  id: string;
  orderNo: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  addressSnapshot: string;
  instructions?: string;
  itemsSummary: string;
  medicineCount?: number;
  requiresPrescription?: boolean;
  prescriptionId?: string;
  prescriptionApproved?: boolean;
  deliveryFee: number;
  orderAmount: number;
  paymentMethod: 'cod' | 'upi' | 'card' | 'prepaid';
  paymentStatus: 'pending' | 'paid' | 'collected';
  status: DeliveryStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  proofOfDelivery?: string;
  failedReason?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AiLanguage = 'en' | 'hi' | 'gu';
export type AiRiskLevel = 'low' | 'caution' | 'refusal' | 'emergency';

export interface AiSourceRef {
  title: string;
  publisher: string;
  reviewedDate: string;
}

export interface AiSession {
  id: string;
  userId: string;
  title: string;
  language: AiLanguage;
  consentGiven: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  riskLevel?: AiRiskLevel;
  sources?: AiSourceRef[];
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  userId: string;
  userName?: string;
  userRole: string;
  createdAt: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Owner / Admin',
  pharmacist: 'Registered Pharmacist',
  sales: 'Sales / Counter Staff',
  inventory: 'Inventory Staff',
  delivery: 'Delivery Staff',
  customer: 'Customer',
};

export const ROLE_ALLOWED_PAGES: Record<UserRole, PageRoute[]> = {
  admin: [
    'dashboard',
    'pos',
    'inventory',
    'alerts',
    'purchases',
    'customers',
    'prescriptions',
    'delivery',
    'assistant',
    'reports',
    'settings',
  ],
  pharmacist: [
    'dashboard',
    'pos',
    'inventory',
    'alerts',
    'customers',
    'prescriptions',
    'delivery',
    'assistant',
    'reports',
  ],
  sales: ['dashboard', 'pos', 'inventory', 'alerts', 'customers', 'prescriptions', 'delivery', 'assistant'],
  inventory: ['dashboard', 'inventory', 'alerts', 'purchases', 'reports'],
  delivery: ['dashboard', 'delivery', 'assistant'],
  customer: ['dashboard', 'inventory', 'prescriptions', 'delivery', 'assistant'],
};
```


---

# 4. Context & Integration Libraries


## File: src/context/AuthContext.tsx

```tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  testFirestoreConnection,
} from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  const now = new Date().toISOString();
  const isBootstrap =
    Boolean(user.emailVerified) &&
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    // Upgrade bootstrap admin if profile existed before with lower role
    if (isBootstrap && existing.role !== 'admin') {
      const upgraded: UserProfile = {
        ...existing,
        role: 'admin',
        active: true,
        updatedAt: now,
      };
      await setDoc(ref, upgraded);
      return upgraded;
    }
    return existing;
  }

  const created: UserProfile = {
    uid: user.uid,
    name: user.displayName || user.email?.split('@')[0] || 'Pharmacy User',
    email: user.email || '',
    role: isBootstrap ? 'admin' : 'customer',
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, created);
  return created;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        try {
          const p = await ensureUserProfile(user);
          setProfile(p);
        } catch (err) {
          console.error('Failed to load user profile:', err);
          setAuthError('Could not load your account profile. Please try signing in again.');
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!/popup-closed-by-user/i.test(message)) {
        setAuthError('Sign-in was interrupted. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (!auth.currentUser) return;
    const p = await ensureUserProfile(auth.currentUser);
    setProfile(p);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        authError,
        signingIn,
        signInWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
```


## File: src/lib/firebase.ts

> **Redactions applied:** Personal email address replaced with [REDACTED] (1 occurrence)

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = '[REDACTED]';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function friendlyErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(raw) as FirestoreErrorInfo;
    if (parsed.error && /permission/i.test(parsed.error)) {
      return `Access restricted for this action (${parsed.path || 'record'}). Please check your assigned role.`;
    }
    if (parsed.error && /quota/i.test(parsed.error)) {
      return 'Database daily quota reached. Please try again after midnight Pacific.';
    }
    if (parsed.error) return parsed.error;
  } catch {
    // Plain error message
  }
  if (/permission-denied|insufficient permissions/i.test(raw)) {
    return 'Access restricted for your role. Contact the pharmacy owner if you need access.';
  }
  if (/quota/i.test(raw)) {
    return 'Database daily quota reached. Quota resets daily at midnight Pacific.';
  }
  return raw;
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function makeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatINR(amount: number, currency = '₹'): string {
  const val = Number.isFinite(amount) ? amount : 0;
  return `${currency}${val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  if (Number.isNaN(target)) return 9999;
  const now = new Date(`${todayISO()}T00:00:00`).getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function computeBatchStatus(
  quantity: number,
  expiryDate: string,
  currentStatus: string,
  reorderLevel: number
): 'active' | 'low' | 'blocked' | 'expired' | 'depleted' {
  if (currentStatus === 'blocked') return 'blocked';
  if (quantity <= 0) return 'depleted';
  if (daysUntil(expiryDate) <= 0) return 'expired';
  if (quantity <= reorderLevel) return 'low';
  return 'active';
}

export function exportCsvFile(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const escape = (v: string | number | boolean) => {
    const s = String(v ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
```


## File: src/lib/pharmacyDb.ts

```typescript
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import {
  computeBatchStatus,
  db,
  handleFirestoreError,
  makeId,
  OperationType,
  todayISO,
} from './firebase';
import type {
  AuditLog,
  Customer,
  DeliveryOrder,
  Medicine,
  MedicineBatch,
  Prescription,
  Purchase,
  Sale,
  SaleLineItem,
  StockMovement,
  StockMovementType,
  StoreSettings,
  Supplier,
  UserProfile,
  UserRole,
} from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  pharmacyName: 'Shiv Pharmacy',
  tagline: 'Trusted Neighborhood Care & Prescription Fulfillment',
  licenseNo: 'GJ-AHM-20B/21B-204891',
  gstin: '24ABCPS1234F1Z5',
  address: 'Shop 4, Silver Oak Arcade, SG Highway, Ahmedabad, Gujarat 380015',
  phone: '+91 98250 11223',
  email: 'care@shivpharmacy.in',
  invoicePrefix: 'SHIV',
  defaultGstPercent: 12,
  lowStockThreshold: 20,
  expiryAlertDays: 60,
  currency: '₹',
  demoSeeded: false,
  updatedAt: new Date().toISOString(),
};

export async function logAudit(
  user: UserProfile,
  action: string,
  entityType: string,
  summary: string,
  entityId?: string
): Promise<void> {
  if (user.role === 'customer') return;
  const id = makeId('aud');
  const payload: AuditLog = {
    id,
    action: action.slice(0, 120),
    entityType: entityType.slice(0, 60),
    ...(entityId ? { entityId: entityId.slice(0, 128) } : {}),
    summary: summary.slice(0, 360),
    userId: user.uid,
    userName: user.name.slice(0, 120),
    userRole: user.role,
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'audit_logs', id), payload);
  } catch {
    // Audit logging should not break a completed operational view if restricted
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (snap.exists()) {
      return snap.data() as StoreSettings;
    }
    return DEFAULT_STORE_SETTINGS;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(
  user: UserProfile,
  settings: Partial<StoreSettings>
): Promise<StoreSettings> {
  const merged: StoreSettings = {
    ...DEFAULT_STORE_SETTINGS,
    ...settings,
    updatedAt: new Date().toISOString(),
    updatedBy: user.uid,
  };
  try {
    await setDoc(doc(db, 'settings', 'store'), merged);
    await logAudit(user, 'Updated Store Settings', 'settings', 'Updated store GST, invoice prefix, or alert thresholds', 'store');
    return merged;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/store');
  }
}

export async function fetchAllMedicines(): Promise<Medicine[]> {
  try {
    const q = query(collection(db, 'medicines'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Medicine).sort((a, b) => a.brandName.localeCompare(b.brandName));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'medicines');
  }
}

export async function fetchAllBatches(): Promise<MedicineBatch[]> {
  try {
    const q = query(collection(db, 'medicine_batches'), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as MedicineBatch)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'medicine_batches');
  }
}

export async function fetchSuppliers(): Promise<Supplier[]> {
  try {
    const q = query(collection(db, 'suppliers'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Supplier).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'suppliers');
  }
}

export async function fetchPurchases(): Promise<Purchase[]> {
  try {
    const q = query(collection(db, 'purchases'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Purchase);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'purchases');
  }
}

export async function fetchCustomers(user: UserProfile): Promise<Customer[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'customers'), limit(200))
      : query(collection(db, 'customers'), where('linkedUserId', '==', user.uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Customer).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'customers');
  }
}

export async function fetchSales(user: UserProfile): Promise<Sale[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'sales'), orderBy('createdAt', 'desc'), limit(150))
      : query(collection(db, 'sales'), where('customerUserId', '==', user.uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Sale)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sales');
  }
}

export async function fetchStockMovements(): Promise<StockMovement[]> {
  try {
    const q = query(collection(db, 'stock_movements'), orderBy('createdAt', 'desc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StockMovement);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'stock_movements');
  }
}

export async function fetchPrescriptions(user: UserProfile): Promise<Prescription[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'prescriptions'), orderBy('createdAt', 'desc'), limit(100))
      : query(collection(db, 'prescriptions'), where('uploadedBy', '==', user.uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Prescription)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'prescriptions');
  }
}

export async function fetchDeliveries(user: UserProfile): Promise<DeliveryOrder[]> {
  try {
    const isSales = ['admin', 'pharmacist', 'sales'].includes(user.role);
    let q;
    if (isSales) {
      q = query(collection(db, 'delivery_orders'), orderBy('createdAt', 'desc'), limit(100));
    } else if (user.role === 'delivery') {
      q = query(
        collection(db, 'delivery_orders'),
        where('assignedStaffId', '==', user.uid),
        limit(100)
      );
    } else {
      q = query(
        collection(db, 'delivery_orders'),
        where('createdBy', '==', user.uid),
        limit(50)
      );
    }
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DeliveryOrder)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'delivery_orders');
  }
}

export async function fetchUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  try {
    const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLog);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'audit_logs');
  }
}

export async function updateUserRole(
  admin: UserProfile,
  targetUid: string,
  role: UserRole,
  active: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      active,
      updatedAt: new Date().toISOString(),
    });
    await logAudit(admin, 'Updated User Role', 'user', `Set role to ${role} (active: ${active})`, targetUid);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function saveMedicine(
  user: UserProfile,
  data: Omit<Medicine, 'id' | 'totalStock' | 'createdAt' | 'updatedAt'> & { id?: string; totalStock?: number }
): Promise<Medicine> {
  const now = new Date().toISOString();
  const id = data.id || makeId('med');
  const existingRef = doc(db, 'medicines', id);
  try {
    if (data.id) {
      const snap = await getDoc(existingRef);
      const prev = snap.data() as Medicine | undefined;
      const updated: Medicine = {
        id,
        genericName: data.genericName.trim(),
        brandName: data.brandName.trim(),
        strength: data.strength.trim(),
        dosageForm: data.dosageForm.trim(),
        packSize: data.packSize?.trim() || '',
        category: data.category.trim(),
        barcode: data.barcode?.trim() || '',
        sku: data.sku?.trim() || '',
        hsnCode: data.hsnCode?.trim() || '3004',
        gstPercent: Number(data.gstPercent) || 0,
        scheduleType: data.scheduleType,
        manufacturer: data.manufacturer?.trim() || '',
        reorderLevel: Math.max(0, Number(data.reorderLevel) || 0),
        requiresPrescription: Boolean(data.requiresPrescription),
        rackLocation: data.rackLocation?.trim() || '',
        totalStock: prev?.totalStock ?? 0,
        active: Boolean(data.active),
        createdAt: prev?.createdAt || now,
        updatedAt: now,
      };
      await setDoc(existingRef, updated);
      await logAudit(user, 'Updated Medicine', 'medicine', `Updated ${updated.brandName} (${updated.strength})`, id);
      return updated;
    }

    const created: Medicine = {
      id,
      genericName: data.genericName.trim(),
      brandName: data.brandName.trim(),
      strength: data.strength.trim(),
      dosageForm: data.dosageForm.trim(),
      packSize: data.packSize?.trim() || '',
      category: data.category.trim(),
      barcode: data.barcode?.trim() || '',
      sku: data.sku?.trim() || '',
      hsnCode: data.hsnCode?.trim() || '3004',
      gstPercent: Number(data.gstPercent) || 0,
      scheduleType: data.scheduleType,
      manufacturer: data.manufacturer?.trim() || '',
      reorderLevel: Math.max(0, Number(data.reorderLevel) || 0),
      requiresPrescription: Boolean(data.requiresPrescription),
      rackLocation: data.rackLocation?.trim() || '',
      totalStock: 0,
      active: Boolean(data.active),
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(existingRef, created);
    await logAudit(user, 'Created Medicine', 'medicine', `Added ${created.brandName} (${created.genericName})`, id);
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `medicines/${id}`);
  }
}

export async function addOrAdjustBatch(
  user: UserProfile,
  medicine: Medicine,
  input: {
    batchId?: string;
    batchNo: string;
    expiryDate: string;
    supplierId?: string;
    supplierName?: string;
    purchaseRate: number;
    mrp: number;
    saleRate: number;
    quantityDelta: number;
    movementType: StockMovementType;
    reason: string;
    blockAction?: 'block' | 'unblock';
  }
): Promise<void> {
  const now = new Date().toISOString();
  const batchId = input.batchId || makeId('bat');
  const movementId = makeId('mov');
  const batchRef = doc(db, 'medicine_batches', batchId);
  const medRef = doc(db, 'medicines', medicine.id);
  const movRef = doc(db, 'stock_movements', movementId);

  try {
    await runTransaction(db, async (tx) => {
      const medSnap = await tx.get(medRef);
      if (!medSnap.exists()) throw new Error('Medicine not found');
      const medData = medSnap.data() as Medicine;

      const batchSnap = await tx.get(batchRef);
      let prevQty = 0;
      let newQty = 0;
      let status: MedicineBatch['status'] = 'active';
      let nextTotal = medData.totalStock;

      if (batchSnap.exists()) {
        const existingBatch = batchSnap.data() as MedicineBatch;
        prevQty = existingBatch.quantity;
        if (input.blockAction === 'block') {
          newQty = prevQty;
          status = 'blocked';
        } else if (input.blockAction === 'unblock') {
          newQty = prevQty;
          status = computeBatchStatus(newQty, existingBatch.expiryDate, 'active', medData.reorderLevel);
        } else {
          newQty = prevQty + input.quantityDelta;
          if (newQty < 0) throw new Error('Insufficient batch stock for this adjustment.');
          status = computeBatchStatus(
            newQty,
            existingBatch.expiryDate,
            existingBatch.status,
            medData.reorderLevel
          );
          nextTotal = Math.max(0, medData.totalStock + input.quantityDelta);
        }

        tx.update(batchRef, {
          quantity: newQty,
          status,
          updatedAt: now,
        });
      } else {
        prevQty = 0;
        newQty = Math.max(0, input.quantityDelta);
        status = computeBatchStatus(newQty, input.expiryDate, 'active', medData.reorderLevel);
        nextTotal = medData.totalStock + newQty;

        const createdBatch: MedicineBatch = {
          id: batchId,
          medicineId: medicine.id,
          medicineName: `${medicine.brandName} ${medicine.strength}`,
          batchNo: input.batchNo.trim().toUpperCase(),
          expiryDate: input.expiryDate,
          ...(input.supplierId ? { supplierId: input.supplierId } : {}),
          ...(input.supplierName ? { supplierName: input.supplierName } : {}),
          purchaseRate: Number(input.purchaseRate) || 0,
          mrp: Number(input.mrp) || 0,
          saleRate: Number(input.saleRate) || 0,
          quantity: newQty,
          initialQuantity: newQty,
          status,
          receivedDate: todayISO(),
          createdAt: now,
          updatedAt: now,
        };
        tx.set(batchRef, createdBatch);
      }

      if (!input.blockAction) {
        tx.update(medRef, { totalStock: nextTotal, updatedAt: now });
      }

      const mov: StockMovement = {
        id: movementId,
        medicineId: medicine.id,
        medicineName: `${medicine.brandName} ${medicine.strength}`,
        batchId,
        batchNo: input.batchNo.trim().toUpperCase(),
        movementType: input.movementType,
        quantityDelta: input.blockAction ? 0 : newQty - prevQty,
        previousQty: prevQty,
        newQty,
        referenceType: 'manual',
        referenceId: batchId,
        reason: input.reason.slice(0, 240),
        userId: user.uid,
        userName: user.name,
        createdAt: now,
      };
      tx.set(movRef, mov);
    });

    await logAudit(
      user,
      input.blockAction ? `Batch ${input.blockAction}` : `Stock ${input.movementType}`,
      'batch',
      `${medicine.brandName} batch ${input.batchNo}: ${input.reason}`,
      batchId
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `medicine_batches/${batchId}`);
  }
}

export async function saveSupplier(
  user: UserProfile,
  data: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Supplier> {
  const now = new Date().toISOString();
  const id = data.id || makeId('sup');
  const ref = doc(db, 'suppliers', id);
  try {
    const snap = data.id ? await getDoc(ref) : null;
    const prev = snap?.exists() ? (snap.data() as Supplier) : null;
    const supplier: Supplier = {
      id,
      name: data.name.trim(),
      contactPerson: data.contactPerson?.trim() || '',
      phone: data.phone.trim(),
      email: data.email?.trim() || '',
      address: data.address?.trim() || '',
      gstNumber: data.gstNumber?.trim() || '',
      paymentTerms: data.paymentTerms?.trim() || 'Net 30',
      outstandingBalance: Number(data.outstandingBalance) || 0,
      active: Boolean(data.active),
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    };
    await setDoc(ref, supplier);
    await logAudit(user, data.id ? 'Updated Supplier' : 'Created Supplier', 'supplier', supplier.name, id);
    return supplier;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `suppliers/${id}`);
  }
}

export async function createOrReceivePurchase(
  user: UserProfile,
  purchase: Omit<Purchase, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  receiveNow: boolean
): Promise<Purchase> {
  const now = new Date().toISOString();
  const id = makeId('pur');
  const created: Purchase = {
    ...purchase,
    id,
    status: receiveNow ? 'received' : purchase.status,
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await runTransaction(db, async (tx) => {
      // Perform all reads first in Firestore transactions
      const items = created.items || [];
      const medSnapshots = [];
      if (receiveNow) {
        for (const item of items) {
          const medSnap = await tx.get(doc(db, 'medicines', item.medicineId));
          medSnapshots.push({ item, medSnap });
        }
      }

      tx.set(doc(db, 'purchases', id), created);

      if (receiveNow) {
        for (const { item, medSnap } of medSnapshots) {
          if (!medSnap.exists()) continue;
          const med = medSnap.data() as Medicine;
          const batchId = makeId('bat');
          const movId = makeId('mov');
          const qty = Math.max(0, Number(item.quantity) || 0);
          const nextTotal = med.totalStock + qty;

          const batch: MedicineBatch = {
            id: batchId,
            medicineId: med.id,
            medicineName: `${med.brandName} ${med.strength}`,
            batchNo: item.batchNo.trim().toUpperCase(),
            expiryDate: item.expiryDate,
            supplierId: created.supplierId,
            supplierName: created.supplierName,
            purchaseRate: Number(item.purchaseRate) || 0,
            mrp: Number(item.mrp) || 0,
            saleRate: Number(item.mrp) || 0,
            quantity: qty,
            initialQuantity: qty,
            status: computeBatchStatus(qty, item.expiryDate, 'active', med.reorderLevel),
            receivedDate: created.invoiceDate,
            createdAt: now,
            updatedAt: now,
          };

          tx.set(doc(db, 'medicine_batches', batchId), batch);
          tx.update(doc(db, 'medicines', med.id), { totalStock: nextTotal, updatedAt: now });
          tx.set(doc(db, 'stock_movements', movId), {
            id: movId,
            medicineId: med.id,
            medicineName: `${med.brandName} ${med.strength}`,
            batchId,
            batchNo: batch.batchNo,
            movementType: 'purchase_receive',
            quantityDelta: qty,
            previousQty: 0,
            newQty: qty,
            referenceType: 'purchase',
            referenceId: id,
            reason: `Received against PO ${created.invoiceNo}`,
            userId: user.uid,
            userName: user.name,
            createdAt: now,
          } satisfies StockMovement);
        }
      }
    });

    await logAudit(
      user,
      receiveNow ? 'Received Purchase' : 'Created Purchase Draft',
      'purchase',
      `${created.invoiceNo} from ${created.supplierName} (₹${created.grandTotal.toFixed(2)})`,
      id
    );
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `purchases/${id}`);
  }
}

export async function markPurchaseReceived(
  user: UserProfile,
  purchase: Purchase
): Promise<void> {
  if (purchase.status === 'received' || purchase.status === 'cancelled') return;
  const now = new Date().toISOString();
  try {
    await runTransaction(db, async (tx) => {
      const items = purchase.items || [];
      const medSnapshots = [];
      for (const item of items) {
        const medSnap = await tx.get(doc(db, 'medicines', item.medicineId));
        medSnapshots.push({ item, medSnap });
      }

      tx.update(doc(db, 'purchases', purchase.id), {
        status: 'received',
        updatedAt: now,
      });

      for (const { item, medSnap } of medSnapshots) {
        if (!medSnap.exists()) continue;
        const med = medSnap.data() as Medicine;
        const batchId = makeId('bat');
        const movId = makeId('mov');
        const qty = Math.max(0, Number(item.quantity) || 0);
        tx.set(doc(db, 'medicine_batches', batchId), {
          id: batchId,
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchNo: item.batchNo.trim().toUpperCase(),
          expiryDate: item.expiryDate,
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
          purchaseRate: Number(item.purchaseRate) || 0,
          mrp: Number(item.mrp) || 0,
          saleRate: Number(item.mrp) || 0,
          quantity: qty,
          initialQuantity: qty,
          status: computeBatchStatus(qty, item.expiryDate, 'active', med.reorderLevel),
          receivedDate: todayISO(),
          createdAt: now,
          updatedAt: now,
        } satisfies MedicineBatch);
        tx.update(doc(db, 'medicines', med.id), {
          totalStock: med.totalStock + qty,
          updatedAt: now,
        });
        tx.set(doc(db, 'stock_movements', movId), {
          id: movId,
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchId,
          batchNo: item.batchNo.trim().toUpperCase(),
          movementType: 'purchase_receive',
          quantityDelta: qty,
          previousQty: 0,
          newQty: qty,
          referenceType: 'purchase',
          referenceId: purchase.id,
          reason: `Received PO ${purchase.invoiceNo}`,
          userId: user.uid,
          userName: user.name,
          createdAt: now,
        } satisfies StockMovement);
      }
    });
    await logAudit(user, 'Received Purchase Order', 'purchase', `Confirmed receipt of ${purchase.invoiceNo}`, purchase.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `purchases/${purchase.id}`);
  }
}

export async function saveCustomer(
  user: UserProfile,
  data: Omit<Customer, 'id' | 'customerCode' | 'totalOrders' | 'totalSpent' | 'createdAt' | 'updatedAt'> & {
    id?: string;
    customerCode?: string;
  }
): Promise<Customer> {
  const now = new Date().toISOString();
  const id = data.id || makeId('cus');
  const ref = doc(db, 'customers', id);
  try {
    const snap = data.id ? await getDoc(ref) : null;
    const prev = snap?.exists() ? (snap.data() as Customer) : null;
    const customer: Customer = {
      id,
      customerCode: prev?.customerCode || data.customerCode || `CUST-${Date.now().toString().slice(-5)}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || '',
      address: data.address?.trim() || '',
      city: data.city?.trim() || '',
      pincode: data.pincode?.trim() || '',
      allergies: data.allergies?.trim() || '',
      notes: data.notes?.trim() || '',
      dataConsent: Boolean(data.dataConsent),
      aiChatConsent: Boolean(data.aiChatConsent),
      whatsappOptIn: Boolean(data.whatsappOptIn),
      ...(data.linkedUserId ? { linkedUserId: data.linkedUserId } : {}),
      totalOrders: prev?.totalOrders ?? 0,
      totalSpent: prev?.totalSpent ?? 0,
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    };
    await setDoc(ref, customer);
    await logAudit(user, data.id ? 'Updated Customer' : 'Registered Customer', 'customer', `${customer.name} (${customer.phone})`, id);
    return customer;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `customers/${id}`);
  }
}

export async function completeSaleTransaction(
  user: UserProfile,
  invoicePrefix: string,
  payload: {
    customer?: Customer | null;
    customerName: string;
    customerPhone?: string;
    items: SaleLineItem[];
    paymentMethod: Sale['paymentMethod'];
    paymentReference?: string;
    notes?: string;
  }
): Promise<Sale> {
  const now = new Date().toISOString();
  const saleDate = todayISO();
  const compactDate = saleDate.replace(/-/g, '');
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  const invoiceNo = `${invoicePrefix || 'SHIV'}-${compactDate}-${seq}`;
  const saleId = makeId('sal');

  const subtotal = payload.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const discountTotal = payload.items.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice * (item.discountPercent / 100),
    0
  );
  const taxTotal = payload.items.reduce((acc, item) => acc + item.taxAmount, 0);
  const rawTotal = subtotal - discountTotal + taxTotal;
  const grandTotal = Math.round(rawTotal);
  const roundOff = Number((grandTotal - rawTotal).toFixed(2));

  const saleRecord: Sale = {
    id: saleId,
    invoiceNo,
    saleDate,
    ...(payload.customer?.id ? { customerId: payload.customer.id } : {}),
    customerName: payload.customer?.name || payload.customerName.trim() || 'Walk-in Customer',
    customerPhone: payload.customer?.phone || payload.customerPhone?.trim() || '',
    ...(payload.customer?.linkedUserId ? { customerUserId: payload.customer.linkedUserId } : {}),
    status: 'completed',
    items: payload.items,
    subtotal: Number(subtotal.toFixed(2)),
    discountTotal: Number(discountTotal.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    roundOff,
    grandTotal,
    paymentMethod: payload.paymentMethod,
    paymentStatus: 'paid',
    paymentReference: payload.paymentReference?.trim() || '',
    cashierId: user.uid,
    cashierName: user.name,
    notes: payload.notes?.trim() || '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await runTransaction(db, async (tx) => {
      // Read all unique batches and medicines upfront
      const batchSnaps = new Map<string, MedicineBatch>();
      const medSnaps = new Map<string, Medicine>();

      for (const item of payload.items) {
        if (!batchSnaps.has(item.batchId)) {
          const bSnap = await tx.get(doc(db, 'medicine_batches', item.batchId));
          if (!bSnap.exists()) throw new Error(`Batch ${item.batchNo} no longer exists.`);
          batchSnaps.set(item.batchId, bSnap.data() as MedicineBatch);
        }
        if (!medSnaps.has(item.medicineId)) {
          const mSnap = await tx.get(doc(db, 'medicines', item.medicineId));
          if (!mSnap.exists()) throw new Error(`Medicine ${item.medicineName} not found.`);
          medSnaps.set(item.medicineId, mSnap.data() as Medicine);
        }
      }

      const custRef = payload.customer?.id ? doc(db, 'customers', payload.customer.id) : null;
      const custSnap = custRef ? await tx.get(custRef) : null;

      // Validate stock and expiry atomically
      const runningBatchQty = new Map<string, number>();
      const runningMedQty = new Map<string, number>();
      batchSnaps.forEach((b, k) => runningBatchQty.set(k, b.quantity));
      medSnaps.forEach((m, k) => runningMedQty.set(k, m.totalStock));

      for (const item of payload.items) {
        const batch = batchSnaps.get(item.batchId)!;
        if (batch.status === 'blocked' || batch.status === 'expired') {
          throw new Error(`Batch ${batch.batchNo} of ${item.medicineName} is ${batch.status} and cannot be sold.`);
        }
        const currBatchQty = runningBatchQty.get(item.batchId)!;
        if (item.quantity > currBatchQty) {
          throw new Error(
            `Insufficient stock for ${item.medicineName} (Batch ${batch.batchNo}). Available: ${currBatchQty}`
          );
        }
        runningBatchQty.set(item.batchId, currBatchQty - item.quantity);
        runningMedQty.set(item.medicineId, Math.max(0, runningMedQty.get(item.medicineId)! - item.quantity));
      }

      // Commit updates
      runningBatchQty.forEach((newQty, batchId) => {
        const b = batchSnaps.get(batchId)!;
        const m = medSnaps.get(b.medicineId)!;
        const nextStatus = computeBatchStatus(newQty, b.expiryDate, b.status, m.reorderLevel);
        tx.update(doc(db, 'medicine_batches', batchId), {
          quantity: newQty,
          status: nextStatus,
          updatedAt: now,
        });
      });

      runningMedQty.forEach((newTotal, medId) => {
        tx.update(doc(db, 'medicines', medId), {
          totalStock: newTotal,
          updatedAt: now,
        });
      });

      tx.set(doc(db, 'sales', saleId), saleRecord);

      // Stock movement audit records
      for (const item of payload.items) {
        const b = batchSnaps.get(item.batchId)!;
        const movId = makeId('mov');
        tx.set(doc(db, 'stock_movements', movId), {
          id: movId,
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          batchId: item.batchId,
          batchNo: item.batchNo,
          movementType: 'sale',
          quantityDelta: -item.quantity,
          previousQty: b.quantity,
          newQty: Math.max(0, b.quantity - item.quantity),
          referenceType: 'sale',
          referenceId: saleId,
          reason: `Invoice ${invoiceNo}`,
          userId: user.uid,
          userName: user.name,
          createdAt: now,
        } satisfies StockMovement);
      }

      if (custRef && custSnap?.exists()) {
        const custData = custSnap.data() as Customer;
        tx.update(custRef, {
          totalOrders: (custData.totalOrders || 0) + 1,
          totalSpent: Number(((custData.totalSpent || 0) + grandTotal).toFixed(2)),
          updatedAt: now,
        });
      }
    });

    await logAudit(user, 'Completed Sale', 'sale', `Invoice ${invoiceNo} (${saleRecord.customerName}) — ₹${grandTotal}`, saleId);
    return saleRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sales/${saleId}`);
  }
}

export async function processSaleReturn(user: UserProfile, sale: Sale): Promise<void> {
  if (sale.status === 'returned') return;
  const now = new Date().toISOString();
  try {
    await runTransaction(db, async (tx) => {
      const items = sale.items || [];
      const bSnaps = new Map<string, MedicineBatch>();
      const mSnaps = new Map<string, Medicine>();

      for (const item of items) {
        if (!bSnaps.has(item.batchId)) {
          const bs = await tx.get(doc(db, 'medicine_batches', item.batchId));
          if (bs.exists()) bSnaps.set(item.batchId, bs.data() as MedicineBatch);
        }
        if (!mSnaps.has(item.medicineId)) {
          const ms = await tx.get(doc(db, 'medicines', item.medicineId));
          if (ms.exists()) mSnaps.set(item.medicineId, ms.data() as Medicine);
        }
      }

      tx.update(doc(db, 'sales', sale.id), {
        status: 'returned',
        paymentStatus: 'refunded',
        updatedAt: now,
      });

      for (const item of items) {
        const b = bSnaps.get(item.batchId);
        const m = mSnaps.get(item.medicineId);
        if (b && m) {
          const newQty = b.quantity + item.quantity;
          tx.update(doc(db, 'medicine_batches', item.batchId), {
            quantity: newQty,
            status: computeBatchStatus(newQty, b.expiryDate, b.status === 'depleted' ? 'active' : b.status, m.reorderLevel),
            updatedAt: now,
          });
          tx.update(doc(db, 'medicines', item.medicineId), {
            totalStock: m.totalStock + item.quantity,
            updatedAt: now,
          });
          const movId = makeId('mov');
          tx.set(doc(db, 'stock_movements', movId), {
            id: movId,
            medicineId: item.medicineId,
            medicineName: item.medicineName,
            batchId: item.batchId,
            batchNo: item.batchNo,
            movementType: 'sale_return',
            quantityDelta: item.quantity,
            previousQty: b.quantity,
            newQty,
            referenceType: 'sale_return',
            referenceId: sale.id,
            reason: `Return reversal of ${sale.invoiceNo}`,
            userId: user.uid,
            userName: user.name,
            createdAt: now,
          } satisfies StockMovement);
        }
      }
    });
    await logAudit(user, 'Processed Sale Return', 'sale', `Reversed invoice ${sale.invoiceNo} and restored batch stock`, sale.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `sales/${sale.id}`);
  }
}

export async function createPrescription(
  user: UserProfile,
  data: {
    customerId?: string;
    customerName: string;
    doctorName?: string;
    medicineNames: string;
    fileRef?: string;
    notes?: string;
  }
): Promise<Prescription> {
  const now = new Date().toISOString();
  const id = makeId('rx');
  const record: Prescription = {
    id,
    ...(data.customerId ? { customerId: data.customerId } : {}),
    customerName: data.customerName.trim(),
    doctorName: data.doctorName?.trim() || '',
    medicineNames: data.medicineNames.trim(),
    fileRef: data.fileRef?.trim() || '',
    notes: data.notes?.trim() || '',
    status: 'pending',
    uploadedBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'prescriptions', id), record);
    await logAudit(user, 'Submitted Prescription', 'prescription', `${record.customerName} — ${record.medicineNames}`, id);
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `prescriptions/${id}`);
  }
}

export async function reviewPrescription(
  user: UserProfile,
  id: string,
  status: Prescription['status'],
  reviewNotes: string
): Promise<void> {
  const now = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'prescriptions', id), {
      status,
      reviewerId: user.uid,
      reviewerName: user.name,
      reviewNotes: reviewNotes.trim(),
      reviewedAt: now,
      updatedAt: now,
    });
    await logAudit(user, 'Reviewed Prescription', 'prescription', `Marked prescription as ${status}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `prescriptions/${id}`);
  }
}

export async function createDeliveryOrder(
  user: UserProfile,
  data: Omit<DeliveryOrder, 'id' | 'orderNo' | 'status' | 'createdBy' | 'createdAt' | 'updatedAt'>
): Promise<DeliveryOrder> {
  const now = new Date().toISOString();
  const id = makeId('del');
  const orderNo = `DEL-${Date.now().toString().slice(-6)}`;
  const order: DeliveryOrder = {
    ...data,
    id,
    orderNo,
    status: data.requiresPrescription ? 'under_review' : 'requested',
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'delivery_orders', id), order);
    await logAudit(user, 'Created Delivery Order', 'delivery', `${orderNo} for ${order.customerName}`, id);
    return order;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `delivery_orders/${id}`);
  }
}

export async function updateDeliveryOrder(
  user: UserProfile,
  id: string,
  updates: Partial<Pick<DeliveryOrder, 'status' | 'paymentStatus' | 'assignedStaffId' | 'assignedStaffName' | 'proofOfDelivery' | 'failedReason' | 'prescriptionApproved'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'delivery_orders', id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    await logAudit(user, 'Updated Delivery', 'delivery', `Updated delivery status to ${updates.status || 'modified'}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `delivery_orders/${id}`);
  }
}

export async function deleteMedicine(user: UserProfile, id: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'medicines', id));
    await logAudit(user, 'Deleted Medicine', 'medicine', `Removed ${name}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `medicines/${id}`);
  }
}

// Explicit one-click demo data seeder for Shiv Pharmacy (Admin only)
export async function seedDemoPharmacyData(user: UserProfile): Promise<void> {
  const now = new Date().toISOString();
  const today = todayISO();
  const offsetDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  try {
    const batch = writeBatch(db);

    const sup1: Supplier = {
      id: 'sup_medlife_01',
      name: 'MedLife Pharma Distributors',
      contactPerson: 'Rajesh Patel',
      phone: '+91 98251 33401',
      email: 'orders@medlifepharma.in',
      address: 'GIDC Phase II, Naroda, Ahmedabad',
      gstNumber: '24AAACM8210K1Z2',
      paymentTerms: 'Net 30',
      outstandingBalance: 14200,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    const sup2: Supplier = {
      id: 'sup_gujcare_02',
      name: 'Gujarat Healthcare Wholesale',
      contactPerson: 'Meena Shah',
      phone: '+91 99099 77812',
      email: 'dispatch@gujcare.in',
      address: 'Ashram Road, Ahmedabad',
      gstNumber: '24AABCG5421M1Z8',
      paymentTerms: 'Net 15',
      outstandingBalance: 5800,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'suppliers', sup1.id), sup1);
    batch.set(doc(db, 'suppliers', sup2.id), sup2);

    const meds: Medicine[] = [
      {
        id: 'med_dolo_650',
        genericName: 'Paracetamol',
        brandName: 'Dolo 650',
        strength: '650 mg',
        dosageForm: 'Tablet',
        packSize: '15 Tabs / Strip',
        category: 'Fever & Pain',
        barcode: '8901234500012',
        sku: 'SHV-DOLO650',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'OTC',
        manufacturer: 'Micro Labs',
        reorderLevel: 30,
        requiresPrescription: false,
        rackLocation: 'A-1',
        totalStock: 140,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_amox_625',
        genericName: 'Amoxicillin + Clavulanic Acid',
        brandName: 'Augmentin 625 Duo',
        strength: '625 mg',
        dosageForm: 'Tablet',
        packSize: '10 Tabs / Strip',
        category: 'Antibiotics',
        barcode: '8901234500029',
        sku: 'SHV-AUG625',
        hsnCode: '30041020',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'GSK Pharma',
        reorderLevel: 20,
        requiresPrescription: true,
        rackLocation: 'B-2',
        totalStock: 18,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_pan_40',
        genericName: 'Pantoprazole Sodium',
        brandName: 'Pan-D',
        strength: '40 mg',
        dosageForm: 'Capsule',
        packSize: '15 Caps / Strip',
        category: 'Gastro Care',
        barcode: '8901234500036',
        sku: 'SHV-PAND40',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'Alkem Laboratories',
        reorderLevel: 25,
        requiresPrescription: true,
        rackLocation: 'A-4',
        totalStock: 75,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_cetirizine_10',
        genericName: 'Cetirizine Hydrochloride',
        brandName: 'Cetrizet 10',
        strength: '10 mg',
        dosageForm: 'Tablet',
        packSize: '10 Tabs / Strip',
        category: 'Allergy & Cold',
        barcode: '8901234500043',
        sku: 'SHV-CET10',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'OTC',
        manufacturer: 'Sun Pharma',
        reorderLevel: 20,
        requiresPrescription: false,
        rackLocation: 'C-1',
        totalStock: 12,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_metformin_500',
        genericName: 'Metformin Hydrochloride',
        brandName: 'Glycomet GP1',
        strength: '500 mg',
        dosageForm: 'Tablet',
        packSize: '15 Tabs / Strip',
        category: 'Diabetes Care',
        barcode: '8901234500050',
        sku: 'SHV-GLY500',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'USV Pvt Ltd',
        reorderLevel: 25,
        requiresPrescription: true,
        rackLocation: 'D-3',
        totalStock: 60,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_ors_sachet',
        genericName: 'Oral Rehydration Salts WHO',
        brandName: 'Electral ORS',
        strength: '21.8 g',
        dosageForm: 'Sachet',
        packSize: '1 Sachet',
        category: 'Hydration & First Aid',
        barcode: '8901234500067',
        sku: 'SHV-ORS01',
        hsnCode: '30049099',
        gstPercent: 5,
        scheduleType: 'OTC',
        manufacturer: 'FDC Limited',
        reorderLevel: 40,
        requiresPrescription: false,
        rackLocation: 'C-4',
        totalStock: 95,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ];
    meds.forEach((m) => batch.set(doc(db, 'medicines', m.id), m));

    const batches: MedicineBatch[] = [
      {
        id: 'bat_dolo_01',
        medicineId: 'med_dolo_650',
        medicineName: 'Dolo 650 650 mg',
        batchNo: 'DL2608A',
        expiryDate: offsetDate(220),
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 21,
        mrp: 34,
        saleRate: 32,
        quantity: 140,
        initialQuantity: 200,
        status: 'active',
        receivedDate: offsetDate(-40),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_aug_01',
        medicineId: 'med_amox_625',
        medicineName: 'Augmentin 625 Duo 625 mg',
        batchNo: 'AG2604X',
        expiryDate: offsetDate(24), // Near expiry alert!
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 158,
        mrp: 223,
        saleRate: 210,
        quantity: 18, // Low stock alert!
        initialQuantity: 60,
        status: 'low',
        receivedDate: offsetDate(-90),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_pan_01',
        medicineId: 'med_pan_40',
        medicineName: 'Pan-D 40 mg',
        batchNo: 'PD2611K',
        expiryDate: offsetDate(180),
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 138,
        mrp: 215,
        saleRate: 199,
        quantity: 75,
        initialQuantity: 100,
        status: 'active',
        receivedDate: offsetDate(-25),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_cet_exp',
        medicineId: 'med_cetirizine_10',
        medicineName: 'Cetrizet 10 10 mg',
        batchNo: 'CT2409E',
        expiryDate: offsetDate(-12), // Expired alert!
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 11,
        mrp: 22,
        saleRate: 20,
        quantity: 12,
        initialQuantity: 50,
        status: 'expired',
        receivedDate: offsetDate(-320),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_gly_01',
        medicineId: 'med_metformin_500',
        medicineName: 'Glycomet GP1 500 mg',
        batchNo: 'GL2609B',
        expiryDate: offsetDate(42), // Expiring soon alert!
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 92,
        mrp: 148,
        saleRate: 138,
        quantity: 60,
        initialQuantity: 90,
        status: 'active',
        receivedDate: offsetDate(-60),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_ors_01',
        medicineId: 'med_ors_sachet',
        medicineName: 'Electral ORS 21.8 g',
        batchNo: 'EL2612M',
        expiryDate: offsetDate(310),
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 15,
        mrp: 24,
        saleRate: 22,
        quantity: 95,
        initialQuantity: 150,
        status: 'active',
        receivedDate: offsetDate(-15),
        createdAt: now,
        updatedAt: now,
      },
    ];
    batches.forEach((b) => batch.set(doc(db, 'medicine_batches', b.id), b));

    const customers: Customer[] = [
      {
        id: 'cus_ananya_01',
        customerCode: 'CUST-1001',
        name: 'Ananya Desai',
        phone: '9876543210',
        email: 'ananya.desai@example.com',
        address: 'B-402 Navrang Residency, Bodakdev',
        city: 'Ahmedabad',
        pincode: '380054',
        allergies: 'Sulfa drugs',
        notes: 'Prefers evening delivery after 6 PM',
        dataConsent: true,
        aiChatConsent: true,
        whatsappOptIn: true,
        totalOrders: 4,
        totalSpent: 2840,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cus_vikram_02',
        customerCode: 'CUST-1002',
        name: 'Vikram Mehta',
        phone: '9825012345',
        email: 'vikram.mehta@example.com',
        address: '12 Shanti Nagar, Satellite',
        city: 'Ahmedabad',
        pincode: '380015',
        allergies: 'None reported',
        notes: 'Monthly diabetes refill reminder',
        dataConsent: true,
        aiChatConsent: false,
        whatsappOptIn: true,
        totalOrders: 7,
        totalSpent: 5190,
        createdAt: now,
        updatedAt: now,
      },
    ];
    customers.forEach((c) => batch.set(doc(db, 'customers', c.id), c));

    const sampleSale: Sale = {
      id: 'sal_demo_01',
      invoiceNo: `SHIV-${today.replace(/-/g, '')}-1001`,
      saleDate: today,
      customerId: customers[0].id,
      customerName: customers[0].name,
      customerPhone: customers[0].phone,
      status: 'completed',
      items: [
        {
          medicineId: 'med_dolo_650',
          medicineName: 'Dolo 650 650 mg',
          batchId: 'bat_dolo_01',
          batchNo: 'DL2608A',
          expiryDate: offsetDate(220),
          hsnCode: '30049099',
          quantity: 3,
          unitPrice: 32,
          purchaseRate: 21,
          discountPercent: 0,
          gstPercent: 12,
          taxAmount: 11.52,
          lineTotal: 107.52,
        },
        {
          medicineId: 'med_pan_40',
          medicineName: 'Pan-D 40 mg',
          batchId: 'bat_pan_01',
          batchNo: 'PD2611K',
          expiryDate: offsetDate(180),
          hsnCode: '30049099',
          quantity: 2,
          unitPrice: 199,
          purchaseRate: 138,
          discountPercent: 5,
          gstPercent: 12,
          taxAmount: 45.37,
          lineTotal: 423.47,
        },
      ],
      subtotal: 494,
      discountTotal: 19.9,
      taxTotal: 56.89,
      roundOff: 0.01,
      grandTotal: 531,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      paymentReference: 'UPI435712890',
      cashierId: user.uid,
      cashierName: user.name,
      notes: 'Regular counter bill',
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'sales', sampleSale.id), sampleSale);

    const samplePurchase: Purchase = {
      id: 'pur_demo_01',
      invoiceNo: 'ML-2026-884',
      invoiceDate: today,
      supplierId: sup1.id,
      supplierName: sup1.name,
      status: 'received',
      items: [
        {
          medicineId: 'med_dolo_650',
          medicineName: 'Dolo 650 650 mg',
          batchNo: 'DL2608A',
          expiryDate: offsetDate(220),
          quantity: 100,
          purchaseRate: 21,
          mrp: 34,
          gstPercent: 12,
          discountPercent: 0,
          lineTotal: 2352,
        },
      ],
      subtotal: 2100,
      discountTotal: 0,
      taxTotal: 252,
      grandTotal: 2352,
      paidAmount: 2352,
      paymentStatus: 'paid',
      notes: 'Restock consignment',
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'purchases', samplePurchase.id), samplePurchase);

    const sampleRx: Prescription = {
      id: 'rx_demo_01',
      customerId: customers[1].id,
      customerName: customers[1].name,
      doctorName: 'Dr. R. K. Joshi (MD)',
      medicineNames: 'Glycomet GP1 500 mg (2 strips), Augmentin 625 Duo (1 strip)',
      fileRef: 'RX-2026-1042.pdf',
      notes: 'Monthly diabetic refill and throat infection course',
      status: 'pending',
      uploadedBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'prescriptions', sampleRx.id), sampleRx);

    const sampleDelivery: DeliveryOrder = {
      id: 'del_demo_01',
      orderNo: 'DEL-804120',
      customerId: customers[0].id,
      customerName: customers[0].name,
      customerPhone: customers[0].phone,
      addressSnapshot: 'B-402 Navrang Residency, Bodakdev, Ahmedabad 380054',
      instructions: 'Call on arrival; ring bell twice',
      itemsSummary: 'Dolo 650 (2 strips), Electral ORS (5 sachets)',
      medicineCount: 7,
      requiresPrescription: false,
      prescriptionApproved: true,
      deliveryFee: 30,
      orderAmount: 204,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      status: 'requested',
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'delivery_orders', sampleDelivery.id), sampleDelivery);

    batch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_STORE_SETTINGS,
      demoSeeded: true,
      updatedAt: now,
      updatedBy: user.uid,
    });

    await batch.commit();
    await logAudit(user, 'Seeded Demo Data', 'system', 'Loaded sample Shiv Pharmacy medicines, batches, alerts, sales, and delivery orders');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'demo_seed');
  }
}
```


## File: src/lib/supabase.ts

```typescript
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Single singleton Supabase client for Shiv Medical.
 * Only reads public/publishable client environment variables.
 * Never place or read a Supabase service_role / secret key in browser code.
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(supabaseUrl)
);

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
    );
  }
  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return clientInstance;
}
```


## File: src/lib/supabaseDb.ts

```typescript
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';

export type SupabaseRole =
  | 'admin'
  | 'pharmacist'
  | 'sales'
  | 'staff'
  | 'inventory'
  | 'delivery'
  | 'customer';

export interface SupabaseUserProfile {
  id: string;
  full_name: string;
  email: string;
  role: SupabaseRole;
  active: boolean;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupabaseMedicine {
  id: string;
  medicine_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  category: string;
  manufacturer: string | null;
  batch_number: string;
  hsn_code: string | null;
  gst_percent: number;
  schedule_type: 'OTC' | 'H' | 'H1' | 'X';
  requires_prescription: boolean;
  purchase_price: number;
  selling_price: number;
  reorder_level: number;
  expiry_date: string;
  active: boolean;
  inventory?: {
    id: string;
    stock_quantity: number;
    rack_location: string | null;
    is_blocked: boolean;
    updated_at: string;
  }[];
  created_at: string;
  updated_at: string;
}

export interface SupabaseSale {
  id: string;
  invoice_no: string;
  customer_name: string;
  customer_phone: string | null;
  subtotal: number;
  discount_total: number;
  tax_total: number;
  total_amount: number;
  payment_method: 'cash' | 'upi' | 'card' | 'mixed';
  payment_reference: string | null;
  status: 'completed' | 'returned' | 'partially_returned' | 'cancelled';
  cashier_id: string;
  sale_date: string;
}

export interface SaleItemInput {
  medicine_id: string;
  quantity: number;
  discount_percent?: number;
}

// ---------------------------------------------------------------------------
// Input validation helpers
// ---------------------------------------------------------------------------
function assertEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 160) {
    throw new Error('Please enter a valid email address.');
  }
  return clean;
}

function assertNonEmpty(value: string, label: string, maxLen = 160): string {
  const clean = value.trim();
  if (!clean || clean.length > maxLen) {
    throw new Error(`${label} is required (max ${maxLen} characters).`);
  }
  return clean;
}

// ---------------------------------------------------------------------------
// Authentication (Registration, Login, Logout, Password Reset, Sessions)
// ---------------------------------------------------------------------------
export async function registerUser(fullName: string, email: string, password: string) {
  const supabase = getSupabaseClient();
  const validName = assertNonEmpty(fullName, 'Full name', 120);
  const validEmail = assertEmail(email);
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  const { data, error } = await supabase.auth.signUp({
    email: validEmail,
    password,
    options: {
      data: { full_name: validName },
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function loginUser(email: string, password: string) {
  const supabase = getSupabaseClient();
  const validEmail = assertEmail(email);
  if (!password) throw new Error('Password is required.');
  const { data, error } = await supabase.auth.signInWithPassword({
    email: validEmail,
    password,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function logoutUser() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function requestPasswordReset(email: string, redirectTo?: string) {
  const supabase = getSupabaseClient();
  const validEmail = assertEmail(email);
  const { error } = await supabase.auth.resetPasswordForEmail(validEmail, {
    redirectTo: redirectTo || `${window.location.origin}/`,
  });
  if (error) throw new Error(error.message);
}

export async function getActiveSession(): Promise<Session | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  return data.session;
}

export function subscribeAuthChanges(
  callback: (session: Session | null, user: User | null) => void
) {
  const supabase = getSupabaseClient();
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session, session?.user ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export async function fetchUserProfile(userId: string): Promise<SupabaseUserProfile | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, email, role, active, phone, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as SupabaseUserProfile | null;
}

// ---------------------------------------------------------------------------
// Medicines CRUD & SEARCH
// ---------------------------------------------------------------------------
export async function fetchMedicines(): Promise<SupabaseMedicine[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, medicine_name, generic_name, strength, dosage_form, category, manufacturer, batch_number, hsn_code, gst_percent, schedule_type, requires_prescription, purchase_price, selling_price, reorder_level, expiry_date, active, created_at, updated_at, inventory(id, stock_quantity, rack_location, is_blocked, updated_at)'
    )
    .order('medicine_name', { ascending: true })
    .limit(250);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseMedicine[];
}

export async function searchMedicines(term: string): Promise<SupabaseMedicine[]> {
  const supabase = getSupabaseClient();
  const clean = term.trim().replace(/[%,()]/g, '');
  if (!clean) return fetchMedicines();

  const pattern = `%${clean}%`;
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, medicine_name, generic_name, strength, dosage_form, category, manufacturer, batch_number, hsn_code, gst_percent, schedule_type, requires_prescription, purchase_price, selling_price, reorder_level, expiry_date, active, created_at, updated_at, inventory(id, stock_quantity, rack_location, is_blocked, updated_at)'
    )
    .or(
      `medicine_name.ilike.${pattern},generic_name.ilike.${pattern},category.ilike.${pattern},batch_number.ilike.${pattern}`
    )
    .order('medicine_name', { ascending: true })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseMedicine[];
}

export async function insertMedicine(input: {
  medicine_name: string;
  generic_name: string;
  strength?: string;
  dosage_form?: string;
  category: string;
  manufacturer?: string;
  batch_number: string;
  gst_percent?: number;
  schedule_type?: 'OTC' | 'H' | 'H1' | 'X';
  requires_prescription?: boolean;
  purchase_price: number;
  selling_price: number;
  reorder_level?: number;
  expiry_date: string;
  initial_stock: number;
  rack_location?: string;
}): Promise<SupabaseMedicine> {
  const supabase = getSupabaseClient();
  const medName = assertNonEmpty(input.medicine_name, 'Medicine name');
  const genericName = assertNonEmpty(input.generic_name, 'Generic name');
  const category = assertNonEmpty(input.category, 'Category', 80);
  const batchNo = assertNonEmpty(input.batch_number, 'Batch number', 64).toUpperCase();

  if (input.purchase_price < 0 || input.selling_price < 0) {
    throw new Error('Prices cannot be negative.');
  }
  if (!Number.isInteger(input.initial_stock) || input.initial_stock < 0) {
    throw new Error('Initial stock must be a non-negative whole number.');
  }

  const { data: med, error: medErr } = await supabase
    .from('medicines')
    .insert({
      medicine_name: medName,
      generic_name: genericName,
      strength: (input.strength ?? '').trim(),
      dosage_form: (input.dosage_form ?? 'Tablet').trim(),
      category,
      manufacturer: input.manufacturer?.trim() || null,
      batch_number: batchNo,
      gst_percent: input.gst_percent ?? 12,
      schedule_type: input.schedule_type ?? 'OTC',
      requires_prescription: Boolean(input.requires_prescription),
      purchase_price: input.purchase_price,
      selling_price: input.selling_price,
      reorder_level: input.reorder_level ?? 20,
      expiry_date: input.expiry_date,
      active: true,
    })
    .select()
    .single();
  if (medErr) throw new Error(medErr.message);

  // Create linked inventory row
  const { error: invErr } = await supabase.from('inventory').insert({
    medicine_id: med.id,
    stock_quantity: input.initial_stock,
    rack_location: input.rack_location?.trim() || null,
  });
  if (invErr) throw new Error(invErr.message);

  return med as SupabaseMedicine;
}

export async function updateMedicine(
  medicineId: string,
  updates: Partial<
    Pick<
      SupabaseMedicine,
      | 'medicine_name'
      | 'generic_name'
      | 'strength'
      | 'dosage_form'
      | 'category'
      | 'manufacturer'
      | 'batch_number'
      | 'gst_percent'
      | 'schedule_type'
      | 'requires_prescription'
      | 'purchase_price'
      | 'selling_price'
      | 'reorder_level'
      | 'expiry_date'
      | 'active'
    >
  >
): Promise<SupabaseMedicine> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medicines')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', medicineId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as SupabaseMedicine;
}

export async function deleteMedicine(medicineId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from('medicines').delete().eq('id', medicineId);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// Inventory (Atomic PostgreSQL RPC)
// ---------------------------------------------------------------------------
export async function adjustInventoryStock(
  medicineId: string,
  delta: number,
  movementType: 'stock_in' | 'stock_out' | 'adjustment' | 'damage' = 'adjustment',
  reason = 'Manual stock adjustment'
) {
  const supabase = getSupabaseClient();
  if (!Number.isInteger(delta) || delta === 0) {
    throw new Error('Stock adjustment quantity must be a non-zero integer.');
  }
  const { data, error } = await supabase.rpc('adjust_inventory_stock', {
    p_medicine_id: medicineId,
    p_delta: delta,
    p_movement_type: movementType,
    p_reason: reason.slice(0, 240),
  });
  if (error) throw new Error(error.message);
  return data;
}

// ---------------------------------------------------------------------------
// Sales (Atomic PostgreSQL RPC Transaction)
// ---------------------------------------------------------------------------
export async function fetchSales(): Promise<SupabaseSale[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('sales')
    .select(
      'id, invoice_no, customer_name, customer_phone, subtotal, discount_total, tax_total, total_amount, payment_method, payment_reference, status, cashier_id, sale_date'
    )
    .order('sale_date', { ascending: false })
    .limit(150);
  if (error) throw new Error(error.message);
  return (data ?? []) as SupabaseSale[];
}

export async function createSaleTransaction(params: {
  customerName: string;
  customerPhone?: string;
  paymentMethod: 'cash' | 'upi' | 'card' | 'mixed';
  paymentReference?: string;
  items: SaleItemInput[];
}): Promise<SupabaseSale> {
  const supabase = getSupabaseClient();
  if (!params.items.length) {
    throw new Error('Add at least one medicine item before completing the sale.');
  }
  const { data, error } = await supabase.rpc('process_sale_transaction', {
    p_customer_name: params.customerName.trim() || 'Walk-in Customer',
    p_customer_phone: params.customerPhone?.trim() || '',
    p_payment_method: params.paymentMethod,
    p_payment_reference: params.paymentReference?.trim() || '',
    p_items: params.items,
  });
  if (error) throw new Error(error.message);
  return data as SupabaseSale;
}

// ---------------------------------------------------------------------------
// Realtime Subscriptions (returns cleanup callback)
// ---------------------------------------------------------------------------
export function subscribePharmacyRealtime(handlers: {
  onMedicinesChange?: () => void;
  onInventoryChange?: () => void;
  onSalesChange?: () => void;
}): () => void {
  const supabase = getSupabaseClient();
  const channel = supabase
    .channel('shiv-medical-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, () => {
      handlers.onMedicinesChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => {
      handlers.onInventoryChange?.();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, () => {
      handlers.onSalesChange?.();
    })
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
```


---

# 5. Frontend Components


## File: src/components/AlertsView.tsx

```tsx
import { useMemo, useState } from 'react';
import { AlertTriangle, Ban, CheckCircle2, PackagePlus } from 'lucide-react';
import { EmptyState, PageHeader, StatusText, btnSecondary } from './ui';
import { daysUntil, friendlyErrorMessage } from '../lib/firebase';
import { addOrAdjustBatch } from '../lib/pharmacyDb';
import type { Medicine, MedicineBatch, PageRoute, StoreSettings, UserProfile } from '../types';

type AlertFilter = 'all' | 'expired' | 'near_expiry' | 'low_stock' | 'out_of_stock' | 'blocked';

export function AlertsView({
  user,
  settings,
  medicines,
  batches,
  onReload,
  onNavigate,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  onReload: () => Promise<void>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [filter, setFilter] = useState<AlertFilter>('all');
  const canEdit = ['admin', 'pharmacist', 'inventory'].includes(user.role);

  const data = useMemo(() => {
    const expired = batches.filter(
      (b) => b.quantity > 0 && b.status !== 'blocked' && (b.status === 'expired' || daysUntil(b.expiryDate) <= 0)
    );
    const nearExpiry = batches.filter((b) => {
      const d = daysUntil(b.expiryDate);
      return b.quantity > 0 && b.status !== 'blocked' && d > 0 && d <= settings.expiryAlertDays;
    });
    const blocked = batches.filter((b) => b.status === 'blocked');
    const lowStock = medicines.filter((m) => m.totalStock > 0 && m.totalStock <= m.reorderLevel);
    const outOfStock = medicines.filter((m) => m.totalStock === 0);

    return { expired, nearExpiry, blocked, lowStock, outOfStock };
  }, [batches, medicines, settings.expiryAlertDays]);

  const handleToggleBlock = async (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    const unblock = b.status === 'blocked';
    try {
      await addOrAdjustBatch(user, med, {
        batchId: b.id,
        batchNo: b.batchNo,
        expiryDate: b.expiryDate,
        purchaseRate: b.purchaseRate,
        mrp: b.mrp,
        saleRate: b.saleRate,
        quantityDelta: 0,
        movementType: unblock ? 'unblock' : 'block',
        reason: unblock ? 'Released from quarantine' : 'Quarantined from Alerts view',
        blockAction: unblock ? 'unblock' : 'block',
      });
      await onReload();
      onNotify('success', unblock ? `Batch ${b.batchNo} unblocked.` : `Batch ${b.batchNo} blocked from dispensing.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const tabs: { id: AlertFilter; label: string; count: number }[] = [
    {
      id: 'all',
      label: 'All Alerts',
      count:
        data.expired.length +
        data.nearExpiry.length +
        data.lowStock.length +
        data.outOfStock.length +
        data.blocked.length,
    },
    { id: 'expired', label: 'Expired', count: data.expired.length },
    { id: 'near_expiry', label: `≤${settings.expiryAlertDays}d Expiry`, count: data.nearExpiry.length },
    { id: 'low_stock', label: 'Low Stock', count: data.lowStock.length },
    { id: 'out_of_stock', label: 'Out of Stock', count: data.outOfStock.length },
    { id: 'blocked', label: 'Blocked', count: data.blocked.length },
  ];

  const showBatches =
    filter === 'all' || filter === 'expired' || filter === 'near_expiry' || filter === 'blocked';
  const showStock =
    filter === 'all' || filter === 'low_stock' || filter === 'out_of_stock';

  const visibleBatches =
    filter === 'expired'
      ? data.expired
      : filter === 'near_expiry'
        ? data.nearExpiry
        : filter === 'blocked'
          ? data.blocked
          : [...data.expired, ...data.nearExpiry, ...data.blocked];

  const visibleMeds =
    filter === 'low_stock'
      ? data.lowStock
      : filter === 'out_of_stock'
        ? data.outOfStock
        : [...data.outOfStock, ...data.lowStock];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiry & Low-Stock Alerts"
        subtitle={`Threshold window: ${settings.expiryAlertDays} days before expiry · Configurable in Settings`}
        actions={
          ['admin', 'inventory'].includes(user.role) && (
            <button type="button" onClick={() => onNavigate('purchases')} className={btnSecondary}>
              <PackagePlus className="w-4 h-4" />
              Create Restock PO
            </button>
          )
        }
      />

      {/* Segmented Filter Control */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === t.id
                ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                : 'text-[#565269] dark:text-[#b7b3c9]'
            }`}
          >
            {t.label} <span className="font-mono tabular-nums opacity-75">({t.count})</span>
          </button>
        ))}
      </div>

      {visibleBatches.length === 0 && visibleMeds.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle className="w-5 h-5" />}
          title="No alerts in this view"
          description="All matching medicines and batches are within healthy expiry and stock limits."
        />
      ) : (
        <div className="space-y-6">
          {showBatches && visibleBatches.length > 0 && (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#dcdbe6] dark:border-[#2d2942]">
                <h2 className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Batch Expiry & Quarantine Alerts
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-2.5 px-4 font-medium">Medicine</th>
                      <th className="py-2.5 px-4 font-medium">Batch</th>
                      <th className="py-2.5 px-4 font-medium">Expiry Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Qty</th>
                      <th className="py-2.5 px-4 font-medium">Alert State</th>
                      {canEdit && <th className="py-2.5 px-4 font-medium text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {visibleBatches.map((b) => {
                      const d = daysUntil(b.expiryDate);
                      const isBlocked = b.status === 'blocked';
                      const isExp = d <= 0;
                      return (
                        <tr key={b.id}>
                          <td className="py-3 px-4 font-medium">{b.medicineName || b.medicineId}</td>
                          <td className="py-3 px-4 font-mono text-xs">{b.batchNo}</td>
                          <td className="py-3 px-4 font-mono text-xs tabular-nums">
                            {b.expiryDate}
                          </td>
                          <td className="py-3 px-4 font-mono text-right tabular-nums">{b.quantity}</td>
                          <td className="py-3 px-4">
                            <StatusText
                              label={
                                isBlocked
                                  ? 'Blocked / Quarantined'
                                  : isExp
                                    ? 'Expired — Do Not Dispense'
                                    : `Expiring in ${d} days`
                              }
                              tone={isBlocked || isExp ? 'danger' : 'warning'}
                            />
                          </td>
                          {canEdit && (
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleBlock(b)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                              >
                                {isBlocked ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Unblock
                                  </>
                                ) : (
                                  <>
                                    <Ban className="w-3.5 h-3.5 text-red-600" /> Block Batch
                                  </>
                                )}
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {showStock && visibleMeds.length > 0 && (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#dcdbe6] dark:border-[#2d2942]">
                <h2 className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Low & Out-of-Stock Medicines
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-2.5 px-4 font-medium">Medicine</th>
                      <th className="py-2.5 px-4 font-medium">Category</th>
                      <th className="py-2.5 px-4 font-medium text-right">Current Stock</th>
                      <th className="py-2.5 px-4 font-medium text-right">Reorder Level</th>
                      <th className="py-2.5 px-4 font-medium text-right">Suggested Order</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {visibleMeds.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 px-4 font-medium">
                          {m.brandName} <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">{m.strength}</span>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#565269] dark:text-[#b7b3c9]">{m.category}</td>
                        <td className="py-3 px-4 font-mono text-right font-semibold tabular-nums">
                          {m.totalStock}
                        </td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums text-[#76728a]">
                          {m.reorderLevel}
                        </td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums text-[#5425a8] dark:text-[#b799ec] font-semibold">
                          +{Math.max(m.reorderLevel * 2 - m.totalStock, 10)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusText
                            label={m.totalStock === 0 ? 'Out of Stock' : 'Low Stock'}
                            tone={m.totalStock === 0 ? 'danger' : 'warning'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```


## File: src/components/AppShell.tsx

```tsx
import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Pill,
  AlertTriangle,
  Truck,
  Users,
  FileText,
  PackagePlus,
  HeartPulse,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  RefreshCw,
} from 'lucide-react';
import { ROLE_ALLOWED_PAGES, ROLE_LABELS, type PageRoute, type UserProfile } from '../types';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell({
  user,
  activePage,
  onNavigate,
  onLogout,
  onRefresh,
  refreshing,
  alertCount,
  pendingRxCount,
  darkMode,
  onToggleTheme,
  pharmacyName,
  children,
}: {
  user: UserProfile;
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  alertCount: number;
  pendingRxCount: number;
  darkMode: boolean;
  onToggleTheme: () => void;
  pharmacyName: string;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const allowed = ROLE_ALLOWED_PAGES[user.role] || ROLE_ALLOWED_PAGES.customer;

  const allNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'POS & Billing', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Pill },
    {
      id: 'alerts',
      label: 'Expiry & Alerts',
      icon: AlertTriangle,
      badge: alertCount > 0 ? alertCount : undefined,
    },
    { id: 'purchases', label: 'Purchases', icon: PackagePlus },
    { id: 'customers', label: 'Customers', icon: Users },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: FileText,
      badge: pendingRxCount > 0 ? pendingRxCount : undefined,
    },
    { id: 'delivery', label: 'Home Delivery', icon: Truck },
    { id: 'assistant', label: 'Health Assistant', icon: HeartPulse },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];
  const navItems: NavItem[] = allNavItems.filter((item) => allowed.includes(item.id));

  const activeLabel = navItems.find((n) => n.id === activePage)?.label || 'Dashboard';

  const handleSelect = (page: PageRoute) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#dcdbe6] dark:border-[#2d2942] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-lg shiv-brand-3d text-white flex items-center justify-center text-xs font-display font-bold">
            SP
          </div>
          <span className="font-display font-bold text-base tracking-tight text-[#171422] dark:text-[#f2f0f8]">
            {pharmacyName || 'Shiv Pharmacy'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#5425a8] text-white'
                  : 'text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] hover:text-[#171422] dark:hover:text-[#f2f0f8]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`text-xs font-mono tabular-nums font-semibold ${
                    isActive
                      ? 'text-white/90'
                      : item.id === 'alerts'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-[#5425a8] dark:text-[#b799ec]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#dcdbe6] dark:border-[#2d2942] shrink-0">
        <div className="px-1">
          <div className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8] truncate">
            {user.name}
          </div>
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9] truncate mt-0.5">
            {ROLE_LABELS[user.role]}
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#dcdbe6] dark:border-[#2d2942] text-xs font-medium text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] hover:text-[#171422] dark:hover:text-[#f2f0f8] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f5f3fa] dark:bg-[#11101a] text-[#171422] dark:text-[#f2f0f8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-[#191726] border-r border-[#dcdbe6] dark:border-[#2d2942] z-30 no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-[#11101a]/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-[#191726] border-r border-[#dcdbe6] dark:border-[#2d2942] shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#191726]/95 backdrop-blur-sm border-b border-[#dcdbe6] dark:border-[#2d2942] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#76728a] dark:text-[#8b86a3] whitespace-nowrap">
                {pharmacyName || 'Shiv Pharmacy'}
              </span>
              <span className="hidden sm:inline text-[#c4c6d0] dark:text-[#453e63]">/</span>
              <span className="font-semibold text-[#171422] dark:text-[#f2f0f8] truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh workspace data"
              className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {allowed.includes('pos') && activePage !== 'pos' && (
              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                New Bill
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```


## File: src/components/AssistantView.tsx

```tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  ShieldAlert,
  BookOpen,
  Trash2,
  Plus,
  HeartPulse,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { PageHeader, StatusText, btnPrimary, btnSecondary, inputClass } from './ui';
import { auth, db, makeId } from '../lib/firebase';
import type { AiLanguage, AiMessage, AiRiskLevel, AiSession, AiSourceRef, UserProfile } from '../types';

const SAMPLE_PROMPTS: Record<AiLanguage, string[]> = {
  en: [
    'How should I safely store tablets and syrups at home?',
    'What is ORS used for and how should it be mixed?',
    'Why do antibiotics require a prescription?',
    'What should I check before taking paracetamol with cold medicine?',
  ],
  hi: [
    'घर पर दवाइयाँ सुरक्षित रूप से कैसे रखनी चाहिए?',
    'ओआरएस (ORS) का उपयोग कब और कैसे किया जाता है?',
    'एंटीबायोटिक्स के लिए डॉक्टर का पर्चा क्यों ज़रूरी है?',
  ],
  gu: [
    'ઘરે દવાઓ સુરક્ષિત રીતે કેવી રીતે સાચવવી જોઈએ?',
    'ઓઆરએસ (ORS) નો ઉપયોગ ક્યારે અને કેવી રીતે થાય છે?',
    'એન્ટિબાયોટિક્સ માટે ડૉક્ટરનું પ્રિસ્ક્રિપ્શન કેમ જરૂરી છે?',
  ],
};

export function AssistantView({
  user,
  onNotify,
}: {
  user: UserProfile;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [language, setLanguage] = useState<AiLanguage>('en');
  const [consentToSave, setConsentToSave] = useState(false);
  const [sessions, setSessions] = useState<AiSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const q = query(
          collection(db, 'ai_sessions'),
          where('userId', '==', user.uid),
          limit(25)
        );
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => d.data() as AiSession)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setSessions(list);
      } catch {
        // Ignore if user has no sessions yet
      }
    };
    loadSessions();
  }, [user.uid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const openSession = async (session: AiSession) => {
    setActiveSessionId(session.id);
    setLanguage(session.language);
    setConsentToSave(true);
    try {
      const q = query(
        collection(db, 'ai_sessions', session.id, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(60)
      );
      const snap = await getDocs(q);
      setMessages(snap.docs.map((d) => d.data() as AiMessage));
    } catch {
      onNotify('error', 'Could not load saved messages.');
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      await deleteDoc(doc(db, 'ai_sessions', sessionId));
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
      onNotify('success', 'Conversation removed.');
    } catch {
      onNotify('error', 'Unable to delete session.');
    }
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInput('');
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setInput('');
    const now = new Date().toISOString();
    const userMsg: AiMessage = {
      id: makeId('msg'),
      role: 'user',
      content: text,
      createdAt: now,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error('Please sign in again to use the Health Assistant.');

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          message: text,
          language,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        riskLevel?: AiRiskLevel;
        sources?: AiSourceRef[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach health information service.');
      }

      const assistantMsg: AiMessage = {
        id: makeId('msg'),
        role: 'assistant',
        content: data.reply,
        riskLevel: data.riskLevel || 'low',
        sources: data.sources || [],
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Save to Firestore ONLY when user explicitly gives consent
      if (consentToSave) {
        let sessionId = activeSessionId;
        if (!sessionId) {
          sessionId = makeId('ais');
          const session: AiSession = {
            id: sessionId,
            userId: user.uid,
            title: text.slice(0, 60),
            language,
            consentGiven: true,
            createdAt: now,
            updatedAt: assistantMsg.createdAt,
          };
          await setDoc(doc(db, 'ai_sessions', sessionId), session);
          setActiveSessionId(sessionId);
          setSessions((prev) => [session, ...prev]);
        }
        await setDoc(doc(db, 'ai_sessions', sessionId, 'messages', userMsg.id), userMsg);
        await setDoc(doc(db, 'ai_sessions', sessionId, 'messages', assistantMsg.id), assistantMsg);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      onNotify('error', msg);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('msg'),
          role: 'assistant',
          content: msg,
          riskLevel: 'caution',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Health Information Assistant"
        subtitle="General medicine education grounded in reviewed references — not for diagnosis, prescribing, or emergencies"
        actions={
          <div className="flex items-center gap-2">
            <select
              aria-label="Assistant language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as AiLanguage)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726]"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </select>
            <button type="button" onClick={startNewChat} className={btnSecondary}>
              <Plus className="w-4 h-4" /> New Chat
            </button>
          </div>
        }
      />

      {/* Medical Safety Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <div className="leading-relaxed">
          <strong>Medical safety notice:</strong> This assistant provides general educational
          information only. It cannot diagnose symptoms, prescribe medicines, adjust dosages,
          or approve prescriptions. For chest pain, breathing trouble, overdose, severe bleeding,
          or other emergencies, call <strong>108 or 112</strong> immediately.
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Saved Sessions Sidebar */}
        <div className="xl:col-span-3 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-4 space-y-4">
          <label className="flex items-start gap-2.5 text-xs text-[#565269] dark:text-[#b7b3c9] cursor-pointer">
            <input
              type="checkbox"
              checked={consentToSave}
              onChange={(e) => setConsentToSave(e.target.checked)}
              className="rounded accent-[#5425a8] mt-0.5"
            />
            <span>Save chat history to my account (optional privacy consent)</span>
          </label>

          <div className="pt-3 border-t border-[#efecf6] dark:border-[#2d2942]">
            <h3 className="text-xs font-semibold text-[#171422] dark:text-[#f2f0f8] mb-2">
              Saved Conversations ({sessions.length})
            </h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-[#76728a]">
                No saved conversations yet. Check the consent box above to keep future chats.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      activeSessionId === s.id
                        ? 'bg-[#ede6fb] dark:bg-[#2b2640] text-[#5425a8] dark:text-[#d8c8f6]'
                        : 'hover:bg-[#f5f3fa] dark:hover:bg-[#221f33]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openSession(s)}
                      className="text-left truncate flex-1 cursor-pointer font-medium"
                    >
                      {s.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSession(s.id)}
                      aria-label="Delete conversation"
                      className="text-[#76728a] hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Workspace */}
        <div className="xl:col-span-9 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl flex flex-col min-h-[540px] max-h-[680px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4">
                <div className="w-12 h-12 rounded-2xl shiv-brand-3d text-white flex items-center justify-center mb-4">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Ask a general health or medicine-label question
                </h2>
                <p className="text-sm text-[#565269] dark:text-[#b7b3c9] max-w-md mt-1">
                  Answers use reviewed pharmacy education references and direct you to a
                  doctor or registered pharmacist for clinical decisions.
                </p>
                <div className="mt-6 grid sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
                  {SAMPLE_PROMPTS[language].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left p-3 rounded-lg border border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/60 dark:bg-[#221f33]/50 hover:border-[#5425a8]/60 text-xs text-[#171422] dark:text-[#f2f0f8] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isEmergency = msg.riskLevel === 'emergency';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#5425a8] text-white'
                          : isEmergency
                            ? 'bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 text-red-950 dark:text-red-100'
                            : 'bg-[#f5f3fa] dark:bg-[#221f33] text-[#171422] dark:text-[#f2f0f8] border border-[#dcdbe6] dark:border-[#2d2942]'
                      }`}
                    >
                      {!isUser && msg.riskLevel && msg.riskLevel !== 'low' && (
                        <div className="mb-1.5">
                          <StatusText
                            label={
                              msg.riskLevel === 'emergency'
                                ? 'EMERGENCY ESCALATION'
                                : msg.riskLevel === 'refusal'
                                  ? 'CLINICAL BOUNDARY'
                                  : 'CAUTION'
                            }
                            tone={
                              msg.riskLevel === 'emergency'
                                ? 'danger'
                                : msg.riskLevel === 'refusal'
                                  ? 'accent'
                                  : 'warning'
                            }
                          />
                        </div>
                      )}
                      <div>{msg.content}</div>
                      {!isUser && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#dcdbe6] dark:border-[#35304d] space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#565269] dark:text-[#b7b3c9]">
                            <BookOpen className="w-3 h-3" /> Reviewed Sources
                          </div>
                          {msg.sources.map((src, i) => (
                            <div
                              key={`${src.title}_${i}`}
                              className="text-[11px] text-[#76728a] dark:text-[#8b86a3]"
                            >
                              {src.title} · {src.publisher} ({src.reviewedDate})
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-[#f5f3fa] dark:bg-[#221f33] text-xs text-[#565269] dark:text-[#b7b3c9]">
                  Checking reviewed pharmacy guidance...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/50 dark:bg-[#141220] flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'दवाई या सामान्य स्वास्थ्य जानकारी पूछें...'
                  : language === 'gu'
                    ? 'દવા અથવા સામાન્ય આરોગ્ય માહિતી પૂછો...'
                    : 'Ask about medicine labels, storage, or general health education...'
              }
              className={inputClass}
              maxLength={1500}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={btnPrimary}
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
```


## File: src/components/CustomersView.tsx

```tsx
import React, { useMemo, useState } from 'react';
import { Search, UserPlus, Users, Edit3, Eye } from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { InvoiceModal } from './InvoiceModal';
import { formatINR, friendlyErrorMessage } from '../lib/firebase';
import { saveCustomer } from '../lib/pharmacyDb';
import type { Customer, Sale, StoreSettings, UserProfile } from '../types';

export function CustomersView({
  user,
  settings,
  customers,
  sales,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  customers: Customer[];
  sales: Sale[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [invoiceSale, setInvoiceSale] = useState<Sale | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Ahmedabad',
    pincode: '',
    allergies: '',
    notes: '',
    dataConsent: true,
    aiChatConsent: false,
    whatsappOptIn: false,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.customerCode.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
      );
    });
  }, [customers, search]);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      city: 'Ahmedabad',
      pincode: '',
      allergies: '',
      notes: '',
      dataConsent: true,
      aiChatConsent: false,
      whatsappOptIn: false,
    });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      address: c.address || '',
      city: c.city || '',
      pincode: c.pincode || '',
      allergies: c.allergies || '',
      notes: c.notes || '',
      dataConsent: c.dataConsent,
      aiChatConsent: Boolean(c.aiChatConsent),
      whatsappOptIn: Boolean(c.whatsappOptIn),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = form.phone.replace(/\s+/g, '');
    const duplicate = customers.find(
      (c) => c.phone.replace(/\s+/g, '') === cleanPhone && c.id !== editing?.id
    );
    if (duplicate) {
      onNotify('error', `A customer with phone ${form.phone} already exists (${duplicate.name}).`);
      return;
    }

    setSaving(true);
    try {
      await saveCustomer(user, {
        ...(editing ? { id: editing.id, customerCode: editing.customerCode } : {}),
        ...form,
      });
      await onReload();
      setModalOpen(false);
      onNotify('success', editing ? 'Customer profile updated.' : 'Permanent customer profile created.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const customerHistory = viewing
    ? sales.filter(
        (s) => s.customerId === viewing.id || (viewing.phone && s.customerPhone === viewing.phone)
      )
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Records"
        subtitle="Permanent customer directory with duplicate phone protection, allergy notes, and privacy consent"
        actions={
          <button type="button" onClick={openNew} className={btnPrimary}>
            <UserPlus className="w-4 h-4" /> Register Customer
          </button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#76728a] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, customer code..."
          className={`${inputClass} pl-10`}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No customer records found"
          description="Register permanent customer profiles to link bills, prescriptions, allergies, and home deliveries."
          action={
            <button type="button" onClick={openNew} className={btnPrimary}>
              <UserPlus className="w-4 h-4" /> Register Customer
            </button>
          }
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Phone & City</th>
                  <th className="py-3 px-4 font-medium">Allergies / Consent</th>
                  <th className="py-3 px-4 font-medium text-right">Orders</th>
                  <th className="py-3 px-4 font-medium text-right">Total Spent</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#171422] dark:text-[#f2f0f8]">{c.name}</div>
                      <div className="text-xs font-mono text-[#76728a]">{c.customerCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs">{c.phone}</div>
                      <div className="text-xs text-[#76728a]">{c.city || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className={c.allergies && c.allergies !== 'None reported' ? 'text-amber-700 dark:text-amber-400 font-medium' : 'text-[#565269] dark:text-[#b7b3c9]'}>
                        {c.allergies || 'No allergies recorded'}
                      </div>
                      <StatusText
                        label={c.dataConsent ? 'Data consent active' : 'Consent pending'}
                        tone={c.dataConsent ? 'success' : 'warning'}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">{c.totalOrders}</td>
                    <td className="py-3 px-4 font-mono text-right font-semibold tabular-nums">
                      {formatINR(c.totalSpent, currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          className="p-1.5 rounded-md text-[#565269] hover:bg-[#efecf6] dark:hover:bg-[#221f33] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : 'Register Permanent Customer'}
        subtitle="Duplicate phone numbers are automatically blocked"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                required
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Mobile Number *</label>
              <input
                required
                className={inputClass}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>City & Pincode</label>
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                <input
                  className="w-28 px-3 py-2.5 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220]"
                  placeholder="PIN"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Address</label>
            <input
              className={inputClass}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Known Allergies</label>
              <input
                className={inputClass}
                placeholder="e.g., Penicillin, Sulfa drugs"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Care Notes</label>
              <input
                className={inputClass}
                placeholder="Refill schedule, preferences..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2 space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.dataConsent}
                onChange={(e) => setForm({ ...form, dataConsent: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Customer consents to permanent profile & purchase history storage
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.whatsappOptIn}
                onChange={(e) => setForm({ ...form, whatsappOptIn: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Opted in for invoice & delivery status notifications
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer History Drawer/Modal */}
      <Modal
        open={Boolean(viewing)}
        title={viewing ? `${viewing.name} · ${viewing.customerCode}` : ''}
        subtitle={viewing ? `${viewing.phone} · ${viewing.address || 'No address saved'}` : ''}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Orders</div>
                <div className="font-mono font-bold text-lg tabular-nums mt-0.5">
                  {viewing.totalOrders}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Total Spent</div>
                <div className="font-mono font-bold text-lg tabular-nums mt-0.5">
                  {formatINR(viewing.totalSpent, currency)}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Allergies</div>
                <div className="text-xs font-semibold mt-1.5 truncate">
                  {viewing.allergies || 'None'}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Linked Invoices</h3>
              {customerHistory.length === 0 ? (
                <p className="text-xs text-[#76728a] py-4">No linked invoices found yet.</p>
              ) : (
                <div className="divide-y divide-[#efecf6] dark:divide-[#2d2942] border border-[#dcdbe6] dark:border-[#2d2942] rounded-lg">
                  {customerHistory.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="font-mono text-xs font-semibold">{s.invoiceNo}</div>
                        <div className="text-xs text-[#76728a] font-mono">
                          {s.saleDate} · {s.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold tabular-nums">
                          {formatINR(s.grandTotal, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInvoiceSale(s)}
                          className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <InvoiceModal
        sale={invoiceSale}
        settings={settings}
        onClose={() => setInvoiceSale(null)}
      />
    </div>
  );
}
```


## File: src/components/DashboardView.tsx

```tsx
import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShoppingCart,
  PackagePlus,
  AlertTriangle,
  Truck,
  Database,
  ArrowRight,
  FileText,
  HeartPulse,
} from 'lucide-react';
import { PageHeader, StatusText, btnPrimary, btnSecondary } from './ui';
import { daysUntil, formatINR, todayISO } from '../lib/firebase';
import {
  ROLE_ALLOWED_PAGES,
  type DeliveryOrder,
  type Medicine,
  type MedicineBatch,
  type PageRoute,
  type Prescription,
  type Purchase,
  type Sale,
  type StoreSettings,
  type UserProfile,
} from '../types';

export function DashboardView({
  user,
  settings,
  medicines,
  batches,
  sales,
  purchases,
  deliveries,
  prescriptions,
  onNavigate,
  onSeedDemo,
  seeding,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  sales: Sale[];
  purchases: Purchase[];
  deliveries: DeliveryOrder[];
  prescriptions: Prescription[];
  onNavigate: (page: PageRoute) => void;
  onSeedDemo: () => void;
  seeding: boolean;
}) {
  const allowed = ROLE_ALLOWED_PAGES[user.role];
  const today = todayISO();
  const currency = settings.currency || '₹';

  const metrics = useMemo(() => {
    const todaySales = sales
      .filter((s) => s.saleDate === today && s.status === 'completed')
      .reduce((acc, s) => acc + s.grandTotal, 0);
    const todayPurchases = purchases
      .filter((p) => p.invoiceDate === today && p.status !== 'cancelled')
      .reduce((acc, p) => acc + p.grandTotal, 0);
    const expiredBatches = batches.filter(
      (b) => b.quantity > 0 && (b.status === 'expired' || daysUntil(b.expiryDate) <= 0)
    );
    const nearExpiryBatches = batches.filter((b) => {
      const d = daysUntil(b.expiryDate);
      return b.quantity > 0 && b.status !== 'blocked' && d > 0 && d <= settings.expiryAlertDays;
    });
    const lowStockMeds = medicines.filter((m) => m.totalStock <= m.reorderLevel);
    const activeDeliveries = deliveries.filter(
      (d) => !['delivered', 'cancelled', 'failed'].includes(d.status)
    );
    const pendingRx = prescriptions.filter((r) => r.status === 'pending');

    return {
      todaySales,
      todayPurchases,
      expiredCount: expiredBatches.length,
      nearExpiryCount: nearExpiryBatches.length,
      lowStockCount: lowStockMeds.length,
      activeDeliveryCount: activeDeliveries.length,
      pendingRxCount: pendingRx.length,
      urgentBatches: [...expiredBatches, ...nearExpiryBatches].slice(0, 5),
      lowStockMeds: lowStockMeds.slice(0, 5),
    };
  }, [sales, purchases, batches, medicines, deliveries, prescriptions, today, settings.expiryAlertDays]);

  const chartData = useMemo(() => {
    const days: { date: string; label: string; sales: number; purchases: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const daySales = sales
        .filter((s) => s.saleDate === iso && s.status === 'completed')
        .reduce((acc, s) => acc + s.grandTotal, 0);
      const dayPurchases = purchases
        .filter((p) => p.invoiceDate === iso && p.status !== 'cancelled')
        .reduce((acc, p) => acc + p.grandTotal, 0);
      days.push({
        date: iso,
        label,
        sales: Number(daySales.toFixed(2)),
        purchases: Number(dayPurchases.toFixed(2)),
      });
    }
    return days;
  }, [sales, purchases]);

  const showEmptySeedPrompt =
    user.role === 'admin' && medicines.length === 0 && !settings.demoSeeded;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        subtitle={`${settings.pharmacyName} · ${new Date().toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}`}
        actions={
          <>
            {allowed.includes('pos') && (
              <button type="button" onClick={() => onNavigate('pos')} className={btnPrimary}>
                <ShoppingCart className="w-4 h-4" />
                Open POS Billing
              </button>
            )}
            {allowed.includes('purchases') && (
              <button
                type="button"
                onClick={() => onNavigate('purchases')}
                className={btnSecondary}
              >
                <PackagePlus className="w-4 h-4" />
                Receive Purchase
              </button>
            )}
          </>
        }
      />

      {showEmptySeedPrompt && (
        <div className="shiv-surface-3d border border-[#c4c6d0] dark:border-[#3e385c] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl shiv-brand-3d text-white flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Initialize Shiv Pharmacy with sample records
              </h2>
              <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-0.5 max-w-xl">
                Load authentic medicines, batches (including near-expiry and low-stock items),
                suppliers, customer profiles, a GST invoice, prescription, and delivery order
                into Firestore so you can test every workflow immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seeding}
            className={btnPrimary}
          >
            {seeding ? 'Loading sample data...' : 'Load Sample Data'}
          </button>
        </div>
      )}

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Today's Sales
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {formatINR(metrics.todaySales, currency)}
          </div>
          <div className="mt-1.5 text-xs text-[#76728a] dark:text-[#8b86a3]">
            {sales.filter((s) => s.saleDate === today && s.status === 'completed').length} completed bills
          </div>
        </div>

        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Today's Purchases
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {formatINR(metrics.todayPurchases, currency)}
          </div>
          <div className="mt-1.5 text-xs text-[#76728a] dark:text-[#8b86a3]">
            {purchases.filter((p) => p.invoiceDate === today).length} purchase orders
          </div>
        </div>

        <button
          type="button"
          onClick={() => allowed.includes('alerts') && onNavigate('alerts')}
          className="text-left bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] hover:border-[#5425a8]/50 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Expiry & Low Stock
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {metrics.expiredCount + metrics.nearExpiryCount + metrics.lowStockCount}
          </div>
          <div className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
            {metrics.expiredCount} expired · {metrics.nearExpiryCount} expiring · {metrics.lowStockCount} low
          </div>
        </button>

        <button
          type="button"
          onClick={() => allowed.includes('delivery') && onNavigate('delivery')}
          className="text-left bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] hover:border-[#5425a8]/50 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Active Deliveries & Rx
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {metrics.activeDeliveryCount}
          </div>
          <div className="mt-1.5 text-xs text-[#5425a8] dark:text-[#b799ec]">
            {metrics.pendingRxCount} prescriptions pending review
          </div>
        </button>
      </div>

      {/* Main Analytical Row */}
      {['admin', 'pharmacist', 'sales', 'inventory'].includes(user.role) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-7 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Sales & Purchases (Last 7 Days)
                </h2>
                <p className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                  Daily invoice totals recorded in Firestore
                </p>
              </div>
              {allowed.includes('reports') && (
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  Reports <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1 min-h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e2ee" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#76728a' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#76728a' }} axisLine={false} tickLine={false} width={52} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#191726',
                      border: '1px solid #2d2942',
                      borderRadius: '8px',
                      color: '#f2f0f8',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => formatINR(Number(value), currency)}
                  />
                  <Bar dataKey="sales" name="Sales" fill="#5425a8" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="purchases" name="Purchases" fill="#c4c6d0" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Attention Required
                </h2>
              </div>
              {allowed.includes('alerts') && (
                <button
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer whitespace-nowrap"
                >
                  View all
                </button>
              )}
            </div>

            {metrics.urgentBatches.length === 0 && metrics.lowStockMeds.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-[#76728a] dark:text-[#8b86a3] py-10">
                All active batches are healthy and above reorder thresholds.
              </div>
            ) : (
              <div className="divide-y divide-[#efecf6] dark:divide-[#2d2942] text-sm">
                {metrics.urgentBatches.map((b) => {
                  const d = daysUntil(b.expiryDate);
                  return (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-[#171422] dark:text-[#f2f0f8] truncate">
                          {b.medicineName || b.medicineId}
                        </div>
                        <div className="text-xs text-[#76728a] dark:text-[#8b86a3] font-mono tabular-nums mt-0.5">
                          Batch {b.batchNo} · Exp {b.expiryDate} · Qty {b.quantity}
                        </div>
                      </div>
                      <StatusText
                        label={d <= 0 ? 'Expired' : `${d}d left`}
                        tone={d <= 0 ? 'danger' : 'warning'}
                      />
                    </div>
                  );
                })}
                {metrics.lowStockMeds.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-[#171422] dark:text-[#f2f0f8] truncate">
                        {m.brandName} {m.strength}
                      </div>
                      <div className="text-xs text-[#76728a] dark:text-[#8b86a3] font-mono tabular-nums mt-0.5">
                        Stock {m.totalStock} / Reorder {m.reorderLevel}
                      </div>
                    </div>
                    <StatusText label={m.totalStock === 0 ? 'Out of stock' : 'Low stock'} tone={m.totalStock === 0 ? 'danger' : 'warning'} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Bills & Quick Workflow Shortcuts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
              Recent Invoices
            </h2>
            {allowed.includes('pos') && (
              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                Open billing
              </button>
            )}
          </div>

          {sales.length === 0 ? (
            <p className="text-sm text-[#76728a] dark:text-[#8b86a3] py-6">
              No sales recorded yet. Complete your first bill in POS & Billing.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-2.5 pr-4 font-medium">Invoice</th>
                    <th className="py-2.5 pr-4 font-medium">Customer</th>
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Payment</th>
                    <th className="py-2.5 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {sales.slice(0, 6).map((s) => (
                    <tr key={s.id} className="hover:bg-[#f5f3fa]/70 dark:hover:bg-[#221f33]/50">
                      <td className="py-2.5 pr-4 font-mono text-xs tabular-nums">{s.invoiceNo}</td>
                      <td className="py-2.5 pr-4">{s.customerName}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                        {s.saleDate}
                      </td>
                      <td className="py-2.5 pr-4">
                        <StatusText
                          label={`${s.paymentMethod.toUpperCase()} · ${s.status}`}
                          tone={s.status === 'returned' ? 'danger' : 'success'}
                        />
                      </td>
                      <td className="py-2.5 font-mono text-right font-semibold tabular-nums">
                        {formatINR(s.grandTotal, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8] mb-1">
            Quick Workflows
          </h2>
          {allowed.includes('prescriptions') && (
            <button
              type="button"
              onClick={() => onNavigate('prescriptions')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Prescription Review
              </span>
              <span className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                {metrics.pendingRxCount}
              </span>
            </button>
          )}
          {allowed.includes('delivery') && (
            <button
              type="button"
              onClick={() => onNavigate('delivery')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Home Delivery Queue
              </span>
              <span className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                {metrics.activeDeliveryCount}
              </span>
            </button>
          )}
          {allowed.includes('assistant') && (
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <HeartPulse className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                AI Health Assistant
              </span>
              <ArrowRight className="w-4 h-4 text-[#76728a]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```


## File: src/components/DeliveryView.tsx

```tsx
import React, { useState } from 'react';
import { Truck, Plus, MapPin } from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { formatINR, friendlyErrorMessage } from '../lib/firebase';
import { createDeliveryOrder, updateDeliveryOrder } from '../lib/pharmacyDb';
import type {
  Customer,
  DeliveryOrder,
  DeliveryStatus,
  StoreSettings,
  UserProfile,
} from '../types';

const DELIVERY_STATUS_OPTIONS: DeliveryStatus[] = [
  'requested',
  'under_review',
  'approved',
  'packed',
  'assigned',
  'out_for_delivery',
  'delivered',
  'on_hold',
  'failed',
  'cancelled',
];

export function DeliveryView({
  user,
  settings,
  customers,
  staffUsers,
  deliveries,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  customers: Customer[];
  staffUsers: UserProfile[];
  deliveries: DeliveryOrder[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const canManageAll = ['admin', 'pharmacist', 'sales'].includes(user.role);
  const isRider = user.role === 'delivery';
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<DeliveryOrder | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    customerName: user.role === 'customer' ? user.name : '',
    customerPhone: '',
    addressSnapshot: '',
    instructions: '',
    itemsSummary: '',
    medicineCount: 1,
    requiresPrescription: false,
    deliveryFee: 30,
    orderAmount: 0,
    paymentMethod: 'cod' as DeliveryOrder['paymentMethod'],
  });

  const [updateForm, setUpdateForm] = useState({
    status: 'assigned' as DeliveryStatus,
    paymentStatus: 'pending' as DeliveryOrder['paymentStatus'],
    assignedStaffId: '',
    proofOfDelivery: '',
    failedReason: '',
  });

  const deliveryStaffOptions = staffUsers.filter(
    (s) => s.role === 'delivery' || s.role === 'sales' || s.role === 'admin'
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === form.customerId);
      await createDeliveryOrder(user, {
        customerId: cust?.id,
        customerName: cust?.name || form.customerName || user.name,
        customerPhone: cust?.phone || form.customerPhone,
        addressSnapshot: form.addressSnapshot || cust?.address || '',
        instructions: form.instructions,
        itemsSummary: form.itemsSummary,
        medicineCount: Number(form.medicineCount) || 1,
        requiresPrescription: form.requiresPrescription,
        prescriptionApproved: !form.requiresPrescription,
        deliveryFee: Number(form.deliveryFee) || 0,
        orderAmount: Number(form.orderAmount) || 0,
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentMethod === 'prepaid' ? 'paid' : 'pending',
      });
      await onReload();
      setModalOpen(false);
      setForm({
        customerId: '',
        customerName: user.role === 'customer' ? user.name : '',
        customerPhone: '',
        addressSnapshot: '',
        instructions: '',
        itemsSummary: '',
        medicineCount: 1,
        requiresPrescription: false,
        deliveryFee: 30,
        orderAmount: 0,
        paymentMethod: 'cod',
      });
      onNotify('success', 'Home delivery order created.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openManage = (order: DeliveryOrder) => {
    setEditingOrder(order);
    setUpdateForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      assignedStaffId: order.assignedStaffId || '',
      proofOfDelivery: order.proofOfDelivery || '',
      failedReason: order.failedReason || '',
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSaving(true);
    try {
      const assignee = staffUsers.find((s) => s.uid === updateForm.assignedStaffId);
      await updateDeliveryOrder(user, editingOrder.id, {
        status: updateForm.status,
        paymentStatus: updateForm.paymentStatus,
        ...(canManageAll && assignee
          ? { assignedStaffId: assignee.uid, assignedStaffName: assignee.name }
          : {}),
        proofOfDelivery: updateForm.proofOfDelivery,
        failedReason: updateForm.failedReason,
      });
      await onReload();
      setEditingOrder(null);
      onNotify('success', `Delivery ${editingOrder.orderNo} updated.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home Delivery Management"
        subtitle={
          isRider
            ? 'Showing only deliveries assigned to you'
            : 'Track prescription review gating, packing, rider assignment, and proof of delivery'
        }
        actions={
          !isRider && (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> New Delivery Order
            </button>
          )
        }
      />

      {deliveries.length === 0 ? (
        <EmptyState
          icon={<Truck className="w-5 h-5" />}
          title="No delivery orders found"
          description={
            isRider
              ? 'No deliveries are currently assigned to your account.'
              : 'Create a home delivery request to track packing, dispatch, and proof of delivery.'
          }
          action={
            !isRider && (
              <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
                <Plus className="w-4 h-4" /> New Delivery Order
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {deliveries.map((order) => {
            const tone =
              order.status === 'delivered'
                ? 'success'
                : order.status === 'failed' || order.status === 'cancelled'
                  ? 'danger'
                  : order.status === 'out_for_delivery' || order.status === 'assigned'
                    ? 'accent'
                    : 'warning';
            return (
              <div
                key={order.id}
                className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-xs text-[#76728a]">{order.orderNo}</div>
                      <h3 className="font-semibold text-base text-[#171422] dark:text-[#f2f0f8]">
                        {order.customerName}
                      </h3>
                      <div className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                        {order.customerPhone}
                      </div>
                    </div>
                    <StatusText label={order.status.replace(/_/g, ' ').toUpperCase()} tone={tone} />
                  </div>

                  <p className="text-sm text-[#171422] dark:text-[#f2f0f8]">{order.itemsSummary}</p>

                  <div className="flex items-start gap-2 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#5425a8] dark:text-[#b799ec]" />
                    <span>{order.addressSnapshot}</span>
                  </div>

                  {order.instructions && (
                    <p className="text-xs text-[#76728a] dark:text-[#8b86a3]">
                      Note: {order.instructions}
                    </p>
                  )}

                  {order.requiresPrescription && (
                    <StatusText
                      label={
                        order.prescriptionApproved
                          ? 'Rx verified by pharmacist'
                          : 'Requires pharmacist Rx review before dispatch'
                      }
                      tone={order.prescriptionApproved ? 'success' : 'warning'}
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-[#efecf6] dark:border-[#2d2942] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-mono tabular-nums">
                    <span>
                      {formatINR(order.orderAmount + order.deliveryFee, currency)} (incl.{' '}
                      {formatINR(order.deliveryFee, currency)} fee)
                    </span>
                    <span className="text-[#76728a] ml-2">
                      · {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                    </span>
                  </div>
                  {(canManageAll || isRider) && (
                    <button
                      type="button"
                      onClick={() => openManage(order)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                    >
                      {order.assignedStaffName ? `Manage · ${order.assignedStaffName.split(' ')[0]}` : 'Update / Assign'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Delivery Modal */}
      <Modal
        open={modalOpen}
        title="New Home Delivery Order"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {customers.length > 0 && (
            <div>
              <label className={labelClass}>Link Existing Customer (optional)</label>
              <select
                className={inputClass}
                value={form.customerId}
                onChange={(e) => {
                  const id = e.target.value;
                  const c = customers.find((x) => x.id === id);
                  setForm({
                    ...form,
                    customerId: id,
                    customerName: c?.name || form.customerName,
                    customerPhone: c?.phone || form.customerPhone,
                    addressSnapshot: c?.address || form.addressSnapshot,
                  });
                }}
              >
                <option value="">Manual entry</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Customer Name *</label>
              <input
                required
                className={inputClass}
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone *</label>
              <input
                required
                className={inputClass}
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Address *</label>
            <input
              required
              className={inputClass}
              value={form.addressSnapshot}
              onChange={(e) => setForm({ ...form, addressSnapshot: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Items Summary *</label>
            <textarea
              required
              rows={2}
              className={inputClass}
              value={form.itemsSummary}
              onChange={(e) => setForm({ ...form, itemsSummary: e.target.value })}
              placeholder="e.g., Dolo 650 (2 strips), Electral ORS (4 sachets)"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Order Amount ({currency})</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={form.orderAmount}
                onChange={(e) => setForm({ ...form, orderAmount: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>Delivery Fee ({currency})</label>
              <input
                type="number"
                min={0}
                step="1"
                className={inputClass}
                value={form.deliveryFee}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Mode</label>
              <select
                className={inputClass}
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm({
                    ...form,
                    paymentMethod: e.target.value as DeliveryOrder['paymentMethod'],
                  })
                }
              >
                <option value="cod">Cash on Delivery</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="prepaid">Prepaid</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Instructions</label>
            <input
              className={inputClass}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Landmark, preferred slot..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.requiresPrescription}
              onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })}
              className="rounded accent-[#5425a8]"
            />
            Contains prescription-required (Schedule H/H1) items
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Creating...' : 'Create Delivery Order'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Delivery Modal */}
      <Modal
        open={Boolean(editingOrder)}
        title={`Update Delivery · ${editingOrder?.orderNo || ''}`}
        subtitle={editingOrder?.customerName}
        onClose={() => setEditingOrder(null)}
        size="md"
      >
        {editingOrder && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className={labelClass}>Order Status</label>
              <select
                className={inputClass}
                value={updateForm.status}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, status: e.target.value as DeliveryStatus })
                }
              >
                {(isRider
                  ? (['out_for_delivery', 'delivered', 'failed', 'on_hold'] as DeliveryStatus[])
                  : DELIVERY_STATUS_OPTIONS
                ).map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Payment Status</label>
              <select
                className={inputClass}
                value={updateForm.paymentStatus}
                onChange={(e) =>
                  setUpdateForm({
                    ...updateForm,
                    paymentStatus: e.target.value as DeliveryOrder['paymentStatus'],
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="collected">Collected</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            {canManageAll && deliveryStaffOptions.length > 0 && (
              <div>
                <label className={labelClass}>Assign Delivery Staff</label>
                <select
                  className={inputClass}
                  value={updateForm.assignedStaffId}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, assignedStaffId: e.target.value })
                  }
                >
                  <option value="">Unassigned</option>
                  {deliveryStaffOptions.map((s) => (
                    <option key={s.uid} value={s.uid}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={labelClass}>Proof of Delivery Note</label>
              <input
                className={inputClass}
                value={updateForm.proofOfDelivery}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, proofOfDelivery: e.target.value })
                }
                placeholder="Received by name / OTP / signature ref"
              />
            </div>
            {updateForm.status === 'failed' && (
              <div>
                <label className={labelClass}>Failed Delivery Reason</label>
                <input
                  required
                  className={inputClass}
                  value={updateForm.failedReason}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, failedReason: e.target.value })
                  }
                  placeholder="Customer unavailable, wrong address..."
                />
              </div>
            )}
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setEditingOrder(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? 'Updating...' : 'Save Update'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
```


## File: src/components/ErrorBoundary.tsx

```tsx
import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) friendly = parsed.error;
      } catch {
        // Plain message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-2 break-words">
              {friendly}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5425a8] text-white text-sm font-medium hover:bg-[#451c8f] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```


## File: src/components/InventoryView.tsx

```tsx
import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pill,
  Layers,
  History,
  Edit3,
  Ban,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { daysUntil, formatINR, friendlyErrorMessage, todayISO } from '../lib/firebase';
import { addOrAdjustBatch, deleteMedicine, saveMedicine } from '../lib/pharmacyDb';
import type {
  Medicine,
  MedicineBatch,
  ScheduleType,
  StockMovement,
  StockMovementType,
  StoreSettings,
  Supplier,
  UserProfile,
} from '../types';

export function InventoryView({
  user,
  settings,
  medicines,
  batches,
  suppliers,
  movements,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  suppliers: Supplier[];
  movements: StockMovement[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const canEdit = ['admin', 'pharmacist', 'inventory'].includes(user.role);
  const canSeeBatches = user.role !== 'customer';
  const currency = settings.currency || '₹';

  const [tab, setTab] = useState<'catalog' | 'batches' | 'movements'>('catalog');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedMedId, setSelectedMedId] = useState<string | null>(null);

  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [saving, setSaving] = useState(false);

  const [medForm, setMedForm] = useState({
    genericName: '',
    brandName: '',
    strength: '',
    dosageForm: 'Tablet',
    packSize: '10 Tabs / Strip',
    category: 'General',
    barcode: '',
    sku: '',
    hsnCode: '30049099',
    gstPercent: 12,
    scheduleType: 'OTC' as ScheduleType,
    manufacturer: '',
    reorderLevel: 20,
    requiresPrescription: false,
    rackLocation: '',
    active: true,
  });

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchTargetMed, setBatchTargetMed] = useState<Medicine | null>(null);
  const [batchForm, setBatchForm] = useState({
    batchId: '',
    batchNo: '',
    expiryDate: todayISO(),
    supplierId: '',
    purchaseRate: 0,
    mrp: 0,
    saleRate: 0,
    quantityDelta: 10,
    movementType: 'stock_in' as StockMovementType,
    reason: 'New stock received',
  });

  const categories = useMemo(() => {
    const set = new Set(medicines.map((m) => m.category).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [medicines]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.strength.toLowerCase().includes(q) ||
        (m.barcode || '').toLowerCase().includes(q) ||
        (m.sku || '').toLowerCase().includes(q)
      );
    });
  }, [medicines, search, categoryFilter]);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => {
      if (selectedMedId && b.medicineId !== selectedMedId) return false;
      if (!q) return true;
      return (
        b.batchNo.toLowerCase().includes(q) ||
        (b.medicineName || '').toLowerCase().includes(q) ||
        (b.supplierName || '').toLowerCase().includes(q)
      );
    });
  }, [batches, search, selectedMedId]);

  const openNewMed = () => {
    setEditingMed(null);
    setMedForm({
      genericName: '',
      brandName: '',
      strength: '',
      dosageForm: 'Tablet',
      packSize: '10 Tabs / Strip',
      category: 'Fever & Pain',
      barcode: '',
      sku: '',
      hsnCode: '30049099',
      gstPercent: settings.defaultGstPercent || 12,
      scheduleType: 'OTC',
      manufacturer: '',
      reorderLevel: settings.lowStockThreshold || 20,
      requiresPrescription: false,
      rackLocation: '',
      active: true,
    });
    setMedModalOpen(true);
  };

  const openEditMed = (m: Medicine) => {
    setEditingMed(m);
    setMedForm({
      genericName: m.genericName,
      brandName: m.brandName,
      strength: m.strength,
      dosageForm: m.dosageForm,
      packSize: m.packSize || '',
      category: m.category,
      barcode: m.barcode || '',
      sku: m.sku || '',
      hsnCode: m.hsnCode || '30049099',
      gstPercent: m.gstPercent,
      scheduleType: m.scheduleType,
      manufacturer: m.manufacturer || '',
      reorderLevel: m.reorderLevel,
      requiresPrescription: m.requiresPrescription,
      rackLocation: m.rackLocation || '',
      active: m.active,
    });
    setMedModalOpen(true);
  };

  const handleSaveMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medForm.brandName.trim() || !medForm.genericName.trim()) {
      onNotify('error', 'Brand name and generic name are required.');
      return;
    }
    setSaving(true);
    try {
      await saveMedicine(user, {
        ...(editingMed ? { id: editingMed.id } : {}),
        ...medForm,
      });
      await onReload();
      setMedModalOpen(false);
      onNotify('success', editingMed ? 'Medicine updated.' : 'Medicine added to catalog.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openNewBatch = (m: Medicine) => {
    setBatchTargetMed(m);
    setBatchForm({
      batchId: '',
      batchNo: '',
      expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      supplierId: suppliers[0]?.id || '',
      purchaseRate: 0,
      mrp: 0,
      saleRate: 0,
      quantityDelta: 25,
      movementType: 'stock_in',
      reason: 'Opening / manual stock in',
    });
    setBatchModalOpen(true);
  };

  const openAdjustBatch = (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    setBatchTargetMed(med);
    setBatchForm({
      batchId: b.id,
      batchNo: b.batchNo,
      expiryDate: b.expiryDate,
      supplierId: b.supplierId || '',
      purchaseRate: b.purchaseRate,
      mrp: b.mrp,
      saleRate: b.saleRate,
      quantityDelta: 0,
      movementType: 'adjustment',
      reason: 'Stock reconciliation',
    });
    setBatchModalOpen(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchTargetMed) return;
    if (!batchForm.batchNo.trim()) {
      onNotify('error', 'Batch number is required.');
      return;
    }
    setSaving(true);
    try {
      const sup = suppliers.find((s) => s.id === batchForm.supplierId);
      const delta =
        batchForm.movementType === 'damage' || batchForm.movementType === 'stock_out'
          ? -Math.abs(Number(batchForm.quantityDelta))
          : Number(batchForm.quantityDelta);
      await addOrAdjustBatch(user, batchTargetMed, {
        batchId: batchForm.batchId || undefined,
        batchNo: batchForm.batchNo,
        expiryDate: batchForm.expiryDate,
        supplierId: sup?.id,
        supplierName: sup?.name,
        purchaseRate: Number(batchForm.purchaseRate),
        mrp: Number(batchForm.mrp),
        saleRate: Number(batchForm.saleRate) || Number(batchForm.mrp),
        quantityDelta: delta,
        movementType: batchForm.movementType,
        reason: batchForm.reason || 'Manual update',
      });
      await onReload();
      setBatchModalOpen(false);
      onNotify('success', 'Batch stock updated and logged in audit trail.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBlock = async (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    const isBlocked = b.status === 'blocked';
    try {
      await addOrAdjustBatch(user, med, {
        batchId: b.id,
        batchNo: b.batchNo,
        expiryDate: b.expiryDate,
        purchaseRate: b.purchaseRate,
        mrp: b.mrp,
        saleRate: b.saleRate,
        quantityDelta: 0,
        movementType: isBlocked ? 'unblock' : 'block',
        reason: isBlocked ? 'Batch released after review' : 'Blocked from dispensing',
        blockAction: isBlocked ? 'unblock' : 'block',
      });
      await onReload();
      onNotify('success', isBlocked ? `Batch ${b.batchNo} unblocked.` : `Batch ${b.batchNo} blocked from sales.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const handleDeleteMed = async (m: Medicine) => {
    if (user.role !== 'admin') return;
    try {
      await deleteMedicine(user, m.id, m.brandName);
      await onReload();
      onNotify('success', `${m.brandName} deleted.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Inventory"
        subtitle="Master catalog, batch-level FEFO expiry tracking, and complete stock movement history"
        actions={
          canEdit && (
            <button type="button" onClick={openNewMed} className={btnPrimary}>
              <Plus className="w-4 h-4" />
              Add Medicine
            </button>
          )
        }
      />

      {/* Segmented Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => {
              setTab('catalog');
              setSelectedMedId(null);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              tab === 'catalog'
                ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                : 'text-[#565269] dark:text-[#b7b3c9]'
            }`}
          >
            <Pill className="w-3.5 h-3.5" /> Catalog ({medicines.length})
          </button>
          {canSeeBatches && (
            <>
              <button
                type="button"
                onClick={() => setTab('batches')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'batches'
                    ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                    : 'text-[#565269] dark:text-[#b7b3c9]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Batches ({batches.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('movements')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'movements'
                    ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                    : 'text-[#565269] dark:text-[#b7b3c9]'
                }`}
              >
                <History className="w-3.5 h-3.5" /> Movements ({movements.length})
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {tab === 'catalog' && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3.5 py-2 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <div className="relative">
            <Search className="w-4 h-4 text-[#76728a] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, generic, SKU, batch..."
              className="pl-9 pr-4 py-2 text-sm w-full sm:w-72 rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] focus:outline-none focus:ring-2 focus:ring-[#5425a8]/35"
            />
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      {tab === 'catalog' &&
        (filteredMeds.length === 0 ? (
          <EmptyState
            icon={<Pill className="w-5 h-5" />}
            title="No medicines found"
            description="Add your first medicine to the catalog or adjust your search filters."
            action={
              canEdit && (
                <button type="button" onClick={openNewMed} className={btnPrimary}>
                  <Plus className="w-4 h-4" /> Add Medicine
                </button>
              )
            }
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Medicine</th>
                    <th className="py-3 px-4 font-medium">Category & Schedule</th>
                    <th className="py-3 px-4 font-medium">SKU / Rack</th>
                    <th className="py-3 px-4 font-medium text-right">GST</th>
                    <th className="py-3 px-4 font-medium text-right">Stock</th>
                    {canSeeBatches && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {filteredMeds.map((m) => {
                    const isLow = m.totalStock <= m.reorderLevel;
                    return (
                      <tr key={m.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#171422] dark:text-[#f2f0f8]">
                            {m.brandName} <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">{m.strength}</span>
                          </div>
                          <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                            {m.genericName} · {m.dosageForm}
                            {m.packSize ? ` · ${m.packSize}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-[#171422] dark:text-[#f2f0f8]">{m.category}</div>
                          <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                            Schedule {m.scheduleType}
                            {m.requiresPrescription ? ' · Rx required' : ' · OTC'}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                          <div>{m.sku || m.barcode || '—'}</div>
                          {m.rackLocation && <div className="mt-0.5">Rack {m.rackLocation}</div>}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-right tabular-nums">
                          {m.gstPercent}%
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="font-mono font-semibold tabular-nums">
                            {m.totalStock}
                          </div>
                          <StatusText
                            label={m.totalStock === 0 ? 'Out' : isLow ? `Low (≤${m.reorderLevel})` : 'Healthy'}
                            tone={m.totalStock === 0 ? 'danger' : isLow ? 'warning' : 'success'}
                          />
                        </td>
                        {canSeeBatches && (
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedMedId(m.id);
                                  setTab('batches');
                                }}
                                className="px-2.5 py-1.5 rounded-md text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] cursor-pointer"
                              >
                                Batches
                              </button>
                              {canEdit && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openNewBatch(m)}
                                    className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] dark:hover:bg-[#2e2944] cursor-pointer"
                                  >
                                    + Stock
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditMed(m)}
                                    aria-label={`Edit ${m.brandName}`}
                                    className="p-1.5 rounded-md text-[#565269] hover:bg-[#efecf6] dark:hover:bg-[#221f33] cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  {user.role === 'admin' && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMed(m)}
                                      aria-label={`Delete ${m.brandName}`}
                                      className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {/* Batches Table (FEFO sorted) */}
      {tab === 'batches' && canSeeBatches && (
        <div className="space-y-3">
          {selectedMedId && (
            <div className="flex items-center justify-between text-xs text-[#565269] dark:text-[#b7b3c9]">
              <span>
                Filtered to medicine:{' '}
                <strong className="text-[#171422] dark:text-[#f2f0f8]">
                  {medicines.find((m) => m.id === selectedMedId)?.brandName}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedMedId(null)}
                className="text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                Show all batches
              </button>
            </div>
          )}

          {filteredBatches.length === 0 ? (
            <EmptyState
              icon={<Layers className="w-5 h-5" />}
              title="No batches recorded"
              description="Receive a purchase order or add stock directly from the medicine catalog."
            />
          ) : (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-3 px-4 font-medium">Medicine</th>
                      <th className="py-3 px-4 font-medium">Batch No</th>
                      <th className="py-3 px-4 font-medium">Expiry (FEFO)</th>
                      <th className="py-3 px-4 font-medium text-right">Purchase / MRP</th>
                      <th className="py-3 px-4 font-medium text-right">Qty</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      {canEdit && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {filteredBatches.map((b) => {
                      const d = daysUntil(b.expiryDate);
                      const isExp = d <= 0 || b.status === 'expired';
                      return (
                        <tr key={b.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                          <td className="py-3 px-4">
                            <div className="font-medium">{b.medicineName || b.medicineId}</div>
                            <div className="text-xs text-[#76728a] dark:text-[#8b86a3]">
                              {b.supplierName || 'Manual entry'}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs">{b.batchNo}</td>
                          <td className="py-3 px-4 font-mono text-xs tabular-nums">
                            <div>{b.expiryDate}</div>
                            <div className={isExp ? 'text-red-600' : d <= settings.expiryAlertDays ? 'text-amber-600' : 'text-[#76728a]'}>
                              {isExp ? 'Expired' : `${d} days left`}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-right tabular-nums">
                            <div>Cost {formatINR(b.purchaseRate, currency)}</div>
                            <div className="text-[#76728a]">Sale {formatINR(b.saleRate, currency)}</div>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                            {b.quantity}
                          </td>
                          <td className="py-3 px-4">
                            <StatusText
                              label={b.status.toUpperCase()}
                              tone={
                                b.status === 'expired' || b.status === 'blocked'
                                  ? 'danger'
                                  : b.status === 'low'
                                    ? 'warning'
                                    : b.status === 'depleted'
                                      ? 'neutral'
                                      : 'success'
                              }
                            />
                          </td>
                          {canEdit && (
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openAdjustBatch(b)}
                                  className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                                >
                                  Adjust
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlock(b)}
                                  title={b.status === 'blocked' ? 'Unblock batch' : 'Block batch'}
                                  className={`p-1.5 rounded-md cursor-pointer ${
                                    b.status === 'blocked'
                                      ? 'text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                                      : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40'
                                  }`}
                                >
                                  {b.status === 'blocked' ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                  ) : (
                                    <Ban className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stock Movement Ledger */}
      {tab === 'movements' && canSeeBatches && (
        movements.length === 0 ? (
          <EmptyState
            icon={<History className="w-5 h-5" />}
            title="No stock movements yet"
            description="Every purchase receipt, sale, return, adjustment, or batch block is logged here automatically."
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Timestamp</th>
                    <th className="py-3 px-4 font-medium">Medicine / Batch</th>
                    <th className="py-3 px-4 font-medium">Type</th>
                    <th className="py-3 px-4 font-medium text-right">Delta</th>
                    <th className="py-3 px-4 font-medium text-right">Prev → New</th>
                    <th className="py-3 px-4 font-medium">Reason & User</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942] text-xs">
                  {movements.map((mv) => (
                    <tr key={mv.id}>
                      <td className="py-3 px-4 font-mono text-[#76728a] whitespace-nowrap">
                        {new Date(mv.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#171422] dark:text-[#f2f0f8]">
                          {mv.medicineName}
                        </div>
                        <div className="font-mono text-[#76728a]">{mv.batchNo}</div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusText
                          label={mv.movementType.replace(/_/g, ' ').toUpperCase()}
                          tone={mv.quantityDelta < 0 ? 'warning' : mv.quantityDelta > 0 ? 'success' : 'neutral'}
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                        {mv.quantityDelta > 0 ? `+${mv.quantityDelta}` : mv.quantityDelta}
                      </td>
                      <td className="py-3 px-4 font-mono text-right tabular-nums text-[#565269] dark:text-[#b7b3c9]">
                        {mv.previousQty} → {mv.newQty}
                      </td>
                      <td className="py-3 px-4">
                        <div>{mv.reason || '—'}</div>
                        <div className="text-[#76728a] mt-0.5">{mv.userName || 'Staff'}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* Add/Edit Medicine Modal */}
      <Modal
        open={medModalOpen}
        title={editingMed ? `Edit ${editingMed.brandName}` : 'Add New Medicine'}
        subtitle="Master catalog record used across billing, batches, and alerts"
        onClose={() => setMedModalOpen(false)}
      >
        <form onSubmit={handleSaveMedicine} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Brand Name *</label>
              <input
                required
                className={inputClass}
                value={medForm.brandName}
                onChange={(e) => setMedForm({ ...medForm, brandName: e.target.value })}
                placeholder="e.g., Dolo 650"
              />
            </div>
            <div>
              <label className={labelClass}>Generic Composition *</label>
              <input
                required
                className={inputClass}
                value={medForm.genericName}
                onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                placeholder="e.g., Paracetamol"
              />
            </div>
            <div>
              <label className={labelClass}>Strength *</label>
              <input
                required
                className={inputClass}
                value={medForm.strength}
                onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                placeholder="e.g., 650 mg"
              />
            </div>
            <div>
              <label className={labelClass}>Dosage Form</label>
              <select
                className={inputClass}
                value={medForm.dosageForm}
                onChange={(e) => setMedForm({ ...medForm, dosageForm: e.target.value })}
              >
                <option>Tablet</option>
                <option>Capsule</option>
                <option>Syrup</option>
                <option>Injection</option>
                <option>Ointment</option>
                <option>Sachet</option>
                <option>Drops</option>
                <option>Inhaler</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                className={inputClass}
                value={medForm.category}
                onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Manufacturer</label>
              <input
                className={inputClass}
                value={medForm.manufacturer}
                onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Pack Size</label>
              <input
                className={inputClass}
                value={medForm.packSize}
                onChange={(e) => setMedForm({ ...medForm, packSize: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Rack Location</label>
              <input
                className={inputClass}
                value={medForm.rackLocation}
                onChange={(e) => setMedForm({ ...medForm, rackLocation: e.target.value })}
                placeholder="e.g., A-2"
              />
            </div>
            <div>
              <label className={labelClass}>Barcode</label>
              <input
                className={inputClass}
                value={medForm.barcode}
                onChange={(e) => setMedForm({ ...medForm, barcode: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>SKU</label>
              <input
                className={inputClass}
                value={medForm.sku}
                onChange={(e) => setMedForm({ ...medForm, sku: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>HSN Code</label>
              <input
                className={inputClass}
                value={medForm.hsnCode}
                onChange={(e) => setMedForm({ ...medForm, hsnCode: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GST %</label>
              <select
                className={inputClass}
                value={medForm.gstPercent}
                onChange={(e) => setMedForm({ ...medForm, gstPercent: Number(e.target.value) })}
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Schedule</label>
              <select
                className={inputClass}
                value={medForm.scheduleType}
                onChange={(e) => {
                  const s = e.target.value as ScheduleType;
                  setMedForm({
                    ...medForm,
                    scheduleType: s,
                    requiresPrescription: s !== 'OTC',
                  });
                }}
              >
                <option value="OTC">OTC (Over-the-Counter)</option>
                <option value="H">Schedule H (Rx)</option>
                <option value="H1">Schedule H1 (Restricted Rx)</option>
                <option value="X">Schedule X (Narcotic/Psychotropic)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Reorder Level (Low-stock alert)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={medForm.reorderLevel}
                onChange={(e) => setMedForm({ ...medForm, reorderLevel: Number(e.target.value) })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={medForm.requiresPrescription}
              onChange={(e) => setMedForm({ ...medForm, requiresPrescription: e.target.checked })}
              className="rounded accent-[#5425a8]"
            />
            Requires valid prescription for dispensing
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setMedModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : editingMed ? 'Save Changes' : 'Create Medicine'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add/Adjust Batch Modal */}
      <Modal
        open={batchModalOpen}
        title={
          batchForm.batchId
            ? `Adjust Batch · ${batchForm.batchNo}`
            : `Add Batch · ${batchTargetMed?.brandName || ''}`
        }
        subtitle="Every stock change creates an immutable entry in the stock movement ledger"
        onClose={() => setBatchModalOpen(false)}
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Batch Number *</label>
              <input
                required
                readOnly={Boolean(batchForm.batchId)}
                className={inputClass}
                value={batchForm.batchNo}
                onChange={(e) => setBatchForm({ ...batchForm, batchNo: e.target.value })}
                placeholder="e.g., BT2612A"
              />
            </div>
            <div>
              <label className={labelClass}>Expiry Date *</label>
              <input
                type="date"
                required
                readOnly={Boolean(batchForm.batchId)}
                className={inputClass}
                value={batchForm.expiryDate}
                onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })}
              />
            </div>
            {!batchForm.batchId && (
              <>
                <div>
                  <label className={labelClass}>Supplier</label>
                  <select
                    className={inputClass}
                    value={batchForm.supplierId}
                    onChange={(e) => setBatchForm({ ...batchForm, supplierId: e.target.value })}
                  >
                    <option value="">Manual entry</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Purchase Rate ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.purchaseRate}
                    onChange={(e) => setBatchForm({ ...batchForm, purchaseRate: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={labelClass}>MRP ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.mrp}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        mrp: Number(e.target.value),
                        saleRate: batchForm.saleRate || Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Sale Rate ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.saleRate}
                    onChange={(e) => setBatchForm({ ...batchForm, saleRate: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
            <div>
              <label className={labelClass}>Movement Type</label>
              <select
                className={inputClass}
                value={batchForm.movementType}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, movementType: e.target.value as StockMovementType })
                }
              >
                <option value="stock_in">Stock In (+)</option>
                <option value="adjustment">Adjustment (+/-)</option>
                <option value="damage">Damage / Write-off (-)</option>
                <option value="stock_out">Stock Out (-)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Quantity</label>
              <input
                type="number"
                required
                className={inputClass}
                value={batchForm.quantityDelta}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, quantityDelta: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Reason / Reference *</label>
            <input
              required
              className={inputClass}
              value={batchForm.reason}
              onChange={(e) => setBatchForm({ ...batchForm, reason: e.target.value })}
              placeholder="Explain stock change for audit log"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setBatchModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Updating...' : 'Record Movement'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```


## File: src/components/InvoiceModal.tsx

```tsx
import { Printer } from 'lucide-react';
import { Modal, btnPrimary, btnSecondary } from './ui';
import { formatINR } from '../lib/firebase';
import type { Sale, StoreSettings } from '../types';

export function InvoiceModal({
  sale,
  settings,
  onClose,
}: {
  sale: Sale | null;
  settings: StoreSettings;
  onClose: () => void;
}) {
  if (!sale) return null;
  const currency = settings.currency || '₹';

  return (
    <Modal
      open={Boolean(sale)}
      title={`Tax Invoice · ${sale.invoiceNo}`}
      subtitle={`Issued ${sale.saleDate} · ${sale.status.toUpperCase()}`}
      onClose={onClose}
      size="xl"
    >
      <div
        id="printable-invoice"
        className="bg-white text-[#171422] border border-[#dcdbe6] rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-[#dcdbe6]">
          <div>
            <h3 className="font-display text-xl font-bold text-[#5425a8]">
              {settings.pharmacyName}
            </h3>
            {settings.tagline && (
              <p className="text-xs text-[#565269] mt-0.5">{settings.tagline}</p>
            )}
            <p className="text-xs text-[#565269] mt-2 max-w-sm">{settings.address}</p>
            <p className="text-xs text-[#565269] mt-1 font-mono">
              DL: {settings.licenseNo || '—'} · GSTIN: {settings.gstin || '—'}
            </p>
            <p className="text-xs text-[#565269] font-mono">
              {settings.phone} · {settings.email}
            </p>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-semibold text-[#565269]">TAX INVOICE</div>
            <div className="font-mono text-base font-bold text-[#171422] mt-1 tabular-nums">
              {sale.invoiceNo}
            </div>
            <div className="text-xs text-[#565269] mt-1 font-mono tabular-nums">
              Date: {sale.saleDate}
            </div>
            <div className="text-xs text-[#565269] mt-1">
              Payment: {sale.paymentMethod.toUpperCase()} ({sale.paymentStatus})
            </div>
            {sale.paymentReference && (
              <div className="text-xs text-[#565269] font-mono">
                Ref: {sale.paymentReference}
              </div>
            )}
          </div>
        </div>

        <div className="py-4 border-b border-[#dcdbe6] flex flex-col sm:flex-row sm:justify-between gap-2 text-sm">
          <div>
            <span className="text-xs text-[#565269] block">Billed To</span>
            <span className="font-semibold text-[#171422]">{sale.customerName}</span>
            {sale.customerPhone && (
              <span className="text-xs text-[#565269] font-mono ml-2">
                {sale.customerPhone}
              </span>
            )}
          </div>
          <div className="sm:text-right">
            <span className="text-xs text-[#565269] block">Billed By</span>
            <span className="text-sm text-[#171422]">{sale.cashierName || 'Counter Staff'}</span>
          </div>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#dcdbe6] text-[#565269]">
                <th className="py-2.5 pr-3 font-semibold">#</th>
                <th className="py-2.5 pr-3 font-semibold">Medicine</th>
                <th className="py-2.5 pr-3 font-semibold">Batch</th>
                <th className="py-2.5 pr-3 font-semibold">Expiry</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Qty</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Rate</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Disc %</th>
                <th className="py-2.5 pr-3 font-semibold text-right">GST %</th>
                <th className="py-2.5 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efecf6] font-mono tabular-nums">
              {(sale.items || []).map((item, idx) => (
                <tr key={`${item.batchId}_${idx}`}>
                  <td className="py-2.5 pr-3 text-[#565269]">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-sans font-medium text-[#171422]">
                    {item.medicineName}
                    {item.hsnCode && (
                      <span className="block text-[11px] font-mono text-[#76728a]">
                        HSN {item.hsnCode}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">{item.batchNo}</td>
                  <td className="py-2.5 pr-3">{item.expiryDate}</td>
                  <td className="py-2.5 pr-3 text-right">{item.quantity}</td>
                  <td className="py-2.5 pr-3 text-right">{formatINR(item.unitPrice, currency)}</td>
                  <td className="py-2.5 pr-3 text-right">{item.discountPercent}%</td>
                  <td className="py-2.5 pr-3 text-right">{item.gstPercent}%</td>
                  <td className="py-2.5 text-right font-semibold">
                    {formatINR(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-4 border-t border-[#dcdbe6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-xs text-[#565269] max-w-sm">
            <p className="font-semibold text-[#171422]">Terms & Conditions</p>
            <p className="mt-1">
              Goods once sold are accepted for return within 7 days with original invoice
              and intact strip only. Keep medicines in a cool, dry place away from children.
            </p>
          </div>
          <div className="w-full sm:w-64 space-y-1.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Subtotal</span>
              <span>{formatINR(sale.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Discount</span>
              <span>-{formatINR(sale.discountTotal || 0, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">GST Tax</span>
              <span>{formatINR(sale.taxTotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Round Off</span>
              <span>{formatINR(sale.roundOff || 0, currency)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#dcdbe6] text-sm font-bold text-[#171422]">
              <span className="font-sans">Grand Total</span>
              <span>{formatINR(sale.grandTotal, currency)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-3 no-print">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Close
        </button>
        <button type="button" onClick={() => window.print()} className={btnPrimary}>
          <Printer className="w-4 h-4" />
          Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
```


## File: src/components/LoginView.tsx

```tsx
import {
  ShieldCheck,
  Receipt,
  Package,
  Truck,
  HeartPulse,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginView() {
  const { signInWithGoogle, signingIn, authError } = useAuth();

  return (
    <div className="min-h-screen bg-[#f5f3fa] dark:bg-[#11101a] flex flex-col">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Brand & Visual Anchor */}
          <div className="lg:col-span-7 shiv-brand-3d rounded-3xl p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-display font-bold text-lg">
                  SP
                </div>
                <span className="font-display text-xl font-bold tracking-tight">
                  Shiv Pharmacy
                </span>
              </div>

              <h1 className="mt-10 text-3xl sm:text-4xl font-bold tracking-tight leading-tight max-w-xl">
                Precision pharmacy operations in one workspace.
              </h1>
              <p className="mt-4 text-base text-white/80 max-w-lg leading-relaxed">
                Manage batch-level stock, FEFO expiry alerts, GST billing and invoices,
                supplier purchases, permanent customer records, home delivery, and safe
                patient health education.
              </p>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 gap-5 pt-8 border-t border-white/15">
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Batch & Expiry Control</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    FEFO dispensing suggestions with expired-stock blocking
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Receipt className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Atomic GST Billing</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Real-time stock deductions and printable tax invoices
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Home Delivery Queue</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Pharmacist-gated prescription review and staff assignment
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <HeartPulse className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Safe Health Assistant</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Educational English, Hindi & Gujarati guidance with escalation
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sign In Surface */}
          <div className="lg:col-span-5 shiv-surface-3d border border-[#dcdbe6] dark:border-[#2d2942] rounded-3xl p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5425a8] dark:text-[#b799ec]">
                <ShieldCheck className="w-4 h-4" />
                <span>Role-Based Access Control</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#171422] dark:text-[#f2f0f8]">
                Sign in to workspace
              </h2>
              <p className="mt-2 text-sm text-[#565269] dark:text-[#b7b3c9] leading-relaxed">
                Access Owner, Pharmacist, Counter Sales, Inventory, Delivery, or Customer
                workflows using your verified Google account.
              </p>

              {authError && (
                <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="mt-8 w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-[#5425a8] hover:bg-[#451c8f] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
              >
                {signingIn ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Continue with Google</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-[#dcdbe6] dark:border-[#2d2942] space-y-2 text-xs text-[#565269] dark:text-[#b7b3c9]">
              <p className="font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Account access rules
              </p>
              <p>
                New accounts start with Customer access. The pharmacy owner assigns Staff,
                Pharmacist, Inventory, and Delivery roles inside Settings.
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="py-4 px-6 text-center text-xs text-[#76728a] dark:text-[#8b86a3]">
        Shiv Pharmacy Management Platform · Ahmedabad, Gujarat
      </footer>
    </div>
  );
}
```


## File: src/components/PosView.tsx

```tsx
import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Trash2,
  Printer,
  RotateCcw,
  Plus,
  Minus,
} from 'lucide-react';
import {
  EmptyState,
  PageHeader,
  StatusText,
  btnPrimary,
  inputClass,
  labelClass,
} from './ui';
import { InvoiceModal } from './InvoiceModal';
import { daysUntil, formatINR, friendlyErrorMessage } from '../lib/firebase';
import { completeSaleTransaction, processSaleReturn } from '../lib/pharmacyDb';
import type {
  Customer,
  Medicine,
  MedicineBatch,
  PaymentMethod,
  Sale,
  SaleLineItem,
  StoreSettings,
  UserProfile,
} from '../types';

export function PosView({
  user,
  settings,
  medicines,
  batches,
  customers,
  sales,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  customers: Customer[];
  sales: Sale[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [tab, setTab] = useState<'billing' | 'history'>('billing');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<SaleLineItem[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<Sale | null>(null);

  // Eligible FEFO batches only (exclude expired, blocked, depleted)
  const sellableBatchesByMed = useMemo(() => {
    const map = new Map<string, MedicineBatch[]>();
    batches.forEach((b) => {
      if (b.quantity <= 0) return;
      if (b.status === 'blocked' || b.status === 'expired' || daysUntil(b.expiryDate) <= 0) return;
      const list = map.get(b.medicineId) || [];
      list.push(b);
      list.sort((a, z) => a.expiryDate.localeCompare(z.expiryDate));
      map.set(b.medicineId, list);
    });
    return map;
  }, [batches]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        (m.barcode || '').toLowerCase().includes(q) ||
        (m.sku || '').toLowerCase().includes(q)
      );
    });
  }, [medicines, search]);

  const addToCart = (med: Medicine, preferredBatch?: MedicineBatch) => {
    const available = sellableBatchesByMed.get(med.id) || [];
    const batch = preferredBatch || available[0];
    if (!batch) {
      onNotify('error', `No sellable non-expired batch available for ${med.brandName}.`);
      return;
    }

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.batchId === batch.id);
      if (idx >= 0) {
        const nextQty = prev[idx].quantity + 1;
        if (nextQty > batch.quantity) {
          onNotify('error', `Only ${batch.quantity} available in batch ${batch.batchNo}.`);
          return prev;
        }
        return prev.map((item, i) => {
          if (i !== idx) return item;
          const taxable = nextQty * item.unitPrice * (1 - item.discountPercent / 100);
          const taxAmount = Number((taxable * (item.gstPercent / 100)).toFixed(2));
          return {
            ...item,
            quantity: nextQty,
            taxAmount,
            lineTotal: Number((taxable + taxAmount).toFixed(2)),
          };
        });
      }

      const unitPrice = batch.saleRate || batch.mrp;
      const taxAmount = Number((unitPrice * (med.gstPercent / 100)).toFixed(2));
      return [
        ...prev,
        {
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchId: batch.id,
          batchNo: batch.batchNo,
          expiryDate: batch.expiryDate,
          hsnCode: med.hsnCode,
          quantity: 1,
          unitPrice,
          purchaseRate: batch.purchaseRate,
          discountPercent: 0,
          gstPercent: med.gstPercent,
          taxAmount,
          lineTotal: Number((unitPrice + taxAmount).toFixed(2)),
        },
      ];
    });
  };

  const updateCartItem = (batchId: string, patch: { quantity?: number; discountPercent?: number }) => {
    const batch = batches.find((b) => b.id === batchId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.batchId !== batchId) return item;
          let qty = patch.quantity !== undefined ? patch.quantity : item.quantity;
          if (batch && qty > batch.quantity) {
            onNotify('error', `Maximum available in batch ${batch.batchNo} is ${batch.quantity}.`);
            qty = batch.quantity;
          }
          const disc =
            patch.discountPercent !== undefined
              ? Math.min(50, Math.max(0, patch.discountPercent))
              : item.discountPercent;
          if (qty <= 0) return null;
          const taxable = qty * item.unitPrice * (1 - disc / 100);
          const taxAmount = Number((taxable * (item.gstPercent / 100)).toFixed(2));
          return {
            ...item,
            quantity: qty,
            discountPercent: disc,
            taxAmount,
            lineTotal: Number((taxable + taxAmount).toFixed(2)),
          };
        })
        .filter((x): x is SaleLineItem => x !== null)
    );
  };

  const summary = useMemo(() => {
    const subtotal = cart.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);
    const discount = cart.reduce(
      (acc, i) => acc + i.quantity * i.unitPrice * (i.discountPercent / 100),
      0
    );
    const tax = cart.reduce((acc, i) => acc + i.taxAmount, 0);
    const raw = subtotal - discount + tax;
    const grand = Math.round(raw);
    return { subtotal, discount, tax, roundOff: grand - raw, grand };
  }, [cart]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      onNotify('error', 'Add at least one medicine to the bill.');
      return;
    }
    const customer = customers.find((c) => c.id === customerId) || null;
    setSubmitting(true);
    try {
      const completed = await completeSaleTransaction(user, settings.invoicePrefix || 'SHIV', {
        customer,
        customerName: customer?.name || walkInName || 'Walk-in Customer',
        customerPhone: customer?.phone || walkInPhone,
        items: cart,
        paymentMethod,
        paymentReference,
        notes,
      });
      await onReload();
      setCart([]);
      setWalkInName('');
      setWalkInPhone('');
      setPaymentReference('');
      setNotes('');
      setActiveInvoice(completed);
      onNotify('success', `Invoice ${completed.invoiceNo} completed and stock deducted.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (sale: Sale) => {
    if (sale.status === 'returned') return;
    try {
      await processSaleReturn(user, sale);
      await onReload();
      onNotify('success', `Invoice ${sale.invoiceNo} returned and batch stock restored.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS & Billing"
        subtitle="FEFO batch selection automatically blocks expired and quarantined stock"
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('billing')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'billing'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          New Bill
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'history'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Invoices & Returns ({sales.length})
        </button>
      </div>

      {tab === 'billing' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Medicine Picker */}
          <div className="xl:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#76728a] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine by name, generic salt, barcode, or SKU..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl divide-y divide-[#efecf6] dark:divide-[#2d2942] max-h-[560px] overflow-y-auto">
              {filteredMeds.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#76728a]">
                  No medicines match your search.
                </div>
              ) : (
                filteredMeds.map((m) => {
                  const available = sellableBatchesByMed.get(m.id) || [];
                  const fefo = available[0];
                  return (
                    <div
                      key={m.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-[#f5f3fa]/70 dark:hover:bg-[#221f33]/40"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#171422] dark:text-[#f2f0f8]">
                          {m.brandName}{' '}
                          <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">
                            {m.strength}
                          </span>
                        </div>
                        <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                          {m.genericName} · GST {m.gstPercent}%
                          {m.requiresPrescription ? ' · Rx' : ' · OTC'}
                        </div>
                        {fefo ? (
                          <div className="text-xs font-mono text-[#5425a8] dark:text-[#b799ec] mt-1 tabular-nums">
                            FEFO: {fefo.batchNo} · Exp {fefo.expiryDate} · Avail {fefo.quantity} ·{' '}
                            {formatINR(fefo.saleRate || fefo.mrp, currency)}
                          </div>
                        ) : (
                          <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                            No valid non-expired batch in stock
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!fefo}
                        onClick={() => addToCart(medOrThrow(m))}
                        className="px-3.5 py-2 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Add
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Cart & Checkout Panel */}
          <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#dcdbe6] dark:border-[#2d2942] pb-3">
              <div className="flex items-center gap-2 font-semibold text-base">
                <ShoppingCart className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Current Bill ({cart.length})
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs text-red-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-[#76728a] py-8 text-center">
                Select medicines from the left to build a GST tax invoice.
              </p>
            ) : (
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.batchId}
                    className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{item.medicineName}</div>
                        <div className="text-[11px] font-mono text-[#76728a]">
                          Batch {item.batchNo} · Exp {item.expiryDate} · {formatINR(item.unitPrice, currency)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.batchId, { quantity: 0 })}
                        className="text-red-600 hover:opacity-75 p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.batchId, { quantity: item.quantity - 1 })
                          }
                          className="w-7 h-7 rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.batchId, { quantity: item.quantity + 1 })
                          }
                          className="w-7 h-7 rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9] flex items-center gap-1">
                        Disc%
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={item.discountPercent}
                          onChange={(e) =>
                            updateCartItem(item.batchId, {
                              discountPercent: Number(e.target.value),
                            })
                          }
                          className="w-12 px-1.5 py-1 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono text-right"
                        />
                      </label>
                      <span className="font-mono text-xs font-bold tabular-nums">
                        {formatINR(item.lineTotal, currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
              <div>
                <label className={labelClass}>Customer</label>
                <select
                  className={inputClass}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">Walk-in Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
              {!customerId && (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    className={inputClass}
                    placeholder="Customer name"
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Phone (optional)"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Payment Mode</label>
                  <select
                    className={inputClass}
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Payment Ref</label>
                  <input
                    className={inputClass}
                    placeholder="Txn / UTR ID"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942] space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">Subtotal</span>
                <span>{formatINR(summary.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">Discount</span>
                <span>-{formatINR(summary.discount, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">GST Tax</span>
                <span>{formatINR(summary.tax, currency)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#dcdbe6] dark:border-[#2d2942] text-base font-bold text-[#171422] dark:text-[#f2f0f8]">
                <span className="font-sans">Payable</span>
                <span>{formatINR(summary.grand, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting || cart.length === 0}
              onClick={handleCheckout}
              className={`${btnPrimary} w-full py-3`}
            >
              {submitting ? 'Completing Invoice...' : 'Complete Bill & Generate Invoice'}
            </button>
          </div>
        </div>
      ) : sales.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-5 h-5" />}
          title="No invoices generated yet"
          description="Completed bills will appear here for printing, audit review, and stock-restoring returns."
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Invoice No</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-mono text-xs">{s.invoiceNo}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">{s.saleDate}</td>
                    <td className="py-3 px-4">{s.customerName}</td>
                    <td className="py-3 px-4 text-xs uppercase">{s.paymentMethod}</td>
                    <td className="py-3 px-4">
                      <StatusText
                        label={s.status.toUpperCase()}
                        tone={s.status === 'returned' ? 'danger' : 'success'}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                      {formatINR(s.grandTotal, currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveInvoice(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Invoice
                        </button>
                        {s.status === 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleReturn(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Return
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceModal
        sale={activeInvoice}
        settings={settings}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}

function medOrThrow(m: Medicine): Medicine {
  return m;
}
```


## File: src/components/PrescriptionsView.tsx

```tsx
import React, { useState } from 'react';
import { FileText, Plus, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { friendlyErrorMessage } from '../lib/firebase';
import { createPrescription, reviewPrescription } from '../lib/pharmacyDb';
import type { Customer, Prescription, UserProfile } from '../types';

export function PrescriptionsView({
  user,
  customers,
  prescriptions,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  customers: Customer[];
  prescriptions: Prescription[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const canReview = ['admin', 'pharmacist'].includes(user.role);
  const [modalOpen, setModalOpen] = useState(false);
  const [reviewing, setReviewing] = useState<Prescription | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    customerName: user.role === 'customer' ? user.name : '',
    doctorName: '',
    medicineNames: '',
    fileRef: '',
    notes: '',
  });

  const handleSubmitRx = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === form.customerId);
      await createPrescription(user, {
        customerId: cust?.id,
        customerName: cust?.name || form.customerName || user.name,
        doctorName: form.doctorName,
        medicineNames: form.medicineNames,
        fileRef: form.fileRef,
        notes: form.notes,
      });
      await onReload();
      setModalOpen(false);
      setForm({
        customerId: '',
        customerName: user.role === 'customer' ? user.name : '',
        doctorName: '',
        medicineNames: '',
        fileRef: '',
        notes: '',
      });
      onNotify('success', 'Prescription queued for qualified pharmacist review.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDecision = async (status: Prescription['status']) => {
    if (!reviewing) return;
    setSaving(true);
    try {
      await reviewPrescription(user, reviewing.id, status, reviewNotes);
      await onReload();
      setReviewing(null);
      setReviewNotes('');
      onNotify('success', `Prescription marked as ${status}.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescription Review"
        subtitle="All Schedule H/H1 prescription approvals are performed exclusively by a registered pharmacist — never by AI"
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Log Prescription
          </button>
        }
      />

      {prescriptions.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No prescriptions in queue"
          description="Submitted prescriptions will appear here for qualified pharmacist verification."
          action={
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> Log Prescription
            </button>
          }
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Patient</th>
                  <th className="py-3 px-4 font-medium">Prescribed Medicines</th>
                  <th className="py-3 px-4 font-medium">Doctor & File Ref</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{rx.customerName}</div>
                      <div className="text-xs font-mono text-[#76728a]">
                        {new Date(rx.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-sm">{rx.medicineNames}</div>
                      {rx.notes && <div className="text-xs text-[#76728a] mt-0.5">{rx.notes}</div>}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div>{rx.doctorName || '—'}</div>
                      <div className="font-mono text-[#76728a] mt-0.5">{rx.fileRef || 'Physical copy'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        label={rx.status.replace(/_/g, ' ').toUpperCase()}
                        tone={
                          rx.status === 'approved'
                            ? 'success'
                            : rx.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                      {rx.reviewerName && (
                        <div className="text-[11px] text-[#76728a] mt-0.5">
                          By {rx.reviewerName}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {canReview ? (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewing(rx);
                            setReviewNotes(rx.reviewNotes || '');
                          }}
                          className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          {rx.status === 'pending' ? 'Review' : 'Update Note'}
                        </button>
                      ) : (
                        <span className="text-xs text-[#76728a]">Pharmacist only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submit Prescription Modal */}
      <Modal
        open={modalOpen}
        title="Log Prescription for Review"
        subtitle="A registered pharmacist will verify this before restricted dispensing"
        onClose={() => setModalOpen(false)}
        size="md"
      >
        <form onSubmit={handleSubmitRx} className="space-y-4">
          {customers.length > 0 && (
            <div>
              <label className={labelClass}>Existing Customer (optional)</label>
              <select
                className={inputClass}
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                <option value="">Select or type name below</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
          )}
          {!form.customerId && (
            <div>
              <label className={labelClass}>Patient Name *</label>
              <input
                required
                className={inputClass}
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className={labelClass}>Prescribing Doctor</label>
            <input
              className={inputClass}
              placeholder="Dr. Name (Reg No / Qualification)"
              value={form.doctorName}
              onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Requested Medicines *</label>
            <textarea
              required
              rows={3}
              className={inputClass}
              value={form.medicineNames}
              onChange={(e) => setForm({ ...form, medicineNames: e.target.value })}
              placeholder="Medicine names, strengths, and quantities"
            />
          </div>
          <div>
            <label className={labelClass}>Document Reference Key</label>
            <input
              className={inputClass}
              placeholder="e.g., RX-2026-1084.pdf or physical folder ref"
              value={form.fileRef}
              onChange={(e) => setForm({ ...form, fileRef: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <input
              className={inputClass}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Submitting...' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Pharmacist Decision Modal */}
      <Modal
        open={Boolean(reviewing)}
        title={`Pharmacist Review · ${reviewing?.customerName || ''}`}
        subtitle={reviewing?.medicineNames}
        onClose={() => setReviewing(null)}
        size="md"
      >
        {reviewing && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] text-xs space-y-1">
              <div>
                <strong>Doctor:</strong> {reviewing.doctorName || 'Not specified'}
              </div>
              <div>
                <strong>Reference:</strong> {reviewing.fileRef || 'Physical copy'}
              </div>
              {reviewing.notes && (
                <div>
                  <strong>Notes:</strong> {reviewing.notes}
                </div>
              )}
            </div>
            <div>
              <label className={labelClass}>Dispensing / Review Notes</label>
              <textarea
                rows={3}
                className={inputClass}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Record verification remarks, counseling notes, or rejection reason..."
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('approved')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('needs_info')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                <AlertCircle className="w-4 h-4" /> Needs Info
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('rejected')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
```


## File: src/components/PurchasesView.tsx

```tsx
import React, { useState } from 'react';
import { PackagePlus, Plus, Building2, CheckCircle2, Trash2 } from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { formatINR, friendlyErrorMessage, todayISO } from '../lib/firebase';
import { createOrReceivePurchase, markPurchaseReceived, saveSupplier } from '../lib/pharmacyDb';
import type {
  Medicine,
  Purchase,
  PurchaseLineItem,
  StoreSettings,
  Supplier,
  UserProfile,
} from '../types';

export function PurchasesView({
  user,
  settings,
  medicines,
  suppliers,
  purchases,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  suppliers: Supplier[];
  purchases: Purchase[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [tab, setTab] = useState<'orders' | 'suppliers'>('orders');
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [supForm, setSupForm] = useState({
    id: '',
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstNumber: '',
    paymentTerms: 'Net 30',
    outstandingBalance: 0,
    active: true,
  });

  const [poForm, setPoForm] = useState({
    invoiceNo: `PO-${Date.now().toString().slice(-6)}`,
    invoiceDate: todayISO(),
    supplierId: suppliers[0]?.id || '',
    paymentStatus: 'unpaid' as Purchase['paymentStatus'],
    receiveNow: true,
    notes: '',
  });
  const [lineItems, setLineItems] = useState<PurchaseLineItem[]>([]);

  const addLineItem = () => {
    const med = medicines[0];
    if (!med) {
      onNotify('error', 'Please add medicines to Inventory first.');
      return;
    }
    const exp = new Date(Date.now() + 270 * 86400000).toISOString().slice(0, 10);
    setLineItems((prev) => [
      ...prev,
      {
        medicineId: med.id,
        medicineName: `${med.brandName} ${med.strength}`,
        batchNo: `B${Date.now().toString().slice(-5)}`,
        expiryDate: exp,
        quantity: 20,
        purchaseRate: 50,
        mrp: 75,
        gstPercent: med.gstPercent,
        discountPercent: 0,
        lineTotal: Number((20 * 50 * (1 + med.gstPercent / 100)).toFixed(2)),
      },
    ]);
  };

  const updateLine = (idx: number, patch: Partial<PurchaseLineItem>) => {
    setLineItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        if (patch.medicineId) {
          const med = medicines.find((m) => m.id === patch.medicineId);
          if (med) {
            next.medicineName = `${med.brandName} ${med.strength}`;
            next.gstPercent = med.gstPercent;
          }
        }
        const base = next.quantity * next.purchaseRate * (1 - next.discountPercent / 100);
        next.lineTotal = Number((base * (1 + next.gstPercent / 100)).toFixed(2));
        return next;
      })
    );
  };

  const totals = lineItems.reduce(
    (acc, item) => {
      const gross = item.quantity * item.purchaseRate;
      const disc = gross * (item.discountPercent / 100);
      const taxable = gross - disc;
      const tax = taxable * (item.gstPercent / 100);
      return {
        subtotal: acc.subtotal + gross,
        discount: acc.discount + disc,
        tax: acc.tax + tax,
        grand: acc.grand + taxable + tax,
      };
    },
    { subtotal: 0, discount: 0, tax: 0, grand: 0 }
  );

  const handleSavePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find((s) => s.id === poForm.supplierId) || suppliers[0];
    if (!supplier) {
      onNotify('error', 'Please add a supplier first.');
      return;
    }
    if (lineItems.length === 0) {
      onNotify('error', 'Add at least one medicine line item.');
      return;
    }
    setSaving(true);
    try {
      await createOrReceivePurchase(
        user,
        {
          invoiceNo: poForm.invoiceNo.trim(),
          invoiceDate: poForm.invoiceDate,
          supplierId: supplier.id,
          supplierName: supplier.name,
          status: poForm.receiveNow ? 'received' : 'draft',
          items: lineItems,
          subtotal: Number(totals.subtotal.toFixed(2)),
          discountTotal: Number(totals.discount.toFixed(2)),
          taxTotal: Number(totals.tax.toFixed(2)),
          grandTotal: Number(totals.grand.toFixed(2)),
          paidAmount: poForm.paymentStatus === 'paid' ? Number(totals.grand.toFixed(2)) : 0,
          paymentStatus: poForm.paymentStatus,
          notes: poForm.notes,
        },
        poForm.receiveNow
      );
      await onReload();
      setPoModalOpen(false);
      setLineItems([]);
      onNotify(
        'success',
        poForm.receiveNow
          ? 'Purchase received and batch inventory updated.'
          : 'Draft purchase order saved.'
      );
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReceiveExisting = async (p: Purchase) => {
    try {
      await markPurchaseReceived(user, p);
      await onReload();
      onNotify('success', `Confirmed goods receipt for ${p.invoiceNo}. Batches added to stock.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSupplier(user, {
        ...(supForm.id ? { id: supForm.id } : {}),
        name: supForm.name,
        contactPerson: supForm.contactPerson,
        phone: supForm.phone,
        email: supForm.email,
        address: supForm.address,
        gstNumber: supForm.gstNumber,
        paymentTerms: supForm.paymentTerms,
        outstandingBalance: Number(supForm.outstandingBalance) || 0,
        active: supForm.active,
      });
      await onReload();
      setSupModalOpen(false);
      onNotify('success', supForm.id ? 'Supplier updated.' : 'Supplier added.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases & Suppliers"
        subtitle="Record supplier invoices, manage drafts, and atomically receive goods into batch stock"
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setSupForm({
                  id: '',
                  name: '',
                  contactPerson: '',
                  phone: '',
                  email: '',
                  address: '',
                  gstNumber: '',
                  paymentTerms: 'Net 30',
                  outstandingBalance: 0,
                  active: true,
                });
                setSupModalOpen(true);
              }}
              className={btnSecondary}
            >
              <Building2 className="w-4 h-4" /> Add Supplier
            </button>
            <button
              type="button"
              onClick={() => {
                setPoForm({
                  invoiceNo: `PO-${Date.now().toString().slice(-6)}`,
                  invoiceDate: todayISO(),
                  supplierId: suppliers[0]?.id || '',
                  paymentStatus: 'unpaid',
                  receiveNow: true,
                  notes: '',
                });
                setLineItems([]);
                setPoModalOpen(true);
              }}
              className={btnPrimary}
            >
              <PackagePlus className="w-4 h-4" /> New Purchase
            </button>
          </>
        }
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'orders'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Purchase Orders ({purchases.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('suppliers')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'suppliers'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Suppliers ({suppliers.length})
        </button>
      </div>

      {tab === 'orders' &&
        (purchases.length === 0 ? (
          <EmptyState
            icon={<PackagePlus className="w-5 h-5" />}
            title="No purchase orders yet"
            description="Create a supplier purchase order to receive new medicine batches into inventory."
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Invoice No</th>
                    <th className="py-3 px-4 font-medium">Supplier</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Total</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {purchases.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-mono text-xs">{p.invoiceNo}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{p.supplierName}</div>
                        <div className="text-xs text-[#76728a]">
                          {(p.items || []).length} items · {p.paymentStatus}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{p.invoiceDate}</td>
                      <td className="py-3 px-4">
                        <StatusText
                          label={p.status.replace(/_/g, ' ').toUpperCase()}
                          tone={
                            p.status === 'received'
                              ? 'success'
                              : p.status === 'cancelled' || p.status === 'returned'
                                ? 'danger'
                                : 'warning'
                          }
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                        {formatINR(p.grandTotal, currency)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {p.status === 'draft' || p.status === 'ordered' ? (
                          <button
                            type="button"
                            onClick={() => handleReceiveExisting(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#5425a8] text-white hover:bg-[#451c8f] cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Receive Stock
                          </button>
                        ) : (
                          <span className="text-xs text-[#76728a]">Posted</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {tab === 'suppliers' &&
        (suppliers.length === 0 ? (
          <EmptyState
            icon={<Building2 className="w-5 h-5" />}
            title="No suppliers added"
            description="Register your pharmaceutical distributors to track purchase invoices and payment terms."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {suppliers.map((s) => (
              <div
                key={s.id}
                className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-semibold text-[#171422] dark:text-[#f2f0f8]">{s.name}</h3>
                  <p className="text-xs text-[#565269] dark:text-[#b7b3c9] mt-1">
                    {s.contactPerson || 'Representative'} · {s.phone}
                  </p>
                  {s.address && (
                    <p className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-2">{s.address}</p>
                  )}
                  <p className="text-xs font-mono text-[#76728a] mt-2">
                    GST: {s.gstNumber || '—'} · {s.paymentTerms || 'Net 30'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#efecf6] dark:border-[#2d2942] flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-[#76728a]">Balance: </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatINR(s.outstandingBalance || 0, currency)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSupForm({
                        id: s.id,
                        name: s.name,
                        contactPerson: s.contactPerson || '',
                        phone: s.phone,
                        email: s.email || '',
                        address: s.address || '',
                        gstNumber: s.gstNumber || '',
                        paymentTerms: s.paymentTerms || 'Net 30',
                        outstandingBalance: s.outstandingBalance || 0,
                        active: s.active,
                      });
                      setSupModalOpen(true);
                    }}
                    className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* New Purchase Modal */}
      <Modal
        open={poModalOpen}
        title="New Purchase Invoice"
        subtitle="Inventory is updated only when marked as received"
        onClose={() => setPoModalOpen(false)}
        size="xl"
      >
        <form onSubmit={handleSavePurchase} className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className={labelClass}>Supplier *</label>
              <select
                required
                className={inputClass}
                value={poForm.supplierId}
                onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Invoice / PO No *</label>
              <input
                required
                className={inputClass}
                value={poForm.invoiceNo}
                onChange={(e) => setPoForm({ ...poForm, invoiceNo: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Invoice Date</label>
              <input
                type="date"
                required
                className={inputClass}
                value={poForm.invoiceDate}
                onChange={(e) => setPoForm({ ...poForm, invoiceDate: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Status</label>
              <select
                className={inputClass}
                value={poForm.paymentStatus}
                onChange={(e) =>
                  setPoForm({ ...poForm, paymentStatus: e.target.value as Purchase['paymentStatus'] })
                }
              >
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Line Items
              </span>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line
              </button>
            </div>

            {lineItems.length === 0 ? (
              <p className="text-xs text-[#76728a] py-4 border border-dashed border-[#c4c6d0] dark:border-[#35304d] rounded-lg text-center">
                Click "Add Line" to add received medicine batches.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lineItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 lg:grid-cols-12 gap-2 items-end p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]"
                  >
                    <div className="col-span-2 lg:col-span-3">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Medicine</label>
                      <select
                        className="w-full mt-0.5 px-2.5 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726]"
                        value={item.medicineId}
                        onChange={(e) => updateLine(idx, { medicineId: e.target.value })}
                      >
                        {medicines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.brandName} {m.strength}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Batch No</label>
                      <input
                        className="w-full mt-0.5 px-2.5 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.batchNo}
                        onChange={(e) => updateLine(idx, { batchNo: e.target.value })}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Expiry</label>
                      <input
                        type="date"
                        className="w-full mt-0.5 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.expiryDate}
                        onChange={(e) => updateLine(idx, { expiryDate: e.target.value })}
                      />
                    </div>
                    <div className="lg:col-span-1">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Qty</label>
                      <input
                        type="number"
                        min={1}
                        className="w-full mt-0.5 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.quantity}
                        onChange={(e) => updateLine(idx, { quantity: Number(e.target.value) })}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Cost / MRP</label>
                      <div className="flex gap-1 mt-0.5">
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          className="w-1/2 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                          value={item.purchaseRate}
                          onChange={(e) => updateLine(idx, { purchaseRate: Number(e.target.value) })}
                        />
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          className="w-1/2 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                          value={item.mrp}
                          onChange={(e) => updateLine(idx, { mrp: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="lg:col-span-2 flex items-center justify-between gap-2 pb-1">
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatINR(item.lineTotal, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={poForm.receiveNow}
                onChange={(e) => setPoForm({ ...poForm, receiveNow: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Confirm goods received immediately (adds to batch stock)
            </label>
            <div className="font-mono text-sm font-bold tabular-nums">
              Total: {formatINR(totals.grand, currency)}
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setPoModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : poForm.receiveNow ? 'Receive & Save PO' : 'Save Draft PO'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Modal */}
      <Modal
        open={supModalOpen}
        title={supForm.id ? 'Edit Supplier' : 'Add Supplier'}
        onClose={() => setSupModalOpen(false)}
        size="md"
      >
        <form onSubmit={handleSaveSupplier} className="space-y-4">
          <div>
            <label className={labelClass}>Supplier Name *</label>
            <input
              required
              className={inputClass}
              value={supForm.name}
              onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Contact Person</label>
              <input
                className={inputClass}
                value={supForm.contactPerson}
                onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone *</label>
              <input
                required
                className={inputClass}
                value={supForm.phone}
                onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GSTIN</label>
              <input
                className={inputClass}
                value={supForm.gstNumber}
                onChange={(e) => setSupForm({ ...supForm, gstNumber: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Terms</label>
              <input
                className={inputClass}
                value={supForm.paymentTerms}
                onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input
              className={inputClass}
              value={supForm.address}
              onChange={(e) => setSupForm({ ...supForm, address: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setSupModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```


## File: src/components/ReportsView.tsx

```tsx
import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { PageHeader, btnSecondary, inputClass } from './ui';
import { daysUntil, exportCsvFile, formatINR, todayISO } from '../lib/firebase';
import { logAudit } from '../lib/pharmacyDb';
import type { Medicine, MedicineBatch, Purchase, Sale, StoreSettings, UserProfile } from '../types';

const PIE_COLORS = ['#5425a8', '#8b68cc', '#c4c6d0', '#361573'];

export function ReportsView({
  user,
  settings,
  medicines,
  batches,
  sales,
  purchases,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  sales: Sale[];
  purchases: Purchase[];
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(todayISO());

  const stats = useMemo(() => {
    const scopedSales = sales.filter(
      (s) => s.saleDate >= fromDate && s.saleDate <= toDate
    );
    const completedSales = scopedSales.filter((s) => s.status === 'completed');
    const returnedSales = scopedSales.filter((s) => s.status === 'returned');
    const scopedPurchases = purchases.filter(
      (p) => p.invoiceDate >= fromDate && p.invoiceDate <= toDate && p.status !== 'cancelled'
    );

    const salesTotal = completedSales.reduce((acc, s) => acc + s.grandTotal, 0);
    const returnsTotal = returnedSales.reduce((acc, s) => acc + s.grandTotal, 0);
    const taxTotal = completedSales.reduce((acc, s) => acc + s.taxTotal, 0);
    const discountTotal = completedSales.reduce((acc, s) => acc + (s.discountTotal || 0), 0);
    const purchaseTotal = scopedPurchases.reduce((acc, p) => acc + p.grandTotal, 0);

    let estimatedCost = 0;
    const itemSales = new Map<string, { name: string; qty: number; revenue: number }>();
    completedSales.forEach((s) => {
      (s.items || []).forEach((item) => {
        estimatedCost += (item.purchaseRate || 0) * item.quantity;
        const curr = itemSales.get(item.medicineId) || {
          name: item.medicineName,
          qty: 0,
          revenue: 0,
        };
        curr.qty += item.quantity;
        curr.revenue += item.lineTotal;
        itemSales.set(item.medicineId, curr);
      });
    });
    const grossMargin = salesTotal - taxTotal - estimatedCost;

    const paymentMap = new Map<string, number>();
    completedSales.forEach((s) => {
      const k = s.paymentMethod.toUpperCase();
      paymentMap.set(k, (paymentMap.get(k) || 0) + s.grandTotal);
    });
    const paymentBreakdown = Array.from(paymentMap.entries()).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));

    const topItems = Array.from(itemSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    const stockCostValue = batches
      .filter((b) => b.quantity > 0)
      .reduce((acc, b) => acc + b.quantity * b.purchaseRate, 0);
    const stockMrpValue = batches
      .filter((b) => b.quantity > 0)
      .reduce((acc, b) => acc + b.quantity * b.mrp, 0);
    const expiringCount = batches.filter(
      (b) => b.quantity > 0 && daysUntil(b.expiryDate) <= settings.expiryAlertDays
    ).length;

    return {
      completedSales,
      salesTotal,
      returnsTotal,
      taxTotal,
      discountTotal,
      purchaseTotal,
      grossMargin,
      paymentBreakdown,
      topItems,
      stockCostValue,
      stockMrpValue,
      expiringCount,
    };
  }, [sales, purchases, batches, fromDate, toDate, settings.expiryAlertDays]);

  const handleExportSales = async () => {
    exportCsvFile(
      `shiv-pharmacy-sales-${fromDate}-to-${toDate}.csv`,
      ['Invoice No', 'Date', 'Customer', 'Payment Mode', 'Status', 'Subtotal', 'Discount', 'GST Tax', 'Grand Total'],
      stats.completedSales.map((s) => [
        s.invoiceNo,
        s.saleDate,
        s.customerName,
        s.paymentMethod,
        s.status,
        s.subtotal,
        s.discountTotal || 0,
        s.taxTotal,
        s.grandTotal,
      ])
    );
    await logAudit(user, 'Exported Sales Report', 'report', `Exported CSV (${fromDate} to ${toDate})`);
    onNotify('success', 'Sales CSV downloaded.');
  };

  const handleExportStock = async () => {
    exportCsvFile(
      `shiv-pharmacy-stock-expiry-${todayISO()}.csv`,
      ['Medicine', 'Batch', 'Expiry', 'Days Left', 'Qty', 'Purchase Rate', 'MRP', 'Status'],
      batches.map((b) => [
        b.medicineName || b.medicineId,
        b.batchNo,
        b.expiryDate,
        daysUntil(b.expiryDate),
        b.quantity,
        b.purchaseRate,
        b.mrp,
        b.status,
      ])
    );
    await logAudit(user, 'Exported Stock & Expiry Report', 'report', 'Exported batch valuation CSV');
    onNotify('success', 'Stock & expiry CSV downloaded.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Operational sales, purchase, tax, and gross-margin summaries (gross margin excludes rent, salaries, and overhead)"
        actions={
          <>
            <button type="button" onClick={handleExportStock} className={btnSecondary}>
              <Download className="w-4 h-4" /> Export Stock CSV
            </button>
            <button type="button" onClick={handleExportSales} className={btnSecondary}>
              <Download className="w-4 h-4" /> Export Sales CSV
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-end gap-3 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-4">
        <div>
          <label className="block text-xs text-[#565269] dark:text-[#b7b3c9] mb-1">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-[#565269] dark:text-[#b7b3c9] mb-1">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Sales Total</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.salesTotal, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            Returns: {formatINR(stats.returnsTotal, currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Purchases Total</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.purchaseTotal, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            GST Collected: {formatINR(stats.taxTotal, currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Estimated Gross Margin</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#5425a8] dark:text-[#b799ec]">
            {formatINR(stats.grossMargin, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            Excludes operating expenses (not net profit)
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Stock Valuation (Cost)</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.stockCostValue, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            MRP Value: {formatINR(stats.stockMrpValue, currency)} · {stats.expiringCount} expiring
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <h2 className="text-base font-semibold mb-4">Payment Method Breakdown</h2>
          {stats.paymentBreakdown.length === 0 ? (
            <p className="text-sm text-[#76728a] py-12 text-center">
              No completed sales in the selected date range.
            </p>
          ) : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.paymentBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {stats.paymentBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: unknown) => formatINR(Number(val), currency)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="xl:col-span-7 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <h2 className="text-base font-semibold mb-4">Top-Selling Medicines</h2>
          {stats.topItems.length === 0 ? (
            <p className="text-sm text-[#76728a] py-12 text-center">
              Complete sales invoices to view top-selling rankings.
            </p>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-2 pr-4 font-medium">Medicine</th>
                  <th className="py-2 pr-4 font-medium text-right">Units Sold</th>
                  <th className="py-2 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {stats.topItems.map((item) => (
                  <tr key={item.name}>
                    <td className="py-2.5 pr-4 font-medium">{item.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-right tabular-nums">{item.qty}</td>
                    <td className="py-2.5 font-mono text-right font-semibold tabular-nums">
                      {formatINR(item.revenue, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="mt-4 pt-3 border-t border-[#efecf6] dark:border-[#2d2942] text-xs text-[#76728a]">
            Active catalog items: {medicines.length} · Discounts applied in range:{' '}
            {formatINR(stats.discountTotal, currency)}
          </div>
        </div>
      </div>
    </div>
  );
}
```


## File: src/components/SettingsView.tsx

```tsx
import React, { useState } from 'react';
import { Database, Save, ShieldCheck, History } from 'lucide-react';
import { PageHeader, StatusText, btnPrimary, btnSecondary, inputClass, labelClass } from './ui';
import { friendlyErrorMessage } from '../lib/firebase';
import { saveStoreSettings, updateUserRole } from '../lib/pharmacyDb';
import {
  ROLE_LABELS,
  type AuditLog,
  type StoreSettings,
  type UserProfile,
  type UserRole,
} from '../types';

export function SettingsView({
  user,
  settings,
  allUsers,
  auditLogs,
  onReload,
  onSeedDemo,
  seeding,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  allUsers: UserProfile[];
  auditLogs: AuditLog[];
  onReload: () => Promise<void>;
  onSeedDemo: () => void;
  seeding: boolean;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [tab, setTab] = useState<'store' | 'users' | 'audit'>('store');
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveStoreSettings(user, form);
      await onReload();
      onNotify('success', 'Pharmacy settings saved.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, role: UserRole, active: boolean) => {
    try {
      await updateUserRole(user, target.uid, role, active);
      await onReload();
      onNotify('success', `Updated ${target.name} to ${ROLE_LABELS[role]}.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Administration"
        subtitle="Store details, GST configuration, staff RBAC permissions, and immutable audit logs"
        actions={
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seeding}
            className={btnSecondary}
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Loading...' : 'Load Sample Data'}
          </button>
        }
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('store')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'store'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Store & GST
        </button>
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
            tab === 'users'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" /> Staff & Roles ({allUsers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
            tab === 'audit'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          <History className="w-3.5 h-3.5" /> Audit Logs ({auditLogs.length})
        </button>
      </div>

      {tab === 'store' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-6 space-y-5 max-w-3xl"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Pharmacy Name *</label>
              <input
                required
                className={inputClass}
                value={form.pharmacyName}
                onChange={(e) => setForm({ ...form, pharmacyName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Tagline</label>
              <input
                className={inputClass}
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Drug License Number</label>
              <input
                className={inputClass}
                value={form.licenseNo || ''}
                onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GSTIN</label>
              <input
                className={inputClass}
                value={form.gstin || ''}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                className={inputClass}
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                className={inputClass}
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Store Address (printed on GST invoices)</label>
            <input
              className={inputClass}
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-4 gap-4 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <div>
              <label className={labelClass}>Invoice Prefix</label>
              <input
                required
                maxLength={10}
                className={inputClass}
                value={form.invoicePrefix}
                onChange={(e) =>
                  setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Default GST %</label>
              <input
                type="number"
                min={0}
                max={28}
                className={inputClass}
                value={form.defaultGstPercent}
                onChange={(e) =>
                  setForm({ ...form, defaultGstPercent: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Low-Stock Threshold</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Expiry Alert Days</label>
              <input
                type="number"
                min={7}
                max={365}
                className={inputClass}
                value={form.expiryAlertDays}
                onChange={(e) =>
                  setForm({ ...form, expiryAlertDays: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      )}

      {tab === 'users' && (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium">Assigned Role</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {allUsers.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                      {u.email}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole, u.active)
                        }
                        disabled={u.uid === user.uid}
                        className="px-2.5 py-1.5 text-xs rounded-md border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220] disabled:opacity-60"
                      >
                        {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={u.uid === user.uid}
                        onClick={() => handleRoleChange(u, u.role, !u.active)}
                        className="cursor-pointer disabled:opacity-50"
                      >
                        <StatusText
                          label={u.active ? 'Active' : 'Disabled'}
                          tone={u.active ? 'success' : 'danger'}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#76728a]">No audit logs yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Timestamp</th>
                    <th className="py-3 px-4 font-medium">Action</th>
                    <th className="py-3 px-4 font-medium">Summary</th>
                    <th className="py-3 px-4 font-medium">User & Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 px-4 font-mono text-[#76728a] whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 px-4 font-semibold">{log.action}</td>
                      <td className="py-2.5 px-4 text-[#565269] dark:text-[#b7b3c9]">
                        {log.summary}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {log.userName || 'Staff'} · <span className="text-[#76728a]">{log.userRole}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```


## File: src/components/ui.tsx

```tsx
import React from 'react';
import { X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#dcdbe6] dark:border-[#2d2942]">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[#171422] dark:text-[#f2f0f8]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-1">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  size = 'lg',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  size?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}) {
  if (!open) return null;
  const maxW =
    size === 'md' ? 'max-w-lg' : size === 'xl' ? 'max-w-4xl' : 'max-w-2xl';
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11101a]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`w-full ${maxW} max-h-[90vh] flex flex-col bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl shadow-xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#dcdbe6] dark:border-[#2d2942]">
          <div>
            <h2
              id="modal-title"
              className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#565269] dark:text-[#b7b3c9] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-[#565269] dark:text-[#b7b3c9] hover:bg-[#efecf6] dark:hover:bg-[#221f33] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl">
      <div className="w-11 h-11 rounded-xl bg-[#f5f3fa] dark:bg-[#221f33] text-[#5425a8] dark:text-[#a07de0] flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">{title}</h3>
      <p className="text-sm text-[#565269] dark:text-[#b7b3c9] max-w-md mt-1">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ToastNotice({
  notice,
  onDismiss,
}: {
  notice: { type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!notice) return null;
  const isErr = notice.type === 'error';
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-start gap-3 px-4 py-3 rounded-xl border text-sm shadow-lg ${
        isErr
          ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100'
          : 'bg-white dark:bg-[#191726] border-[#c4c6d0] dark:border-[#3e385c] text-[#171422] dark:text-[#f2f0f8]'
      }`}
    >
      <span className="flex-1 leading-snug">{notice.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-current opacity-60 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function StatusText({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'success' | 'warning' | 'danger' | 'accent' | 'neutral';
}) {
  const color =
    tone === 'success'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-700 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-red-700 dark:text-red-400'
          : tone === 'accent'
            ? 'text-[#5425a8] dark:text-[#b799ec]'
            : 'text-[#565269] dark:text-[#b7b3c9]';
  return <span className={`text-xs font-semibold ${color}`}>{label}</span>;
}

export const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220] text-[#171422] dark:text-[#f2f0f8] placeholder:text-[#76728a] focus:outline-none focus:ring-2 focus:ring-[#5425a8]/35 focus:border-[#5425a8]';

export const labelClass =
  'block text-xs font-medium text-[#565269] dark:text-[#b7b3c9] mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5425a8] focus-visible:ring-offset-2';

export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] hover:bg-[#efecf6] dark:hover:bg-[#221f33] text-[#171422] dark:text-[#f2f0f8] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';
```


---

# 6. Database Configuration, Schemas & Security Rules


## File: firebase-applet-config.json

> **Redactions applied:** apiKey replaced with [REDACTED]; oAuthClientId replaced with [REDACTED]

```json
{
  "projectId": "principal-dub-24flp",
  "appId": "1:807693761177:web:cce29476a3ab3c1770d608",
  "apiKey": "[REDACTED]",
  "authDomain": "principal-dub-24flp.firebaseapp.com",
  "firestoreDatabaseId": "ai-studio-4ca38fcf-7b9d-4ef8-8a4e-26a20991fd5b",
  "storageBucket": "principal-dub-24flp.firebasestorage.app",
  "messagingSenderId": "807693761177",
  "measurementId": "",
  "oAuthClientId": "[REDACTED]",
  "recaptchaSiteKey": ""
}
```


## File: firebase-blueprint.json

```json
{
  "entities": {
    "User": {
      "title": "User",
      "description": "Authenticated user account and assigned RBAC role",
      "type": "object",
      "properties": {
        "uid": { "type": "string", "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\-]+$" },
        "name": { "type": "string", "maxLength": 120 },
        "email": { "type": "string", "format": "email", "maxLength": 160 },
        "role": { "type": "string", "enum": ["admin", "pharmacist", "sales", "inventory", "delivery", "customer"] },
        "active": { "type": "boolean" },
        "phone": { "type": "string", "maxLength": 30 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["uid", "name", "email", "role", "active", "createdAt", "updatedAt"]
    },
    "StoreSettings": {
      "title": "StoreSettings",
      "description": "Pharmacy configuration for invoices, GST tax, and alert thresholds",
      "type": "object",
      "properties": {
        "pharmacyName": { "type": "string", "maxLength": 120 },
        "tagline": { "type": "string", "maxLength": 180 },
        "licenseNo": { "type": "string", "maxLength": 80 },
        "gstin": { "type": "string", "maxLength": 40 },
        "address": { "type": "string", "maxLength": 300 },
        "phone": { "type": "string", "maxLength": 40 },
        "email": { "type": "string", "maxLength": 160 },
        "invoicePrefix": { "type": "string", "maxLength": 16 },
        "defaultGstPercent": { "type": "number" },
        "lowStockThreshold": { "type": "number" },
        "expiryAlertDays": { "type": "number" },
        "currency": { "type": "string", "maxLength": 8 },
        "demoSeeded": { "type": "boolean" },
        "updatedAt": { "type": "string", "format": "date-time" },
        "updatedBy": { "type": "string", "maxLength": 128 }
      },
      "required": ["pharmacyName", "invoicePrefix", "defaultGstPercent", "lowStockThreshold", "expiryAlertDays", "currency", "updatedAt"]
    },
    "Medicine": {
      "title": "Medicine",
      "description": "Medicine master record with catalog, tax, and reorder settings",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\-]+$" },
        "genericName": { "type": "string", "maxLength": 160 },
        "brandName": { "type": "string", "maxLength": 160 },
        "strength": { "type": "string", "maxLength": 60 },
        "dosageForm": { "type": "string", "maxLength": 60 },
        "packSize": { "type": "string", "maxLength": 60 },
        "category": { "type": "string", "maxLength": 80 },
        "barcode": { "type": "string", "maxLength": 64 },
        "sku": { "type": "string", "maxLength": 64 },
        "hsnCode": { "type": "string", "maxLength": 24 },
        "gstPercent": { "type": "number" },
        "scheduleType": { "type": "string", "enum": ["OTC", "H", "H1", "X"] },
        "manufacturer": { "type": "string", "maxLength": 120 },
        "reorderLevel": { "type": "number" },
        "requiresPrescription": { "type": "boolean" },
        "rackLocation": { "type": "string", "maxLength": 40 },
        "totalStock": { "type": "number" },
        "active": { "type": "boolean" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "genericName", "brandName", "strength", "dosageForm", "category", "gstPercent", "scheduleType", "reorderLevel", "requiresPrescription", "totalStock", "active", "createdAt", "updatedAt"]
    },
    "MedicineBatch": {
      "title": "MedicineBatch",
      "description": "Batch-level inventory with expiry dates, cost, and MRP",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128, "pattern": "^[a-zA-Z0-9_\\-]+$" },
        "medicineId": { "type": "string", "maxLength": 128 },
        "batchNo": { "type": "string", "maxLength": 64 },
        "expiryDate": { "type": "string", "maxLength": 16 },
        "supplierId": { "type": "string", "maxLength": 128 },
        "supplierName": { "type": "string", "maxLength": 160 },
        "purchaseRate": { "type": "number" },
        "mrp": { "type": "number" },
        "saleRate": { "type": "number" },
        "quantity": { "type": "number" },
        "initialQuantity": { "type": "number" },
        "status": { "type": "string", "enum": ["active", "low", "blocked", "expired", "depleted"] },
        "receivedDate": { "type": "string", "maxLength": 16 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "medicineId", "batchNo", "expiryDate", "purchaseRate", "mrp", "saleRate", "quantity", "initialQuantity", "status", "createdAt", "updatedAt"]
    },
    "Supplier": {
      "title": "Supplier",
      "description": "Pharmaceutical distributor or vendor record",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "name": { "type": "string", "maxLength": 160 },
        "contactPerson": { "type": "string", "maxLength": 120 },
        "phone": { "type": "string", "maxLength": 40 },
        "email": { "type": "string", "maxLength": 160 },
        "address": { "type": "string", "maxLength": 300 },
        "gstNumber": { "type": "string", "maxLength": 40 },
        "paymentTerms": { "type": "string", "maxLength": 60 },
        "outstandingBalance": { "type": "number" },
        "active": { "type": "boolean" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "name", "phone", "active", "createdAt", "updatedAt"]
    },
    "Purchase": {
      "title": "Purchase",
      "description": "Supplier purchase order and receiving ledger",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "invoiceNo": { "type": "string", "maxLength": 64 },
        "invoiceDate": { "type": "string", "maxLength": 16 },
        "supplierId": { "type": "string", "maxLength": 128 },
        "supplierName": { "type": "string", "maxLength": 160 },
        "status": { "type": "string", "enum": ["draft", "ordered", "partially_received", "received", "cancelled", "returned"] },
        "subtotal": { "type": "number" },
        "discountTotal": { "type": "number" },
        "taxTotal": { "type": "number" },
        "grandTotal": { "type": "number" },
        "paidAmount": { "type": "number" },
        "paymentStatus": { "type": "string", "enum": ["unpaid", "partial", "paid"] },
        "notes": { "type": "string", "maxLength": 500 },
        "createdBy": { "type": "string", "maxLength": 128 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "invoiceNo", "invoiceDate", "supplierId", "supplierName", "status", "grandTotal", "paymentStatus", "createdBy", "createdAt", "updatedAt"]
    },
    "Customer": {
      "title": "Customer",
      "description": "Permanent customer profile with consent preferences",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "customerCode": { "type": "string", "maxLength": 32 },
        "name": { "type": "string", "maxLength": 140 },
        "phone": { "type": "string", "maxLength": 30 },
        "email": { "type": "string", "maxLength": 160 },
        "address": { "type": "string", "maxLength": 300 },
        "city": { "type": "string", "maxLength": 80 },
        "pincode": { "type": "string", "maxLength": 16 },
        "allergies": { "type": "string", "maxLength": 240 },
        "notes": { "type": "string", "maxLength": 500 },
        "dataConsent": { "type": "boolean" },
        "aiChatConsent": { "type": "boolean" },
        "linkedUserId": { "type": "string", "maxLength": 128 },
        "totalOrders": { "type": "number" },
        "totalSpent": { "type": "number" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "customerCode", "name", "phone", "dataConsent", "totalOrders", "totalSpent", "createdAt", "updatedAt"]
    },
    "Sale": {
      "title": "Sale",
      "description": "Completed POS sale invoice or linked return reversal",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "invoiceNo": { "type": "string", "maxLength": 64 },
        "saleDate": { "type": "string", "maxLength": 16 },
        "customerId": { "type": "string", "maxLength": 128 },
        "customerName": { "type": "string", "maxLength": 140 },
        "customerPhone": { "type": "string", "maxLength": 30 },
        "customerUserId": { "type": "string", "maxLength": 128 },
        "status": { "type": "string", "enum": ["completed", "returned", "partially_returned", "cancelled"] },
        "subtotal": { "type": "number" },
        "discountTotal": { "type": "number" },
        "taxTotal": { "type": "number" },
        "roundOff": { "type": "number" },
        "grandTotal": { "type": "number" },
        "paymentMethod": { "type": "string", "enum": ["cash", "upi", "card", "mixed"] },
        "paymentStatus": { "type": "string", "enum": ["paid", "pending", "refunded"] },
        "paymentReference": { "type": "string", "maxLength": 100 },
        "cashierId": { "type": "string", "maxLength": 128 },
        "cashierName": { "type": "string", "maxLength": 120 },
        "notes": { "type": "string", "maxLength": 400 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "invoiceNo", "saleDate", "customerName", "status", "subtotal", "taxTotal", "grandTotal", "paymentMethod", "paymentStatus", "cashierId", "createdAt", "updatedAt"]
    },
    "StockMovement": {
      "title": "StockMovement",
      "description": "Immutable stock movement ledger record",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "medicineId": { "type": "string", "maxLength": 128 },
        "medicineName": { "type": "string", "maxLength": 160 },
        "batchId": { "type": "string", "maxLength": 128 },
        "batchNo": { "type": "string", "maxLength": 64 },
        "movementType": { "type": "string", "enum": ["stock_in", "stock_out", "sale", "sale_return", "purchase_receive", "purchase_return", "adjustment", "damage", "block", "unblock"] },
        "quantityDelta": { "type": "number" },
        "previousQty": { "type": "number" },
        "newQty": { "type": "number" },
        "referenceType": { "type": "string", "maxLength": 40 },
        "referenceId": { "type": "string", "maxLength": 128 },
        "reason": { "type": "string", "maxLength": 240 },
        "userId": { "type": "string", "maxLength": 128 },
        "userName": { "type": "string", "maxLength": 120 },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "medicineId", "medicineName", "batchId", "batchNo", "movementType", "quantityDelta", "previousQty", "newQty", "userId", "createdAt"]
    },
    "Prescription": {
      "title": "Prescription",
      "description": "Prescription record submitted for qualified pharmacist review",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "customerId": { "type": "string", "maxLength": 128 },
        "customerName": { "type": "string", "maxLength": 140 },
        "doctorName": { "type": "string", "maxLength": 140 },
        "medicineNames": { "type": "string", "maxLength": 400 },
        "fileRef": { "type": "string", "maxLength": 240 },
        "notes": { "type": "string", "maxLength": 500 },
        "status": { "type": "string", "enum": ["pending", "approved", "rejected", "needs_info"] },
        "reviewerId": { "type": "string", "maxLength": 128 },
        "reviewerName": { "type": "string", "maxLength": 120 },
        "reviewNotes": { "type": "string", "maxLength": 500 },
        "reviewedAt": { "type": "string", "maxLength": 40 },
        "uploadedBy": { "type": "string", "maxLength": 128 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "customerName", "medicineNames", "status", "uploadedBy", "createdAt", "updatedAt"]
    },
    "DeliveryOrder": {
      "title": "DeliveryOrder",
      "description": "Home delivery fulfillment order with assignment and POD",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "orderNo": { "type": "string", "maxLength": 40 },
        "customerId": { "type": "string", "maxLength": 128 },
        "customerName": { "type": "string", "maxLength": 140 },
        "customerPhone": { "type": "string", "maxLength": 30 },
        "addressSnapshot": { "type": "string", "maxLength": 320 },
        "instructions": { "type": "string", "maxLength": 320 },
        "itemsSummary": { "type": "string", "maxLength": 500 },
        "medicineCount": { "type": "number" },
        "requiresPrescription": { "type": "boolean" },
        "prescriptionId": { "type": "string", "maxLength": 128 },
        "prescriptionApproved": { "type": "boolean" },
        "deliveryFee": { "type": "number" },
        "orderAmount": { "type": "number" },
        "paymentMethod": { "type": "string", "enum": ["cod", "upi", "card", "prepaid"] },
        "paymentStatus": { "type": "string", "enum": ["pending", "paid", "collected"] },
        "status": { "type": "string", "enum": ["requested", "under_review", "approved", "packed", "assigned", "out_for_delivery", "delivered", "failed", "cancelled", "on_hold"] },
        "assignedStaffId": { "type": "string", "maxLength": 128 },
        "assignedStaffName": { "type": "string", "maxLength": 120 },
        "proofOfDelivery": { "type": "string", "maxLength": 240 },
        "failedReason": { "type": "string", "maxLength": 240 },
        "createdBy": { "type": "string", "maxLength": 128 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "orderNo", "customerName", "customerPhone", "addressSnapshot", "itemsSummary", "deliveryFee", "orderAmount", "paymentMethod", "paymentStatus", "status", "createdBy", "createdAt", "updatedAt"]
    },
    "AiSession": {
      "title": "AiSession",
      "description": "Consented AI health information conversation session",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "userId": { "type": "string", "maxLength": 128 },
        "title": { "type": "string", "maxLength": 160 },
        "language": { "type": "string", "enum": ["en", "hi", "gu"] },
        "consentGiven": { "type": "boolean" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "userId", "title", "language", "consentGiven", "createdAt", "updatedAt"]
    },
    "AiMessage": {
      "title": "AiMessage",
      "description": "Message inside a consented AI health education session",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "role": { "type": "string", "enum": ["user", "assistant"] },
        "content": { "type": "string", "maxLength": 6000 },
        "riskLevel": { "type": "string", "enum": ["low", "caution", "refusal", "emergency"] },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "role", "content", "createdAt"]
    },
    "AuditLog": {
      "title": "AuditLog",
      "description": "Immutable operational and administrative audit trail",
      "type": "object",
      "properties": {
        "id": { "type": "string", "maxLength": 128 },
        "action": { "type": "string", "maxLength": 120 },
        "entityType": { "type": "string", "maxLength": 60 },
        "entityId": { "type": "string", "maxLength": 128 },
        "summary": { "type": "string", "maxLength": 360 },
        "userId": { "type": "string", "maxLength": 128 },
        "userName": { "type": "string", "maxLength": 120 },
        "userRole": { "type": "string", "maxLength": 40 },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "action", "entityType", "summary", "userId", "userRole", "createdAt"]
    }
  },
  "firestore": {
    "/users/{userId}": {
      "schema": { "$ref": "#/entities/User" },
      "description": "User profiles and RBAC role assignments"
    },
    "/settings/{settingId}": {
      "schema": { "$ref": "#/entities/StoreSettings" },
      "description": "Store profile, GST tax settings, invoice numbering, and alert thresholds"
    },
    "/medicines/{medicineId}": {
      "schema": { "$ref": "#/entities/Medicine" },
      "description": "Medicine master catalog"
    },
    "/medicine_batches/{batchId}": {
      "schema": { "$ref": "#/entities/MedicineBatch" },
      "description": "Individual medicine batches with expiry and stock tracking"
    },
    "/suppliers/{supplierId}": {
      "schema": { "$ref": "#/entities/Supplier" },
      "description": "Supplier directory"
    },
    "/purchases/{purchaseId}": {
      "schema": { "$ref": "#/entities/Purchase" },
      "description": "Purchase orders and goods receiving records"
    },
    "/customers/{customerId}": {
      "schema": { "$ref": "#/entities/Customer" },
      "description": "Permanent customer records with privacy consent preferences"
    },
    "/sales/{saleId}": {
      "schema": { "$ref": "#/entities/Sale" },
      "description": "Completed POS sales invoices and linked returns"
    },
    "/stock_movements/{movementId}": {
      "schema": { "$ref": "#/entities/StockMovement" },
      "description": "Immutable stock movement audit trail"
    },
    "/prescriptions/{prescriptionId}": {
      "schema": { "$ref": "#/entities/Prescription" },
      "description": "Prescription upload references and pharmacist review queue"
    },
    "/delivery_orders/{orderId}": {
      "schema": { "$ref": "#/entities/DeliveryOrder" },
      "description": "Home delivery order fulfillment queue"
    },
    "/ai_sessions/{sessionId}": {
      "schema": { "$ref": "#/entities/AiSession" },
      "description": "Consented AI health education chat sessions"
    },
    "/ai_sessions/{sessionId}/messages/{messageId}": {
      "schema": { "$ref": "#/entities/AiMessage" },
      "description": "Messages inside an AI health chat session"
    },
    "/audit_logs/{logId}": {
      "schema": { "$ref": "#/entities/AuditLog" },
      "description": "Immutable operational audit logs"
    }
  }
}
```


## File: firestore.rules

> **Redactions applied:** Personal email address replaced with [REDACTED] (1 occurrence)

```rules
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Global default-deny safety net
    match /{document=**} {
      allow read, write: if false;
    }

    // Core identity and validation helpers
    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    function isVerified() {
      return isSignedIn() && request.auth.token.email_verified == true;
    }

    function isBootstrapAdmin() {
      return isVerified() && request.auth.token.email == '[REDACTED]';
    }

    function userDocExists() {
      return isSignedIn() && exists(/databases/$(database)/documents/users/$(request.auth.uid));
    }

    function userRole() {
      return userDocExists()
        ? get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role
        : 'customer';
    }

    function isUserActive() {
      return isBootstrapAdmin() || (
        userDocExists() && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.active == true
      );
    }

    function isAdmin() {
      return isBootstrapAdmin() || (isVerified() && isUserActive() && userRole() == 'admin');
    }

    function isPharmacist() {
      return isBootstrapAdmin() || (isVerified() && isUserActive() && userRole() in ['admin', 'pharmacist']);
    }

    function isSalesStaff() {
      return isBootstrapAdmin() || (isVerified() && isUserActive() && userRole() in ['admin', 'pharmacist', 'sales']);
    }

    function isInventoryStaff() {
      return isBootstrapAdmin() || (isVerified() && isUserActive() && userRole() in ['admin', 'pharmacist', 'inventory']);
    }

    function isAnyStaff() {
      return isBootstrapAdmin() || (isVerified() && isUserActive() && userRole() in ['admin', 'pharmacist', 'sales', 'inventory', 'delivery']);
    }

    function isDeliveryStaff() {
      return isVerified() && isUserActive() && userRole() == 'delivery';
    }

    function optStr(data, key, maxLen) {
      return !(key in data) || data[key] == null || (data[key] is string && data[key].size() <= maxLen);
    }

    function optNum(data, key) {
      return !(key in data) || data[key] == null || (data[key] is number);
    }

    function optBool(data, key) {
      return !(key in data) || data[key] == null || (data[key] is bool);
    }

    // Entity validation blueprints
    function isValidUser(data) {
      return data.keys().hasAll(['uid', 'name', 'email', 'role', 'active', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['uid', 'name', 'email', 'role', 'active', 'phone', 'createdAt', 'updatedAt'])
        && data.uid is string && data.uid.size() >= 1 && data.uid.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 120
        && data.email is string && data.email.size() >= 3 && data.email.size() <= 160
        && data.role in ['admin', 'pharmacist', 'sales', 'inventory', 'delivery', 'customer']
        && data.active is bool
        && optStr(data, 'phone', 30)
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidSettings(data) {
      return data.keys().hasAll(['pharmacyName', 'invoicePrefix', 'defaultGstPercent', 'lowStockThreshold', 'expiryAlertDays', 'currency', 'updatedAt'])
        && data.keys().hasOnly(['pharmacyName', 'tagline', 'licenseNo', 'gstin', 'address', 'phone', 'email', 'invoicePrefix', 'defaultGstPercent', 'lowStockThreshold', 'expiryAlertDays', 'currency', 'demoSeeded', 'updatedAt', 'updatedBy'])
        && data.pharmacyName is string && data.pharmacyName.size() >= 1 && data.pharmacyName.size() <= 120
        && optStr(data, 'tagline', 180)
        && optStr(data, 'licenseNo', 80)
        && optStr(data, 'gstin', 40)
        && optStr(data, 'address', 300)
        && optStr(data, 'phone', 40)
        && optStr(data, 'email', 160)
        && data.invoicePrefix is string && data.invoicePrefix.size() >= 1 && data.invoicePrefix.size() <= 16
        && data.defaultGstPercent is number && data.defaultGstPercent >= 0 && data.defaultGstPercent <= 28
        && data.lowStockThreshold is number && data.lowStockThreshold >= 0 && data.lowStockThreshold <= 10000
        && data.expiryAlertDays is number && data.expiryAlertDays >= 7 && data.expiryAlertDays <= 365
        && data.currency is string && data.currency.size() >= 1 && data.currency.size() <= 8
        && optBool(data, 'demoSeeded')
        && data.updatedAt is string && data.updatedAt.size() <= 40
        && optStr(data, 'updatedBy', 128);
    }

    function isValidMedicine(data) {
      return data.keys().hasAll(['id', 'genericName', 'brandName', 'strength', 'dosageForm', 'category', 'gstPercent', 'scheduleType', 'reorderLevel', 'requiresPrescription', 'totalStock', 'active', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'genericName', 'brandName', 'strength', 'dosageForm', 'packSize', 'category', 'barcode', 'sku', 'hsnCode', 'gstPercent', 'scheduleType', 'manufacturer', 'reorderLevel', 'requiresPrescription', 'rackLocation', 'totalStock', 'active', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.genericName is string && data.genericName.size() >= 1 && data.genericName.size() <= 160
        && data.brandName is string && data.brandName.size() >= 1 && data.brandName.size() <= 160
        && data.strength is string && data.strength.size() >= 1 && data.strength.size() <= 60
        && data.dosageForm is string && data.dosageForm.size() >= 1 && data.dosageForm.size() <= 60
        && optStr(data, 'packSize', 60)
        && data.category is string && data.category.size() >= 1 && data.category.size() <= 80
        && optStr(data, 'barcode', 64)
        && optStr(data, 'sku', 64)
        && optStr(data, 'hsnCode', 24)
        && data.gstPercent is number && data.gstPercent >= 0 && data.gstPercent <= 28
        && data.scheduleType in ['OTC', 'H', 'H1', 'X']
        && optStr(data, 'manufacturer', 120)
        && data.reorderLevel is number && data.reorderLevel >= 0
        && data.requiresPrescription is bool
        && optStr(data, 'rackLocation', 40)
        && data.totalStock is number && data.totalStock >= 0
        && data.active is bool
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidBatch(data) {
      return data.keys().hasAll(['id', 'medicineId', 'batchNo', 'expiryDate', 'purchaseRate', 'mrp', 'saleRate', 'quantity', 'initialQuantity', 'status', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'medicineId', 'medicineName', 'batchNo', 'expiryDate', 'supplierId', 'supplierName', 'purchaseRate', 'mrp', 'saleRate', 'quantity', 'initialQuantity', 'status', 'receivedDate', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && isValidId(data.medicineId)
        && optStr(data, 'medicineName', 160)
        && data.batchNo is string && data.batchNo.size() >= 1 && data.batchNo.size() <= 64
        && data.expiryDate is string && data.expiryDate.size() >= 7 && data.expiryDate.size() <= 16
        && optStr(data, 'supplierId', 128)
        && optStr(data, 'supplierName', 160)
        && data.purchaseRate is number && data.purchaseRate >= 0
        && data.mrp is number && data.mrp >= 0
        && data.saleRate is number && data.saleRate >= 0
        && data.quantity is number && data.quantity >= 0
        && data.initialQuantity is number && data.initialQuantity >= 0
        && data.status in ['active', 'low', 'blocked', 'expired', 'depleted']
        && optStr(data, 'receivedDate', 16)
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidSupplier(data) {
      return data.keys().hasAll(['id', 'name', 'phone', 'active', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'name', 'contactPerson', 'phone', 'email', 'address', 'gstNumber', 'paymentTerms', 'outstandingBalance', 'active', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 160
        && optStr(data, 'contactPerson', 120)
        && data.phone is string && data.phone.size() >= 3 && data.phone.size() <= 40
        && optStr(data, 'email', 160)
        && optStr(data, 'address', 300)
        && optStr(data, 'gstNumber', 40)
        && optStr(data, 'paymentTerms', 60)
        && optNum(data, 'outstandingBalance')
        && data.active is bool
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidPurchase(data) {
      return data.keys().hasAll(['id', 'invoiceNo', 'invoiceDate', 'supplierId', 'supplierName', 'status', 'grandTotal', 'paymentStatus', 'createdBy', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'invoiceNo', 'invoiceDate', 'supplierId', 'supplierName', 'status', 'items', 'subtotal', 'discountTotal', 'taxTotal', 'grandTotal', 'paidAmount', 'paymentStatus', 'notes', 'createdBy', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.invoiceNo is string && data.invoiceNo.size() >= 1 && data.invoiceNo.size() <= 64
        && data.invoiceDate is string && data.invoiceDate.size() >= 8 && data.invoiceDate.size() <= 16
        && isValidId(data.supplierId)
        && data.supplierName is string && data.supplierName.size() >= 1 && data.supplierName.size() <= 160
        && data.status in ['draft', 'ordered', 'partially_received', 'received', 'cancelled', 'returned']
        && (!('items' in data) || (data.items is list && data.items.size() <= 50))
        && optNum(data, 'subtotal')
        && optNum(data, 'discountTotal')
        && optNum(data, 'taxTotal')
        && data.grandTotal is number && data.grandTotal >= 0
        && optNum(data, 'paidAmount')
        && data.paymentStatus in ['unpaid', 'partial', 'paid']
        && optStr(data, 'notes', 500)
        && data.createdBy is string && data.createdBy.size() <= 128
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidCustomer(data) {
      return data.keys().hasAll(['id', 'customerCode', 'name', 'phone', 'dataConsent', 'totalOrders', 'totalSpent', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'customerCode', 'name', 'phone', 'email', 'address', 'city', 'pincode', 'allergies', 'notes', 'dataConsent', 'aiChatConsent', 'whatsappOptIn', 'linkedUserId', 'totalOrders', 'totalSpent', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.customerCode is string && data.customerCode.size() >= 1 && data.customerCode.size() <= 32
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 140
        && data.phone is string && data.phone.size() >= 5 && data.phone.size() <= 30
        && optStr(data, 'email', 160)
        && optStr(data, 'address', 300)
        && optStr(data, 'city', 80)
        && optStr(data, 'pincode', 16)
        && optStr(data, 'allergies', 240)
        && optStr(data, 'notes', 500)
        && data.dataConsent is bool
        && optBool(data, 'aiChatConsent')
        && optBool(data, 'whatsappOptIn')
        && optStr(data, 'linkedUserId', 128)
        && data.totalOrders is number && data.totalOrders >= 0
        && data.totalSpent is number && data.totalSpent >= 0
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidSale(data) {
      return data.keys().hasAll(['id', 'invoiceNo', 'saleDate', 'customerName', 'status', 'subtotal', 'taxTotal', 'grandTotal', 'paymentMethod', 'paymentStatus', 'cashierId', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'invoiceNo', 'saleDate', 'customerId', 'customerName', 'customerPhone', 'customerUserId', 'status', 'items', 'subtotal', 'discountTotal', 'taxTotal', 'roundOff', 'grandTotal', 'paymentMethod', 'paymentStatus', 'paymentReference', 'cashierId', 'cashierName', 'notes', 'returnedFromSaleId', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.invoiceNo is string && data.invoiceNo.size() >= 1 && data.invoiceNo.size() <= 64
        && data.saleDate is string && data.saleDate.size() >= 8 && data.saleDate.size() <= 16
        && optStr(data, 'customerId', 128)
        && data.customerName is string && data.customerName.size() >= 1 && data.customerName.size() <= 140
        && optStr(data, 'customerPhone', 30)
        && optStr(data, 'customerUserId', 128)
        && data.status in ['completed', 'returned', 'partially_returned', 'cancelled']
        && (!('items' in data) || (data.items is list && data.items.size() <= 50))
        && data.subtotal is number && data.subtotal >= 0
        && optNum(data, 'discountTotal')
        && data.taxTotal is number && data.taxTotal >= 0
        && optNum(data, 'roundOff')
        && data.grandTotal is number && data.grandTotal >= 0
        && data.paymentMethod in ['cash', 'upi', 'card', 'mixed']
        && data.paymentStatus in ['paid', 'pending', 'refunded']
        && optStr(data, 'paymentReference', 100)
        && data.cashierId is string && data.cashierId.size() <= 128
        && optStr(data, 'cashierName', 120)
        && optStr(data, 'notes', 400)
        && optStr(data, 'returnedFromSaleId', 128)
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidStockMovement(data) {
      return data.keys().hasAll(['id', 'medicineId', 'medicineName', 'batchId', 'batchNo', 'movementType', 'quantityDelta', 'previousQty', 'newQty', 'userId', 'createdAt'])
        && data.keys().hasOnly(['id', 'medicineId', 'medicineName', 'batchId', 'batchNo', 'movementType', 'quantityDelta', 'previousQty', 'newQty', 'referenceType', 'referenceId', 'reason', 'userId', 'userName', 'createdAt'])
        && isValidId(data.id)
        && isValidId(data.medicineId)
        && data.medicineName is string && data.medicineName.size() <= 160
        && isValidId(data.batchId)
        && data.batchNo is string && data.batchNo.size() <= 64
        && data.movementType in ['stock_in', 'stock_out', 'sale', 'sale_return', 'purchase_receive', 'purchase_return', 'adjustment', 'damage', 'block', 'unblock']
        && data.quantityDelta is number
        && data.previousQty is number && data.previousQty >= 0
        && data.newQty is number && data.newQty >= 0
        && optStr(data, 'referenceType', 40)
        && optStr(data, 'referenceId', 128)
        && optStr(data, 'reason', 240)
        && data.userId == request.auth.uid
        && optStr(data, 'userName', 120)
        && data.createdAt is string && data.createdAt.size() <= 40;
    }

    function isValidPrescription(data) {
      return data.keys().hasAll(['id', 'customerName', 'medicineNames', 'status', 'uploadedBy', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'customerId', 'customerName', 'doctorName', 'medicineNames', 'fileRef', 'notes', 'status', 'reviewerId', 'reviewerName', 'reviewNotes', 'reviewedAt', 'uploadedBy', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && optStr(data, 'customerId', 128)
        && data.customerName is string && data.customerName.size() >= 1 && data.customerName.size() <= 140
        && optStr(data, 'doctorName', 140)
        && data.medicineNames is string && data.medicineNames.size() >= 1 && data.medicineNames.size() <= 400
        && optStr(data, 'fileRef', 240)
        && optStr(data, 'notes', 500)
        && data.status in ['pending', 'approved', 'rejected', 'needs_info']
        && optStr(data, 'reviewerId', 128)
        && optStr(data, 'reviewerName', 120)
        && optStr(data, 'reviewNotes', 500)
        && optStr(data, 'reviewedAt', 40)
        && data.uploadedBy is string && data.uploadedBy.size() <= 128
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidDelivery(data) {
      return data.keys().hasAll(['id', 'orderNo', 'customerName', 'customerPhone', 'addressSnapshot', 'itemsSummary', 'deliveryFee', 'orderAmount', 'paymentMethod', 'paymentStatus', 'status', 'createdBy', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'orderNo', 'customerId', 'customerName', 'customerPhone', 'addressSnapshot', 'instructions', 'itemsSummary', 'medicineCount', 'requiresPrescription', 'prescriptionId', 'prescriptionApproved', 'deliveryFee', 'orderAmount', 'paymentMethod', 'paymentStatus', 'status', 'assignedStaffId', 'assignedStaffName', 'proofOfDelivery', 'failedReason', 'createdBy', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.orderNo is string && data.orderNo.size() >= 1 && data.orderNo.size() <= 40
        && optStr(data, 'customerId', 128)
        && data.customerName is string && data.customerName.size() >= 1 && data.customerName.size() <= 140
        && data.customerPhone is string && data.customerPhone.size() >= 5 && data.customerPhone.size() <= 30
        && data.addressSnapshot is string && data.addressSnapshot.size() >= 3 && data.addressSnapshot.size() <= 320
        && optStr(data, 'instructions', 320)
        && data.itemsSummary is string && data.itemsSummary.size() >= 1 && data.itemsSummary.size() <= 500
        && optNum(data, 'medicineCount')
        && optBool(data, 'requiresPrescription')
        && optStr(data, 'prescriptionId', 128)
        && optBool(data, 'prescriptionApproved')
        && data.deliveryFee is number && data.deliveryFee >= 0
        && data.orderAmount is number && data.orderAmount >= 0
        && data.paymentMethod in ['cod', 'upi', 'card', 'prepaid']
        && data.paymentStatus in ['pending', 'paid', 'collected']
        && data.status in ['requested', 'under_review', 'approved', 'packed', 'assigned', 'out_for_delivery', 'delivered', 'failed', 'cancelled', 'on_hold']
        && optStr(data, 'assignedStaffId', 128)
        && optStr(data, 'assignedStaffName', 120)
        && optStr(data, 'proofOfDelivery', 240)
        && optStr(data, 'failedReason', 240)
        && data.createdBy is string && data.createdBy.size() <= 128
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidAiSession(data) {
      return data.keys().hasAll(['id', 'userId', 'title', 'language', 'consentGiven', 'createdAt', 'updatedAt'])
        && data.keys().hasOnly(['id', 'userId', 'title', 'language', 'consentGiven', 'createdAt', 'updatedAt'])
        && isValidId(data.id)
        && data.userId == request.auth.uid
        && data.title is string && data.title.size() >= 1 && data.title.size() <= 160
        && data.language in ['en', 'hi', 'gu']
        && data.consentGiven == true
        && data.createdAt is string && data.createdAt.size() <= 40
        && data.updatedAt is string && data.updatedAt.size() <= 40;
    }

    function isValidAiMessage(data) {
      return data.keys().hasAll(['id', 'role', 'content', 'createdAt'])
        && data.keys().hasOnly(['id', 'role', 'content', 'riskLevel', 'sources', 'createdAt'])
        && isValidId(data.id)
        && data.role in ['user', 'assistant']
        && data.content is string && data.content.size() >= 1 && data.content.size() <= 6000
        && (!('riskLevel' in data) || data.riskLevel in ['low', 'caution', 'refusal', 'emergency'])
        && (!('sources' in data) || (data.sources is list && data.sources.size() <= 8))
        && data.createdAt is string && data.createdAt.size() <= 40;
    }

    function isValidAuditLog(data) {
      return data.keys().hasAll(['id', 'action', 'entityType', 'summary', 'userId', 'userRole', 'createdAt'])
        && data.keys().hasOnly(['id', 'action', 'entityType', 'entityId', 'summary', 'userId', 'userName', 'userRole', 'createdAt'])
        && isValidId(data.id)
        && data.action is string && data.action.size() >= 1 && data.action.size() <= 120
        && data.entityType is string && data.entityType.size() >= 1 && data.entityType.size() <= 60
        && optStr(data, 'entityId', 128)
        && data.summary is string && data.summary.size() >= 1 && data.summary.size() <= 360
        && data.userId == request.auth.uid
        && optStr(data, 'userName', 120)
        && data.userRole is string && data.userRole.size() <= 40
        && data.createdAt is string && data.createdAt.size() <= 40;
    }

    // Users collection
    match /users/{userId} {
      allow get: if isSignedIn() && isValidId(userId) && (userId == request.auth.uid || isAdmin());
      allow list: if isAdmin();
      allow create: if isVerified() && isValidId(userId) && isValidUser(incoming()) && (
        (userId == request.auth.uid && incoming().uid == request.auth.uid && incoming().active == true && (
          isBootstrapAdmin() || incoming().role == 'customer'
        )) ||
        isAdmin()
      );
      allow update: if isVerified() && isValidId(userId) && isValidUser(incoming()) && incoming().uid == existing().uid && incoming().createdAt == existing().createdAt && (
        isAdmin() ||
        (userId == request.auth.uid && incoming().diff(existing()).affectedKeys().hasOnly(['name', 'phone', 'updatedAt']))
      );
      allow delete: if false;
    }

    // Store settings
    match /settings/{settingId} {
      allow get: if isSignedIn() && isValidId(settingId);
      allow list: if isAdmin();
      allow create, update: if isAdmin() && isValidId(settingId) && isValidSettings(incoming());
      allow delete: if false;
    }

    // Medicines master catalog
    match /medicines/{medicineId} {
      allow get: if isSignedIn() && isValidId(medicineId);
      allow list: if isSignedIn();
      allow create: if isInventoryStaff() && isValidId(medicineId) && isValidMedicine(incoming());
      allow update: if isValidId(medicineId) && isValidMedicine(incoming()) && incoming().id == existing().id && incoming().createdAt == existing().createdAt && (
        isInventoryStaff() ||
        (isSalesStaff() && incoming().diff(existing()).affectedKeys().hasOnly(['totalStock', 'updatedAt']))
      );
      allow delete: if isAdmin() && isValidId(medicineId);
    }

    // Medicine batches
    match /medicine_batches/{batchId} {
      allow get: if isAnyStaff() && isValidId(batchId);
      allow list: if isAnyStaff();
      allow create: if isInventoryStaff() && isValidId(batchId) && isValidBatch(incoming());
      allow update: if isValidId(batchId) && isValidBatch(incoming()) && incoming().id == existing().id && incoming().medicineId == existing().medicineId && incoming().createdAt == existing().createdAt && (
        isInventoryStaff() ||
        (isSalesStaff() && incoming().diff(existing()).affectedKeys().hasOnly(['quantity', 'status', 'updatedAt']))
      );
      allow delete: if isAdmin() && isValidId(batchId);
    }

    // Suppliers
    match /suppliers/{supplierId} {
      allow get: if (isInventoryStaff() || isPharmacist()) && isValidId(supplierId);
      allow list: if isInventoryStaff() || isPharmacist();
      allow create: if isInventoryStaff() && isValidId(supplierId) && isValidSupplier(incoming());
      allow update: if isInventoryStaff() && isValidId(supplierId) && isValidSupplier(incoming()) && incoming().id == existing().id && incoming().createdAt == existing().createdAt;
      allow delete: if isAdmin() && isValidId(supplierId);
    }

    // Purchases
    match /purchases/{purchaseId} {
      allow get: if isInventoryStaff() && isValidId(purchaseId);
      allow list: if isInventoryStaff();
      allow create: if isInventoryStaff() && isValidId(purchaseId) && isValidPurchase(incoming()) && incoming().createdBy == request.auth.uid;
      allow update: if isInventoryStaff() && isValidId(purchaseId) && isValidPurchase(incoming()) && incoming().id == existing().id && incoming().createdBy == existing().createdBy && incoming().createdAt == existing().createdAt;
      allow delete: if false;
    }

    // Customers (permanent records with PII protection)
    match /customers/{customerId} {
      allow get: if isValidId(customerId) && (
        isSalesStaff() ||
        (isSignedIn() && existing().linkedUserId == request.auth.uid)
      );
      allow list: if isSalesStaff() || (isSignedIn() && resource.data.linkedUserId == request.auth.uid);
      allow create: if isSalesStaff() && isValidId(customerId) && isValidCustomer(incoming());
      allow update: if isValidId(customerId) && isValidCustomer(incoming()) && incoming().id == existing().id && incoming().createdAt == existing().createdAt && (
        isSalesStaff() ||
        (isSignedIn() && existing().linkedUserId == request.auth.uid && incoming().diff(existing()).affectedKeys().hasOnly(['address', 'city', 'pincode', 'dataConsent', 'aiChatConsent', 'whatsappOptIn', 'updatedAt']))
      );
      allow delete: if false;
    }

    // Sales invoices (immutable financial history, reversal updates allowed)
    match /sales/{saleId} {
      allow get: if isValidId(saleId) && (
        isSalesStaff() ||
        (isSignedIn() && existing().customerUserId == request.auth.uid)
      );
      allow list: if isSalesStaff() || (isSignedIn() && resource.data.customerUserId == request.auth.uid);
      allow create: if isSalesStaff() && isValidId(saleId) && isValidSale(incoming()) && incoming().cashierId == request.auth.uid;
      allow update: if isSalesStaff() && isValidId(saleId) && isValidSale(incoming()) && incoming().id == existing().id && incoming().invoiceNo == existing().invoiceNo && incoming().createdAt == existing().createdAt && (
        isAdmin() ||
        incoming().diff(existing()).affectedKeys().hasOnly(['status', 'paymentStatus', 'notes', 'updatedAt'])
      );
      allow delete: if false;
    }

    // Stock movements (append-only audit ledger)
    match /stock_movements/{movementId} {
      allow get: if isAnyStaff() && isValidId(movementId);
      allow list: if isAnyStaff();
      allow create: if (isInventoryStaff() || isSalesStaff()) && isValidId(movementId) && isValidStockMovement(incoming());
      allow update, delete: if false;
    }

    // Prescriptions review queue
    match /prescriptions/{prescriptionId} {
      allow get: if isValidId(prescriptionId) && (
        isSalesStaff() ||
        (isSignedIn() && existing().uploadedBy == request.auth.uid)
      );
      allow list: if isSalesStaff() || (isSignedIn() && resource.data.uploadedBy == request.auth.uid);
      allow create: if isVerified() && isValidId(prescriptionId) && isValidPrescription(incoming()) && incoming().uploadedBy == request.auth.uid && (
        isSalesStaff() || incoming().status == 'pending'
      );
      allow update: if isPharmacist() && isValidId(prescriptionId) && isValidPrescription(incoming()) && incoming().id == existing().id && incoming().uploadedBy == existing().uploadedBy && incoming().createdAt == existing().createdAt;
      allow delete: if false;
    }

    // Home delivery orders
    match /delivery_orders/{orderId} {
      allow get: if isValidId(orderId) && (
        isSalesStaff() ||
        (isDeliveryStaff() && existing().assignedStaffId == request.auth.uid) ||
        (isSignedIn() && existing().createdBy == request.auth.uid)
      );
      allow list: if isSalesStaff()
        || (isDeliveryStaff() && resource.data.assignedStaffId == request.auth.uid)
        || (isSignedIn() && resource.data.createdBy == request.auth.uid);
      allow create: if isVerified() && isValidId(orderId) && isValidDelivery(incoming()) && incoming().createdBy == request.auth.uid && (
        isSalesStaff() || incoming().status == 'requested'
      );
      allow update: if isValidId(orderId) && isValidDelivery(incoming()) && incoming().id == existing().id && incoming().createdBy == existing().createdBy && incoming().createdAt == existing().createdAt && (
        isSalesStaff() ||
        (isDeliveryStaff() && existing().assignedStaffId == request.auth.uid && incoming().diff(existing()).affectedKeys().hasOnly(['status', 'paymentStatus', 'proofOfDelivery', 'failedReason', 'updatedAt']))
      );
      allow delete: if false;
    }

    // Consented AI health education chat sessions
    match /ai_sessions/{sessionId} {
      allow get: if isSignedIn() && isValidId(sessionId) && (existing().userId == request.auth.uid || isAdmin());
      allow list: if isSignedIn() && (resource.data.userId == request.auth.uid || isAdmin());
      allow create: if isVerified() && isValidId(sessionId) && isValidAiSession(incoming());
      allow update: if isVerified() && isValidId(sessionId) && isValidAiSession(incoming()) && existing().userId == request.auth.uid && incoming().userId == existing().userId && incoming().createdAt == existing().createdAt;
      allow delete: if isSignedIn() && isValidId(sessionId) && (existing().userId == request.auth.uid || isAdmin());

      match /messages/{messageId} {
        allow get: if isSignedIn() && isValidId(sessionId) && isValidId(messageId) && (
          get(/databases/$(database)/documents/ai_sessions/$(sessionId)).data.userId == request.auth.uid || isAdmin()
        );
        allow list: if isSignedIn() && isValidId(sessionId) && (
          get(/databases/$(database)/documents/ai_sessions/$(sessionId)).data.userId == request.auth.uid || isAdmin()
        );
        allow create: if isVerified() && isValidId(sessionId) && isValidId(messageId) && isValidAiMessage(incoming()) && (
          get(/databases/$(database)/documents/ai_sessions/$(sessionId)).data.userId == request.auth.uid
        );
        allow update, delete: if false;
      }
    }

    // Audit logs (append-only)
    match /audit_logs/{logId} {
      allow get: if isPharmacist() && isValidId(logId);
      allow list: if isPharmacist();
      allow create: if isAnyStaff() && isValidId(logId) && isValidAuditLog(incoming());
      allow update, delete: if false;
    }
  }
}
```


## File: supabase/schema.sql

> **Redactions applied:** Personal email address replaced with [REDACTED] (1 occurrence)

```sql
-- =============================================================================
-- Shiv Medical / Shiv Pharmacy — Production Supabase (PostgreSQL) Schema
-- Includes: Normalized Tables, Constraints, Indexes, Auth Signup Trigger,
-- Atomic Sale & Inventory RPC Transactions, Row Level Security (RLS), Realtime.
-- Run this complete script in: Supabase Dashboard → SQL Editor → New Query.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$ begin
  create type public.user_role as enum (
    'admin', 'pharmacist', 'sales', 'staff', 'inventory', 'delivery', 'customer'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.schedule_type as enum ('OTC', 'H', 'H1', 'X');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'upi', 'card', 'mixed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.sale_status as enum ('completed', 'returned', 'partially_returned', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.rx_status as enum ('pending', 'approved', 'rejected', 'needs_info');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.delivery_status as enum (
    'requested', 'under_review', 'approved', 'packed', 'assigned',
    'out_for_delivery', 'delivered', 'failed', 'cancelled', 'on_hold'
  );
exception when duplicate_object then null; end $$;

-- 2. CORE TABLES (Normalized — minimal duplication across related tables)

-- Users profile table (linked 1:1 with Supabase auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null unique check (char_length(email) between 3 and 160),
  role public.user_role not null default 'customer',
  active boolean not null default true,
  phone text check (phone is null or char_length(phone) <= 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Store configuration
create table if not exists public.store_settings (
  id text primary key default 'store',
  pharmacy_name text not null default 'Shiv Medical',
  tagline text,
  license_no text,
  gstin text,
  address text,
  phone text,
  email text,
  invoice_prefix text not null default 'SHIV',
  default_gst_percent numeric(5,2) not null default 12 check (default_gst_percent between 0 and 28),
  low_stock_threshold integer not null default 20 check (low_stock_threshold >= 0),
  expiry_alert_days integer not null default 60 check (expiry_alert_days between 7 and 365),
  currency text not null default '₹',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id)
);

-- Medicines master catalog
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  medicine_name text not null check (char_length(medicine_name) between 1 and 160),
  generic_name text not null check (char_length(generic_name) between 1 and 160),
  strength text not null default '' check (char_length(strength) <= 60),
  dosage_form text not null default 'Tablet' check (char_length(dosage_form) <= 60),
  category text not null check (char_length(category) between 1 and 80),
  manufacturer text check (manufacturer is null or char_length(manufacturer) <= 120),
  batch_number text not null check (char_length(batch_number) between 1 and 64),
  hsn_code text default '30049099',
  gst_percent numeric(5,2) not null default 12 check (gst_percent between 0 and 28),
  schedule_type public.schedule_type not null default 'OTC',
  requires_prescription boolean not null default false,
  purchase_price numeric(12,2) not null check (purchase_price >= 0),
  selling_price numeric(12,2) not null check (selling_price >= 0),
  reorder_level integer not null default 20 check (reorder_level >= 0),
  expiry_date date not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (medicine_name, batch_number)
);

-- Inventory (authoritative stock quantity separated from medicine metadata)
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null unique references public.medicines(id) on delete cascade,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  rack_location text check (rack_location is null or char_length(rack_location) <= 40),
  is_blocked boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Suppliers
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  contact_person text,
  phone text not null,
  email text,
  address text,
  gst_number text,
  payment_terms text default 'Net 30',
  outstanding_balance numeric(12,2) not null default 0 check (outstanding_balance >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Purchases
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  invoice_date date not null default current_date,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  status text not null default 'received' check (status in ('draft', 'ordered', 'partially_received', 'received', 'cancelled', 'returned')),
  grand_total numeric(12,2) not null default 0 check (grand_total >= 0),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid')),
  notes text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sales (stores minimal customer contact only when provided)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  invoice_no text not null unique,
  customer_name text not null default 'Walk-in Customer' check (char_length(customer_name) <= 140),
  customer_phone text check (customer_phone is null or char_length(customer_phone) <= 30),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_total numeric(12,2) not null default 0 check (discount_total >= 0),
  tax_total numeric(12,2) not null default 0 check (tax_total >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  payment_method public.payment_method not null default 'cash',
  payment_reference text check (payment_reference is null or char_length(payment_reference) <= 100),
  status public.sale_status not null default 'completed',
  cashier_id uuid not null references public.users(id),
  sale_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Sale Items (normalized: references sales and medicines, no duplicated names)
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  medicine_id uuid not null references public.medicines(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  gst_percent numeric(5,2) not null default 0 check (gst_percent between 0 and 28),
  tax_amount numeric(12,2) not null default 0 check (tax_amount >= 0),
  line_total numeric(12,2) not null check (line_total >= 0)
);

-- Stock Movement Audit Ledger
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null references public.medicines(id) on delete restrict,
  movement_type text not null check (movement_type in (
    'stock_in', 'stock_out', 'sale', 'sale_return', 'purchase_receive', 'adjustment', 'damage', 'block', 'unblock'
  )),
  quantity_delta integer not null,
  previous_qty integer not null check (previous_qty >= 0),
  new_qty integer not null check (new_qty >= 0),
  reference_id text,
  reason text,
  user_id uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

-- Prescriptions Review Queue (pharmacist-only approval)
create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 1 and 140),
  doctor_name text,
  medicine_names text not null check (char_length(medicine_names) between 1 and 400),
  file_ref text,
  notes text,
  status public.rx_status not null default 'pending',
  reviewer_id uuid references public.users(id),
  review_notes text,
  reviewed_at timestamptz,
  uploaded_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Home Delivery Orders
create table if not exists public.delivery_orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  customer_name text not null,
  customer_phone text not null,
  address_snapshot text not null,
  instructions text,
  items_summary text not null,
  requires_prescription boolean not null default false,
  prescription_id uuid references public.prescriptions(id),
  prescription_approved boolean not null default false,
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  order_amount numeric(12,2) not null default 0 check (order_amount >= 0),
  payment_method text not null default 'cod',
  payment_status text not null default 'pending',
  status public.delivery_status not null default 'requested',
  assigned_staff_id uuid references public.users(id),
  proof_of_delivery text,
  failed_reason text,
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Audit Logs (append-only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  user_id uuid not null references public.users(id),
  user_role text not null,
  created_at timestamptz not null default now()
);

-- 3. INDEXES (fast search, expiry alerts, reports, joins)
create index if not exists idx_medicines_name on public.medicines (medicine_name);
create index if not exists idx_medicines_generic on public.medicines (generic_name);
create index if not exists idx_medicines_category on public.medicines (category);
create index if not exists idx_medicines_expiry on public.medicines (expiry_date);
create index if not exists idx_inventory_medicine_id on public.inventory (medicine_id);
create index if not exists idx_sales_date on public.sales (sale_date desc);
create index if not exists idx_sales_cashier on public.sales (cashier_id);
create index if not exists idx_sale_items_sale_id on public.sale_items (sale_id);
create index if not exists idx_sale_items_medicine_id on public.sale_items (medicine_id);
create index if not exists idx_stock_movements_medicine_id on public.stock_movements (medicine_id, created_at desc);
create index if not exists idx_delivery_assigned on public.delivery_orders (assigned_staff_id, status);

-- 4. AUTH TRIGGER (Auto-create profile row with safe default role 'customer')
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name, email, role, active)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'customer',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Helper function to fetch the authenticated user's role safely
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid() and active = true;
$$;

-- 5. ATOMIC TRANSACTIONAL RPC FUNCTIONS (Prevent overselling & stock drift)

create or replace function public.adjust_inventory_stock(
  p_medicine_id uuid,
  p_delta integer,
  p_movement_type text default 'adjustment',
  p_reason text default 'Manual stock adjustment'
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_inv public.inventory;
  v_prev integer;
  v_new integer;
begin
  v_role := public.current_user_role();
  if v_role is null or v_role not in ('admin', 'pharmacist', 'inventory') then
    raise exception 'Insufficient permissions to adjust inventory.';
  end if;

  select * into v_inv
  from public.inventory
  where medicine_id = p_medicine_id
  for update;

  if not found then
    if p_delta < 0 then
      raise exception 'Cannot deduct stock before an inventory record exists.';
    end if;
    insert into public.inventory (medicine_id, stock_quantity)
    values (p_medicine_id, p_delta)
    returning * into v_inv;
    v_prev := 0;
    v_new := p_delta;
  else
    v_prev := v_inv.stock_quantity;
    v_new := v_prev + p_delta;
    if v_new < 0 then
      raise exception 'Insufficient stock (available: %, requested change: %).', v_prev, p_delta;
    end if;
    update public.inventory
    set stock_quantity = v_new, updated_at = now()
    where id = v_inv.id
    returning * into v_inv;
  end if;

  insert into public.stock_movements (
    medicine_id, movement_type, quantity_delta, previous_qty, new_qty, reason, user_id
  ) values (
    p_medicine_id, p_movement_type, p_delta, v_prev, v_new, p_reason, auth.uid()
  );

  return v_inv;
end;
$$;

create or replace function public.process_sale_transaction(
  p_customer_name text,
  p_customer_phone text,
  p_payment_method public.payment_method,
  p_payment_reference text,
  p_items jsonb
)
returns public.sales
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_item jsonb;
  v_med public.medicines;
  v_inv public.inventory;
  v_qty integer;
  v_disc numeric(5,2);
  v_taxable numeric(12,2);
  v_tax numeric(12,2);
  v_line numeric(12,2);
  v_subtotal numeric(12,2) := 0;
  v_discount_total numeric(12,2) := 0;
  v_tax_total numeric(12,2) := 0;
  v_grand numeric(12,2) := 0;
  v_sale public.sales;
  v_invoice_no text;
begin
  v_role := public.current_user_role();
  if v_role is null or v_role not in ('admin', 'pharmacist', 'sales', 'staff') then
    raise exception 'Insufficient permissions to create sales.';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must include at least one medicine item.';
  end if;

  v_invoice_no := 'SHIV-' || to_char(now(), 'YYYYMMDD') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0');

  -- First pass: lock rows, validate stock & expiry, calculate server-authoritative totals
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    v_disc := coalesce((v_item ->> 'discount_percent')::numeric, 0);
    if v_qty <= 0 or v_disc < 0 or v_disc > 50 then
      raise exception 'Invalid item quantity or discount.';
    end if;

    select * into v_med from public.medicines where id = (v_item ->> 'medicine_id')::uuid;
    if not found or not v_med.active then
      raise exception 'Medicine not found or inactive.';
    end if;
    if v_med.expiry_date <= current_date then
      raise exception 'Medicine % (batch %) is expired and cannot be sold.', v_med.medicine_name, v_med.batch_number;
    end if;

    select * into v_inv from public.inventory where medicine_id = v_med.id for update;
    if not found or v_inv.is_blocked then
      raise exception 'Inventory for % is unavailable or blocked.', v_med.medicine_name;
    end if;
    if v_inv.stock_quantity < v_qty then
      raise exception 'Insufficient stock for % (available: %, requested: %).', v_med.medicine_name, v_inv.stock_quantity, v_qty;
    end if;

    v_subtotal := v_subtotal + (v_med.selling_price * v_qty);
    v_discount_total := v_discount_total + (v_med.selling_price * v_qty * v_disc / 100);
    v_taxable := (v_med.selling_price * v_qty) * (1 - v_disc / 100);
    v_tax := round(v_taxable * v_med.gst_percent / 100, 2);
    v_tax_total := v_tax_total + v_tax;
  end loop;

  v_grand := round(v_subtotal - v_discount_total + v_tax_total);

  insert into public.sales (
    invoice_no, customer_name, customer_phone, subtotal, discount_total, tax_total,
    total_amount, payment_method, payment_reference, cashier_id
  ) values (
    v_invoice_no,
    coalesce(nullif(trim(p_customer_name), ''), 'Walk-in Customer'),
    nullif(trim(p_customer_phone), ''),
    round(v_subtotal, 2),
    round(v_discount_total, 2),
    round(v_tax_total, 2),
    v_grand,
    p_payment_method,
    nullif(trim(p_payment_reference), ''),
    auth.uid()
  ) returning * into v_sale;

  -- Second pass: insert line items, decrement inventory, record stock movements
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    v_disc := coalesce((v_item ->> 'discount_percent')::numeric, 0);

    select * into v_med from public.medicines where id = (v_item ->> 'medicine_id')::uuid;
    select * into v_inv from public.inventory where medicine_id = v_med.id for update;

    v_taxable := (v_med.selling_price * v_qty) * (1 - v_disc / 100);
    v_tax := round(v_taxable * v_med.gst_percent / 100, 2);
    v_line := round(v_taxable + v_tax, 2);

    insert into public.sale_items (
      sale_id, medicine_id, quantity, unit_price, gst_percent, tax_amount, line_total
    ) values (
      v_sale.id, v_med.id, v_qty, v_med.selling_price, v_med.gst_percent, v_tax, v_line
    );

    update public.inventory
    set stock_quantity = stock_quantity - v_qty, updated_at = now()
    where id = v_inv.id;

    insert into public.stock_movements (
      medicine_id, movement_type, quantity_delta, previous_qty, new_qty, reference_id, reason, user_id
    ) values (
      v_med.id, 'sale', -v_qty, v_inv.stock_quantity, v_inv.stock_quantity - v_qty, v_sale.id::text, 'Invoice ' || v_invoice_no, auth.uid()
    );
  end loop;

  return v_sale;
end;
$$;

-- 6. ROW LEVEL SECURITY (RLS)
alter table public.users enable row level security;
alter table public.store_settings enable row level security;
alter table public.medicines enable row level security;
alter table public.inventory enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.prescriptions enable row level security;
alter table public.delivery_orders enable row level security;
alter table public.audit_logs enable row level security;

-- Users policies
drop policy if exists "users_select_self_or_admin" on public.users;
create policy "users_select_self_or_admin" on public.users for select
  using (auth.uid() = id or public.current_user_role() = 'admin');

drop policy if exists "users_update_self_safe_fields" on public.users;
create policy "users_update_self_safe_fields" on public.users for update
  using (auth.uid() = id or public.current_user_role() = 'admin')
  with check (
    public.current_user_role() = 'admin'
    or (auth.uid() = id and role = (select role from public.users where id = auth.uid()))
  );

-- Store settings
drop policy if exists "settings_select_auth" on public.store_settings;
create policy "settings_select_auth" on public.store_settings for select
  using (auth.uid() is not null);

drop policy if exists "settings_write_admin" on public.store_settings;
create policy "settings_write_admin" on public.store_settings for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Medicines
drop policy if exists "medicines_select_auth" on public.medicines;
create policy "medicines_select_auth" on public.medicines for select
  using (auth.uid() is not null);

drop policy if exists "medicines_insert_staff" on public.medicines;
create policy "medicines_insert_staff" on public.medicines for insert
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "medicines_update_staff" on public.medicines;
create policy "medicines_update_staff" on public.medicines for update
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'))
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "medicines_delete_admin" on public.medicines;
create policy "medicines_delete_admin" on public.medicines for delete
  using (public.current_user_role() = 'admin');

-- Inventory
drop policy if exists "inventory_select_staff" on public.inventory;
create policy "inventory_select_staff" on public.inventory for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff', 'inventory'));

drop policy if exists "inventory_write_staff" on public.inventory;
create policy "inventory_write_staff" on public.inventory for all
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'))
  with check (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

-- Sales & Sale Items (writes performed primarily through atomic RPC)
drop policy if exists "sales_select_staff" on public.sales;
create policy "sales_select_staff" on public.sales for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff'));

drop policy if exists "sales_insert_staff" on public.sales;
create policy "sales_insert_staff" on public.sales for insert
  with check (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff') and cashier_id = auth.uid());

drop policy if exists "sale_items_select_staff" on public.sale_items;
create policy "sale_items_select_staff" on public.sale_items for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff'));

-- Stock Movements (immutable audit ledger)
drop policy if exists "movements_select_staff" on public.stock_movements;
create policy "movements_select_staff" on public.stock_movements for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff', 'inventory'));

-- Suppliers & Purchases
drop policy if exists "suppliers_select_staff" on public.suppliers;
create policy "suppliers_select_staff" on public.suppliers for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'inventory'));

drop policy if exists "suppliers_write_inventory" on public.suppliers;
create policy "suppliers_write_inventory" on public.suppliers for all
  using (public.current_user_role() in ('admin', 'inventory'))
  with check (public.current_user_role() in ('admin', 'inventory'));

drop policy if exists "purchases_access_inventory" on public.purchases;
create policy "purchases_access_inventory" on public.purchases for all
  using (public.current_user_role() in ('admin', 'inventory'))
  with check (public.current_user_role() in ('admin', 'inventory'));

-- Prescriptions
drop policy if exists "rx_select_authorized" on public.prescriptions;
create policy "rx_select_authorized" on public.prescriptions for select
  using (public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff') or uploaded_by = auth.uid());

drop policy if exists "rx_insert_auth" on public.prescriptions;
create policy "rx_insert_auth" on public.prescriptions for insert
  with check (uploaded_by = auth.uid());

drop policy if exists "rx_update_pharmacist" on public.prescriptions;
create policy "rx_update_pharmacist" on public.prescriptions for update
  using (public.current_user_role() in ('admin', 'pharmacist'))
  with check (public.current_user_role() in ('admin', 'pharmacist'));

-- Delivery Orders
drop policy if exists "delivery_select_scoped" on public.delivery_orders;
create policy "delivery_select_scoped" on public.delivery_orders for select
  using (
    public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff')
    or assigned_staff_id = auth.uid()
    or created_by = auth.uid()
  );

drop policy if exists "delivery_insert_auth" on public.delivery_orders;
create policy "delivery_insert_auth" on public.delivery_orders for insert
  with check (created_by = auth.uid());

drop policy if exists "delivery_update_scoped" on public.delivery_orders;
create policy "delivery_update_scoped" on public.delivery_orders for update
  using (
    public.current_user_role() in ('admin', 'pharmacist', 'sales', 'staff')
    or assigned_staff_id = auth.uid()
  );

-- Audit Logs (read by admin/pharmacist only, immutable)
drop policy if exists "audit_select_admin" on public.audit_logs;
create policy "audit_select_admin" on public.audit_logs for select
  using (public.current_user_role() in ('admin', 'pharmacist'));

-- 7. REALTIME PUBLICATION
alter publication supabase_realtime add table public.medicines;
alter publication supabase_realtime add table public.inventory;
alter publication supabase_realtime add table public.sales;

-- 8. INITIAL STORE SETTINGS SEED
insert into public.store_settings (id, pharmacy_name, tagline, invoice_prefix, default_gst_percent, low_stock_threshold, expiry_alert_days, currency)
values ('store', 'Shiv Medical', 'Trusted Neighborhood Care & Prescription Fulfillment', 'SHIV', 12, 20, 60, '₹')
on conflict (id) do nothing;

-- Promote your first owner account to admin AFTER registering via Auth UI:
-- update public.users set role = 'admin' where email = '[REDACTED]';
```

---

# Verification & Exclusion Report

- **Included source/config/database files:** 37
- **Unreadable / failed files:** 0

## Excluded Directories

| Directory | Reason |
| --- | --- |
| `node_modules/` | Third-party installed npm dependencies (reproducible from `package.json`). |
| `dist/` | Generated production build output produced by `vite build`. |
| `.git/` | Git version control metadata directory (if present). |
| `.aistudio/` | Platform-internal workspace metadata and artifacts directory. |

## Excluded / Non-Included Repository Files

| File | Reason |
| --- | --- |
| `bun.lock` | Generated dependency lockfile (machine-generated package resolution graph, ~128 KB). |
| `public/assets/aistudio/Shiv_Pharmacy_Project_Roadmap_fecc7433.pdf` | Binary PDF documentation asset; cannot be embedded faithfully as plain-text source code. |

## Included File Checksum & Line Count Verification

| File Path | Lines | Size (bytes) | Redacted |
| --- | ---: | ---: | --- |
| `.env.example` | 15 | 686 | No |
| `.gitignore` | 9 | 73 | No |
| `metadata.json` | 7 | 350 | No |
| `package.json` | 41 | 1000 | No |
| `tsconfig.json` | 29 | 561 | No |
| `vite.config.ts` | 51 | 1776 | No |
| `server.ts` | 403 | 19247 | No |
| `index.html` | 22 | 1372 | No |
| `src/index.css` | 136 | 3140 | No |
| `src/main.tsx` | 6 | 159 | No |
| `src/App.tsx` | 381 | 12320 | No |
| `src/types.ts` | 387 | 8065 | No |
| `src/context/AuthContext.tsx` | 146 | 3974 | No |
| `src/lib/firebase.ts` | 156 | 5063 | Yes |
| `src/lib/pharmacyDb.ts` | 1520 | 49660 | No |
| `src/lib/supabase.ts` | 36 | 1109 | No |
| `src/lib/supabaseDb.ts` | 398 | 13396 | No |
| `src/components/AlertsView.tsx` | 274 | 12387 | No |
| `src/components/AppShell.tsx` | 258 | 9735 | No |
| `src/components/AssistantView.tsx` | 439 | 17455 | No |
| `src/components/CustomersView.tsx` | 427 | 16336 | No |
| `src/components/DashboardView.tsx` | 463 | 20263 | No |
| `src/components/DeliveryView.tsx` | 530 | 19208 | No |
| `src/components/ErrorBoundary.tsx` | 60 | 2068 | No |
| `src/components/InventoryView.tsx` | 1030 | 42168 | No |
| `src/components/InvoiceModal.tsx` | 168 | 7510 | No |
| `src/components/LoginView.tsx` | 139 | 6289 | No |
| `src/components/PosView.tsx` | 585 | 24163 | No |
| `src/components/PrescriptionsView.tsx` | 336 | 12881 | No |
| `src/components/PurchasesView.tsx` | 681 | 26845 | No |
| `src/components/ReportsView.tsx` | 301 | 11919 | No |
| `src/components/SettingsView.tsx` | 343 | 13104 | No |
| `src/components/ui.tsx` | 173 | 6207 | No |
| `firebase-applet-config.json` | 13 | 436 | Yes |
| `firebase-blueprint.json` | 374 | 19136 | No |
| `firestore.rules` | 533 | 30448 | Yes |
| `supabase/schema.sql` | 619 | 26276 | Yes |
