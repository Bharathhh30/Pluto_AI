// src/routes/drive/ts


import { Router } from "express";
import { getDriveImage } from "../agent/tools";
import { google } from "googleapis";
import { Connection } from "../models/Connection";


const router = Router();

// GET /api/drivetools/test
router.get("/test", async (req, res) => {
  try {
    const result = await getDriveImage({}, {});
    res.json({ ok: true, result });
  } catch (err: any) {
    console.error("Drive test error:", err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/tools/get-drive-image?userId=...
router.get("/get-drive-image", async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ ok: false, error: "userId required" });
    }

    const conn = await Connection.findOne({ userId, provider: "google" });
    if (!conn) throw new Error("Google not connected");

    // const oauth2Client = new google.auth.OAuth2();
    const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI // must match what you used during OAuth
  );

    oauth2Client.setCredentials({
      access_token: conn.access_token || null,
      refresh_token: conn.refresh_token || null,
      expiry_date: conn.expiry_date || null,
    });

    const drive = google.drive({ version: "v3", auth: oauth2Client });
    const result = await drive.files.list({
      q: "mimeType contains 'image/'",
      pageSize: 5, // fetch 5 images for testing
      fields: "files(id, name, mimeType)",
    });

    res.json({ ok: true, result: result.data.files });
  } catch (err: any) {
    console.error("Drive list error:", err.message,err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
