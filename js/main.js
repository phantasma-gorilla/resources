const PGPreviewUI = (() => {
  /* ============================================================
     種類ラベル名取得（デザインオプション → 辞書化）
     ※ DOM には触らない。純粋に「ID→ラベル名」の辞書を返すだけ。
  ============================================================ */
  function parseVariationNames(raw) {
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    const map = {};
    let currentId = null;

    lines.forEach(line => {
      if (/^\d+$/.test(line)) {
        currentId = line;
      } else if (currentId) {
        map[currentId] = line;
        currentId = null;
      }
    });

    return map;
  }

  /* ============================================================
     normalize（BASE の option 表示名 → 辞書の value に揃える）
  ============================================================ */
  function normalizeValue(v) {
    return v.trim().toLowerCase();
  }

  /* ============================================================
     初期選択値を BASE の select から収集
     → ★ value ではなく「表示テキスト」を使う（最重要）
  ============================================================ */
  function collectInitialValues() {
    const values = {};

    // variation
    const variationUI = document.querySelector("#pgMainVariation");
    const variationPart = variationUI?.dataset.part;
    const variationSelect = document.querySelector("#valiationSelect");

    if (variationPart && variationSelect) {
      const txt = variationSelect.options[variationSelect.selectedIndex].textContent.trim();
      values[variationPart] = normalizeValue(txt);
    }

    // options（.pg-option-ui は PurchaseUI が後から作るので、ここでは基本 variation だけ入る想定）
    document.querySelectorAll(".pg-option-ui").forEach(opt => {
      const partName = opt.dataset.part;
      const select = opt.querySelector(".itemOption__select");
      if (partName && select) {
        const txt = select.options[select.selectedIndex].textContent.trim();
        values[partName] = normalizeValue(txt);
      }
    });

    return values;
  }

  /* ============================================================
     カラープレビュー生成（初期 is-active は初期選択値を見て付ける）
  ============================================================ */
  function buildColorPreview(itemId, variationName, initialValues) {
    const set = PG_PREVIEW_SETTINGS;
    if (!set) return;

    const variationWrap = document.querySelector(".pg-preview-variation");
    const optionsWrap = document.querySelector(".pg-preview-options");

    variationWrap.innerHTML = "";
    optionsWrap.innerHTML = "";

    Object.keys(set).forEach(partName => {
      const partBox = document.createElement("div");
      partBox.classList.add("pg-preview__images");
      partBox.dataset.part = partName;

      const initialValue = initialValues[partName]; // ← 初期選択値（black / gray / ...）

      set[partName].forEach(entry => {
        const img = document.createElement("img");
        img.src = entry.img;
        img.dataset.value = entry.value;

        // ★ 初期選択値が辞書に存在する場合だけ is-active を付ける
        if (initialValue && entry.value === initialValue) {
          img.classList.add("is-active");
        }

        partBox.appendChild(img);
      });

      if (partName === variationName) {
        variationWrap.appendChild(partBox);
      } else {
        optionsWrap.appendChild(partBox);
      }
    });
  }

  /* ============================================================
     プレビュー画像切替（is-active の付け外し方式）
  ============================================================ */
  function updatePreview(itemId, partName, value) {
    const wrap = document.querySelector(`.pg-preview__images[data-part="${partName}"]`);
    if (!wrap) return;

    const imgs = wrap.querySelectorAll("img");

    imgs.forEach(img => img.classList.remove("is-active"));

    const match = Array.from(imgs).find(img => img.dataset.value === value);
    if (match) match.classList.add("is-active");
  }

  /* ============================================================
     ボタンクリック → プレビュー更新（partName を確実に取得）
  ============================================================ */
  function handlePreviewClick(itemId, btn) {
    let wrapper = btn.closest(".pg-option-ui");
    if (!wrapper) wrapper = btn.closest("#pgMainVariation");
    if (!wrapper) return;

    const partName = wrapper.dataset.part;
    const value = btn.dataset.value;

    updatePreview(itemId, partName, value);
  }

  /* ============================================================
     初期化（司令塔）
     ※ variation 名の DOM 反映は PurchaseUI 側に委譲する。
  ============================================================ */
  function initPreviewSystem(itemId, variationRawText) {
    // 1. バリエーション名辞書を作る
    const variationNameMap = parseVariationNames(variationRawText);
    const variationName = variationNameMap[itemId];

    // 2. 初期選択値を収集（表示テキストベース）
    const initialValues = collectInitialValues();

    // 3. カラープレビュー生成（初期 is-active 反映）
    buildColorPreview(itemId, variationName, initialValues);

    // 4. 購入UIのボタンにプレビュー連動を追加
    document.addEventListener("click", e => {
      const btn = e.target.closest(".pg-option-ui__list button, #pgMainVariation button");
      if (!btn) return;
      handlePreviewClick(itemId, btn);
    });
  }

  return {
    initPreviewSystem,
    updatePreview,
    parseVariationNames, // ★ PurchaseUI からも使えるように公開
  };

})();


/* ============================================================
   Purchase UI
   商品選択・オプションUI生成／BASE標準UI同期対応
============================================================ */
const PGPurchaseUI = (() => {

  let isInitialLoad = true;

  /* ----------------------------
     ボタン生成（variation / option 共通）
  ---------------------------- */
  function buildButtonsForPart(itemId, partName, selectEl, uiContainer) {
    uiContainer.innerHTML = "";

    const partDict = PG_PURCHASE_SETTINGS[partName] || {};

    selectEl.querySelectorAll("option").forEach(opt => {
      if (isPlaceholderOption(opt)) return; // プレースホルダはボタン化しない
      const btn = document.createElement("button");
      btn.type = "button";

      const raw = opt.textContent.trim();

      // ★ ラベル抽出（在庫なしだけ除去）
      const label = raw.replace(/在庫\s*な[しい][:：]?\s*/gi, "").trim();

      // ★ ボタン表示用ラベル（色名だけ）
      const displayLabel = label.replace(/[¥￥]\s*\d{1,3}(?:,\d{3})*/g, "").trim();

      const key = displayLabel.toLowerCase();
      const ui = partDict[key];

      // ★ dataset（PreviewUI と同期）
      btn.dataset.value = key;

      // ★ 在庫（BASE の data-stock をそのまま引き継ぐ）
      const stock = opt.dataset.stock || "0";
      btn.dataset.stock = stock;

      // 在庫なし
      if (stock === "0") {
        btn.classList.add("is-out");
      }

      // ★ アクセシビリティ
      btn.setAttribute("aria-label", label);

      // ★ 辞書に応じて UI を切り替える
      if (ui) {
        btn.dataset.style = ui.type;

        if (ui.type === "color") {
          btn.classList.add("pg-color-chip");
          btn.style.background = ui.content;
          btn.textContent = "";
        }
        else if (ui.type === "background") {
          btn.classList.add("pg-color-chip");
          btn.style.background = `url(${ui.content})`;
          btn.style.backgroundSize = "cover";
          btn.style.backgroundPosition = "center";
          btn.textContent = "";
        }
        else if (ui.type === "text") {
          btn.textContent = ui.content;
        }
      } else {
        btn.textContent = displayLabel || label;
      }

      // クリック処理
      btn.addEventListener("click", () => {
        uiContainer.querySelectorAll("button").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        selectEl.value = opt.value;
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));

        if (typeof updatePurchaseFormDisabled === "function") {
          updatePurchaseFormDisabled();
        }

        forceQuantityOne();

        const wrapper = uiContainer.closest(".pg-option-ui");

        // ★ option 側は在庫UIなし → selected のみ更新
        if (wrapper) {
          const selectedLabel = wrapper.querySelector(".pg-option-ui__selected");
          if (selectedLabel) selectedLabel.textContent = label;
        }

        // ★ variation の場合のみ在庫UIを更新
        const variationSelected = document.querySelector(".pg-variation__selected");
        const variationInventory = document.querySelector(".pg-variation__inventory");

        if (!wrapper && variationSelected) {
          variationSelected.textContent = label;

          if (variationInventory) {
            variationInventory.dataset.stock = stock;
            variationInventory.textContent = stock === "0" ? "" : stock;
          }
        }

        if (!isInitialLoad && typeof PGPreviewUI?.updatePreview === "function") {
          PGPreviewUI.updatePreview(itemId, partName, btn.dataset.value);
        }
      });

      uiContainer.appendChild(btn);
    });
  }


  /* ----------------------------
     初期同期（is-active + 選択中ラベル + プレビュー反映）
  ---------------------------- */
  function activateInitialForPart(itemId, partName, selectEl, uiContainer) {
    const opt = selectEl.options[selectEl.selectedIndex];
    const raw = opt.textContent.trim();
    const label = raw.replace(/在庫\s*な[しい][:：]?\s*/gi, "").trim();
    const displayLabel = label.replace(/[¥￥]\s*\d{1,3}(?:,\d{3})*/g, "").trim();
    const txt = displayLabel.toLowerCase();

    const btn = uiContainer.querySelector(`button[data-value="${txt}"]`);
    const stock = opt.dataset.stock || "0";

    if (btn) {
      btn.classList.add("is-active");

      const wrapper = uiContainer.closest(".pg-option-ui");

      // ★ option 側は在庫UIなし → selected のみ更新
      if (wrapper) {
        const selectedLabel = wrapper.querySelector(".pg-option-ui__selected");
        if (selectedLabel) selectedLabel.textContent = label;
      }

      // ★ variation 側だけ在庫UIを更新
      const variationSelected = document.querySelector(".pg-variation__selected");
      const variationInventory = document.querySelector(".pg-variation__inventory");

      if (!wrapper && variationSelected) {
        variationSelected.textContent = label;

        if (variationInventory) {
          variationInventory.dataset.stock = stock;
          variationInventory.textContent = stock === "0" ? "" : stock;
        }
      }

      if (typeof PGPreviewUI?.updatePreview === "function") {
        PGPreviewUI.updatePreview(itemId, partName, btn.dataset.value);
      }
    }
  }


 /* ----------------------------
     数量制御
  ---------------------------- */
  const form = document.querySelector("#purchase_form");

  function forceQuantityOne() {
    const qtyValue = document.querySelector(".pg-qty__value");
    if (qtyValue) qtyValue.textContent = "1";
    updateBaseQuantity(1);
  }

  function updateBaseQuantity(qty) {
    if (!form) return;
    const selects = form.querySelectorAll("#amountSelectWrap .amountSelect");
    selects.forEach(sel => {
      if (sel.style.display !== "none" && !sel.disabled) {
        sel.value = qty;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }


  /* ----------------------------
     プレースホルダ判定
     （「選択する」「選択する（必須）」など）
  ---------------------------- */
  const PLACEHOLDER_PATTERN = /^選択する/;

  function isPlaceholderOption(opt) {
    return opt.value === "" || PLACEHOLDER_PATTERN.test(opt.textContent.trim());
  }

  // select が未選択（プレースホルダ）なら、最初の本物の選択肢に切り替える
  function selectFirstRealOption(selectEl) {
    const realOptions = Array.from(selectEl.options).filter(o => !isPlaceholderOption(o));
    if (realOptions.length === 0) return;

    const current = selectEl.options[selectEl.selectedIndex];
    if (current && !isPlaceholderOption(current)) return; // すでに本物が選ばれていれば何もしない

    selectEl.value = realOptions[0].value;
    selectEl.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // ボタン生成 → プレースホルダ除去 → 初期アクティブ化 をまとめて実行
  function setupPart(itemId, name, selectEl, container) {
    selectFirstRealOption(selectEl);
    buildButtonsForPart(itemId, name, selectEl, container);
    activateInitialForPart(itemId, name, selectEl, container);
  }


  /* ----------------------------
     オプション UI 一括生成
  ---------------------------- */
  function buildAllOptions(itemId) {
    const optionsContainer = document.querySelector("#pgOptionsContainer");
    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    const optionElements = document.querySelectorAll(".itemOptionElement");

    optionElements.forEach(optEl => {
      const name = optEl.querySelector(".itemOption__name")?.textContent.trim();
      const selectEl = optEl.querySelector(".itemOption__select");

      if (!name || !selectEl) return;

      const ui = document.createElement("div");
      ui.classList.add("pg-option-ui");
      ui.dataset.part = name;

      // ----------------------------
      // ★ タイトル（label + selected のみ）
      // ----------------------------
      const title = document.createElement("div");
      title.classList.add("pg-option-ui__title");

      const labelSpan = document.createElement("span");
      labelSpan.classList.add("pg-option-ui__label");
      labelSpan.textContent = name;
      title.appendChild(labelSpan);

      const selectedLabel = document.createElement("span");
      selectedLabel.classList.add("pg-option-ui__selected");
      title.appendChild(selectedLabel);

      // ★ 在庫UIは OFF（追加しない）

      ui.appendChild(title);

      // ----------------------------
      // ★ ボタンリスト
      // ----------------------------
      const list = document.createElement("div");
      list.classList.add("pg-option-ui__list");
      ui.appendChild(list);

      setupPart(itemId, name, selectEl, list);

      optionsContainer.appendChild(ui);
    });

    isInitialLoad = false;
  }


  /* ----------------------------
     初期化
  ---------------------------- */
  function init(itemId) {

    // ① variation
    const variationSelect = document.querySelector("#valiationSelect");
    const variationUI = document.querySelector("#pgMainVariation");

    if (variationSelect && variationUI) {
      let variationName = variationUI.dataset.part || "variation";
      const variationRawInput = document.getElementById("pgVariationRaw");

      if (variationRawInput && typeof PGPreviewUI?.parseVariationNames === "function") {
        const map = PGPreviewUI.parseVariationNames(variationRawInput.value || "");
        if (map[itemId]) {
          variationName = map[itemId];
        }
      }

      variationUI.dataset.part = variationName;

      // ★ variation タイトル生成（label + selected + inventory）
      const title = document.querySelector(".pg-variation__title");
      if (title) {
        title.innerHTML = "";

        const labelSpan = document.createElement("span");
        labelSpan.classList.add("pg-variation__label");
        labelSpan.textContent = variationName;
        title.appendChild(labelSpan);

        const selectedSpan = document.createElement("span");
        selectedSpan.classList.add("pg-variation__selected");
        title.appendChild(selectedSpan);

        const inventorySpan = document.createElement("span");
        inventorySpan.classList.add("pg-variation__inventory");
        title.appendChild(inventorySpan);
      }

      setupPart(itemId, variationName, variationSelect, variationUI);
    }

    // ② option（在庫UIなし）
    if (document.querySelector(".itemOptionElement")) {
      buildAllOptions(itemId);
    } else {
      const observer = new MutationObserver(() => {
        if (document.querySelector(".itemOptionElement")) {
          observer.disconnect();
          buildAllOptions(itemId);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      // 保険：オプションなし商品で observer が残り続けないように打ち切る
      setTimeout(() => observer.disconnect(), 10000);
    }
  }

  return { init };

})();


/* ============================================================
   LoadHeight
   - コンテンツ量が少ない場合に指定クラスにmin-heightを設定
   - .js-load-height（min-heightを設定する対象）
   - .js-load-height-header（ヘッダーやナビゲーションに付与する）
   - .js-load-height-footer（フッターに付与する）
============================================================ */
const PGDynamicHeightAdjuster = (() => {

    function adjust() {
        const target = document.querySelector('.js-load-height');
        if (!target) return;

        const header = document.querySelector('.js-load-height-header');
        const footer = document.querySelector('.js-load-height-footer');

        const headerH = header ? header.offsetHeight : 0;
        const footerH = footer ? footer.offsetHeight : 0;

        const vh = window.innerHeight;
        const minH = vh - headerH - footerH;

        target.style.minHeight = minH > 0 ? `${minH}px` : '';
    }

    function init() {
        adjust();
        window.addEventListener('resize', adjust);
    }

    return { init };

})();

const PGScrollState = (() => {

  let lastScrollY = 0;

  function updateHeader(scrollY) {
    const dir = (scrollY > lastScrollY) ? 'down' : 'up';

    if (dir === 'down') {
      document.body.classList.add('is-state-hidden');
    } else {
      document.body.classList.remove('is-state-hidden');
    }
  }

  function updatePurchase(scrollY) {
    const target = document.querySelector('.js-scroll-target');
    const header = document.querySelector('.js-scroll-header');
    if (!target) return;

    // ★ static のときは purchase を動かさない
    if (target.dataset.static === "true") return;

    const headerH   = header ? header.offsetHeight : 0;
    const viewportH = window.innerHeight;

    const rect = target.getBoundingClientRect();

    const dir = (scrollY > lastScrollY) ? 'down' : 'up';
    const diff = scrollY - lastScrollY;

    let top = parseFloat(target.style.top || rect.top);

    const isTopHidden = rect.top < headerH;
    const isBottomHidden = rect.bottom > viewportH;

    if (dir === 'down' && isBottomHidden) {
      top -= diff;
    }

    if (dir === 'up' && isTopHidden) {
      top += -diff;
    }

    if (top >= headerH) {
      top = headerH;
    }

    const bottomStickyTop = viewportH - rect.height;
    if (top <= bottomStickyTop) {
      top = bottomStickyTop;
    }

    target.style.top = `${top}px`;
  }

  function update() {
  const scrollY = window.scrollY;

  /* ★ iOSバウンド対策：0以下は処理しない */
  if (scrollY <= 0) {
    lastScrollY = 0;
    return;
  }

  const target = document.querySelector('.js-scroll-target');
  if (target) {
    const rect = target.getBoundingClientRect();

    // ★ static 判定をリサイズ対応
    if (rect.height <= window.innerHeight) {

      // ★ static に切り替わった瞬間に top をリセット
      if (target.dataset.static !== "true") {
        target.style.top = "";
      }

      target.dataset.static = "true";

    } else {

      // ★ 非 static に切り替わった瞬間に top を再セット
      if (target.dataset.static !== "false") {
        target.style.top = `${rect.top}px`;
      }

      target.dataset.static = "false";
    }
  }

  updateHeader(scrollY);
  updatePurchase(scrollY);

  lastScrollY = scrollY;
}



  function init() {
    const target = document.querySelector('.js-scroll-target');

    // ★ target が無くてもヘッダー隠しは動かす
    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);

    if (!target) {
      update();
      return;
    }

    const rect = target.getBoundingClientRect();

    if (rect.height <= window.innerHeight) {
      target.dataset.static = "true";
    } else {
      target.dataset.static = "false";
      target.style.top = `${rect.top}px`;
    }

    lastScrollY = window.scrollY;
    update();
  }

  return { init };

})();





/* ============================================================
   PGnoScale
   購入UI選択時のスケール防止
   該当要素へjs-noscale付与
============================================================ */
const PGnoScale = {
  init(selector = '.js-noscale') {
    const elements = document.querySelectorAll(selector);

    elements.forEach(el => {
      el.addEventListener('touchstart', (e) => {

        // ★ 2本指以上なら絶対にブロックしない（ピンチ対応）
        if (e.touches.length > 1) return;

        const now = Date.now();
        const last = Number(el.dataset.lastTouch || 0);

        if (now - last < 400) {
          e.preventDefault(); // ← ダブルタップズームだけを防ぐ
        }

        el.dataset.lastTouch = now;
      }, { passive: false });
    });
  }
};



/* ============================================================
   Slider
   商品ページの商品画像スライダー
   前次ボタンあり／サムネイルあり／スワイプ対応
============================================================ */
const PGSlider = (() => {

  function init() {
    const baseSlides = [...document.querySelectorAll(".js-slides > img")];
    const thumbs     = [...document.querySelectorAll(".js-slides-thumbs > img")];
    if (baseSlides.length === 0) return;

    let current = 0;

    /* ----------------------------
       表示切替
    ---------------------------- */
    const show = (index) => {
      baseSlides.forEach(s => s.classList.remove("is-active"));
      baseSlides[index].classList.add("is-active");

      thumbs.forEach(t => t.classList.remove("is-active"));
      thumbs[index]?.classList.add("is-active");

      thumbs[index]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest"
      });

      current = index;
    };

    show(0);

    /* ----------------------------
       サムネイルクリック
    ---------------------------- */
    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => show(index));
    });

    /* ----------------------------
       前次ボタン
    ---------------------------- */
    const next = () => show((current + 1) % baseSlides.length);
    const prev = () => show((current - 1 + baseSlides.length) % baseSlides.length);

    document.querySelector(".js-slide-prev")?.addEventListener("click", prev);
    document.querySelector(".js-slide-next")?.addEventListener("click", next);

    /* ----------------------------
       スワイプ（スマホ）
       body が横に動く問題を完全に防止
    ---------------------------- */
    const sliderArea = document.querySelector(".js-slides");
    if (!sliderArea) return;

    let startX = 0;
    let startY = 0;
    let isTouching = false;

    sliderArea.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isTouching = true;
    });

    sliderArea.addEventListener("touchmove", (e) => {
      if (!isTouching) return;

      const diffX = e.touches[0].clientX - startX;
      const diffY = e.touches[0].clientY - startY;

      // 縦スクロールが大きい → 通常スクロール
      if (Math.abs(diffY) > Math.abs(diffX)) {
        return;
      }

      // 横スワイプ → body の横スクロールを止める
      e.preventDefault();

      if (Math.abs(diffX) > 40) {
        diffX > 0 ? prev() : next();
        isTouching = false;
      }
    }, { passive: false }); // preventDefault を有効化

    sliderArea.addEventListener("touchend", () => {
      isTouching = false;
    });
  }

  return { init };
})();


const PGChatOpener = {
  init(chatSelector = '.js-chat', triggerSelector = '#x_startMessenger') {
    const chatBtn = document.querySelector(chatSelector);
    const trigger = document.querySelector(triggerSelector);

    if (!chatBtn || !trigger) return;

    chatBtn.addEventListener('click', () => {
      trigger.click(); // ← これが本体を生成する
    });
  }
};


const PGItemListLayout = {
  init(listSelector = '.pg-item-list', itemSelector = '.pg-item-card') {
    const list = document.querySelector(listSelector);
    if (!list) return;

    const items = list.querySelectorAll(itemSelector);
    const count = items.length;

    // 件数クラスを付与
    list.classList.add(`pg-item-list--count${count}`);

    // 4点以上はグリッド扱い
    if (count >= 4) {
      list.classList.add('pg-item-list--grid');
    }
  }
};


const PGSpChatAnimation = {
    init() {
        const chat = document.querySelector(".js-chat");
        if (!chat) return;

        // SP 判定（hover が無いデバイス）
        const isSP = window.matchMedia("(hover: none)").matches;
        if (!isSP) return;

        // 10秒に1回だけアニメ発動
        setInterval(() => {
            chat.classList.add("is-sp-animation");

            // アニメが終わるタイミングで外す
            setTimeout(() => {
                chat.classList.remove("is-sp-animation");
            }, 2000); // ← line2 の 1.6s に合わせて余裕を持たせる

        }, 10000);
    }
};

const PGCartAnimation = {
  init() {
    const cartQty = localStorage.getItem("cartQty") || "0";

    // カートに商品がある場合の初期処理
    if (cartQty !== "0") {
    document.querySelectorAll(".pg-cart-qty").forEach(el => {
        el.textContent = cartQty;
        el.style.display = "block";

        // ★ 追加：数字ごとの視覚中心調整用
        el.innerHTML = `<span class="pg-cart-qty__num">${cartQty}</span>`;
        el.dataset.qtynum = cartQty;

    });

    document.querySelectorAll(".js-cartQty").forEach(el => {
        el.classList.add("is-has-items");
    });
    }


    // PC hover 発火（aタグ）
    document.querySelectorAll(".js-cart-hover").forEach(link => {
      link.addEventListener("mouseenter", () => {
        const cart = link.querySelector(".js-cartQty");
        if (cart && cart.classList.contains("is-has-items")) {
          this.animateCartDots();
        }
      });
    });

    // ★ SP のときだけ 10秒ループ
    const isSP = window.matchMedia("(max-width: 768px)").matches;
    if (isSP) {
      setInterval(() => {
        document.querySelectorAll(".js-cartQty.is-has-items").forEach(() => {
          this.animateCartDots();
        });
      }, 10000);
    }
  },

  // ●を全部動かす
  animateCartDots() {
    document.querySelectorAll(".pg-icon__bag-dot").forEach(dot => {
      this.animateDot(dot);
    });

    // バッグ本体も揺らす
    this.animateBag();
  },

  // ●1つのアニメ（散らばる → 上に跳ねる → ストン落ち）
  animateDot(dot) {
    let x = 0;
    let y = 0;

    let vx = (Math.random() - 0.5) * 1.2;

    // 上方向に強く跳ねる初速
    let vy = (Math.random() - 0.8) * 2.0;

    const damping = 0.92;
    const gravity = 0.15;

    const bottom = 2.5;   // バッグの底
    const side = 1.5;     // 左右の壁

    const frame = () => {
      x += vx;
      y += vy;

      vx *= damping;
      vy *= damping;

      vy += gravity;

      // 底に当たったら止める
      if (y > bottom) {
        y = bottom;
        vy = 0;
        vx *= 0.5;
      }

      // 左右の壁
      x = Math.max(-side, Math.min(side, x));

      dot.style.transform = `translate(${x}px, ${y}px)`;

      if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01 || y < bottom) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  },

  // バッグ本体の揺れ（上下＋ランダム回転 → 最後はまっすぐ）
  animateBag() {
    const bag = document.querySelector(".pg-icon__bag");
    if (!bag) return;

    let angle = 0;
    let vy = -2.0; // 上方向に軽く跳ねる
    let rotation = 0;
    let vr = (Math.random() - 0.5) * 4; // ±2〜4°のランダム回転

    const gravity = 0.12;
    const damping = 0.92;

    const frame = () => {
      // 上下の揺れ
      vy += gravity;
      angle += vy;
      vy *= damping;

      // 回転の揺れ
      vr *= damping;
      rotation += vr;

      // 下に戻りきったら停止（ここでまっすぐに戻す）
      if (angle > 0) {
        angle = 0;
        vy = 0;

        rotation = 0;
        vr = 0;
      }

      bag.style.transform = `
        translateY(${angle}px)
        rotate(${rotation}deg)
      `;

      if (Math.abs(vy) > 0.01 || Math.abs(vr) > 0.01) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }
};

const PGFadeIn = {
  init() {
    const cards = document.querySelectorAll(".pg-item-card");
    if (!cards.length) return;

    const fadeIn = (el, delay = 0) => {
      if (!el) return;
      el.style.opacity = 0;
      el.style.transform = "translateY(20px)";
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease";

      setTimeout(() => {
        el.style.opacity = 1;
        el.style.transform = "translateY(0)";
      }, delay);
    };

    cards.forEach((card, index) => {
      const hero = card.querySelector(".pg-item-card__hero");
      const title = card.querySelector(".pg-item-card__title");
      const overview = card.querySelector(".pg-item-card__overview");
      const price = card.querySelector(".pg-item-card__price");

      const base = 200 + index * 200;

      fadeIn(hero, base + 0);
      fadeIn(title, base + 150);
      fadeIn(overview, base + 300);
      fadeIn(price, base + 450);
    });
  }
};

window.addEventListener("load", () => {

  /* --- 全ページで動く --- */
  PGSpChatAnimation.init();
  PGCartAnimation.init();
  PGItemListLayout.init();
  PGChatOpener.init();
  PGDynamicHeightAdjuster.init();

  /* --- 商品ページだけ動く --- */
  const itemId = document.body.dataset.itemId;

  if (itemId) {
    PGSlider.init();

    window.PG_PREVIEW_SETTINGS  = window.PG_PREVIEW_SETTINGS  || {};
    window.PG_PURCHASE_SETTINGS = window.PG_PURCHASE_SETTINGS || {};

    const raw = document.getElementById("pgVariationRaw")?.value || "";

    if (document.querySelector(".pg-preview")) {
      PGPreviewUI.initPreviewSystem(itemId, raw);
    }

    PGPurchaseUI.init(itemId);
    PGnoScale.init();
  }

  /* --- ★ 先に scroll を復元する --- */
  const y = Number(sessionStorage.getItem("pg-scroll") || 0);
  window.scrollTo(0, y);

  /* --- ★ PGScrollState は全ページで動かす（target がなければ何もしない） --- */
  PGScrollState.init();

  /* --- ★ ここにフェードインを入れる（DOM 起点の処理） --- */
  PGFadeIn.init();
});
