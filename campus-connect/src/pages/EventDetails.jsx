import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { getEvent, deleteEvent } from '../api';
import { useAuth } from '../AuthContext';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getEvent(id)
      .then((data) => setEvent(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    try {
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <main className='container'>
        <p className='muted'>Loading...</p>
      </main>
    );
  }
  if (error) {
    return (
      <main className='container'>
        <p role='alert' className='error'>{error}</p>
      </main>
    );
  }

  return (
    <main className='container'>
      <Link to='/' className='back-link'>
        &larr; Back to events
      </Link>
      <article className='card details-card'>
        <div>
          <span className='badge'>{event.category}</span>
        </div>
        <h1>{event.title}</h1>
        <p className='muted'>Organised by {event.club}</p>

        <div className='details-grid'>
          <div>
            <span className='detail-item-label'>Date</span>
            <span className='detail-item-value'>{event.date}</span>
          </div>
          <div>
            <span className='detail-item-label'>Capacity</span>
            <span className='detail-item-value'>
              {event.registered} of {event.seats} taken
            </span>
          </div>
          <div>
            <span className='detail-item-label'>Club</span>
            <span className='detail-item-value'>{event.club}</span>
          </div>
        </div>

        {user && user.role === 'admin' && (
          <div>
            <motion.button
              type='button'
              className='btn btn-danger'
              onClick={handleDelete}
              whileHover={prefersReducedMotion ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Delete event
            </motion.button>
          </div>
        )}
      </article>
    </main>
  );
}
