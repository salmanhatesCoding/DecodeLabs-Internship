const Destination = require("../models/Destination");

const getAllDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find();

    res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error. Could not fetch destinations.",
    });
  }
};

const createDestination = async (req, res) => {
  try {
    const { name, description, image, category } = req.body;
    const destination = await Destination.create({
      name,
      description,
      image,
      category,
    });

    // 201 = Created successfully
    res.status(201).json({
      success: true,
      message: "Destination added successfully",
      data: destination,
    });
  } catch (error) {
    // This catches Mongoose validation errors (e.g., required field missing)
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        error: messages,
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error. Could not create destination.",
    });
  }
};

module.exports = {getAllDestinations,createDestination};