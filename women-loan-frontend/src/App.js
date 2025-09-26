import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ApplyPage from './pages/ApplyPage';
import About from './pages/About';
import SignupPage from './pages/SignupPage'; // 👈 Add this import
import LoginPage from './pages/LoginPage';   // 👈 Add this import
import Dashboard from './pages/Dashboard';   // 👈 Add this import
import Navbar from './components/Navbar';    // 👈 Add this import
import Footer from './components/Footer';    // 👈 Add this import
import './App.css';                          // 👈 Add this import

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar /> {/* 👈 Add Navbar */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/signup" element={<SignupPage />} /> {/* 👈 New Route */}
          <Route path="/login" element={<LoginPage />} />   {/* 👈 New Route */}
          <Route path="/dashboard" element={<Dashboard />} /> {/* 👈 New Route */}
        </Routes>
        <Footer /> {/* 👈 Add Footer */}
      </div>
    </Router>
  );
}

export default App;