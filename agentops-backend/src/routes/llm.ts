import { Router } from "express";
import { generateText } from "../llm";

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

export default router;