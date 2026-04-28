import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Trash2, Share2 } from 'lucide-react';
import { getReport, deleteReport } from '../services/api';
import ReportView from '../components/ReportView';
import toast from 'react-hot-toast';
import './ReportDetail.css';

const ReportDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [id]);

  const fetchReport = async () => {
    try {
      const response = await getReport(id);
      setReport(response.data.report);
    } catch (error) {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this report permanently?')) return;
    
    try {
      await deleteReport(id);
      toast.success('Report deleted');
      navigate('/reports');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard');
  };

  if (loading) {
    return <div className="loading">Loading report...</div>;
  }

  if (!report) {
    return (
      <div className="error-state">
        <h2>Report not found</h2>
        <Link to="/reports" className="btn btn-primary">
          View All Reports
        </Link>
      </div>
    );
  }

  const player = report.player;

  return (
    <div className="report-detail">
      <div className="report-toolbar">
        <Link to="/reports" className="back-link">
          <ArrowLeft size={18} />
          Back to Reports
        </Link>
        
        <div className="toolbar-actions">
          <button className="btn btn-secondary" onClick={handleShare}>
            <Share2 size={18} />
            Share
          </button>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Download size={18} />
            Export PDF
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={18} />
            Delete
          </button>
        </div>
      </div>

      <div className="report-meta card">
        <div className="meta-item">
          <span className="meta-label">Generated</span>
          <span className="meta-value">
            {new Date(report.createdAt).toLocaleString()}
          </span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Analysis Type</span>
          <span className="meta-value">{report.analysisType}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Status</span>
          <span className={`meta-value status ${report.status}`}>
            {report.status}
          </span>
        </div>
      </div>

      <ReportView player={player} report={report} demo={report.aiAnalysis?.confidence < 0.6} />
    </div>
  );
};

export default ReportDetail;
