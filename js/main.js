/**
 * main.js — FabulousCollection サークルサイト
 *
 * 担当機能:
 *  1. ローディングオーバーレイ
 *  2. テーマ切り替え（ライト / ダーク）
 *  3. ハンバーガーボタン ＆ ドロワーメニュー
 *  4. トップページ用カード生成（Gallery 4件 / Goods 3件）
 *  5. スクロールフェードイン（IntersectionObserver）
 *  6. 画像拡大モーダル
 */

'use strict';

/* =====================================================
  1. ローディングオーバーレイ
  
  ページ読み込み後に約 1.0s 待機してからフェードアウトし、
  トランジション完了後に要素を非表示にします。
  待機時間を変える: LOADING_WAIT_MS の値を変更してください。
===================================================== */
const LOADING_WAIT_MS = 1050;  // ← 待機時間（ミリ秒）

const loadingOverlay = document.getElementById('loading-overlay');

function hideLoadingOverlay() {
  // フェードアウト開始
  loadingOverlay.classList.add('is-hidden');

  // CSS transition 完了後に display:none → スクリーンリーダーからも除外
  loadingOverlay.addEventListener(
    'transitionend',
    () => {
      loadingOverlay.style.display = 'none';
    },
    { once: true }
  );
}

// DOMContentLoaded より window.load のほうが画像等も含めた完了タイミング
window.addEventListener('load', () => {
  setTimeout(hideLoadingOverlay, LOADING_WAIT_MS);
});

// 万一 load が遅延した場合の保険（3s で強制非表示）
setTimeout(() => {
  if (!loadingOverlay.classList.contains('is-hidden')) {
    hideLoadingOverlay();
  }
}, 3000);


/* =====================================================
  2. テーマ切り替え（ライト / ダーク）
  
  - デフォルト: ライト（data-theme 属性なし）
  - ダーク: <html data-theme="dark">
  - 選択はlocalStorageに保存し、次回アクセス時に復元
  - OSのダークモード設定も初期値として尊重する
===================================================== */
const themeBtn = document.getElementById('theme-btn');
const html     = document.documentElement;
const STORAGE_KEY = 'fc-theme';

/** 現在のテーマを取得 */
function getTheme() {
  return html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** テーマを適用 */
function applyTheme(theme) {
  if (theme === 'dark') {
    html.setAttribute('data-theme', 'dark');
  } else {
    html.removeAttribute('data-theme');
  }
  themeBtn.setAttribute('aria-label',
    theme === 'dark' ? 'ライトモードに切り替える' : 'ダークモードに切り替える'
  );
}

/** 初期テーマを決定（保存値 → OSのprefers-color-scheme → ライト） */
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }
  // それ以外はデフォルトのライトのまま
}

initTheme();

themeBtn.addEventListener('click', () => {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(STORAGE_KEY, next);
});


/* =====================================================
  3. ハンバーガーボタン ＆ ドロワーメニュー
===================================================== */
const menuBtn       = document.getElementById('menu-btn');
const drawer        = document.getElementById('drawer');
const drawerOverlay = document.getElementById('drawer-overlay');
const drawerLinks   = drawer.querySelectorAll('.drawer__link');

/** ドロワーを開く */
function openDrawer() {
  menuBtn.classList.add('is-open');
  menuBtn.setAttribute('aria-expanded', 'true');

  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');

  drawerOverlay.classList.add('is-visible');

  // スクロール禁止
  document.body.classList.add('no-scroll');
}

/** ドロワーを閉じる */
function closeDrawer() {
  menuBtn.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');

  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');

  drawerOverlay.classList.remove('is-visible');

  // スクロール禁止解除
  document.body.classList.remove('no-scroll');
}

// ボタンクリックでトグル
menuBtn.addEventListener('click', () => {
  if (menuBtn.classList.contains('is-open')) {
    closeDrawer();
  } else {
    openDrawer();
  }
});

// 背後暗幕クリックで閉じる
drawerOverlay.addEventListener('click', closeDrawer);

// メニュー項目タップ → 閉じる ＆ スムーススクロール
drawerLinks.forEach((link) => {
  link.addEventListener('click', () => {
    closeDrawer();
    // CSS の scroll-behavior: smooth が動作するので追加処理不要
  });
});

// Esc キーで閉じる
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
    closeDrawer();
    menuBtn.focus(); // フォーカスをボタンに戻す
  }
});


/* =====================================================
  4. トップページ用カード生成
  
  data/gallery.json → 先頭4件を #gallery-grid へ
  data/goods.json   → 先頭3件を #goods-grid へ
  
  カードはフェードイン対象（fade-in-target）として挿入し、
  IntersectionObserver に追加登録します。
===================================================== */

/** ギャラリーカードを1件生成して返す */
function createGalleryCard(item) {
  const fig = document.createElement('figure');
  fig.className = 'gallery-item modal-trigger fade-in-target';
  fig.dataset.modalSrc = item.src;
  fig.dataset.modalAlt = item.title;
  fig.setAttribute('role', 'button');
  fig.setAttribute('tabindex', '0');
  fig.setAttribute('aria-label', `${item.title} を拡大表示`);
  fig.innerHTML = `
    <div class="gallery-item__thumb">
      <img src="${item.src}" alt="${item.title}" loading="lazy">
    </div>
    <figcaption class="gallery-item__caption">${item.title}</figcaption>
  `;
  return fig;
}

/** グッズカードを1件生成して返す */
function createGoodsCard(item) {
  const specsHtml = item.specs.map(s => `<li>${s}</li>`).join('');
  const article = document.createElement('article');
  article.className = 'goods-card fade-in-target';
  article.innerHTML = `
    <div class="goods-card__cover">
      <img src="${item.image}" alt="${item.title}" loading="lazy">
    </div>
    <div class="goods-card__body">
      <h3 class="goods-card__title">${item.title}</h3>
      <ul class="goods-card__spec">${specsHtml}</ul>
      <a href="${item.url}" target="_blank" rel="noopener noreferrer"
         class="btn btn--primary">BOOTHで購入する</a>
    </div>
  `;
  return article;
}

const galleryGrid = document.getElementById('gallery-grid');
const goodsGrid   = document.getElementById('goods-grid');

if (galleryGrid) {
  fetch('data/gallery.json')
    .then(r => r.json())
    .then(items => {
      items.slice(0, 4).forEach(item => {
        const card = createGalleryCard(item);
        galleryGrid.appendChild(card);
        fadeObserver.observe(card);   // フェードイン対象に追加
      });
    })
    .catch(() => {
      galleryGrid.innerHTML = '<p style="color:var(--color-text-sub);padding:1rem">読み込みに失敗しました。</p>';
    });
}

if (goodsGrid) {
  fetch('data/goods.json')
    .then(r => r.json())
    .then(items => {
      items.slice(0, 3).forEach(item => {
        const card = createGoodsCard(item);
        goodsGrid.appendChild(card);
        fadeObserver.observe(card);
      });
    })
    .catch(() => {
      goodsGrid.innerHTML = '<p style="color:var(--color-text-sub);padding:1rem">読み込みに失敗しました。</p>';
    });
}


/* =====================================================
  5. スクロールフェードイン（IntersectionObserver）
  
  .fade-in-target クラスを持つ要素が画面内に入ると
  .is-visible が付与されてフェードインします。
  
  threshold: 要素の何割が見えたときに発火するか（0.0〜1.0）
  rootMargin: 判定領域のオフセット
===================================================== */
const fadeTargets = document.querySelectorAll('.fade-in-target');

const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // 一度表示したら監視不要
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.1,         // 10% 見えたら発火
    rootMargin: '0px 0px -40px 0px',  // 下 40px 手前で発火（早めに出す）
  }
);

fadeTargets.forEach((el) => fadeObserver.observe(el));


/* =====================================================
  5. 画像拡大モーダル
  
  .modal-trigger クラスを持つ要素をクリック / Enter キーで
  data-modal-src の画像をモーダル表示します。
  
  お品書き以外の画像にも使いたい場合は、
  <figure class="modal-trigger" data-modal-src="画像パス" data-modal-alt="代替テキスト">
  のように記述すれば自動で機能します。
===================================================== */
const modal        = document.getElementById('modal');
const modalImg     = document.getElementById('modal-img');
const modalClose   = document.getElementById('modal-close');
const modalBackdrop = document.getElementById('modal-backdrop');

/** モーダルを開く */
function openModal(src, alt) {
  modalImg.src = src;
  modalImg.alt = alt || '';
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');

  // フォーカスを閉じるボタンへ
  modalClose.focus();
}

/** モーダルを閉じる */
function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');

  // 画像を遅延クリア（フェード中に白抜けしないよう）
  setTimeout(() => {
    modalImg.src = '';
    modalImg.alt = '';
  }, 300);
}

// クリック・キー操作をdocument側で委譲して受け取る
// （fetchで動的生成されたカードにも対応）
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.modal-trigger');
  if (trigger) {
    const src = trigger.dataset.modalSrc;
    const alt = trigger.dataset.modalAlt;
    if (src) openModal(src, alt);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const trigger = e.target.closest('.modal-trigger');
    if (trigger) {
      e.preventDefault();
      const src = trigger.dataset.modalSrc;
      const alt = trigger.dataset.modalAlt;
      if (src) openModal(src, alt);
    }
  }
});

// 閉じるボタン
modalClose.addEventListener('click', closeModal);

// 背後暗幕クリックで閉じる
modalBackdrop.addEventListener('click', closeModal);

// Esc キーで閉じる
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('is-open')) {
    closeModal();
  }
});
