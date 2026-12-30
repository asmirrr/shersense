# SherSense

**Some shers are blue chips.**

**Live site:** <https://asmirrr.github.io/shersense/>

SherSense is a playful Urdu-poetry quant terminal. Ten classic couplets are listed like stocks on a very fictional exchange. A small six-factor model reads each verse, scores how it feels, sets a "fair" target price, and prints a synthetic price chart. You get 20,000 pretend ashrafis (ASH) and a trade ticket.

No real money. No financial advice. Plenty of Ghalib.

## What is inside

- **The Exchange** — ten public-domain couplets from Mirza Ghalib, Mir Taqi Mir, Allama Iqbal, Bahadur Shah Zafar and Amir Khusrau. Each one has its Urdu text, transliteration, English translation and a feeling profile.
- **Synthetic tape** — every couplet gets a mean-reverting price history around its model target. Ticks update live, and you can pause the tape.
- **Feeling factors** — the text is read into six factors: **Ishq** (love), **Gham** (sorrow), **Josh** (spirit), **Falsafa** (thought), **Masti** (joy) and **Hijr** (separation).
- **Sher Score** — a 0–100 reading built from theme intensity, breadth, signal density and form (line balance, rhyme echo, vocabulary variety). The model target is `48 + 1.65 × Sher Score` ASH.
- **Paper trading** — buy and sell whole units at the simulated last price. Track cash, invested amount, equity and profit or loss. Your book is saved in `localStorage`.
- **Verse Lab** — paste your own couplet in Urdu or Roman Urdu and run the same model on it. Everything happens in your browser.
- **Method page** — the full toy methodology, formulas and limits, written out plainly.

## Run it

The live site runs on GitHub Pages, with no local setup. To run it on your own machine, you need Node.js 18 or newer. There are no dependencies to install.

```bash
npm start
```

Open <http://localhost:3000>. To use a different port:

```bash
PORT=8080 npm start
```

Any static file server works too, for example:

```bash
python3 -m http.server 3000
```

The page loads fonts from Google Fonts. If they are blocked, it falls back to system fonts.

## How to play

1. Pick a sher from **Listed shers**. Read the verse before you read the tape.
2. Check its **Sher Score**, model target and gap to target. A price well below target reads **Buy**; well above reads **Pricey**.
3. Set a quantity and press **Buy**. You start with 20,000 ASH.
4. Watch the simulated tape move. Close a position from **Your book** whenever you like.
5. Open **Verse Lab** to score a couplet of your own, in Urdu or Roman Urdu.
6. Use **Reset** in the portfolio panel to start again. **Pause** stops the simulated tape.

## How the model works

Each word is matched against a hand-written bilingual lexicon. A word can point to more than one feeling, and repeated words count more, up to five hits per factor.

```text
Factor score  = 10, 42, 64, 80, 90 or 97  (for 0 to 5+ hits)

Sher Score    = 0.30 × top factor
              + 0.18 × average of top three factors
              + 0.12 × average of all six factors
              + 0.16 × signal density
              + 0.24 × form score

Model target  = 48 + 1.65 × Sher Score                   (ASH)
```

The form score is `0.45 × line balance + 0.30 × rhyme echo + 0.25 × vocabulary variety`, scaled to 0–100.

**Score labels:** Blue chip (68+), Strong (60+), Solid (50+), Speculative (40+), Penny sher (below 40).

**Price signal:** the last price is compared with the static model target.

| Gap to target | Signal |
| --- | --- |
| More than 10% below | Strong buy |
| 3% to 10% below | Buy |
| Within ±3% | Hold |
| 3% to 10% above | Pricey |
| More than 10% above | Overpriced |

Price histories are deterministic mean-reverting random walks seeded by ticker. Volatility rises when Ishq, Gham and Hijr are strong. Live ticks are gentler versions of the same process. There is no real market data anywhere in this project.

## Project layout

```text
.
├── index.html      # All three views and their static structure
├── styles.css      # Stylesheet entry that imports the five modules in styles/
├── styles/
│   ├── base.css        # Tokens, top bar, tape, layout and panel primitives
│   ├── terminal.css    # Couplet paper, quant chart and exchange list
│   ├── desk.css        # Order ticket, trading and portfolio
│   ├── lab.css         # Verse Lab
│   └── method.css      # Method view, footer, motion and responsive rules
├── data.js         # The ten couplets and their metadata
├── engine.js       # Lexicon, scoring, synthetic market and portfolio math
├── app.js          # Verse Lab, event wiring and boot
├── app-core.js     # Shared state, helpers, tape, market list and verse rendering
├── app-desk.js     # Quant chart, order ticket, paper trading and portfolio
├── server.mjs      # Tiny zero-dependency static server, used by npm start
├── favicon.svg
├── package.json
└── LICENSE
```

No frameworks, no build step, no tracking.

## Notes and limits

- **This is a toy.** The lexicon counts words; it cannot hear a ghazal. A great sher with simple words can score low, and a weak one with the right keywords can score high.
- **All prices are synthetic.** Nothing here is a forecast or investment advice. Ashrafis are play money.
- **The couplets are public domain** and are presented in standard modern Urdu orthography. Transliterations and English translations are interpretive.
- **Browser storage only.** Your paper portfolio lives in `localStorage` under `shersense:book:v1`. There is no backend and nothing is uploaded.

## License

MIT — see [LICENSE](LICENSE).
