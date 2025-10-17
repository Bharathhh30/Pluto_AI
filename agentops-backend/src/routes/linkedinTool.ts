import { Router } from "express";
import { postToLinkedIn } from "../tools/linkedinTool";
import { google } from "googleapis";
import { Connection } from "../models/Connection";
import axios from "axios";

//not this -- work in linkedinTools.ts

const router = Router();

// Helper: fetch image buffer from Drive
async function fetchDriveImage(userId: string, imageId: string): Promise<Buffer> {
  const conn = await Connection.findOne({ userId, provider: "google" });
  if (!conn) throw new Error("Google not connected");

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: conn.access_token });

  const drive = google.drive({ version: "v3", auth: oauth2Client });
  const res = await drive.files.get(
    { fileId: imageId, alt: "media" },
    { responseType: "arraybuffer" }
  );

  return Buffer.from(res.data as ArrayBuffer);
}

// Endpoint: post to LinkedIn
router.post("/post-linkedin", async (req, res) => {
  try {
    const { userId, caption, hashtags, imageId } = req.body;

    if (!userId || !caption || !imageId) {
      return res.status(400).json({ ok: false, error: "Missing fields" });
    }

    const imageBuffer = await fetchDriveImage(userId, imageId);

    const result = await postToLinkedIn(userId, caption, hashtags || [], imageBuffer);

    res.json({ ok: true, result });
  } catch (err: any) {
    console.error("LinkedIn post error:", err.response?.data || err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
