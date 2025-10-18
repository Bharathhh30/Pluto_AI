import express from "express";
import Groq from "groq-sdk";
import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Connection } from "../models/Connection";
import { google } from "googleapis";

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Helper function to improve captions (optional)
// async function enhanceCaptionWithGemini(rawCaption: string) {
//   try {
//     const model = gemini.getGenerativeModel({ model: "gemini-2.5-flash" });
//     const result = await model.generateContent([
//       {
//         role: "user",
//         parts: [
//           {
//             text: `Improve this LinkedIn caption to be engaging but professional:\n"${rawCaption}"`,
//           },
//         ],
//       },
//     ]);
//     return result.response.text().trim();
//   } catch {
//     return rawCaption;
//   }
// }

async function enhancePostWithGemini(headline: string, body: string) {
  try {
    const model = gemini.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      Improve and format the following LinkedIn post for engagement.
      Use emojis sparingly, bold important phrases using *asterisks*, 
      and make the tone authentic and insightful.

      donot include - "Here's an improved version of your LinkedIn post, formatted for engagement:"

      Headline: ${headline}
      Body: ${body}
      Output in Markdown-like text (LinkedIn-compatible).
    `;

    const result = await model.generateContent(prompt);
    const text = await result.response.text();
    return text.trim();
  } catch (err) {
    console.error("Gemini formatting error:", err);
    return `${headline}\n\n${body}`; // fallback
  }
}

// goes deep and searches for the file
async function findImageByName(drive: any, imageName: string) {
  let pageToken: string | null = null;

  do {
    const res = await drive.files.list({
      q: "mimeType contains 'image/'",
      fields: "nextPageToken, files(id, name, mimeType)",
      pageSize: 100,
      pageToken,
    });

    const match = res.data.files?.find((f) => f.name === imageName);
    if (match) return match;

    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return null; // not found
}


router.post("/post", async (req, res) => {
  // console.log("got request",req.body.userId,req.body.prompt)
  try {
    const { userId, prompt } = req.body;
    if (!userId || !prompt)
      return res.status(400).json({ ok: false, error: "userId and prompt required" });

    // 🧠 Step 1: Parse natural language into structured data via Groq
    const groqResponse = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          // content:
          //   "Extract structured posting info from the user's input. Return ONLY JSON with keys: caption (string), hashtags (array of strings), and imageName (string, exact image filename mentioned by user like post.png).",
          content: `
            Extract structured post details from the user's input.
            Return ONLY pure JSON with keys:
            {
              "headline": string, 
              "body": string,
              "hashtags": string[],
              "imageName": string
            }

            Notes:
            - Make the headline short and catchy.
            - The body should be 6–8 sentences, formatted for LinkedIn (use *bold*, _italics_, and emojis naturally).
            - The hashtags should be relevant and professional.
            - imageName should exactly match the image mentioned (like "post.png","friends.jpg",etc but make sure u extract something like this).
            No explanations, only JSON.
            `
        },
        { role: "user", content: prompt },
      ],
    });

    const raw = groqResponse.choices[0]?.message?.content?.trim();
    const parsed = JSON.parse(raw);

    if (!parsed.headline || !parsed.body || !parsed.imageName)
      return res.status(400).json({ ok: false, error: "Missing headline, body, or imageName" });

    // ✨ Step 2: Optionally enhance caption
    const enhancedPost = await enhancePostWithGemini(parsed.headline, parsed.body);
    const finalCaption = `${enhancedPost.trim()}\n\n${parsed.hashtags.map(h => `#${h}`).join(" ")}`.trim();


    console.log("Step 2 daka executed")
    console.log("userID : ", userId)
    console.log("caption:", finalCaption)
    console.log("hashtags :", parsed.hashtags)
    console.log("driveid : ", parsed.imageName) // ikkada undi error

    // 🔍 Step 3: Find image ID from Google Drive by matching imageName
    const googleConn = await Connection.findOne({ userId, provider: "google" });
    if (!googleConn) throw new Error("Google Drive not connected");

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: googleConn.access_token || null,
      refresh_token: googleConn.refresh_token || null,
    });

    const drive = google.drive({ version: "v3", auth: oauth2Client });

    console.log("🔍 Searching for image:", parsed.imageName);
    const targetFile = await findImageByName(drive, parsed.imageName);
    if (!targetFile)
      return res.status(404).json({ ok: false, error: `${parsed.imageName} not found in Drive` });

    const driveFileId = targetFile.id;
    console.log("✅ Found file:", parsed.imageName, "→", driveFileId);


    // 🔗 Step 4: Call your existing LinkedIn post endpoint
    const linkedinRes = await axios.post("http://localhost:4000/api/tools/linkedin/post", {
      userId,
      caption: finalCaption,
      hashtags: parsed.hashtags || [],
      driveFileId,
    });

    res.json(linkedinRes.data);
  } catch (err: any) {
    console.error("Agent post error:", err.response?.data || err.message);
    res.status(500).json({ ok: false, error: err.response?.data || err.message });
  }
});

export default router;
