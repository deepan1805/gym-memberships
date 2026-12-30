'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CONFIG } from '@/lib/config';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState(
    () => DAYS[(new Date().getDay() + 6) % 7] || 'Mon'
  );

  const classes = CONFIG.timetable
    .filter((c) => c[0].includes(selectedDay))
    .sort((a, b) => a[1].localeCompare(b[1]));

  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Class timetable</h1>
          <p className="mb-0">Sample timings. Edit them in src/lib/config.js.</p>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="d-flex flex-wrap gap-2 mb-4" id="days">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className={`btn ${selectedDay === day ? 'btn-accent' : 'btn-outline-light'}`}
                onClick={() => setSelectedDay(day)}
              >
                {day}
              </button>
            ))}
          </div>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Class</th>
                  <th>Coach</th>
                  <th />
                </tr>
              </thead>
              <tbody id="classes">
                {classes.map(([, time, name, coach]) => (
                  <tr key={`${time}-${name}-${coach}`}>
                    <td>{time}</td>
                    <td>{name}</td>
                    <td>{coach}</td>
                    <td className="text-end">
                      <Link
                        className="btn btn-sm btn-outline-light"
                        href={`/trial?class=${encodeURIComponent(name)}`}
                      >
                        Try it
                      </Link>
                    </td>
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
