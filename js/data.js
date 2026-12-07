/**
 * data.js — ギャラリー・グッズのデータ定義
 *
 * 画像やタイトルを追加・編集するときはこのファイルだけ変更してください。
 * fetch不要のため、ローカル環境でもそのまま動作します。
 */

'use strict';

/* =====================================================
  ギャラリーデータ
  追加: オブジェクトをコピーして末尾に追加するだけです。
===================================================== */
const GALLERY_DATA = [
  {
    src:   'images/rosekiri.jpg',
    title: '迷迭香リカさん主催ローゼン合同寄稿　霧子'
  },
  {
    src:   'images/rosetoru.png',
    title: '迷迭香リカさん主催ローゼン合同寄稿　透'
  },
  {
    src:   'images/rinamaoku.png',
    title: 'りなまお'
  },
  {
    src:   'images/ri-su.png',
    title: 'リー清'
  },
  {
    src:   'images/case.jpg',
    title: '硬質ケース'
  },
  {
    src:   'images/gekiyaku.jpg',
    title: '劇薬中毒'
  },
];

/* =====================================================
  グッズデータ
  追加: オブジェクトをコピーして末尾に追加するだけです。
===================================================== */
const GOODS_DATA = [
  {
    title: 'Sugar Berry',
    image: 'images/sugar.png',
    specs: ['黒×ピンクテーマの13名による合同誌 / フルカラー', '28p', '￥1,000'],
    url:   'https://fabulous-col.booth.pm/items/9168915'
  },
  {
    title: 'めいふゆアクスタ',
    image: 'images/meihuyu.png',
    specs: ['アクリルスタンド', '110mm×170㎜', '￥1,000'],
    url:   'https://fabulous-col.booth.pm/items/9168273'
  },
  {
    title: 'ぬい服',
    image: 'images/nui.jpg',
    specs: ['ちびぐるみサイズ', '￥1,500'],
    url:   'https://fabulous-col.booth.pm/items/9168842'
  },
  {
    title: 'りなまおアクスタ',
    image: 'images/rinamao.jpeg',
    specs: ['アクリルスタンド', '90mm×135㎜', '￥1,000'],
    url:   'https://fabulous-col.booth.pm/items/8557069'
  },
  {
    title: '透明ポストカード',
    image: 'images/poska.jpeg',
    specs: ['￥200'],
    url:   'https://fabulous-col.booth.pm/items/8557060'
  },
];
