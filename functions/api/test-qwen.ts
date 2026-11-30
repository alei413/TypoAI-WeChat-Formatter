import { handleTestQwen, type RuntimeEnv } from "../../shared/api-handlers";
export function onRequest(context: { request: Request; env: RuntimeEnv }) { return handleTestQwen(context.request, context.env); }
