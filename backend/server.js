import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import courseRoutes from "./routes/courses.js";
import chatbotRoutes from "./routes/chatbot.js";
import cartRoutes from "./routes/cart.js";
import searchRoutes from "./routes/search.js"; // Import search routes

const app = express();
const server = createServer(app);

// Configure CORS: allow your frontend origin (change if front runs on different host)
const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
app.use(cors({ origin: allowedOrigin }));

app.use(express.json());
app.use("/public", express.static("public")); // exposes /public/<file>, you may prefer serve from frontend/public

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/ai", chatbotRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/search", searchRoutes); // Use search routes

// Socket.io real-time (if you use it)
const io = new Server(server, { cors: { origin: allowedOrigin } });
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-arena", (arenaId) => socket.join(arenaId));
  socket.on("robot:move", (data) => {
    io.to(data.arenaId).emit("robot:update", data);
  });

  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
