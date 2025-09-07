import { groqChat } from "./groq";
import { geminiChat } from "./gemini";


export type Provider = "groq" | "gemini";

export async function generateText(provider: Provider, prompt : string){
    if (provider === "groq") return await groqChat(prompt);
    if (provider === "gemini") return await geminiChat(prompt);
    throw new Error(`Unknown LLM Provider(ma degara ledhu) : ${provider}`);
}