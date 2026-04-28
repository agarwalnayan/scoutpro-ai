import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Trash2, Eye, Filter } from 'lucide-react';
import { getReports, deleteReport } from '../services/api';
import toast from 'react-hot-toast';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await getReports();
      setReports(response.data.reports || []);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    
    try {
      await deleteReport(id);
      toast.success('Report deleted');
      fetchReports();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const filteredReports = reports.filter(r => {
    if (filter === 'all') return true;
    return r.player?.sport?.toLowerCase() === filter;
  });

  const sports = ['all', 'cricket', 'football', 'badminton', 'basketball', 'tennis', 'hockey'];

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="reports">
      <div className="page-header">
        <h1>Reports</h1>
        <p>All generated scouting reports</p>
      </div>

      <div className="reports-filter">
        <Filter size={18} />
        <div className="filter-tabs">
          {sports.map(sport => (
            <button
              key={sport}
              className={filter === sport ? 'active' : ''}
              onClick={() => setFilter(sport)}
            >
              {sport.charAt(0).toUpperCase() + sport.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} className="empty-icon" />
          <h3>No reports found</h3>
          <p>Start by analyzing player videos</p>
          <Link to="/analysis" className="btn btn-primary">
            New Analysis
          </Link>
        </div>
      ) : (
        <div className="reports-table-container card">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Sport</th>
                <th>Position</th>
                <th>Rating</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map(report => (
                <tr key={report._id}>
                  <td>
                    <div className="report-player">
                      <span className="player-thumb">{report.player?.thumbnail || '👤'}</span>
                      <span className="player-name">{report.player?.name}</span>
                    </div>
                  </td>
                  <td>{report.player?.sport}</td>
                  <td>{report.player?.position}</td>
                  <td>
                    <span className={`rating-pill ${(report.overallRating || 0) >= 8 ? 'high' : (report.overallRating || 0) >= 6 ? 'medium' : 'low'}`}>
                      {report.overallRating?.toFixed(1)}/10
                    </span>
                  </td>
                  <td>{new Date(report.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <Link to={`/reports/${report._id}`} className="action-btn view">
                        <Eye size={16} />
                      </Link>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDelete(report._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reports;
