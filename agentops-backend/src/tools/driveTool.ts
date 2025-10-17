// src/tools/driveTools


import { google } from "googleapis";
import { Connection } from "../models/Connection";
import { script } from "googleapis/build/src/apis/script";

export async function getDriveImage(userId: string, options: any) {
  const conn = await Connection.findOne({ userId, provider: "google" });
  if (!conn) throw new Error("Google not connected");

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: conn.access_token || null,
    refresh_token: conn.refresh_token || null,
    expiry_date: conn.expiry_date || null,
  });

  const drive = google.drive({ version: "v3", auth: oauth2Client });
  const result = await drive.files.list({
    q: "mimeType contains 'image/'",
    pageSize: 1,
    fields: "files(id, name, mimeType)",
  });

  const file = result.data.files?.[0];
  if (!file) throw new Error("No images found");

  return { ...file, buffer: Buffer.from("") }; // placeholder buffer (download later if needed)
}
