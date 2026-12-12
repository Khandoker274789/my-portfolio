// ============================================================
//  BOT SERVER
//  1. Receives the contact form from the website
//  2. Sends you a Telegram message
//  3. Sends the visitor an automatic "thanks" email
//  4. When YOU reply to that Telegram message, the bot emails
//     your reply to the visitor
// ============================================================
import "dotenv/config";
import cors from "cors";
import express from "express";
import nodemailer from "nodemailer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const {
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID,
  GMAIL_USER,
  GMAIL_APP_PASSWORD,
  OWNER_NAME = "Tahmid",
  FRONTEND_ORIGIN = "http://localhost:5173",
  PORT = 3001,
} = process.env;

// Stop early with a clear message if something is missing
const missing = [
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "GMAIL_USER",
  "GMAIL_APP_PASSWORD",
].filter((key) => !process.env[key]);
if (missing.length) {
  console.error("\n❌ Missing in your .env file: " + missing.join(", "));
  console.error("   Open .env.example for help, then restart.\n");
  process.exit(1);
}

/* ---------------- Helpers ---------------- */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

// Telegram messages use HTML, so special characters must be escaped
const escapeHTML = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Call any Telegram Bot API method
async function telegram(method, body = {}) {
  const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!data.ok) throw new Error("Telegram error: " + data.description);
  return data;
}

const sendTelegram = (chatId, text) =>
  telegram("sendMessage", { chat_id: chatId, text, parse_mode: "HTML" });

// Gmail sender
const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
});

const sendEmail = (to, subject, text) =>
  mailer.sendMail({ from: `"${OWNER_NAME}" <${GMAIL_USER}>`, to, subject, text });

/* ---------------- Web server ---------------- */

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json({ limit: "20kb" }));
app.get("/health", (_req, res) => res.json({ ok: true }));

// Very simple spam protection: max 5 messages per hour per visitor
const hits = new Map();
function tooManyRequests(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

app.post("/api/contact", async (req, res) => {
  const { name, email, message, website } = req.body || {};

  // "website" is a hidden field. Real people never fill it. Bots do.
  if (website) return res.json({ ok: true });

  if (tooManyRequests(req.ip)) {
    return res.status(429).json({ ok: false, error: "Too many messages. Please try later." });
  }

  const cleanName = String(name || "").trim().slice(0, 80);
  const cleanEmail = String(email || "").trim().slice(0, 120);
  const cleanMessage = String(message || "").trim().slice(0, 2000);

  if (!cleanName || !cleanMessage || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ ok: false, error: "Please fill in all fields correctly." });
  }

  try {
    // 1) Notify me on Telegram. The email line must stay first -
    //    the bot reads it later when I reply.
    await sendTelegram(
      TELEGRAM_CHAT_ID,
      `📩 <b>New website message</b>\n\n` +
        `📧 Email: ${escapeHTML(cleanEmail)}\n` +
        `👤 Name: ${escapeHTML(cleanName)}\n\n` +
        `${escapeHTML(cleanMessage)}\n\n` +
        `<i>Reply to this message to answer by email.</i>`
    );

    // 2) Automatic thank-you email to the visitor
    try {
      await sendEmail(
        cleanEmail,
        "Thanks for your message!",
        `Hi ${cleanName},\n\n` +
          `Thanks for the mail! I received your message and I will reply as soon as I can.\n\n` +
          `Best regards,\n${OWNER_NAME}`
      );
    } catch (mailError) {
      // The Telegram message already worked, so we only log this
      console.error("Auto-reply email failed:", mailError.message);
    }

    res.json({ ok: true });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ ok: false, error: "Could not send. Please try again." });
  }
});

// In production, also serve the built website (the "dist" folder)
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist");
if (fs.existsSync(dist)) app.use(express.static(dist));

app.listen(PORT, "0.0.0.0", () => console.log(`✅ Bot server running on port ${PORT}`));

/* ---------------- Telegram listener ----------------
   The bot asks Telegram "any new messages?" again and again.
   (This is called long polling. It needs no public URL.) */

async function handleUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.text) return;
  const chatId = String(msg.chat.id);

  // Someone who is not you wrote to the bot.
  // This also tells YOU your chat ID during setup.
  if (chatId !== String(TELEGRAM_CHAT_ID)) {
    await sendTelegram(
      chatId,
      `Your chat ID is <code>${chatId}</code>\n` +
        `Put it in the .env file as TELEGRAM_CHAT_ID, then restart the server.`
    );
    return;
  }

  // You replied to a website message -> send your answer by email
  if (msg.reply_to_message?.text) {
    const visitorEmail = msg.reply_to_message.text.match(EMAIL_REGEX)?.[0];
    if (!visitorEmail) {
      return sendTelegram(chatId, "⚠️ I could not find an email in that message.");
    }
    try {
      await sendEmail(visitorEmail, "Re: Your message", `${msg.text}\n\n— ${OWNER_NAME}`);
      await sendTelegram(chatId, `✅ Email sent to ${escapeHTML(visitorEmail)}`);
    } catch (error) {
      await sendTelegram(chatId, `❌ Email failed: ${escapeHTML(error.message)}`);
    }
    return;
  }

  await sendTelegram(chatId, "👋 To answer a visitor, swipe-reply to one of their messages.");
}

async function pollTelegram() {
  let offset = 0;
  while (true) {
    try {
      const data = await telegram("getUpdates", { offset, timeout: 30 });
      for (const update of data.result) {
        offset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error("Telegram polling problem:", error.message);
      await sleep(5000); // wait a little, then try again
    }
  }
}
pollTelegram();
