import express from "express";
import { chatAI } from "../controllers/chatbotController.js";
const router = express.Router();

router.post("/", chatAI);

export default router;
