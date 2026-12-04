# HantuDompet 👻

**A haunted-house expense companion: log spending in seconds, let smart categories guard your budget, and keep the payday ghosts away.**

HantuDompet is a tiny daily expense companion with a polished haunted-house UI, created for **Kiroween 2026** (Costume Contest category) and designed around **Kiro**. Most budgeting apps die within a week because logging an expense takes too long — HantuDompet is built around one rule: *a log must take under five seconds* — and wraps the ritual in a haunted house you actually want to return to every night.

<!-- DRAFT — finalise after the build: replace the live demo URL and add screenshots (Beranda, Catat, Ringkasan). -->

**Live demo:** [to be filled after GitHub Pages is enabled]

## What it does

- **Lightning logging.** One big button, a numeric keypad, smart category chips, or free text like `kopi 25rb` that parses amount + category automatically.
- **Self-learning categories.** Eight everyday categories with an Indonesian keyword dictionary; correct a guess twice and the app remembers it as your personal rule.
- **The Candle Budget.** Your daily/monthly budget is a candle that burns down — green, then amber at 75%, trembling red at 100% — plus an early warning that projects the date your money "haunts out" before month-end. *(Feature set may be trimmed depending on the build scenario — see the Devpost description for the final list.)*
- **Nightly Ritual streaks.** Log every day (or declare a no-spend day) to keep your candles lit; miss a day and the flame goes out, kindly.
- **Private by design.** Everything lives in your browser's local storage. No account, no server, no cost — your finances never leave your device.

## Run it

No build step, no dependencies. It is a fully static web app (HTML + CSS + vanilla JavaScript):

```bash
# any static server works, e.g.
python3 -m http.server 8000
# then open http://localhost:8000
```

Or simply open `index.html` in a browser. After the first load it works fully offline.

## Built with Kiro

HantuDompet was designed for Kiro: the product spec lives in this repo as steering documents (see the [`/.kiro`](.kiro/) folder at the repo root), and the build plan called for one Kiro session per feature — foundation, data + logging, categorisation, summaries + budgets, streaks + theming — each ending with a verification pass.

**Honest build note (4 Dec 2026):** the 4,000-credit code was approved but never emailed (Didit review still pending on Devpost's side), and the fallback build on the 50 free credits stopped in its first minute because Kiro temporarily suspended the account (AWS support case 179633170100279, opened 4 Dec). With the submission deadline at 5 Dec 06:00 WITA, v1 was therefore built by hand following the Kiro-authored spec and steering in `/.kiro` (KIRO-PLAN Scenario B), and its pure logic is covered by a Node test suite (26/26 checks passing). If the account is unlocked before submission, Kiro sessions will be run for review/polish and this note updated.

## License

MIT — see [LICENSE](LICENSE).
