import sanitizeHtml from "sanitize-html";

export interface RuntimeEnv {
  DEEPSEEK_API_KEY?: string;
  QWEN_API_KEY?: string;
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const encoder = new TextEncoder();
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...headers,
    },
  });
}

function errorResponse(error: unknown) {
  const status = error instanceof HttpError ? error.status : 500;
  const message = error instanceof Error ? error.message : "服务暂时不可用";
  return json({ error: message }, status);
}

function getClientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("eo-connecting-ip") || request.headers.get("cf-connecting-ip") || forwarded || "unknown";
}

function enforceRateLimit(request: Request, bucket: string, limit: number, windowMs = 60_000) {
  const now = Date.now();
  const key = `${bucket}:${getClientAddress(request)}`;
  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  current.count += 1;
  if (current.count > limit) throw new HttpError(429, "请求过于频繁，请稍后再试");
}

async function readJson<T>(request: Request, maxBytes = 4 * 1024 * 1024): Promise<T> {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > maxBytes) throw new HttpError(413, "请求内容过大");
  const raw = await request.text();
  if (encoder.encode(raw).byteLength > maxBytes) throw new HttpError(413, "请求内容过大");
  try {
    return JSON.parse(raw || "{}") as T;
  } catch {
    throw new HttpError(400, "请求 JSON 格式不正确");
  }
}

async function fetchWithTimeout(input: string | URL, init: RequestInit = {}, timeoutMs = 45_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new HttpError(504, "上游服务响应超时");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function cleanModelText(text: string) {
  return text.replace(/^```(?:html|json)?\s*/i, "").replace(/\s*```$/i, "").trim();
}

function sanitizeInlineStyle(style: string) {
  const allowedProperties = new Set([
    "background", "background-color", "border", "border-top", "border-right", "border-bottom",
    "border-left", "border-color", "border-style", "border-width", "border-radius", "box-sizing",
    "color", "display", "font-family", "font-size", "font-style", "font-weight", "height",
    "letter-spacing", "line-height", "list-style", "margin", "margin-top", "margin-right",
    "margin-bottom", "margin-left", "max-width", "min-height", "opacity", "overflow", "padding",
    "padding-top", "padding-right", "padding-bottom", "padding-left", "text-align", "text-decoration",
    "text-indent", "vertical-align", "white-space", "width", "word-break",
  ]);
  return style
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const colon = part.indexOf(":");
      if (colon <= 0) return "";
      const property = part.slice(0, colon).trim().toLowerCase();
      const value = part.slice(colon + 1).trim();
      if (!allowedProperties.has(property)) return "";
      if (/expression|javascript:|url\s*\(|@import|behavior\s*:|-moz-binding/i.test(value)) return "";
      return `${property}:${value}`;
    })
    .filter(Boolean)
    .join(";");
}

export function sanitizeGeneratedHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "section", "div", "p", "span", "strong", "b", "em", "i", "u", "s",
      "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "ul", "ol", "li",
      "br", "hr", "table", "thead", "tbody", "tr", "th", "td", "code", "pre", "img", "a",
    ],
    allowedAttributes: {
      "*": ["style"],
      img: ["src", "alt", "title", "width", "height"],
      a: ["href", "title", "target", "rel"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    disallowedTagsMode: "discard",
    transformTags: {
      "*": (tagName, attribs) => {
        const next = { ...attribs };
        if (next.style) {
          next.style = sanitizeInlineStyle(next.style);
          if (!next.style) delete next.style;
        }
        if (tagName === "a" && next.target === "_blank") next.rel = "noopener noreferrer";
        return { tagName, attribs: next };
      },
    },
  }).trim();
}

function parseModelJson(raw: string) {
  const cleaned = cleanModelText(raw);
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    throw new HttpError(502, "视觉模型返回格式不正确，请重试");
  }
}

function validateText(value: unknown, field: string, maxLength: number) {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `缺少 ${field}`);
  if (value.length > maxLength) throw new HttpError(413, `${field}过长`);
  return value.trim();
}

export async function handleFormat(request: Request, env: RuntimeEnv = {}) {
  try {
    if (request.method !== "POST") throw new HttpError(405, "仅支持 POST 请求");
    enforceRateLimit(request, "format", 12);
    const key = request.headers.get("x-deepseek-api-key")?.trim() || env.DEEPSEEK_API_KEY?.trim() || "";
    if (!key) throw new HttpError(400, "请在设置中填写 DeepSeek API Key");
    const body = await readJson<{ prompt?: unknown; content?: unknown }>(request);
    const prompt = validateText(body.prompt, "prompt", 40_000);
    const content = validateText(body.content, "content", 80_000);
    const payload = {
      model: "deepseek-chat", temperature: 0.3, max_tokens: 8000,
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: `请对以下文章进行排版：\n\n${content}` },
      ],
    };
    let lastError = "DeepSeek 请求失败";
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 1200));
      const response = await fetchWithTimeout("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({})) as {
        choices?: Array<{ message?: { content?: string } }>; error?: { message?: string };
      };
      if (response.ok) {
        const html = sanitizeGeneratedHtml(cleanModelText(data.choices?.[0]?.message?.content || ""));
        if (!html) throw new HttpError(502, "模型没有返回有效排版内容");
        return json({ html });
      }
      lastError = data.error?.message || `DeepSeek 请求失败（HTTP ${response.status}）`;
      if (![429, 502, 503].includes(response.status)) break;
    }
    throw new HttpError(502, lastError);
  } catch (error) { return errorResponse(error); }
}

export async function handleTestQwen(request: Request, env: RuntimeEnv = {}) {
  try {
    if (request.method !== "POST") throw new HttpError(405, "仅支持 POST 请求");
    enforceRateLimit(request, "test-qwen", 8);
    const key = request.headers.get("x-qwen-api-key")?.trim() || env.QWEN_API_KEY?.trim() || "";
    if (!key) throw new HttpError(400, "请填写阿里云百炼 API Key");
    const response = await fetchWithTimeout("https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "qwen-vl-plus", max_tokens: 8, temperature: 0, messages: [{ role: "user", content: [{ type: "text", text: "只回复 ok" }] }] }),
    });
    const data = await response.json().catch(() => ({})) as { error?: { message?: string }; message?: string };
    if (!response.ok) throw new HttpError(response.status, data.error?.message || data.message || "Qwen-VL 连接失败");
    return json({ ok: true, model: "qwen-vl-plus" });
  } catch (error) { return errorResponse(error); }
}

export async function handleAnalyzeStyleImage(request: Request, env: RuntimeEnv = {}) {
  try {
    if (request.method !== "POST") throw new HttpError(405, "仅支持 POST 请求");
    enforceRateLimit(request, "analyze-style", 6);
    const key = request.headers.get("x-qwen-api-key")?.trim() || env.QWEN_API_KEY?.trim() || "";
    if (!key) throw new HttpError(400, "请填写阿里云百炼 API Key");
    const body = await readJson<{ imageDataUrl?: unknown }>(request, 3 * 1024 * 1024);
    const imageDataUrl = validateText(body.imageDataUrl, "参考排版图片", 2_900_000);
    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,/i.test(imageDataUrl)) throw new HttpError(400, "图片格式不正确，请上传 JPG、PNG 或 WebP 图片");
    const prompt = `你是微信公众号排版风格分析师。根据参考截图，提炼一个可复用的微信公众号 HTML 排版提示词。只输出 JSON，不要 Markdown。JSON 字段必须为 name、tag、desc、color、prompt。不要复刻截图中的具体文章文字。prompt 要求只生成 HTML 片段、全部使用内联 style，并避免 script、外链 CSS、外链字体、flex、grid、position、transform、filter、阴影、渐变、动画、table 布局。复杂效果请转换为纯色、边框、inline-block 和 Unicode 符号。name 不超过 6 个汉字，tag 不超过 4 个汉字，desc 不超过 18 个汉字，color 必须是十六进制主色。`;
    const response = await fetchWithTimeout("https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "qwen-vl-plus", temperature: 0.2, max_tokens: 3200, messages: [{ role: "user", content: [{ type: "image_url", image_url: { url: imageDataUrl } }, { type: "text", text: prompt }] }] }),
    }, 60_000);
    const data = await response.json().catch(() => ({})) as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string }; message?: string };
    if (!response.ok) throw new HttpError(response.status, data.error?.message || data.message || "风格提炼失败");
    const parsed = parseModelJson(data.choices?.[0]?.message?.content || "{}");
    const templatePrompt = validateText(parsed.prompt, "排版提示词", 20_000).replace(/\0/g, "");
    return json({
      name: String(parsed.name || "自定义").slice(0, 12), tag: String(parsed.tag || "自定").slice(0, 8),
      desc: String(parsed.desc || "参考图提炼样式").slice(0, 24),
      color: /^#[0-9a-fA-F]{6}$/.test(String(parsed.color || "")) ? parsed.color : "#0b7ec3", prompt: templatePrompt,
    });
  } catch (error) { return errorResponse(error); }
}

function isBlockedIpv4(hostname: string) {
  const parts = hostname.split(".");
  if (parts.length !== 4 || parts.some((part) => !/^\d+$/.test(part))) return false;
  const nums = parts.map(Number);
  if (nums.some((value) => value < 0 || value > 255)) return true;
  const [a, b] = nums;
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 0 || b === 168)) ||
    (a === 198 && (b === 18 || b === 19 || b === 51)) || (a === 203 && b === 0);
}

export function assertPublicHttpUrl(raw: string) {
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`); }
  catch { throw new HttpError(400, "URL 格式不正确"); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new HttpError(400, "仅支持 HTTP 或 HTTPS 地址");
  if (url.username || url.password) throw new HttpError(400, "URL 不能包含账号密码");
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") ||
      host === "metadata.google.internal" || isBlockedIpv4(host) || host === "::" || host === "::1" || host.startsWith("fc") ||
      host.startsWith("fd") || host.startsWith("fe8") || host.startsWith("fe9") || host.startsWith("fea") ||
      host.startsWith("feb") || host.startsWith("::ffff:")) throw new HttpError(400, "不允许访问本机、内网或保留地址");
  return url;
}

async function fetchPublicUrl(raw: string, accept: string, timeoutMs: number) {
  let url = assertPublicHttpUrl(raw);
  for (let redirect = 0; redirect <= 3; redirect += 1) {
    const response = await fetchWithTimeout(url, { redirect: "manual", headers: { "user-agent": "Mozilla/5.0 (compatible; TypoAI/1.0)", accept, "accept-language": "zh-CN,zh;q=0.9,en;q=0.7" } }, timeoutMs);
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get("location");
    if (!location) throw new HttpError(502, "目标网站返回了无效跳转");
    url = assertPublicHttpUrl(new URL(location, url).toString());
  }
  throw new HttpError(400, "目标网站跳转次数过多");
}

function decodeEntities(text: string) {
  const entities: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', '#39': "'" };
  return text.replace(/&([^;]+);/g, (match, name: string) => entities[name] ?? match);
}

export async function handleExtractUrl(request: Request) {
  try {
    if (request.method !== "POST") throw new HttpError(405, "仅支持 POST 请求");
    enforceRateLimit(request, "extract-url", 20);
    const body = await readJson<{ url?: unknown }>(request, 16 * 1024);
    const target = validateText(body.url, "url", 2_048);
    const response = await fetchPublicUrl(target, "text/html,application/xhtml+xml", 20_000);
    if (!response.ok) throw new HttpError(400, `无法访问该页面（HTTP ${response.status}）`);
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) throw new HttpError(400, "该地址不是 HTML 页面");
    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > 3 * 1024 * 1024) throw new HttpError(413, "目标页面过大");
    const html = await response.text();
    if (html.length > 3_000_000) throw new HttpError(413, "目标页面过大");
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1]).replace(/\s+/g, " " ).trim() : "";
    let article = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<(nav|header|footer|aside)[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    const mainMatch = article.match(/<article[^>]*>([\s\S]*?)<\/article>/i) || article.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
      article.match(/<div[^>]*class=["'][^"']*(?:article|post|content|entry|rich_media_content)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
    if (mainMatch) article = mainMatch[1];
    const baseUrl = assertPublicHttpUrl(response.url || target);
    const images: string[] = [];
    for (const match of article.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)) {
      try {
        const imageUrl = assertPublicHttpUrl(new URL(match[1], baseUrl).toString()).toString();
        const width = match[0].match(/width=["']?(\d+)/i);
        const height = match[0].match(/height=["']?(\d+)/i);
        if ((width && Number(width[1]) < 100) || (height && Number(height[1]) < 100)) continue;
        if (!images.includes(imageUrl)) images.push(imageUrl);
        if (images.length >= 10) break;
      } catch { /* Skip invalid and private image URLs. */ }
    }
    const text = decodeEntities(article.replace(/<\/?(p|div|h[1-6]|li|br|section|blockquote)[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))
      .replace(/[ \t]+/g, " " ).split("\n").map((line) => line.trim()).filter((line) => line.length > 1).join("\n\n");
    if (text.length < 50) throw new HttpError(400, "未提取到有效正文，页面可能需要登录或使用动态渲染");
    return json({ title, text: title ? `${title}\n\n${text}` : text, images });
  } catch (error) { return errorResponse(error); }
}

export async function handleProxyImage(request: Request) {
  try {
    if (request.method !== "GET") throw new HttpError(405, "仅支持 GET 请求");
    enforceRateLimit(request, "proxy-image", 30);
    const target = new URL(request.url).searchParams.get("url") || "";
    if (!target) throw new HttpError(400, "缺少图片 URL");
    const response = await fetchPublicUrl(target, "image/*", 20_000);
    if (!response.ok) throw new HttpError(response.status, `图片获取失败（HTTP ${response.status}）`);
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().startsWith("image/")) throw new HttpError(400, "目标地址不是图片");
    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > 8 * 1024 * 1024) throw new HttpError(413, "图片超过 8MB");
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > 8 * 1024 * 1024) throw new HttpError(413, "图片超过 8MB");
    return new Response(buffer, { headers: { "content-type": contentType, "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
  } catch (error) { return errorResponse(error); }
}

export function handleHealth() {
  return json({ ok: true, service: "typoai-wechat-formatter" });
}
