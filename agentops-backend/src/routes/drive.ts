import { Router } from "express";
import { getDriveImage } from "../agent/tools";

const router = Router();

// GET /api/drive/test
router.get("/test", async (req, res) => {
  try {
    const result = await getDriveImage({}, {});
    res.json({ ok: true, result });
  } catch (err: any) {
    console.error("Drive test error:", err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
