import { Plan } from "./schema";
import { tools } from "./tools";

export async function runPlan(plan: Plan) {
  let context: any = {};
  for (const step of plan.steps) {
    const fn = tools[step.id];
    if (!fn) throw new Error(`Unknown tool: ${step.id}`);
    context = await fn(context, step.params);
  }
  return context;
}
