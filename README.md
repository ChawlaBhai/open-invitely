# Open Invitely

Animated web invitations for weddings and family functions, where every family gets its own link and sees only the functions it is invited to.

![A wedding invitation on a phone, next to the host's list of families and their replies](docs/invitely.jpg)

An Indian wedding is five or six functions, and most guests are not invited to all of them. A card in a group chat shows everybody everything, and the host still has to ring three hundred people to count plates. Invitely gives each family one private link, collects the replies and adds them up.

You can see the finished product at [invitely.trashbid.lol](https://invitely.trashbid.lol). This repository is the part you can run, change and learn from.

## What it does

- **A maker in five steps.** Names, functions, a world, photos and words, with a live preview beside it. English and Hindi.
- **Six worlds.** A world is a whole page that moves as you scroll: a hill train that stops at each function, a marble wall that the sun crosses, a ghat where lamps light one another.
- **One link for each family.** It holds only their functions. The others are not hidden with CSS, they are never sent.
- **An open link** for groups, showing the functions you choose. Whoever replies writes their own name.
- **Replies that add up.** People, vegetarian, Jain and non-veg plates for each function, a message for the caterer, a CSV file.
- **Corrections.** The venue changed? The families it concerns see the old and the new one.
- **Helpers.** An aunt can invite her side from her own phone and sees only the families she added.
- **A story image and a PDF** of the invitation, if Chrome is installed on the server.
- **No account.** The host holds a secret key in the browser. A guest opens a link.

## Guests' phone numbers never reach the server

The host types WhatsApp numbers to send the links. Those numbers stay in the host's browser. The app builds the WhatsApp message there, and the request that saves a family has no field for a number. The database has no column for one, and if somebody types one into a family's name or a reply, the server takes it out before storing it. To move to another device, the host saves a small file and opens it there.

So a stolen database holds no list of guests' numbers and no link that opens: keys and links are kept as hashes. How it works, and what it costs: [docs/PRIVACY.md](docs/PRIVACY.md).

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer. Nothing else: the database is SQLite, which comes with Node.

```sh
git clone https://github.com/ChawlaBhai/open-invitely.git
cd open-invitely
npm install
npm start
```

Open http://localhost:4321 and make an invitation. Add a family, copy its link and open it in another window.

| Command               | What it does                                        |
| --------------------- | --------------------------------------------------- |
| `npm start`           | builds the site and runs it                         |
| `npm run dev`         | runs it with live reload while you change things    |
| `npm test`            | tests the server and everything a guest may not see |
| `npm run check`       | checks the types                                    |
| `npm run world:new`   | starts a new world                                  |
| `npm run world:check` | looks at a world in Chrome and lists its faults     |

Everything it stores is in `data/`: the database, the photos, and the secret that signs the links. Back that folder up. Without the secret, no link opens.

Settings, all optional, as environment variables:

| Name          | For                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`        | another port than 4321                                                                                                                                         |
| `HOST`        | `0.0.0.0` lets phones on your Wi-Fi open it at your computer's address                                                                                         |
| `PUBLIC_URL`  | the address people see, such as `https://invites.example.com`, when a proxy with HTTPS stands in front. The proxy must set `X-Forwarded-For` and `Host` itself |
| `DATA`        | another folder than `data/`                                                                                                                                    |
| `LINK_SECRET` | your own secret of 32 signs or more, instead of the one it makes                                                                                               |

On your laptop, links work only for you and, with `HOST`, for people on the same network. To invite real guests, put it on a server with an address of its own.

## Build your own world

```sh
npm run world:new -- my-world
npm run dev
```

Open http://localhost:4321/workbench.html?id=my-world. You get a small complete world, in one file, with comments. Change the scene, and the workbench shows it with a wedding, a nikah, a child's birthday, very long names, or almost nothing filled in. A folder is all it takes: the gallery and the maker find it by themselves.

The guide is [docs/WORLDS.md](docs/WORLDS.md).

## How the code is laid out

```
server/
  app.mjs          every route. Knows nothing about Node: storage, clock and browser are handed in
  node.mjs         SQLite, a folder for files, Chrome
  start.mjs        the local server
  page.mjs         writes one family's invitation into the page it opens
  schema.sql       the database
  test/            what a guest, a helper or a stranger must never get
web/src/
  shared/          used by the server and the browser. fields.mjs decides what a guest may see
  app/             the site: maker, list of families, head count
  guest/           what a guest opens, and the reply form
  templates/       the worlds, and kit.tsx which they are built from
tools/             new world, check a world, take its pictures, bring in a font
docs/              worlds, privacy
```

## Make it yours

1. **The worlds.** `web/src/templates/`. Delete a folder and that world is gone. Add one and it is there.
2. **Name, limits, how long things are kept.** `web/src/shared/config.mjs`. The name also stands in `web/index.html` and `web/public/manifest.webmanifest`, and the logo is `Mark` in `web/src/app/ui.tsx`.
3. **The functions people can pick**, such as haldi, nikah or cake cutting: `web/src/shared/names.mjs`, and their names inside a world in `web/src/templates/kit.tsx`.
4. **The look of the site.** Colours are at the top of `web/src/app/app.css`, the front page is `web/src/app/Landing.tsx`.
5. **Where it runs.** `server/node.mjs` holds the storage. `server/app.mjs` takes any other object with the same few functions.

## What it does not do

- It does not take money. Payments are left to whoever builds on it.
- It sends nothing by itself. You tap, and WhatsApp opens with the message written.
- It has no accounts and no "forgot my key". Lose the key link and the saved file, and the invitation cannot be changed any more.
- All times are Indian time (`web/src/shared/when.mjs` and `web/src/templates/kit.tsx`).
- The pictures in the gallery hold made-up names and are made with a tool, so they do not change by themselves when you change a world.

## Licence

[Apache-2.0](LICENSE). The name Invitely and its logo are not part of the licence, see [NOTICE](NOTICE). The fonts have their own licences, see [THIRD_PARTY.md](THIRD_PARTY.md).
