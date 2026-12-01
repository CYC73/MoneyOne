# MoneyOne 💰

**Your Money, All in One Place.**

MoneyOne is a personal finance record consolidation tool. It helps you bring financial records scattered across bank screenshots, e-wallet receipts, paper receipts, voice notes, and memory into one organized, searchable transaction history — and turns it into trustworthy spending insights.

Built for a 7-day hackathon by a solo student developer.

## What it does

- **Money Island Dashboard** — a distinctive island-style home navigation with three clickable destinations (Wallet, Transactions, Insights) and a radial Smart Capture quick-action menu.
- **Smart Capture (4 input methods)**
  - 📤 **Upload** — drag & drop screenshots/images/PDFs; images are compressed in-browser, PDF pages are rendered via PDF.js, then sent to a vision AI.
  - 📷 **Scan Receipt** — live rear-camera capture with preview/retake, works on mobile over HTTPS.
  - 🎙 **Voice Entry** — browser speech-to-text, then AI extracts the transaction for confirmation.
  - ✍️ **Manual Entry** — a straightforward validated form.
- **AI extraction** — Groq vision/text models extract structured transactions (type, amount, merchant, category, date) from receipts and transcripts. Duplicate *images* are detected via SHA-256 hashes so the same screenshot is never processed twice.
- **Bulk Review** — extracted transactions are reviewed/edited by the user before being confirmed and saved. Extraction ≠ confirmation.
- **Transactions** — unified timeline with search, inline edit, and delete.
- **Wallet** — Total Income, Actual Expenses, and Net Cash Flow for the selected month, computed deterministically from confirmed records (internal transfers excluded).
- **Insights** — category breakdown, spending calendar, and spending universe visualizations for the selected month.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript + React
- [Supabase](https://supabase.com) — Postgres, auth (email + email confirmation), Row Level Security
- [Groq](https://groq.com) — vision & text LLM extraction (`groq-sdk`)
- [pdfjs-dist](https://github.com/mozilla/pdf.js) — client-side PDF page rendering
- Tailwind CSS + custom design tokens (`styles/tokens.css`)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` (see `.env.example` for the variable names):

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   GROQ_API_KEY=...
   ```

3. Set up the Supabase tables (`transactions`, `capture_uploads`) and enable Row Level Security.

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

Deploy test

