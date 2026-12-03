import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ProbabilityGauge from '../components/ProbabilityGauge';

const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:8000';

const emptyForm = { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' };

// FastAPI sends validation errors as { detail: [ { loc: ['body', 'cgpa'], msg: '...' } ] }
function readError(data) {
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join(' | ');
  }
  return data.detail || 'Something went wrong';
}

export default function Predict() {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    if (Object.values(form).some((v) => v === '')) {
      setError('Please fill every field');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cgpa: Number(form.cgpa),
          internships: Number(form.internships),
          projects: Number(form.projects),
          coding_score: Number(form.coding_score),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data));
      setResult(data);
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the ML service. Is it running on ' + ML_URL + '?'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  const percent = result ? Math.round(result.placed_probability * 100) : 0;

  return (
    <main className='container'>
      <span className='eyebrow'>Academic &amp; Career Insights</span>
      <h1>Placement Predictor</h1>
      <p className='muted'>
        Demo only. The model is trained on made-up data. Never use a model like this
        to make real decisions about people.
      </p>

      <div className='predict-layout'>
        <section className='form-card'>
          <form className='form' onSubmit={handleSubmit}>
            <label>
              CGPA (0 to 10)
              <input
                type='number'
                step='0.1'
                name='cgpa'
                value={form.cgpa}
                onChange={handleChange}
                placeholder='e.g. 8.2'
              />
            </label>
            <label>
              Internships (whole number)
              <input
                type='number'
                name='internships'
                value={form.internships}
                onChange={handleChange}
                placeholder='e.g. 2'
              />
            </label>
            <label>
              Projects (whole number)
              <input
                type='number'
                name='projects'
                value={form.projects}
                onChange={handleChange}
                placeholder='e.g. 4'
              />
            </label>
            <label>
              Coding score (0 to 100)
              <input
                type='number'
                name='coding_score'
                value={form.coding_score}
                onChange={handleChange}
                placeholder='e.g. 75'
              />
            </label>
            {error && <p role='alert' className='error'>{error}</p>}
            <motion.button
              type='submit'
              className='btn btn-primary'
              disabled={loading}
              whileHover={prefersReducedMotion || loading ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion || loading ? undefined : { scale: 0.98 }}
            >
              {loading ? 'Predicting...' : 'Predict Placement'}
            </motion.button>
          </form>
        </section>

        <section aria-live='polite'>
          {loading && (
            <div className='predict-result-card predict-loader'>
              <div className='spinner' aria-hidden='true' />
              <p className='muted'>Evaluating profile metrics...</p>
            </div>
          )}

          {!loading && result && (
            <motion.article
              className='predict-result-card'
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className='badge'>Prediction Result</span>
              <ProbabilityGauge percent={percent} label={result.label} />
              <h2>{percent}% chance: {result.label}</h2>
              <p className='muted'>Answered by model {result.model_version}</p>
            </motion.article>
          )}

          {!loading && !result && (
            <div className='empty-state'>
              <p>Enter your academic metrics and click <strong>Predict Placement</strong> to view the animated probability gauge.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
