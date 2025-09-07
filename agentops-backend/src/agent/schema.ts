import {z} from "zod";


export const StepSchema = z.object({
    id : z.enum(["get_drive_image", "generate_caption", "post_linkedin"]),
    params : z.record(z.any()).optional()
});

export const PlanSchema  = z.object({
    steps : z.array(StepSchema)
});

export type Plan = z.infer<typeof PlanSchema>;