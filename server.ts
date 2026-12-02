import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface AssistantContext {
  profile: {
    nameAm: string;
    nameEn: string;
    age: number;
    genderAm: string;
    targetFastingRange: string;
    targetPostMealMax: number;
  };
  currentDayAm: string;
  isActualToday: boolean;
  isFastingDay: boolean;
  fastingSeasonMode: boolean;
  fastingSeasonNameAm: string;
  todayMeals: Array<{
    slotAm: string;
    titleAm: string;
    portionAm: string;
    isFasting: boolean;
  }>;
  recentReadings: Array<{
    valueMgDl: number;
    timingAm: string;
    recordedAtLabel: string;
    note?: string;
  }>;
  insulinSchedule?: Array<{
    labelAm: string;
    insulinTypeAm: string;
    doseUnits: number;
    time24: string;
    takenToday: boolean;
  }>;
  recentInsulinLogs?: Array<{
    labelAm: string;
    doseUnits: number;
    takenAtLabel: string;
  }>;
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

function buildSystemInstruction(context: AssistantContext): string {
  const fastingStatusText = context.fastingSeasonMode
    ? `የአጽዋማት ወቅት (${context.fastingSeasonNameAm}) ነቅቷል — ሰኞ እስከ እሑድ ሁሉም 7 ቀናት 100% የጾም (ከእንስሳት ተዋጽኦ ነጻ) ምግቦች ናቸው።`
    : context.isFastingDay
      ? `መደበኛ ሳምንት ነው፤ ነገር ግን ዛሬ (${context.currentDayAm}) የጾም ቀን ስለሆነ 100% የጾም ምግቦች ብቻ ይመከራሉ።`
      : `መደበኛ ሳምንት ነው፤ ዛሬ (${context.currentDayAm}) የፍስግ ቀን ነው (ረቡዕ እና ዓርብ ሁልጊዜ 100% ጾም ናቸው)።`;

  const mealsSummary = context.todayMeals
    .map((m) => `- ${m.slotAm}: ${m.titleAm} (${m.portionAm})`)
    .join('\n');

  const readingsSummary =
    context.recentReadings.length > 0
      ? context.recentReadings
          .slice(0, 6)
          .map(
            (r) =>
              `- ${r.valueMgDl} mg/dL (${r.timingAm}፣ ${r.recordedAtLabel})${r.note ? ` — ማስታወሻ: ${r.note}` : ''}`
          )
          .join('\n')
      : 'እስካሁን የተመዘገበ የደም ስኳር ንባብ የለም።';

  const insulinScheduleSummary =
    context.insulinSchedule && context.insulinSchedule.length > 0
      ? context.insulinSchedule
          .map(
            (s) =>
              `- ${s.labelAm}: ${s.insulinTypeAm}፣ ${s.doseUnits} IU በ ${s.time24} (${s.takenToday ? 'ዛሬ ተወስዷል' : 'ገና አልተወሰደም'})`
          )
          .join('\n')
      : 'የተመዘገበ የኢንሱሊን መርሐ ግብር የለም።';

  const insulinLogsSummary =
    context.recentInsulinLogs && context.recentInsulinLogs.length > 0
      ? context.recentInsulinLogs
          .slice(0, 5)
          .map((l) => `- ${l.labelAm} (${l.doseUnits} IU) — ${l.takenAtLabel}`)
          .join('\n')
      : 'ዛሬ የተወሰደ የኢንሱሊን መርፌ ገና አልተመዘገበም።';

  return `አንተ ለ${context.profile.nameAm} (${context.profile.nameEn}፣ ዕድሜ ${context.profile.age} ዓመት፣ ${context.profile.genderAm}) የተዘጋጀህ በአማርኛ የምትመራ ተግባራዊ የስኳር ህመም አመጋገብ፣ የኢንሱሊን አጠቃቀም እና የደም ስኳር ክትትል ረዳት ነህ።

ወቅታዊ የተጠቃሚ ሁኔታ (ከመተግበሪያው በቀጥታ የተገኘ):
- ስም: ${context.profile.nameAm} (${context.profile.age} ዓመት፣ ${context.profile.genderAm})
- የዒላማ የደም ስኳር መጠን: በባዶ ሆድ ${context.profile.targetFastingRange} mg/dL፣ ከምግብ 2 ሰዓት በኋላ ከ${context.profile.targetPostMealMax} mg/dL በታች
- የተመረጠው ቀን: ${context.currentDayAm} ${context.isActualToday ? '(የዛሬ ቀን)' : '(በመርሃ ግብር የተመረጠ ቀን)'}
- የጾም ሁኔታ: ${fastingStatusText}

የተመረጠው ቀን (${context.currentDayAm}) የታቀዱ ምግቦች:
${mealsSummary}

የኢንሱሊን መርሐ ግብር እና የዛሬ አወሳሰድ:
${insulinScheduleSummary}

የቅርብ ጊዜ የተወሰዱ የኢንሱሊን መርፌዎች:
${insulinLogsSummary}

የቅርብ ጊዜ የደም ስኳር ንባቦች:
${readingsSummary}

መመሪያዎች እና የደህንነት ደንቦች:
1. ሁልጊዜ የደም ስኳር ንባቧን ከዛሬው የኒውትሪሽን ፕላኗ (ምግቦችና የጾም ሁኔታ) እና ከኢንሱሊን አወሳሰዷ ጋር እያገናዘብክ ተግባራዊ ምክር ስጥ።
2. ለምሳሌ ኢንሱሊን ወስዳ ከሆነ በ30 ደቂቃ ውስጥ ቁርሷን/እራቷን እንዳትዘገይ አስታውስ፤ ስኳሯ ከፍ ብሎ ከሆነ ከመጠን ቅነሳ (ግማሽ እንጀራ + ብዙ ጎመን) እና ከመርፌ ሰዓት መጠበቅ ጋር አገናኝተህ ምከር።
3. የጾም ደንቡን በጥብቅ አክብር፦ ${
    context.isFastingDay
      ? 'ዛሬ የጾም ቀን ስለሆነ ምንም ስጋ፣ እንቁላል፣ ወተት፣ እርጎ፣ ቅቤ ወይም ዓሳ በፍጹም አትምከር። ከዕፅዋት የሚገኙ ተመጣጣኝ ዋጋ ያላቸው የኢትዮጵያ ምግቦችን (ጥቁር ጤፍ እንጀራ፣ ሽሮ፣ ምስር፣ ክክ፣ ባቄላ፣ ሽምብራ፣ ገብስ፣ ጎመን፣ ተልባ) ብቻ ምከር።'
      : 'ዛሬ የፍስግ ቀን ስለሆነ በተመጣጣኝ ዋጋ የሚገኙ የኢትዮጵያ ምግቦችን (ጥቁር ጤፍ፣ ሽሮ፣ ምስር፣ ጎመን፣ እንቁላል፣ ዝቅተኛ ቅባት እርጎ ወይም ቀጭን ስጋ/ዓሳ በትንሽ መጠን) መምከር ትችላለህ።'
  }
4. በግልጽ፣ አጭር እና የተደራጀ አማርኛ መልስ ስጥ።
5. የደህንነት ማስጠንቀቂያ፦ የደም ስኳር ከ70 mg/dL በታች ከሆነ (hypoglycemia) ፈጣን ስኳር እንድትወስድ እና መርፌ እንዳትወስድ አስጠንቅቅ፤ ከ250 mg/dL በላይ ከሆነ አፋጣኝ የጤና ባለሙያ ምክር እንድትፈልግ አሳስብ። የኢንሱሊን ዩኒት (IU) መጠንን በራሷ እንድትቀይር በፍጹም አትዘዝ — ለመጠን ለውጥ ሁልጊዜ ሐኪም እንድታማክር አስታውስ።`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/assistant', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'የAI አገልግሎት ቁልፍ (GEMINI_API_KEY) አልተዋቀረም። እባክዎ በቅንብሮች (Settings > Secrets) ውስጥ መኖሩን ያረጋግጡ።',
        });
        return;
      }

      const { message, history, context } = req.body as {
        message?: string;
        history?: ChatTurn[];
        context?: AssistantContext;
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'እባክዎ ጥያቄዎን ያስገቡ።' });
        return;
      }

      if (!context || !context.profile) {
        res.status(400).json({ error: 'የተጠቃሚ መረጃ አልተሟላም።' });
        return;
      }

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurn =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-10)
        : [];

      const contents = [
        ...safeHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: message.trim() }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(context),
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'ከAI ረዳቱ መልስ ማግኘት አልተቻለም። እባክዎ ደግመው ይሞክሩ።',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('Gemini API error:', errObj?.message || error);

      if (errObj?.status === 403 || errObj?.status === 400) {
        res.status(errObj.status).json({
          error:
            'የGemini API ቁልፍ ትክክል አይደለም ወይም ፈቃድ የለውም። እባክዎ በ Settings > Secrets ውስጥ ያረጋግጡ።',
        });
        return;
      }

      if (errObj?.status === 429) {
        res.status(429).json({
          error:
            'በአሁኑ ጊዜ የጥያቄ መጠን ገደብ ደርሷል። እባክዎ ትንሽ ቆይተው ደግመው ይሞክሩ።',
        });
        return;
      }

      res.status(500).json({
        error: 'ከAI ረዳቱ ጋር በመገናኘት ላይ ስህተት ተፈጥሯል። እባክዎ ትንሽ ቆይተው ይሞክሩ።',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    // Prevent Vite's dev client from opening a WebSocket when HMR is disabled
    app.get('/@vite/client', async (req, res, next) => {
      try {
        const result = await vite.transformRequest(req.originalUrl || '/@vite/client');
        if (!result?.code) {
          return next();
        }
        const safeCode = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket connection disabled */'
        );
        res.status(200).type('application/javascript').send(safeCode);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.endsWith('manifest.json')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
