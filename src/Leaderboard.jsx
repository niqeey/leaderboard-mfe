import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import config from './config';
import './Leaderboard.css';

const Leaderboard = () => {
    const [eventId, setEventId] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCat, setSelectedCat] = useState(null);
    const [catDetail, setCatDetail] = useState(null);
    const [loading, setLoading] = useState(false);
    const [catDetailLoading, setCatDetailLoading] = useState(false);
    const [error, setError] = useState(null);
    const [eventName, setEventName] = useState('Race Leaderboard');
    const navigate = useNavigate();

    // Get event ID from URL query parameter
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const eventIdParam = params.get('eventId');
        if (eventIdParam) {
            setEventId(eventIdParam);
        }
    }, []);

    // Fetch categories when eventId is set
    useEffect(() => {
        if (!eventId) return;

        setLoading(true);
        fetch(`${config.apiBase}/race/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId })
        })
        .then(res => res.json())
        .then(data => {
            const cats = Array.isArray(data) ? data : [];
            setCategories(cats);
            if (cats.length > 0) {
                setEventName(cats[0].eventName || 'Race Leaderboard');
                setSelectedCat(cats[0]);
            }
            setLoading(false);
        })
        .catch(err => {
            console.error('Error fetching categories:', err);
            setError('Failed to load categories');
            setLoading(false);
        });
    }, [eventId]);

    // Fetch leaderboard data when category is selected
    useEffect(() => {
        if (!selectedCat) return;
        
        let isInitialLoad = true;
        
        const fetchData = () => {
            // Only show loading indicator on initial load
            if (isInitialLoad) {
                setCatDetailLoading(true);
                setCatDetail(null);
            }
            
            fetch(`${config.apiBase}/race/categories`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId })
            })
            .then(res => res.json())
            .then(catData => {
                // Get the cplist from the categories data
                const selectedCategory = catData.find(c => c.cat === selectedCat.cat);
                if (selectedCategory) {
                    setSelectedCat(prev => ({...prev, cplist: selectedCategory.cplist}));
                }
                return selectedCategory?.cplist;
            })
            .then(cplist => {
                return fetch(`${config.apiBase}/public/leaderboard/${eventId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        category: selectedCat.cat
                    })
                })
                .then(res => res.json())
                .then(data => {
                    // Set cplist from API response if available
                    if (data.length > 0 && data[0].cplist) {
                        setCatDetail(data);
                        setSelectedCat(prev => ({...prev, cplist: data[0].cplist}));
                    } else {
                        setCatDetail(data);
                    }
                    if (isInitialLoad) {
                        setCatDetailLoading(false);
                        isInitialLoad = false;
                    }
                });
            })
            .catch(err => {
                console.error('Error fetching leaderboard:', err);
                if (isInitialLoad) {
                    setError('Failed to load leaderboard data');
                    setCatDetailLoading(false);
                }
            });
        };

        fetchData();
        
        // Auto-refresh
        const interval = setInterval(fetchData, config.refreshInterval);
        return () => clearInterval(interval);
    }, [selectedCat, eventId]);

    if (!eventId) {
        return (
            <div className="leaderboard-container">
                <div className="error-message">
                    <h2>⚠️ No Event ID</h2>
                    <p>Please provide an event ID in the URL:</p>
                    <code>?eventId=YOUR_EVENT_ID</code>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="leaderboard-container">
                <div className="loading">Loading event data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="leaderboard-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    const checkpointColumns = selectedCat?.cplist ? selectedCat.cplist.split(',').map(cp => cp.trim()) : [];
    
    // Parse cplist to determine if we should show half-lap column
    // cplist format: "halflap,fulllap,numberOfLaps,totalDistance"
    const parseCplist = (cplist) => {
        if (!cplist) return { halflap: 0, fulllap: 0, numberOfLaps: 0, totalDistance: 0 };
        const parts = cplist.split(',');
        return {
            halflap: parseInt(parts[0]?.trim() || 0),
            fulllap: parseInt(parts[1]?.trim() || 0),
            numberOfLaps: parseInt(parts[2]?.trim() || 0),
            totalDistance: parseInt(parts[3]?.trim() || 0)
        };
    };
    
    const cplistData = parseCplist(selectedCat?.cplist);
    const hasHalfLap = cplistData.halflap > 0;

    return (
        <div className="leaderboard-container">
            <header className="leaderboard-header">
                <div className="header-content">
                    <div className="logo-container">
                        <img src="/logo.png" alt="Logo" />
                    </div>
                    <div className="header-title">
                        <h1>🏆 {eventName}</h1>
                        <div className="auto-refresh-indicator">
                            Auto-refreshing every {config.refreshInterval / 1000}s
                        </div>
                    </div>
                    <button className="back-button" onClick={() => navigate('/')}>
                        ← Back to Events
                    </button>
                </div>
            </header>

            <div className="content-wrapper">
                <div className="category-selector">
                    <label>Select Category:</label>
                    <select 
                        value={selectedCat?.cat || ''} 
                        onChange={(e) => {
                            const cat = categories.find(c => c.cat === e.target.value);
                            setSelectedCat(cat);
                        }}
                    >
                        <option value="">-- Select Category --</option>
                        {categories.map(cat => (
                            <option key={cat.cat} value={cat.cat}>
                                {cat.cat} - {cat.category} ({cat.distance}km)
                            </option>
                        ))}
                    </select>
                </div>

                {catDetailLoading && (
                    <div className="loading">Loading leaderboard...</div>
                )}

                {catDetail && !catDetailLoading && (
                    <div className="leaderboard-content">
                        <div className="category-info">
                            <h2>{selectedCat.category}</h2>
                            <p>Distance: {selectedCat.distance}km | Category: {selectedCat.cat}</p>
                        </div>

                        <div className="table-wrapper">
                            <table className="leaderboard-table">
                                <thead>
                                    <tr>
                                        <th>Rank</th>
                                        <th>Bib</th>
                                        <th>Name</th>
                                        <th>Gender</th>
                                        <th>Time Start</th>
                                        {hasHalfLap && <th>Half Lap</th>}
                                        {checkpointColumns.map(cp => (
                                            <th key={cp}>{cp}</th>
                                        ))}
                                        <th>Time Finish</th>
                                        <th>Official Time</th>
                                        <th>Net Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {catDetail.length === 0 ? (
                                        <tr>
                                            <td colSpan={10 + checkpointColumns.length + (hasHalfLap ? 1 : 0)} className="no-data">
                                                No results available yet
                                            </td>
                                        </tr>
                                    ) : (
                                        catDetail.map((row, idx) => (
                                            <tr key={idx} className={idx < 3 ? `podium podium-${idx + 1}` : ''}>
                                                <td className="rank-cell">
                                                    {idx < 3 && <span className="medal">{['🥇', '🥈', '🥉'][idx]}</span>}
                                                    {row.rankCat}
                                                </td>
                                                <td>{row.bib}</td>
                                                <td className="name-cell">{row.name}</td>
                                                <td>{row.sex || '-'}</td>
                                                <td>{row.timeStart}</td>
                                                {hasHalfLap && <td>{row.lapTimes?.time0 || '-'}</td>}
                                                {checkpointColumns.map(cp => {
                                                    const cpKey = cp.toLowerCase().replace(/\s/g, '');
                                                    return <td key={cp}>{row[cpKey] || '-'}</td>;
                                                })}
                                                <td>{row.timeFinish}</td>
                                                <td className="time-cell">{row.officialTime}</td>
                                                <td className="time-cell">{row.netTime}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="info-note">
                            ℹ️ This leaderboard shows only participants who have finished the race without disqualification.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Leaderboard;
