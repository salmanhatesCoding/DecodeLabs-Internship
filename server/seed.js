require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Destination = require("./models/Destination");

const seedData = [
  {
    name: "Adventure",
    description:
      "Exciting outdoor activities that will thrill and inspire you.",
    image: "div-1.jpg",
    category: "adventure",
  },
  {
    name: "Hiking",
    description: "Explore nature trails and breathtaking mountain experiences.",
    image: "hiking.jpg",
    category: "hiking",
  },
  {
    name: "Sightseeing",
    description: "Discover iconic locations and unforgettable destinations.",
    image: "tower.jpg",
    category: "sightseeing",
  },
];

const seedDB = async () => {
  await connectDB();

  await Destination.deleteMany();
  console.log("Old destinations cleared");
  // inserting my seed
  await Destination.insertMany(seedData);
  console.log("Database seeded with 3 destinations");
  mongoose.connection.close();
};
seedDB();
