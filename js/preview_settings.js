/* ============================================================
   preview_settings.js ― カラープレビュー画像の辞書
   ------------------------------------------------------------
   【役割】
   ボタンを選んだとき、商品プレビューに重ねて表示する画像を
   選択肢ごとに定義する。ボタンの見た目は purchase_settings.js。

   【構造】
   window.PG_PREVIEW_SETTINGS = {
     "項目名": [
       { value: "キー", img: "画像URL" },
     ]
   }

   ■ 項目名・value
     purchase_settings.js の「項目名」「キー」と完全に同じ綴りにする
     （value は小文字、「在庫なし」表記・価格を除いたもの）。

   ■ 画像
     同じ項目の画像は、同じサイズ・同じ位置で書き出す
     （重ねて表示するため）。透過PNG推奨。

   【メモ】
     ・value が辞書にない選択肢は、画像が出ない（エラーなし）
     ・"おまかせ" など画像を出したくない選択肢は、ここに書かない
   ============================================================ */

window.PG_PREVIEW_SETTINGS = {
  "ファスナーカラー": [
    { value: "black", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0685e90dbb3/pg_utility_pouch_zipper_black.png" },
    { value: "gray", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0686afcbfba/pg_utility_pouch_zipper_gray.png" },
    { value: "yellow", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a06874713ed6/pg_utility_pouch_zipper_yellow.png" },
    { value: "neon yellow", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068731df39a/pg_utility_pouch_zipper_neonyellow.png" },
    { value: "green", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068773d3c63/pg_utility_pouch_zipper_green.png" },
    { value: "orange", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0687934868e/pg_utility_pouch_zipper_orange.png" },
    { value: "pink", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0687e2876aa/pg_utility_pouch_zipper_pink.png" },
    { value: "red", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a06880a8ea96/pg_utility_pouch_zipper_red.png" },
    { value: "purple", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a06882f4c227/pg_utility_pouch_zipper_purple.png" },
    { value: "blue", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a06884eb7153/pg_utility_pouch_zipper_blue.png" }
  ],

  "引き手カラー": [
    { value: "black", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a0266e6b/pg_utility_pouch_puller_black.png" },
    { value: "gray", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a10a97af/pg_utility_pouch_puller_gray.png" },
    { value: "yellow", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a23b3a7e/pg_utility_pouch_puller_yellow.png" },
    { value: "neon yellow", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a341fab8/pg_utility_pouch_puller_neonyellow.png" },
    { value: "acid", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0689e65239a/pg_utility_pouch_puller_acid.png" },
    { value: "green", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a5a09816/pg_utility_pouch_puller_green.png" },
    { value: "orange", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a6b513b0/pg_utility_pouch_puller_orange.png" },
    { value: "pink", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a7f72356/pg_utility_pouch_puller_pink.png" },
    { value: "red", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a8edd00a/pg_utility_pouch_puller_red.png" },
    { value: "purple", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068a9d42a97/pg_utility_pouch_puller_purple.png" },
    { value: "blue", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a068aaddc8bd/pg_utility_pouch_puller_blue.png" },
    { value: "aqua", img: "https://basefile.akamaized.net/pgorilla-handcrafted-jp/6a0689ca75809/pg_utility_pouch_puller_aqua.png" }
  ]
};
