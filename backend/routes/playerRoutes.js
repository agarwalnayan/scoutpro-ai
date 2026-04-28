const express = require('express');
const router = express.Router();
const playerController = require('../controllers/playerController');

// GET /api/players - Get all players
router.get('/', playerController.getAllPlayers);

// GET /api/players/search - Search players
router.get('/search', playerController.searchPlayers);

// GET /api/players/:id - Get player by ID
router.get('/:id', playerController.getPlayerById);

// POST /api/players - Create new player
router.post('/', playerController.createPlayer);

// PUT /api/players/:id - Update player
router.put('/:id', playerController.updatePlayer);

// DELETE /api/players/:id - Delete player
router.delete('/:id', playerController.deletePlayer);

module.exports = router;
