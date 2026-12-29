# JogaJog (যোগাযোগ)

A real-time messaging web app. The name is Bangla for "communication", and the look comes from Bangladeshi rickshaw art.

Live app: https://joga-jog.vercel.app

## Try it without any keys

```
npm install
npm run demo
```

Open http://localhost:3000 and log in as `nadia@example.com` with the password `demo1234`. In a second browser, log in as `rafiq@example.com` to see messages arrive live. Any code the app asks for is `123456`. This uses sample data and a small stand-in for Supabase in `demo`. Nothing leaves your computer, and changes disappear when you stop it.

## Features

- **Chat:** messages arrive in real time, with online status, "typing" and read ticks. Older messages load on demand, unsent drafts are kept, and a failed message can be sent again.
- **Friends:** find people by name or exact email address. Send, cancel, accept or decline requests, or remove a friend.
- **Search** inside a conversation.
- **Account:** sign up with an emailed code, reset a forgotten password, change your email or password, set a picture, choose a light or dark theme, or delete the account.
- **Private details:** your phone number and birth date are never shown to other people.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Supabase (database, sign-in, storage and real-time updates)

## Run it with your own Supabase project

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service role key is used on the server to delete accounts. It has full database access, so never share it or give it a `NEXT_PUBLIC_` name.

For a new, empty Supabase project, run `supabase/schema.sql` in its SQL editor. In the email templates, include `{{ .Token }}` so people receive a code.

If your project already has JogaJog data, put this version online and then run `supabase/updates/20261229_hide_emails.sql`. It stops people from reading each other's email addresses.

Then:

```
npm run dev
```

## Tests

- `npm test` checks the message handling.
- `npm run test:e2e` builds the app and tests it on desktop and phone sizes, with two people chatting. It needs Google Chrome.
