'use client';

import Link from 'next/link';
import { useStore } from './StoreProvider';
import PlanCards from './PlanCards';

export default function HomeHighlights() {
  const { data } = useStore();
  const plans = (data?.plans || []).slice(0, 3);

  return (
    <div className="row g-3" id="highlights">
      <PlanCards plans={plans} />
      <div>
        <Link className="btn btn-outline-light" href="/plans">
          Compare all plans
        </Link>
      </div>
    </div>
  );
}
