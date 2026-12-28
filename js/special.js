'use strict';

/* =====================================================
  special.js — Special ページの画像全画面表示
  （テーマ切り替え・ドロワーは notice.js が担当）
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
