'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { useReducedMotion } from '@/components/Hero3D/useReducedMotion';
import type { LabImage } from '@/data/labs';
import styles from './Laboratory.module.css';

/** 自動送りの間隔（ミリ秒） */
const INTERVAL_MS = 4000;
/** これ以上横に動かしたらスワイプとみなす（px） */
const SWIPE_PX = 40;

interface Props {
  images: LabImage[];
  /** 制作物名（ボタンの読み上げ用） */
  title: string;
  /** 画像クリック時の遷移先。未指定ならリンクにしない */
  href?: string;
  external?: boolean;
}

// 制作物カード上部の画像スライダー。
// - 2 枚以上: 横スライドで切り替え。下のドットで現在位置を表示・クリックで移動、スワイプ／左右ボタンでも移動
// - 自動送りは INTERVAL_MS ごと。マウスを乗せている間・フォーカス中は止める。reduced-motion 時は自動送りもアニメも無し
// - 画像自体のクリックはカードのリンク先へ（スワイプ直後のクリックは無視）
export function LabThumb({ images, title, href, external }: Props) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;
  const multi = count > 1;
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  // index が変わるたびにタイマーを張り直す（手動で動かした直後にすぐ次へ飛ばないように）
  useEffect(() => {
    if (!multi || reduced || paused) return;
    const id = window.setTimeout(() => go(1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, multi, reduced, paused, go]);

  const onPointerDown = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onPointerUp = (e: PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s || !multi) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (swiped.current) {
      e.preventDefault();
      e.stopPropagation();
      swiped.current = false;
    }
  };

  const track = (
    <div
      className={`${styles.track} ${reduced ? styles.noAnim : ''}`}
      style={{ transform: `translateX(-${index * 100}%)` }}
    >
      {images.map((img, i) => (
        <div key={img.src} className={styles.slide} aria-hidden={i === index ? undefined : true}>
          <Image
            src={img.src}
            alt={img.alt}
            fill
            draggable={false}
            sizes="(max-width: 640px) 100vw, 360px"
            className={styles.thumbImg}
          />
        </div>
      ))}
    </div>
  );

  // 画像部分のリンクは本文側リンクと同じ遷移先の重複なので、読み上げ・Tab 移動からは外す
  const linkProps = {
    className: styles.thumbLink,
    tabIndex: -1,
    'aria-hidden': true as const,
    draggable: false,
    onClickCapture,
  };
  let viewport = <div className={styles.thumbLink}>{track}</div>;
  if (href && external) {
    viewport = (
      <a href={href} target="_blank" rel="noopener noreferrer" {...linkProps}>
        {track}
      </a>
    );
  } else if (href) {
    viewport = (
      <Link href={href} {...linkProps}>
        {track}
      </Link>
    );
  }

  return (
    <div
      className={styles.thumb}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (start.current = null)}
      // リンク・画像のネイティブドラッグがスワイプを横取りしないようにする
      onDragStart={(e) => e.preventDefault()}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {viewport}
      {multi && (
        <>
          <button type="button" className={`${styles.navBtn} ${styles.navPrev}`} onClick={() => go(-1)} aria-label={`${title}：前の画像`}>
            <Chevron dir="left" />
          </button>
          <button type="button" className={`${styles.navBtn} ${styles.navNext}`} onClick={() => go(1)} aria-label={`${title}：次の画像`}>
            <Chevron dir="right" />
          </button>
          <div className={styles.dots}>
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`${title}：${i + 1}枚目の画像を表示`}
                aria-current={i === index ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
