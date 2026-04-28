const { Report, Player } = require('../models');

exports.getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('player', 'name sport position thumbnail')
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id).populate('player');
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getReportsByPlayer = async (req, res) => {
  try {
    const reports = await Report.find({ player: req.params.playerId })
      .populate('player', 'name sport position')
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    res.json({ success: true, report });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    // Remove reference from player
    await Player.findByIdAndUpdate(report.player, {
      $pull: { reports: report._id }
    });
    
    await report.deleteOne();
    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.compareReports = async (req, res) => {
  try {
    const { reportIds } = req.body;
    
    if (!reportIds || reportIds.length < 2) {
      return res.status(400).json({ success: false, error: 'At least 2 reports required for comparison' });
    }
    
    const reports = await Report.find({ _id: { $in: reportIds } })
      .populate('player', 'name sport position thumbnail');
    
    // Calculate comparison metrics
    const comparison = {
      players: reports.map(r => ({
        name: r.player.name,
        sport: r.player.sport,
        position: r.player.position,
        thumbnail: r.player.thumbnail,
        overallRating: r.overallRating,
        technicalScore: r.technicalScore,
        physicalScore: r.physicalScore,
        tacticalScore: r.tacticalScore,
        metrics: r.metrics
      })),
      rankings: {
        overall: reports.sort((a, b) => b.overallRating - a.overallRating).map(r => r.player.name),
        technical: reports.sort((a, b) => b.technicalScore - a.technicalScore).map(r => r.player.name),
        physical: reports.sort((a, b) => b.physicalScore - a.physicalScore).map(r => r.player.name)
      }
    };
    
    res.json({ success: true, comparison });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
