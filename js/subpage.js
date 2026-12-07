'use strict';

/* =====================================================
  subpage.js — gallery.html / goods.html 共通スクリプト

  - テーマ切り替え（main.js と同じロジック）
  - JSONからカードを生成
  - ギャラリーページのみ モーダルも起動
===================================================== */

/* ─────────────────────────────────────────
  1. テーマ切り替え（localStorage で記憶）
───────────────────────────────────────── */
const themeBtn    = document.getElementById('theme-btn');
const html        = document.documentElement;
const STORAGE_KEY = 'fc-theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    html.setAttribute('data-theme', 'dark');
  } else {
    html.removeAttribute('data-theme');
  }
  if (themeBtn) {
    themeBtn.setAttribute('aria-label',
      theme === 'dark' ? 'ライトモードに切り替える' : 'ダークモードに切り替える'
    );
  }
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    applyTheme(saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }
}

initTheme();

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });
}


/* ─────────────────────────────────────────
  2. ギャラリーカード生成
  data/gallery.json を読み込み #gallery-grid に挿入する
───────────────────────────────────────── */
const galleryGrid = document.getElementById('gallery-grid');

if (galleryGrid) {
  fetch('data/gallery.json')
    .then(r => r.json())
    .then(items => {
      items.forEach(item => {
        const fig = document.createElement('figure');
        fig.className = 'gallery-item modal-trigger';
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

        galleryGrid.appendChild(fig);
      });

      // カード生成後にモーダルを初期化
      initModal();
    })
    .catch(() => {
      galleryGrid.innerHTML = '<p style="color:var(--color-text-sub)">読み込みに失敗しました。</p>';
    });
}


/* ─────────────────────────────────────────
  3. グッズカード生成
  data/goods.json を読み込み #goods-grid に挿入する
───────────────────────────────────────── */
const goodsGrid = document.getElementById('goods-grid');

if (goodsGrid) {
  fetch('data/goods.json')
    .then(r => r.json())
    .then(items => {
      items.forEach(item => {
        const specsHtml = item.specs.map(s => `<li>${s}</li>`).join('');

        const article = document.createElement('article');
        article.className = 'goods-card';

        article.innerHTML = `
          <div class="goods-card__cover">
            <img src="${item.image}" alt="${item.title}" loading="lazy">
          </div>
          <div class="goods-card__body">
            <h2 class="goods-card__title">${item.title}</h2>
            <ul class="goods-card__spec">${specsHtml}</ul>
            <a
              href="${item.url}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--primary"
            >BOOTHで購入する</a>
          </div>
        `;

        goodsGrid.appendChild(article);
      });
    })
    .catch(() => {
      goodsGrid.innerHTML = '<p style="color:var(--color-text-sub)">読み込みに失敗しました。</p>';
    });
}


/* ─────────────────────────────────────────
  4. モーダル（gallery.html のみ使用）
───────────────────────────────────────── */
function initModal() {
  const modal         = document.getElementById('modal');
  const modalImg      = document.getElementById('modal-img');
  const modalClose    = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  if (!modal) return;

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

  // 動的生成されたカードへはイベント委譲で対応
  document.addEventListener('click', e => {
    const trigger = e.target.closest('.modal-trigger');
    if (trigger && modal) {
      openModal(trigger.dataset.modalSrc, trigger.dataset.modalAlt);
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('modal-trigger')) {
      e.preventDefault();
      openModal(e.target.dataset.modalSrc, e.target.dataset.modalAlt);
    }
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (modalClose)    modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
}
