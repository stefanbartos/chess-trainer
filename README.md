# Chess Trainer

A web app for practising chess, in Slovak and English. It runs entirely in the browser: no account and no server. After the first visit it also works offline, and it can be installed as an app.

Live site: https://stefanbartos.github.io/chess-trainer/

It has lessons for beginners, tactics puzzles, openings and endgames. The app also has a free board, progress backup, both languages and light and dark themes.

## Development

You need Node 26 and pnpm 10.

```sh
pnpm install
pnpm dev
```

| Command                                        | What it does                                                            |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `pnpm test`                                    | Unit tests, including the check that both languages have the same texts |
| `pnpm lint` / `pnpm typecheck` / `pnpm format` | Lint, check types, format                                               |
| `pnpm build && pnpm e2e`                       | Browser tests against the production build                              |

The browser tests need Chromium and WebKit (Safari) once: `pnpm exec playwright install chromium webkit`.

## Translations

Texts are in `src/i18n/en.json` and `src/i18n/sk.json`. Texts that depend on a number need the forms `_one` and `_other` in English, and `_one`, `_few`, `_many` and `_other` in Slovak.

Opening moves are in `src/openings/openings.ts`, with names and explanations in `texts.en.json` and `texts.sk.json` next to it.

## Puzzles

`public/puzzles` holds 10,200 puzzles picked from the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0) by `scripts/build-puzzles.mjs`. The script explains how to run it again.

## Engine

The endgames are played against Stockfish, which runs in the browser. Its files are in `public/engine`, with their source and license.

## Deployment

Pull requests run `ci.yml`. Every push to `main` runs the same checks and then publishes to GitHub Pages through `deploy.yml`.

## License

[GPL-3.0-or-later](LICENSE)
