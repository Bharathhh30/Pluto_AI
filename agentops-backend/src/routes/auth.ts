import {Router} from "express";
import {google} from "googleapis";
import { Connection } from "../models/Connection";


const router = Router();

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
)


// Step 1: Redirect user to Google login
router.get('/google',(req,res)=>{
    const scopes = ["https://www.googleapis.com/auth/drive.readonly"];
    const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
    prompt: "consent",
  });
  res.redirect(url);
})

// Step 2: Callback from Google
router.get('/google/callback',async (req,res)=>{
    try{
        const {code} = req.query;
        const {tokens} = await oauth2Client.getToken(code as string);
        oauth2Client.setCredentials(tokens);

        // TODO: save tokens to MongoDB (per user)
        console.log("✅ Google tokens:", tokens);

        // TEMP: hardcode until auth is ready
        const userId = "68bd22c3565c7c38b9cc8f4c"; // replace with a real _id from your MongoDB Users collection

        await Connection.findOneAndUpdate(
          { userId, provider: "google" },
          {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expiry_date: tokens.expiry_date,
            scope: tokens.scope
          },
          { upsert: true }
        );


        res.json({ ok: true, tokens });
    }catch (err: any) {
    console.error("Google OAuth error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
