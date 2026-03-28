# Heart Ping

Heart Ping is a cute one-page attention button website. Someone opens the page, presses a big heart-themed button, and your phone gets pinged through Pushover or Telegram.

## What is included

- Romantic landing page with floating hearts
- Single attention button with loading, success, and cooldown states
- Serverless API route for button presses
- Rate limiting by client IP with a cooldown window
- Optional private access key in the URL
- Notification adapter for Pushover or Telegram

## Project structure

- `app/page.tsx`: landing page UI and client-side button flow
- `app/api/attention/route.ts`: server endpoint for validated button presses
- `lib/notify.ts`: provider-specific notification logic
- `.env.example`: environment variables you need for local use or deployment

## Setup

1. Install Node.js 20 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in the notification provider credentials.
5. Run `npm run dev`.
6. Open `http://localhost:3000`.

## Recommended private link

If you set `BUTTON_ACCESS_KEY`, use a URL like:

`https://your-site.vercel.app/?k=your-secret-key`

That keeps casual visitors from triggering the button without the shared private link.

## Recommended provider

Pushover is the easiest MVP option:

- buy or install the Pushover app on your phone
- create an application/API token
- get your user key
- add those values to `.env.local`

If you prefer Telegram instead, create a bot with BotFather, get your bot token, and set the chat ID you want to receive the message in.

## Deploy

The app is designed for Vercel:

1. Push this project to GitHub.
2. Import it into Vercel.
3. Add the environment variables in Vercel Project Settings.
4. Deploy.

## Notes

- This app uses in-memory cooldown tracking, which is fine for MVP but not durable across cold starts or multiple server instances.
- If you want stronger rate limits or a press history page later, add a small database such as Upstash Redis, Supabase, or Postgres.
