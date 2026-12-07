'use strict';

/**
 * main.js — FabulousCollection サークルサイト
 * ※ data.js を先に読み込んでから使用すること
 *
 * 担当機能:
 *  1. ローディングオーバーレイ
 *  2. テーマ切り替え（ライト / ダーク）
 *  3. ハンバーガーボタン ＆ ドロワーメニュー
 *  4. スクロールフェードイン（IntersectionObserver）
 *  5. トップページ用カード生成（Gallery 6件 / Goods 3件）
 *  6. 画像拡大モーダル
 */


/* =====================================================
  1. ローディングオーバーレイ
===================================================== */
const LOADING_WAIT_MS = 1050;
const loadingOverlay  = document.getElementById('loading-overlay');

function hideLoadingOverlay() {
  loadingOverlay.classList.add('is-hidden');
  loadingOverlay.addEventListener('transitionend', () => {
    loadingOverlay.style.display = 'none';
  }, { once: true });
}

window.addEventListener('load', () => {
  setTimeout(hideLoadingOverlay, LOADING_WAIT_MS);
});

setTimeout(() => {
  if (!loadingOverlay.classList.contains('is-hidden')) hideLoadingOverlay();
}, 3000);


/* =====================================================
  2. テーマ切り替え
===================================================== */
const themeBtn    = document.getElementById('theme-btn');
const html        = document.documentElement;
const STORAGE_KEY = 'fc-theme';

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

(function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }
})();

themeBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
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

function openDrawer() {
  menuBtn.classList.add('is-open');
  menuBtn.setAttribute('aria-expanded', 'true');
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  drawerOverlay.classList.add('is-visible');
  document.body.classList.add('no-scroll');
}

function closeDrawer() {
  menuBtn.classList.remove('is-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  drawerOverlay.classList.remove('is-visible');
  document.body.classList.remove('no-scroll');
}

menuBtn.addEventListener('click', () => {
  menuBtn.classList.contains('is-open') ? closeDrawer() : openDrawer();
});

drawerOverlay.addEventListener('click', closeDrawer);

drawerLinks.forEach(link => {
  link.addEventListener('click', closeDrawer);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
    closeDrawer();
    menuBtn.focus();
  }
});


/* =====================================================
  4. スクロールフェードイン（IntersectionObserver）
  ※ カード生成より先に定義することで、後から observe() できる
===================================================== */
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

// 静的な .fade-in-target を登録
document.querySelectorAll('.fade-in-target').forEach(el => fadeObserver.observe(el));


/* =====================================================
  5. トップページ用カード生成
  GALLERY_DATA / GOODS_DATA は data.js で定義済み
===================================================== */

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
  GALLERY_DATA.slice(0, 6).forEach((item, index) => {
    const card = createGalleryCard(item);
    if (index >= 4) card.classList.add('gallery-item--pc-only');
    galleryGrid.appendChild(card);
    fadeObserver.observe(card);
  });
}

if (goodsGrid) {
  GOODS_DATA.slice(0, 3).forEach(item => {
    const card = createGoodsCard(item);
    goodsGrid.appendChild(card);
    fadeObserver.observe(card);
  });
}


/* =====================================================
  6. 画像拡大モーダル
===================================================== */
const modal         = document.getElementById('modal');
const modalImg      = document.getElementById('modal-img');
const modalClose    = document.getElementById('modal-close');
const modalBackdrop = document.getElementById('modal-backdrop');

function openModal(src, alt) {
  modalImg.src = src;
  modalImg.alt = alt || '';
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  modalClose.focus();
}

function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  setTimeout(() => { modalImg.src = ''; modalImg.alt = ''; }, 300);
}

// イベント委譲（動的生成カードにも対応）
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('.modal-trigger');
  if (trigger && trigger.dataset.modalSrc) {
    openModal(trigger.dataset.modalSrc, trigger.dataset.modalAlt);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('is-open')) {
    closeModal();
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const trigger = e.target.closest('.modal-trigger');
    if (trigger && trigger.dataset.modalSrc) {
      e.preventDefault();
      openModal(trigger.dataset.modalSrc, trigger.dataset.modalAlt);
    }
  }
});

modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);
