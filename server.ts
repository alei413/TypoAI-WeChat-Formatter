import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5174;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const isProd = process.env.NODE_ENV === "production";

if (!DEEPSEEK_API_KEY) {
  console.warn("[WARN] 未设置 DEEPSEEK_API_KEY 环境变量，AI 排版接口将无法使用");
}

// ── 微信 access_token 内存缓存 ─────────────────────────────
interface TokenCache {
  access_token: string;
  expires_at: number; // 毫秒时间戳
}
let tokenCache: TokenCache | null = null;

async function getWechatToken(appId: string, appSecret: string): Promise<string> {
  if (tokenCache && tokenCache.expires_at > Date.now() + 60_000) {
    return tokenCache.access_token;
  }
  const res = await fetch(
    `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(appId)}&secret=${encodeURIComponent(appSecret)}`
  );
  const data = (await res.json()) as { access_token?: string; expires_in?: number; errcode?: number; errmsg?: string };
  if (!data.access_token) {
    throw new Error(`获取 access_token 失败（errcode ${data.errcode}）：${data.errmsg}`);
  }
  tokenCache = {
    access_token: data.access_token,
    expires_at: Date.now() + (data.expires_in || 7200) * 1000,
  };
  return data.access_token;
}

// ── 简易 HTML 净化 ─────────────────────────────────────────
function sanitizeHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/\s*on\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

// ── 启动 Express ───────────────────────────────────────────
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20mb" }));

  // 1. AI 排版代理接口（Key 不暴露给前端）
  app.post("/api/format", async (req, res) => {
    const key = DEEPSEEK_API_KEY || (req.headers["x-deepseek-api-key"] as string) || "";
    if (!key) {
      return res.status(500).json({ error: "请在「设置」中填写 DeepSeek API Key" });
    }
    const { prompt, content } = req.body;
    if (!prompt || typeof content !== "string") {
      return res.status(400).json({ error: "缺少 prompt 或 content" });
    }
    try {
      const MAX_RETRIES = 2;
      let lastErr: Error | null = null;
      const body = {
        model: "deepseek-chat",
        temperature: 0.3,
        max_tokens: 8000,
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: `请对以下文章进行排版：\n\n${content}` },
        ],
      };

      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        if (attempt > 0) {
          const delay = (attempt * 2 + 1) * 1000;
          await new Promise(r => setTimeout(r, delay));
          console.log(`[format] retry attempt ${attempt + 1}/${MAX_RETRIES + 1}`);
        }
        const resp = await fetch("https://api.deepseek.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify(body),
        });
        if (resp.ok) {
          const data = (await resp.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          let html = data.choices?.[0]?.message?.content || "";
          html = html
            .replace(/^```html\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();
          html = sanitizeHtml(html);
          return res.json({ html });
        }
        const err = (await resp.json().catch(() => ({}))) as { error?: { message?: string } };
        lastErr = new Error(err.error?.message || `HTTP ${resp.status}`);
        if (resp.status !== 429 && resp.status !== 502 && resp.status !== 503) break;
      }
      throw lastErr || new Error("请求失败");
    } catch (e: any) {
      console.error("[format] error:", e.message);
      res.status(500).json({ error: e.message });
    }
  });

  // 2. 参考排版图风格提炼接口
  app.post("/api/test-gemini", async (req, res) => {
    const key = GEMINI_API_KEY || (req.headers["x-gemini-api-key"] as string) || "";
    if (!key) {
      return res.status(500).json({ error: "请填写 Gemini API Key" });
    }

    const { model = "gemini-2.0-flash" } = req.body as { model?: string };

    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: "Reply with exactly: ok" }],
              },
            ],
            generationConfig: {
              temperature: 0,
              maxOutputTokens: 8,
            },
          }),
        }
      );

      const data = (await resp.json().catch(() => ({}))) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        error?: { message?: string };
      };

      if (!resp.ok) {
        return res.status(resp.status).json({ error: data.error?.message || `Gemini 连接失败（HTTP ${resp.status}）` });
      }

      const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
      if (!text) {
        return res.status(500).json({ error: "Gemini 返回为空，请检查模型权限" });
      }
      res.json({ ok: true, model });
    } catch (e: any) {
      console.error("[test-gemini] error:", e.message);
      res.status(500).json({ error: e.message || "Gemini 连接失败" });
    }
  });

  app.post("/api/analyze-style-image", async (req, res) => {
    const key = GEMINI_API_KEY || (req.headers["x-gemini-api-key"] as string) || "";
    if (!key) {
      return res.status(500).json({ error: "请填写 Gemini API Key，用于识别参考排版图片" });
    }

    const { imageDataUrl, model = "gemini-2.0-flash" } = req.body as {
      imageDataUrl?: string;
      model?: string;
    };

    if (!imageDataUrl || typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
      return res.status(400).json({ error: "请上传有效的参考排版图片" });
    }
    if (imageDataUrl.length > 12 * 1024 * 1024) {
      return res.status(400).json({ error: "图片过大，请压缩到 8MB 以内后重试" });
    }
    const imageMatch = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!imageMatch) {
      return res.status(400).json({ error: "图片格式不正确，请重新上传" });
    }
    const [, mimeType, imageBase64] = imageMatch;

    const systemPrompt = `你是微信公众号排版风格分析师。请根据用户上传的参考排版截图，提炼成一个可复用的微信公众号 HTML 排版 prompt。

必须遵守：
- 只提炼排版风格，不复刻图片中的具体文章文字。
- 输出必须是 JSON，不要 markdown，不要解释。
- JSON 字段：name、tag、desc、color、prompt。
- prompt 必须能直接作为系统提示词，用于把任意文章内容排版为同款风格 HTML。
- prompt 必须强调微信公众号兼容：只输出 HTML 片段；所有样式内联；禁止外链 CSS、外链字体、script；避免 flex、grid、position、transform、filter、box-shadow、text-shadow、linear-gradient、radial-gradient、animation、transition；不要用 table/tr/td 做装饰或布局。
- prompt 必须把参考图中的颜色、背景、标题、正文、编号、卡片、分割线、引用块、图片样式等转成可复制到公众号的基础标签和 inline style 规则。
- 如果参考图里有复杂视觉效果，要转译成公众号更稳的纯色、边框、border-left、border-top、inline-block、Unicode 符号等方案。
- color 返回主色，必须是十六进制颜色。
- name 不超过 6 个汉字，tag 不超过 4 个汉字，desc 不超过 18 个汉字。`;

    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: systemPrompt },
                  {
                    text: "请分析这张微信公众号排版参考图，生成一个稳定、可复用、复制到公众号后尽量不丢样式的排版 prompt。",
                  },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: imageBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 3200,
              responseMimeType: "application/json",
              response_mime_type: "application/json",
            },
          }),
        }
      );

      const data = (await resp.json().catch(() => ({}))) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        error?: { message?: string };
      };

      if (!resp.ok) {
        return res.status(resp.status).json({ error: data.error?.message || `视觉模型请求失败（HTTP ${resp.status}）` });
      }

      const raw = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "{}";
      const parsed = JSON.parse(raw) as {
        name?: string;
        tag?: string;
        desc?: string;
        color?: string;
        prompt?: string;
      };

      if (!parsed.prompt || !parsed.name) {
        return res.status(500).json({ error: "风格提炼结果不完整，请换一张更清晰的参考图重试" });
      }

      res.json({
        name: String(parsed.name).slice(0, 12) || "自定义",
        tag: String(parsed.tag || "自定").slice(0, 8),
        desc: String(parsed.desc || "参考图提炼样式").slice(0, 24),
        color: /^#[0-9a-fA-F]{6}$/.test(parsed.color || "") ? parsed.color : "#0b7ec3",
        prompt: sanitizeHtml(String(parsed.prompt)).replace(/&lt;/g, "<").replace(/&gt;/g, ">"),
      });
    } catch (e: any) {
      console.error("[analyze-style-image] error:", e.message);
      res.status(500).json({ error: e.message || "风格提炼失败" });
    }
  });

  // 3. 微信公众号草稿箱同步接口
  app.post("/api/wechat/draft", async (req, res) => {
    const {
      appId: rawAppId,
      appSecret: rawAppSecret,
      title,
      author,
      digest,
      thumbMediaId,
      content,
    } = req.body;

    const appId = (rawAppId || "").trim();
    const appSecret = (rawAppSecret || "").trim();

    if (!appId || !appSecret) {
      return res.status(400).json({ error: "缺少 AppID 或 AppSecret，请在「设置」中填写" });
    }
    if (!/^wx[a-zA-Z0-9]{16}$/.test(appId)) {
      return res.status(400).json({
        error: `AppID 格式有误（当前：${appId}）。公众号 AppID 以 wx 开头共 18 位，请确认是【公众号】的 AppID 而非小程序或企业微信`,
      });
    }
    if (!title || !content) {
      return res.status(400).json({ error: "缺少文章标题或内容" });
    }
    if (!thumbMediaId) {
      return res.status(400).json({ error: "缺少封面图 thumb_media_id" });
    }

    try {
      const accessToken = await getWechatToken(appId, appSecret);
      const draftRes = await fetch(
        `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${accessToken}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            articles: [
              {
                title,
                author: author || "",
                digest: digest || "",
                content,
                thumb_media_id: thumbMediaId,
                need_open_comment: 0,
                only_fans_can_comment: 0,
              },
            ],
          }),
        }
      );
      const draftData = (await draftRes.json()) as { errcode?: number; errmsg?: string; media_id?: string };

      if (draftData.errcode && draftData.errcode !== 0) {
        return res.status(400).json({
          error: `写入草稿失败（${draftData.errcode}）：${draftData.errmsg}`,
        });
      }

      res.json({ media_id: draftData.media_id });
    } catch (e: any) {
      console.error("WeChat draft error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // 4. URL 内容提取接口
  app.post("/api/extract-url", async (req, res) => {
    const { url } = req.body;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "缺少 url 参数" });
    }

    let targetUrl = url.trim();
    if (!/^https?:\/\//i.test(targetUrl)) targetUrl = "https://" + targetUrl;

    try {
      const response = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        },
        redirect: "follow",
      });

      if (!response.ok) {
        return res.status(400).json({ error: `无法访问该页面（HTTP ${response.status}）` });
      }

      const html = await response.text();

      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

      let body = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<nav[\s\S]*?<\/nav>/gi, "")
        .replace(/<header[\s\S]*?<\/header>/gi, "")
        .replace(/<footer[\s\S]*?<\/footer>/gi, "")
        .replace(/<aside[\s\S]*?<\/aside>/gi, "")
        .replace(/<!--[\s\S]*?-->/g, "");

      const mainMatch =
        body.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
        body.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
        body.match(/<div[^>]*class="[^"]*(?:article|post|content|entry|rich_media_content)[^"]*"[^>]*>([\s\S]*?)<\/div>/i);

      if (mainMatch) body = mainMatch[1];

      // 提取正文图片 URL（过滤掉 icon/logo 等小图）
      const imgMatches = [...body.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)];
      const baseUrl = new URL(targetUrl);
      const images: string[] = [];
      for (const m of imgMatches) {
        let src = m[1];
        if (!src || src.startsWith("data:")) continue;
        // 补全相对路径
        if (src.startsWith("//")) src = baseUrl.protocol + src;
        else if (src.startsWith("/")) src = baseUrl.origin + src;
        else if (!src.startsWith("http")) src = baseUrl.href.replace(/\/[^/]*$/, "/") + src;
        // 过滤宽/高属性明确很小的图
        const wAttr = m[0].match(/width=["']?(\d+)/i);
        const hAttr = m[0].match(/height=["']?(\d+)/i);
        if (wAttr && parseInt(wAttr[1]) < 100) continue;
        if (hAttr && parseInt(hAttr[1]) < 100) continue;
        if (!images.includes(src)) images.push(src);
        if (images.length >= 10) break;
      }

      const text = body
        .replace(/<\/?(p|div|h[1-6]|li|br|section|blockquote)[^>]*>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        .replace(/[ \t]+/g, " ")
        .split("\n").map((l: string) => l.trim()).filter((l: string) => l.length > 1)
        .join("\n\n");

      if (!text || text.length < 50) {
        return res.status(400).json({ error: "未能从该页面提取到有效文字内容，可能是动态渲染或需要登录的页面" });
      }

      res.json({ title, text: title ? `${title}\n\n${text}` : text, images });
    } catch (e: any) {
      console.error("[extract-url]", e.message);
      res.status(500).json({ error: `提取失败：${e.message}` });
    }
  });

  // 4. 图片代理接口（绕过防盗链/CORS）
  app.get("/api/proxy-image", async (req, res) => {
    const url = req.query.url as string;
    if (!url || !/^https?:\/\//i.test(url)) {
      return res.status(400).json({ error: "无效的图片 URL" });
    }
    try {
      const imgRes = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          "Referer": new URL(url).origin,
          "Accept": "image/*,*/*;q=0.8",
        },
      });
      if (!imgRes.ok) {
        return res.status(imgRes.status).json({ error: `图片获取失败 HTTP ${imgRes.status}` });
      }
      const contentType = imgRes.headers.get("content-type") || "image/jpeg";
      const buf = await imgRes.arrayBuffer();
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.send(Buffer.from(buf));
    } catch (e: any) {
      console.error("[proxy-image]", e.message);
      res.status(500).json({ error: e.message });
    }
  });

  if (isProd) {
    // 生产模式：直接服务 dist 静态文件
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  } else {
    // 开发模式：Vite 中间件
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n  ➜  ${isProd ? "Production" : "Dev"} server: http://localhost:${PORT}/\n`);
  });
}

startServer();
