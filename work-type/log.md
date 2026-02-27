# TypeScript型調査ログ

# Try 1

## 仮説

`SecretType` がどのような型かを調べる。まず `SecretType` を変数に代入してみて、型エラーメッセージから型の形状を把握する。

## 試行内容

`SecretType` 型の変数を宣言し、型エラーを意図的に起こして型情報を確認する。

## 試行結果

```
main.ts(5,11): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

## 考察

`SecretType` は `Play` という generic型のエイリアスか何かであることが分かった。
`Play<T1, T2?>` のような形を持つ。
次は `Play` 型に型引数を渡してみて、どのような型になるかを調べる。

# Try 2

## 仮説

`SecretType` = `Play<...>` のような型エイリアスで、`Play` は1〜2つの型引数を取る。
`SecretType` 自体はエクスポートされた型エイリアスかもしれないが、展開すると `Play<something>` になる。
まず `SecretType` に `number` を代入してエラーを確認し、型の形状を把握する。

## 試行内容

`const _y: SecretType = 1;` のように primitive を代入して、型エラーから SecretType の実際の型を確認する。

## 試行結果

```
main.ts(5,11): error TS2707: Generic type 'Play' requires between 1 and 2 type arguments.
```

`_y: SecretType` でも同じエラーが出た。行番号が 5 なので `SecretType` そのものが `Play` 型として解釈されている。

## 考察

`SecretType` = `Play`（型エイリアス）であり、型引数なしで使うとエラーになる。
つまり `SecretType<T>` や `SecretType<T, U?>` として使う型のようだ。
次は `SecretType<string>` として使ってみる。

# Try 3

## 仮説

`SecretType` は `Play<T, U?>` という generic型エイリアスそのものである。
`SecretType<string>` として使えるか確認する。

## 試行内容

`type _A = SecretType<string>` として型引数を1つ渡してみる。

## 試行結果

```
main.ts(5,22): error TS2344: Type 'string' does not satisfy the constraint '"c4" | "d3" | "e6" | "f5"'.
```

## 考察

`SecretType<T>` の第1型引数は `"c4" | "d3" | "e6" | "f5"` という制約を持つ。
これはチェスの座標のようなリテラル型の union。
次は `SecretType<"c4">` として正しい型引数を渡して第2引数も調べる。

# Try 4

## 仮説

`SecretType<"c4">` とすると第1引数は正しいはず。第2引数の制約も調べる。

## 試行内容

`type _A = SecretType<"c4">` として使ってみる。エラーがなければ第2引数を試す。

## 試行結果

エラーなし。`SecretType<"c4">` は有効。

## 考察

第1引数として `"c4"` は正しい。次は第2引数の制約を調べる。

# Try 5

## 仮説

`SecretType<T, U?>` の第2引数にも制約があるはず。`SecretType<"c4", string>` を試して制約を確認する。

## 試行内容

`type _A = SecretType<"c4", string>` として使ってみて、第2引数の制約エラーを確認する。

## 試行結果

```
main.ts(5,11): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

`string` を渡すと無限再帰になる。第2引数にも具体的なリテラル型が必要。
次は `number` や他の型を試して、第2引数の制約エラーを出させる。

# Try 6

## 仮説

第2引数の制約エラーを `TS2344` で確認したい。`number` を渡してみる。

## 試行内容

`type _A = SecretType<"c4", number>` として使ってみる。

## 試行結果

```
main.ts(5,11): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

`number` でも無限再帰エラー。第2引数には具体的なリテラル型が必要そう。
第2引数は別のアプローチで調べる必要がある。
`SecretType<"c4">` が正しいとわかったので、その型の値に何かを代入してエラーから構造を確認する。

# Try 7

## 仮説

`SecretType<"c4">` 型の変数に `{}` や `null` などを代入してエラーから型の構造（オブジェクト形状）を確認できる。

## 試行内容

`const _v: SecretType<"c4"> = null;` として null を代入してエラーを確認する。

## 試行結果

```
main.ts(5,7): error TS2322: Type 'null' is not assignable to type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }'.
```

## 考察

`SecretType<"c4">` はオセロ/リバーシのゲーム状態！

- `board.black`: 64要素のタプル（0 or 1）
- `board.white`: 64要素のタプル（0 or 1）
- `turn: "white"`（白の手番）
- `status: "playing"`

`"c4"` は黒が指した手（c列、4行）で、その結果の状態が計算されている。
オセロの初期配置後に黒が c4 に打った状態のようだ。
次は他の手（`"d3"`, `"e6"`, `"f5"`）の状態も確認し、第2引数の意味を調べる。

# Try 8

## 仮説

第2引数はゲームの状態（盤面状態）を表す型かもしれない。
`SecretType<"c4", "c4">` など試して第2引数の制約を把握する。

## 試行内容

`type _A = SecretType<"c4", "c4">` として試す。

## 試行結果

```
main.ts(5,11): error TS2589: Type instantiation is excessively deep and possibly infinite.
```

## 考察

`"c4"` を第2引数にしても無限再帰エラー。
第2引数はボード状態（タプル型など）を受け取るのかもしれない。
`SecretType<"c4">` が正常動作するということは、第2引数にはデフォルト値があるか、
あるいは第2引数は制約のある型引数で初期盤面（初期状態タプル）を渡す必要がある。

次は `SecretType<"c4">` が返す型のボード情報を確認するため、
`SecretType<"d3">` など別の初手でどんな盤面になるかを確認する。

# Try 9

## 仮説

`SecretType<"d3">` は黒が d3 に打った後の盤面状態を表す。
エラーメッセージから盤面の配列を読み取ることができる。

## 試行内容

`const _v: SecretType<"d3"> = null;` として null を代入してエラーから d3 の盤面を確認する。

## 試行結果

```
main.ts(5,7): error TS2322: Type 'null' is not assignable to type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "white"; status: "playing"; }'.
```

## 考察

`d3` も有効。`SecretType<T>` は黒の初手を渡してその後の盤面を計算する型のようだ。

- `turn: "white"` は黒が打った後に白の手番になる
- `status: "playing"` は対局中

次は第2引数の役割を理解するため、`SecretType<"c4">` の結果をもとに白番の手 `"d3"` を渡せるかを試す。
複数手のシミュレーションができるか確認するため、入れ子のような使い方を試す。

# Try 10

## 仮説

`Play<T, State>` で T は打つ手、State は現在の盤面状態。
`SecretType<"c4">` は黒初手。白の次の手として `SecretType<"d3", SecretType<"c4">>` のような使い方ができるかもしれない。
ただし `SecretType<"d3">` は「初期状態からd3」なので別物の可能性もある。
まず変数宣言を通じて第2引数に `SecretType<"c4">` を渡してみる。

## 試行内容

`type _B = SecretType<"d3", SecretType<"c4">>` として試す（但し第2引数の制約に引っかかるかもしれない）。

## 試行結果

```
main.ts(5,22): error TS2344: Type '"d3"' does not satisfy the constraint '"c3" | "c5" | "e3"'.
```

## 考察

`SecretType<"c4">` の後、白が打てる手は `"c3" | "c5" | "e3"` の3つのみ。
これはオセロのゲームロジックが型システムで実装されている！
`Play<T, State>` で T は現在の手番で打てる手（制約あり）、State は現在の状態。
次は `SecretType<"c3", SecretType<"c4">>` として白が c3 に打った場合の状態を確認する。

# Try 11

## 仮説

`SecretType<"c3", SecretType<"c4">>` は黒 c4 → 白 c3 の2手後の状態。
エラーなく成立するはず。

## 試行内容

`const _v: SecretType<"c3", SecretType<"c4">> = null;` として null を代入して型を確認する。

## 試行結果

```
main.ts(5,7): error TS2322: Type 'null' is not assignable to type '{ board: { black: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ... 14 more ..., 0]; white: [...]; }; turn: "black"; status: "playing"; }'.
```

## 考察

`SecretType<"c3", SecretType<"c4">>` = 黒c4 → 白c3 後の状態

- `turn: "black"` に変わった（白が打った後は黒の手番）
- black の位置: インデックス 26, 28, 35 に 1 → インデックス26=行3・列2(c3)?, 28=行3・列4(e3)?, 35=行4・列3(d4)?
- 型システムでオセロゲームを完全にシミュレートしている！

これで `SecretType` の正体がわかった。TypeScript の型システムでオセロ（Reversi）のゲームを実装した型で、`Play<T, State>` として：

- 第1型引数 `T`: 打つ手（`"c4"` など）の制約は現在の盤面で打てる有効手の union
- 第2型引数 `State`: 現在のゲーム状態（省略時は初期状態）
- 返却型: 手を打った後のゲーム状態（board.black, board.white, turn, status）

結論を書く。
