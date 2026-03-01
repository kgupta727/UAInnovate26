# The Butterfly Effect

An AI-powered procurement simulation platform built for Coca-Cola's sustainability decision-making. Models how small ingredient sourcing changes cascade into global environmental and financial outcomes.

Built for **UAInnovate 2026**.

---

## Features

- **Procurement Simulator** — configure ingredient substitutions, reductions, and buffer strategies
- **Butterfly Effect Cascade** — scroll-animated 4-phase impact timeline (Micro Shift → System Ripple → Secondary Waves → Global Transformation)
- **AI Insight Reports** — GPT-4o generated executive recommendations with tradeoff analysis
- **Compare Mode** — run two scenarios side-by-side
- **Crisis Mode** — respond to live geopolitical/climate supply signals
- **AI Chat Assistant** — natural language interface to configure and analyze simulations
- **Commitment Tracker** — real-time progress against Coca-Cola's 2030 sustainability targets

---

## Tech Stack

- **Next.js 16** (App Router)
- **React 19** + **TypeScript**
- **Framer Motion** — animations
- **Lenis** — smooth scroll
- **Zustand** — state management
- **Recharts** — data visualization
- **OpenAI GPT-4o** — AI analysis & chat

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/TheButterflyEffect.git
cd TheButterflyEffect
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-key-here
```

> The app runs in **demo mode** (with pre-generated fallback responses) if no API key is provided.

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/        # AI chat endpoint (GPT-4o agentic loop)
│   │   └── insight/     # AI insight report generation
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Chat/            # AI assistant panel
│   ├── Simulator/       # Core simulation UI
│   │   ├── CascadeTimeline.tsx
│   │   ├── ConfigPanel.tsx
│   │   ├── DependencyChart.tsx
│   │   ├── IngredientCards.tsx
│   │   ├── Simulator.tsx
│   │   └── SupplierMap.tsx
│   ├── ui/
│   │   └── ScrollStack.tsx
│   ├── Header.tsx
│   ├── InsightReport.tsx
│   └── LeftPanel.tsx
├── lib/
│   ├── constants.ts     # Ingredients, commitments, feed items
│   ├── openai.ts        # System prompt & function definitions
│   ├── simulation.ts    # Deterministic impact calculation engine
│   └── store.ts         # Zustand global state
└── types/
    └── index.ts
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | No | OpenAI API key for GPT-4o. App works in demo mode without it. |
