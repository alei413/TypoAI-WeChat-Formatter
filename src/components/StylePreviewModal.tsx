import { C } from "../constants";
import { IcnX } from "../icons";
import { TEMPLATES, SAMPLE_PREVIEWS, type Template } from "../data/templates";

export default function StylePreviewModal({
  tplId,
  templates,
  onClose,
  onSelect,
}: {
  tplId: string;
  templates?: Template[];
  onClose: () => void;
  onSelect: () => void;
}) {
  const tpl = (templates || TEMPLATES).find((t) => t.id === tplId)!;
  const html = SAMPLE_PREVIEWS[tplId] || "";
  const isCustom = tplId === "custom";

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "rgba(0,0,0,0.55)",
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
          width: "min(720px, 100%)",
          maxHeight: "88vh",
          background: C.bgWhite,
          borderRadius: 16,
          border: `1px solid ${C.border}`,
          boxShadow: "0 32px 80px rgba(0,0,0,0.22)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "popIn 0.18s cubic-bezier(.4,0,.2,1)",
        }}
      >
        {/* 弹窗顶栏 */}
        <div
          style={{
            padding: "14px 18px",
            borderBottom: `1px solid ${C.borderLight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            background: C.bgPanel,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{ width: 8, height: 8, borderRadius: "50%", background: tpl.color }}
            />
            <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{tpl.name}</span>
            <span
              style={{
                fontSize: 11,
                color: tpl.color,
                background: `${tpl.color}14`,
                padding: "2px 8px",
                borderRadius: 20,
              }}
            >
              {tpl.tag}
            </span>
            <span style={{ fontSize: 12, color: C.textFaint }}>· 排版示例</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              onClick={() => {
                onSelect();
                onClose();
              }}
              style={{
                background: tpl.color,
                color: "#fff",
                border: "none",
                borderRadius: 7,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              使用此样式
            </button>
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
        </div>

        {/* 预览内容 */}
        <div style={{ flex: 1, overflowY: "auto", background: "#f0ede6" }}>
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: html }} style={{ margin: "0 auto" }} />
          ) : (
            <div style={{ padding: 24 }}>
              <div
                style={{
                  width: "100%",
                  maxWidth: 520,
                  margin: "0 auto",
                  background: C.bgWhite,
                  border: `1px solid ${C.border}`,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                {isCustom && tpl.previewImage ? (
                  <img src={tpl.previewImage} alt="自定义样式参考图" style={{ width: "100%", display: "block" }} />
                ) : (
                  <div style={{ padding: 30, textAlign: "center", color: C.textFaint, fontSize: 13 }}>
                    暂无预览
                  </div>
                )}
                {isCustom && (
                  <div style={{ padding: 14, borderTop: `1px solid ${C.borderLight}` }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 6 }}>
                      已保存为自定义排版规则
                    </div>
                    <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.7 }}>
                      生成文章时会按照这张参考图提炼出的颜色、标题、卡片、分割线和模块结构进行排版。
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
