# Chess Trainer

A web app for practising chess, in Slovak and English. It runs entirely in the browser: no account and no server.

Live site: https://stefanbartos.github.io/chess-trainer/

Openings are ready: ten of them, with spaced repetition. Tactics, lessons and endgames are planned. The app also has a free board, progress backup, both languages and light and dark themes.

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

The browser tests need Chromium once: `pnpm exec playwright install chromium`.

## Translations

Texts are in `src/i18n/en.json` and `src/i18n/sk.json`. Texts that depend on a number need the forms `_one` and `_other` in English, and `_one`, `_few`, `_many` and `_other` in Slovak.

Opening moves are in `src/openings/openings.ts`, with names and explanations in `texts.en.json` and `texts.sk.json` next to it.

## Deployment

Pull requests run `ci.yml`. Every push to `main` runs the same checks and then publishes to GitHub Pages through `deploy.yml`.

## License

[GPL-3.0-or-later](LICENSE)
