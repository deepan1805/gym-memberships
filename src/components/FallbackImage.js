'use client';

import { useState } from 'react';
import { placeholder } from '@/lib/helpers';

export default function FallbackImage({ src, label, index = 0, className = '' }) {
  const fallback = placeholder(label, index);
  const [imgSrc, setImgSrc] = useState(src || fallback);

  return (
    <img
      className={className}
      src={imgSrc}
      alt={label}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
    />
  );
}
