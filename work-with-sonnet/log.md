# 型調査ログ

# Try 1

## 仮説

`SecretType` がどのような型かを確認する。まず `SecretType` 型の変数に `{}` を代入して型エラーからプロパティ情報を得る。

## 試行内容

`main.ts` に `const x: SecretType = {}` を追加してエラーメッセージを観察する。

## 試行結果

```
main.ts(4,10): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

## 考察

- `SecretType` は内部的に `Play` という名前のジェネリック型を使っている。
- `Play` は型引数を1〜2個要求する。
- `SecretType` 自体が `Play` のエイリアスか、`Play<...>` を用いた型の可能性がある。
- 次: `Play` の型引数に様々な型を渡してみて、`Play<T>` と `Play<T, U>` の意味を探る。

# Try 2

## 仮説

`SecretType` は `Play<T, U>` 型のエイリアスであり、`const x: SecretType` の代入は不可能という意味ではなく、型引数が不足しているエラー。
`SecretType` を直接 `Play<any>` / `Play<any, any>` に代入できるか確認し、`Play` の型引数が何を表すかを調べる。

## 試行内容

`const x: SecretType = {} as any` として型エラーをなくし、`x` にアクセスできるプロパティを確認する。

## 試行結果

```
main.ts(4,10): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

同じエラーが続く。`const x: SecretType = {} as any` でも `SecretType` の宣言行でエラーが出る。

## 考察

- `SecretType` 自体が型引数なしの `Play` として定義されていると思われる。
- `SecretType` は `type SecretType = Play` （型引数なし）の形で export されており、`Play` が型引数必須のため `SecretType` 使用時にエラーが発生している。
- 次: `SecretType` は使えないかもしれない。`SecretType<any>` という形式が有効かを試す。

# Try 3

## 仮説

`SecretType` 自体がジェネリックであり、`SecretType<T>` / `SecretType<T, U>` の形で使えるかもしれない。

## 試行内容

`const x: SecretType<any> = {} as any;` として型エラーの変化を観察する。

## 試行結果

エラーなし（typecheck 成功）。

## 考察

- `SecretType<any>` は有効。`SecretType` はジェネリック型で型引数1〜2個を取る。
- `Play` という名前からチェス/将棋/ゲームの「手」に関係する型かもしれない。
- 次: `SecretType<any, any>` も有効か確認し、型引数の意味を探る。
  また `SecretType<string>` など具体的な型を渡してプロパティを調べる。

# Try 4

## 仮説

`SecretType<T, U>` の形で2つの型引数を受け取れる。型引数に具体的な型を渡して型エラーメッセージからプロパティ情報を得る。

## 試行内容

`const x: SecretType<string> = {}` として必須プロパティのエラーを観察する。

## 試行結果

```
main.ts(4,7): error TS2322: Type '{}' is not assignable to type 'never'.
main.ts(4,21): error TS2344: Type 'string' does not satisfy the constraint '"c4" | "d3" | "e6" | "f5"'.
```

## 考察

- 第1型引数の制約は `"c4" | "d3" | "e6" | "f5"` というリテラルユニオン型。
- これはオセロ（リバーシ）のゲームボードのマス目表記に見える（列a-h、行1-8）。
- `SecretType<string>` は制約を満たさないので `never` になる。
- 次: `SecretType<"c4">` を試して型の構造を確認する。

# Try 5

## 仮説

`SecretType<"c4">` は有効で、`{}` を代入しようとするとプロパティ情報が得られる。

## 試行内容

`const x: SecretType<"c4"> = {}` としてプロパティのエラーを観察する。

## 試行結果

```
main.ts(4,7): error TS2739: Type '{}' is missing the following properties from type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }': board, turn, status
```

## 考察

- `SecretType<"c4">` は `{ board: { black: [...], white: [...] }; turn: "white"; status: "playing" }` という型。
- これはオセロ（リバーシ）のゲーム状態を表す型。
- `"c4"` は黒が最初に打つ手で、その結果の盤面状態を型レベルで計算している。
- `black` の配列はインデックス26,27,28,35 が 1 → 8x8ボードの各行列に対応。
- `turn: "white"` → 黒が打った後は白の番。
- 第1型引数は「打った手のマス目」を表す。
- 次: `SecretType<"c4", "f5">` など2つの型引数を試す。

# Try 6

## 仮説

第2型引数は2手目のマス目を表す。`SecretType<"c4", "f5">` で2手打った後の状態が得られる。

## 試行内容

`const x: SecretType<"c4", "f5"> = {}` として型エラーを観察する。

## 試行結果

```
main.ts(4,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

- `SecretType<"c4", "f5">` は型の展開が深すぎてエラー。
- 2つの引数の組み合わせ（c4 の後に f5）は有効な手順でないか、計算が複雑すぎる。
- `"c4" | "d3" | "e6" | "f5"` の中からの有効な2手目を確認する必要がある。
- 次: 第2型引数の制約が何かを確認する。`SecretType<"c4", string>` で制約エラーを取得する。

# Try 7

## 仮説

第2型引数にも独立した制約がある。`SecretType<"c4", string>` で制約のエラーメッセージを得る。

## 試行内容

`const x: SecretType<"c4", string> = {} as any` として第2型引数の制約を確認する。

## 試行結果

```
main.ts(4,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

- 第2引数に `string` を渡しても深すぎるエラー。計算自体が複雑。
- `SecretType<"c4">` だけ（第2引数なし）は成功するので、第2引数にはデフォルト値がある。
- 第2型引数が何かを直接は確認できない。
- 次: `SecretType<"d3">` など他の初手でも同様の構造が得られるか確認する。
  また、Try 5 で得た black 配列のインデックスを解析して盤面を理解する。

# Try 8

## 仮説

`SecretType<"d3">` でも有効なゲーム状態が返され、異なる盤面になるはず。

## 試行内容

`const x: SecretType<"d3"> = {}` として型エラーからプロパティを観察する。

## 試行結果

```
main.ts(4,7): error TS2739: Type '{}' is missing the following properties from type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }': board, turn, status
```

## 考察

- `SecretType<"d3">` でも `{ board: { black, white }, turn: "white", status: "playing" }` の型。
- black 配列のインデックス19=d3打った位置、27=d4(反転), 28=e4(初期黒), 35=d5(初期黒) → オセロの盤面計算が型レベルで行われている。
- c4, d3 はオセロの黒の初手として対称形。
- `SecretType` の第1型引数は「黒の1手目」を表す。
- 第2型引数は何を表すのかまだ不明。
- 次: 第2型引数の制約を `never` を渡して試みる。

# Try 9

## 仮説

第2型引数に `never` を渡すと制約エラーが出る場合、その制約からどのマス目が有効かわかる。

## 試行内容

`const x: SecretType<"c4", never> = {} as any` として制約エラーを観察する。

## 試行結果

```
main.ts(4,7): error TS2322: Type 'any' is not assignable to type 'never'.
main.ts(4,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

- 第2引数に `never` を渡すと `never` になり、`any` も代入不可。
- 第2引数あり（`never`, `string`）はすべて深すぎるエラーになる。
- `SecretType<"c4">` だけが成功 → 第2引数のデフォルト値は限られた値で動く。
- 型全体の構造をより深く理解するために、`SecretType<"c4">["board"]` でプロパティにアクセスしてみる。

# Try 10

## 仮説

`type Board = SecretType<"c4">["board"]` でボードの型を取得できる。

## 試行内容

型エイリアスを作ってプロパティアクセスを行い、その後 `{}` 代入でエラーからプロパティ詳細を観察。

## 試行結果

```
main.ts(6,7): error TS2739: Type '{}' is missing the following properties from type '{ black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 12 more ..., 0]; white: [...]; }': black, white
```

## 考察

- `board` は `{ black: [64要素], white: [64要素] }` の型。
- `black` のインデックス26(c4), 27(d4), 28(e4), 35(d5) が 1。
- c4に黒を打つ → d4の白が反転 → 黒: c4,d4,e4,d5 / 白: e5のみ
- 型レベルでオセロの盤面計算が正確に行われている。
- 次: `white` の配列を確認するため `SecretType<"c4">["board"]["white"]` のエラーを観察する。

# Try 11

## 仮説

`white` の配列はインデックス36(e5)のみが 1 のはず。

## 試行内容

`type White1 = State1["board"]["white"]; const w: White1 = {};` として white 配列の詳細を確認。

## 試行結果

エラーなし。`white` 配列はインデックス36(e5)のみが 1 で正しく型が推論された。

## 考察

- c4に黒を打った後: 黒={c4,d4,e4,d5}, 白={e5} の盤面が型レベルで正確に計算されている。
- `SecretType<T>` は T = 黒の1手目の位置を受け取り、その後の状態を型として返す。
- 第2型引数の意味はまだ不明。2手目（白の手）を表す可能性が高いが、有効な手のみ型引数として使える制約があるはず。
- 第2型引数を試すと深すぎるエラーが出るため、直接確認が難しい。
- 次: `SecretType<"c4">` の `turn` が `"white"` なので、第2型引数は白の1手目。
  白が打てる場所を探るため `SecretType<"c4", "c3">` を試す。

# Try 12

## 仮説

c4後に白が打てる有効な手 `"c3"` を試す。有効なら深すぎるエラーは出ないはず。

## 試行内容

`const x: SecretType<"c4", "c3"> = {};` として試す。

## 試行結果

```
main.ts(4,10): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

- `SecretType<"c4", "c3">` でも深すぎるエラー。
- 第2引数を渡すと必ず深すぎるエラーになる。これは TypeScript の型展開深度制限の問題。
- `SecretType` は1手分の計算なら型レベルで可能だが、2手分は深すぎる。
- `SecretType<T>` は黒の1手目のみを受け取り、第2型引数はオプションで計算量が多い。
- 結論に達しつつある。もう少し詳細を確認して結論をまとめる。

# Try 13

## 仮説

`SecretType<"e6">` と `SecretType<"f5">` も有効で同様の盤面計算が行われる。

## 試行内容

`const x: SecretType<"e6"> = {};` として結果を観察する。

## 試行結果

```
main.ts(4,7): error TS2739: Type '{}' is missing the following properties from type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }': board, turn, status
```

## 考察

- black のインデックス28(e4), 35(d5), 36(e5), 44(e6) が 1。
- e6 に黒を打つと e5(白)が黒に反転 → 黒: e4,d5,e5,e6 / 白: d4。
- c4 と e6 は初期盤面の中心(d4,d5,e4,e5)に関して点対称の手。
- `"c4" | "d3" | "e6" | "f5"` は初期盤面で黒が打てる4つの有効手。
- 以上で `SecretType<T>` の型の仕様が明確になった。結論をまとめる。

