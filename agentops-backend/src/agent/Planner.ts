import { generateText } from "../llm";
import { PlanSchema,Plan } from "./schema";


export async function makePlan(provider : "groq" | "gemini",instruction : string) : Promise<Plan>{
    const prompt = `
    You are a planner. Convert the instruction into a JSON object with key "steps".
    Allowed step ids: get_drive_image, generate_caption, post_linkedin.
    Respond ONLY with valid JSON.

    Instruction: ${instruction}
    `;

    const raw = await generateText(provider,prompt);

    

    try{
        const parsed = JSON.parse(raw);
        return PlanSchema.parse(parsed);
    }catch(err :any){
        console.error("Plan parsing failed:",err.message,raw);
        throw new Error("Invalid plan from LLM");
    }
}