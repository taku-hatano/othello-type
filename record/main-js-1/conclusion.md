# 結論: `secret` 関数の仕様

## 関数シグネチャ

```js
play(move: string, state?: GameState | null): GameState
```

- `secret` の実体は `play` という名前の関数（`secret.name === 'play'`）。
- 引数は2つ（`secret.length === 2`）。

---

## 引数

### 第1引数: `move: string`

オセロの手を表す文字列。以下の2種類。

- **座標文字列**: `'a1'` 〜 `'h8'` 形式（列 a〜h、行 1〜8）
- **`'pass'`**: 合法手が存在しない場合のみ許可

不合法な手を指定するとエラーがスローされる。

### 第2引数: `state?: GameState | null`

省略または `null`/`undefined` を渡すと**初期状態（黒番・標準8x8オセロ初期配置）**から開始。

前の手の戻り値（`GameState`）を渡すと、その状態から手を続けられる。

---

## 戻り値: `GameState`

```ts
type GameState = {
  board: {
    black: number[]; // 長さ64。インデックス i のコマが黒なら 1、なければ 0
    white: number[]; // 長さ64。インデックス i のコマが白なら 1、なければ 0
  };
  turn: "black" | "white"; // 次に手を打つプレイヤー
  status: "playing" | "finished"; // ゲーム中 / ゲーム終了
};
```

### 盤面インデックスの計算

```
index = (row - 1) * 8 + colIndex
// 列: a=0, b=1, c=2, d=3, e=4, f=5, g=6, h=7
// 行: 1=0, 2=1, ..., 8=7
// 例: d3 → (3-1)*8 + 3 = 19
```

---

## 主なエラーメッセージ

| 状況                                                | エラーメッセージ                                     |
| --------------------------------------------------- | ---------------------------------------------------- |
| 第1引数が座標でも `'pass'` でもない                 | `move must be a coordinate string or 'pass'`         |
| 合法手があるときに `'pass'` を指定                  | `pass is allowed only when there are no legal moves` |
| 不合法な座標を指定                                  | `Illegal move: {move}`                               |
| 第2引数が `status` プロパティを持たないオブジェクト | `Invalid status: undefined`                          |

---

## ゲーム終了の判定

- `state.status === 'finished'` でゲーム終了を判定する。
- 勝者は `board.black` と `board.white` の要素の合計数（コマ数）を比較して判断する。
- `status` 自体に勝者情報は含まれない。

---

## 動作確認済みの初期合法手

初期状態（黒番）の合法手: `c4`, `d3`, `e6`, `f5`（標準オセロ通り）
