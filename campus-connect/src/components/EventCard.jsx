import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import TiltCard from './TiltCard';

/**
 * EventCard
 * Displays an event summary inside a 3D TiltCard with tactile RSVP button motion.
 */
export default function EventCard({ event, isRegistered, onToggle }) {
  const prefersReducedMotion = useReducedMotion();
  const seatsLeft = event.seats - event.registered;
  const isSoldOut = seatsLeft <= 0 && !isRegistered;

  return (
    <TiltCard maxTilt={6} scale={1.015}>
      <article className='card'>
        <div className='card-top'>
          <span className='badge'>{event.category}</span>
        </div>

        <h3>
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>

        <p className='card-meta'>
          {event.club} &middot; {event.date}
        </p>

        <p className={`card-seats ${seatsLeft <= 0 ? 'sold-out' : ''}`}>
          {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
        </p>

        <div className='card-actions'>
          {onToggle ? (
            <motion.button
              type='button'
              className={isRegistered ? 'btn btn-outline' : 'btn btn-primary'}
              onClick={() => onToggle(event.id)}
              disabled={isSoldOut}
              whileHover={prefersReducedMotion || isSoldOut ? undefined : { y: -1 }}
              whileTap={prefersReducedMotion || isSoldOut ? undefined : { scale: 0.97 }}
            >
              {isRegistered ? 'Cancel RSVP' : 'RSVP'}
            </motion.button>
          ) : (
            <Link to='/login' className='btn btn-outline'>
              Login to RSVP
            </Link>
          )}
          <Link to={`/events/${event.id}`} className='muted'>
            Details &rarr;
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}
