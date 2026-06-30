export default function TemplateThumb({ id, size = "sm" }: { id: string; size?: "sm" | "lg" }) {
  const h = size === "lg" ? 110 : 68;
  const wrap: React.CSSProperties = {
    width: "100%",
    height: h,
    borderRadius: size === "lg" ? 0 : 7,
    overflow: "hidden",
    marginBottom: size === "lg" ? 0 : 8,
    flexShrink: 0,
    pointerEvents: "none",
  };

  if (id === "minimal")
    return (
      <div style={{ ...wrap, background: "#fff", border: "1px solid #e8e8e8", padding: "9px 10px" }}>
        <div style={{ height: 3, background: "#111", borderRadius: 2, width: "65%", marginBottom: 7 }} />
        <div style={{ height: 1.5, background: "#ddd", borderRadius: 1, width: "92%", marginBottom: 4 }} />
        <div style={{ height: 1.5, background: "#ddd", borderRadius: 1, width: "80%", marginBottom: 4 }} />
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <div style={{ width: 2.5, background: "#222", borderRadius: 1, alignSelf: "stretch" }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: 1.5, background: "#efefef", borderRadius: 1, marginBottom: 3 }} />
            <div style={{ height: 1.5, background: "#efefef", borderRadius: 1, width: "80%" }} />
          </div>
        </div>
      </div>
    );

  if (id === "magazine")
    return (
      <div style={{ ...wrap, background: "#fafaf8", border: "1px solid #e8e0d0", padding: "9px 10px" }}>
        <div style={{ height: 2.5, background: "#c8a96e", borderRadius: 1, width: 18, marginBottom: 6 }} />
        <div style={{ height: 4, background: "#1a1a1a", borderRadius: 1, width: "78%", marginBottom: 5 }} />
        <div style={{ height: 1.5, background: "#bbb", borderRadius: 1, width: "88%", marginBottom: 3 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 5 }}>
          <div style={{ width: 6, height: 6, background: "#c8a96e", borderRadius: 1 }} />
          <div style={{ height: 2, background: "#555", borderRadius: 1, width: "45%" }} />
        </div>
      </div>
    );

  if (id === "xiaohongshu")
    return (
      <div style={{ ...wrap, background: "#fff9f0", padding: "7px 8px", display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={{ background: "#fff", borderRadius: 6, padding: "5px 8px", boxShadow: "0 1px 5px rgba(255,71,87,0.1)", textAlign: "center" }}>
          <div style={{ height: 2.5, background: "#ff4757", borderRadius: 10, margin: "0 auto", width: "55%" }} />
        </div>
        <div style={{ background: "#fff", borderRadius: 5, padding: "5px 8px", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <div style={{ height: 2, background: "#ff4757", borderRadius: 1, width: "38%", marginBottom: 4 }} />
          <div style={{ height: 1.5, background: "#e5e5e5", borderRadius: 1, width: "88%" }} />
        </div>
      </div>
    );

  if (id === "tech")
    return (
      <div style={{ ...wrap, background: "#f8fafc" }}>
        <div style={{ background: "#0f172a", padding: "7px 10px" }}>
          <div style={{ height: 1.5, background: "rgba(255,255,255,0.25)", borderRadius: 1, width: "35%", marginBottom: 4 }} />
          <div style={{ height: 3, background: "#fff", borderRadius: 1, width: "72%", marginBottom: 3 }} />
          <div style={{ height: 1.5, background: "rgba(255,255,255,0.3)", borderRadius: 1, width: "55%" }} />
        </div>
        <div style={{ padding: "6px 10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
            <div style={{ width: 2.5, height: 9, background: "#3b82f6", borderRadius: 1 }} />
            <div style={{ height: 2, background: "#334155", borderRadius: 1, width: "48%" }} />
          </div>
          <div style={{ height: 1.5, background: "#e2e8f0", borderRadius: 1, width: "88%" }} />
        </div>
      </div>
    );

  if (id === "blueai")
    return (
      <div style={{ ...wrap, background: "linear-gradient(180deg,#e7f7ff,#f8fcff 55%,#d8f1ff)", border: "1px solid #b7e1fb", padding: "7px 8px", position: "relative" }}>
        <div style={{ position: "absolute", right: -14, top: -10, width: 42, height: 42, borderRadius: "50%", background: "rgba(45,190,232,0.22)" }} />
        <div style={{ background: "linear-gradient(135deg,#dff5ff,#68c3f4 58%,#2a86dc)", padding: "6px 7px", margin: "-7px -8px 6px", position: "relative", overflow: "hidden" }}>
          <div style={{ height: 2, background: "#1e9ad6", borderRadius: 1, width: "32%", marginBottom: 3 }} />
          <div style={{ height: 4, background: "#07458f", borderRadius: 1, width: "68%", marginBottom: 3 }} />
          <div style={{ height: 3, background: "linear-gradient(90deg,#0878bd,#bcecff)", borderBottom: "2px solid #f6c433", width: "56%" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 5 }}>
          <div style={{ background: "linear-gradient(135deg,#0b88cf,#0068aa)", borderRadius: 3, width: 20, height: 12, marginRight: -3, zIndex: 1 }} />
          <div style={{ background: "linear-gradient(90deg,#188fd3,#d8efff)", transform: "skewX(-12deg)", border: "1px solid rgba(255,255,255,0.85)", width: "54%", height: 12 }} />
        </div>
        <div style={{ background: "rgba(255,255,255,0.62)", border: "1px solid rgba(255,255,255,0.95)", borderRadius: 5, padding: "5px 6px" }}>
          <div style={{ height: 12, background: "linear-gradient(180deg,#1bb8ff,#ffffff 45%,#476b86)", border: "2px solid #fff", marginBottom: 4 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#0a68b7" }} />
            <div style={{ height: 3, background: "#8fcdf4", borderRadius: 1, width: "48%" }} />
          </div>
          <div style={{ height: 1.5, background: "#b9dff7", borderRadius: 1, width: "86%", marginLeft: 14 }} />
        </div>
      </div>
    );

  if (id === "researchclass")
    return (
      <div style={{ ...wrap, background: "#eef6ff", border: "1px solid #bcd5f5", padding: "7px 8px" }}>
        <div style={{ background: "#e8f3ff", borderTop: "5px solid #245da6", borderBottom: "1px solid #245da6", padding: "7px 8px", margin: "-7px -8px 7px", textAlign: "center" }}>
          <div style={{ height: 2, background: "#245da6", borderRadius: 1, width: "36%", margin: "0 auto 4px" }} />
          <div style={{ height: 4, background: "#245da6", borderRadius: 1, width: "68%", margin: "0 auto 4px" }} />
          <div style={{ height: 3, background: "#6da4de", borderBottom: "2px solid #f7bd69", width: "48%", margin: "0 auto" }} />
        </div>
        <div style={{ textAlign: "center", marginBottom: 6 }}>
          <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#cfe4ff", margin: "0 auto 3px" }} />
          <div style={{ height: 12, background: "#245da6", borderRadius: 12, width: "62%", margin: "0 auto" }} />
        </div>
        <div style={{ background: "#fff", border: "2px solid #245da6", padding: "5px 6px" }}>
          <div style={{ height: 10, background: "#78b4ec", border: "2px solid #fff", marginBottom: 5 }} />
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#ffc678", border: "1px solid #245da6" }} />
            <div style={{ height: 8, background: "#ffb269", border: "1px solid #c47f36", width: "52%", marginLeft: -1 }} />
          </div>
        </div>
      </div>
    );

  if (id === "bytedance")
    return (
      <div style={{ ...wrap, background: "#fff", border: "1px solid #e8eaf0", padding: "8px 10px" }}>
        <div style={{ background: "#F2F3FF", borderRadius: 4, padding: "5px 8px", marginBottom: 7 }}>
          <div style={{ height: 1.5, background: "#1664FF", borderRadius: 1, width: "25%", marginBottom: 3, opacity: 0.7 }} />
          <div style={{ height: 2.5, background: "#1D2129", borderRadius: 1, width: "72%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
          <div style={{ width: 2.5, height: 10, background: "#1664FF", borderRadius: 1 }} />
          <div style={{ height: 2, background: "#1D2129", borderRadius: 1, width: "42%" }} />
        </div>
        <div style={{ height: 1.5, background: "#F7F8FA", borderRadius: 1, width: "90%", marginBottom: 2, borderLeft: "2px solid #1664FF", paddingLeft: 3 }} />
        <div style={{ height: 1.5, background: "#F7F8FA", borderRadius: 1, width: "75%", borderLeft: "2px solid #1664FF", paddingLeft: 3 }} />
      </div>
    );

  if (id === "claude")
    return (
      <div style={{ ...wrap, background: "#faf9f7", border: "1px solid #ede9e2", padding: "8px 10px" }}>
        <div style={{ background: "#fff", borderRadius: 5, padding: "6px 8px", marginBottom: 6, border: "1px solid #ede9e2" }}>
          <div style={{ height: 1.5, background: "#fdf0eb", borderRadius: 8, width: "28%", marginBottom: 4, border: "1px solid #c96442", opacity: 0.6 }} />
          <div style={{ height: 3, background: "#1c1917", borderRadius: 1, width: "75%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
          <div style={{ width: 12, height: 2, background: "#c96442", borderRadius: 1 }} />
          <div style={{ height: 2, background: "#44403c", borderRadius: 1, width: "42%" }} />
        </div>
        <div style={{ height: 1.5, background: "#e8e5e0", borderRadius: 1, width: "90%", marginBottom: 2 }} />
        <div style={{ height: 1.5, background: "#e8e5e0", borderRadius: 1, width: "70%" }} />
      </div>
    );

  if (id === "editorial")
    return (
      <div style={{ ...wrap, background: "#faf6ef", border: "1px solid #e5ddd0", padding: "8px 10px" }}>
        {/* 顶部分隔线 + FEATURE 标签 */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
          <div style={{ height: 1.5, background: "#b5451b", borderRadius: 1, width: 18 }} />
          <div style={{ height: 1.5, background: "#ddd", borderRadius: 1, width: 28 }} />
        </div>
        {/* 大标题 */}
        <div style={{ height: 3.5, background: "#1a1a1a", borderRadius: 1, width: "78%", marginBottom: 5 }} />
        {/* 数据小卡 */}
        <div style={{ display: "flex", gap: 5 }}>
          <div style={{ flex: 1, background: "#fff", border: "1px solid #e5ddd0", borderRadius: 3, padding: "4px 5px" }}>
            <div style={{ height: 1, background: "#b5451b", borderRadius: 1, width: "55%", marginBottom: 3 }} />
            <div style={{ height: 4, background: "#1a1a1a", borderRadius: 1, width: "65%" }} />
          </div>
          <div style={{ flex: 1, background: "#fff", border: "1px solid #e5ddd0", borderRadius: 3, padding: "4px 5px" }}>
            <div style={{ height: 1, background: "#b5451b", borderRadius: 1, width: "55%", marginBottom: 3 }} />
            <div style={{ height: 4, background: "#1a1a1a", borderRadius: 1, width: "65%" }} />
          </div>
        </div>
      </div>
    );

  if (id === "green")
    return (
      <div style={{ ...wrap, background: "#f2f8f4", border: "1px solid #c8e6d0", padding: "8px 10px" }}>
        {/* 标题卡顶部绿色条 */}
        <div style={{ height: 2.5, background: "#1a5c3a", borderRadius: 1, width: "90%", marginBottom: 6 }} />
        {/* 章节卡 1 */}
        <div style={{ background: "#fff", borderRadius: 5, padding: "5px 7px", marginBottom: 5, border: "1px solid #c8e6d0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
            <div style={{ background: "#1a5c3a", borderRadius: 3, width: 14, height: 10 }} />
            <div style={{ height: 2, background: "#8cc63f", borderRadius: 1, width: "38%" }} />
          </div>
          <div style={{ height: 1.5, background: "#e0e0e0", borderRadius: 1, width: "88%" }} />
        </div>
        {/* lime 装饰条 */}
        <div style={{ height: 2, background: "#8cc63f", borderRadius: 1, width: 24, marginLeft: "auto" }} />
      </div>
    );

  return null;
}
