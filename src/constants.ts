// 调色板（Claude Desktop 风格）
export const C = {
  bg: "#f0ede6",
  bgPanel: "#faf8f4",
  bgWhite: "#ffffff",
  sidebar: "#1c1917",
  sidebarHover: "#2c2825",
  border: "#e5e0d8",
  borderLight: "#ede9e2",
  accent: "#c96442", // Claude 橙
  accentHover: "#b85838",
  text: "#1c1917",
  textMuted: "#8a8176",
  textFaint: "#b5afa6",
  green: "#16a34a",
  wechat: "#07c160",
} as const;

export const inputCls: React.CSSProperties = {
  width: "100%",
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "8px 11px",
  fontSize: 13,
  color: C.text,
  background: C.bgWhite,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  transition: "border-color 0.15s",
};
