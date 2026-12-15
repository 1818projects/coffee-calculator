# Coffee calculator

A small web app for planning a brew. It has three calculators on one page:

- **Brew ratio**: how much coffee and water you need, for pour-over, French press, espresso or cold brew concentrate.
- **Cost**: what a brew, a shot or a drink costs, and what your habit costs over 30 days.
- **Caffeine**: a rough estimate of the caffeine in what you brewed.

The brew panel drives the other two. Plan a brew at the top, and the cost and caffeine panels pick up the same coffee dose and method.

Built with Vite, TypeScript, React and the [Astryx](https://astryx.design) design system.

## Running it

```sh
npm install
npm run dev        # dev server
npm run build      # type-check and production build to dist/
npm test           # run the Vitest tests once
```

Your settings (method, units, ratio, bag price and so on) are saved in your browser's `localStorage` and restored on your next visit. Nothing is sent anywhere.

## How the brew panel works

### Two inputs, one calculated

A brew is pinned down by three numbers: **ratio**, **yield** and **coffee**. Give it any two and it works out the third.

- The two fields you edited most recently are the inputs.
- The third is calculated, and its label says so: "Coffee (calculated)".
- Editing the calculated field turns it into an input, and the field you edited longest ago becomes the calculated one.

The app starts with a 1:16 ratio and a 500 ml yield, so it calculates the coffee (about 35.7 g). Type a coffee dose and the yield becomes the calculated field instead.

There is one exception. When the ratio is the calculated field and you edit the yield or the coffee, the ratio becomes an input and the other one is calculated. Editing the yield then rescales the coffee and keeps your recipe's ratio, rather than quietly changing it.

The big figures at the top of the panel show the coffee and the water to pour. Below them are the ratio and the liquid out.

### Water in and liquid out

Coffee grounds soak up water, and that water never reaches your cup. The app assumes the grounds hold **2 g of water per gram of coffee**. This is a rule of thumb, and real values vary with grind, roast and method.

So the app tracks two amounts:

| Amount | Meaning | Formula |
| --- | --- | --- |
| **Water in** | Water you pour | ratio × coffee |
| **Liquid out** | What ends up in the cup or jug | water in − 2 × coffee |

For 20 g of coffee at 1:16, you pour 320 ml and get about 280 ml in the cup.

By default the **ratio counts water in** (how recipes usually quote a ratio) and the **yield counts liquid out** (what you actually drink). You can change either under **Ratio options**.

### Ratio options

Open the **Ratio options** section to change:

- **Ratio counts**: *Water in* or *Liquid out*. A 1:16 ratio on "Liquid out" means 16 g of finished drink per gram of coffee, which needs 18 g of water per gram of coffee.
- **Yield counts**: *Water in* or *Liquid out*. With "Water in", the yield field becomes "Water poured".
- **Ratio order**: write the ratio as `1 coffee : x water` (1:16) or `x water : 1 coffee` (16:1). It is the same number, written the other way round.

Changing these options re-expresses the same recipe. The coffee and water stay the same and only the numbers you read change.

### Units

- **Liquid units**: mL, fl oz or gal.
- **Coffee units**: g, oz or lb.

Switching units converts the real value, not the rounded text on screen, so switching back and forth never drifts. The one exception is the water stages table for pour-over and French press. It is always in grams (1 g of water = 1 ml) so it matches a kitchen scale.

### Presets

Choosing a method sets the ratio to a starting point (water per 1 part coffee, counted as water in). You can then change it.

| Method | Preset ratio |
| --- | --- |
| Pour-over | 1:16 |
| French press | 1:15 |
| Cold brew concentrate | 1:8 |
| Espresso | Not used. It is planned by shots. |

### Errors

If a value isn't a positive number, or the ratio is impossible, the figures turn grey and a banner explains why. The impossible ratios are those at or below 2, because the grounds would absorb all the water and nothing would reach the cup. Fix the field and the figures come back.

## Using it for each brewing method

### Pour-over

1. Choose **Pour-over**. The ratio is set to 1:16.
2. Fill in two of ratio, yield and coffee:
   - *You know your dose.* Type the coffee (say 20 g). The yield is calculated.
   - *You know how much you want to drink.* Type the desired yield (say 300 ml). The coffee is calculated.
   - *You know both and want the ratio.* Type the coffee and yield and the ratio is calculated.
3. Read the **Water stages** table and pour that much at each step.

The stages are a **bloom** of 2 g of water per gram of coffee, then **three equal pours** that bring you to the total water. They are a common starting point, not a rule.

Example: 20 g of coffee at 1:16 needs 320 g of water, for about 280 ml in the cup.

| Stage | Add | Water added so far |
| --- | --- | --- |
| Bloom | 40 g | 40 g |
| Pour 1 | 93.3 g | 133.3 g |
| Pour 2 | 93.3 g | 226.7 g |
| Pour 3 | 93.3 g | 320 g |

If the ratio is so low that the bloom would use all the water, you get an error instead of a table.

### French press

1. Choose **French press**. The ratio is set to 1:15.
2. Fill in two of ratio, yield and coffee, as for pour-over.
3. The **Water stages** table is a single line: add all the water at once.

Example: 30 g of coffee at 1:15 takes 450 g of water and gives about 390 ml in the cup. To get 500 ml in the cup, you need about 38.5 g of coffee and 577 g of water.

### Espresso

Espresso has no ratio or water figure. The panel is simpler:

1. Choose **Espresso**.
2. Enter the number of **Shots** (a whole number).
3. Enter the **Coffee per shot**. The default is 9 g. Use roughly double that for a double basket.

The panel shows the total coffee needed. For example, 2 shots at 9 g each need 18 g.

The cost and caffeine panels then work per shot as well as for the whole drink. Their "Per shot" figures divide by the number of shots.

### Cold brew

Cold brew is made as a **concentrate**, then diluted to serve. The panel has two parts.

**Concentrate.** The ratio is set to 1:8. It works like the other brewed methods, but the yield is the concentrate you end up with, and the water figure is labelled "Brew water". Fill in two of ratio, concentrate yield and coffee.

**Serve.** Set the **Drink size** and the **Dilution**. The dilution is parts of water per 1 part concentrate, so `1:1` is half concentrate and half water. The panel then shows:

- **Concentrate per drink**
- **Dilution water per drink**
- **Drinks per batch**

Example: 100 g of coffee at 1:8 needs 800 ml of water and makes 600 ml of concentrate. Served at 250 ml with 1:1 dilution, each drink is 125 ml of concentrate and 125 ml of water, and the batch makes 4.8 drinks.

If the drink size or dilution is invalid, you get an error on the Serve section and the concentrate figures stay visible. The cost and caffeine panels keep their last values until it is fixed.

## Cost panel

Shows what a brew costs from the price of your bag of coffee.

- **Bag price** and **Bag weight** (in g or oz; switching units converts the weight).
- **Coffee**: the dose. It follows the brew panel, and you can overwrite it. It follows the brew panel again the next time the dose there changes.
- **Servings per day**: how many brews, shots or drinks you have a day.

It shows the cost of this brew and the cost **per 30 days**. When the brew makes several servings (espresso shots, or cold brew drinks per batch), it also shows the cost **per shot** or **per drink**, and the 30-day figure uses the cost per serving.

Example: an $18 bag of 340 g with a 20 g dose costs about $1.06 a brew. At 2 brews a day that is about $63.53 over 30 days.

## Caffeine panel

Gives a rough estimate of the caffeine from the coffee dose and method. It follows the brew panel, and you can change the method and dose on its own.

| Method | Estimated caffeine per gram of coffee |
| --- | --- |
| Pour-over | 6.5 mg |
| French press | 7 mg |
| Espresso | 7.5 mg |
| Cold brew | 6 mg |

These are **estimates**. No per-gram data was available, so the numbers are calibrated to commonly cited per-serving figures: about 95 mg in an 8 oz drip cup, and about 63 to 75 mg in a single shot. Real caffeine depends on the bean, roast, grind and extraction.

Example: a 20 g pour-over is about 130 mg. Two espresso shots at 9 g each are about 135 mg, or about 68 mg per shot.

## Project layout

- `src/lib/`: pure calculation functions with co-located tests. All validation lives here, and invalid input throws a `RangeError`.
- `src/components/`: one React component per calculator (`BrewRatioPanel`, `CostPanel`, `CaffeinePanel`). `brewPlan.ts` is the brew panel's solver.
- `src/ui/storage.ts`: the only code that touches `localStorage`.
- `src/themes/coffee/`: the Astryx theme. After editing it, run `npx astryx theme build src/themes/coffee/coffeeTheme.ts`.

Internally everything is in grams and millilitres (1 g of water = 1 ml). Other units are converted at the edge of the UI.

## Adding a brew method

Update `BREW_METHODS`, `BREW_LABELS` and both per-method tables: `BREW_PRESETS` in `src/lib/ratio.ts` and `CAFFEINE_MG_PER_GRAM` in `src/lib/caffeine.ts`.
