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

const allowedOrigins = [
  "https://react-virtual-whiteboard-02.vercel.app",
  "http://localhost:3000", // for local testing
];


app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg = `CORS error: This origin (${origin}) is not allowed.`;
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/users", userRoute);
app.use("/canvas", canvasRoute);


const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("joinCanvas", async ({ canvasId, email }) => {
    socket.join(canvasId);
    console.log(`Socket ${socket.id} joined canvas ${canvasId}`);

    try {
      const canvas = await canvasModel.loadCanvas(canvasId, email);
      if (!canvas) return;

      socket.emit("loadCanvas", { elements: canvas.elements, canvasId });
    } catch (err) {
      console.error("Error loading canvas:", err);
    }
  });

  socket.on("canvas_update", async ({ canvasId, email, elements }) => {
    try {
      await canvasModel.updateCanvas(canvasId, email, elements);
      socket.to(canvasId).emit("canvas_update", { elements });
    } catch (err) {
      console.error("Error updating canvas:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3030;
server.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});
