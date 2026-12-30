'use client';

import { useState } from 'react';
import FallbackImage from '@/components/FallbackImage';
import { placeholder } from '@/lib/helpers';

/* To use real photos, set src, e.g. { cat:'Equipment', title:'Racks', src:'/images/racks.jpg' } */
const ITEMS = [
  ['Interior', 'Main floor'],
  ['Interior', 'Reception'],
  ['Equipment', 'Squat racks'],
  ['Equipment', 'Cardio machines'],
  ['Workouts', 'Group session'],
  ['Workouts', 'Yoga class'],
  ['Trainers', 'Coaching'],
  ['Events', 'Lifting meet'],
  ['Before/After', 'Before (sample)'],
  ['Before/After', 'After (sample)'],
].map(([cat, title], i) => ({ cat, title, src: placeholder(title, i) }));

const CATEGORIES = ['All', ...new Set(ITEMS.map((x) => x.cat))];

export default function GalleryPage() {
  const [category, setCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(null);

  const shown =
    category === 'All' ? ITEMS : ITEMS.filter((x) => x.cat === category);

  const activeItem = activeIndex !== null ? shown[activeIndex] : null;

  const move = (delta) => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + delta + shown.length) % shown.length);
  };

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Gallery</h1>
          <p className="mb-0">Placeholder artwork until you add your photos</p>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="mb-4 d-flex flex-wrap gap-2" id="filters">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`btn ${category === c ? 'btn-accent' : 'btn-outline-light'}`}
                onClick={() => {
                  setCategory(c);
                  setActiveIndex(null);
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="row g-3" id="grid">
            {shown.map((x, i) => (
              <div className="col-6 col-md-4 col-lg-3" key={`${x.cat}-${x.title}`}>
                <button
                  type="button"
                  className="gallery-item"
                  onClick={() => setActiveIndex(i)}
                >
                  <FallbackImage
                    src={x.src}
                    label={x.title}
                    index={i}
                    className="gallery-img rounded-3"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeItem && (
        <>
          <div
            className="modal-backdrop-react"
            onClick={() => setActiveIndex(null)}
            aria-hidden="true"
          />
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Image viewer"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
            <div className="modal-dialog modal-xl modal-dialog-centered">
              <div className="modal-content bg-dark text-white">
                <div className="modal-header">
                  <h5 className="modal-title">{activeItem.title}</h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    aria-label="Close"
                    onClick={() => setActiveIndex(null)}
                  />
                </div>
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  className="w-100"
                />
                <div className="modal-footer justify-content-between">
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={() => move(-1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={() => move(1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
