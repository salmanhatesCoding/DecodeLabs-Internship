const express = require('express');
const router = express.Router();

const {
  getAllDestinations,
  createDestination,
  updateDestination,
  deleteDestination
} = require('../controllers/destinationController');

// GET  /api/destinations       
router.get('/', getAllDestinations);

// POST /api/destinations      
router.post('/', createDestination);

// PUT  /api/destinations/:id  
router.put('/:id', updateDestination);

// DELETE /api/destinations/:id 
router.delete('/:id', deleteDestination);

module.exports = router;