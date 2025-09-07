import { Router } from "express";
import { makePlan } from "../agent/Planner";
import { runPlan } from "../agent/executor";

const router = Router();

// POST /api/agent/chat
router.post("/chat", async (req, res) => {
  try {
    const { provider, instruction } = req.body;
    if (!provider || !instruction) {
      return res.status(400).json({ ok: false, error: "provider and instruction required" });
    }

    const plan = await makePlan(provider, instruction);
    const result = await runPlan(plan);

    res.json({ ok: true, plan, result });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
