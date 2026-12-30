'use client';

import { useState } from 'react';

const FAQS = [
  ['Do I need gym experience?', 'No. A coach can walk you through the basics on your first visit.'],
  ['What should I bring?', 'Training shoes, comfortable clothes, a towel and a water bottle.'],
  ['Can I try before joining?', 'Yes. Request a free trial and we will confirm a time.'],
  ['How do I renew?', 'Log in to the member portal and choose a plan under Pay or renew.'],
  ['I have a medical condition. Can I train?', 'Ask your doctor first, then tell your coach before you start.'],
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="accordion" id="faq">
      {FAQS.map(([question, answer], i) => {
        const isOpen = openIndex === i;
        return (
          <div className="accordion-item" key={question}>
            <h3 className="accordion-header">
              <button
                className={`accordion-button ${isOpen ? '' : 'collapsed'}`}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : i)}
              >
                {question}
              </button>
            </h3>
            <div className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}>
              <div className="accordion-body">{answer}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
