# M-Studio

パソコンのブラウザで動く、初心者向けの入り口の DAW(作曲・録音アプリ)です。
[M-Maker](https://github.com/spiw-music999/M-Maker) で作った曲のスケッチを開いて、もう一歩仕上げられます。

- 使い方:[公開ページ](https://spiw-music999.github.io/M-Studio/)をパソコンの Chrome か Edge で開くだけです。インストールは要りません
- できること:パートとコードを並べた曲づくり、音符とドラムの編集、歌や楽器の録音、ミキサー、MP3・WAV・MIDI の書き出し
- 開けるもの:M-Maker の曲(`.mmk.json`)、MIDI、M-Studio の曲、音声ファイル
- 作った曲や録音は、使っている人のパソコンの中だけに残ります(下の「Claude とつなぐ」を使うと、曲の内容が Claude に伝わります)

## Claude とつなぐ(使いたい人だけ)

AI の Claude に「サビのドラムを盛り上げて」のように頼んで、開いている曲を直してもらえます。Claude のデスクトップアプリが要ります。

1. [m-studio.mcpb](https://github.com/spiw-music999/M-Studio/raw/main/m-studio.mcpb) をダウンロードする(アプリの「使い方」からも取れます)
2. ファイルを右クリックして「プログラムから開く」→「Claude」を選び、「インストール」を押す
3. Claude に「M-Studio につないで」と頼むと、6 けたの番号が出る
4. M-Studio の右上の「Claude とつなぐ」を押して、番号を入れる。公開ページから使うときは、ブラウザに「ローカルネットワーク」などの確認が出たら許可する

Claude に伝わるのは、曲名・コード・音符・トラックの設定です。録音した音は送りません。

## 更新

- v0.9.5(2026-12-30)… カウントに、まちがってコードが入らないようにした(いつもコードなしの 1 小節)。新しい曲では、ドラムも最初から入るようにした
- v0.9.4(2026-12-30)… 「曲の構成」に、曲の先頭へカウントの小節を入れるチェックを付けた(新しい曲では最初からオン)
- v0.9.3(2026-12-30)… 「曲の構成」でパート名とコードをまとめて並べられるように。録音にノーマライズ・コンプ・リバーブと「おすすめ」ボタン。選んだ小節にドラムのフィルを入れるボタン
- v0.9.2(2026-12-30)… 左上のタイトルの先頭に、Spiw music のロゴを付けた。GitHub で公開

## ファイル

- `index.html` … アプリ本体(これ 1 つで動きます)
- `m-studio.mcpb` … Claude のデスクトップアプリに入れる拡張機能
- `src/` … 元のファイル。`python src/build.py` で `index.html` を作り直せます
- `mcp/` … 拡張機能の元のファイル。`npx @anthropic-ai/mcpb pack mcp m-studio.mcpb` で作り直せます

## 使っているもの

| もの | 使い道 | 作った人 | 条件 |
|---|---|---|---|
| TimGM6mb サウンドフォント | ドラムと楽器の音(`src/TimGM6mb.sf2.gz`) | Tim Brechbill、David Bolton | GPL-2.0(`LICENSES/GPL-2.0.txt`) |
| lamejs(@breezystack/lamejs 1.2.7) | MP3 の作成(`src/lamejs.iife.js`、変更なし) | lamejs の作者のみなさん | LGPL-3.0(`LICENSES/LGPL-3.0.txt`、`LICENSES/lamejs-LICENSE.txt`) |

lamejs は LAME(https://lame.sourceforge.net)をもとにした MP3 エンコーダーです。

どちらも無保証です。元のファイルはこのリポジトリに入っています。
