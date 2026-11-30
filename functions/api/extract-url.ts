import { handleExtractUrl } from "../../shared/api-handlers";
export function onRequest(context: { request: Request }) { return handleExtractUrl(context.request); }
