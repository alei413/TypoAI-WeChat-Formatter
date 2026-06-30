import { useState, useRef, useEffect, useCallback } from "react";
import { C } from "./constants";
import {
  IcnSettings,
  IcnCopy,
  IcnUpload,
  IcnEdit,
  IcnCheck,
  IcnDesktop,
  IcnMobile,
} from "./icons";
import { TEMPLATES, SAMPLE_TEXT, type Template } from "./data/templates";
import SettingsDrawer from "./components/SettingsDrawer";
import CustomStyleModal from "./components/CustomStyleModal";
import StylePreviewModal from "./components/StylePreviewModal";
import ThemeCenterModal from "./components/ThemeCenterModal";
import ToolBtn from "./components/ToolBtn";

const CUSTOM_TEMPLATE_STORAGE = "customWechatTemplate";

function readCustomTemplate(): Template | null {
  try {
    const raw = localStorage.getItem(CUSTOM_TEMPLATE_STORAGE);
    if (!raw) return null;
    const tpl = JSON.parse(raw) as Template;
    return tpl?.id === "custom" && tpl.prompt ? tpl : null;
  } catch {
    return null;
  }
}

function buildArticleHeaderHtml(author: string, date: string) {
  return `<div data-header-meta="1" style="padding:10px 16px;background:#fff;border-bottom:0.5px solid #f0f0f0;display:flex;align-items:center;gap:6px;margin-bottom:0">` +
    `<span style="font-size:10px;color:#fff;background:#07c160;padding:1px 5px;border-radius:2px;font-weight:600;letter-spacing:0.02em;flex-shrink:0">原创</span>` +
    `<span style="font-size:13px;color:#353535;font-weight:500">${author}</span>` +
    `<span style="font-size:12px;color:#c8c8c8">|</span>` +
    `<span style="font-size:12px;color:#9a9a9a">${date}</span>` +
    `</div>`;
}

function normalizeWechatClipboardHtml(root: HTMLElement, flattenTables = false) {
  if (flattenTables) {
    removeGeneratedImagePlaceholders(root);

    root.querySelectorAll("table").forEach((table) => {
      const replacement = document.createElement("div");
      replacement.style.cssText = "margin:18px 0;line-height:1.6";
      table.querySelectorAll("tr").forEach((row) => {
        const p = document.createElement("p");
        p.style.cssText = "margin:0 0 10px;line-height:1.6";
        row.querySelectorAll("th,td").forEach((cell) => {
          const span = document.createElement("span");
          span.textContent = (cell.textContent || "").trim();
          span.style.cssText = "display:inline-block;margin:0 6px 6px 0;padding:5px 12px;background-color:#dff1ff;color:#07508f;font-weight:700;border-left:4px solid #48aee2";
          p.appendChild(span);
        });
        replacement.appendChild(p);
      });
      table.replaceWith(replacement);
    });
  }

  const unsupportedProps = [
    "align-items",
    "animation",
    "filter",
    "flex",
    "flex-basis",
    "flex-direction",
    "flex-grow",
    "flex-shrink",
    "flex-wrap",
    "gap",
    "grid",
    "grid-template-columns",
    "justify-content",
    "position",
    "text-shadow",
    "transform",
    "transition",
    "z-index",
  ];

  if (flattenTables) {
    root.querySelectorAll<HTMLElement>("p,div,section,span,strong,h1,h2,h3,li").forEach((el) => {
      el.style.setProperty("font-family", '"PingFang SC","Microsoft YaHei",sans-serif');
      if (!el.style.getPropertyValue("line-height")) el.style.setProperty("line-height", "1.85");
    });
    root.querySelectorAll<HTMLElement>("p,li").forEach((el) => {
      el.style.setProperty("font-size", "14px");
      if (!el.style.getPropertyValue("color")) el.style.setProperty("color", "#374151");
    });
    root.querySelectorAll<HTMLElement>("h1").forEach((el) => {
      el.style.setProperty("font-size", "22px");
      el.style.setProperty("line-height", "1.45");
      el.style.setProperty("color", "#07508f");
    });
    root.querySelectorAll<HTMLElement>("h2,h3").forEach((el) => {
      el.style.setProperty("font-size", "17px");
      el.style.setProperty("line-height", "1.5");
    });
    root.querySelectorAll<HTMLElement>("section,div").forEach((el) => {
      const bg = el.style.getPropertyValue("background-color");
      const hasBlueBg = bg === "#f5fbff" || bg === "#f7fcff" || bg === "#f8fcff" || bg === "rgb(245, 251, 255)" || bg === "rgb(247, 252, 255)" || bg === "rgb(248, 252, 255)";
      if (hasBlueBg) {
        if (!el.style.getPropertyValue("border-left")) el.style.setProperty("border-left", "6px solid #168bd1");
        if (!el.style.getPropertyValue("border-top")) el.style.setProperty("border-top", "2px solid #c8e9fb");
      }
    });
    root.querySelectorAll<HTMLElement>("hr").forEach((el) => {
      el.style.cssText = "border:0;border-top:2px solid #41a9e4;margin:18px 0;height:0";
    });
  }

  root.querySelectorAll<HTMLElement>("[style]").forEach((el) => {
    const style = el.style;
    const display = style.getPropertyValue("display");
    if (display === "flex" || display === "grid") style.setProperty("display", "block");
    if ((style.getPropertyValue("background") || "").includes("gradient")) {
      style.removeProperty("background");
      style.setProperty("background-color", "#f7fcff");
    }
    if ((style.getPropertyValue("background-image") || "").includes("gradient")) {
      style.removeProperty("background-image");
    }
    ["margin", "margin-top", "margin-right", "margin-bottom", "margin-left"].forEach((prop) => {
      if ((style.getPropertyValue(prop) || "").trim().startsWith("-")) {
        style.setProperty(prop, "0");
      }
    });
    unsupportedProps.forEach((prop) => style.removeProperty(prop));
  });
}

function removeGeneratedImagePlaceholders(root: HTMLElement, removeAllImages = false) {
  root.querySelectorAll("img").forEach((img) => {
    const src = (img.getAttribute("src") || "").trim();
    const alt = (img.getAttribute("alt") || "").trim();
    const isRealImage =
      src.startsWith("data:image/") ||
      src.startsWith("blob:") ||
      src.startsWith("http://") ||
      src.startsWith("https://");

    if (isRealImage && !removeAllImages) return;

    const parent = img.parentElement;
    img.remove();
    if (parent && !parent.textContent?.trim() && parent.children.length === 0) {
      parent.remove();
    }
    if (/图片|占位|封面|课堂|教研/.test(alt) && parent && !parent.textContent?.trim()) {
      parent.remove();
    }
  });

  root.querySelectorAll<HTMLElement>("p,div,section").forEach((el) => {
    const text = (el.textContent || "").replace(/\s+/g, "");
    const isImagePlaceholder =
      text.length <= 18 &&
      (/图片占位/.test(text) || /^(封面图|课堂图片|教研活动图|图片)$/.test(text));
    if (isImagePlaceholder) {
      el.remove();
    }
  });
}

export default function App() {
  const [inputCharCount, setInputCharCount] = useState(0);
  const [selectedTplId, setTplId] = useState<string | null>(null);
  const [outputHtml, setOutputHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showSettings, setSettings] = useState(false);
  const [previewTplId, setPreviewTplId] = useState<string | null>(null);
  const [showThemeCenter, setShowThemeCenter] = useState(false);
  const [showCustomStyle, setShowCustomStyle] = useState(false);
  const [customTemplate, setCustomTemplateState] = useState<Template | null>(() => readCustomTemplate());
  const [isEditing, setIsEditing] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [urlInput, setUrlInput] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [deepseekApiKey, setDeepseekApiKeyState] = useState(() => localStorage.getItem("deepseekApiKey") || "");
  const setDeepseekApiKey = (v: string) => { setDeepseekApiKeyState(v); localStorage.setItem("deepseekApiKey", v); };
  const articleAuthor = "TypoAI";
  const [articleDate] = useState(() =>
    new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })
  );

  const inputRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);

  const allTemplates = customTemplate ? [...TEMPLATES, customTemplate] : TEMPLATES;
  const selectedTpl = allTemplates.find((t) => t.id === selectedTplId);

  const setCustomTemplate = (tpl: Template) => {
    setCustomTemplateState(tpl);
    localStorage.setItem(CUSTOM_TEMPLATE_STORAGE, JSON.stringify(tpl));
  };

  const deleteCustomTemplate = () => {
    setCustomTemplateState(null);
    localStorage.removeItem(CUSTOM_TEMPLATE_STORAGE);
    if (selectedTplId === "custom") setTplId(null);
  };

  const getActiveRef = useCallback(
    () => (previewDevice === "mobile" ? mobileRef : desktopRef),
    [previewDevice]
  );

  // 保存当前编辑内容到 state
  const saveEditing = useCallback(() => {
    const el = getActiveRef().current;
    if (el && isEditing) {
      // 克隆后去掉 header，只保存正文内容
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll("[data-header-meta]").forEach(n => n.remove());
      setOutputHtml(clone.innerHTML);
    }
  }, [getActiveRef, isEditing]);

  // 注入 HTML 到当前预览容器，同时清空非活跃容器
  useEffect(() => {
    if (isEditing) return;
    const activeEl = getActiveRef().current;
    const inactiveEl = (previewDevice === "mobile" ? desktopRef : mobileRef).current;
    if (inactiveEl) inactiveEl.innerHTML = "";
    if (activeEl && outputHtml) {
      activeEl.innerHTML = buildArticleHeaderHtml(articleAuthor, articleDate) + outputHtml;
    }
  }, [outputHtml, isEditing, previewDevice, getActiveRef, articleAuthor, articleDate]);

  // 通用：把图片 file 插入任意 contenteditable 元素的光标处
  const insertImageIntoEl = (file: File, el: HTMLElement, onDone?: () => void) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const img = document.createElement("img");
      img.src = dataUrl;
      img.style.cssText = "width:100%;display:block;border-radius:8px;margin:8px 0;max-width:100%";
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(img);
        range.setStartAfter(img);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      } else {
        el.appendChild(img);
      }
      onDone?.();
    };
    reader.readAsDataURL(file);
  };

  // 左侧输入区：插入图片
  const insertImageFile = (file: File) => {
    if (!inputRef.current) return;
    insertImageIntoEl(file, inputRef.current, () => {
      setInputCharCount((inputRef.current?.innerText || "").length);
    });
  };

  // 从 contenteditable 提取内容（图片替换为占位符，表格保留为 HTML）
  const extractInputContent = () => {
    const el = inputRef.current;
    if (!el) return { text: "", images: [] as Array<{ marker: string; dataUrl: string }>, hasTables: false };
    const clone = el.cloneNode(true) as HTMLElement;
    const images: Array<{ marker: string; dataUrl: string }> = [];
    clone.querySelectorAll("img").forEach((img, i) => {
      const marker = `TYPOAI_IMG_SLOT_${i + 1}`;
      images.push({ marker, dataUrl: img.src });
      img.replaceWith(document.createTextNode(marker));
    });
    const hasTables = clone.querySelectorAll("table").length > 0;
    if (!hasTables) {
      const text = clone.innerText || clone.textContent || "";
      return { text, images, hasTables };
    }
    // 有表格：逐节点提取，表格保留 HTML，其余转纯文字
    const BLOCK_TAGS = new Set(["P","DIV","H1","H2","H3","H4","H5","H6","LI","BR","TR","SECTION","BLOCKQUOTE"]);
    const parts: string[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as HTMLElement).tagName;
        if (tag === "TABLE") {
          parts.push("\n" + (node as HTMLElement).outerHTML + "\n");
          return;
        }
        node.childNodes.forEach(walk);
        if (BLOCK_TAGS.has(tag)) parts.push("\n");
      } else if (node.nodeType === Node.TEXT_NODE) {
        parts.push(node.textContent || "");
      }
    };
    clone.childNodes.forEach(walk);
    const text = parts.join("").replace(/\n{3,}/g, "\n\n").trim();
    return { text, images, hasTables };
  };

  // DOM 方式把占位符替换为 <img>，避免字符串替换被 base64 干扰
  const injectImagesIntoDom = (html: string, images: Array<{ marker: string; dataUrl: string }>, removeGeneratedImages = false) => {
    if (images.length === 0 && !removeGeneratedImages) return html;
    const temp = document.createElement("div");
    temp.innerHTML = html;
    if (images.length === 0) {
      removeGeneratedImagePlaceholders(temp, true);
      return temp.innerHTML;
    }
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || "";
        for (const { marker, dataUrl } of images) {
          if (!text.includes(marker)) continue;
          const parts = text.split(marker);
          const frag = document.createDocumentFragment();
          parts.forEach((part, i) => {
            if (part) frag.appendChild(document.createTextNode(part));
            if (i < parts.length - 1) {
              const img = document.createElement("img");
              img.src = dataUrl;
              img.style.cssText = "width:100%;display:block;border-radius:8px;margin:16px 0;max-width:100%";
              frag.appendChild(img);
            }
          });
          node.parentNode?.replaceChild(frag, node);
          return;
        }
      } else {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    walk(temp);
    return temp.innerHTML;
  };

  const generate = async () => {
    const { text, images, hasTables } = extractInputContent();
    if (!text.trim()) {
      setError("请粘贴文章内容");
      return;
    }
    if (!selectedTplId) {
      setError("请选择排版样式");
      return;
    }
    if (isEditing) {
      if (!window.confirm("当前处于编辑模式，生成新内容会覆盖未保存的修改，是否继续？")) {
        return;
      }
      saveEditing();
    }
    setError("");
    setLoading(true);
    try {
      const imageHint = images.length > 0
        ? `\n\n【重要】文章中含有图片占位符（如 TYPOAI_IMG_SLOT_1、TYPOAI_IMG_SLOT_2），排版时请将其保留在原位，不要删除或修改，原样输出占位符文本。`
        : selectedTplId === "researchclass"
          ? `\n\n【重要】原文没有图片占位符或上传图片。请不要输出任何 <img> 标签、图片占位、封面图占位、空 src 图片或“图片占位”模块。`
          : "";
      const tableHint = hasTables
        ? selectedTplId === "blueai"
          ? `\n\n【重要】文章中含有 HTML 表格（<table> 标签）。只有原文数据表格可以保留为表格；不要使用 table/tr/td 制作标题、编号、装饰条或布局结构。`
          : `\n\n【重要】文章中含有 HTML 表格（<table> 标签），请保留表格结构，用内联样式对表格进行美化（边框、背景、字体等与整体风格一致），不要将表格内容转为纯文字段落。`
        : "";
      const res = await fetch("/api/format", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(deepseekApiKey ? { "x-deepseek-api-key": deepseekApiKey } : {}) },
        body: JSON.stringify({
          prompt: selectedTpl!.prompt + imageHint + tableHint,
          content: text,
        }),
      });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(e.error || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { html?: string; error?: string };
      if (data.error) throw new Error(data.error);
      const html = injectImagesIntoDom(data.html || "", images, selectedTplId === "researchclass");
      setIsEditing(false);
      setOutputHtml(html);
    } catch (e: any) {
      setError(`请求失败：${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const extractFromUrl = async () => {
    const url = urlInput.trim();
    if (!url) return;
    setExtracting(true);
    setExtractError("");
    try {
      const res = await fetch("/api/extract-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as { text?: string; images?: string[]; error?: string };
      if (!res.ok) throw new Error(data.error || "提取失败");
      if (inputRef.current) {
        inputRef.current.innerText = data.text || "";
        // 将提取到的图片追加到文本末尾
        if (data.images && data.images.length > 0) {
          data.images.forEach((src) => {
            const img = document.createElement("img");
            img.src = src;
            img.style.cssText = "width:100%;display:block;border-radius:8px;margin:8px 0;max-width:100%";
            img.onerror = () => img.remove();
            inputRef.current!.appendChild(document.createElement("br"));
            inputRef.current!.appendChild(img);
          });
        }
        setInputCharCount((inputRef.current.innerText || "").length);
      }
      setUrlInput("");
    } catch (e: any) {
      setExtractError(e.message);
    } finally {
      setExtracting(false);
    }
  };

  const getCurrentHtml = useCallback(() => {
    const el = getActiveRef().current;
    return isEditing && el ? el.innerHTML : outputHtml;
  }, [getActiveRef, isEditing, outputHtml]);

  // 复制时克隆 DOM，去掉 header meta，优先用 ClipboardItem 保留背景色
  const copy = async () => {
    const el = getActiveRef().current;
    const wechatSafeTpl = selectedTplId === "blueai" || selectedTplId === "researchclass";
    const clone = el ? (() => {
      const c = el.cloneNode(true) as HTMLElement;
      c.querySelectorAll("[data-header-meta]").forEach(n => n.remove());
      normalizeWechatClipboardHtml(c, wechatSafeTpl);
      return c;
    })() : null;
    const rawHtmlToCopy = clone?.innerHTML || outputHtml;
    const copyBg = selectedTplId === "researchclass" ? "#eef6ff" : "#eaf7ff";
    const htmlToCopy = wechatSafeTpl
      ? `<section style="width:100%;max-width:677px;margin:0 auto;padding:20px 14px;background-color:${copyBg};box-sizing:border-box;font-family:'PingFang SC','Microsoft YaHei',sans-serif">${rawHtmlToCopy}</section>`
      : rawHtmlToCopy;

    // 用 ClipboardItem 写 text/html —— 浏览器会包含 inline style，WeChat 能识别更多样式
    try {
      const blob = new Blob(
        [`<html><body>${htmlToCopy}</body></html>`],
        { type: "text/html" }
      );
      await navigator.clipboard.write([new ClipboardItem({ "text/html": blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    } catch { /* 降级到 execCommand */ }

    // 降级：execCommand
    if (clone) {
      try {
        const tmp = document.createElement("div");
        tmp.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        tmp.appendChild(clone);
        document.body.appendChild(tmp);
        const range = document.createRange();
        range.selectNodeContents(clone);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        document.execCommand("copy");
        sel?.removeAllRanges();
        document.body.removeChild(tmp);
      } catch { /* ignore */ }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleEdit = () => {
    if (isEditing) {
      saveEditing();
    }
    setIsEditing((e) => !e);
  };

  const handleSwitchDevice = (device: "desktop" | "mobile") => {
    if (device === previewDevice) return;
    if (isEditing) saveEditing();
    setPreviewDevice(device);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    // 编辑模式：优先处理图片
    if (isEditing) {
      const items = Array.from(e.clipboardData.items);
      const imgItems = items.filter(it => it.type.startsWith("image/"));
      if (imgItems.length > 0) {
        e.preventDefault();
        const el = getActiveRef().current;
        if (el) imgItems.forEach(it => { const f = it.getAsFile(); if (f) insertImageIntoEl(f, el); });
        return;
      }
    }
    // 纯文本粘贴（防止带格式的 HTML 污染排版）
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createTextNode(text));
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };

  const quickTemplates = selectedTplId
    ? [
        allTemplates.find((t) => t.id === selectedTplId)!,
        ...allTemplates.filter((t) => t.id !== selectedTplId).slice(0, 3),
      ].filter(Boolean)
    : customTemplate
      ? allTemplates.slice(0, 4)
      : TEMPLATES.slice(0, 3);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: C.bg,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', sans-serif",
        color: C.text,
      }}
    >
      {/* ── 顶栏 ── */}
      <header
        style={{
          height: 48,
          flexShrink: 0,
          background: C.bgPanel,
          borderBottom: `1px solid ${C.border}`,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 24,
              height: 24,
              background: C.accent,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✦
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>TypoAI</span>
        </div>

        <button
          onClick={() => setSettings(true)}
          style={{
            width: 32,
            height: 32,
            background: "none",
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            color: C.textMuted,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.15s, color 0.15s",
          }}
          title="设置"
        >
          <IcnSettings />
        </button>
      </header>

      {/* ── 主体：1/4 + 3/4 ── */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "2fr 3fr",
          overflow: "hidden",
        }}
      >
        {/* ── 左列 1/4：文章输入 ── */}
        <div
          style={{
            background: C.bgPanel,
            borderRight: `1px solid ${C.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "16px 14px",
            gap: 10,
            overflow: "hidden",
          }}
        >
          {/* 标题栏 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.textFaint,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              文章内容
            </span>
            <button
              onClick={() => {
                if (inputRef.current) {
                  inputRef.current.innerText = SAMPLE_TEXT;
                  setInputCharCount(SAMPLE_TEXT.length);
                }
              }}
              style={{
                background: C.bg,
                border: `1px solid ${C.border}`,
                color: C.textMuted,
                fontSize: 11,
                padding: "3px 9px",
                borderRadius: 5,
                cursor: "pointer",
              }}
            >
              试用示例
            </button>
          </div>

          {/* URL 提取区 */}
          <div style={{ flexShrink: 0 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setExtractError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && extractFromUrl()}
                placeholder="粘贴文章 URL，自动提取正文…"
                style={{
                  flex: 1,
                  border: `1px solid ${C.border}`,
                  borderRadius: 7,
                  padding: "7px 10px",
                  fontSize: 12,
                  color: C.text,
                  background: C.bgWhite,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <button
                onClick={extractFromUrl}
                disabled={extracting || !urlInput.trim()}
                style={{
                  background:
                    extracting || !urlInput.trim() ? C.textFaint : C.accent,
                  color: "#fff",
                  border: "none",
                  borderRadius: 7,
                  padding: "0 12px",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor:
                    extracting || !urlInput.trim() ? "not-allowed" : "pointer",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  transition: "background 0.15s",
                }}
              >
                {extracting ? (
                  <>
                    <span
                      style={{
                        width: 11,
                        height: 11,
                        border: "2px solid rgba(255,255,255,0.35)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        display: "inline-block",
                        animation: "spin 0.75s linear infinite",
                      }}
                    />
                    提取中
                  </>
                ) : (
                  "提取"
                )}
              </button>
            </div>
            {extractError && (
              <div
                style={{
                  fontSize: 11,
                  color: "#dc2626",
                  marginTop: 5,
                  lineHeight: 1.5,
                }}
              >
                ✗ {extractError}
              </div>
            )}
          </div>

          {/* 分隔线 */}
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ flex: 1, height: 1, background: C.borderLight }} />
            <span style={{ fontSize: 10, color: C.textFaint }}>或手动粘贴</span>
            <div style={{ flex: 1, height: 1, background: C.borderLight }} />
          </div>

          {/* 文本区（支持粘贴图片）*/}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            {inputCharCount === 0 && (
              <div style={{
                position: "absolute", top: 12, left: 12,
                fontSize: 13, color: C.textFaint, pointerEvents: "none", lineHeight: 1.7,
              }}>
                直接粘贴文章内容或图片…
              </div>
            )}
            <div
              ref={inputRef}
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => setInputCharCount((e.currentTarget.innerText || "").length)}
              onPaste={(e) => {
                const items = Array.from(e.clipboardData.items);
                const imageItems = items.filter(it => it.type.startsWith("image/"));
                if (imageItems.length === 0) return;
                e.preventDefault();
                imageItems.forEach(item => {
                  const file = item.getAsFile();
                  if (file) insertImageFile(file);
                });
              }}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }}
              onDrop={(e) => {
                e.preventDefault();
                Array.from(e.dataTransfer.files)
                  .filter(f => f.type.startsWith("image/"))
                  .forEach(insertImageFile);
              }}
              style={{
                width: "100%", height: "100%",
                background: C.bgWhite,
                border: `1px solid ${C.border}`,
                borderRadius: 10,
                padding: "12px",
                fontSize: 13,
                color: C.text,
                outline: "none",
                lineHeight: 1.7,
                fontFamily: "inherit",
                boxSizing: "border-box",
                overflowY: "auto",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            />
          </div>

          <div style={{ flexShrink: 0, textAlign: "right" }}>
            <span style={{ fontSize: 11, color: C.textFaint }}>
              {inputCharCount} 字
            </span>
          </div>
        </div>

        {/* ── 右列 3/4 ── */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* 右上：样式选择 + 生成按钮 */}
          <div
            style={{
              borderBottom: `1px solid ${C.border}`,
              background: C.bgPanel,
              padding: "14px 20px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.textFaint,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                排版样式
              </span>
              <button
                onClick={() => setShowThemeCenter(true)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  color: C.accent,
                  fontWeight: 500,
                  padding: "2px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                查看全部
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 8,
                marginBottom: 14,
              }}
            >
              {quickTemplates.map((tpl) => {
                const active = selectedTplId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      if (tpl.id === "custom" && !customTemplate) {
                        setShowCustomStyle(true);
                        return;
                      }
                      setTplId(tpl.id);
                    }}
                    style={{
                      background: active ? C.bgWhite : "rgba(255,255,255,0.5)",
                      border: active
                        ? `1.5px solid ${tpl.color}`
                        : `1.5px solid ${C.borderLight}`,
                      borderRadius: 10,
                      padding: "10px 10px 8px",
                      cursor: "pointer",
                      textAlign: "left",
                      boxShadow: active
                        ? `0 0 0 3px ${tpl.color}18, 0 2px 8px rgba(0,0,0,0.07)`
                        : "none",
                      transition: "all 0.15s",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {tpl.id === "custom" && tpl.previewImage && (
                      <div
                        style={{
                          height: 28,
                          margin: "-4px -4px 6px",
                          borderRadius: 7,
                          overflow: "hidden",
                          border: `1px solid ${C.borderLight}`,
                        }}
                      >
                        <img src={tpl.previewImage} alt="自定义样式参考图" style={{ width: "100%", display: "block" }} />
                      </div>
                    )}
                    <div
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        flexShrink: 0,
                        background: active ? tpl.color : C.textFaint,
                        transition: "background 0.15s",
                        marginBottom: 6,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: active ? C.text : C.textMuted,
                      }}
                    >
                      {tpl.name}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        color: active ? C.textMuted : C.textFaint,
                        marginTop: 3,
                        lineHeight: 1.4,
                      }}
                    >
                      {tpl.desc}
                    </span>
                  </button>
                );
              })}
              {!customTemplate && !selectedTplId && (
                <button
                  onClick={() => setShowCustomStyle(true)}
                  style={{
                    background: "rgba(255,255,255,0.55)",
                    border: `1.5px dashed ${C.border}`,
                    borderRadius: 10,
                    padding: "10px 10px 8px",
                    cursor: "pointer",
                    textAlign: "left",
                    color: C.textMuted,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ color: C.accent, marginBottom: 5, display: "flex" }}>
                    <IcnUpload />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>自定义样式</span>
                  <span style={{ fontSize: 10, color: C.textFaint, marginTop: 3, lineHeight: 1.4 }}>
                    上传参考图提炼模板
                  </span>
                </button>
              )}
            </div>

            {error && (
              <div
                style={{
                  background: "#fff5f5",
                  border: `1px solid #fed7d7`,
                  borderRadius: 8,
                  padding: "8px 12px",
                  fontSize: 12,
                  color: "#c53030",
                  marginBottom: 10,
                }}
              >
                {error}
              </div>
            )}

            <button
              onClick={generate}
              disabled={loading}
              style={{
                width: "100%",
                background: loading ? C.textFaint : C.accent,
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 13,
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                transition: "background 0.2s",
              }}
            >
              {loading ? (
                <>
                  <span
                    style={{
                      width: 13,
                      height: 13,
                      border: "2px solid rgba(255,255,255,0.35)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      display: "inline-block",
                      animation: "spin 0.75s linear infinite",
                    }}
                  />
                  AI 排版中…
                </>
              ) : (
                <>✦ 一键美化排版</>
              )}
            </button>
          </div>

          {/* 右下：AI 渲染结果 */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {outputHtml ? (
              <>
                {/* 工具栏 */}
                <div
                  style={{
                    padding: "9px 16px",
                    flexShrink: 0,
                    borderBottom: `1px solid ${isEditing ? C.accent : C.borderLight}`,
                    background: isEditing ? `${C.accent}08` : C.bgWhite,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transition: "background 0.2s, border-color 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: isEditing
                          ? C.accent
                          : selectedTpl?.color || C.accent,
                      }}
                    />
                    <span style={{ fontSize: 12, color: C.textMuted }}>
                      {selectedTpl?.name} ·{" "}
                      {isEditing ? (
                        <span style={{ color: C.accent, fontWeight: 600 }}>
                          编辑中，点击内容直接修改
                        </span>
                      ) : (
                        "AI 渲染结果"
                      )}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {/* 设备切换 */}
                    <div
                      style={{
                        display: "flex",
                        border: `1px solid ${C.border}`,
                        borderRadius: 7,
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      {(["desktop", "mobile"] as const).map((device) => (
                        <button
                          key={device}
                          onClick={() => handleSwitchDevice(device)}
                          title={device === "desktop" ? "桌面端预览" : "手机端预览"}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 4,
                            padding: "5px 10px",
                            background:
                              previewDevice === device ? C.bg : "transparent",
                            color:
                              previewDevice === device ? C.text : C.textFaint,
                            border: "none",
                            cursor: "pointer",
                            fontSize: 11,
                            fontWeight: previewDevice === device ? 600 : 400,
                            transition: "all 0.15s",
                          }}
                        >
                          {device === "desktop" ? <IcnDesktop /> : <IcnMobile />}
                          {device === "desktop" ? "桌面" : "手机"}
                        </button>
                      ))}
                    </div>
                    {/* 编辑 / 完成 */}
                    <button
                      onClick={toggleEdit}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        background: isEditing ? C.accent : C.bg,
                        color: isEditing ? "#fff" : C.textMuted,
                        border: `1px solid ${isEditing ? C.accent : C.border}`,
                        borderRadius: 7,
                        padding: "5px 11px",
                        fontSize: 12,
                        fontWeight: 500,
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {isEditing ? (
                        <>
                          <IcnCheck />
                          完成编辑
                        </>
                      ) : (
                        <>
                          <IcnEdit />
                          编辑
                        </>
                      )}
                    </button>
                    <div
                      style={{ position: "relative", display: "inline-flex" }}
                      title="复制后粘贴到微信编辑器"
                    >
                      <ToolBtn
                        onClick={copy}
                        icon={<IcnCopy />}
                        active={copied}
                        activeLabel="已复制"
                        label="复制排版内容"
                      />
                    </div>
                  </div>
                </div>

                {/* 预览 / 编辑区 */}
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    background:
                      previewDevice === "mobile" ? "#f0ede6" : "#ffffff",
                    outline: isEditing ? `2px solid ${C.accent}` : "none",
                    outlineOffset: -2,
                    transition: "background 0.25s, outline 0.2s",
                    display: "flex",
                    justifyContent: "center",
                    alignItems:
                      previewDevice === "mobile" ? "flex-start" : "stretch",
                    padding: previewDevice === "mobile" ? "24px 0 32px" : 0,
                  }}
                >
                  {previewDevice === "mobile" ? (
                    /* 手机壳 */
                    <div
                      style={{
                        width: 390,
                        height: 812,
                        flexShrink: 0,
                        background: "#fff",
                        borderRadius: 40,
                        boxShadow:
                          "0 0 0 10px #1c1c1e, 0 24px 64px rgba(0,0,0,0.35)",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {/* 状态栏 */}
                      <div
                        style={{
                          background: "#fff",
                          padding: "14px 24px 6px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexShrink: 0,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#000",
                          }}
                        >
                          9:41
                        </span>
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            alignItems: "center",
                          }}
                        >
                          <svg width="16" height="12" viewBox="0 0 16 12" fill="#000">
                            <rect x="0" y="3" width="3" height="9" rx="1" />
                            <rect x="4.5" y="2" width="3" height="10" rx="1" />
                            <rect x="9" y="0" width="3" height="12" rx="1" />
                            <rect x="13.5" y="1" width="2.5" height="11" rx="1" opacity=".3" />
                          </svg>
                          <svg
                            width="16"
                            height="12"
                            viewBox="0 0 24 12"
                            fill="none"
                            stroke="#000"
                            strokeWidth="2"
                          >
                            <rect x="1" y="1" width="18" height="10" rx="2" />
                            <rect x="20" y="3.5" width="3" height="5" rx="1" fill="#000" stroke="none" />
                            <rect x="2" y="2" width="14" height="8" rx="1" fill="#000" stroke="none" />
                          </svg>
                        </div>
                      </div>
                      {/* 微信顶部导航 */}
                      <div
                        style={{
                          background: "#fff",
                          borderBottom: "0.5px solid #e0e0e0",
                          padding: "8px 16px 10px",
                          flexShrink: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          position: "relative",
                        }}
                      >
                        <svg
                          style={{ position: "absolute", left: 16 }}
                          width="10"
                          height="17"
                          viewBox="0 0 10 17"
                          fill="none"
                        >
                          <path
                            d="M9 1L1 8.5L9 16"
                            stroke="#576b95"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span
                          style={{
                            fontSize: 17,
                            fontWeight: 600,
                            color: "#000",
                          }}
                        >
                          公众号文章
                        </span>
                        <svg
                          style={{ position: "absolute", right: 16 }}
                          width="22"
                          height="6"
                          viewBox="0 0 22 6"
                          fill="#576b95"
                        >
                          <circle cx="3" cy="3" r="2.5" />
                          <circle cx="11" cy="3" r="2.5" />
                          <circle cx="19" cy="3" r="2.5" />
                        </svg>
                      </div>
                      {/* 文章内容 */}
                      <div
                        ref={mobileRef}
                        contentEditable={isEditing}
                        suppressContentEditableWarning
                        onPaste={handlePaste}
                        onDragOver={isEditing ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } : undefined}
                        onDrop={isEditing ? (e) => {
                          e.preventDefault();
                          const el = mobileRef.current;
                          if (el) Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/")).forEach(f => insertImageIntoEl(f, el));
                        } : undefined}
                        style={{
                          flex: 1,
                          overflowY: "auto",
                          outline: "none",
                          cursor: isEditing ? "text" : "default",
                          WebkitOverflowScrolling: "touch",
                        } as React.CSSProperties}
                      />
                      {/* 底部 Home 条 */}
                      <div
                        style={{
                          background: "#fff",
                          padding: "8px 0 6px",
                          display: "flex",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 120,
                            height: 5,
                            background: "#000",
                            borderRadius: 3,
                            opacity: 0.18,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    /* 桌面端：全宽铺开 */
                    <div
                      ref={desktopRef}
                      contentEditable={isEditing}
                      suppressContentEditableWarning
                      onPaste={handlePaste}
                      onDragOver={isEditing ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } : undefined}
                      onDrop={isEditing ? (e) => {
                        e.preventDefault();
                        const el = desktopRef.current;
                        if (el) Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/")).forEach(f => insertImageIntoEl(f, el));
                      } : undefined}
                      style={{
                        flex: 1,
                        minHeight: "100%",
                        outline: "none",
                        cursor: isEditing ? "text" : "default",
                      }}
                    />
                  )}
                </div>
              </>
            ) : (
              /* 空状态 */
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  color: C.textFaint,
                  userSelect: "none",
                }}
              >
                <div style={{ fontSize: 32, opacity: 0.4 }}>✦</div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: C.textMuted,
                  }}
                >
                  AI 渲染结果将在这里显示
                </div>
                <div style={{ fontSize: 12 }}>
                  粘贴内容 → 选择样式 → 点击生成
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── 弹窗 ── */}
      {showSettings && (
        <SettingsDrawer
          deepseekApiKey={deepseekApiKey}
          setDeepseekApiKey={setDeepseekApiKey}
          onClose={() => setSettings(false)}
        />
      )}
      {previewTplId && (
        <StylePreviewModal
          tplId={previewTplId}
          templates={allTemplates}
          onClose={() => setPreviewTplId(null)}
          onSelect={() => setTplId(previewTplId)}
        />
      )}
      {showThemeCenter && (
        <ThemeCenterModal
          selectedTplId={selectedTplId}
          templates={allTemplates}
          hasCustomTemplate={!!customTemplate}
          onCreateCustom={() => {
            setShowThemeCenter(false);
            setShowCustomStyle(true);
          }}
          onSelect={(id) => {
            setTplId(id);
            setShowThemeCenter(false);
          }}
          onPreview={(id) => {
            setPreviewTplId(id);
          }}
          onClose={() => setShowThemeCenter(false)}
        />
      )}
      {showCustomStyle && (
        <CustomStyleModal
          customTemplate={customTemplate}
          onSave={(tpl) => {
            setCustomTemplate(tpl);
            setTplId("custom");
          }}
          onDelete={deleteCustomTemplate}
          onUse={() => setTplId("custom")}
          onClose={() => setShowCustomStyle(false)}
        />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes drawerIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes popIn { from { transform: scale(.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        * { box-sizing: border-box; }
        textarea::placeholder { color: #c0bbb4; }
        input::placeholder { color: #c0bbb4; }
        textarea:focus { border-color: #c96442 !important; box-shadow: 0 0 0 3px rgba(201,100,66,0.1); }
        input:focus { border-color: #c96442 !important; box-shadow: 0 0 0 3px rgba(201,100,66,0.1); }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d5cfc6; border-radius: 4px; }
      `}</style>
    </div>
  );
}
