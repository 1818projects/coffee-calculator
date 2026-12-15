# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Coffee calculator: a Vite + TypeScript (vanilla, no framework) web app with three calculators: brew ratio, cost per cup and caffeine estimate.

## Commands

- `npm run dev`: dev server
- `npm run build`: type-check (`tsc`) and production build to `dist/`
- `npm run typecheck`: `tsc --noEmit`
- `npm test`: run all Vitest tests once; `npm run test:watch` to watch
- Single test file: `npx vitest run src/lib/ratio.test.ts`; single test by name: `npx vitest run -t "waterFromCoffee"`

## Architecture

- `src/lib/`: pure calculation functions with co-located `*.test.ts`. No DOM or `localStorage` access here. All logic and validation lives here: invalid input (non-positive or non-finite) throws `RangeError` via `assertPositive` in `validate.ts`.
- `src/ui/`: one panel module per calculator (`ratio-panel`, `cost-panel`, `caffeine-panel`). Each panel reads its inputs, calls `lib` and renders the result; `ui/dom.ts#render` catches `RangeError` and shows its message inline. Persistence goes only through `ui/storage.ts`.
- `src/main.ts` wires the panels: the ratio panel is the source of truth for coffee dose and brew method, and pushes both into the cost and caffeine panels through its `onChange` callback (`cost.setDose`, `caffeine.set`). The other panels' dose fields stay editable.
- `BrewMethod` (in `src/lib/ratio.ts`) is the shared key: `BREW_PRESETS` (water:coffee ratio) and `CAFFEINE_MG_PER_GRAM` are both `Record<BrewMethod, number>`. Adding a method means updating `BREW_METHODS`, `BREW_LABELS` and both tables.
- Caffeine figures are rough estimates. Keep the "estimate" wording in the UI if you change the constants.
- Internal units are grams and millilitres (1 g water = 1 ml); `src/lib/units.ts` converts to ounces and fl oz at the UI edge.
