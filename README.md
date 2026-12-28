# JogaJog (যোগাযোগ)

A real-time messaging web app. The name is Bangla for "communication".

Live app: https://joga-jog.vercel.app

## Features

- Sign up with an email code, then log in with a password
- Search for people, and send, cancel, accept or decline friend requests
- Chat in real time, with online status and unread message counts
- Edit your profile and picture
- Change your email or password, confirmed by a code sent by email
- Delete your account

## Built with

Next.js, React, TypeScript, Tailwind CSS, Supabase (database, sign-in, storage and real-time updates)

## Run it

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service role key is used on the server to delete accounts. It has full database access, so never share it or give it a `NEXT_PUBLIC_` name.

```
npm install
npm run dev
```

Then open http://localhost:3000.

The database setup is not in this repo. The app expects `profiles`, `friends` and `messages` tables and an `avatars` storage bucket.
