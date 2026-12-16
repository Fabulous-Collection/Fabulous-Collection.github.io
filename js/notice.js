'use strict';

/* =====================================================
  notice.js — 注意書きページ
  テーマ復元 ＋ ドロワーメニュー
===================================================== */

/* テーマ（トップで選んだ設定を引き継ぎ、ここでも切り替え可能） */
const STORAGE_KEY = 'fc-theme';
const html        = document.documentElement;
const themeBtn    = document.getElementById('theme-btn');

if (localStorage.getItem(STORAGE_KEY) === 'dark') {
  html.setAttribute('data-theme', 'dark');
}

themeBtn.addEventListener('click', () => {
  const isDark = html.getAttribute('data-theme') === 'dark';
  if (isDark) {
    html.removeAttribute('data-theme');
    localStorage.setItem(STORAGE_KEY, 'light');
  } else {
    html.setAttribute('data-theme', 'dark');
    localStorage.setItem(STORAGE_KEY, 'dark');
  }
});

/* ドロワーメニュー */
const menuBtn       = document.getElementById('menu-btn');
const drawer        = document.getElementById('drawer');
const drawerOverlay = document.getElementById('drawer-overlay');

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
drawer.querySelectorAll('.drawer__link').forEach(link => {
  link.addEventListener('click', closeDrawer);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
    closeDrawer();
    menuBtn.focus();
  }
});
