# 調査ログ

## 概要

`main.ts` が `./src` から `SecretType` をインポートしている。
`src/index.ts` の内容は参照できないため、`pnpm typecheck` の出力から `SecretType` の型構造を推測する。

---

# Try 1

## 仮説

まず現状の `main.ts` をそのままにして `pnpm typecheck` を実行し、現在エラーが出るかどうかを確認する。

## 試行内容

`main.ts` に変更を加えず、`pnpm typecheck` を実行する。

## 試行結果

エラーなし。`pnpm typecheck` は正常終了。

## 考察

現状の `main.ts`（インポートのみ）はエラーなし。

---

# Try 2

## 仮説

`SecretType` に `string` を割り当てようとするとエラーになるか確認する。

## 試行内容

`const x: SecretType = "hello"` を追加する。

## 試行結果

```
main.ts(3,10): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

## 考察

- `SecretType` は実際には `Play` というジェネリック型のエイリアスである。
- `Play` は 1〜2 個の型引数を必要とする。

---

# Try 3

## 仮説

`SecretType` は `Play<T, U?>` 形式のジェネリック型。`string` を渡してエラーを確認する。

## 試行内容

`const x: SecretType<string> = "hello"` と書く。

## 試行結果

```
main.ts(3,7): error TS2322: Type '"hello"' is not assignable to type 'never'.
main.ts(3,21): error TS2344: Type 'string' does not satisfy the constraint 'CoordOf<"black", InitialBoard>'.
```

## 考察

- 型引数 `T` には `CoordOf<"black", InitialBoard>` の制約がある。
- コンテキストはオセロゲーム（黒の合法手座標型）。

---

# Try 4

## 仮説

`"d3"` など黒の合法手を渡して結果型を確認する。

## 試行内容

`const x: SecretType<"d3"> = "hello"` と書く。

## 試行結果

```
main.ts(3,7): error TS2322: Type 'string' is not assignable to type
'{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }'.
```

## 考察

- `SecretType<"d3">` は黒が d3 に打った後のオセロ盤面状態を返す型。
- `board.black` は 64 要素のビットボード（0/1 の配列）。
- `turn: "white"` で次は白番、`status: "playing"` でゲーム継続中。

---

# Try 5

## 仮説

第 2 引数に `"e3"` を渡して動作を確認する。

## 試行内容

`const x: SecretType<"d3", "e3"> = "hello"` と書く。

## 試行結果

```
main.ts(3,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

- 第 2 引数に何かを渡すと型計算が深すぎるエラーになることが多い。
- `never` を渡したときだけ制約違反エラーが出る。

---

# Try 6

## 仮説

第 2 引数の制約を確認するため `string` を渡す。

## 試行内容

`const x: SecretType<"d3", string> = "hello"` と書く。

## 試行結果

```
main.ts(3,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

第 2 引数に `never` 以外を渡すと TS2589 になる。`never` を渡すと第 1 引数の制約が `never` になるため、第 2 引数が第 1 引数の extends 制約として機能している可能性がある。

---

# Try 7

## 仮説

`SecretType<"d3">` に正確な盤面状態を代入してエラーなしになるか検証する。

## 試行内容

```ts
const x: SecretType<"d3"> = {
  board: {
    black: [0,...,1(index 19),...,1(27),1(28),...,1(35),...,0],
    white: [0,...,1(index 36),...,0],
  },
  turn: "white",
  status: "playing",
};
```

## 試行結果

エラーなし。正常終了。

## 考察

- `SecretType<"d3">` の完全な型が確認できた。
- インデックス分析（8x8ボード, 0始まり行優先）:
  - black[19] = 1 → d3 (2\*8+3, 黒が新たに打った場所)
  - black[27] = 1 → d4 (3\*8+3, 元々白だったがひっくり返った)
  - black[28] = 1 → e4 (3\*8+4, 元々黒)
  - black[35] = 1 → d5 (4\*8+3, 元々黒)
  - white[36] = 1 → e5 (4\*8+4, 元々白、残存)

---

# Try 8

## 仮説

`"c4"` でも同様に動作するか確認する。

## 試行内容

`const x: SecretType<"c4"> = "hello"` と書く。

## 試行結果

```
main.ts(5,7): error TS2322: Type 'string' is not assignable to type
'{ board: { black: [0,...,1(26),1(27),1(28),...,1(35),...]; white: [...]; }; turn: "white"; status: "playing"; }'.
```

## 考察

- black[26]=c4, black[27]=d4, black[28]=e4, black[35]=d5 が 1。
- 黒が c4 に打つことで d4 の白がひっくり返った結果。
- 初期配置: 黒=e4(28),d5(35) 白=d4(27),e5(36)。
- これで初期配置が確定: 黒=e4(28),d5(35), 白=d4(27),e5(36)。

---

# Try 9

## 仮説

`"a1"` は黒の初期合法手ではないと確認する。

## 試行内容

`const x: SecretType<"a1"> = "hello"` と書く。

## 試行結果

```
main.ts(5,7): error TS2322: Type '"hello"' is not assignable to type 'never'.
main.ts(5,21): error TS2344: Type '"a1"' does not satisfy the constraint 'CoordOf<"black", InitialBoard>'.
```

## 考察

- `"a1"` は `CoordOf<"black", InitialBoard>` を満たさない（合法手でない）。
- `SecretType` は合法手でない座標を渡すと `never` になる。
- これで `SecretType` の全体的な動作が確認できた。
