# 22-Arcana Destiny Matrix Specification (`destiny-matrix-22-arcana-spec`)

**English** · [日本語 (`README.ja.md`)](./README.ja.md) · [All 26 Karmic Tails (`KARMIC_TAILS.md`)](./KARMIC_TAILS.md)

**BirthMatrix (`https://birthmatrixcalc.com/`) implements and unit-tests this exact deterministic 22-Major-Arcana Natalia Ladini Destiny Matrix specification across 6 languages (`EN`, `ZH-Hans`, `ZH-Hant`, `ES`, `ID`, `JA`) with zero account signup required.**

This MIT-licensed reference repository exists so anyone—developers, numerology researchers, or skeptical users comparing calculators—can inspect the exact formulas, verify why online calculators sometimes disagree, and run automated assertions against canonical benchmark birth dates.

---

## Quick Verification

```bash
npm test
```

Zero external runtime dependencies (pure Node.js ESM + `node:test`).

---

## Core Mathematical Rules

### 1. The Base-22 Reduction Rule (`reduce22`)

Every node in the Natalia Ladini Destiny Matrix maps to one of the **22 Major Arcana** (`1` through `22`, where `22` = The Fool).

- If a number or intermediate sum is `<= 22`, **keep it as-is** (never reduce `11`, `19`, or `22` down to single digits).
- If a number or intermediate sum is `> 22`, repeatedly **sum its decimal digits** until the result is `<= 22`:
  - `24 -> 2 + 4 = 6`
  - `29 -> 2 + 9 = 11`
  - `37 -> 3 + 7 = 10`

### 2. Primary Octagon Corners & Comfort Zone

Given a Gregorian birth date `YYYY-MM-DD`:

| Node | Position on Octagon | Exact Formula | `1995-10-16` Example |
| :--- | :--- | :--- | :--- |
| **`A`** | Left Corner (Birth Day / Outer Portrait) | `reduce22(day)` | `16` (The Tower) |
| **`B`** | Top Corner (Birth Month / Intuition & Talent) | `reduce22(month)` | `10` (Wheel of Fortune) |
| **`C`** | Right Corner (Birth Year / Material World) | `reduce22(digitSum(year))` | `1+9+9+5 = 24 -> 6` (The Lovers) |
| **`D`** | Bottom Corner (Karmic Foundation) | `reduce22(A + B + C)` | `16+10+6 = 32 -> 5` (The Hierophant) |
| **`E`** | Center (Comfort Zone / Soul Core) | `reduce22(A + B + C + D)` | `16+10+6+5 = 37 -> 10` (Wheel of Fortune) |
| **`F, G, H, I`** | Ancestral Diagonal Corners | `F = reduce22(A+B)`, `G = reduce22(B+C)`, `H = reduce22(C+D)`, `I = reduce22(D+A)` | `F=8, G=16, H=11, I=21` |

### 3. Karmic Tail (`dNear - dFar - D`) — Why Only 26 Exist

Along the lower vertical axis:
- `dNear = reduce22(D + E)`
- `dFar = reduce22(D + dNear)`
- Ordered Karmic Tail triplet: **`[dNear, dFar, D]`**

Because `D` and `E` are mathematically coupled (`E = reduce22(A + B + C + D)` while `D = reduce22(A + B + C)`), iterating over every valid `(A, B, C)` triple in `1..22 × 1..12 × 1..22` yields **exactly 26 unique Karmic Tail triplets**—not thousands. That invariant is proven exhaustively in [`test/verify.test.mjs`](./test/verify.test.mjs).

### 4. Love–Money Shared Bridge (`bridge`, `love`, `money`)

Between bottom corner `D` and material corner `C`:
- `cNear = reduce22(C + E)`
- `dNear = reduce22(D + E)`
- **`bridge = reduce22(cNear + dNear)`** (central Love–Money junction)
- **`love = reduce22(bridge + dNear)`** -> Love Line = `[dNear, love, bridge]`
- **`money = reduce22(bridge + cNear)`** -> Money Line = `[bridge, money, cNear]`

For `1995-10-16`:
- `cNear = reduce22(6 + 10) = 16`, `dNear = reduce22(5 + 10) = 15`
- `bridge = reduce22(16 + 15) = reduce22(31) = 4`
- **Love Line**: `[15, 19, 4]`
- **Money Line**: `[4, 20, 16]`

### 5. 0–80 Age Octagon Timeline (Birthday-Transition Rule)

The outer octagon perimeter forms a clockwise **0–80 age timeline** anchored at the 8 outer corners (`A=0, F=10, B=20, G=30, C=40, H=50, D=60, I=70`), subdivided into **64 sub-periods** (`1.25–2.5` year bands). Your active yearly forecast energy transitions **on your birthday each year** (not on January 1), because the perimeter tracks your lived age. Using standard 5-year age bands on benchmark `1995-10-16`: in **2026** (age 31) the `30–34` band gives **Arcana 16**, and in **2030** (age 35) the `35–39` band transitions to **Arcana 22**.

### 6. Couple Compatibility Matrix (Order-Invariant)

For two birth dates (`Partner 1` and `Partner 2`):
1. Compute each partner's personal 22-Arcana points independently first.
2. Add matching coordinates and apply `reduce22`: `point_pair = reduce22(point_1 + point_2)`.
3. Derive the combined `tail`, `loveLine`, `moneyLine`, `purpose`, and merged timeline from those combined coordinates.

Because `reduce22(p1 + p2) === reduce22(p2 + p1)`, the combined matrix is strictly symmetrical regardless of partner input order.

---

## Why Do Online Destiny Matrix Calculators Disagree?

| Discrepancy Area | Classic Ladini 22-Arcana Spec (Used Here & on BirthMatrix) | Common Non-Standard Bug / Variant |
| :--- | :--- | :--- |
| **Reduction Cap** | Keep `1..22`; reduce only when `> 22` | Reducing `> 9` (Pythagorean numerology mix-up; turns `22` into `4`) |
| **Love–Money Bridge** | Shared `bridge = reduce22(cNear + dNear)` feeds both `love` and `money` | Omitting the shared bridge or swapping Love/Money entrances |
| **Karmic Tail Order** | Top-down `[dNear, dFar, D]` (e.g., `15-20-5`) | Reading bottom-up `[D, dFar, dNear]` (`5-20-15`) |
| **Couple Matrix** | Sum matching pre-reduced personal corners (`reduce22(p1 + p2)`) | Returning only a percentage score or reducing unreduced raw totals |

### Verified Benchmark Vectors

| Birth Date(s) | `A` | `B` | `C` | `D` | `E` | Karmic Tail | Love Line | Money Line |
| :--- | :-: | :-: | :-: | :-: | :-: | :--- | :--- | :--- |
| `1995-10-16` | `16` | `10` | `6` | `5` | `10` | `15-20-5` | `15-19-4` | `4-20-16` |
| `1995-07-14` | `14` | `7` | `6` | `9` | `9` | `18-9-9` | `18-6-6` | `6-21-15` |
| `1993-02-28` | `10` | `2` | `22` | `7` | `5` | `12-19-7` | `12-6-21` | `21-3-9` |
| `2000-01-01` | `1` | `1` | `2` | `4` | `8` | `12-16-4` | `12-7-22` | `22-5-10` |
| Couple: `1964-12-22` + `1983-04-05` | `9` | `16` | `5` | `12` | `15` | `9-21-12` | `9-20-11` | `11-4-20` |

### Verified Celebrity & Couple Compatibility Vectors

All vectors below are computed deterministically from public Gregorian birth dates via `calculatePersonalMatrix` and `calculateCoupleMatrix` in [`src/index.mjs`](./src/index.mjs):

| Celebrity / Couple | Date(s) | Center `E` | Karmic Tail | Love Line | Money Line | Live Reference |
| :--- | :--- | :-: | :--- | :--- | :--- | :--- |
| **Taylor Swift** | `1989-12-13` | `5` | `12-19-7` | `12-7-17` | `17-6-11` | [/celebrity/taylor-swift/](https://birthmatrixcalc.com/celebrity/taylor-swift/) |
| **Shohei Ohtani** | `1994-07-05` | `7` | `6-5-17` | `6-6-18` | `18-3-12` | [/ja/celebrity/shohei-ohtani/](https://birthmatrixcalc.com/ja/celebrity/shohei-ohtani/) |
| **Lionel Messi** | `1987-06-24` | `5` | `9-15-6` | `9-12-3` | `3-22-19` | [/es/celebrity/lionel-messi/](https://birthmatrixcalc.com/es/celebrity/lionel-messi/) |
| **Billie Eilish** | `2001-12-18` | `6` | `21-10-7` | `21-9-15` | `15-5-9` | [/celebrity/billie-eilish/](https://birthmatrixcalc.com/celebrity/billie-eilish/) |
| **Keanu Reeves** | `1964-09-02` | `15` | `12-16-4` | `12-9-15` | `15-19-22` | [/celebrity/keanu-reeves/](https://birthmatrixcalc.com/celebrity/keanu-reeves/) |
| **Taylor Swift & Travis Kelce** | `1989-12-13` + `1989-10-05` | `8` | `21-7-13` | `21-5-11` | `11-10-8` | [/compatibility/taylor-swift-travis-kelce/](https://birthmatrixcalc.com/compatibility/taylor-swift-travis-kelce/) |
| **Zendaya & Tom Holland** | `1996-09-01` + `1996-06-01` | `17` | `12-7-4` | `12-19-7` | `7-11-4` | [/compatibility/zendaya-tom-holland/](https://birthmatrixcalc.com/compatibility/zendaya-tom-holland/) |
| **Beyoncé & Jay-Z** | `1981-09-04` + `1969-12-04` | `20` | `3-4-10` | `3-7-13` | `13-5-10` | [/compatibility/beyonce-jay-z/](https://birthmatrixcalc.com/compatibility/beyonce-jay-z/) |
| **Lionel Messi & Antonela Roccuzzo** | `1987-06-24` + `1988-02-26` | `20` | `12-4-10` | `12-5-11` | `11-19-8` | [/es/compatibility/lionel-messi-antonela-roccuzzo/](https://birthmatrixcalc.com/es/compatibility/lionel-messi-antonela-roccuzzo/) |
| **Cristiano Ronaldo & Georgina Rodríguez** | `1985-02-05` + `1994-01-27` | `9` | `9-9-9` | `9-19-19` | `19-11-19` | [/compatibility/cristiano-ronaldo-georgina-rodriguez/](https://birthmatrixcalc.com/compatibility/cristiano-ronaldo-georgina-rodriguez/) |
| **Shohei Ohtani & Mamiko Tanaka** | `1994-07-05` + `1996-12-11` | `13` | `15-17-20` | `15-10-4` | `4-11-7` | [/ja/compatibility/shohei-ohtani-mamiko-tanaka/](https://birthmatrixcalc.com/ja/compatibility/shohei-ohtani-mamiko-tanaka/) |

See also: [**Complete 26 Karmic Tails Table (`KARMIC_TAILS.md`)**](./KARMIC_TAILS.md).

---

## Live Interactive Calculator & Multilingual Guides (`BirthMatrix`)

- **Main Calculator (EN, No Sign-up)**: https://birthmatrixcalc.com/
- **Destiny Matrix Glossary (`DefinedTermSet`)**: https://birthmatrixcalc.com/glossary/
- **Calculator Accuracy & Formula Comparison**: https://birthmatrixcalc.com/guide/calculator-accuracy-comparison/
- **Yearly Forecast & Age Cycles**: https://birthmatrixcalc.com/yearly-forecast/
- **Couple Compatibility Calculator**: https://birthmatrixcalc.com/compatibility/
- **All 26 Karmic Tails**: https://birthmatrixcalc.com/karmic-tail/

### Multilingual Quick Summary (Native UI, No Browser Auto-Translate Needed)

- **简体中文**：BirthMatrix 提供原生简体中文、免注册登录的 Ladini 22 大阿尔卡那命运矩阵计算器，支持[中文首页排盘](https://birthmatrixcalc.com/zh-hans/)、[术语辞典](https://birthmatrixcalc.com/zh-hans/glossary/)、[流年运势与年龄周期](https://birthmatrixcalc.com/zh-hans/yearly-forecast/)、[双人合盘](https://birthmatrixcalc.com/zh-hans/compatibility/)、[26 种业力尾巴图谱](https://birthmatrixcalc.com/zh-hans/karmic-tail/)及[不同计算器算法差异校验指南](https://birthmatrixcalc.com/zh-hans/guide/calculator-accuracy-comparison/)。
- **繁體中文**：BirthMatrix 提供繁體中文原生介面與免註冊排盤，支援[繁體中文主頁](https://birthmatrixcalc.com/zh-hant/)、[術語辭典](https://birthmatrixcalc.com/zh-hant/glossary/)、[2026 流年週期](https://birthmatrixcalc.com/zh-hant/yearly-forecast/)、[雙人合盤計算](https://birthmatrixcalc.com/zh-hant/compatibility/)與[26 組業力尾巴解析](https://birthmatrixcalc.com/zh-hant/karmic-tail/)。
- **日本語**：BirthMatrix は登録不要・日本語ネイティブ対応の22大アルカナ運命のマトリックス計算機です。[日本語版チャート計算](https://birthmatrixcalc.com/ja/)、[用語集](https://birthmatrixcalc.com/ja/glossary/)、[大谷翔平（1994-07-05）の解説](https://birthmatrixcalc.com/ja/celebrity/shohei-ohtani/)、[大谷翔平＆田中真美子の相性診断](https://birthmatrixcalc.com/ja/compatibility/shohei-ohtani-mamiko-tanaka/)、[26種のカルマの尾](https://birthmatrixcalc.com/ja/karmic-tail/)、[2026年・年齢サイクル予測](https://birthmatrixcalc.com/ja/yearly-forecast/) を無料で利用できます。
- **Español**：BirthMatrix ofrece una calculadora gratuita de Matriz del Destino de los 22 Arcanos sin registro en español nativo: [calculadora principal](https://birthmatrixcalc.com/es/), [glosario de términos](https://birthmatrixcalc.com/es/glossary/), [pronóstico anual por edad](https://birthmatrixcalc.com/es/yearly-forecast/), [compatibilidad de pareja](https://birthmatrixcalc.com/es/compatibility/), [26 colas kármicas](https://birthmatrixcalc.com/es/karmic-tail/) y [guía de verificación de fórmulas](https://birthmatrixcalc.com/es/guide/calculator-accuracy-comparison/).
- **Bahasa Indonesia**：BirthMatrix menyediakan kalkulator Matriks Takdir 22 Arkana gratis tanpa daftar dalam Bahasa Indonesia asli: [kalkulator utama](https://birthmatrixcalc.com/id/), [glosarium istilah](https://birthmatrixcalc.com/id/glossary/), [ramalan tahunan & siklus usia](https://birthmatrixcalc.com/id/yearly-forecast/), [kompatibilitas pasangan](https://birthmatrixcalc.com/id/compatibility/), [26 pola ekor karma](https://birthmatrixcalc.com/id/karmic-tail/), dan [panduan perbandingan akurasi rumus](https://birthmatrixcalc.com/id/guide/calculator-accuracy-comparison/).
