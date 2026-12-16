'use strict';

/* =====================================================
  nichika.js — 七草にちかミニゲームのエンジン
  シナリオは js/nichika-scenario.js を編集してください。
  （テーマ切り替え・ドロワーは notice.js が担当）
===================================================== */

const nk = (id) => document.getElementById(id);

const NK = {
  title:   nk('nk-title'),
  play:    nk('nk-play'),
  result:  nk('nk-result'),
  scene:   nk('nk-scene'),
  fill:    nk('nk-love-fill'),
  num:     nk('nk-love-num'),
  bg:      nk('nk-bg'),
  sprite:  nk('nk-sprite'),
  img:     nk('nk-sprite-img'),
  ph:      nk('nk-sprite-ph'),
  phFace:  nk('nk-ph-face'),
  pops:    nk('nk-pops'),
  bottom:  nk('nk-bottom'),
  choices: nk('nk-choices'),
  textbox: nk('nk-textbox'),
  name:    nk('nk-name'),
  text:    nk('nk-text'),
  next:    nk('nk-next'),
  intro:   nk('nk-intro'),
  introLines: nk('nk-intro-lines'),
  introHint:  nk('nk-intro-hint'),
};

const TYPE_SPEED_MS   = 32;    // 1文字あたりの表示間隔
const INTRO_REVEAL_MS = 1900;  // モノローグ1行ごとの間隔

const nkState = {
  phase:   'title',   // title | intro | room | play | result
  love:    0,
  face:    null,
  lines:   [],
  index:   0,
  onDone:  null,
  typing:  false,
  full:    '',
  timer:   null,
  waiting: false,     // 選択肢の表示中
};

let introTimer = null;
let introShown = 0;

/* ─── タイトル画面 ─── */
nk('nk-title-name').textContent    = NICHIKA_TITLE.title;
nk('nk-title-caption').textContent = NICHIKA_TITLE.caption;

/* ─── 背景画像（あれば CSS 背景より優先） ─── */
(function loadBackground() {
  const candidates = [].concat(NICHIKA_CONFIG.background);

  function tryNext(i) {
    if (i >= candidates.length) return;   // 無ければ CSS の仮背景のまま

    const probe = new Image();
    probe.onload = () => {
      NK.bg.style.backgroundImage = `url("${candidates[i]}")`;
      NK.bg.classList.add('has-image');
    };
    probe.onerror = () => tryNext(i + 1);
    probe.src = candidates[i];
  }

  tryNext(0);
})();

/* ─── 立ち絵：読み込めない間は枠を表示 ─── */
/* 画像が読み込めたら枠を隠し、読み込めなければ枠を出す */
NK.img.addEventListener('load', () => {
  NK.img.hidden = false;
  NK.ph.hidden  = true;
});
NK.img.addEventListener('error', () => {
  NK.img.hidden = true;
  NK.ph.hidden  = false;
});

function setFace(face) {
  if (!face || !NICHIKA_CONFIG.sprites[face] || face === nkState.face) return;

  nkState.face = face;
  NK.ph.dataset.face = face;
  NK.phFace.textContent = '（' + NICHIKA_CONFIG.faceLabels[face] + '）';
  NK.img.src = NICHIKA_CONFIG.sprites[face];

  /* 表情が変わるたびにぴょこっと動かす */
  NK.sprite.classList.remove('is-pop');
  void NK.sprite.offsetWidth;
  NK.sprite.classList.add('is-pop');
}

/* ─── 画面切り替え ─── */
function showScreen(target) {
  [NK.title, NK.play, NK.result].forEach((s) => { s.hidden = (s !== target); });
}

/* ─── 好感度 ─── */
function renderLove() {
  NK.fill.style.width = nkState.love + '%';
  NK.num.textContent  = nkState.love + '%';
}

function changeLove(delta) {
  nkState.love = Math.min(100, Math.max(0, nkState.love + delta));
  renderLove();
  if (delta === 0) return;

  const pop = document.createElement('span');
  pop.className = 'nk-pop' + (delta < 0 ? ' nk-pop--down' : '');
  pop.textContent = (delta > 0 ? '♥ +' : '♥ ') + delta;
  NK.pops.appendChild(pop);
  pop.addEventListener('animationend', () => pop.remove());
}

/* ─── オープニング：モノローグ ─── */
function startIntro() {
  nkState.phase = 'intro';
  clearTimeout(introTimer);

  NK.intro.hidden = false;
  NK.intro.classList.remove('is-out');
  NK.introHint.hidden = true;
  NK.introLines.innerHTML = '';

  NICHIKA_INTRO.forEach((t) => {
    const p = document.createElement('p');
    p.className = 'nk-intro__line';
    p.textContent = t;
    NK.introLines.appendChild(p);
  });

  introShown = 0;
  revealIntroLine();
}

function revealIntroLine() {
  const lines = NK.introLines.children;
  if (introShown < lines.length) {
    lines[introShown].classList.add('is-on');
    introShown += 1;
  }
  if (introShown < lines.length) {
    introTimer = setTimeout(revealIntroLine, INTRO_REVEAL_MS);
  } else {
    introTimer = setTimeout(() => { NK.introHint.hidden = false; }, 1400);
  }
}

function onIntroTap() {
  if (nkState.phase !== 'intro') return;
  clearTimeout(introTimer);

  const lines = NK.introLines.children;
  if (introShown < lines.length) {
    /* 未表示の行があれば、次の行を今すぐ表示 */
    revealIntroLine();
  } else if (NK.introHint.hidden) {
    NK.introHint.hidden = false;
  } else {
    endIntro();
  }
}

function endIntro() {
  nkState.phase = 'room';
  NK.intro.classList.add('is-out');   // 黒 → 部屋へフェード

  setTimeout(() => {
    NK.intro.hidden = true;
    setFace('normal');
    NK.sprite.classList.add('is-in'); // にちかが現れる
  }, 1100);

  setTimeout(() => {
    nkState.phase = 'play';
    NK.bottom.hidden = false;
    playScene(0);
  }, 2200);
}

NK.intro.addEventListener('click', onIntroTap);
NK.intro.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onIntroTap(); }
});

/* ─── タイプライター ─── */
function typeText(text) {
  clearInterval(nkState.timer);

  const chars = Array.from(text);
  let n = 0;

  nkState.full   = text;
  nkState.typing = true;
  NK.text.textContent = '';
  NK.next.hidden = true;

  nkState.timer = setInterval(() => {
    n += 1;
    NK.text.textContent = chars.slice(0, n).join('');
    if (n >= chars.length) finishTyping();
  }, TYPE_SPEED_MS);
}

function finishTyping() {
  clearInterval(nkState.timer);
  nkState.typing = false;
  NK.text.textContent = nkState.full;
  NK.next.hidden = false;
}

/* ─── テキスト送り ─── */
function startLines(lines, onDone) {
  nkState.lines  = lines || [];
  nkState.index  = 0;
  nkState.onDone = onDone;

  if (nkState.lines.length === 0) { onDone(); return; }
  showLine();
}

function showLine() {
  const line = nkState.lines[nkState.index];

  if (line.face) setFace(line.face);

  NK.name.textContent = line.who || '';
  NK.name.hidden      = !line.who;
  NK.text.classList.toggle('is-narration', !line.who);

  typeText(line.text);
}

function onTextboxTap() {
  if (nkState.waiting) return;

  /* 文字送り中のタップは「全文表示」にスキップ */
  if (nkState.typing) { finishTyping(); return; }

  nkState.index += 1;
  if (nkState.index < nkState.lines.length) {
    showLine();
  } else {
    nkState.onDone();
  }
}

NK.textbox.addEventListener('click', onTextboxTap);
NK.textbox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTextboxTap(); }
});

/* ─── シーン進行 ─── */
function playScene(i) {
  const scene = NICHIKA_SCENES[i];
  NK.scene.textContent = `Scene ${i + 1}/${NICHIKA_CONFIG.totalScenes}`;

  startLines(scene.lines, () => {
    if (scene.choices) showChoices(scene, i); else goNext(i);
  });
}

function goNext(i) {
  if (i + 1 < NICHIKA_SCENES.length) playScene(i + 1); else playEnding();
}

function showChoices(scene, i) {
  nkState.waiting = true;
  NK.next.hidden  = true;
  NK.choices.innerHTML = '';

  scene.choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nk-choice';
    btn.textContent = choice.label;
    btn.style.animationDelay = (idx * 0.1) + 's';   // 下からふわっと順に出現
    btn.addEventListener('click', () => selectChoice(scene, i, choice));
    NK.choices.appendChild(btn);
  });

  NK.choices.hidden = false;
}

function selectChoice(scene, i, choice) {
  NK.choices.hidden = true;
  nkState.waiting   = false;

  changeLove(choice.love || 0);
  startLines(choice.reply, () => goNext(i));
}

/* ─── エンディング ─── */
function playEnding() {
  const ending =
    NICHIKA_ENDINGS.find((e) => nkState.love >= e.min) ||
    NICHIKA_ENDINGS[NICHIKA_ENDINGS.length - 1];

  NK.scene.textContent = 'Ending';
  startLines(ending.lines, () => showResult(ending));
}

function showResult(ending) {
  nk('nk-end-key').textContent   = ending.key;
  nk('nk-end-title').textContent = ending.title;
  nk('nk-end-love').textContent  = nkState.love;

  /* ポスト内容：結果タイトル ＋ URL のみ（ハッシュタグなし） */
  const post = `【${NICHIKA_TITLE.title}】\n${ending.key}「${ending.title}」\n${NICHIKA_CONFIG.siteUrl}`;
  nk('nk-end-tweet').href =
    'https://twitter.com/intent/tweet?text=' + encodeURIComponent(post);

  nkState.phase = 'result';
  showScreen(NK.result);
}

/* ─── 開始・リスタート ─── */
function startGame() {
  clearInterval(nkState.timer);
  clearTimeout(introTimer);

  nkState.love    = NICHIKA_CONFIG.startLove;
  nkState.face    = null;
  nkState.waiting = false;
  nkState.typing  = false;
  renderLove();

  NK.scene.textContent = `Scene 1/${NICHIKA_CONFIG.totalScenes}`;
  NK.sprite.classList.remove('is-in', 'is-pop');
  NK.bottom.hidden  = true;
  NK.choices.hidden = true;
  NK.pops.innerHTML = '';
  NK.text.textContent = '';
  NK.name.textContent = '';

  showScreen(NK.play);
  startIntro();
}

nk('nk-start-btn').addEventListener('click', startGame);
nk('nk-retry-btn').addEventListener('click', startGame);
