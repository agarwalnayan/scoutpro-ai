import React, { useEffect, useState } from 'react';
import { Users, FileText, TrendingUp, Activity } from 'lucide-react';
import { getPlayers, getReports } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalReports: 0,
    avgRating: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [playersRes, reportsRes] = await Promise.all([
        getPlayers(),
        getReports()
      ]);

      const players = playersRes.data.players || [];
      const reports = reportsRes.data.reports || [];

      const avgRating = reports.length > 0
        ? (reports.reduce((sum, r) => sum + (r.overallRating || 0), 0) / reports.length).toFixed(1)
        : 0;

      setStats({
        totalPlayers: players.length,
        totalReports: reports.length,
        avgRating,
        recentActivity: reports.slice(0, 5)
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: Users, label: 'Total Players', value: stats.totalPlayers, color: 'blue' },
    { icon: FileText, label: 'Reports Generated', value: stats.totalReports, color: 'green' },
    { icon: TrendingUp, label: 'Avg Rating', value: stats.avgRating, color: 'purple' },
    { icon: Activity, label: 'This Month', value: stats.recentActivity.length, color: 'orange' }
  ];

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your talent identification system</p>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className={`stat-card ${stat.color}`}>
              <div className="stat-icon">
                <Icon size={24} />
              </div>
              <div className="stat-info">
                <h3>{stat.value}</h3>
                <p>{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <div className="card recent-activity">
          <h2>Recent Reports</h2>
          {stats.recentActivity.length === 0 ? (
            <p className="empty">No reports yet. Start by analyzing a player!</p>
          ) : (
            <div className="activity-list">
              {stats.recentActivity.map((report, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-avatar">
                    {report.player?.thumbnail || '👤'}
                  </div>
                  <div className="activity-info">
                    <h4>{report.player?.name || 'Unknown Player'}</h4>
                    <p>{report.player?.sport} • {report.player?.position}</p>
                  </div>
                  <div className="activity-rating">
                    <span className="rating-badge">
                      {report.overallRating?.toFixed(1) || '-'}/10
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <a href="/analysis" className="action-btn primary">
              <span>📹</span>
              <div>
                <h4>New Video Analysis</h4>
                <p>Upload and analyze player performance</p>
              </div>
            </a>
            <a href="/players" className="action-btn">
              <span>👥</span>
              <div>
                <h4>View Players</h4>
                <p>Browse all scouted talent</p>
              </div>
            </a>
            <a href="/reports" className="action-btn">
              <span>📊</span>
              <div>
                <h4>View Reports</h4>
                <p>Access detailed scouting reports</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
