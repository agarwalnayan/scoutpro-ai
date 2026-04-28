import React from 'react';
import { Download, Share2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import toast from 'react-hot-toast';
import './ReportView.css';

const ReportView = ({ player, report, demo }) => {
  if (!report) return null;

  const getSportEmoji = (sport) => {
    const emojis = {
      'Cricket': '🏏',
      'Football': '⚽',
      'Badminton': '🏸',
      'Basketball': '🏀',
      'Tennis': '🎾',
      'Hockey': '🏑',
      'Volleyball': '🏐',
      'Athletics': '🏃'
    };
    return emojis[sport] || '👤';
  };

  const radarData = [
    { subject: 'Speed', A: report.metrics?.speed || 0, fullMark: 10 },
    { subject: 'Agility', A: report.metrics?.agility || 0, fullMark: 10 },
    { subject: 'Technique', A: report.metrics?.technique || 0, fullMark: 10 },
    { subject: 'Consistency', A: report.metrics?.consistency || 0, fullMark: 10 },
    { subject: 'Positioning', A: report.metrics?.positioning || 0, fullMark: 10 },
    { subject: 'Stamina', A: report.metrics?.stamina || 0, fullMark: 10 },
    { subject: 'Strength', A: report.metrics?.strength || 0, fullMark: 10 },
    { subject: 'Awareness', A: report.metrics?.gameAwareness || 0, fullMark: 10 },
  ];

  const barData = [
    { name: 'Technical', score: report.technicalScore || 0 },
    { name: 'Physical', score: report.physicalScore || 0 },
    { name: 'Tactical', score: report.tacticalScore || 0 },
    { name: 'Mental', score: report.mentalScore || 0 },
  ];

  const handleExportPDF = () => {
    window.print();
    toast.success('Report exported as PDF');
  };

  const handleShare = () => {
    toast.success('Share link copied to clipboard!');
  };

  return (
    <div className="report-view">
      {demo && (
        <div className="demo-badge">
          <Sparkles size={16} />
          <span>Demo Analysis</span>
        </div>
      )}

      {/* Header */}
      <div className="report-header card">
        <div className="player-info">
          <div className="player-avatar">
            {player?.thumbnail || getSportEmoji(player?.sport)}
          </div>
          <div className="player-details">
            <h2>{player?.name || 'Unknown Player'}</h2>
            <p className="player-meta">
              {player?.sport} • {player?.position}
              {player?.team && ` • ${player.team}`}
              {player?.age && ` • ${player.age} years`}
            </p>
          </div>
        </div>
        <div className="overall-rating">
          <span className="rating-label">Overall Rating</span>
          <span className="rating-value">{report.overallRating?.toFixed(1) || '-'}</span>
          <span className="rating-max">/10</span>
        </div>
      </div>

      {/* Score Cards */}
      <div className="score-cards">
        <div className="score-card">
          <span className="score-value">{report.technicalScore || '-'}</span>
          <span className="score-label">Technical</span>
        </div>
        <div className="score-card">
          <span className="score-value">{report.physicalScore || '-'}</span>
          <span className="score-label">Physical</span>
        </div>
        <div className="score-card">
          <span className="score-value">{report.tacticalScore || '-'}</span>
          <span className="score-label">Tactical</span>
        </div>
        <div className="score-card">
          <span className="score-value">{report.mentalScore || '-'}</span>
          <span className="score-label">Mental</span>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card card">
          <h3>Performance Radar</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} />
              <Radar
                name={player?.name}
                dataKey="A"
                stroke="#1565c0"
                fill="#1565c0"
                fillOpacity={0.3}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card card">
          <h3>Score Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis dataKey="name" type="category" width={80} />
              <Tooltip />
              <Bar dataKey="score" fill="#1565c0" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="analysis-grid">
        <div className="analysis-card strengths card">
          <h3>
            <CheckCircle size={20} className="icon-success" />
            Key Strengths
          </h3>
          <ul>
            {(report.strengths || []).map((strength, i) => (
              <li key={i}>{strength}</li>
            ))}
          </ul>
        </div>

        <div className="analysis-card weaknesses card">
          <h3>
            <AlertCircle size={20} className="icon-warning" />
            Areas for Improvement
          </h3>
          <ul>
            {(report.weaknesses || []).map((weakness, i) => (
              <li key={i}>{weakness}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations */}
      <div className="recommendations card">
        <h3>Training Recommendations</h3>
        <div className="recommendations-list">
          {(report.recommendations || []).map((rec, i) => (
            <div key={i} className="recommendation-item">
              <span className="rec-number">{i + 1}</span>
              <p>{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scout Notes */}
      {report.scoutNotes && (
        <div className="scout-notes card">
          <h3>Scout Summary</h3>
          <p>{report.scoutNotes}</p>
        </div>
      )}

      {/* Actions */}
      <div className="report-actions">
        <button className="btn btn-primary" onClick={handleExportPDF}>
          <Download size={18} />
          Export as PDF
        </button>
        <button className="btn btn-secondary" onClick={handleShare}>
          <Share2 size={18} />
          Share Report
        </button>
      </div>
    </div>
  );
};

export default ReportView;
