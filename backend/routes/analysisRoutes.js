const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const analysisController = require('../controllers/analysisController');

// POST /api/analysis/video - Upload video and analyze
router.post('/video', upload.single('video'), analysisController.analyzeVideo);

// POST /api/analysis/demo - Get demo analysis
router.post('/demo', analysisController.analyzeDemo);

module.exports = router;
