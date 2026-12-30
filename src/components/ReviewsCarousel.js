'use client';

import { useEffect, useState } from 'react';
import { useStore } from './StoreProvider';

export default function ReviewsCarousel() {
  const { data } = useStore();
  const items = (data?.testimonials || []).filter((t) => t.approved);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [items.length]);

  if (!items.length) return <p className="text-muted">No reviews yet.</p>;
  const safeIndex = index % items.length;

  return (
    <div id="reviews" className="carousel slide">
      <div className="carousel-inner text-center px-5">
        {items.map((t, i) => (
          <div
            key={t.id}
            className={`carousel-item ${i === safeIndex ? 'active' : ''}`}
          >
            <div className="p-4">
              <div
                className="text-accent fs-4"
                aria-label={`${Number(t.rating)} out of 5`}
              >
                {'★'.repeat(Number(t.rating))}
              </div>
              <p className="fs-5">{t.text}</p>
              <strong>{t.name}</strong>
            </div>
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <>
          <button
            className="carousel-control-prev"
            type="button"
            onClick={() => setIndex((safeIndex - 1 + items.length) % items.length)}
          >
            <span className="carousel-control-prev-icon" />
            <span className="visually-hidden">Previous</span>
          </button>
          <button
            className="carousel-control-next"
            type="button"
            onClick={() => setIndex((safeIndex + 1) % items.length)}
          >
            <span className="carousel-control-next-icon" />
            <span className="visually-hidden">Next</span>
          </button>
        </>
      )}
    </div>
  );
}
