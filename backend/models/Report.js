const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: true
  },
  analysisType: {
    type: String,
    enum: ['video', 'manual', 'demo'],
    default: 'video'
  },
  overallRating: {
    type: Number,
    min: 0,
    max: 10
  },
  technicalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  physicalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  tacticalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  mentalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  strengths: [{
    type: String
  }],
  weaknesses: [{
    type: String
  }],
  metrics: {
    speed: { type: Number, min: 0, max: 10 },
    agility: { type: Number, min: 0, max: 10 },
    technique: { type: Number, min: 0, max: 10 },
    consistency: { type: Number, min: 0, max: 10 },
    positioning: { type: Number, min: 0, max: 10 },
    stamina: { type: Number, min: 0, max: 10 },
    strength: { type: Number, min: 0, max: 10 },
    gameAwareness: { type: Number, min: 0, max: 10 }
  },
  recommendations: [{
    type: String
  }],
  scoutNotes: {
    type: String
  },
  videoUrl: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'analyzing', 'completed', 'failed'],
    default: 'pending'
  },
  aiAnalysis: {
    raw: String,
    confidence: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Report', reportSchema);
