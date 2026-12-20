/**
 * Laboratory セクションで表示する制作物（サービス・サイト・ゲーム・コミュニティ等）の一覧。
 * - 現時点では中身が無いため空配列。`items` が空のあいだは Coming Soon プレースホルダーを表示する。
 * - 配列に追記すれば自動的にカードが並ぶデータ駆動構造。
 * - `url` 未設定 or `comingSoon: true` なら個別カードも Coming Soon 表示（クリック無効）。
 */
export type LabCategory = 'service' | 'site' | 'game' | 'community' | 'other';

/**
 * `url` がスラッシュ始まり（`/lab/...` 等）の場合はサイト内ページとみなし、
 * next/link で同一タブ遷移する。`http(s)://` 等の外部 URL は別タブで開く。
 */
export function isInternalUrl(url?: string): boolean {
  return typeof url === 'string' && url.startsWith('/');
}

export interface LabImage {
  src: string;
  /** 代替テキスト */
  alt: string;
}

export interface LabItem {
  id: string;
  /** 制作物名 */
  title: string;
  /** カード本文の説明 */
  description: string;
  /** 公開 URL。未設定なら Coming Soon カードになる */
  url?: string;
  /** 種別（カードの差し色に使用） */
  category: LabCategory;
  /**
   * カード上部に出すサムネイル（public 配下のパス。16:9 前後推奨）。未設定・空なら画像なしカード。
   * 2 枚以上ならドット付きスライダーで切り替える（自動送り 4 秒。reduced-motion 時は自動送り・アニメ無し）。
   */
  images?: LabImage[];
  /** 任意のタグ（使用技術・ジャンル等）。カード下部に並べる */
  tags?: string[];
  /** 明示的に Coming Soon にしたい場合 true */
  comingSoon?: boolean;
}

/**
 * 制作物リスト。
 * 例として足すなら以下のような形:
 *   {
 *     id: 'my-app',
 *     title: 'なにかのアプリ',
 *     description: '〇〇できる Web アプリ。',
 *     url: 'https://example.com',
 *     category: 'service',
 *     tags: ['Next.js', 'TypeScript'],
 *   }
 */
export const labs: LabItem[] = [
  {
    id: 'spopopon',
    title: 'すぽぽぽーん',
    description: 'カエルの子になってインクで陣地を塗り合う、4対4の3Dオンライン対戦ゲーム。PCブラウザですぐ遊べます。',
    url: 'https://spopo-poon.com',
    images: [
      { src: '/lab/spopopon-title.webp', alt: 'すぽぽぽーんのタイトル画面。雪のステージをオレンジと青のチームが塗り合っている' },
      { src: '/lab/spopopon-battle-front.webp', alt: 'ピンクのインクとしぶきの中でこちらを向く水色のカエル' },
      { src: '/lab/spopopon-start.webp', alt: '試合開始直後、公園のステージに立つピンクのカエルの後ろ姿' },
      { src: '/lab/spopopon-battle-shots.webp', alt: 'ピンクのインク弾が飛び交う中を進む水色のカエル' },
      { src: '/lab/spopopon-battle-rain.webp', alt: '泡のようなインク弾が降る中を進むピンクのカエル' },
    ],
    category: 'game',
    tags: ['Game', 'オンライン対戦', 'β版'],
  },
  {
    id: 'koori-no-nukemichi',
    title: 'こおりのぬけみち',
    description: '氷の世界を進むミニゲーム。',
    url: '/lab/koori-no-nukemichi',
    category: 'game',
    tags: ['Game'],
  },
];
