/* ============================================================
   purchase_settings.js ― 購入ボタン（色チップ等）の見た目の辞書
   ------------------------------------------------------------
   【役割】
   BASE標準の select を隠し、代わりに出す独自ボタンの
   「どう見せるか」を、選択肢の名前ごとに決める。
   プレビュー画像の切替は preview_settings.js 側（別ファイル）。

   【構造】
   window.PG_PURCHASE_SETTINGS = {
     "項目名": {
       "キー": { type: "...", content: "..." },
     }
   }

   ■ 項目名
     BASEのオプション名と完全一致させる（例: ファスナーカラー）。
     バリエーション（種類）は、管理画面のデザインオプション
     「商品選択ラベル名」で指定した名前と一致させる。

   ■ キー
     BASEの選択肢名を「小文字」にして、「在庫なし」表記と
     価格（¥1,000 など）を除いたもの。
     例: "Neon Yellow ¥3,000" → "neon yellow"
     空白もそのまま使う。全角スペースや綴りの違いは別物扱い。
     ※ preview_settings.js のキー（value）と必ず同じ綴りにする。

   ■ type と content
     type: "color"
       content = CSSの色（"#ff0000" など）。丸い色チップになる。
       グラデーションも可:
       "linear-gradient(135deg, #000 50%, #fff 50%)"
     type: "background"
       content = 画像のURL。画像を敷いたチップになる。
       ※ 画像チップ用のCSS（data-style="background"）が
          テーマ側に入っていること。
       ※ URLに空白や ( ) が含まれると崩れる。
     type: "text"
       content = ボタンに表示する文字。枠線つきの文字ボタン。
     未登録（キーなし）
       BASEの選択肢名がそのまま文字ボタンになる。

   【色を追加するときの手順】
     1. BASEの管理画面でオプションに選択肢を追加
     2. このファイルに、同じ綴り（小文字）でキーを追加
     3. preview_settings.js にも同じキーと画像を追加
     綴りが違ってもエラーは出ない。
       ・ここにキーがない → 文字ボタンになる
       ・preview側にキーがない → 画像が切り替わらない

   【補足】
     ・"おまかせ" は preview側に画像なし（引き手画像を出さない仕様）
   ============================================================ */

window.PG_PURCHASE_SETTINGS = {
  "ファスナーカラー": {
    "black": { type: "color", content: "#000000" },
    "gray": { type: "color", content: "#494949" },
    "yellow": { type: "color", content: "#ffb300" },
    "neon yellow": { type: "color", content: "#ccff00" },
    "green": { type: "color", content: "#00c230" },
    "orange": { type: "color", content: "#ff4400" },
    "pink": { type: "color", content: "#ff0077" },
    "red": { type: "color", content: "#ff000d" },
    "purple": { type: "color", content: "#e00099" },
    "blue": { type: "color", content: "#1d24ff" }
  },

  "引き手カラー": {
    "おまかせ": { type: "color", content: "#ffffff" },
    "black": { type: "color", content: "#000000" },
    "gray": { type: "color", content: "#494949" },
    "yellow": { type: "color", content: "#ffb300" },
    "neon yellow": { type: "color", content: "#f1ff57" },
    "green": { type: "color", content: "#007b39" },
    "acid": { type: "color", content: "#84ff3d" },
    "orange": { type: "color", content: "#ff481f" },
    "pink": { type: "color", content: "#ff2a71" },
    "red": { type: "color", content: "#d40000" },
    "purple": { type: "color", content: "#38185d" },
    "blue": { type: "color", content: "#0094d9" },
    "aqua": { type: "color", content: "#00d9f1" }
  }
};
