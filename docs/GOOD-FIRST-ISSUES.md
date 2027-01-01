# Good first issues

Small, real, and each one on its own. Say in the issue that you are working on it.

## 1. Add mundan and the thread ceremony to the functions

Hosts can pick haldi, nikah or a cake cutting, but for a first haircut or an upanayana they have to type a name themselves.

- `web/src/shared/names.mjs`: the name in English and Hindi, and the occasions it belongs to
- `web/src/templates/kit.tsx`: the same name inside a world
- `web/src/app/editor-colors.ts` and `TIMES` in `web/src/app/editor.tsx`: its colour and likely hours

Done when it can be picked in the maker in both languages and shows its name in two worlds.

## 2. Let `world:check` look at every world

Today it needs one id. Without an id it could go through all folders in `web/src/templates` and end with a list of what it found.

- `tools/check-world.mjs`

Done when `npm run world:check` checks all worlds and ends with an error code if one has a fault.

## 3. Check worlds with reduced motion too

Worlds should stand still for people who ask their system for less motion. The checker tests pictures (`still`), not this setting.

- `tools/check-world.mjs`: one more look with Playwright's `reducedMotion: 'reduce'`

Done when text that stays invisible without motion is reported.

## 4. Close the gap above long names in Noor

With very long names, the last screen of Noor leaves about 600 px between the reply form and the names. `npm run world:check -- noor` points at it.

- `web/src/templates/noor/index.tsx`

Done when the checker finds nothing and the screen with short names looks as before.

## 5. Name the saved files after the couple

A story image is always saved as `invitely-story.jpg`. Somebody who helps with two weddings gets two files with the same name.

- `server/app.mjs`, the route for `/p/`: the ending of the event's links (`endingOf`) is already safe to use in a file name

Done when the file is called `kabir-weds-riya-story.jpg`, with a test in `server/test/files.test.mjs`.
