const mongoose = require("mongoose");

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Destination name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    image: {
      type: String,
      required: [true, "Image filename is required"],
    },
    category: {
      type: String,
      enum: ["adventure", "hiking", "sightseeing"], // only these 3 values allowed
      default: "adventure",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Destination',destinationSchema); 
