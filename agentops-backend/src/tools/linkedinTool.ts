import axios from "axios";
import { Connection } from "../models/Connection";

// Utility: get LinkedIn connection (token + URN)
async function getLinkedInConn(userId: string) {
  const conn = await Connection.findOne({ userId, provider: "linkedin" });
  if (!conn) throw new Error("LinkedIn not connected");
  if (!conn.member_urn) throw new Error("LinkedIn member_urn missing — re-auth required");
  return conn;
}

// Step 1: Register image upload
async function registerImageUpload(userId: string, memberUrn: string, token: string) {
  const res = await axios.post(
    "https://api.linkedin.com/v2/assets?action=registerUpload",
    {
      registerUploadRequest: {
        owner: memberUrn,  // ✅ now use actual member urn
        recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
        serviceRelationships: [
          {
            identifier: "urn:li:userGeneratedContent",
            relationshipType: "OWNER",
          },
        ],
      },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return res.data.value;
}

// Step 2: Upload image binary
async function uploadImage(uploadUrl: string, imageBuffer: Buffer, mimeType: string) {
  await axios.put(uploadUrl, imageBuffer, {
    headers: { "Content-Type": mimeType },
  });
}

// Step 3: Post
export async function postToLinkedIn(
  userId: string,
  caption: string,
  hashtags: string[],
  imageBuffer: Buffer,
  mimeType: string
) {
  const conn = await getLinkedInConn(userId);
  const token = conn.access_token;
  const memberUrn = conn.member_urn;

  // 1. Register upload
  const uploadInfo = await registerImageUpload(userId, memberUrn, token);

  // 2. Upload image
  await uploadImage(
    uploadInfo.uploadMechanism["com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"].uploadUrl,
    imageBuffer,
    mimeType
  );

  const assetUrn = uploadInfo.asset;

  // 3. Create post
  const postText = `${caption}\n\n${hashtags.map(h => `#${h}`).join(" ")}`;

  const res = await axios.post(
    "https://api.linkedin.com/v2/ugcPosts",
    {
      author: memberUrn,  // ✅ use real member urn
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: postText },
          shareMediaCategory: "IMAGE",
          media: [{ status: "READY", media: assetUrn }],
        },
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    }
  );

  return res.data;
}
