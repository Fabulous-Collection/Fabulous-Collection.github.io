'use strict';

/* =====================================================
  nichika-scenario.js — 七草にちかミニゲームのシナリオデータ

  ■ ここだけ編集すれば、台詞・表情・好感度・エンディングを変えられます。

  ■ 台詞の書き方
    { who: NICHIKA, text: '台詞', face: 'blush' }
      who  : NICHIKA（名前欄に「七草 にちか」）/ '' （地の文・名前欄なし）
      text : 表示テキスト（\n で改行）
      face : 表情（省略すると直前の表情のまま）
             normal / blush(赤面) / angry(ぷく顔) / jitome(ジト目) / smile(笑顔)

  ■ 選択肢の書き方
    {
      label: '選択肢の文言',
      love:  15,                      // 好感度の増減（マイナス可・0〜100 で止まる）
      reply: [ { who, text, face } ], // 選んだ後の反応
    }
===================================================== */

const NICHIKA = '七草 にちか';

/* ─── 基本設定 ─── */
const NICHIKA_CONFIG = {
  startLove:   30,   // 好感度の初期値（%）
  totalScenes: 5,    // 画面上部の「Scene n/5」の分母

  /* 立ち絵（画像が無い場合は枠で表示されます） */
  sprites: {
    normal: 'images/nichika_normal.png',
    blush:  'images/nichika_blush.png',
    angry:  'images/nichika_angry.png',
    jitome: 'images/nichika_jitome.png',
    smile:  'images/nichika_smile.png',
  },
  faceLabels: {
    normal: '普通',
    blush:  '照れ',
    angry:  'ぷく顔',
    jitome: 'ジト目',
    smile:  '笑顔',
  },

  /* 背景画像。上から順に探し、最初に見つかったものを使います。
     どれも無い場合は CSS で描いた仮の部屋が表示されます */
  background: [
    'images/okumono_he255.png',
    'images/nichika_bg.png',
    'images/nichika_bg.jpg',
    'images/nichika_bg.jpeg',
    'images/nichika_bg.webp',
  ],

  /* X ポスト用 URL（公開後のURLに変更してください） */
  siteUrl: 'https://your-username.github.io/FabulousCollection/nichika.html',
};

/* ─── タイトル画面 ─── */
const NICHIKA_TITLE = {
  title:   '魔法のアトリエ',
  caption: '七草にちかと過ごす、ひみつのひととき。\n選択肢で好感度を上げて、素敵な結末を目指そう。',
};

/* ─── オープニングのモノローグ（1行ずつフェードイン） ─── */
const NICHIKA_INTRO = [
  'FabulousCollectionにようこそ',
  'ここはなりたい自分になれる\n可愛いを集める空間です！',
  'どこにあるのーとか考えちゃだめですよ！\nそういう魔法の空間なんです！',
];

/* ─── シーン（0: Opening, 1〜4: Scene 1〜4） ─── */
const NICHIKA_SCENES = [

  /* ── Opening ── */
  {
    lines: [
      { who: '', text: 'やわらかな光がこぼれる、不思議な部屋。\nぬいぐるみ、リボン、色とりどりの布地、そしてミシン。', face: 'normal' },
      { who: '', text: 'その真ん中で、ひとりの少女がオロオロと立ち尽くしている。' },
      { who: NICHIKA, text: 'な、なんですかここ……！？ す、すご……可愛いリボンとか服いっぱい……って、私なんでこんなところに居るんですか！？', face: 'blush' },
    ],
  },

  /* ── Scene 1：可愛い空間と戸惑い ── */
  {
    lines: [
      { who: '', text: 'にちかは棚に並んだリボンや小物を、目を輝かせて見つめている。', face: 'smile' },
      { who: NICHIKA, text: '……こういうの、別に嫌いじゃないですけど。\nほ、ほんとに見てるだけですからね？', face: 'normal' },
    ],
    choices: [
      {
        label: '「にちか、このリボン似合いそう」',
        love:  15,
        reply: [ { who: NICHIKA, text: 'はぁ！？バカ言わないでください！', face: 'blush' } ],
      },
      {
        label: '「可愛いものがいっぱいだね」',
        love:  10,
        reply: [ { who: NICHIKA, text: '……まぁ、それは認めますけど', face: 'normal' } ],
      },
      {
        label: '「にちかにはちょっと甘すぎる？」',
        love:  -5,
        reply: [ { who: NICHIKA, text: 'はー、そういうこと言います？', face: 'jitome' } ],
      },
    ],
  },

  /* ── Scene 2：衣装・ぬい服づくり ── */
  {
    lines: [
      { who: '', text: '作業台のまわりには、フリルたっぷりの衣装やアクセサリーがずらりと並んでいる。' },
      { who: NICHIKA, text: 'これ、全部手作りなんですか？\nレース、すごく綺麗……', face: 'normal' },
    ],
    choices: [
      {
        label: '「にちかも何か作ってみる？」',
        love:  15,
        reply: [ { who: NICHIKA, text: '……やり方、教えてくれるなら', face: 'angry' } ],
      },
      {
        label: '「このドレス、にちかに着てほしいな」',
        love:  20,
        reply: [ { who: NICHIKA, text: 'なっ、何言ってるんですか！', face: 'blush' } ],
      },
      {
        label: '「見てるだけで楽しいね」',
        love:  5,
        reply: [ { who: NICHIKA, text: 'まぁ、夢はありますよね', face: 'normal' } ],
      },
    ],
  },

  /* ── Scene 3：一休みのティータイム ── */
  {
    lines: [
      { who: '', text: '作業台の端に、お茶とお菓子を並べて一休み。' },
      { who: NICHIKA, text: '……ここ、ほんとに落ち着きますね。', face: 'normal' },
      { who: NICHIKA, text: '私、もっとアイドルとしておしゃれも頑張りたいって思ってて……' },
    ],
    choices: [
      {
        label: '「にちかは可愛いよ」',
        love:  20,
        reply: [ { who: NICHIKA, text: '……口先だけなら誰でも言えます', face: 'blush' } ],
      },
      {
        label: '「一緒に“可愛い”を探していこう」',
        love:  15,
        reply: [ { who: NICHIKA, text: '……ずるいです、そういうの', face: 'smile' } ],
      },
      {
        label: '「もっと自信持っていいよ」',
        love:  5,
        reply: [ { who: NICHIKA, text: 'それができたら苦労しませんって', face: 'jitome' } ],
      },
    ],
  },

  /* ── Scene 4：おめかしと約束 ── */
  {
    lines: [
      { who: '', text: 'にちかは小さなリボンを手に取って、そっと髪にあててみた。' },
      { who: NICHIKA, text: '……ど、どうですか。変じゃない、ですか？', face: 'blush' },
    ],
    choices: [
      {
        label: '「すごく似合ってる」と頭を撫でる',
        love:  20,
        reply: [
          { who: NICHIKA, text: '……っ、触らないでください……', face: 'blush' },
          { who: NICHIKA, text: 'でも、ありがとうございますー', face: 'smile' },
        ],
      },
      {
        label: '「今日来てくれて良かった」',
        love:  15,
        reply: [ { who: NICHIKA, text: '私だって、少しは楽しかったですし', face: 'smile' } ],
      },
      {
        label: '「またいつでも遊びにおいで」',
        love:  10,
        reply: [ { who: NICHIKA, text: '気が向いたら、です', face: 'angry' } ],
      },
    ],
  },
];

/* ─── エンディング ───
   好感度が min 以上で到達。min の大きい順に並べてください。 */
const NICHIKA_ENDINGS = [
  {
    min:   85,
    key:   'TRUE END',
    title: '特別な魔法の約束',
    lines: [
      { who: '', text: '窓の外が、ゆっくり夕焼け色に染まっていく。', face: 'normal' },
      { who: NICHIKA, text: 'そろそろ、帰らなきゃですね。' },
      { who: NICHIKA, text: '……あの。', face: 'blush' },
      { who: NICHIKA, text: '……明日も、ここ来てもいいですか？', face: 'smile' },
      { who: '', text: '魔法の空間に、ふたりぶんの笑い声が溶けていった。' },
    ],
  },
  {
    min:   50,
    key:   'NORMAL END',
    title: 'ちょっと素直になれた日',
    lines: [
      { who: '', text: '帰り支度をしながら、にちかがふっと息をついた。', face: 'normal' },
      { who: NICHIKA, text: 'まぁ、たまにはこういうのも悪くないです', face: 'smile' },
      { who: '', text: 'いつもより少しだけ、やわらかな時間だった。' },
    ],
  },
  {
    min:   0,
    key:   'SALT END',
    title: 'ただの迷い子',
    lines: [
      { who: '', text: 'にちかは手にしていたリボンを、そっと棚に戻した。', face: 'normal' },
      { who: NICHIKA, text: '……お邪魔しました。私はもう帰ります', face: 'jitome' },
      { who: '', text: 'ツンとした背中が、魔法の扉の向こうへ消えていった。' },
    ],
  },
];
