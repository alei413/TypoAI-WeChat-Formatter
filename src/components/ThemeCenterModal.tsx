import { C } from "../constants";
import { IcnUpload, IcnX } from "../icons";
import type { Template } from "../data/templates";
import TemplateThumb from "./TemplateThumb";

export default function ThemeCenterModal({
  selectedTplId,
  templates,
  hasCustomTemplate,
  onCreateCustom,
  onSelect,
  onPreview,
  onClose,
}: {
  selectedTplId: string | null;
  templates: Template[];
  hasCustomTemplate: boolean;
  onCreateCustom: () => void;
  onSelect: (id: string) => void;
  onPreview: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgba(0,0,0,0.45)",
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
          width: "min(860px, 100%)",
          maxHeight: "88vh",
          background: C.bgPanel,
          borderRadius: 18,
          border: `1px solid ${C.border}`,
          boxShadow: "0 32px 80px rgba(0,0,0,0.2)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          animation: "popIn 0.18s cubic-bezier(.4,0,.2,1)",
        }}
      >
        {/* 顶栏 */}
        <div
          style={{
            padding: "16px 22px",
            borderBottom: `1px solid ${C.borderLight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>主题中心</span>
            <span style={{ fontSize: 12, color: C.textFaint, marginLeft: 10 }}>
              {templates.length} 个排版风格
            </span>
          </div>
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

        {/* 模版网格 */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {templates.map((tpl) => {
              const active = selectedTplId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  style={{
                    border: active
                      ? `2px solid ${tpl.color}`
                      : `1.5px solid ${C.borderLight}`,
                    borderRadius: 12,
                    background: active ? C.bgWhite : "rgba(255,255,255,0.6)",
                    boxShadow: active
                      ? `0 0 0 3px ${tpl.color}18, 0 4px 16px rgba(0,0,0,0.07)`
                      : "0 1px 4px rgba(0,0,0,0.04)",
                    overflow: "hidden",
                    transition: "all 0.15s",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* 缩略图区（可点击预览） */}
                  <div
                    onClick={() => onPreview(tpl.id)}
                    title="点击查看完整示例"
                    style={{ position: "relative", cursor: "zoom-in", flexShrink: 0 }}
                  >
                    <div style={{ height: 110, overflow: "hidden" }}>
                      {tpl.id === "custom" && tpl.previewImage ? (
                        <img src={tpl.previewImage} alt="自定义样式参考图" style={{ width: "100%", display: "block" }} />
                      ) : (
                        <TemplateThumb id={tpl.id} size="lg" />
                      )}
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(0,0,0,0)",
                        transition: "background 0.15s",
                        fontSize: 12,
                        color: "transparent",
                        fontWeight: 600,
                        gap: 5,
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.background = "rgba(0,0,0,0.3)";
                        (e.currentTarget as HTMLDivElement).style.color = "#fff";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.background = "rgba(0,0,0,0)";
                        (e.currentTarget as HTMLDivElement).style.color = "transparent";
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      预览效果
                    </div>
                  </div>

                  {/* 卡片底部信息 + 使用按钮 */}
                  <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 5 }}>
                    {/* 第一行：名称 + tag + 按钮 */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: tpl.color,
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontSize: 13, fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>
                          {tpl.name}
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            color: tpl.color,
                            background: `${tpl.color}14`,
                            padding: "1px 7px",
                            borderRadius: 20,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {tpl.tag}
                        </span>
                      </div>
                      <button
                        onClick={() => onSelect(tpl.id)}
                        style={{
                          flexShrink: 0,
                          background: active ? tpl.color : C.bg,
                          color: active ? "#fff" : C.textMuted,
                          border: `1px solid ${active ? tpl.color : C.border}`,
                          borderRadius: 6,
                          padding: "4px 12px",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {active ? "已选用" : "使用"}
                      </button>
                    </div>
                    {/* 第二行：描述 */}
                    <div style={{ fontSize: 11, color: C.textFaint, lineHeight: 1.5, paddingLeft: 15 }}>
                      {tpl.desc}
                    </div>
                  </div>
                </div>
              );
            })}
            {!hasCustomTemplate && (
              <button
                onClick={onCreateCustom}
                style={{
                  minHeight: 186,
                  border: `1.5px dashed ${C.border}`,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.55)",
                  cursor: "pointer",
                  color: C.textMuted,
                  padding: 18,
                  textAlign: "center",
                }}
              >
                <div style={{ color: C.accent, display: "inline-flex", marginBottom: 10 }}>
                  <IcnUpload />
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>创建自定义样式</div>
                <div style={{ fontSize: 12, lineHeight: 1.7, marginTop: 8 }}>
                  上传参考排版截图，提炼为你的专属模板
                </div>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
