import { handleProxyImage } from "../../shared/api-handlers";
export function onRequest(context: { request: Request }) { return handleProxyImage(context.request); }
