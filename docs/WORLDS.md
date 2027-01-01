# Build your own world

A world is one folder in `web/src/templates/` with two files. `meta.ts` says what it is called and what it suits. `index.tsx` is a React component that gets one invitation and draws it. Nothing has to be registered.

## Start

```sh
npm run world:new -- mango-grove "Mango Grove"
npm run dev
```

Open http://localhost:4321/workbench.html?id=mango-grove. The bar at the bottom left changes the world and the people in it. Each change in the code shows at once.

## What a world gets

```tsx
export default function MangoGrove({ invite }: WorldProps) {
  const r = read(invite)
```

`read` turns the invitation into words that are ready to print, in English or Hindi:

| Value                               | What it is                                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `r.a`, `r.b`, `r.names`             | the names. `r.b` is empty for a birthday                                                                             |
| `r.does`                            | "are getting married", "is having a birthday"                                                                        |
| `r.to`                              | the family that is reading, "Sharma ji and family", or nothing                                                       |
| `r.fns`                             | the functions this family is invited to: `title`, `when`, `at`, `place`, `addr`, `dress`, `note`, `mapUrl`, `calUrl` |
| `r.main`                            | the function the day is named after                                                                                  |
| `r.says`, `r.hosts`, `r.invocation` | what the host wrote, or nothing                                                                                      |
| `r.story`, `r.photos`               | up to 4 parts and 12 photos, often none                                                                              |
| `r.L`                               | labels in the right language: `r.L.map`, `r.L.reply`, `r.L.cancelled`                                                |

A world never decides who sees what. By the time it runs, everything this family may not see is already gone.

From `kit.tsx` you also get:

- `useScrub('pin')` writes how far the reader has scrolled, 0 to 1, into the CSS variable `--p`. Most scenes need nothing more: `transform: translateY(calc(var(--p) * 60vh))`.
- `<Reveal>` lets something appear when it is reached.
- `useCountdown(r.main)` gives days, hours, minutes and seconds.
- `useStill()` is true while a picture or a PDF is made.
- `<Rsvp look={…}>` is the reply form in your colours.
- `<Was f={f} k="time" L={r.L} />` shows what was printed before the host corrected it.
- `cue` makes a "Scroll" line answer a tap: `<p {...cue}>`.

`_shared/sections.tsx` has `<Facts>`, which prints all facts of one function, and `<Paint>`, a canvas that stops when nobody sees it. Using them is optional.

## What makes it good

Your readers are three hundred guests on all kinds of phones, from a teenager to a grandmother. They want to know which functions, when, where and what to wear. After that they want to be surprised.

1. **Build a place.** Hide all the text. Is there still something to look at? If only a gradient is left, draw more.
2. **Carry one idea to the end.** The sun sets, a train moves on, lamps light one by one. Let the functions live inside that idea: stations, doors, lamps.
3. **Leave scrolling alone.** No scroll-jacking and no smooth-scroll library. Move `transform` and `opacity`, they are cheap. Avoid blur on large things that move.
4. **Keep it readable.** Text at 16 px or more, never under 12. A solid or dark ground behind words. Day and month on one line.
5. **Take what you are given.** One function or eight. No photos or twelve. A cancelled function (`f.off`). A name with seventeen letters.
6. **Respect Hindi.** Load a font with Devanagari, no letter-spacing, line height 1.4 or more.
7. **Stand still when asked.** With `still`, or when the reader prefers less motion: everything visible, nothing pinned, no `100vh`.
8. **Use religious signs only when the host wrote them.** They come from `r.invocation`.

Put one class in front of all your CSS (`.w-mango-grove`), so a world never changes the site or another world.

## Fonts

```sh
npm run font -- "Fraunces:wght@400..700"
```

This copies a font from Google Fonts into `web/public/fonts/` with its licence, and writes `web/src/fonts/fraunces.css`. Import that file in your world. No visitor ever contacts Google. Add a line to `THIRD_PARTY.md`.

## Three dimensions

`trip-around-the-sun` shows how to use three.js without making everybody wait: the first screen is drawn in SVG, the 3D scene is loaded afterwards with `import('./scene')`, it stops when it is out of sight, and without WebGL the drawing stays.

## Check it

```sh
npm run world:check -- mango-grove wedding,nikah
```

This opens the world in Chrome on a phone and on a desk, with the people you name and also in Hindi, with very long names, and with almost nothing filled in. It reports sideways scrolling, small, cut or invisible text, missing pictures, errors and long empty stretches, and saves pictures to `work/check/mango-grove/`. Look at those pictures too. The tool finds faults. It cannot tell you whether the world is beautiful.

The people are in `web/src/templates/fixtures.ts`: `wedding`, `nikah`, `south`, `church`, `sikh`, `engaged`, `anniversary`, `birthday`, `kid`, `baby`, `home`, `puja`, `hi`, `long`, `wide`, `min`.

## Give it pictures

```sh
npm run world:pictures -- mango-grove
```

This takes the pictures the gallery and the chat apps show, and a film of four seconds if [ffmpeg](https://ffmpeg.org) is installed. Restart `npm start` afterwards. Until then the gallery shows the name on your accent colour.

## The worlds in this repository

| World                 | Made for             | Look here for                                          |
| --------------------- | -------------------- | ------------------------------------------------------ |
| `_starter`            | copying              | the smallest world that is complete                    |
| `toy-train`           | weddings, birthdays  | a drawn landscape, a train that follows the scroll     |
| `noor`                | nikah                | star patterns computed from geometry, Arabic text      |
| `quiet-luxury`        | weddings             | light and shadow in CSS, very little else              |
| `diya`                | puja, anniversary    | a path measured from the page, light that spreads      |
| `jungle-party`        | children's birthdays | SVG characters that answer a tap, a sound made in code |
| `trip-around-the-sun` | birthdays            | three.js, loaded late                                  |
