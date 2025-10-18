import { Router } from "express";
import { postToLinkedIn } from "../tools/linkedinTool";
import { google } from "googleapis";
import { Connection } from "../models/Connection";

//
const router = Router();

// ✅ Debug route: check LinkedIn connection
router.get("/debug", async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ ok: false, error: "Missing userId" });

    const conn = await Connection.findOne({ userId, provider: "linkedin" });
    console.log("check for member urn here",conn)
    if (!conn) return res.status(404).json({ ok: false, error: "LinkedIn not connected" });

    res.json({
      ok: true,
      stored: {
        access_token: conn.access_token ? "✅ exists" : "❌ missing",
        member_urn: conn.member_urn || "❌ missing",
        scope: conn.scope,
        expires_in: conn.expires_in,
      },
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 🔹 POST /api/tools/linkedin/post
// body: { userId, caption, hashtags[], driveFileId }
router.post("/post", async (req, res) => {
  try {
    const { userId, caption, hashtags = [], driveFileId } = req.body;
    console.log("i came here",driveFileId)
    if (!userId || !caption || !driveFileId) {
      return res.status(400).json({ ok: false, error: "userId, caption, driveFileId required" });
    }

    // 1. Get Google Drive access token for this user
    const googleConn = await Connection.findOne({ userId, provider: "google" });
    if (!googleConn) throw new Error("Google Drive not connected");

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: googleConn.access_token || null,
      refresh_token: googleConn.refresh_token || null,
    });

    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // 2. Fetch file metadata
    const fileMeta = await drive.files.get({ fileId: driveFileId, fields: "id, name, mimeType" });
    const mimeType = fileMeta.data.mimeType || "image/png";

    // 3. Download file content
    const fileData = await drive.files.get(
      { fileId: driveFileId, alt: "media" },
      { responseType: "arraybuffer" }
    );
    const buffer = Buffer.from(fileData.data as ArrayBuffer);

    // 4. Post to LinkedIn
    const result = await postToLinkedIn(userId, caption, hashtags, buffer, mimeType);

    res.json({ ok: true, result });
  } catch (err: any) {
    console.error("LinkedIn post error:", err.response?.data || err.message);
    res.status(500).json({ ok: false, error: err.response?.data || err.message });
  }
});

export default router;
