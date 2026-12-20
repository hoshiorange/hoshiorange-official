'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/components/Hero3D/useReducedMotion';
import type { LabImage } from '@/data/labs';
import styles from './Laboratory.module.css';

/** 切り替え間隔（ミリ秒） */
const INTERVAL_MS = 4000;

// 制作物カード上部のサムネイル。2 枚以上ならクロスフェードで順に切り替える。
// reduced-motion 時・1 枚のときは 1 枚目を固定表示する。
export function LabThumb({ images }: { images: LabImage[] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const rotating = images.length > 1 && !reduced;

  useEffect(() => {
    if (!rotating) {
      setIndex(0);
      return;
    }
    const id = window.setInterval(() => setIndex((i) => (i + 1) % images.length), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [rotating, images.length]);

  return (
    <div className={styles.thumb}>
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={i === index ? img.alt : ''}
          aria-hidden={i === index ? undefined : true}
          fill
          sizes="(max-width: 640px) 100vw, 360px"
          priority={false}
          className={`${styles.thumbImg} ${i === index ? styles.active : ''}`}
        />
      ))}
    </div>
  );
}
