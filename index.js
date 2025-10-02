const express = require("express");
const cors = require("cors");
const http = require("http");
const connectToDatabase = require("./db");
const { Server } = require("socket.io");
const canvasModel = require("./models/canvasModel"); // import Canvas model

require("dotenv").config();

const userRoute = require("./routes/userRoutes");
const canvasRoute = require("./routes/canvasRoutes");

const app = express();
connectToDatabase();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/users", userRoute);
app.use("/canvas", canvasRoute);

// Create HTTP server from express app
const server = http.createServer(app);

// Attach socket.io
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // Join a canvas room
  socket.on("joinCanvas", async ({ canvasId, email }) => {
    socket.join(canvasId);
    console.log(`Socket ${socket.id} joined canvas ${canvasId}`);

    try {
      // Load actual canvas from DB
      const canvas = await canvasModel.loadCanvas(canvasId, email);
      if (!canvas) return;

      // Send elements to frontend
      socket.emit("loadCanvas", { elements: canvas.elements, canvasId });
    } catch (err) {
      console.error("Error loading canvas:", err);
    }
  });

  // Handle canvas updates (drawing, etc.)
  socket.on("canvas_update", async ({ canvasId, email, elements }) => {
    try {
      // Save updated elements to DB
      await canvasModel.updateCanvas(canvasId, email, elements);

      // Broadcast to other clients in the same canvas room
      socket.to(canvasId).emit("canvas_update", { elements });
    } catch (err) {
      console.error("Error updating canvas:", err);
    }
  });

  // Disconnect handler
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3030;
server.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});
