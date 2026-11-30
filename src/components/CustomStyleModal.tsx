import { useRef, useState } from "react";
import { C, inputCls } from "../constants";
import { IcnCheck, IcnUpload, IcnX } from "../icons";
import type { Template } from "../data/templates";

const QWEN_KEY_STORAGE = "qwenVisionApiKey";

async function fileToCompressedDataUrl(file: File) {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.readAsDataURL(file);
  });

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片解析失败"));
    img.src = raw;
  });

  const maxSide = 1600;
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  if (scale === 1 && raw.length < 2_400_000) return raw;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return raw;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  let quality = 0.82;
  let compressed = canvas.toDataURL("image/jpeg", quality);
  while (compressed.length > 2_400_000 && quality > 0.5) {
    quality -= 0.08;
    compressed = canvas.toDataURL("image/jpeg", quality);
  }
  if (compressed.length > 2_900_000) {
    throw new Error("图片压缩后仍超过 2MB，请裁剪后重试");
  }
  return compressed;
}

export default function CustomStyleModal({
  customTemplate,
  onSave,
  onDelete,
  onUse,
  onClose,
}: {
  customTemplate: Template | null;
  onSave: (template: Template) => void;
  onDelete: () => void;
  onUse: () => void;
  onClose: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem(QWEN_KEY_STORAGE) || "");
  const [previewImage, setPreviewImage] = useState(customTemplate?.previewImage || "");
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Template | null>(customTemplate);

  const pickFile = () => fileRef.current?.click();

  const onFileChange = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("请上传图片文件");
      return;
    }
    try {
      setError("");
      const dataUrl = await fileToCompressedDataUrl(file);
      setPreviewImage(dataUrl);
      setResult(null);
    } catch (e: any) {
      setError(e.message || "图片处理失败");
    }
  };

  const testConnection = async () => {
    if (!apiKey.trim()) {
      setTestStatus("error");
      setTestMessage("请先填写阿里云百炼 API Key");
      return;
    }

    setTesting(true);
    setTestStatus("idle");
    setTestMessage("");
    try {
      sessionStorage.setItem(QWEN_KEY_STORAGE, apiKey.trim());
      const res = await fetch("/api/test-qwen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-qwen-api-key": apiKey.trim(),
        },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as { ok?: boolean; model?: string; error?: string };
      if (!res.ok || data.error || !data.ok) throw new Error(data.error || "Qwen-VL 连接失败");
      setTestStatus("success");
      setTestMessage(`连接成功，模型 ${data.model || "qwen-vl-plus"} 可用`);
    } catch (e: any) {
      setTestStatus("error");
      setTestMessage(e.message || "Qwen-VL 连接失败");
    } finally {
      setTesting(false);
    }
  };

  const analyze = async () => {
    if (!previewImage) {
      setError("请先上传一张参考排版图片");
      return;
    }
    if (!apiKey.trim()) {
      setError("请填写阿里云百炼 API Key，或在服务端配置 QWEN_API_KEY");
      return;
    }

    setLoading(true);
    setError("");
    try {
      sessionStorage.setItem(QWEN_KEY_STORAGE, apiKey.trim());
      const res = await fetch("/api/analyze-style-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-qwen-api-key": apiKey.trim(),
        },
        body: JSON.stringify({ imageDataUrl: previewImage }),
      });
      const data = (await res.json()) as {
        name?: string;
        tag?: string;
        desc?: string;
        color?: string;
        prompt?: string;
        error?: string;
      };
      if (!res.ok || data.error) throw new Error(data.error || "风格提炼失败");

      const prompt = `${data.prompt || ""}

【固定输出要求】
- 只输出 HTML 片段，从 <section> 或 <div> 开始，不含 <!DOCTYPE>/<html>/<body>。
- 所有样式必须写在 style 属性里，不输出 markdown 代码块，不输出说明文字。
- 如原文没有图片占位符，不要生成任何 <img>、空 src 图片或图片占位模块。`.trim();

      const next: Template = {
        id: "custom",
        name: data.name || "自定义",
        tag: data.tag || "自定",
        desc: data.desc || "参考图提炼样式",
        color: data.color || "#0b7ec3",
        prompt,
        previewImage,
        updatedAt: Date.now(),
      };
      setResult(next);
      onSave(next);
    } catch (e: any) {
      setError(e.message || "风格提炼失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 420,
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(760px, 100%)",
          maxHeight: "88vh",
          background: C.bgPanel,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          boxShadow: "0 32px 80px rgba(0,0,0,0.22)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "15px 18px",
            borderBottom: `1px solid ${C.borderLight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>自定义排版样式</div>
            <div style={{ fontSize: 12, color: C.textMuted, marginTop: 3 }}>
              上传参考排版图，提炼为一个本地自定义模板
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", padding: 4 }}
          >
            <IcnX />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: 18 }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 0.95fr)", gap: 16 }}>
            <div>
              <button
                onClick={pickFile}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onFileChange(e.dataTransfer.files[0]);
                }}
                style={{
                  width: "100%",
                  minHeight: 260,
                  border: `1.5px dashed ${previewImage ? C.accent : C.border}`,
                  borderRadius: 12,
                  background: C.bgWhite,
                  cursor: "pointer",
                  overflow: "hidden",
                  padding: previewImage ? 0 : 22,
                  color: C.textMuted,
                  textAlign: "center",
                }}
              >
                {previewImage ? (
                  <img src={previewImage} alt="参考排版图" style={{ width: "100%", display: "block" }} />
                ) : (
                  <div>
                    <div style={{ color: C.accent, display: "inline-flex", marginBottom: 10 }}>
                      <IcnUpload />
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>上传参考排版截图</div>
                    <div style={{ fontSize: 12, lineHeight: 1.7, marginTop: 7 }}>
                      支持拖拽或点击上传。建议使用完整长图或包含标题、正文、模块标题的截图。
                    </div>
                  </div>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => onFileChange(e.target.files?.[0])}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "block" }}>
                <span style={{ display: "block", fontSize: 12, color: C.textMuted, marginBottom: 6 }}>
                  阿里云百炼 API Key（Qwen-VL）
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setTestStatus("idle");
                    setTestMessage("");
                  }}
                  placeholder="sk-..."
                  style={inputCls}
                />
              </label>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  onClick={testConnection}
                  disabled={testing || loading}
                  style={{
                    border: `1px solid ${C.border}`,
                    borderRadius: 8,
                    padding: "7px 11px",
                    background: C.bg,
                    color: testing || loading ? C.textFaint : C.textMuted,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: testing || loading ? "default" : "pointer",
                  }}
                >
                  {testing ? "测试中..." : "测试连接"}
                </button>
                {testStatus !== "idle" && (
                  <span
                    style={{
                      fontSize: 12,
                      color: testStatus === "success" ? C.green : "#be123c",
                      lineHeight: 1.5,
                    }}
                  >
                    {testMessage}
                  </span>
                )}
              </div>

              <button
                onClick={analyze}
                disabled={loading || testing}
                style={{
                  border: "none",
                  borderRadius: 9,
                  padding: "10px 14px",
                  background: loading || testing ? C.textFaint : C.accent,
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: loading || testing ? "default" : "pointer",
                }}
              >
                {loading ? "正在提炼风格..." : "提炼并保存自定义样式"}
              </button>

              {error && (
                <div
                  style={{
                    border: "1px solid #fecaca",
                    background: "#fff1f2",
                    color: "#be123c",
                    borderRadius: 9,
                    padding: "9px 11px",
                    fontSize: 12,
                    lineHeight: 1.6,
                  }}
                >
                  {error}
                </div>
              )}

              {result && (
                <div
                  style={{
                    background: C.bgWhite,
                    border: `1px solid ${C.border}`,
                    borderRadius: 11,
                    padding: 13,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: result.color }} />
                    <strong style={{ fontSize: 14, color: C.text }}>{result.name}</strong>
                    <span style={{ fontSize: 11, color: result.color, background: `${result.color}14`, padding: "2px 7px", borderRadius: 20 }}>
                      {result.tag}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.65 }}>{result.desc}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button
                      onClick={() => {
                        onUse();
                        onClose();
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        border: "none",
                        borderRadius: 8,
                        background: result.color,
                        color: "#fff",
                        padding: "7px 11px",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <IcnCheck />
                      使用自定义样式
                    </button>
                    <button
                      onClick={() => {
                        onDelete();
                        setResult(null);
                        setPreviewImage("");
                      }}
                      style={{
                        border: `1px solid ${C.border}`,
                        borderRadius: 8,
                        background: C.bg,
                        color: C.textMuted,
                        padding: "7px 11px",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      删除模板
                    </button>
                  </div>
                </div>
              )}

              <div style={{ fontSize: 11, color: C.textFaint, lineHeight: 1.7 }}>
                API Key 仅保存在当前浏览器会话。每个浏览器只保存 1 个自定义模板，再次提炼会覆盖旧模板。
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
