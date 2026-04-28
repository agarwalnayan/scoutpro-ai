import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar } from 'lucide-react';
import { getPlayer } from '../services/api';
import ReportView from '../components/ReportView';
import toast from 'react-hot-toast';
import './PlayerDetail.css';

const PlayerDetail = () => {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchPlayer();
  }, [id]);

  const fetchPlayer = async () => {
    try {
      const response = await getPlayer(id);
      setPlayer(response.data.player);
      if (response.data.player?.reports?.length > 0) {
        setSelectedReport(response.data.player.reports[0]);
      }
    } catch (error) {
      toast.error('Failed to load player');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading player...</div>;
  }

  if (!player) {
    return <div className="error">Player not found</div>;
  }

  return (
    <div className="player-detail">
      <Link to="/players" className="back-link">
        <ArrowLeft size={18} />
        Back to Players
      </Link>

      <div className="player-profile card">
        <div className="profile-header">
          <div className="profile-avatar">
            {player.thumbnail}
          </div>
          <div className="profile-info">
            <h1>{player.name}</h1>
            <p className="profile-meta">
              {player.sport} • {player.position}
              {player.team && ` • ${player.team}`}
              {player.age && ` • ${player.age} years`}
            </p>
          </div>
        </div>

        {player.reports?.length > 0 && (
          <div className="profile-stats">
            <div className="p-stat">
              <span className="p-stat-value">{player.reports.length}</span>
              <span className="p-stat-label">Total Reports</span>
            </div>
            <div className="p-stat">
              <span className="p-stat-value">
                {(player.reports.reduce((sum, r) => sum + r.overallRating, 0) / player.reports.length).toFixed(1)}
              </span>
              <span className="p-stat-label">Average Rating</span>
            </div>
            <div className="p-stat">
              <span className="p-stat-value">
                {Math.max(...player.reports.map(r => r.overallRating)).toFixed(1)}
              </span>
              <span className="p-stat-label">Best Rating</span>
            </div>
          </div>
        )}
      </div>

      {player.reports?.length > 1 && (
        <div className="reports-selector card">
          <h3>Analysis History</h3>
          <div className="reports-list">
            {player.reports.map((report, index) => (
              <button
                key={report._id}
                className={`report-item ${selectedReport?._id === report._id ? 'active' : ''}`}
                onClick={() => setSelectedReport(report)}
              >
                <FileText size={16} />
                <span>Report #{player.reports.length - index}</span>
                <span className="report-date">
                  <Calendar size={14} />
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
                <span className="report-rating">{report.overallRating}/10</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedReport ? (
        <ReportView player={player} report={selectedReport} demo={false} />
      ) : (
        <div className="no-reports card">
          <h3>No Reports Yet</h3>
          <p>This player doesn't have any analysis reports.</p>
          <Link to="/analysis" className="btn btn-primary">
            Create Analysis
          </Link>
        </div>
      )}
    </div>
  );
};

export default PlayerDetail;
