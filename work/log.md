# SecretType 型調査ログ

`./src` からエクスポートされている `SecretType` の正体を特定する。

---

# Try 1

## 仮説

`SecretType` の正体を typecheck エラーから知るため、不可能な代入を行ってエラーメッセージから型を推測する。
まずは `never` を代入し、`SecretType` が何にも代入できる型（= `never` 以外なら受け入れる）かを試す。
ベースラインとして、まず `pnpm typecheck` が現状通るかを確認する。

## 試行内容

`main.ts` に `const x: SecretType = null as any;` を追加し、`SecretType` 自体が型として読み込めるかを確認。

## 試行結果

```
main.ts(4,10): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
main.ts(5,15): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

## 考察

大きな発見:

- `SecretType` の実体は `Play` という名前のジェネリック型のエイリアスらしい
- `Play` は最小1個・最大2個の型引数を取る
- つまり `SecretType` = `Play` または `SecretType = Play<...>` ではなく、`SecretType` がそのまま `Play` を指している（=`export type SecretType = Play`）と思われる
- 次は `Play` に型引数を渡してみる。まず1引数で何でも入るか確認したい。

---

# Try 2

## 仮説

`Play` は 1〜2 引数のジェネリック。1個渡してエラーがどう変わるか観察する。
任意の型 `unknown` を入れてみて、追加の制約（extends）があるかを確かめる。

## 試行内容

`main.ts` を `type _Check = SecretType<unknown>;` の形に変更し、引数1個の場合のエラーメッセージを見る。

## 試行結果

```
main.ts(4,27): error TS2344: Type 'unknown' does not satisfy the constraint '"c4" | "d3" | "e6" | "f5"'.
main.ts(5,16): error TS2589: Type instantiation is excessively deep and possibly infinite.
main.ts(5,36): error TS2344: Type 'unknown' does not satisfy the constraint 'GameState'.
```

## 考察

決定的な手がかり。これは **オセロ（リバーシ）** の型レベル実装である:

- 第1引数の制約 `"c4" | "d3" | "e6" | "f5"` はオセロで初手の黒が打てる4マスと完全一致
- 第2引数の制約は `GameState` 型（ゲーム状態を表す）
- 1引数版でも TS2589（再帰深すぎ）が出る → 型レベルでゲーム進行を計算している
- `Play<手, 状態>` で「ある状態でその手を打ったあとの新しい状態」を返すと推測される
- 第2引数を省略すると「初期状態から打つ」モードか、デフォルト値（初期局面）が設定されているはず

次は:

- 第2引数のデフォルトを使い、第1引数だけで `Play<"c4">` などを試して結果型を観察したい
- `GameState` の具体形を知るため、 `Play<"d3">` の戻り値型を hover ではなく代入エラーで漏らしたい

---

# Try 3

## 仮説

`Play<"d3">`（第2引数デフォルト）の戻り値型を、代入互換性エラー経由で漏出させる。
`type R = Play<"d3">;` を作り、それを `never` に代入しようとすればエラーメッセージに型情報が出る。

## 試行内容

```ts
type R = SecretType<"d3">;
const r: never = null as unknown as R;
```

## 試行結果

```
main.ts(5,7): error TS2322: Type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }' is not assignable to type 'never'.
```

## 考察

オセロ仕様がほぼ完全に判明:

- `GameState` = `{ board: { black: 64長タプル<0|1>; white: 64長タプル<0|1> }; turn: "black" | "white"; status: "playing" | ... }`
- `Play<"d3">` を呼ぶと、初期局面（黒: d4, e5 / 白: d5, e4）に黒が d3 を打って白の e4 を裏返した状態が返る
  - 表示の black ビット位置（インデックス19, 27, 28, 35）は d3, d4, e4, e5 に対応（行\*8+列, a-h=0-7, 1-8=0-7）
    - d3 = (row=2, col=3) → 2\*8+3 = 19 ✓
    - d4 = (row=3, col=3) → 3\*8+3 = 27 ✓
    - e4 = (row=3, col=4) → 3\*8+4 = 28 ✓
    - e5 = (row=4, col=4) → 4\*8+4 = 36 だが、表示は 35... 待った、行・列のオリジンを再検証
  - 標準オセロ初期: d4, e5 が白、d5, e4 が黒（または逆）。ここでは黒が d3 を打ったあと黒石が {d3, d4, e4, e5} になっている
  - インデックス 19(d3), 27(d4), 28(e4), 35(d5) と読むと d5 が黒に。これは「d3 を打って e4 を裏返した」結果と矛盾
  - 実は「黒が d3 → 白の d4 を裏返す」初期配置（黒: d5,e4 / 白: d4,e5）なら結果は黒: {d3,d4,d5,e4}, 白: {e5} となり、行\*8+col で d3=19, d4=27, d5=35, e4=28 → 表示一致！
- つまりこの実装の初期配置は: 黒 = {d5, e4}, 白 = {d4, e5}
- ビット位置 = row \* 8 + col（a列=0..h列=7、1行=0..8行=7）

`turn: "white"` も整合（黒の次は白）。

これでオセロの型レベル実装であることが確定。`SecretType = Play` のシグネチャ:

```ts
type Play<Move extends "c4" | "d3" | "e6" | "f5", State extends GameState = InitialState> = ...
```

結論を出せる段階に達した。

---

# Try 4 (確認)

## 仮説

`status` が `"playing"` 以外（例: `"finished"` / `"win"` / `"draw"`）を取りうるか確認したい。
`status: "finished"` を渡したオブジェクトを `GameState` に代入してみる。

## 試行内容

`type S = GameState` は直接取れないが、第2引数の制約として `GameState` が使われているので、無理な値を入れて制約違反のメッセージから内訳を出す。

```ts
type R2 = SecretType<"d3", { board: { black: []; white: [] }; turn: "black"; status: "foo" }>;
```

## 試行結果

```
main.ts(5,3): error TS2344: Type '"d3"' does not satisfy the constraint '"pass"'.
```

## 考察

非常に重要な発見:

- 第1引数 Move の制約は **第2引数 State に依存して変化** している
- 空ボード + 黒手番 では合法手なし → 制約が `"pass"` のみになった
- 初期局面（State 省略時のデフォルト）では `"c4" | "d3" | "e6" | "f5"`（標準オセロ初期合法手）

つまり `Play<Move, State>` のシグネチャは:

```ts
type Play<
  State extends GameState = InitialState, // 内部的にはこちらが先かも
  Move extends LegalMoves<State> | "pass" = LegalMoves<State> | "pass",
> = NextState<State, Move>;
```

実際の引数順は `Play<Move, State>` だが、制約計算で State を参照している（TS は循環的に解ける）。

`"pass"` の存在から、パス（合法手がないとき）の処理も含まれていることが分かる。

---

# Try 5

## 仮説

合法手が出た状態で、不正な手（例: "a1"）を渡して、合法手集合の全体を制約エラーから取り出す。
さらに、複数手を連鎖させて Play<手2, Play<手1>> の戻り値を見て、ゲーム進行を確認する。

## 試行内容

```ts
// 初期局面の合法手を確認 → 既知だが念のため
type R3 = SecretType<"a1">;
// 連鎖
type R4 = SecretType<"e3", SecretType<"d3">>;
const r4: never = null as unknown as R4;
```

## 試行結果

```
main.ts(6,7): error TS2322: Type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "black"; status: "playing"; }' is not assignable to type 'never'.
```

## 考察

- `Play` を連鎖できる: `Play<手2, Play<手1>>` 形式
- d3 (黒) → e3 (白) の結果:
  - 黒ビット: 19(d3), 27(d4), 35(d5) ← e3 で d4 が裏返されたが、d4 はまだ黒？
  - 再度位置検証: row\*8+col (row=0..7=1..8段、col=0..7=a..h)
    - d3 = (row=2, col=3) = 19 ✓
    - d4 = (row=3, col=3) = 27 ✓
    - d5 = (row=4, col=3) = 35 ✓
  - e3 (白の手) が裏返すのは縦・横・斜めに挟まれた黒石。Try3 後の盤は黒 {d3, d4, d5, e4}, 白 {e5}
  - e3 を白が打つと、e3→e4→e5 で黒のe4が挟まれて白に裏返る
  - 結果: 黒 {d3, d4, d5}, 白 {e3, e4, e5} → 表示の黒ビット {19, 27, 35} と完全一致 ✓
- `turn: "black"` ✓（白が打ったので次は黒）

オセロ仕様が完全に確定。結論を書く。
