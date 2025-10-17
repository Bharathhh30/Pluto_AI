import { Router } from "express";
import { generateText } from "../llm";
import { getDriveImage } from "../tools/driveTool";
import { postToLinkedIn } from "../tools/linkedinTool";

const router = Router();

// api/llm

// testing route /api/llm/test
router.post('/test',async (req,res)=>{
    try{
        const {provider,prompt} = req.body;
        if(!provider || !prompt){
            return res.status(400).json({ok : false, error: "provider and prompt required"});
        }

        const output = await generateText(provider,prompt);
        res.json({ok : true, provider,prompt,output});
    }catch (err : any){
        res.status(500).json({ok : false,error : err.message});
    }
});


// POST /api/llm/plan
router.post("/plan", async (req, res) => {
  try {
    const { prompt, provider } = req.body;
    if (!prompt) return res.status(400).json({ ok: false, error: "prompt required" });

    const output = await generateText(provider || "groq", `Plan in JSON only: ${prompt}`);

    let plan;
    try {
      plan = JSON.parse(output);
    } catch {
      return res.status(400).json({ ok: false, error: "Plan parsing failed", raw: output });
    }

    res.json({ ok: true, plan });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/llm/execute
router.post("/execute", async (req, res) => {
  try {
    const { plan, userId } = req.body;
    if (!plan || !userId) return res.status(400).json({ ok: false, error: "plan and userId required" });

    let context: any = {};

    for (const step of plan.steps) {
      if (step.type === "get_drive_image") {
        context.image = await getDriveImage(userId, step.args || {});
      } else if (step.type === "generate_caption") {
        context.caption = "This is a demo caption"; // placeholder until your caption tool
      } else if (step.type === "post_linkedin") {
        context.result = await postToLinkedIn(
          userId,
          context.caption,
          ["AI", "Automation"],
          context.image.buffer
        );
      }
    }

    res.json({ ok: true, result: context });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;