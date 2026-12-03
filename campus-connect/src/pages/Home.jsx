import { useState, useEffect, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

// Lazy-load the 3D hero canvas so Three.js is split into its own chunk
const Hero3D = lazy(() => import('../components/Hero3D'));

function HeroFallback() {
  return (
    <div className='hero-fallback' aria-hidden='true'>
      <div className='hero-fallback-ring'>CC</div>
    </div>
  );
}

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

/**
 * Staggered list animation settings.
 * Tweak `staggerChildren` (seconds between cards) or `duration` to adjust pacing.
 */
const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Home() {
  const { user } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  async function loadData() {
    try {
      const eventList = await getEvents();
      setEvents(eventList);
      if (user) {
        const mine = await getMyRsvps();
        setMyIds(mine.map((e) => e.id));
      } else {
        setMyIds([]);
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function toggleRegister(id) {
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || e.category === category)
  );

  if (loading) {
    return (
      <main className='container'>
        <p className='muted'>Loading events...</p>
      </main>
    );
  }
  if (error) {
    return (
      <main className='container'>
        <p role='alert' className='error'>
          Could not load events: {error}
        </p>
      </main>
    );
  }

  return (
    <main className='container'>
      <section className='hero'>
        <div className='hero-copy'>
          <span className='eyebrow'>University Calendar &amp; Societies</span>
          <h1>CampusConnect</h1>
          <p>
            Discover curated talks, cultural evenings, and intramural tournaments across campus,
            and reserve your seat in one click.
          </p>
          <div className='hero-actions'>
            <a href='#events-section' className='btn btn-primary'>
              Browse Events
            </a>
            <Link to='/predict' className='btn btn-outline'>
              Placement Predictor
            </Link>
          </div>
        </div>

        <div className='hero-visual'>
          <Suspense fallback={<HeroFallback />}>
            <Hero3D />
          </Suspense>
        </div>
      </section>

      <section className='stats' aria-label='Event statistics'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard label='My RSVPs' value={myIds.length} />
      </section>

      <section id='events-section' className='controls'>
        <input
          type='text'
          className='search-input'
          placeholder='Search events by title...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label='Search events'
        />
        <div className='chip-group' role='group' aria-label='Filter by category'>
          {categories.map((c) => (
            <button
              key={c}
              type='button'
              className={c === category ? 'chip active' : 'chip'}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className='empty-state'>
          <p>No events found matching your criteria.</p>
        </div>
      ) : (
        <motion.section
          className='grid'
          variants={prefersReducedMotion ? undefined : gridVariants}
          initial='hidden'
          animate='visible'
          key={`${category}-${filtered.length}`}
        >
          {filtered.map((e) => (
            <motion.div
              key={e.id}
              variants={prefersReducedMotion ? undefined : cardVariants}
            >
              <EventCard
                event={e}
                isRegistered={myIds.includes(e.id)}
                onToggle={user ? toggleRegister : null}
              />
            </motion.div>
          ))}
        </motion.section>
      )}
    </main>
  );
}
