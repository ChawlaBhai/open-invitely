<p align="center"><img src="web/public/icon.svg" width="84" alt=""></p>
<h1 align="center">Open Invitely</h1>
<p align="center">Animated web invitations for weddings and family functions.<br>Every family gets its own link and sees only the functions it is invited to.</p>
<p align="center">
<a href="https://github.com/ChawlaBhai/open-invitely/actions/workflows/ci.yml"><img src="https://github.com/ChawlaBhai/open-invitely/actions/workflows/ci.yml/badge.svg" alt="Build and tests"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/licence-Apache--2.0-blue" alt="Licence: Apache-2.0"></a>
<a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node-22.13%2B-3c873a" alt="Node 22.13 or newer"></a>
</p>

![A phone scrolls through the wedding invitation of Kabir and Riya. A toy train crosses a viaduct, then a luggage tag greets Sharma ji and family, then the train stops at three stations: Sangeet, Wedding and Reception, each with day, time and place.](docs/media/hero.webp)

An Indian wedding is five or six functions, and most guests are not invited to all of them. A card in a group chat shows everybody everything, and the host still has to ring three hundred people to count plates. Invitely gives each family one private link, collects the replies and adds them up.

**[See the finished product live](https://invitely.trashbid.lol)** · [Run it](#run-it) · [Build your own world](#build-your-own-world) · [How guests' data is kept](docs/PRIVACY.md)

## Six worlds to walk through

A world is a whole page that moves as you scroll. All of it is drawn in code: no stock pictures, no video files behind the page.

<table>
<tr>
<td width="33%" align="center" valign="top"><a href="web/src/templates/toy-train"><img src="docs/media/worlds/toy-train.webp" width="260" alt="The Toy Train world on a phone: a blue hill train crosses a viaduct above a yellow station sign with the names Kabir and Riya, then the page scrolls to a stack of suitcases and a luggage tag with the family's name"></a><br><b>Toy Train</b><br>Every function is a station</td>
<td width="33%" align="center" valign="top"><a href="web/src/templates/noor"><img src="docs/media/worlds/noor.webp" width="260" alt="The Noor world: lanterns swing in a green arch with the moon above the names Zaid and Sana, then the page moves through the arch to the Mehendi under a pattern of stars"></a><br><b>Noor</b><br>Star patterns drawn from geometry</td>
<td width="33%" align="center" valign="top"><a href="web/src/templates/quiet-luxury"><img src="docs/media/worlds/quiet-luxury.webp" width="260" alt="The Quiet Luxury world: shadows of leaves move over white marble and the letters of Kabir and Riya turn to gold where the sun touches them"></a><br><b>The Quiet Luxury</b><br>The sun moves, the letters turn gold</td>
</tr>
<tr>
<td width="33%" align="center" valign="top"><a href="web/src/templates/diya"><img src="docs/media/worlds/diya.webp" width="260" alt="The Diya world: a clay lamp burns in the dark above the invitation of the Iyer family to a puja, and its light runs down from lamp to lamp"></a><br><b>Diya</b><br>One lamp lights the next</td>
<td width="33%" align="center" valign="top"><a href="web/src/templates/jungle-party"><img src="docs/media/worlds/jungle-party.webp" width="260" alt="The Jungle Party world: a giraffe, a tiger, an elephant and a toucan look out of the leaves under the name Vivaan, who turns 5"></a><br><b>Jungle Party</b><br>Tap a friend, it answers</td>
<td width="33%" align="center" valign="top"><a href="web/src/templates/trip-around-the-sun"><img src="docs/media/worlds/trip-around-the-sun.webp" width="260" alt="The Trip Around the Sun world: numbered planets circle an orange sun under the name Zara, 28 trips around the sun"></a><br><b>Another Trip Around the Sun</b><br>One planet for each year, in 3D</td>
</tr>
</table>

Tap a picture for its code. All of them work in English and Hindi, and stand still for people who prefer less motion.

## Each family sees only its own functions

![A table of phone screens from one wedding. Bua ji has five screens: Mehendi, Haldi, Sangeet, Wedding and Reception. Sharma ji has three: Sangeet, Wedding and Reception. The places of the other two are empty and say: never sent.](docs/media/families.jpg)

The same wedding, two links. What a family is not invited to is not hidden with CSS, it is never sent: not in the page source, the calendar file or the chat preview. Groups can get one **open link** that shows the functions you choose, and whoever replies there writes their own name.

If a venue changes, the families it concerns see the old and the new one. A **helper**, such as an aunt, can invite her side from her own phone and sees only the families she added.

## Make one in five steps

![The maker: the names Kabir and Riya are typed and appear in the preview on a phone, then three worlds are picked one after another and the preview changes each time.](docs/media/maker.webp)

Names, functions, a world, photos and words, with a live preview beside it. There is no account. The host holds a secret key in the browser, a guest opens a link.

## Replies that add up

![On a phone, Sharma ji's family taps that they are coming, changes one function to no and sends the reply. Next to it the host's head count for each function goes up, then again as more families reply.](docs/media/plates.webp)

People, vegetarian, Jain and non-veg plates for each function, a message for the caterer, and a CSV file. If a family wants to bring more people than planned, the host is asked first. With Chrome installed on the server, you also get a story image and a PDF of the invitation.

## Guests' phone numbers never reach the server

![Two panels with the same family id. The host's browser holds the phone number. The database row holds the name, the functions and a hash of the link, and no number.](docs/media/privacy.png)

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
| `npm run media`       | makes the moving pictures on this page again        |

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

![Left, three lines of a world's code are changed: the sky, the sun and the hills. Right, the workbench shows the page changing after each edit, then the same world with a Hindi wedding, a child's birthday and very long names.](docs/media/workbench.webp)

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
tools/             new world, check a world, take its pictures, film this page, bring in a font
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

## Join in

[CONTRIBUTING.md](CONTRIBUTING.md) is short, and [docs/GOOD-FIRST-ISSUES.md](docs/GOOD-FIRST-ISSUES.md) lists small tasks to begin with. Coding agents start at [AGENTS.md](AGENTS.md). Found a way to see what you should not? See [SECURITY.md](SECURITY.md).

## Licence

[Apache-2.0](LICENSE). The name Invitely and its logo are not part of the licence, see [NOTICE](NOTICE). The fonts have their own licences, see [THIRD_PARTY.md](THIRD_PARTY.md).
