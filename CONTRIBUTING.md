# Contributing

Bug reports, fixes and small improvements are welcome. For something larger, open an issue first, so that nobody works for nothing.

1. Fork, make a branch, `npm install`, `npm run dev`.
2. Before you send it: `npm test`, `npm run check` and `npm run format`.
3. Say in the pull request what was wrong and how you tried the change. For anything you can see, add a picture.

Three rules keep this project what it is:

- **No guest's phone number goes to the server.** No field, no column, no log line.
- **A guest gets only what `forFamily` in `web/src/shared/fields.mjs` writes.** If you add something to an event, add a test to `server/test/stranger.test.mjs` which shows that the wrong people do not see it.
- **Pages load nothing from other websites.** Fonts and pictures live in the repository.

## New worlds

Most new worlds belong in your own copy. A world can come into this repository if it is different from the ones here, if everything in it is drawn by you or free to use, and if `npm run world:check` finds nothing. Read [docs/WORLDS.md](docs/WORLDS.md) first.

By contributing you agree that your work is under the Apache-2.0 licence.
