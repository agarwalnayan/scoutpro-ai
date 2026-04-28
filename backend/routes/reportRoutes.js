const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// GET /api/reports - Get all reports
router.get('/', reportController.getAllReports);

// POST /api/reports/compare - Compare multiple reports
router.post('/compare', reportController.compareReports);

// GET /api/reports/player/:playerId - Get reports by player
router.get('/player/:playerId', reportController.getReportsByPlayer);

// GET /api/reports/:id - Get report by ID
router.get('/:id', reportController.getReportById);

// PUT /api/reports/:id - Update report
router.put('/:id', reportController.updateReport);

// DELETE /api/reports/:id - Delete report
router.delete('/:id', reportController.deleteReport);

module.exports = router;
