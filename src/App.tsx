import React, { useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/Toast';
import { Loader } from './components/Loader';
import { Home } from './pages/Home';

// Lazy-load secondary routes so homepage first paint stays optimal
const TheWheel = lazy(() => import('./pages/TheWheel').then((m) => ({ default: m.TheWheel })));
const WheelDesignPreview = lazy(() =>
  import('./pages/WheelDesignPreview').then((m) => ({ default: m.WheelDesignPreview }))
);
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

export const App: React.FC = () => {
  const [loading, setLoading] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/';
  });

  return (
    <ToastProvider>
      {loading && <Loader onComplete={() => setLoading(false)} />}
      <ToastContainer />
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-screen bg-[#050506]" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/the-wheel" element={<TheWheel />} />
            <Route path="/the-wheel/design-preview" element={<WheelDesignPreview />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
};

export default App;
