//src/routes/connections.ts


//this is for checking tools connection status - google , linkedin , etc.

import { Router } from "express";
import { Connection } from "../models/Connection";

const router = Router();

/**
 * GET /api/connections/status?userId=...
 * Returns which providers (google/linkedin) are connected for the given user
 */


//GET /api/connections/status
router.get("/status", async (req, res) => {
  try {
    
    const { userId } = req.query;
    console.log(userId,"herererer")
    if (!userId) {
      return res.status(400).json({ ok: false, error: "userId required" });
    }

    const connections = await Connection.find({ userId });

    const status = {
      google: connections.some((c) => c.provider === "google"),
      linkedin: connections.some((c) => c.provider === "linkedin"),
    };

    res.json({ ok: true, status });
  } catch (err: any) {
    console.error("Connection status error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
