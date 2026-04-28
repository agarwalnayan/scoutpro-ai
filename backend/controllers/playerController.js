const { Player, Report } = require('../models');

exports.getAllPlayers = async (req, res) => {
  try {
    const players = await Player.find().populate('reports').sort({ createdAt: -1 });
    res.json({ success: true, players });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getPlayerById = async (req, res) => {
  try {
    const player = await Player.findById(req.params.id).populate('reports');
    if (!player) {
      return res.status(404).json({ success: false, error: 'Player not found' });
    }
    res.json({ success: true, player });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createPlayer = async (req, res) => {
  try {
    const player = new Player(req.body);
    await player.save();
    res.status(201).json({ success: true, player });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.updatePlayer = async (req, res) => {
  try {
    const player = await Player.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!player) {
      return res.status(404).json({ success: false, error: 'Player not found' });
    }
    res.json({ success: true, player });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.deletePlayer = async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      return res.status(404).json({ success: false, error: 'Player not found' });
    }
    
    // Delete associated reports
    await Report.deleteMany({ player: player._id });
    await player.deleteOne();
    
    res.json({ success: true, message: 'Player and reports deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.searchPlayers = async (req, res) => {
  try {
    const { query, sport, minRating } = req.query;
    let searchCriteria = {};
    
    if (query) {
      searchCriteria.$or = [
        { name: { $regex: query, $options: 'i' } },
        { position: { $regex: query, $options: 'i' } },
        { team: { $regex: query, $options: 'i' } }
      ];
    }
    
    if (sport) {
      searchCriteria.sport = sport;
    }
    
    const players = await Player.find(searchCriteria).populate('reports');
    
    // Filter by rating if specified
    let filteredPlayers = players;
    if (minRating) {
      filteredPlayers = players.filter(p => {
        const avgRating = p.reports.reduce((sum, r) => sum + (r.overallRating || 0), 0) / (p.reports.length || 1);
        return avgRating >= parseFloat(minRating);
      });
    }
    
    res.json({ success: true, players: filteredPlayers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
