// build connection from backend to database
const mongoose = require("mongoose");
require('dotenv').config();

const connectionString = process.env.MONGO_URI;

const connectionParams = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
};

const connectToDatabase = async () => {
  try {
    await mongoose.connect(connectionString, connectionParams);
    console.log("Connected to database");
  } catch (error) {
    console.error("Error connecting to database:", error);
  }
};

module.exports = connectToDatabase;