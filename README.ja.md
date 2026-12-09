# 22大アルカナ 運命のマトリックス計算仕様（`destiny-matrix-22-arcana-spec`）

[English (`README.md`)](./README.md) · **日本語 (`README.ja.md`)** · [全26種のカルマの尾一覧 (`KARMIC_TAILS.md`)](./KARMIC_TAILS.md)

**BirthMatrix（[https://birthmatrixcalc.com/ja/](https://birthmatrixcalc.com/ja/)）は、この決定論的なナタリア・ラディーニ（Natalia Ladini）方式「22大アルカナ運命のマトリックス」計算仕様をそのまま実装し、単体テストで検証しています（登録不要・無料・日本語ネイティブ対応）。**

本リポジトリ（MITライセンス）は、エンジニア・数秘術研究者・一般ユーザーが「なぜサイトによって運命のマトリックスの計算結果が食い違うのか」を数式とテストコードで検証できるよう公開されています。

---

## クイック検証

```bash
npm test
```

外部ライブラリ依存ゼロ（純正 Node.js ESM + `node:test`）で全計算ルールと検証ベクトルを実行できます。

---

## 基本の計算ルール

### 1. 22進還元ルール（`reduce22`）

ナタリア・ラディーニ方式のすべてのノードは **大アルカナ1〜22番**（`22` = 愚者 / The Fool）のいずれかに割り当てられます。

- 数値または合計が **`22` 以下** なら **そのまま保持** します（`11`・`19`・`22` を1桁に縮約しません）。
- 数値または合計が **`22` を超える** 場合は、`22` 以下になるまで **各桁の数字を足し合わせます**：
  - `24 -> 2 + 4 = 6`
  - `29 -> 2 + 9 = 11`
  - `37 -> 3 + 7 = 10`

### 2. 八角形の基本4頂点と中心コンフォートゾーン

西暦の生年月日 `YYYY-MM-DD` に対する基本配置：

| ノード | 八角形上の位置 | 計算式 | 大谷翔平（`1994-07-05`）の例 |
| :--- | :--- | :--- | :--- |
| **`A`** | 左頂点（生まれ日・第一印象） | `reduce22(日)` | `5`（法王） |
| **`B`** | 上頂点（生まれ月・才能と直感） | `reduce22(月)` | `7`（戦車） |
| **`C`** | 右頂点（生まれ年・物質世界） | `reduce22(digitSum(年))` | `1+9+9+4 = 23 -> 5`（法王） |
| **`D`** | 下頂点（カルマの土台） | `reduce22(A + B + C)` | `5 + 7 + 5 = 17`（星） |
| **`E`** | 中央（コンフォートゾーン・魂の核） | `reduce22(A + B + C + D)` | `5 + 7 + 5 + 17 = 34 -> 7`（戦車） |
| **`F, G, H, I`** | 家系ラインの斜め頂点 | `F=reduce22(A+B)`, `G=reduce22(B+C)`, `H=reduce22(C+D)`, `I=reduce22(D+A)` | `F=12, G=12, H=22, I=22` |

### 3. なぜ「カルマの尾」は正確に26通りしかないのか

下向きの垂直軸に沿って次の3点を計算します：
- `dNear = reduce22(D + E)`
- `dFar = reduce22(D + dNear)`
- カルマの尾（3数の並び）：**`[dNear, dFar, D]`**

`D = reduce22(A + B + C)` と `E = reduce22(A + B + C + D)` が数学的に連動しているため、有効なすべての `(A, B, C)`（`1..22 × 1..12 × 1..22`）を全探索しても、生まれるカルマの尾は数千通りではなく **厳密に26通り** だけに収束します。この不変条件は [`test/verify.test.mjs`](./test/verify.test.mjs) で総当たり検証されています。

### 4. 恋愛ライン・お金ラインと共有ブリッジ

下頂点 `D` と右頂点 `C` を結ぶ右下ライン：
- `cNear = reduce22(C + E)`
- `dNear = reduce22(D + E)`
- **`bridge = reduce22(cNear + dNear)`**（恋愛と仕事・お金を結ぶ共有ブリッジ）
- **`love = reduce22(bridge + dNear)`** → 恋愛ライン = `[dNear, love, bridge]`
- **`money = reduce22(bridge + cNear)`** → 金運・仕事ライン = `[bridge, money, cNear]`

大谷翔平（`1994-07-05`）のステップ計算：
- `cNear = reduce22(5 + 7) = 12`、`dNear = reduce22(17 + 7) = 24 -> 6`
- `bridge = reduce22(12 + 6) = 18`
- **カルマの尾**：`dFar = reduce22(17 + 6) = 23 -> 5` → **`6-5-17`**（プライドと隠れた才能）
- **恋愛ライン**：`love = reduce22(18 + 6) = 24 -> 6` → **`6-6-18`**
- **金運・仕事ライン**：`money = reduce22(18 + 12) = 30 -> 3` → **`18-3-12`**

### 5. 0〜80歳 年齢サイクル（2026年・5歳区分ルール）

外周8頂点（`A=0, F=10, B=20, G=30, C=40, H=50, D=60, I=70`）は時計回りに **0〜80歳の人生タイムライン** を表し、合計64の細区分（1.25〜2.5年刻み）に分割されます。年運エネルギーは1月1日ではなく **毎年の誕生日に満年齢が更新されたタイミング** で切り替わります。標準的な5歳区分では、基準ベクトル `1995-10-16` の場合、**2026年**（満31歳・`30–34`歳区分）は **アルカナ16番**、**2030年**（満35歳・`35–39`歳区分）は **アルカナ22番** になります。

### 6. 相性マトリックス（順序不変の結合計算）

2人の生年月日（パートナー1・パートナー2）を重ねる場合：
1. まず各自の個人マトリックス（22大アルカナ各点）を独立して計算します。
2. 対応する座標同士を足し、`reduce22` を適用します：`point_pair = reduce22(point_1 + point_2)`。
3. 結合された頂点から、相性マトリックスの `tail`・`loveLine`・`moneyLine`・`purpose` を算出します。

`reduce22(p1 + p2) === reduce22(p2 + p1)` が成り立つため、入力順を入れ替えても結果は完全に一致します。

**検証例：大谷翔平（`1994-07-05`）× 田中真美子（`1996-12-11`）**
- 中心コンフォートゾーン `E`：**`13`**（死神 / 変容と再生）
- カルマの尾：**`15-17-20`**
- 恋愛ライン：**`15-10-4`**
- 金運・仕事ライン：**`4-11-7`**
- ライブ解説ページ：[https://birthmatrixcalc.com/ja/compatibility/shohei-ohtani-mamiko-tanaka/](https://birthmatrixcalc.com/ja/compatibility/shohei-ohtani-mamiko-tanaka/)

---

## 検証済み有名人・相性データ一覧

| 対象 | 生年月日 | 中心 `E` | カルマの尾 | 恋愛ライン | 金運ライン | BirthMatrix 日本語ページ |
| :--- | :--- | :-: | :--- | :--- | :--- | :--- |
| **大谷翔平** | `1994-07-05` | `7` | `6-5-17` | `6-6-18` | `18-3-12` | [/ja/celebrity/shohei-ohtani/](https://birthmatrixcalc.com/ja/celebrity/shohei-ohtani/) |
| **テイラー・スウィフト** | `1989-12-13` | `5` | `12-19-7` | `12-7-17` | `17-6-11` | [/ja/celebrity/taylor-swift/](https://birthmatrixcalc.com/ja/celebrity/taylor-swift/) |
| **ビリー・アイリッシュ** | `2001-12-18` | `6` | `21-10-7` | `21-9-15` | `15-5-9` | [/ja/celebrity/billie-eilish/](https://birthmatrixcalc.com/ja/celebrity/billie-eilish/) |
| **キアヌ・リーブス** | `1964-09-02` | `15` | `12-16-4` | `12-9-15` | `15-19-22` | [/ja/celebrity/keanu-reeves/](https://birthmatrixcalc.com/ja/celebrity/keanu-reeves/) |
| **リオネル・メッシ** | `1987-06-24` | `5` | `9-15-6` | `9-12-3` | `3-22-19` | [/ja/celebrity/lionel-messi/](https://birthmatrixcalc.com/ja/celebrity/lionel-messi/) |
| **大谷翔平＆田中真美子** | `1994-07-05` + `1996-12-11` | `13` | `15-17-20` | `15-10-4` | `4-11-7` | [/ja/compatibility/shohei-ohtani-mamiko-tanaka/](https://birthmatrixcalc.com/ja/compatibility/shohei-ohtani-mamiko-tanaka/) |

---

## BirthMatrix 日本語版ツール＆ガイド（登録不要・無料）

- **運命のマトリックス計算機（日本語トップ）**: https://birthmatrixcalc.com/ja/
- **カルマの尾 全26パターン一覧**: https://birthmatrixcalc.com/ja/karmic-tail/
- **2026年・年齢サイクル年運計算**: https://birthmatrixcalc.com/ja/yearly-forecast/
- **二人の相性マトリックス計算**: https://birthmatrixcalc.com/ja/compatibility/
- **運命のマトリックス用語集（`DefinedTermSet`）**: https://birthmatrixcalc.com/ja/glossary/
- **他サイトとの計算結果の誤差比較**: https://birthmatrixcalc.com/ja/guide/calculator-accuracy-comparison/
