import { C } from "../constants";

export default function ToolBtn({
  onClick,
  icon,
  label,
  active,
  activeLabel,
  green,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  activeLabel?: string;
  green?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        background: active ? C.green : green ? C.wechat : C.bg,
        color: active || green ? "#fff" : C.textMuted,
        border: `1px solid ${active || green ? "transparent" : C.border}`,
        borderRadius: 7,
        padding: "5px 11px",
        fontSize: 12,
        fontWeight: 500,
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {icon}
      {active ? activeLabel : label}
    </button>
  );
}
