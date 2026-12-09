'use strict';

/* =====================================================
  omikuji.js — おみくじページ

  ■ 運勢データの編集方法
  FORTUNES 配列の各オブジェクトを編集してください。
    grade   : 表示する運勢名
    message : カードに表示する一言メッセージ
    lucky   : ラッキーアイテム
    weight  : 抽選の重み（大きいほど出やすい）
    rare    : true にすると金色の特別スタイルが適用される
===================================================== */

const FORTUNES = [
  /* ───── 大吉 ───── */
  {
    grade:   '大吉',
    message: '全力で走り抜けた先に、\nあなただけの輝きが待っている。',
    lucky:   'ピンクのリボン',
    weight:  5,
    rare:    false,
  },
  {
    grade:   '大吉',
    message: '信じて進んだ道が、\n今日、花を咲かせる。',
    lucky:   '好きな曲のサビ',
    weight:  5,
    rare:    false,
  },
  {
    grade:   '大吉',
    message: 'あなたの笑顔が、\n誰かの一日を救っている。',
    lucky:   '鏡の前の自分',
    weight:  5,
    rare:    false,
  },

  /* ───── 中吉 ───── */
  {
    grade:   '中吉',
    message: '丁寧に積み重ねた日々が、\nそっとあなたを押し上げてくれる。',
    lucky:   '白いノート',
    weight:  8,
    rare:    false,
  },
  {
    grade:   '中吉',
    message: '迷ったときは、\n直感を信じてみて。たいてい正しい。',
    lucky:   '新しい文房具',
    weight:  8,
    rare:    false,
  },
  {
    grade:   '中吉',
    message: '誰かに連絡してみると、\n思わぬ嬉しいことが起こりそう。',
    lucky:   'スマートフォン',
    weight:  9,
    rare:    false,
  },

  /* ───── 小吉 ───── */
  {
    grade:   '小吉',
    message: '小さな発見が、今日を特別な日に変える。\n見逃さないで。',
    lucky:   'お気に入りのマグカップ',
    weight:  10,
    rare:    false,
  },
  {
    grade:   '小吉',
    message: '今日の「なんとなく」を\n大切にしてみて。答えはそこにある。',
    lucky:   '窓から見える空',
    weight:  10,
    rare:    false,
  },
  {
    grade:   '小吉',
    message: '焦らなくていい。\n一歩一歩が、ちゃんと積み上がっている。',
    lucky:   '読みかけの本',
    weight:  10,
    rare:    false,
  },

  /* ───── 末吉 ───── */
  {
    grade:   '末吉',
    message: '焦らなくていい。\nゆっくり進む歩みにも、ちゃんと意味がある。',
    lucky:   '星形のアクセサリー',
    weight:  7,
    rare:    false,
  },
  {
    grade:   '末吉',
    message: '今はまだ準備中。\n静かに力を蓄えているあなたは、強い。',
    lucky:   '温かいスープ',
    weight:  7,
    rare:    false,
  },
  {
    grade:   '末吉',
    message: '小休止もいい運命の一部。\n深呼吸して、また歩き出そう。',
    lucky:   'お気に入りのブランケット',
    weight:  6,
    rare:    false,
  },

  /* ───── 超大吉（レア） ───── */
  {
    grade:   '超大吉',
    message: 'おめでとう。\nこれはとびきりのラッキーデー。\n思い切って踏み出してみて。',
    lucky:   'Fabulous Collectionの新作',
    weight:  3,
    rare:    true,
  },
  {
    grade:   '超大吉',
    message: '全部うまくいく日。\n願ったことが、現実に近づいている。',
    lucky:   '夜空の一番星',
    weight:  3,
    rare:    true,
  },
  {
    grade:   '超大吉',
    message: 'あなたの努力が\nついに報われるとき。受け取って。',
    lucky:   'ピンクのお花',
    weight:  2,
    rare:    true,
  },

  /* ───── 凶 ───── */
  {
    grade:   '凶',
    message: '立ち止まることも、旅の一部。\n休んで、また歩き出せばいい。',
    lucky:   '温かいお茶',
    weight:  1,
    rare:    false,
  },
  {
    grade:   '凶',
    message: '今日は無理せず、\n自分を甘やかしていい日。',
    lucky:   '好きなお菓子',
    weight:  1,
    rare:    false,
  },
  {
    grade:   '凶',
    message: 'どん底は、上しかない場所。\n今夜はゆっくり眠って。',
    lucky:   'ふかふかの枕',
    weight:  1,
    rare:    false,
  },
];

/* ─────────────────────────────────────────
  テーマ復元（トップページで選んだ設定を引き継ぐ）
───────────────────────────────────────── */
const STORAGE_KEY = 'fc-theme';
const html        = document.documentElement;

(function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'dark') {
    html.setAttribute('data-theme', 'dark');
  }
  /* テーマボタンの ● / ○ 表示も更新 */
  const themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.setAttribute('aria-label',
      saved === 'dark' ? 'ライトモードに切り替える' : 'ダークモードに切り替える'
    );
    themeBtn.addEventListener('click', () => {
      const isDark = html.getAttribute('data-theme') === 'dark';
      if (isDark) {
        html.removeAttribute('data-theme');
        localStorage.setItem(STORAGE_KEY, 'light');
        themeBtn.setAttribute('aria-label', 'ダークモードに切り替える');
      } else {
        html.setAttribute('data-theme', 'dark');
        localStorage.setItem(STORAGE_KEY, 'dark');
        themeBtn.setAttribute('aria-label', 'ライトモードに切り替える');
      }
    });
  }
})();

/* ─────────────────────────────────────────
  ドロワーメニュー（index.html と同じロジック）
───────────────────────────────────────── */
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

/* ─────────────────────────────────────────
  おみくじロジック
───────────────────────────────────────── */
const drawBtn      = document.getElementById('draw-btn');
const retryBtn     = document.getElementById('retry-btn');
const tweetBtn     = document.getElementById('tweet-btn');
const card         = document.getElementById('omikuji-card');
const actDraw      = document.getElementById('actions-draw');
const actResult    = document.getElementById('actions-result');
const resultGrade  = document.getElementById('result-grade');
const resultMsg    = document.getElementById('result-message');
const resultLucky  = document.getElementById('result-lucky');

/** 重み付き抽選 */
function drawFortune() {
  const total  = FORTUNES.reduce((s, f) => s + f.weight, 0);
  let   rand   = Math.random() * total;
  for (const f of FORTUNES) {
    rand -= f.weight;
    if (rand <= 0) return f;
  }
  return FORTUNES[0];
}

/** 結果をカード裏面に書き込む */
function applyResult(fortune) {
  resultGrade.textContent = fortune.grade;
  resultGrade.className   = 'omikuji-result__grade' + (fortune.rare ? ' is-rare' : '');
  /* 改行コードを <br> に変換 */
  resultMsg.innerHTML     = fortune.message.replace(/\n/g, '<br>');
  resultLucky.textContent = fortune.lucky;
}

/** Xポストボタンの URL を組み立てる */
function buildTweetUrl(fortune) {
  const siteUrl = 'https://your-username.github.io/FabulousCollection/'; // ← 公開URLに変更してください
  const text    = `【Fabulous Collection おみくじ】\n${fortune.grade}\n「${fortune.message.replace(/\n/g, '')}」\nLucky: ${fortune.lucky}\n${siteUrl}omikuji.html`;
  return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text);
}

/** おみくじを引くメイン処理 */
function doDraw() {
  /* ボタンを無効化して連打防止 */
  drawBtn.disabled = true;

  const fortune = drawFortune();
  applyResult(fortune);
  tweetBtn.href = buildTweetUrl(fortune);

  /* フリップ開始 */
  card.classList.add('is-flipping');

  /* 0.6s 後に flip クラスを付与（回転の中間で面が変わるタイミング） */
  setTimeout(() => {
    card.classList.add('is-flipped');
  }, 600);

  /* 1.2s 後にアニメーション終了 → 結果ボタンを表示 */
  setTimeout(() => {
    card.classList.remove('is-flipping');

    /* 裏面の aria-hidden を外してスクリーンリーダーに読ませる */
    card.querySelector('.omikuji-card__back').removeAttribute('aria-hidden');
    card.querySelector('.omikuji-card__front').setAttribute('aria-hidden', 'true');

    actDraw.hidden   = true;
    actResult.hidden = false;
  }, 1200);
}

/** リセット処理 */
function doRetry() {
  card.classList.remove('is-flipped', 'is-flipping');

  card.querySelector('.omikuji-card__back').setAttribute('aria-hidden', 'true');
  card.querySelector('.omikuji-card__front').removeAttribute('aria-hidden');

  actResult.hidden = true;
  actDraw.hidden   = false;
  drawBtn.disabled = false;
}

drawBtn.addEventListener('click', doDraw);
retryBtn.addEventListener('click', doRetry);

/* カード自体をタップしても引けるように（待機中のみ） */
card.addEventListener('click', () => {
  if (!card.classList.contains('is-flipped') && !drawBtn.disabled) {
    doDraw();
  }
});
