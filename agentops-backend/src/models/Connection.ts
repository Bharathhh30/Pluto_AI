import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: String, required: true }, // e.g. "google", "linkedin"

    access_token: { type: String, required: true },
    refresh_token: { type: String },
    expiry_date: { type: Number },
    scope: { type: String },
    member_urn: { type: String } // e.g. "urn:li:person:jPvqK0CKy5"
  },
  { timestamps: true }
);

export const Connection = mongoose.model("Connection", connectionSchema);
