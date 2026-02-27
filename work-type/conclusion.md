# 結論: SecretType の正体

## 概要

`SecretType` は TypeScript の型システムを使ってオセロ（Reversi）ゲームを実装した型 `Play<T, State>` のエイリアスである。

## 型シグネチャ

```typescript
type Play<
  T extends ValidMoves<State>,  // 現在の盤面で打てる有効手
  State = InitialState           // 現在のゲーム状態（省略時は初期状態）
>
```

## 型引数

### 第1引数 `T`

- 現在の盤面（`State`）で打てる有効手のリテラル union 型
- 例: 初期状態からの有効手は `"c4" | "d3" | "e6" | "f5"`（オセロの黒の初手4択）
- `SecretType<"c4">` の後（白番）の有効手は `"c3" | "c5" | "e3"` の3択
- 有効手以外を渡すと `TS2344` エラーになる

### 第2引数 `State`（省略可）

- 現在のゲーム状態を表す型（省略時はオセロの初期状態）
- `SecretType<"c4">` の返却型を次の `State` に渡すことで手の連鎖が可能
- 例: `SecretType<"c3", SecretType<"c4">>` = 黒c4 → 白c3 の2手後の状態

## 返却型の構造

```typescript
{
  board: {
    black: [0 | 1, ..., 0 | 1]; // 64要素のタプル（黒石の配置）
    white: [0 | 1, ..., 0 | 1]; // 64要素のタプル（白石の配置）
  };
  turn: "black" | "white";  // 次の手番
  status: "playing" | "finished"; // 対局状態
}
```

64要素のタプルは 8×8 のオセロ盤を row-major で表現（インデックス = row \* 8 + col）。

## 確認された実例

### 1手目: 黒が c4 に打つ（初期状態から）

```typescript
type AfterC4 = SecretType<"c4">;
// => { board: { black: [...], white: [...] }; turn: "white"; status: "playing" }
// 黒の初手 c4 後に白番になる
```

### 2手目: 白が c3 に打つ（黒c4の後）

```typescript
type AfterC4C3 = SecretType<"c3", SecretType<"c4">>;
// => { board: { black: [...], white: [...] }; turn: "black"; status: "playing" }
// 白が打った後に黒番に戻る
```

## 制約の動作

- 有効手以外を渡すと `TS2344: Type 'X' does not satisfy the constraint '...'` エラー
- 広すぎる型（`string` など）を渡すと `TS2589: Type instantiation is excessively deep` エラー
- 型引数なしで `SecretType` 単体を使うと `TS2707: Generic type 'Play' requires between 1 and 2 type arguments` エラー

## まとめ

`SecretType` = `Play` = TypeScript の型システムでオセロゲームを完全実装した型。
手を打つたびに盤面状態が型レベルで計算・検証され、無効手はコンパイルエラーになる。
これは TypeScript の型システムがチューリング完全であることの実証例の一つ。
