import { google } from "googleapis";
import { Connection } from "../models/Connection";
import { Credentials } from "google-auth-library";

export async function getDriveImage(context: any, params: any) {
  console.log("📂 Fetching image from Drive...");

  const userId = "68bd22c3565c7c38b9cc8f4c"; // replace with real _id
  const conn = await Connection.findOne({ userId, provider: "google" });
  if (!conn) throw new Error("Google not connected");

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  const creds: Credentials = {
    access_token: conn.access_token || undefined,
    refresh_token: conn.refresh_token || undefined,
    expiry_date: conn.expiry_date || undefined,
  };

  oauth2Client.setCredentials(creds);

  const drive = google.drive({ version: "v3", auth: oauth2Client });

  const res = await drive.files.list({
    pageSize: 1,
    fields: "files(id, name, mimeType)",
    q: "mimeType contains 'image/'",
  });

  const file = res.data.files?.[0];
  if (!file) throw new Error("No image found in Drive");

  // Build a direct download link (requires auth)
  const downloadUrl = `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`;

  return { ...context, image: { ...file, downloadUrl } };
}



export async function generateCaption(context: any, params: any) {
  console.log("✍️ Generating caption...");
  return { ...context, caption: "This is a demo caption" };
}

export async function postToLinkedIn(context: any, params: any) {
  console.log("🔗 Posting to LinkedIn...");
  return { ...context, result: { url: "https://linkedin.com/posts/fake123" } };
}

export const tools: Record<string, Function> = {
  get_drive_image: getDriveImage,
  generate_caption: generateCaption,
  post_linkedin: postToLinkedIn
};


// for now dummy ne amma 