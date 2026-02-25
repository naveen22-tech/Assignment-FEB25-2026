import express from "express";
import { db } from "../db.js";
import { generateReply } from "../llm.js";

const router = express.Router();

// POST /api/chat
router.post("/chat", async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    if (!sessionId || !message)
      return res.status(400).json({ error: "Missing fields" });

    // Create session if not exists
    await db.run(
      "INSERT OR IGNORE INTO sessions (id, created_at, updated_at) VALUES (?, datetime('now'), datetime('now'))",
      sessionId
    );

    // Insert user message
    await db.run(
      "INSERT INTO messages (session_id, role, content, created_at) VALUES (?, 'user', ?, datetime('now'))",
      sessionId,
      message
    );

    // Fetch last 5 message pairs
    const history = await db.all(
      `SELECT role, content FROM messages 
       WHERE session_id = ? 
       ORDER BY created_at DESC LIMIT 10`,
      sessionId
    );

    const formattedHistory = history.reverse();

    // Generate AI reply
    const result = await generateReply(message, formattedHistory);

    // Save assistant reply
    await db.run(
      "INSERT INTO messages (session_id, role, content, created_at) VALUES (?, 'assistant', ?, datetime('now'))",
      sessionId,
      result.reply
    );

    await db.run(
      "UPDATE sessions SET updated_at = datetime('now') WHERE id = ?",
      sessionId
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch sessions list
router.get("/sessions", async (req, res) => {
  const rows = await db.all("SELECT * FROM sessions ORDER BY updated_at DESC");
  res.json(rows);
});

// Fetch conversation
router.get("/conversations/:sessionId", async (req, res) => {
  const { sessionId } = req.params;
  const rows = await db.all(
    "SELECT role, content, created_at FROM messages WHERE session_id = ? ORDER BY created_at ASC",
    sessionId
  );
  res.json(rows);
});

export default router;