# Event Check In App Starter

This is a working starter for a multi device, offline capable event check in app.

## What is included

- Next.js app router project
- Tailwind responsive UI
- Supabase database schema
- CSV and Excel attendee import
- Door check in screen
- Admin attendee table
- Export CSV
- IndexedDB local attendee cache
- Offline check in queue
- Sync button and online reconnection sync
- Duplicate check in protection through a Supabase stored procedure

## What still needs completing before live use

- Production authentication and role based access
- Event selector instead of the default demo event ID
- Proper row level security policies
- Google Sheet import
- Ticketing API import
- QR code scanning
- POS module
- Service worker with full asset caching

## Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Paste and run `supabase/schema.sql`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase URL and anon key.
6. Install dependencies:

```bash
npm install
```

7. Start the app:

```bash
npm run dev
```

8. Open:

```text
http://localhost:3000
```

## Import file format

CSV or Excel with any of these column names:

```text
first_name,last_name,full_name,email,ticket_type,booking_reference,notes
```

The importer also recognises common alternatives like `name`, `reference`, `order_id`, and `email_address`.

## Offline logic

Before the event starts, each device should load the check in page while online. This caches the attendee list locally.

When offline:

- Staff can still search cached attendees.
- Staff can check people in.
- Check ins are stored in the local queue.
- When connection returns, queued check ins sync to Supabase.

Conflict rule:

- First check in wins.
- Later duplicate attempts are logged in `check_in_logs` with `duplicate_attempt = true`.

## Development warning

The SQL file includes permissive development policies to make testing simple. Do not use those policies for a live event. Replace them with authenticated, role based policies before deployment.
