import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Video, FileCheck, Loader2, AlertCircle } from 'lucide-react';
import { analyzeVideo, analyzeDemo } from '../services/api';
import ReportView from '../components/ReportView';
import toast from 'react-hot-toast';
import './Analysis.css';

const SPORTS = ['Cricket', 'Football', 'Badminton', 'Basketball', 'Tennis', 'Hockey', 'Volleyball', 'Athletics'];

const SAMPLE_PLAYERS = [
  {
    id: 1,
    name: "Demo Player - Rahul Kumar",
    sport: "Cricket",
    position: "Batsman",
    thumbnail: "🏏",
    report: {
      overallRating: 8.5,
      technicalScore: 85,
      physicalScore: 78,
      tacticalScore: 82,
      mentalScore: 80,
      strengths: [
        "Excellent timing on cover drives",
        "Strong footwork against spin bowling",
        "Good shot selection in pressure situations",
        "Maintains consistent head position"
      ],
      weaknesses: [
        "Struggles with short-pitched deliveries",
        "Limited range against left-arm pace",
        "Needs improvement in running between wickets"
      ],
      metrics: {
        speed: 7.5,
        agility: 8.0,
        technique: 8.5,
        consistency: 8.0,
        positioning: 7.8,
        stamina: 7.5,
        strength: 7.2,
        gameAwareness: 8.0
      },
      recommendations: [
        "Focus on practicing against bouncers in nets",
        "Work on explosive first step for quick singles",
        "Study footage of top players handling left-arm pace"
      ],
      scoutNotes: "Highly promising batsman with excellent technique. Needs to work on specific areas but has potential for higher levels."
    }
  },
  {
    id: 2,
    name: "Demo Player - Priya Singh",
    sport: "Football",
    position: "Midfielder",
    thumbnail: "⚽",
    report: {
      overallRating: 7.8,
      technicalScore: 80,
      physicalScore: 82,
      tacticalScore: 75,
      mentalScore: 78,
      strengths: [
        "Excellent vision for through passes",
        "Strong defensive positioning",
        "High work rate across the pitch",
        "Good first touch under pressure"
      ],
      weaknesses: [
        "Weak foot needs development",
        "Decision making in final third",
        "Aerial ability in set pieces"
      ],
      metrics: {
        speed: 8.2,
        agility: 8.5,
        technique: 7.8,
        consistency: 7.5,
        positioning: 8.0,
        stamina: 8.2,
        strength: 7.0,
        gameAwareness: 7.5
      },
      recommendations: [
        "Practice weak foot passing drills daily",
        "Study attacking midfielder positioning patterns",
        "Strength training for aerial duels"
      ],
      scoutNotes: "Versatile midfielder with good technical base. Shows promise for development with focused training."
    }
  },
  {
    id: 3,
    name: "Demo Player - Arjun Patel",
    sport: "Badminton",
    position: "Singles",
    thumbnail: "🏸",
    report: {
      overallRating: 8.2,
      technicalScore: 88,
      physicalScore: 75,
      tacticalScore: 80,
      mentalScore: 75,
      strengths: [
        "Exceptional smash technique",
        "Quick net play reflexes",
        "Deceptive drop shots",
        "Good court coverage"
      ],
      weaknesses: [
        "Stamina drops in third game",
        "Backhand clear needs work",
        "Mental resilience under pressure"
      ],
      metrics: {
        speed: 7.8,
        agility: 8.8,
        technique: 8.8,
        consistency: 7.2,
        positioning: 8.0,
        stamina: 6.8,
        strength: 7.0,
        gameAwareness: 7.8
      },
      recommendations: [
        "Cardio and endurance training program",
        "Dedicated backhand practice sessions",
        "Mental conditioning and pressure training"
      ],
      scoutNotes: "Technically gifted player with excellent attacking skills. Endurance and mental strength are key development areas."
    }
  }
];

const Analysis = () => {
  const [activeTab, setActiveTab] = useState('demo');
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [playerInfo, setPlayerInfo] = useState({
    name: '',
    sport: 'Cricket',
    position: '',
    age: '',
    team: ''
  });

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file && file.type.startsWith('video/')) {
      setUploadedVideo(file);
      toast.success('Video uploaded successfully');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm']
    },
    maxFiles: 1
  });

  const handleDemoSelect = (player) => {
    setSelectedPlayer(player);
    setAnalysisResult({
      player: player,
      report: { ...player.report, status: 'completed' },
      demo: true
    });
  };

  const handleLiveAnalyze = async () => {
    if (!uploadedVideo || !playerInfo.name || !playerInfo.position) {
      toast.error('Please fill in all required fields and upload a video');
      return;
    }

    setAnalyzing(true);
    const toastId = toast.loading('Analyzing video with AI... This may take 30-60 seconds');

    try {
      const formData = new FormData();
      formData.append('video', uploadedVideo);
      formData.append('name', playerInfo.name);
      formData.append('sport', playerInfo.sport);
      formData.append('position', playerInfo.position);
      formData.append('age', playerInfo.age);
      formData.append('team', playerInfo.team);

      const response = await analyzeVideo(formData);
      
      toast.dismiss(toastId);
      
      if (response.data.success) {
        setAnalysisResult(response.data);
        toast.success('AI Analysis completed successfully!');
      }
    } catch (error) {
      toast.dismiss(toastId);
      toast.error('Analysis failed: ' + (error.response?.data?.error || error.message));
      console.error('Analysis error:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="analysis">
      <div className="page-header">
        <h1>Player Analysis</h1>
        <p>Upload videos and generate AI-powered scouting reports</p>
      </div>

      <div className="analysis-tabs">
        <button
          className={activeTab === 'demo' ? 'active' : ''}
          onClick={() => setActiveTab('demo')}
        >
          Demo Players
        </button>
        <button
          className={activeTab === 'live' ? 'active' : ''}
          onClick={() => setActiveTab('live')}
        >
          Live Analysis
        </button>
      </div>

      {activeTab === 'demo' && (
        <div className="demo-section">
          <div className="alert alert-info">
            <AlertCircle size={20} />
            <span><strong>Demo Mode:</strong> These are pre-analyzed sample players. No API calls made.</span>
          </div>

          <div className="demo-players-grid">
            {SAMPLE_PLAYERS.map(player => (
              <div
                key={player.id}
                className={`demo-player-card ${selectedPlayer?.id === player.id ? 'selected' : ''}`}
                onClick={() => handleDemoSelect(player)}
              >
                <div className="demo-avatar">{player.thumbnail}</div>
                <h4>{player.name.replace('Demo Player - ', '')}</h4>
                <p>{player.sport} • {player.position}</p>
                <div className="demo-rating">{player.report.overallRating}/10</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'live' && (
        <div className="live-section">
          <div className="alert alert-success">
            <Video size={20} />
            <span><strong>Live Mode:</strong> Upload video for real AI analysis using Google Gemini API</span>
          </div>

          <div className="analysis-form">
            <div className="form-section">
              <h3>Player Information</h3>
              
              <div className="form-group">
                <label>Player Name *</label>
                <input
                  type="text"
                  value={playerInfo.name}
                  onChange={(e) => setPlayerInfo({...playerInfo, name: e.target.value})}
                  placeholder="Enter player name"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Sport *</label>
                  <select
                    value={playerInfo.sport}
                    onChange={(e) => setPlayerInfo({...playerInfo, sport: e.target.value})}
                  >
                    {SPORTS.map(sport => (
                      <option key={sport} value={sport}>{sport}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Position/Role *</label>
                  <input
                    type="text"
                    value={playerInfo.position}
                    onChange={(e) => setPlayerInfo({...playerInfo, position: e.target.value})}
                    placeholder="e.g., Batsman, Midfielder"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    value={playerInfo.age}
                    onChange={(e) => setPlayerInfo({...playerInfo, age: e.target.value})}
                    placeholder="25"
                  />
                </div>
                <div className="form-group">
                  <label>Team/Academy</label>
                  <input
                    type="text"
                    value={playerInfo.team}
                    onChange={(e) => setPlayerInfo({...playerInfo, team: e.target.value})}
                    placeholder="Team name"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Video Upload</h3>
              
              <div
                {...getRootProps()}
                className={`dropzone ${isDragActive ? 'active' : ''} ${uploadedVideo ? 'has-file' : ''}`}
              >
                <input {...getInputProps()} />
                {uploadedVideo ? (
                  <>
                    <FileCheck size={48} className="dropzone-icon" />
                    <p className="dropzone-text">{uploadedVideo.name}</p>
                    <p className="dropzone-hint">Click or drag to replace</p>
                  </>
                ) : (
                  <>
                    <Upload size={48} className="dropzone-icon" />
                    <p className="dropzone-text">
                      {isDragActive ? 'Drop video here' : 'Drag & drop video or click to browse'}
                    </p>
                    <p className="dropzone-hint">Supports MP4, MOV, AVI up to 100MB</p>
                  </>
                )}
              </div>
            </div>

            <button
              className="btn btn-primary analyze-btn"
              onClick={handleLiveAnalyze}
              disabled={analyzing || !uploadedVideo || !playerInfo.name || !playerInfo.position}
            >
              {analyzing ? (
                <>
                  <Loader2 className="spinner" size={20} />
                  Analyzing... This may take 30-60 seconds
                </>
              ) : (
                <>
                  <Video size={20} />
                  Analyze with AI
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {analysisResult && (
        <ReportView 
          player={analysisResult.player} 
          report={analysisResult.report}
          demo={analysisResult.demo}
        />
      )}
    </div>
  );
};

export default Analysis;
