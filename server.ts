import express, { type Request as ExpressRequest, type Response as ExpressResponse } from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import {
  handleAnalyzeStyleImage,
  handleExtractUrl,
  handleFormat,
  handleHealth,
  handleProxyImage,
  handleTestQwen,
  type RuntimeEnv,
} from "./shared/api-handlers";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 5174;
const isProd = process.env.NODE_ENV === "production";
const runtimeEnv: RuntimeEnv = {
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
  QWEN_API_KEY: process.env.QWEN_API_KEY,
};

type Handler = (request: Request, env: RuntimeEnv) => Promise<Response> | Response;

function toWebRequest(req: ExpressRequest) {
  const headers = new Headers();
  Object.entries(req.headers).forEach(([name, value]) => {
    if (Array.isArray(value)) headers.set(name, value.join(","));
    else if (value !== undefined) headers.set(name, value);
  });
  const host = req.get("host") || `localhost:${PORT}`;
  const url = new URL(req.originalUrl, `${req.protocol}://${host}`);
  const body = ["GET", "HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body ?? {});
  if (body) {
    headers.set("content-type", "application/json");
    headers.set("content-length", String(Buffer.byteLength(body)));
  }
  return new Request(url, { method: req.method, headers, body });
}

function adapt(handler: Handler) {
  return async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const response = await handler(toWebRequest(req), runtimeEnv);
      response.headers.forEach((value, name) => res.setHeader(name, value));
      res.status(response.status).send(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      const message = error instanceof Error ? error.message : "服务暂时不可用";
      res.status(500).json({ error: message });
    }
  };
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4mb" }));

  app.post("/api/format", adapt(handleFormat));
  app.post("/api/test-qwen", adapt(handleTestQwen));
  app.post("/api/analyze-style-image", adapt(handleAnalyzeStyleImage));
  app.post("/api/extract-url", adapt(handleExtractUrl));
  app.get("/api/proxy-image", adapt(handleProxyImage));
  app.get("/healthz", adapt(() => handleHealth()));

  if (isProd) {
    app.use(express.static(path.join(__dirname, "dist"), { maxAge: "1h" }));
    app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
  } else {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n  ➜  ${isProd ? "Production" : "Dev"} server: http://localhost:${PORT}/\n`);
  });
}

startServer();
