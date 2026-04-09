import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import config from './config';
import './EventList.css';

const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const year = date.getFullYear();
    return `${day} - ${month} - ${year}`;
};

const EventList = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [recentPage, setRecentPage] = useState(1);
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${config.apiBase}/public/leaderboard/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orgId: config.orgId })
        })
        .then(res => res.json())
        .then(data => {
            const sortedData = Array.isArray(data) 
                ? data.sort((a, b) => new Date(b.eventDt) - new Date(a.eventDt))
                : [];
            setEvents(sortedData);
            setLoading(false);
        })
        .catch(err => {
            console.error('Error fetching events:', err);
            setError('Failed to load events');
            setLoading(false);
        });
    }, []);

    const filteredEvents = events.filter(event => {
        const searchLower = searchTerm.toLowerCase();
        return (
            event.name?.toLowerCase().includes(searchLower) ||
            event.location?.toLowerCase().includes(searchLower) ||
            event.country?.toLowerCase().includes(searchLower)
        );
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingEvents = filteredEvents
        .filter(event => new Date(event.eventDt) >= today)
        .sort((a, b) => new Date(a.eventDt) - new Date(b.eventDt));

    const recentEvents = filteredEvents
        .filter(event => new Date(event.eventDt) < today)
        .sort((a, b) => new Date(b.eventDt) - new Date(a.eventDt));

    const recentPageSize = 10;
    const totalRecentPages = Math.max(1, Math.ceil(recentEvents.length / recentPageSize));
    const clampedRecentPage = Math.min(recentPage, totalRecentPages);
    const recentPageStart = (clampedRecentPage - 1) * recentPageSize;
    const recentPageEvents = recentEvents.slice(recentPageStart, recentPageStart + recentPageSize);

    const handleEventClick = (eventId) => {
        navigate(`/leaderboard?eventId=${eventId}`);
    };

    if (loading) {
        return (
            <div className="event-list-container">
                <div className="loading">Loading events...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="event-list-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    return (
        <div className="event-list-container">
            <header className="event-list-header">
                <div className="header-content">
                    <div className="logo-container">
                        <img src="/logo.png" alt="Logo" />
                    </div>
                    <div className="header-text">
                        <h1>🏃 Race Events</h1>
                        <p>Select an event to view its leaderboard</p>
                    </div>
                </div>
            </header>

            <div className="content-wrapper">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="🔍 Search events by name, location, or country..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {filteredEvents.length === 0 ? (
                    <div className="no-events">
                        {searchTerm ? 'No events match your search' : 'No events available'}
                    </div>
                ) : (
                    <>
                        <div className="section-header">
                            <h2>Upcoming Events</h2>
                            <span>{upcomingEvents.length}</span>
                        </div>
                        <div className="events-grid">
                            {upcomingEvents.length === 0 ? (
                                <div className="no-events">
                                    No upcoming events
                                </div>
                            ) : (
                                upcomingEvents.map(event => (
                                    <div
                                        key={event.id}
                                        className="event-card"
                                        onClick={() => handleEventClick(event.id)}
                                    >
                                        <div className="event-date">
                                            {formatDate(event.eventDt)}
                                        </div>
                                        <h2 className="event-name">{event.name}</h2>
                                        <div className="event-details">
                                            <div className="event-location">
                                                📍 {event.location}
                                            </div>
                                            {event.country && (
                                                <div className="event-country">
                                                    🌍 {event.country}
                                                </div>
                                            )}
                                        </div>
                                        <div className="event-action">
                                            View Leaderboard →
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="section-header">
                            <h2>Recent Events</h2>
                            <span>
                                {recentEvents.length}
                            </span>
                        </div>
                        <div className="events-grid">
                            {recentPageEvents.length === 0 ? (
                                <div className="no-events">
                                    No recent events
                                </div>
                            ) : (
                                recentPageEvents.map(event => (
                                    <div
                                        key={event.id}
                                        className="event-card"
                                        onClick={() => handleEventClick(event.id)}
                                    >
                                        <div className="event-date">
                                            {formatDate(event.eventDt)}
                                        </div>
                                        <h2 className="event-name">{event.name}</h2>
                                        <div className="event-details">
                                            <div className="event-location">
                                                📍 {event.location}
                                            </div>
                                            {event.country && (
                                                <div className="event-country">
                                                    🌍 {event.country}
                                                </div>
                                            )}
                                        </div>
                                        <div className="event-action">
                                            View Leaderboard →
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {recentEvents.length > recentPageSize && (
                            <div className="pagination">
                                <button
                                    type="button"
                                    className="page-button"
                                    onClick={() => setRecentPage(Math.max(1, clampedRecentPage - 1))}
                                    disabled={clampedRecentPage === 1}
                                >
                                    Previous
                                </button>
                                <span className="page-info">
                                    Page {clampedRecentPage} of {totalRecentPages}
                                </span>
                                <button
                                    type="button"
                                    className="page-button"
                                    onClick={() => setRecentPage(Math.min(totalRecentPages, clampedRecentPage + 1))}
                                    disabled={clampedRecentPage === totalRecentPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default EventList;
