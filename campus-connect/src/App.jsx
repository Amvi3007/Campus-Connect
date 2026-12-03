import { lazy, Suspense } from 'react';
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/PageTransition';
import { useAuth } from './AuthContext';
import Predict from './pages/Predict';

// These pages are downloaded only when the user visits them
const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

export default function App() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <>
      <header className='nav-wrap'>
        <nav className='nav' aria-label='Main navigation'>
          <Link to='/' className='nav-brand'>
            <span className='nav-brand-mark' aria-hidden='true'>C</span>
            <span>CampusConnect</span>
          </Link>

          <div className='nav-links'>
            <NavLink to='/' end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Home
            </NavLink>
            <NavLink to='/predict' className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Placement Predictor
            </NavLink>
            {user && user.role === 'admin' && (
              <NavLink to='/create' className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Create Event
              </NavLink>
            )}
          </div>

          <span className='spacer' />

          <div className='nav-user'>
            {user ? (
              <>
                <span className='user-pill'>
                  <span>Hi, {user.name}</span>
                  <span className='user-role'>{user.role}</span>
                </span>
                <button type='button' className='link-button' onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to='/login' className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Login
                </NavLink>
                <Link to='/register' className='btn btn-primary'>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <Suspense
        fallback={
          <main className='container'>
            <p className='muted'>Loading page...</p>
          </main>
        }
      >
        <AnimatePresence mode='wait'>
          <Routes location={location} key={location.pathname}>
            <Route path='/' element={<PageTransition><Home /></PageTransition>} />
            <Route path='/events/:id' element={<PageTransition><EventDetails /></PageTransition>} />
            <Route
              path='/create'
              element={
                <ProtectedRoute role='admin'>
                  <PageTransition><CreateEvent /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route path='/login' element={<PageTransition><Login /></PageTransition>} />
            <Route path='/register' element={<PageTransition><Register /></PageTransition>} />
            <Route path='/predict' element={<PageTransition><Predict /></PageTransition>} />
            <Route
              path='*'
              element={
                <PageTransition>
                  <main className='container'>
                    <div className='empty-state'>
                      <h1>Page not found</h1>
                      <p className='muted'>The page you requested does not exist.</p>
                      <Link to='/' className='btn btn-outline'>Return home</Link>
                    </div>
                  </main>
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
}
