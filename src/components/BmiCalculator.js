'use client';

import { useState } from 'react';

export default function BmiCalculator() {
  const [cm, setCm] = useState('');
  const [kg, setKg] = useState('');
  const [output, setOutput] = useState('');
  const [validated, setValidated] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) {
      setOutput('Enter height 100–250 cm and weight 30–300 kg.');
      return;
    }
    const v = Math.round((Number(kg) / (Number(cm) / 100) ** 2) * 10) / 10;
    const band =
      v < 18.5
        ? 'underweight'
        : v < 25
          ? 'healthy range'
          : v < 30
            ? 'overweight'
            : 'obesity range';
    setOutput(`Your BMI is ${v} (${band}, standard WHO bands).`);
  };

  return (
    <>
      <h2>BMI calculator</h2>
      <p>
        A rough screening number for adults. It does not account for muscle mass
        and is not a diagnosis.
      </p>
      <form
        id="bmi"
        className={`row g-2 ${validated ? 'was-validated' : ''}`}
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="col-6">
          <label className="form-label" htmlFor="cm">
            Height (cm)
          </label>
          <input
            className="form-control"
            id="cm"
            type="number"
            min={100}
            max={250}
            required
            value={cm}
            onChange={(e) => setCm(e.target.value)}
          />
        </div>
        <div className="col-6">
          <label className="form-label" htmlFor="kg">
            Weight (kg)
          </label>
          <input
            className="form-control"
            id="kg"
            type="number"
            min={30}
            max={300}
            required
            value={kg}
            onChange={(e) => setKg(e.target.value)}
          />
        </div>
        <div className="col-12">
          <button className="btn btn-accent">Calculate</button>
        </div>
      </form>
      <p className="mt-3 fs-5" id="bmiOut" role="status">
        {output}
      </p>
    </>
  );
}
