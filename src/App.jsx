import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import EventList from './EventList';
import Leaderboard from './Leaderboard';
import Footer from './Footer';
import './App.css';

function App() {
    return (
        <Router>
            <div className="app-container">
                <Routes>
                    <Route path="/" element={<EventList />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                </Routes>
                <Footer />
            </div>
        </Router>
    );
}

export default App;
