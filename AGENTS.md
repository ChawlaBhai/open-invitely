# Working on this repository

For coding agents, and for people in a hurry. [README.md](README.md) tells what the program does.

Open Invitely makes animated web invitations. Each family gets its own link, sees only the functions it is invited to, and replies there. One package: a React app (Vite, TypeScript), a small Node server without a framework, and SQLite. No account, no outside service, no keys to set up.

## Commands

Node 22.13 or newer. Chrome must be installed for the `world:` checks, `media`, and for story images and PDFs.

| Command                                   | What it does                                                 |
| ----------------------------------------- | ------------------------------------------------------------ |
| `npm ci`                                  | installs                                                     |
| `npm start`                               | builds, then serves on http://localhost:4321                 |
| `npm run dev`                             | the same address with live reload, and `/workbench.html`     |
| `npm run check`                           | types                                                        |
| `npm test`                                | server rules, about a second, no browser and no build needed |
| `npm run build`                           | writes `dist/`                                               |
| `npm run format`                          | Prettier                                                     |
| `npm run world:new -- my-world`           | copies the starter world                                     |
| `npm run world:check -- my-world wedding` | looks at one world in Chrome, pictures go to `work/check/`   |
| `npm run world:pictures -- my-world`      | the gallery pictures of a world (films need ffmpeg)          |
| `npm run media -- hero`                   | the pictures of the README (needs `img2webp` from libwebp)   |

Before you hand in a change: `npm run check`, `npm test`, `npm run build`, `npm run format`. For a world also `world:check`, and look at its pictures. To try things without touching `data/`: `DATA=work/try npm run dev`.

## Where things are

- `web/src/shared/fields.mjs`: every field, its limit, and `forFamily()`, which writes what a guest gets.
- `web/src/shared/config.mjs`: name, limits, how long things are kept.
- `server/app.mjs`: the API, one table of routes. `server/node.mjs`: SQLite, files, Chrome. `server/start.mjs`: the process.
- `server/schema.sql`: the tables.
- `web/src/app/`: the host's side. `Create.tsx` is the maker, `Room.tsx` the list, head count and sharing, `store.ts` what the browser keeps.
- `web/src/guest/`: what a guest opens. `Rsvp.tsx` is the reply form.
- `web/src/templates/<id>/`: one world. `kit.tsx`: what worlds are built from. Guide: [docs/WORLDS.md](docs/WORLDS.md).

## Rules that must hold

1. **No guest's phone number goes to the server.** No field, no column, no log line. Why and how: [docs/PRIVACY.md](docs/PRIVACY.md).
2. **A guest gets only what `forFamily()` writes.** Hiding a function with CSS or in a component is a leak.
3. **The database holds no key and no link that opens**, only hashes.
4. **A stopped, deleted or invented link gets the same answer.**
5. **Logs are fixed words.** No names, links or addresses.
6. **Visitors talk to this server only.** No outside fonts, scripts or statistics. `server/csp.mjs` enforces it.
7. **Every sentence exists in English and in Hindi**: `t('…', '…')` in the app, `words.ts` for guests.
8. **Worlds read the invitation through `read()`**, draw nothing for what is missing, and put one class in front of all their CSS.
9. **Only invented people** in samples, tests and pictures.

`server/test/stranger.test.mjs` guards 1 to 4. If a test there fails, the change is wrong, not the test.

## Leave alone

- `data/`: real guest lists may be in it. Never commit, print or delete it.
- `web/public/fonts` and `web/src/fonts`: written by `npm run font`.
- `web/public/previews` and `docs/media`: written by `npm run world:pictures` and `npm run media`.
- `dist/` and `work/`: output, ignored by git.
