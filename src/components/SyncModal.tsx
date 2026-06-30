import { useState } from "react";
import { C, inputCls } from "../constants";
import { IcnX } from "../icons";

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, color: C.textFaint, marginTop: 6, lineHeight: 1.5 }}>
      {children}
    </div>
  );
}

export default function SyncModal({
  outputHtml,
  wxAppId,
  wxAppSecret,
  onClose,
}: {
  outputHtml: string;
  wxAppId: string;
  wxAppSecret: string;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [digest, setDigest] = useState("");
  const [thumbId, setThumbId] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const doSync = async () => {
    if (!wxAppId || !wxAppSecret) {
      setResult({ ok: false, msg: "请先在「设置」中填写 AppID 和 AppSecret" });
      return;
    }
    if (!title.trim()) {
      setResult({ ok: false, msg: "请填写文章标题" });
      return;
    }
    if (!thumbId.trim()) {
      setResult({ ok: false, msg: "请填写封面图 thumb_media_id" });
      return;
    }
    setSyncing(true);
    setResult(null);
    try {
      const res = await fetch("/api/wechat/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: wxAppId,
          appSecret: wxAppSecret,
          title: title.trim(),
          author: author.trim(),
          digest: digest.trim(),
          thumbMediaId: thumbId.trim(),
          content: outputHtml,
        }),
      });
      const data = (await res.json()) as { media_id?: string; error?: string };
      setResult(
        data.media_id
          ? { ok: true, msg: `已写入草稿箱  media_id: ${data.media_id}` }
          : { ok: false, msg: data.error || JSON.stringify(data) }
      );
    } catch (e: any) {
      setResult({ ok: false, msg: e.message });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(0,0,0,0.4)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          background: C.bgPanel,
          borderRadius: 16,
          border: `1px solid ${C.border}`,
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
          overflow: "hidden",
          animation: "popIn 0.18s cubic-bezier(.4,0,.2,1)",
        }}
      >
        <div
          style={{
            padding: "18px 22px",
            borderBottom: `1px solid ${C.borderLight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>同步到草稿箱</span>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: C.textMuted,
              display: "flex",
              padding: 4,
            }}
          >
            <IcnX />
          </button>
        </div>
        <div
          style={{
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {[
            { label: "文章标题 *", v: title, set: setTitle, ph: "请输入标题", mono: false },
            { label: "作者（选填）", v: author, set: setAuthor, ph: "", mono: false },
            { label: "摘要（选填）", v: digest, set: setDigest, ph: "", mono: false },
            { label: "封面图 thumb_media_id *", v: thumbId, set: setThumbId, ph: "永久素材 media_id", mono: true },
          ].map(({ label, v, set, ph, mono }) => (
            <div key={label}>
              <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 5 }}>{label}</div>
              <input
                type="text"
                value={v}
                onChange={(e) => set(e.target.value)}
                placeholder={ph}
                style={{
                  ...inputCls,
                  fontFamily: mono ? "monospace" : "inherit",
                  fontSize: mono ? 12 : 13,
                }}
              />
            </div>
          ))}
          <Hint>封面图：公众号后台 → 素材管理 → 图片 → 永久素材 ID</Hint>
          <button
            onClick={doSync}
            disabled={syncing}
            style={{
              background: syncing ? C.textFaint : C.wechat,
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "10px",
              fontSize: 13,
              fontWeight: 600,
              cursor: syncing ? "not-allowed" : "pointer",
              marginTop: 4,
            }}
          >
            {syncing ? "同步中..." : "同步到草稿箱"}
          </button>
          {result && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                fontSize: 12,
                lineHeight: 1.6,
                wordBreak: "break-all",
                background: result.ok ? "#f0fdf4" : "#fff1f0",
                border: `1px solid ${result.ok ? "#bbf7d0" : "#ffd6d3"}`,
                color: result.ok ? C.green : "#dc2626",
              }}
            >
              {result.ok ? "✓ " : "✗ "}
              {result.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
