const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Player name is required'],
    trim: true
  },
  sport: {
    type: String,
    required: [true, 'Sport is required'],
    enum: ['Cricket', 'Football', 'Badminton', 'Basketball', 'Tennis', 'Hockey', 'Volleyball', 'Athletics']
  },
  position: {
    type: String,
    required: [true, 'Position/Role is required'],
    trim: true
  },
  age: {
    type: Number,
    min: 10,
    max: 50
  },
  team: {
    type: String,
    trim: true
  },
  country: {
    type: String,
    trim: true
  },
  videoUrl: {
    type: String
  },
  thumbnail: {
    type: String,
    default: '👤'
  },
  reports: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

playerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Player', playerSchema);
