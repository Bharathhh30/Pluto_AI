// src/routes/linkedinAuth.ts
import { Router } from "express";
import axios from "axios";
import { Connection } from "../models/Connection";

const router = Router();

// Step 1 - Redirect
router.get("/", (req, res) => {
  const userId = String(req.query.userId || "");
  if (!userId) return res.status(400).send("Missing userId query param");

  const scopes = encodeURIComponent("openid profile w_member_social"); // keep profile + posting
  const redirectUri = encodeURIComponent(process.env.LINKEDIN_REDIRECT_URI!);

  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${redirectUri}&scope=${scopes}&state=${encodeURIComponent(userId)}`;

  // console.log("🔗 LinkedIn auth url:", authUrl);
  res.redirect(authUrl);
});

// Step 2 - Callback
router.get("/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    if (!code) return res.status(400).json({ ok: false, error: "Missing code" });
    if (!state) return res.status(400).json({ ok: false, error: "Missing state" });

    const userId = String(state || "");

    // 1. Exchange code for token
    const tokenRes = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      null,
      {
        params: {
          grant_type: "authorization_code",
          code,
          redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
          client_id: process.env.LINKEDIN_CLIENT_ID,
          client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        },
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    const tokens = tokenRes.data; // { access_token, expires_in }
    // console.log("tokens:",tokens)
    // 2. Get LinkedIn member id

    // const meRes = await axios.get("https://api.linkedin.com/v2/me", {
    //   headers: { Authorization: `Bearer ${tokens.access_token}` },
    // });

    // const memberId = meRes.data.id;
    // const memberUrn = `urn:li:member:${memberId}`;

     // Get member URN using id_token (OpenID)
    const userinfoRes = await axios.get("https://api.linkedin.com/v2/userinfo",{
      headers:{Authorization : `Bearer ${tokens.access_token}`},
    });

    // console.log("checking",userinfoRes)
    const memberUrn = `urn:li:person:${userinfoRes.data.sub}`;
    // console.log("memberUrn:",memberUrn)

    // 3. Save to DB
    await Connection.findOneAndUpdate(
      { userId, provider: "linkedin" },
      {
        access_token: tokens.access_token,
        expires_in: tokens.expires_in,
        scope: tokens.scope || "w_member_social",
        member_urn: memberUrn,
      },
      { upsert: true, new: true }
    );

    res.redirect(`http://localhost:5173/post?userId=${userId}`)
  } catch (err: any) {
    console.error("LinkedIn callback error:", err.response?.data || err.message);
    res.status(500).json({ ok: false, error: err.response?.data || err.message });
  }
});

export default router;
