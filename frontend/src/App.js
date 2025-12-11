import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import BookingPage from './pages/BookingPage';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-blue-600 text-white shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Link to="/" className="text-2xl font-bold">
                Sports Facility Booking
              </Link>
              <div className="flex gap-4">
                <Link
                  to="/"
                  className="px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Book Court
                </Link> 
                <Link
                  to="/admin"
                  className="px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Admin Dashboard
                </Link>
                <button
                  onClick={() => setIsAdmin(!isAdmin)}
                  className="px-4 py-2 rounded bg-blue-500 hover:bg-blue-700 transition"
                >
                  {isAdmin ? 'User Mode' : 'Admin Mode'}
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<BookingPage isAdmin={isAdmin} />} />
            <Route path="/admin" element={<AdminDashboard isAdmin={isAdmin} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

