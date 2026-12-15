# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Coffee calculator: a Vite + TypeScript + React web app, built on the Astryx design system, with three calculators: brew ratio, cost per cup and caffeine estimate.

## Commands

- `npm run dev`: dev server
- `npm run build`: type-check (`tsc`) and production build to `dist/`
- `npm run typecheck`: `tsc --noEmit`
- `npm test`: run all Vitest tests once (only `src/**/*.test.ts`; the agent skills under `.claude/` and `.agents/` ship their own test files); `npm run test:watch` to watch
- `npx astryx doctor --built dist`: Astryx's check of a production build (run `npm run build` first)
- Design lint (Hallmark): with the dev server running, `node .claude/skills/hallmark/scripts/sloplint.mjs src/style.css src/components src/App.tsx src/main.tsx index.html --genre modern-minimal --scope app --render --url <dev server URL>`. The render tier needs `puppeteer-core` (point `HALLMARK_PUPPETEER` at a folder containing it) and a Chromium (`CHROME_PATH`).
- Single test file: `npx vitest run src/lib/ratio.test.ts`; single test by name: `npx vitest run -t "waterFromCoffee"`

## Architecture

- `src/lib/`: pure calculation functions with co-located `*.test.ts`. No DOM or `localStorage` access here. All logic and validation lives here: invalid input (non-positive or non-finite) throws `RangeError` via `assertPositive` in `validate.ts`.
- `src/components/`: one React component per calculator (`BrewRatioPanel`, `CostPanel`, `CaffeinePanel`), composed from Astryx components. Each calls `lib` through `attempt()` in `format.ts`, which turns a `RangeError` into an error `Banner` and greys the figures instead of throwing. `brewPlan.ts` holds the brew panel's pure solver (with tests): of ratio, yield and coffee, the two edited most recently are inputs and the third, the last in `fields.order`, is calculated and labelled "(calculated)"; a calculated ratio becomes an input once yield or coffee is edited (`afterEdit`), so editing the yield rescales the coffee. Every numeric field is an `Amount`: the typed text plus the exact value (ml, grams or ratio parts), so switching volume (mL, fl oz, gal), coffee (g, oz, lb) or basis never drifts through rounding. `src/ui/storage.ts` is the only code that touches `localStorage`.
- Shared pieces: `UnitField` (a numeric `TextInput`, optionally in an `InputGroup` with a unit, that updates on every keystroke; Astryx `NumberInput` only commits on blur, so it is not used here) and `Figure` (a labelled result in tabular figures).
- `src/App.tsx` holds the shared `{method, doseGrams, serving?}` state. `BrewRatioPanel` is its source of truth and reports changes through `onChange` (`doseGrams` is the total coffee for the batch; `serving` is set when the batch is several servings: espresso shots, or cold brew drinks per batch). `CostPanel` and `CaffeinePanel` receive them as props, copy them into their own editable dose fields, and compute per serving; "Servings per day" multiplies the per-serving cost. A cold brew with an invalid drink size reports nothing, so those panels keep their last values.
- Brew model (`src/lib/ratio.ts`, `brew.ts`, `stages.ts`, `espresso.ts`): grounds are assumed to absorb `ABSORPTION_G_PER_G` (2 g) of water per gram. So *water in* is ratio x coffee, and *liquid out* (what reaches the container) is that minus 2 x coffee. Both the ratio and the yield can count either one (`Bases`, default: ratio counts water in, yield counts liquid out); `completeBrew` fills in whichever of ratio, yield and coffee is missing and always returns water in and liquid out as well. Pour-over and French press yield is the finished drink; cold brew yield is the *concentrate*, and `serveDrink` then splits a finished drink (drink size plus dilution, water per 1 part concentrate) into concentrate and dilution water, from the liquid out, and says how many drinks the batch makes. Pour-over stages are a bloom (2 ml per g) plus 3 equal pours, French press is one pour, and cold brew has no stage table. Espresso (`usesShots`) has no ratio or water: it is shots times coffee per shot (default 9 g).
- The pour-over and French press water stages are always shown in grams (1 g water = 1 ml) to match a kitchen scale; every other volume follows the volume unit switch. "Ratio options" in the brew panel set what the ratio and the yield count (water in or liquid out) and how the ratio is written (1:x or x:1).
- Bag weight in the cost panel can be g or oz; the exact gram value is kept in a ref so switching units never drifts through rounding.
- `BrewMethod` (in `src/lib/ratio.ts`) is the shared key: `BREW_PRESETS` (water:coffee ratio) and `CAFFEINE_MG_PER_GRAM` are both `Record<BrewMethod, number>`. Adding a method means updating `BREW_METHODS`, `BREW_LABELS` and both tables.
- Caffeine figures are rough estimates. `CAFFEINE_MG_PER_GRAM` is calibrated to commonly cited per-serving numbers (about 95 mg per 8 oz drip cup, 63 to 75 mg per single shot), not to per-gram data, because none was found. Keep the "estimate" wording in the UI if you change the constants.
- Styling goes through Astryx, never raw CSS: layout with `VStack`/`HStack`/`Grid` props, colors and fonts from the theme. The theme is `src/themes/coffee/coffeeTheme.ts`, which extends the bundled chocolate theme in dark mode. After editing it run `npx astryx theme build src/themes/coffee/coffeeTheme.ts` to regenerate `coffee.css` and `coffee.js`. `src/astryx-themes.ts` is generated by `astryx theme add` and `theme use`, so do not edit it. `src/style.css` holds only the Hallmark stamp and Astryx's two base imports.
- Internal units are grams and millilitres (1 g water = 1 ml); `src/lib/units.ts` converts to ounces and fl oz at the UI edge.

<!-- ASTRYX:START -->
Astryx v0.7.25 · 179 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
