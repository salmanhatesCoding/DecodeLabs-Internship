const Destination = require('../models/Destination');

// GET all destinations, READ Querry from cRud
// GET /api/destinations
const getAllDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find();
    res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error. Could not fetch destinations.' });
  }
};

// POST  Add a new destination, CREATE Querry from Crud
// POST /api/destinations
const createDestination = async (req, res) => {
  try {
    const { name, description, image, category } = req.body;
    const destination = await Destination.create({ name, description, image, category });
    res.status(201).json({
      success: true,
      message: 'Destination added successfully',
      data: destination
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages });
    }
    res.status(500).json({ success: false, error: 'Server error. Could not create destination.' });
  }
};

// PUT — Update a destination, UPDATE querry from crUd
// PUT /api/destinations/:id

const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, image, category } = req.body;

    // findByIdAndUpdate finds the document by ID and updates it
   
    const updatedDestination = await Destination.findByIdAndUpdate(
      id,
      { name, description, image, category },
      { new: true, runValidators: true }
    );

    if (!updatedDestination) {
      return res.status(404).json({
        success: false,
        error: 'Destination not found. Check the ID and try again.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Destination updated successfully',
      data: updatedDestination
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages });
    }
    res.status(500).json({ success: false, error: 'Server error. Could not update destination.' });
  }
};

// DELETE (Remove a destination)
// DELETE /api/destinations/:id
const deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedDestination = await Destination.findByIdAndDelete(id);

    if (!deletedDestination) {
      return res.status(404).json({
        success: false,
        error: 'Destination not found. It may have already been deleted.'
      });
    }

    res.status(200).json({
      success: true,
      message: `Destination "${deletedDestination.name}" deleted successfully.`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error. Could not delete destination.' });
  }
};

module.exports = {
  getAllDestinations,
  createDestination,
  updateDestination,
  deleteDestination
};