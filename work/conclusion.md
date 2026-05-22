# 結論: `SecretType` は型レベルオセロ（リバーシ）の `Play` 型

## 正体

```ts
import type { SecretType } from "./src";
```

の `SecretType` は、`./src` で定義されている `Play` というジェネリック型のエイリアス（おそらく `export type SecretType = Play`）。

## シグネチャ（推定）

```ts
type Play<
  Move extends LegalMoves<State>,           // 第1引数: 着手
  State extends GameState = InitialState    // 第2引数: 現局面（省略時は初期局面）
> = ApplyMove<State, Move>;                 // 戻り値: その手を打った後の新しい GameState
```

- **第1引数 `Move`** は `State` に依存して制約が変わる「動的合法手集合」型。
  - 初期局面では `"c4" | "d3" | "e6" | "f5"`（標準オセロの初手4種）。
  - 合法手がない局面では `"pass"` のみ。
- **第2引数 `State`** は `GameState` 制約付き、デフォルトは初期局面。
- 1〜2 引数を取るジェネリック (`error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.`)。

## `GameState` の形

```ts
type GameState = {
  board: {
    black: BitBoard;  // [0|1, 0|1, ... 0|1] の長さ64タプル
    white: BitBoard;  // 同上
  };
  turn: "black" | "white";
  status: "playing" | /* 他にも "finished" などの値があると思われる */;
};
```

### ビットボードのインデックス規約

- 長さ 64 の `0 | 1` タプル
- `index = row * 8 + col`
  - `row`: 0..7 が 1段..8段
  - `col`: 0..7 が a列..h列
- 例: `d3` → (row=2, col=3) → index 19、`e5` → (row=4, col=4) → index 36

### 初期配置

実験で得られた `Play<"d3">` の結果ボードから逆算した初期配置:

- 黒: `d5`, `e4`
- 白: `d4`, `e5`
- 手番: 黒

これは「標準オセロの初期配置」と同じ（座標系の取り方の違いで、よく図示される `d4/e5 = 白, d5/e4 = 黒` と一致）。

## 動作の検証

### Try 3: `Play<"d3">` (初期局面で黒が d3)

戻り値:
- 黒ビット: 19(d3), 27(d4), 28(e4), 35(d5) → 黒 = {d3, d4, d5, e4}
- 白ビット: 36(e5)
- `turn: "white"`、`status: "playing"`
- d3 を打ったことで縦に挟まれた d4 が裏返り、白が e5 のみになった ✓

### Try 5: `Play<"e3", Play<"d3">>` (d3 → e3)

戻り値:
- 黒ビット: 19(d3), 27(d4), 35(d5) → 黒 = {d3, d4, d5}
- 白ビット: e3, e4, e5（インデックスは省略表示）
- `turn: "black"`、`status: "playing"`
- 白の e3 で e4 が裏返り、白縦三連 ✓

オセロのルール（着手・裏返し・手番交代）が型レベルで正しく実装されていることを確認。

## まとめ

`SecretType` は **TypeScript の型システム上で実装されたオセロゲームエンジン** の中核型 `Play`。
`Play<Move, State>` は「現局面 `State` で `Move` を打った結果の新しい局面」を計算する純粋関数的な型。
`State` を省略すると標準オセロの初期局面から始まり、`Play<...>` を入れ子にすることで対局を進行できる。
合法手は局面ごとに自動計算されており、不正な手はコンパイルエラーになる。合法手がない局面では `"pass"` のみが許容される。
