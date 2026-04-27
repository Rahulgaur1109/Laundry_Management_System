# LaundryOS

AI-powered Laundry POS dashboard built with React + Vite + Tailwind.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment key:

```bash
cp .env.example .env
```

Then edit `.env` and set:

```env
VITE_ANTHROPIC_API_KEY=your_real_anthropic_key
```

3. Run the app:

```bash
npm run dev
```

## API Key Mode

LaundryOS uses env-only API key resolution:

1. `VITE_ANTHROPIC_API_KEY` from `.env`

If missing, AI features fall back to built-in mock responses.

## Security Note

Vite exposes `VITE_` variables to the browser bundle. For strict production security, use a backend proxy/server endpoint and keep the key server-side only.
