# My Portfolio + Telegram/Email Bot

The portfolio is a static Vite site published on GitHub Pages. The contact form API is a separate Node.js service so Telegram and Gmail credentials stay server-side.

## Local development

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and fill in the Telegram and Gmail values.
3. Run `npm run dev`. The site runs at `http://localhost:5173` and Vite proxies `/api` to the local bot server on port 3001.

## Deploy the bot API

1. In Render, create a new Blueprint from this repository and use `render.yaml`.
2. Set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `GMAIL_USER`, and `GMAIL_APP_PASSWORD` in the Render service environment. Use newly generated credentials; never commit them.
3. Deploy the service and copy its `https://...onrender.com` URL.

The service exposes `GET /health` for host health checks and permits browser requests only from the configured `FRONTEND_ORIGIN`.

## Deploy the website

GitHub Actions builds and publishes the frontend to GitHub Pages when changes are pushed to `main`. In the repository's **Settings → Secrets and variables → Actions → Variables**, add `VITE_API_BASE_URL` with the Render service's origin, for example `https://my-portfolio-bot.onrender.com` (no trailing slash). Rerun the Pages workflow after setting or changing this variable.

If `VITE_API_BASE_URL` is unset, the published form reports that the contact service is not configured instead of making a broken same-origin request.
