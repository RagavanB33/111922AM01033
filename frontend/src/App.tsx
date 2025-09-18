import { useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import URLShortener from './pages/URLShortener';
import Statistics from './pages/Statistics';
import { logger } from './utils/logger';

function App() {
  useEffect(() => {
    logger.log('info', 'app', 'Application initialized');
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between">
          <Link to="/" className="text-xl font-bold">URL Shortener</Link>
          <Link to="/statistics" className="text-blue-600 hover:underline">Statistics</Link>
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<URLShortener />} />
          <Route path="/statistics" element={<Statistics />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
