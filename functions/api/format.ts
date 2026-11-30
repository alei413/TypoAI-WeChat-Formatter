import { handleFormat, type RuntimeEnv } from "../../shared/api-handlers";
export function onRequest(context: { request: Request; env: RuntimeEnv }) { return handleFormat(context.request, context.env); }
