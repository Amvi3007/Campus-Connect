import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { createEvent } from '../api';

const emptyForm = { title: '', club: '', category: 'Tech', date: '', seats: '' };

export default function CreateEvent() {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Please fill all fields. Seats must be more than 0.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='container'>
      <span className='eyebrow'>Admin Console</span>
      <h1>Create Event</h1>
      <p className='muted'>Publish a new event to the campus calendar.</p>

      <section className='form-card'>
        <form className='form' onSubmit={handleSubmit}>
          <label>
            Title
            <input
              name='title'
              value={form.title}
              onChange={handleChange}
              placeholder='e.g. Annual Design Symposium'
            />
          </label>
          <label>
            Club
            <input
              name='club'
              value={form.club}
              onChange={handleChange}
              placeholder='e.g. Fine Arts Society'
            />
          </label>
          <label>
            Category
            <select name='category' value={form.category} onChange={handleChange}>
              <option>Tech</option>
              <option>Cultural</option>
              <option>Sports</option>
            </select>
          </label>
          <label>
            Date
            <input type='date' name='date' value={form.date} onChange={handleChange} />
          </label>
          <label>
            Seats
            <input
              type='number'
              name='seats'
              value={form.seats}
              onChange={handleChange}
              placeholder='e.g. 120'
            />
          </label>
          {error && <p role='alert' className='error'>{error}</p>}
          <motion.button
            type='submit'
            className='btn btn-primary'
            disabled={saving}
            whileHover={prefersReducedMotion || saving ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion || saving ? undefined : { scale: 0.98 }}
          >
            {saving ? 'Saving...' : 'Create event'}
          </motion.button>
        </form>
      </section>
    </main>
  );
}
