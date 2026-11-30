import { handleHealth } from "../shared/api-handlers";
export function onRequest() { return handleHealth(); }
