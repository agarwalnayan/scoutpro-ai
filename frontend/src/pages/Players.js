import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Trash2, User } from 'lucide-react';
import { getPlayers, deletePlayer, searchPlayers } from '../services/api';
import toast from 'react-hot-toast';
import './Players.css';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSport, setFilterSport] = useState('');

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await getPlayers();
      setPlayers(response.data.players || []);
    } catch (error) {
      toast.error('Failed to load players');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const response = await searchPlayers({ 
        query: searchQuery,
        sport: filterSport 
      });
      setPlayers(response.data.players || []);
    } catch (error) {
      toast.error('Search failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this player?')) return;
    
    try {
      await deletePlayer(id);
      toast.success('Player deleted');
      fetchPlayers();
    } catch (error) {
      toast.error('Failed to delete player');
    }
  };

  const getAverageRating = (reports) => {
    if (!reports || reports.length === 0) return '-';
    const avg = reports.reduce((sum, r) => sum + (r.overallRating || 0), 0) / reports.length;
    return avg.toFixed(1);
  };

  const sports = ['All', 'Cricket', 'Football', 'Badminton', 'Basketball', 'Tennis', 'Hockey', 'Volleyball', 'Athletics'];

  if (loading) {
    return <div className="loading">Loading players...</div>;
  }

  return (
    <div className="players">
      <div className="page-header">
        <h1>Players</h1>
        <p>Manage scouted talent and view their profiles</p>
      </div>

      <div className="players-toolbar">
        <div className="search-filter">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search players..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <select 
            value={filterSport} 
            onChange={(e) => {
              setFilterSport(e.target.value === 'All' ? '' : e.target.value);
              handleSearch();
            }}
          >
            {sports.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={handleSearch}>
            Search
          </button>
        </div>
        <Link to="/analysis" className="btn btn-primary">
          <Plus size={18} />
          New Analysis
        </Link>
      </div>

      {players.length === 0 ? (
        <div className="empty-state">
          <User size={48} className="empty-icon" />
          <h3>No players found</h3>
          <p>Start by analyzing a player video to create profiles</p>
          <Link to="/analysis" className="btn btn-primary">
            Analyze First Player
          </Link>
        </div>
      ) : (
        <div className="players-grid">
          {players.map(player => (
            <div key={player._id} className="player-card card">
              <div className="player-card-header">
                <div className="player-avatar-large">
                  {player.thumbnail}
                </div>
                <div className="player-info">
                  <h4>{player.name}</h4>
                  <p>{player.sport} • {player.position}</p>
                </div>
              </div>
              
              <div className="player-stats">
                <div className="stat">
                  <span className="stat-value">{player.reports?.length || 0}</span>
                  <span className="stat-label">Reports</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{getAverageRating(player.reports)}</span>
                  <span className="stat-label">Avg Rating</span>
                </div>
              </div>

              <div className="player-card-actions">
                <Link to={`/players/${player._id}`} className="btn btn-secondary">
                  View Profile
                </Link>
                <button 
                  className="btn btn-icon danger"
                  onClick={() => handleDelete(player._id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Players;
