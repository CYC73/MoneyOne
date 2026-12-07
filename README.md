# MoneyOne 💰

**Your Money, All in One Place.**

**From Scattered Financial Records to Financial Clarity.**

MoneyOne is an AI-powered personal finance platform that brings scattered financial records together, organises different types of transactions, and helps users understand their spending patterns.

Instead of relying on manual entry alone, users can capture transaction records from multiple sources and turn them into organised financial data.

## The Problem

Paying in Malaysia takes seconds — through cash, QR payments, e-wallets and online banking. But the records behind these payments are scattered across different platforms, screenshots, PDFs and physical receipts.

Bank and e-wallet apps only show transactions within their own ecosystems, while many expense trackers still rely heavily on manual entry.

As a result, having transaction records does not necessarily mean having a clear picture of personal finances.

**Where does my money actually go?**

## Key Features

### 1. Smart Capture — Bring Different Records Together

MoneyOne offers four ways to record transactions:

- **Manual Entry** — Add transactions directly.
- **Voice Input** — Enter transactions using voice.
- **Image & PDF Upload** — Import transaction screenshots and TNG statement PDFs.
- **Receipt Scanning** — Capture physical receipts.

**AI-Powered Transaction Extraction**

AI extracts key details such as merchant, amount, date and category from supported transaction images, receipts and TNG statement PDFs. Users can review and confirm the extracted information before saving.

Additional capabilities:

- **Bulk Upload** — Upload multiple files at once.
- **Duplicate Detection** — Identify potential duplicate records and help reduce double-counting.

### 2. Wallet & Transactions — Understand Your Money Flow

Manage different types of financial transactions in one place.

- **Income & Expenses** — Track money coming in and going out.
- **Net Cash Flow** — View the difference between income and expenses.
- **Internal Transfer Handling** — Recognise transfers between a user's own accounts, such as moving money from a bank account to TNG, so they are not mistakenly counted as spending.
- **Refund Handling** — Record refunds as part of transaction history.
- **Transaction Management** — Search, filter, sort, edit and delete transaction records.

### 3. Spending Insights — Discover Where Your Money Goes

Turn organised transaction records into insights that help users recognise spending habits.

- **Category Breakdown** — See which categories account for the largest share of expenses.
- **Spending Calendar** — Explore daily spending activity and identify days with frequent or heavier spending.
- **Money Leaks** — Discover overlooked spending patterns:
  - **Repeated Small Purchases** — Identify recurring low-value spending.
  - **Frequently Visited Merchants** — See which merchants appear repeatedly.
  - **Daily Spending Spikes** — Spot unusually high daily spending.

## What Makes MoneyOne Different?

Unlike basic expense trackers that mainly focus on recording expenses, MoneyOne combines multi-source transaction capture, AI-powered extraction, transfer-aware transaction handling and spending pattern discovery.

It helps users move beyond simply recording transactions to gaining a clearer understanding of where their money goes.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend & Database | Supabase |
| AI Integration | ILMU AI models, with Groq API as an automatic fallback |

## How to Try MoneyOne

MoneyOne works on both desktop and mobile browsers, with no installation required.

**Recommended:** Try MoneyOne on a mobile phone for the best experience with Smart Capture features such as Voice Input and Receipt Scanning.

1. Open the live application: **[moneyone.vercel.app](https://moneyone.vercel.app)**
2. Sign up with an email address.
3. Verify your account through the confirmation email.
4. Log in and explore Smart Capture, Wallet, Transactions and Insights.

MoneyOne can also be installed as a Progressive Web App (PWA) on supported devices.

- **iPhone**: Open the link in Safari → Share → Add to Home Screen.
- **Android**: Open the link in Chrome → Three-dot menu → Install app / Add to Home screen.
