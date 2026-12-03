import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='auth-shell'>
      <div className='auth-card'>
        <div className='auth-header'>
          <span className='eyebrow'>Join CampusConnect</span>
          <h1>Create account</h1>
          <p className='muted'>Register to RSVP to events and explore campus life.</p>
        </div>

        <form className='form' onSubmit={handleSubmit}>
          <label>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Your full name'
              autoComplete='name'
            />
          </label>
          <label>
            Email
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='you@university.edu'
              autoComplete='email'
            />
          </label>
          <label>
            Password (at least 8 characters)
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Minimum 8 characters'
              autoComplete='new-password'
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
            {saving ? 'Creating...' : 'Register'}
          </motion.button>
          <p className='form-footer'>
            Already have an account? <Link to='/login'>Login</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
