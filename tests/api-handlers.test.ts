import assert from "node:assert/strict";
import test from "node:test";
import {
  assertPublicHttpUrl,
  handleExtractUrl,
  handleFormat,
  handleHealth,
  sanitizeGeneratedHtml,
} from "../shared/api-handlers";

test("sanitizeGeneratedHtml keeps safe WeChat styles and removes executable content", () => {
  const result = sanitizeGeneratedHtml(`
    <section style="color:#333;position:fixed;background-image:url(javascript:alert(1));line-height:1.9" onclick="alert(1)">
      <script>alert(1)</script><p>正文</p><a href="javascript:alert(1)">危险链接</a>
    </section>
  `);
  assert.match(result, /color:#333/);
  assert.match(result, /line-height:1.9/);
  assert.doesNotMatch(result, /script|onclick|javascript:|position:fixed|background-image/i);
});

test("assertPublicHttpUrl accepts public URLs and blocks private targets", () => {
  assert.equal(assertPublicHttpUrl("https://example.com/article").hostname, "example.com");
  for (const target of ["http://localhost:3000", "http://127.0.0.1", "http://192.168.1.8", "http://169.254.169.254", "http://[::1]"]) {
    assert.throws(() => assertPublicHttpUrl(target));
  }
});

test("format endpoint requires a BYOK or environment key", async () => {
  const response = await handleFormat(new Request("http://localhost/api/format", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt: "排版", content: "正文" }),
  }));
  assert.equal(response.status, 400);
  assert.match(await response.text(), /DeepSeek API Key/);
});

test("URL extraction rejects localhost before making an upstream request", async () => {
  const response = await handleExtractUrl(new Request("http://localhost/api/extract-url", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: "http://127.0.0.1/private" }),
  }));
  assert.equal(response.status, 400);
  assert.match(await response.text(), /内网|保留地址/);
});

test("health endpoint returns service identity", async () => {
  const response = handleHealth();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, service: "typoai-wechat-formatter" });
});
