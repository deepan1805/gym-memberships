'use client';

import { useStore } from '@/components/StoreProvider';
import PlanCards from '@/components/PlanCards';
import { money } from '@/lib/helpers';

export default function PlansPage() {
  const { data } = useStore();
  const plans = data?.plans || [];

  const rows = [
    ['Price', (p) => money(p.price)],
    ['Duration', (p) => `${p.days} days`],
    ['Cost per day', (p) => money(Math.round(p.price / p.days))],
    ['Benefits', (p) => p.benefits],
  ];

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Membership plans</h1>
          <p className="mb-0">Pick the length that suits you</p>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="row g-3" id="plans">
            <PlanCards plans={plans} />
          </div>
          <h2 className="mt-5 mb-3">Compare</h2>
          <div className="table-responsive">
            <table className="table table-bordered align-middle" id="compare">
              <thead>
                <tr>
                  <th />
                  {plans.map((p) => (
                    <th key={p.id}>{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, fn]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    {plans.map((p) => (
                      <td key={p.id}>{fn(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
