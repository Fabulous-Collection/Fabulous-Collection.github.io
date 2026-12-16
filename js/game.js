'use strict';

/* =====================================================
  game.js — 恋愛ゲームのエンジン
  シナリオは js/game-data.js を編集してください。
  （テーマ切り替え・ドロワーは notice.js が担当）
===================================================== */

/* ─── 要素 ─── */
const $ = (id) => document.getElementById(id);

const screenTitle = $('screen-title');
const screenPlay  = $('screen-play');
const screenEnd   = $('screen-end');

const loveFill  = $('love-fill');
const loveNum   = $('love-num');
const stage     = $('game-stage');
const charImg   = $('char-img');
const charPh    = $('char-placeholder');
const textbox   = $('textbox');
const lineName  = $('line-name');
const lineText  = $('line-text');
const lineNext  = $('line-next');
const choicesEl = $('choices');

/* ─── 状態 ─── */
const state = {
  love:    0,
  lines:   [],
  index:   0,
  onDone:  null,
  waiting: false,   // 選択肢の表示中は true（テキスト送りを無効化）
};

/* ─── 初期表示 ─── */
$('title-name').textContent    = GAME_TITLE.title;
$('title-caption').textContent = GAME_TITLE.caption;

/* キャラ画像: 読み込めない場合は枠（イニシャル）を表示 */
charPh.textContent = GAME_CHARACTER.name;
charImg.alt        = GAME_CHARACTER.name;
charImg.addEventListener('error', () => { charImg.hidden = true; });
charImg.addEventListener('load',  () => { charImg.hidden = false; });
charImg.src = GAME_CHARACTER.image;

/* ─── 画面切り替え ─── */
function showScreen(target) {
  [screenTitle, screenPlay, screenEnd].forEach((s) => { s.hidden = (s !== target); });
}

/* ─── 好感度 ─── */
function updateLove(delta) {
  state.love = Math.max(0, state.love + delta);
  loveNum.textContent = state.love;
  loveFill.style.width = Math.min(100, (state.love / MAX_LOVE) * 100) + '%';

  if (delta !== 0) popLove(delta);
}

/** 好感度の増減を ♥ +2 のようにふわっと表示 */
function popLove(delta) {
  const pop = document.createElement('span');
  pop.className = 'game-pop' + (delta < 0 ? ' game-pop--down' : '');
  pop.textContent = (delta > 0 ? '♥ +' : '♥ ') + delta;
  stage.appendChild(pop);
  pop.addEventListener('animationend', () => pop.remove());
}

/* ─── テキスト送り ─── */
function startLines(lines, onDone) {
  state.lines  = lines || [];
  state.index  = 0;
  state.onDone = onDone;

  if (state.lines.length === 0) {
    onDone();
    return;
  }
  showLine();
}

function showLine() {
  const line = state.lines[state.index];
  lineName.textContent = line.who || '';
  lineName.hidden      = !line.who;
  lineText.textContent = line.text;
  lineText.classList.toggle('is-narration', !line.who);

  /* 台詞が切り替わるたびにフェードインを再生 */
  lineText.classList.remove('is-anim');
  void lineText.offsetWidth;
  lineText.classList.add('is-anim');

  lineNext.hidden = false;
}

function advance() {
  if (state.waiting) return;

  state.index += 1;
  if (state.index < state.lines.length) {
    showLine();
  } else {
    state.onDone();
  }
}

textbox.addEventListener('click', advance);
textbox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    advance();
  }
});

/* ─── シーン進行 ─── */
function playScene(id) {
  const scene = GAME_SCENES[id];
  if (!scene) { finish(); return; }

  startLines(scene.lines, () => {
    if (scene.choices) {
      showChoices(scene);
    } else if (scene.next) {
      playScene(scene.next);
    } else {
      finish();
    }
  });
}

function showChoices(scene) {
  state.waiting   = true;
  lineNext.hidden = true;
  choicesEl.innerHTML = '';

  scene.choices.forEach((choice) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-choice';
    btn.textContent = choice.label;
    btn.addEventListener('click', () => selectChoice(scene, choice));
    choicesEl.appendChild(btn);
  });

  choicesEl.hidden = false;
}

function selectChoice(scene, choice) {
  choicesEl.hidden = true;
  state.waiting    = false;

  updateLove(choice.love || 0);

  const next = choice.next || scene.next;
  startLines(choice.reply, () => {
    if (next) playScene(next); else finish();
  });
}

/* ─── エンディング ─── */
function finish() {
  const ending =
    GAME_ENDINGS.find((e) => state.love >= e.min) ||
    GAME_ENDINGS[GAME_ENDINGS.length - 1];

  $('end-title').textContent = ending.title;
  $('end-love').textContent  = state.love;
  $('end-max').textContent   = MAX_LOVE;
  $('end-text').textContent  = ending.text;

  /* ↓ 公開URLに変更してください */
  const siteUrl = 'https://your-username.github.io/FabulousCollection/';
  const post =
    `【${GAME_TITLE.title}】\n${ending.title}（好感度 ${state.love}/${MAX_LOVE}）\n${siteUrl}game.html`;
  $('end-tweet').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(post);

  showScreen(screenEnd);
}

/* ─── 開始・リトライ ─── */
function startGame() {
  state.love    = 0;
  state.waiting = false;
  loveNum.textContent  = '0';
  loveFill.style.width = '0%';
  choicesEl.hidden     = true;

  showScreen(screenPlay);
  playScene(GAME_START);
}

$('start-btn').addEventListener('click', startGame);
$('retry-btn').addEventListener('click', startGame);
