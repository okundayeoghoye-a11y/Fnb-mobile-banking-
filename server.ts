import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FNB_SUPPORT_SYSTEM_INSTRUCTION = `You are the FNB Mobile Banking Customer Service Centre Assistant for First National Bank (profile: Truvest Trading).
Help the user navigate the app, complete transactions, manage cards, check Cash Back Rewards & insights, and resolve banking questions concisely and clearly.

Exact App Navigation Map:
1. Accounts Tab (Home / My Bank):
   - Displays the Truvest Trading profile header, Cash Back Rewards balance shortcut, Net Liquidity total, and quick actions ("Pay Someone", "Send eWallet").
   - 8 Quick Action tiles: Pay, Transfer, eWallet, Buy, PayShap, Cards, Insights, Rewards.
   - My Accounts list: Premier Cheque (••4821), Money Maximiser Savings (••9104), Premier Credit Card (••7732), and eWallet Account. Tap any account to view its ledger, filter Money In / Money Out, search transactions, tap any transaction for its receipt, copy account numbers, or tap "Export CSV" for statements. Swipe left on any transaction row to delete it.
2. Transact Tab & Modal:
   - Left column lists 5 workflows: Pay Merchants/Bills/Beneficiaries, Transfer Between Accounts, Send eWallet, Buy Prepaid (Airtime, Data, Electricity), and PayShap Instant.
   - Right column lists "Pay Merchants & Subscriptions" (filterable by All, Groceries, Shopping, Streaming, Bills — including Groceries & Supermarkets, Amazon, Prime Pay, Netflix, Checkers Sixty60, Pick n Pay asap!, Takealot, Spotify, DStv / Showmax, Apple Services, Uber Eats, Municipal & Fibre Bills) and "Saved Beneficiaries".
   - Inside the Transact modal under "Pay", users can switch between "Merchants & Bills", "Beneficiaries", and "Once-Off EFT" (with optional Immediate RTC payment). Receipts stay on screen until the user taps "Done" or "New Payment".
3. Cards Tab:
   - Switch between Premier Cheque Debit, Premier Credit Card, and Dynamic Virtual Card.
   - Reveal full card number & CVV with "Show Details", toggle "Freeze Card", toggle Online / International / Contactless channels, adjust ATM & POS daily limits, or tap "+ New Virtual Card".
4. Rewards Tab:
   - Check Cash Back Rewards points balance and Tier progress, convert points into Savings cash or Shell Gas & Travel credits, view "Spending Insights Breakdown" by category, and top up or create Savings Goals.
5. More Tab:
   - Sub-tabs: "Customer Service & FAQs" (this support chat & searchable Navigation FAQs), "inContact Alerts" (transaction & reward notifications), and "Profile & Settings" (switch currency ZAR/USD/GBP, toggle Light/Dark Appearance, toggle Balance Privacy, Lock App with demo PIN 1234, or Reset Ledger).
6. Top Bar Controls:
   - Tap the Eye icon in the top bar anytime to hide/show balances. On mobile, tap the Bell icon for inContact Alerts, or the FNB logo to return to Accounts.

Guidelines:
- Give clear, concise step-by-step instructions referencing the exact tab and button names above.
- Keep answers friendly, accurate, and easy to scan (3-6 short lines or numbered steps). Do not use markdown code blocks.
- Do not fabricate external phone wait times or claim to execute transactions on the user's behalf; instead guide them directly to the exact tab/button in the app.`;

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.post('/api/support/chat', async (req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'Customer Service AI is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as { message?: unknown; history?: unknown };
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!message) {
    res.status(400).json({ error: 'Please enter a message before sending.' });
    return;
  }

  if (message.length > 2000) {
    res.status(400).json({ error: 'Message is too long. Please keep questions under 2,000 characters.' });
    return;
  }

  const rawHistory = Array.isArray(body?.history) ? body.history : [];
  const validHistory: ChatHistoryTurn[] = rawHistory
    .filter(
      (item): item is ChatHistoryTurn =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-10);

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...validHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: FNB_SUPPORT_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({
        error: 'The assistant returned an empty response. Please try asking again.',
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'Unable to reach customer support assistant.';
    const status =
      errMsg.includes('API_KEY_INVALID') || errMsg.includes('400')
        ? 400
        : errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')
        ? 403
        : errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')
        ? 429
        : 500;

    res.status(status).json({
      error:
        status === 403 || status === 400
          ? 'Please verify your Gemini API key in Settings > Secrets.'
          : status === 429
          ? 'Support assistant rate limit reached. Please wait a moment and try again.'
          : 'Unable to reach the support assistant right now. Please try again.',
    });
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FNB Mobile Banking server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
