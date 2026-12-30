import Link from 'next/link';
import { money } from '@/lib/helpers';

export default function PlanCards({ plans = [] }) {
  return (
    <>
      {plans.map((p) => (
        <div className="col-md-6 col-lg-4" key={p.id}>
          <div
            className={`card card-hover plan h-100 ${p.name === 'Yearly' ? 'featured' : ''}`}
          >
            <div className="card-body d-flex flex-column">
              <h3 className="h5">{p.name}</h3>
              <div className="price">{money(p.price)}</div>
              <p className="text-muted">{p.days} days</p>
              <ul>
                {p.benefits.split(';').map((b, i) => (
                  <li key={i}>{b.trim()}</li>
                ))}
              </ul>
              <Link
                className="btn btn-accent mt-auto"
                href={`/register?plan=${encodeURIComponent(p.id)}`}
              >
                Choose {p.name}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
