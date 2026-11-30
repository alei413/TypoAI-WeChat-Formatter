import { handleAnalyzeStyleImage, type RuntimeEnv } from "../../shared/api-handlers";
export function onRequest(context: { request: Request; env: RuntimeEnv }) { return handleAnalyzeStyleImage(context.request, context.env); }
