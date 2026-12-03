import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await login(email, password);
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
          <span className='eyebrow'>Member Access</span>
          <h1>Welcome Back</h1>
          <p className='muted'>Sign in to manage your campus event RSVPs.</p>
        </div>

        <form className='form' onSubmit={handleSubmit}>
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
            Password
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter your password'
              autoComplete='current-password'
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
            {saving ? 'Logging in...' : 'Login'}
          </motion.button>
          <p className='form-footer'>
            New here? <Link to='/register'>Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
