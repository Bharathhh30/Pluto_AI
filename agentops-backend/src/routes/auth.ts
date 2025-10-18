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

    const userId = req.query.userId as string;
    if (!userId) return res.status(400).send("Missing userId");
  //console.log(req.query);
    const scopes = ["https://www.googleapis.com/auth/drive.readonly"];
    const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
    prompt: "consent",
    state: userId,
  });
  res.redirect(url);
})

// Step 2: Callback from Google
router.get('/google/callback',async (req,res)=>{
    try{
        const {code,state } = req.query;  // state contains userId
        if (!code || !state) throw new Error("Missing code or state");

        const {tokens} = await oauth2Client.getToken(code as string);
        oauth2Client.setCredentials(tokens);

        // TODO: save tokens to MongoDB (per user)
        // console.log("✅ Google tokens:", tokens);

        const userId = state as string; //  retrieve userId from state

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


        res.redirect(`http://localhost:5173/post?userId=${userId}`);
    }catch (err: any) {
    console.error("Google OAuth error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
