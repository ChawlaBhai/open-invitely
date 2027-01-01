# How guests' data is kept

A guest list is a list of names, family ties, addresses and phone numbers. The safest way to keep most of that is to not have it. These are the choices in the code and what each one costs.

## Phone numbers stay in the host's browser

The host needs a number for one thing: to open the right WhatsApp chat. That happens on the host's device, so the number has no reason to travel.

1. `AddFams` in `web/src/app/Room.tsx` sends name, seats, functions and language to the server. The server answers with an id for each family.
2. The browser stores `id → number` in `localStorage` (`phones` in `web/src/app/store.ts`).
3. The **Send** button is a plain link to `wa.me`, built in the browser from that number and the family's link (`wa` and `message` in `web/src/app/messages.ts`).

Behind it, the server makes sure:

- `cleanFamily` in `web/src/shared/fields.mjs` rewrites every family field by field. A field it does not know, such as `phone`, is dropped.
- `noPhone` takes numbers out of the names of families and helpers and out of replies, in Latin and Devanagari digits. What the host writes for guests to read, such as an address or a note, stays as it is.
- `server/schema.sql` has no column for a number, and a test fails if one appears.

**What it costs.** A second device shows the list without the numbers. The host can save a file (`fileOf` in `messages.ts`) with the key and the numbers, and open it there. If the browser is cleared and no file was saved, the numbers are gone. The app says so next to the list until the file is saved. A helper's numbers stay on the helper's device in the same way.

## Nobody has an account

A new invitation starts with 32 random bytes made in the browser. That key goes along with each request of the host, and the server stores only its SHA-256. The **key link** has the key after a `#`, which browsers do not send to a server.

**What it costs.** There is no way to recover a lost key. That is why the app asks the host to send the key link to themselves.

## The database alone opens no link

The random part of a family's link is an HMAC of the family's id and a secret that is not in the database (`tokenOf` in `server/app.mjs`). The table holds only a hash of it. Somebody with a copy of the database can read names and replies. They cannot open, answer or change anything. Keep the `secret` file and the database copies in different places if you can.

## One door to the guest

`forFamily` in `web/src/shared/fields.mjs` makes the object a guest's page is filled with. It copies the allowed fields one by one and holds only the functions of that family. Other functions are not in the page source, the calendar file or the picture for the chat app.

Unknown, stopped, deleted and mistyped links all give the same answer, so nobody can find out which links exist by trying.

## Photos

The browser draws each photo again at a smaller size, which drops the place and time stored inside. `server/jpeg.mjs` removes such data once more, for clients that did not.

## Things leave by themselves

Everything of an event is deleted 90 days after its last function (`KEEP_DAYS` in `web/src/shared/config.mjs`). The clean-up runs at every start and once a day.

To limit misuse, the server counts requests for each address in memory for one minute, and new events and photos for each day in the database. The daily count is stored under a keyed hash that changes every day.

## What this does not protect

- Whoever runs the server can read names, functions, notes and replies.
- A link works for whoever has it. If a family forwards theirs, the next person sees the same page.
- Numbers in `localStorage` can be read by anybody who can use the host's browser.
