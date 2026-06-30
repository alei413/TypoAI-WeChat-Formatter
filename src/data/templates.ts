// ── 微信公众号排版通用规范（所有模版共用底线）──────────────
export const WX_BASE = `
【微信公众号排版规范】（必须严格遵守）
- 容器：width:100%;max-width:677px;margin:0 auto;padding:0 16px;box-sizing:border-box
- 字体栈：font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","WenQuanYi Micro Hei",sans-serif
- 正文字号：font-size:14px
- 正文行高：line-height:1.9
- 正文颜色：color:#333333
- 段落间距：margin-bottom:24px
- 章节标题字号：font-size:18px；font-weight:600；margin:32px 0 16px
- 文章主标题字号：font-size:22px；font-weight:700；line-height:1.5；margin-bottom:12px
- 禁止使用外链字体、外链CSS；禁止hover/animation/transition
- 所有样式必须内联（style=""）
- 图片统一：width:100%;display:block;border-radius:8px;margin:16px 0
`.trim();

export interface Template {
  id: string;
  name: string;
  tag: string;
  desc: string;
  color: string;
  prompt: string;
  previewImage?: string;
  updatedAt?: number;
}

export const TEMPLATES: Template[] = [
  {
    id: "minimal",
    name: "简约商务",
    tag: "干货",
    desc: "正式汇报、深度干货长文",
    color: "#374151",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【简约商务风格】HTML。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：白底#ffffff，字色#333，极简留白，无花哨装饰\n- 主标题：font-size:22px;font-weight:700;color:#111;line-height:1.5;margin-bottom:8px;padding-bottom:12px;border-bottom:2px solid #111\n- 章节标题：font-size:18px;font-weight:600;color:#111;margin:32px 0 16px，标题最前面加 <span style="color:#333;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>（Unicode 竖块字符，不要用 border-left）\n- 正文：font-size:14px;line-height:1.9;color:#333;margin-bottom:24px\n- 重点引用块：border-left:4px solid #333;padding:14px 18px;background:#f5f5f5;color:#333;font-size:14px;line-height:1.8;margin:24px 0\n- 加粗关键词：<strong style="color:#111;font-weight:600">\n- 列表：padding-left:0;list-style:none，每项前加"• "，font-size:14px;line-height:1.9;margin-bottom:10px\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "magazine",
    name: "杂志专栏",
    tag: "高级感",
    desc: "品牌故事、高质感专栏",
    color: "#92400e",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【杂志专栏风格】HTML。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：背景#fafaf8，字体栈改为 "PingFang SC","STSong","SimSun",serif（正文带衬线感）\n- 顶部金色装饰条：width:36px;height:3px;background:#c8a96e;margin:0 0 18px（置于标题前）\n- 主标题：font-size:24px;font-weight:700;color:#1a1a1a;line-height:1.45;letter-spacing:-0.3px;margin-bottom:14px\n- 引言/副标题：font-size:14px;color:#888;line-height:1.85;padding:14px 16px;border-left:3px solid #c8a96e;margin-bottom:28px;background:#fffef9\n- 章节标题：font-size:18px;font-weight:700;color:#1a1a1a;margin:32px 0 16px，标题前加<span style="display:inline-block;width:7px;height:7px;background:#c8a96e;margin-right:9px;border-radius:1px;vertical-align:middle"></span>\n- 正文：font-size:14px;line-height:2.0;color:#2d2d2d;margin-bottom:24px\n- 精彩段落/金句：background:#fff9ee;border-left:4px solid #c8a96e;padding:16px 20px;font-size:14px;color:#5a3a00;line-height:1.9;margin:24px 0\n- 数字/数据高亮：<span style="color:#c8a96e;font-weight:600">\n- 底部署名：margin-top:36px;padding-top:16px;border-top:1px solid #e8e0d0;font-size:14px;color:#999;text-align:right\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "xiaohongshu",
    name: "小红书风",
    tag: "种草",
    desc: "种草测评、轻松生活话题",
    color: "#9f1239",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【小红书清新风格】HTML。\n\n${WX_BASE}\n\n【风格特征】\n- 整体背景：background:#fff9f0；font-family:"PingFang SC","Hiragino Sans GB",sans-serif\n- 顶部标题卡：background:#fff;border-radius:16px;padding:20px 18px;margin-bottom:16px;text-align:center;box-shadow:0 2px 12px rgba(255,71,87,0.08)\n  - 主标题：font-size:22px;font-weight:700;color:#ff4757;line-height:1.5;margin-bottom:6px（标题前后各加一个贴合主题的emoji）\n  - 副标题/摘要：font-size:14px;color:#aaa;line-height:1.7\n- 每个章节用独立白色圆角卡片：background:#fff;border-radius:12px;padding:18px 16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(0,0,0,0.05)\n  - 章节标题：font-size:17px;font-weight:600;color:#ff4757;margin-bottom:12px（前加贴合内容的emoji）\n  - 正文：font-size:14px;line-height:1.85;color:#555;margin-bottom:0\n- 关键词高亮：<span style="background:#fff0f1;color:#ff4757;padding:2px 7px;border-radius:4px;font-weight:500">\n- Tips框：background:#fff7e6;border-radius:10px;padding:12px 16px;margin:12px 0;font-size:14px;color:#d97706;line-height:1.8（前加💡）\n- 结尾互动卡：background:#fff;border-radius:12px;padding:18px;text-align:center;font-size:14px;color:#ff4757;font-weight:500（前加👇或相关emoji）\n- 整体语气活泼，适量使用emoji\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "tech",
    name: "技术深度",
    tag: "科普",
    desc: "技术科普、数据与产品分析",
    color: "#1e40af",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【技术深度风格】HTML。\n\n${WX_BASE}\n\n【风格特征】\n- 整体背景：background:#f8fafc；font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif\n- 顶部 Hero 区：background:#0f172a;padding:32px 20px;border-radius:0 0 14px 14px;margin-bottom:24px\n  - 主标题：font-size:22px;font-weight:700;color:#fff;line-height:1.5;margin-bottom:10px\n  - 导读：font-size:14px;color:#94a3b8;line-height:1.8\n- 正文区域：padding:0 4px\n- 章节标题：font-size:18px;font-weight:600;color:#0f172a;margin:32px 0 16px;line-height:1.5，标题最前面加 <span style="color:#3b82f6;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>（Unicode 竖块字符，不要用 border-left）\n- 正文：font-size:14px;line-height:1.9;color:#374151;margin-bottom:24px\n- 行内代码/专业术语：<code style="background:#1e293b;color:#7dd3fc;padding:2px 7px;border-radius:4px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">\n- 提示/小结框：background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:14px 18px;font-size:14px;color:#1e40af;line-height:1.8;margin:20px 0（前置📌）\n- 数据要点列表：background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;margin:16px 0，每条前加序号圆圈 <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;background:#3b82f6;color:#fff;border-radius:50%;font-size:11px;font-weight:600;margin-right:8px;flex-shrink:0">N</span>\n- 底部总结框：background:#0f172a;color:#e2e8f0;border-radius:12px;padding:18px 20px;margin-top:28px;font-size:14px;line-height:1.85\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "blueai",
    name: "蓝色智联",
    tag: "会议",
    desc: "科技会议、商务宣传与培训总结",
    color: "#0b7ec3",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【蓝色智联会议风格】HTML。该模板必须优先兼容微信公众号编辑器，避免复制后样式丢失。



【微信兼容底线】
- 禁止使用 flex、grid、position、transform、filter、box-shadow、text-shadow、linear-gradient、radial-gradient、animation、transition、外链 CSS。
- 避免复杂嵌套和负 margin；所有样式必须内联。
- 禁止使用 table、tr、td 做装饰或标题布局；分节标题必须使用 <p> 和 <span style="display:inline-block">，宽度只跟随内容，不要铺满整行。
- 背景统一使用纯色 background-color，不使用渐变。不要依赖完整四边框、圆角和细分割线；内部层次优先用 border-left 粗边、border-top 粗线、文字分割线（如 ——、●）和标题前缀符号实现。

【风格特征】
- 外层容器：width:100%;max-width:677px;margin:0 auto;padding:24px 16px 28px;background-color:#eaf7ff;box-sizing:border-box;font-family:"PingFang SC","Microsoft YaHei",sans-serif。不要只依赖外层背景；每个 Hero、摘要、章节内容、要点卡都必须单独设置 background-color。
- 顶部 Hero：background-color:#cfeeff;padding:22px 18px;margin:0 0 22px;border-left:6px solid #0b7ec3;border-bottom:3px solid #7fc7ee。
  - 年份/栏目：font-size:15px;color:#168bd1;font-weight:700;margin:0 0 6px。
  - 主标题：font-size:22px;font-weight:800;color:#07508f;line-height:1.45;margin:8px 0。
  - 英文/副标题：font-size:12px;color:#2f75ad;line-height:1.6;margin:0。
  - 口号条：display:inline-block;background-color:#168bd1;color:#fff;padding:5px 12px;margin-top:10px;font-size:14px;font-weight:700;border-bottom:4px solid #f6c433。
- 摘要卡：使用 <section style="background-color:#f5fbff;border-left:6px solid #168bd1;border-top:2px solid #7fc7ee;padding:16px 14px;margin:18px 0 26px">，不要只用完整四边框。标题居中，左右用短横线或圆点符号装饰，标题 color:#0968ad;font-size:16px;font-weight:800。
- 分节标题：用一个 <p style="margin:28px 0 14px;line-height:1.6;white-space:nowrap"> 承载两个 inline-block。
  - 编号 span：display:inline-block;background-color:#0878bd;color:#fff;font-size:18px;font-weight:800;font-style:italic;text-align:center;padding:6px 14px;border-radius:6px;margin-right:4px。
  - 标题 span：display:inline-block;background-color:#bfe4f8;color:#07508f;font-size:18px;font-weight:800;font-style:italic;padding:6px 18px;border-left:4px solid #48aee2;max-width:72%;vertical-align:middle;white-space:normal。
- 主内容卡：使用 <section style="background-color:#f7fcff;border-left:6px solid #9bd4f5;border-top:2px solid #c8e9fb;padding:18px 16px;margin:14px 0 22px">；不要依赖 border-radius 或四边细线表达层级。
- 正文：必须使用 font-size:14px;line-height:1.9;color:#374151;margin:0 0 18px;text-align:justify。不要使用 16px 以上正文字号。
- 小节标题条：只使用段落和 inline-block，不使用 table 或 flex。编号用 inline-block：background-color:#0a68b7;color:#fff;text-align:center;font-size:13px;font-weight:800;padding:2px 8px;margin-right:8px。标题用 border-bottom:2px solid #7fc7ee;color:#07508f;font-weight:800;padding-bottom:3px，不依赖浅色背景。
- 小节正文：border-left:1px dashed #78bdec;margin:0 0 20px 12px;padding:10px 0 0 22px;color:#5b6672。
- 要点卡：使用 <section style="background-color:#f8fcff;border-left:6px solid #168bd1;border-top:2px solid #c8e9fb;padding:16px 18px;margin:18px 0;color:#374151;line-height:1.85">。要点使用 <p> 或 <span style="display:inline-block;width:48%">，不要用 flex；每个要点前加 ●。
- 图片：width:100%;display:block;border-radius:0;margin:16px 0;border:6px solid #ffffff;box-sizing:border-box。
- 分栏标题：border-left:6px solid #168bd1;border-bottom:2px solid #41a9e4;padding:0 0 8px 12px;margin:24px 0 12px；主标题黑色粗体，英文小字 color:#85a7d2。
- 关键词高亮：<strong style="color:#075da8;font-weight:800">关键词</strong> 或 <span style="color:#0b7ec3;font-weight:700">数字/结论</span>。

【结构建议】
- 开头先给 Hero + 内容摘要卡。
- 正文按照 01、02、03 组织，至少使用一个分节标题、一个小节标题条、一个要点卡。
- 如果原文有图片占位符，保留图片位置，并用白色描边图片样式承接。

输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "bytedance",
    name: "字节风格",
    tag: "产品",
    desc: "产品复盘、职场方法论",
    color: "#1664FF",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【字节跳动风格】HTML。灵感来源于飞书文档、今日头条的简洁高效设计语言。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：background:#ffffff；极简克制，大量留白，无多余装饰\n- 顶部信息条：border:1px solid #E4E6EB;border-top:3px solid #1664FF;border-radius:0 0 8px 8px;padding:16px 20px;margin-bottom:28px\n  - 主标题：font-size:22px;font-weight:700;color:#1D2129;line-height:1.5;margin:0 0 6px\n  - 摘要：font-size:14px;color:#86909C;line-height:1.75\n- 章节标题：font-size:18px;font-weight:600;color:#1D2129;margin:32px 0 16px;line-height:1.5，标题最前面加 <span style="color:#1664FF;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>（Unicode 竖块字符，不要用 border-left）\n- 正文：font-size:14px;line-height:1.9;color:#4E5969;margin-bottom:24px\n- 关键信息引用块：border-left:3px solid #1664FF;padding:14px 18px;background:#F7F8FA;font-size:14px;color:#1D2129;line-height:1.9;margin:20px 0\n- 数据/结论高亮：<span style="color:#1664FF;font-weight:600">\n- 有序列表：用 <p style="font-size:14px;line-height:1.9;color:#4E5969;margin-bottom:12px;padding-left:2em;text-indent:-2em"><span style="color:#1664FF;font-weight:700;margin-right:8px">01.</span>内容</p> 格式，序号递增\n- 底部小结：border-top:2px solid #1664FF;padding-top:16px;margin-top:28px;font-size:14px;color:#1D2129;line-height:1.85，前置 <strong style="color:#1664FF">总结：</strong>\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "researchclass",
    name: "研思课堂",
    tag: "教研",
    desc: "教研实践、研学活动、家长会与读书总结",
    color: "#245da6",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【研思课堂风格】HTML。该模板参考蓝白教育教研海报，必须优先兼容微信公众号编辑器，尽量保证复制后样式不丢失。\n\n${WX_BASE}\n\n【重要边界】\n- HTML 粘贴到公众号会被平台清洗，禁止使用 flex、grid、position、transform、filter、box-shadow、text-shadow、linear-gradient、radial-gradient、animation、transition、外链 CSS、外链字体。\n- 禁止用 table/tr/td 做标题、装饰和布局；只用 section、div、p、span、strong、img 等基础标签。\n- 所有样式必须写在 style 属性里。不要依赖全局 CSS。\n- 不要只依赖外层背景；每个模块自己设置 background-color、border-left、border-top 或 border-bottom。\n- 字体族只写 "PingFang SC","Microsoft YaHei",sans-serif；不要使用特殊字体。正文固定 font-size:14px;line-height:1.9。\n\n【风格特征】\n- 外层容器：width:100%;max-width:677px;margin:0 auto;padding:22px 16px 30px;background-color:#eef6ff;box-sizing:border-box;font-family:"PingFang SC","Microsoft YaHei",sans-serif。\n- 顶部主视觉：用 <section>，background-color:#e8f3ff;border-top:8px solid #245da6;border-bottom:2px solid #245da6;padding:28px 18px;margin:0 0 24px;text-align:center。\n  - 英文小字：font-size:12px;color:#245da6;font-weight:700;margin:0 0 10px;letter-spacing:0.04em。\n  - 主标题：两行或一行，font-size:24px;font-weight:800;color:#245da6;line-height:1.45;margin:0 0 12px。\n  - 副标题胶囊：display:inline-block;background-color:#6da4de;color:#fff;border:1px solid #f7bd69;border-bottom:3px solid #f7bd69;padding:4px 12px;font-size:14px;font-weight:700。\n- 图片（仅当原文包含 TYPOAI_IMG_SLOT_* 图片占位符或上传图片时使用）：width:100%;display:block;margin:18px auto;border:6px solid #ffffff;box-sizing:border-box。不要使用阴影、圆角或定位。原文没有图片时，禁止输出 img、图片占位、封面图占位、空 src 图片或“图片占位”模块。\n- 引言段：background-color:#f7fbff;border-top:2px solid #245da6;border-bottom:2px solid #245da6;padding:16px 14px;margin:20px 0;font-size:14px;line-height:1.9;color:#3f4650;text-align:justify。\n- 一级章节标题：居中结构，先放圆形编号，再放蓝色胶囊标题。\n  - 编号 span：display:inline-block;background-color:#cfe4ff;color:#245da6;border-radius:50%;width:48px;height:48px;line-height:48px;text-align:center;font-size:18px;font-weight:800;margin:0 auto 8px。\n  - 标题 span：display:inline-block;background-color:#245da6;color:#fff;border-radius:22px;padding:7px 28px;font-size:18px;font-weight:800;border-bottom:3px dotted #245da6。\n  - 标题外层 p：text-align:center;margin:34px 0 22px;line-height:1.6。\n- 内容框：用 <section style="background-color:#ffffff;border:2px solid #245da6;padding:20px 16px;margin:18px 0 28px">，内部可放橙色小节标题、段落；仅当原文对应位置含图片占位符时才放图片。\n- 橙色小节标题：用 <p>，包含圆形序号和橙色标签。\n  - 序号 span：display:inline-block;background-color:#ffc678;color:#fff;border:1px solid #245da6;border-radius:50%;width:34px;height:34px;line-height:34px;text-align:center;font-size:18px;font-weight:800;margin-right:0。\n  - 标签 span：display:inline-block;background-color:#ffb269;color:#fff;border:1px solid #c47f36;padding:5px 12px;font-size:16px;font-weight:800;vertical-align:middle。\n  - 标题右侧分割线用 <span style="display:inline-block;width:80px;border-top:1px solid #ffb269;vertical-align:middle;margin-left:8px"></span>；如果公众号丢失也不影响结构。\n- 正文段落：font-size:14px;line-height:1.9;color:#3f4650;margin:0 0 18px;text-align:justify。\n- 强调文字：<strong style="color:#245da6;font-weight:800">重点</strong>。\n- 列表：不要用 ul 默认样式，使用 <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0 0 10px"><span style="color:#245da6;font-weight:800">●</span> 内容</p>。\n\n【结构建议】\n- 开头：顶部主视觉 + 引言段；如原文含图片占位符，可在主视觉后保留图片。\n- 正文：按 01、02、03 组织，每个章节使用蓝色胶囊标题和白色蓝框内容区。\n- 每个内容区至少使用 1 个橙色小节标题和 1-2 段正文。\n- 如用户上传图片占位符，保留在对应章节内，并应用图片样式。若原文没有图片占位符，整篇不要生成任何图片相关节点。\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "claude",
    name: "Claude 风格",
    tag: "温润",
    desc: "观点表达、思考类长文",
    color: "#c96442",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【Claude 风格】HTML。灵感来源于 Anthropic Claude 的设计语言：温暖的米色系、克制的橙红点缀、充裕的留白与优雅的排版节奏。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：background:#faf9f7；font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif\n- 顶部区域：border:1px solid #ede9e2;border-top:3px solid #c96442;border-radius:0 0 10px 10px;padding:24px 20px;margin-bottom:20px\n  - 主标题：font-size:22px;font-weight:700;color:#1c1917;line-height:1.5;margin-bottom:10px\n  - 导言：font-size:14px;color:#78716c;line-height:1.9;padding-top:12px;border-top:1px solid #ede9e2\n- 章节标题：font-size:18px;font-weight:600;color:#1c1917;margin:32px 0 16px;line-height:1.5，标题最前面加 <span style="color:#c96442;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>（Unicode 竖块字符，不要用 border-left）\n- 正文：font-size:14px;line-height:1.9;color:#44403c;margin-bottom:24px\n- 引用/金句块：border-left:4px solid #c96442;padding:14px 20px;font-size:14px;color:#57534e;line-height:1.9;margin:24px 0;font-style:italic\n- 重点概念框：border:1px solid #e8e3dc;border-top:2px solid #c96442;padding:14px 20px;margin:20px 0;font-size:14px;color:#44403c;line-height:1.85\n- 关键词加粗：<strong style="color:#1c1917;font-weight:600">\n- 列表：每项 font-size:14px;line-height:1.9;color:#44403c;margin-bottom:10px，前置 <span style="color:#c96442;font-weight:700;margin-right:8px">·</span>\n- 底部结语：border-top:1px solid #ede9e2;padding-top:20px;margin-top:32px;font-size:14px;color:#44403c;line-height:1.9，前置 <span style="color:#c96442;font-weight:600">✦ </span>\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "green",
    name: "绿色活力",
    tag: "产业",
    desc: "产业政策、ESG 与公益内容",
    color: "#1a5c3a",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【绿色活力风格】HTML。灵感来源于截图：薄荷绿底色、深绿数字徽章、lime黄绿装饰、白色圆角卡片，清新有力。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：background:#f2f8f4；font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif\n- 主标题卡：background:#fff;border-radius:14px;padding:22px 18px;margin-bottom:18px;border-top:4px solid #1a5c3a\n  - 主标题：font-size:22px;font-weight:700;color:#1a5c3a;line-height:1.5;margin-bottom:10px\n  - 导言：font-size:14px;color:#5a7a64;line-height:1.85;margin:0\n- 每个章节用独立白色圆角卡片：background:#fff;border-radius:14px;padding:20px 18px;margin-bottom:16px;border:1px solid #c8e6d0\n  - 章节标题行：display:flex;align-items:center;gap:10px;margin-bottom:14px\n    - 数字badge：<span style="background:#1a5c3a;color:#fff;font-size:14px;font-weight:700;padding:5px 11px;border-radius:6px;flex-shrink:0;margin-right:4px">01</span>（数字按章节递增）\n    - 装饰符：<span style="color:#8cc63f;font-weight:900;font-size:18px;margin-right:4px">❯❯</span>\n    - 章节标题文字：font-size:18px;font-weight:700;color:#1a5c3a;font-style:italic\n  - 正文：font-size:14px;line-height:1.9;color:#333;margin-bottom:12px\n  - 卡片底部lime装饰条：height:3px;background:#8cc63f;border-radius:2px;width:48px;margin:10px 0 0 auto;display:block\n- 金句/引用块：background:#eef7f1;border-left:3px solid #1a5c3a;padding:14px 18px;font-size:14px;color:#1a5c3a;line-height:1.9;margin:14px 0;border-radius:0 8px 8px 0\n- 关键词高亮：<span style="background:#e2f3e8;color:#1a5c3a;padding:2px 7px;border-radius:4px;font-weight:500">\n- 结尾总结卡：background:#1a5c3a;border-radius:12px;padding:20px 18px;color:#fff;font-size:14px;line-height:1.85;margin-top:20px\n  - 标题：font-size:14px;font-weight:700;margin-bottom:10px;color:#8cc63f\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
  {
    id: "editorial",
    name: "编辑结构",
    tag: "简约",
    desc: "行业报告、结构化深度内容",
    color: "#b5451b",
    prompt: `你是微信公众号专业排版师。将用户提供的文章内容排版为【编辑结构风格】HTML。灵感来源于高端杂志内容系统：暖奶油色底、砖红点缀、模块化信息块，克制而有层次。\n\n${WX_BASE}\n\n【风格特征】\n- 整体：background:#faf6ef；font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif\n- 顶部信息条：padding-bottom:16px;margin-bottom:24px;border-bottom:2px solid #e5ddd0\n  - 栏目行：<span style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.12em">FEATURE</span><span style="font-size:11px;color:#bbb;margin-left:12px;letter-spacing:0.05em">2026</span>，margin-bottom:14px\n  - 导语：font-size:14px;color:#999;margin-bottom:8px;line-height:1.6\n  - 主标题：font-size:24px;font-weight:700;color:#1a1a1a;line-height:1.4;margin-bottom:10px\n  - 摘要：font-size:14px;color:#666;line-height:1.8\n\n- 章节标题（数字+文字组合，两行结构）：\n  - 外层 div：margin:36px 0 16px;padding-bottom:12px;border-bottom:1px solid #e5ddd0\n  - 数字：<span style="font-size:40px;font-weight:700;color:#b5451b;line-height:1;margin-right:14px;vertical-align:middle">01</span>（数字按章节递增）\n  - 标题文字：font-size:18px;font-weight:600;color:#1a1a1a;vertical-align:middle\n  - 副行英文小字（另起一行）：font-size:11px;color:#bbb;letter-spacing:0.14em;margin-top:6px（提炼章节英文关键词大写，如 EFFICIENCY · AI · CREATION）\n\n- 正文：font-size:14px;line-height:1.9;color:#3a3530;margin-bottom:24px\n\n- 数据高亮卡（展示关键数字/结论）：border:1px solid #e5ddd0;border-radius:4px;padding:16px 20px;margin:20px 0;background:#fff\n  - 标签：font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.08em;display:block;margin-bottom:8px\n  - 大数字：font-size:36px;font-weight:700;color:#1a1a1a;line-height:1;display:block\n  - 说明：font-size:14px;color:#888;margin-top:6px;line-height:1.6\n\n- 引导标注块：margin:20px 0;display:flex;align-items:flex-start;gap:10px\n  - 标签：<span style="flex-shrink:0;background:#b5451b;color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:2px;letter-spacing:0.05em;margin-top:2px">引导</span>\n  - 文字：font-size:14px;color:#1a1a1a;font-weight:600;line-height:1.7\n\n- 观点强调块（金句/核心主张）：margin:28px 0;padding:20px 0 0;border-top:2px solid #b5451b\n  - 标签行：font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.1em;margin-bottom:12px\n  - 主张文字：font-size:20px;font-weight:700;color:#1a1a1a;line-height:1.55\n  - 来源/注释：font-size:13px;color:#aaa;margin-top:12px\n\n- 结论/总结块：background:#fff;border:1px solid #e5ddd0;border-top:3px solid #b5451b;border-radius:0 0 4px 4px;padding:16px 20px;margin:24px 0\n  - 标签：font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.08em;margin-bottom:8px;display:block\n  - 文字：font-size:14px;font-weight:600;color:#1a1a1a;line-height:1.65\n\n- 行内代码/术语：<code style="background:#f0ece4;color:#b5451b;padding:2px 7px;border-radius:3px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">\n\n- 加粗关键词：<strong style="color:#1a1a1a;font-weight:700">\n\n输出要求：只输出HTML片段，从<section>或<div>开始，不含<!DOCTYPE>/<html>/<body>，所有样式内联，不输出说明文字，不用markdown代码块包裹。`,
  },
];

export const SAMPLE_TEXT = `人工智能正在重塑内容创作行业\n\n近年来，以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。无论是新闻撰写、营销文案，还是知识科普，AI 都在扮演越来越重要的角色。\n\n一、创作效率的飞跃\n\n传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 1/10。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 300%，人力成本下降了 40%。\n\n二、内容质量的新挑战\n\n然而，效率的提升并非没有代价。AI 生成内容在深度洞察、情感共鸣和独特视角方面仍与优秀人类创作者存在差距。读者逐渐具备辨别"AI味"内容的能力，内容同质化问题日益突出。\n\n真正的竞争力，在于将 AI 作为工具，而非替代人的思考。\n\n三、未来的创作范式\n\n业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。创作者的价值不在于产出速度，而在于独特的观点、真实的经历和与读者的情感连接。\n\n在未来，懂得驾驭 AI 工具的创作者，将拥有远超以往的创作能力和竞争优势。`;

export const SAMPLE_PREVIEWS: Record<string, string> = {
  minimal: `<div style="width:100%;max-width:677px;margin:0 auto;padding:32px 16px;background:#ffffff;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei','WenQuanYi Micro Hei',sans-serif">\n  <h1 style="font-size:22px;font-weight:700;color:#111;line-height:1.5;margin:0 0 12px;padding-bottom:12px;border-bottom:2px solid #111">人工智能正在重塑内容创作行业</h1>\n  <p style="font-size:14px;line-height:1.9;color:#333;margin-bottom:24px">以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。无论是新闻撰写、营销文案，还是知识科普，AI 都在扮演越来越重要的角色。</p>\n  <h2 style="font-size:18px;font-weight:600;color:#111;margin:32px 0 16px"><span style="color:#333;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>一、创作效率的飞跃</h2>\n  <p style="font-size:14px;line-height:1.9;color:#333;margin-bottom:24px">传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 <strong style="color:#111;font-weight:600">1/10</strong>。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 300%，人力成本下降了 40%。</p>\n  <div style="border-left:4px solid #333;padding:14px 18px;background:#f5f5f5;color:#333;font-size:14px;line-height:1.8;margin:24px 0">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</div>\n  <h2 style="font-size:18px;font-weight:600;color:#111;margin:32px 0 16px"><span style="color:#333;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>二、内容质量的新挑战</h2>\n  <p style="font-size:14px;line-height:1.9;color:#333;margin-bottom:24px">然而，效率的提升并非没有代价。AI 生成内容在深度洞察、情感共鸣和独特视角方面仍与优秀人类创作者存在差距。读者逐渐具备辨别"AI味"内容的能力，内容同质化问题日益突出。</p>\n  <h2 style="font-size:18px;font-weight:600;color:#111;margin:32px 0 16px"><span style="color:#333;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>三、未来的创作范式</h2>\n  <p style="font-size:14px;line-height:1.9;color:#333;margin-bottom:24px">业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。在未来，懂得驾驭 AI 工具的创作者，将拥有远超以往的创作能力和竞争优势。</p>\n</div>`,

  magazine: `<div style="width:100%;max-width:677px;margin:0 auto;padding:36px 16px;background:#fafaf8;box-sizing:border-box;font-family:'PingFang SC','STSong','SimSun',serif">\n  <div style="width:36px;height:3px;background:#c8a96e;margin:0 0 18px"></div>\n  <h1 style="font-size:24px;font-weight:700;color:#1a1a1a;line-height:1.45;letter-spacing:-0.3px;margin-bottom:14px">人工智能正在重塑内容创作行业</h1>\n  <p style="font-size:14px;color:#888;line-height:1.85;padding:14px 16px;border-left:3px solid #c8a96e;margin-bottom:28px;background:#fffef9">近年来，以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。</p>\n  <h2 style="font-size:18px;font-weight:700;color:#1a1a1a;margin:32px 0 16px">\n    <span style="display:inline-block;width:7px;height:7px;background:#c8a96e;margin-right:9px;border-radius:1px;vertical-align:middle"></span>一、创作效率的飞跃\n  </h2>\n  <p style="font-size:14px;line-height:2.0;color:#2d2d2d;margin-bottom:24px">传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 <span style="color:#c8a96e;font-weight:600">1/10</span>。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 <span style="color:#c8a96e;font-weight:600">300%</span>，人力成本下降了 <span style="color:#c8a96e;font-weight:600">40%</span>。</p>\n  <div style="background:#fff9ee;border-left:4px solid #c8a96e;padding:16px 20px;font-size:14px;color:#5a3a00;line-height:1.9;margin:24px 0">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</div>\n  <h2 style="font-size:18px;font-weight:700;color:#1a1a1a;margin:32px 0 16px">\n    <span style="display:inline-block;width:7px;height:7px;background:#c8a96e;margin-right:9px;border-radius:1px;vertical-align:middle"></span>三、未来的创作范式\n  </h2>\n  <p style="font-size:14px;line-height:2.0;color:#2d2d2d;margin-bottom:24px">业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。在未来，懂得驾驭 AI 工具的创作者，将拥有远超以往的竞争优势。</p>\n  <div style="margin-top:36px;padding-top:16px;border-top:1px solid #e8e0d0;font-size:14px;color:#999;text-align:right">— 内容创作观察</div>\n</div>`,

  xiaohongshu: `<div style="width:100%;max-width:677px;margin:0 auto;padding:20px 16px;background:#fff9f0;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB',sans-serif">\n  <div style="background:#fff;border-radius:16px;padding:20px 18px;margin-bottom:16px;text-align:center;box-shadow:0 2px 12px rgba(255,71,87,0.08)">\n    <h1 style="font-size:22px;font-weight:700;color:#ff4757;line-height:1.5;margin-bottom:6px">🤖 AI 正在重塑内容创作行业！</h1>\n    <p style="font-size:14px;color:#aaa;line-height:1.7;margin:0">干货满满，建议收藏 ⭐️</p>\n  </div>\n  <div style="background:#fff;border-radius:12px;padding:18px 16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(0,0,0,0.05)">\n    <h2 style="font-size:17px;font-weight:600;color:#ff4757;margin-bottom:12px">⚡️ 创作效率飞跃</h2>\n    <p style="font-size:14px;line-height:1.85;color:#555;margin-bottom:10px">借助 AI 工具，创作过程被压缩至原来的 <span style="background:#fff0f1;color:#ff4757;padding:2px 7px;border-radius:4px;font-weight:500">1/10</span>！日均产出提升 300%，人力成本下降 40%。</p>\n    <div style="background:#fff7e6;border-radius:10px;padding:12px 16px;font-size:14px;color:#d97706;line-height:1.8">💡 某头部自媒体团队实测数据，真实有效！</div>\n  </div>\n  <div style="background:#fff;border-radius:12px;padding:18px 16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(0,0,0,0.05)">\n    <h2 style="font-size:17px;font-weight:600;color:#ff4757;margin-bottom:12px">🤔 但质量是新挑战</h2>\n    <p style="font-size:14px;line-height:1.85;color:#555;margin:0">AI 内容在深度洞察和情感共鸣上仍有差距，读者越来越能辨别 <span style="background:#fff0f1;color:#ff4757;padding:2px 7px;border-radius:4px;font-weight:500">"AI味"内容</span>，同质化问题突出。</p>\n  </div>\n  <div style="background:#fff;border-radius:12px;padding:18px 16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(0,0,0,0.05)">\n    <h2 style="font-size:17px;font-weight:600;color:#ff4757;margin-bottom:12px">🚀 未来的创作范式</h2>\n    <p style="font-size:14px;line-height:1.85;color:#555;margin:0">「人机协作」模式正成为行业共识。懂得驾驭 AI 的创作者，将拥有远超以往的竞争优势。</p>\n  </div>\n  <div style="text-align:center;background:#fff;border-radius:12px;padding:18px;font-size:14px;color:#ff4757;font-weight:500;box-shadow:0 2px 10px rgba(0,0,0,0.05)">👇 你觉得 AI 会取代内容创作者吗？评论区聊聊！</div>\n</div>`,

  bytedance: `<div style="width:100%;max-width:677px;margin:0 auto;padding:24px 16px;background:#ffffff;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">\n  <div style="border:1px solid #E4E6EB;border-top:3px solid #1664FF;border-radius:0 0 8px 8px;padding:16px 20px;margin-bottom:28px">\n    <h1 style="font-size:22px;font-weight:700;color:#1D2129;line-height:1.5;margin:0 0 6px">人工智能正在重塑内容创作行业</h1>\n    <p style="font-size:14px;color:#86909C;line-height:1.75;margin:0">以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。</p>\n  </div>\n  <h2 style="font-size:18px;font-weight:600;color:#1D2129;margin:32px 0 16px;line-height:1.5"><span style="color:#1664FF;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>一、创作效率的飞跃</h2>\n  <p style="font-size:14px;line-height:1.9;color:#4E5969;margin-bottom:24px">传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 <span style="color:#1664FF;font-weight:600">1/10</span>。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 <span style="color:#1664FF;font-weight:600">300%</span>，人力成本下降了 <span style="color:#1664FF;font-weight:600">40%</span>。</p>\n  <div style="border-left:3px solid #1664FF;padding:14px 18px;background:#F7F8FA;font-size:14px;color:#1D2129;line-height:1.9;margin:20px 0">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</div>\n  <h2 style="font-size:18px;font-weight:600;color:#1D2129;margin:32px 0 16px;line-height:1.5"><span style="color:#1664FF;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>三、未来的创作范式</h2>\n  <p style="font-size:14px;line-height:1.9;color:#4E5969;margin-bottom:20px">业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。在未来，懂得驾驭 AI 工具的创作者，将拥有远超以往的竞争优势。</p>\n  <div style="border-top:2px solid #1664FF;padding-top:16px;margin-top:28px;font-size:14px;color:#1D2129;line-height:1.85"><strong style="color:#1664FF">总结：</strong>内容创作的核心竞争力，从"产出速度"转向"独特视角与情感连接"。</div>\n</div>`,

  researchclass: `<div style="width:100%;max-width:677px;margin:0 auto;padding:22px 16px 30px;background-color:#eef6ff;box-sizing:border-box;font-family:PingFang SC,Microsoft YaHei,sans-serif">
  <section style="background-color:#e8f3ff;border-top:8px solid #245da6;border-bottom:2px solid #245da6;padding:28px 18px;margin:0 0 24px;text-align:center">
    <p style="font-size:12px;color:#245da6;font-weight:700;margin:0 0 10px;letter-spacing:0.04em">--TEACH WITH DEPTH--</p>
    <h1 style="font-size:24px;font-weight:800;color:#245da6;line-height:1.45;margin:0 0 12px">研思践悟砺课堂<br/>精研学科厚素养</h1>
    <span style="display:inline-block;background-color:#6da4de;color:#fff;border:1px solid #f7bd69;border-bottom:3px solid #f7bd69;padding:4px 12px;font-size:14px;font-weight:700">秀米米校园专研教学研讨活动</span>
  </section>

  <section style="background-color:#f7fbff;border-top:2px solid #245da6;border-bottom:2px solid #245da6;padding:16px 14px;margin:20px 0;font-size:14px;line-height:1.9;color:#3f4650;text-align:justify">研以促教，创意送出，课堂焕发勃勃生机；学以启智，自主探究，学子收获累累硕果。从知识汲取到能力转化，综合素养实现质的飞跃。</section>

  <p style="text-align:center;margin:34px 0 22px;line-height:1.6"><span style="display:inline-block;background-color:#cfe4ff;color:#245da6;border-radius:50%;width:48px;height:48px;line-height:48px;text-align:center;font-size:18px;font-weight:800;margin:0 auto 8px">01</span><br/><span style="display:inline-block;background-color:#245da6;color:#fff;border-radius:22px;padding:7px 28px;font-size:18px;font-weight:800;border-bottom:3px dotted #245da6">研思践悟　砺志课堂</span></p>

  <section style="background-color:#ffffff;border:2px solid #245da6;padding:20px 16px;margin:18px 0 28px">
    <p style="margin:0 0 14px;line-height:1.8"><span style="display:inline-block;background-color:#ffc678;color:#fff;border:1px solid #245da6;border-radius:50%;width:34px;height:34px;line-height:34px;text-align:center;font-size:18px;font-weight:800;margin-right:0">1</span><span style="display:inline-block;background-color:#ffb269;color:#fff;border:1px solid #c47f36;padding:5px 12px;font-size:16px;font-weight:800;vertical-align:middle">边研边悟，课堂更活</span><span style="display:inline-block;width:80px;border-top:1px solid #ffb269;vertical-align:middle;margin-left:8px"></span></p>
    <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0 0 18px;text-align:justify">研以促教，创意送出，课堂焕发勃勃生机；学以启智，自主探究，学子收获累累硕果。从知识汲取到能力转化，综合素养实现质的飞跃。</p>
    <p style="margin:0 0 14px;line-height:1.8"><span style="display:inline-block;background-color:#ffc678;color:#fff;border:1px solid #245da6;border-radius:50%;width:34px;height:34px;line-height:34px;text-align:center;font-size:18px;font-weight:800;margin-right:0">2</span><span style="display:inline-block;background-color:#ffb269;color:#fff;border:1px solid #c47f36;padding:5px 12px;font-size:16px;font-weight:800;vertical-align:middle">边研边悟，课堂更活</span><span style="display:inline-block;width:80px;border-top:1px solid #ffb269;vertical-align:middle;margin-left:8px"></span></p>
    <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0;text-align:justify">在一次次讨论、实践与复盘中，教师聚焦课堂真实问题，让教学研究回到学生成长与课堂现场。</p>
  </section>

  <p style="text-align:center;margin:34px 0 22px;line-height:1.6"><span style="display:inline-block;background-color:#cfe4ff;color:#245da6;border-radius:50%;width:48px;height:48px;line-height:48px;text-align:center;font-size:18px;font-weight:800;margin:0 auto 8px">02</span><br/><span style="display:inline-block;background-color:#245da6;color:#fff;border-radius:22px;padding:7px 28px;font-size:18px;font-weight:800;border-bottom:3px dotted #245da6">研思践悟　砺志课堂</span></p>
  <section style="background-color:#ffffff;border:2px solid #245da6;padding:20px 16px;margin:18px 0 28px">
    <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0 0 10px"><span style="color:#245da6;font-weight:800">●</span> 主题聚焦真实课堂，问题来自一线实践。</p>
    <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0 0 10px"><span style="color:#245da6;font-weight:800">●</span> 过程强调共研共创，促进教师专业成长。</p>
    <p style="font-size:14px;line-height:1.9;color:#3f4650;margin:0"><span style="color:#245da6;font-weight:800">●</span> 成果回到学生发展，推动素养落地。</p>
  </section>
</div>`,

  claude: `<div style="width:100%;max-width:677px;margin:0 auto;padding:20px 16px;background:#faf9f7;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">\n  <div style="border:1px solid #ede9e2;border-top:3px solid #c96442;border-radius:0 0 10px 10px;padding:24px 20px;margin-bottom:20px">\n    <h1 style="font-size:22px;font-weight:700;color:#1c1917;line-height:1.5;margin-bottom:10px">人工智能正在重塑内容创作行业</h1>\n    <p style="font-size:14px;color:#78716c;line-height:1.9;padding-top:12px;border-top:1px solid #ede9e2;margin:0">以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。</p>\n  </div>\n  <h2 style="font-size:18px;font-weight:600;color:#1c1917;margin:24px 0 16px;line-height:1.5"><span style="color:#c96442;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>一、创作效率的飞跃</h2>\n  <p style="font-size:14px;line-height:1.9;color:#44403c;margin-bottom:24px">传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 <strong style="color:#1c1917;font-weight:600">1/10</strong>。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 300%，人力成本下降了 40%。</p>\n  <div style="border-left:4px solid #c96442;padding:14px 20px;font-size:14px;color:#57534e;line-height:1.9;margin:24px 0;font-style:italic">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</div>\n  <h2 style="font-size:18px;font-weight:600;color:#1c1917;margin:32px 0 16px;line-height:1.5"><span style="color:#c96442;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>三、未来的创作范式</h2>\n  <p style="font-size:14px;line-height:1.9;color:#44403c;margin-bottom:20px">业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。在未来，懂得驾驭 AI 工具的创作者，将拥有远超以往的创作能力和竞争优势。</p>\n  <div style="border-top:1px solid #ede9e2;padding-top:20px;margin-top:32px;font-size:14px;color:#44403c;line-height:1.9"><span style="color:#c96442;font-weight:600">✦ </span><strong style="color:#1c1917">结语：</strong>内容创作的核心竞争力，从"产出速度"转向"独特视角与情感连接"。懂得驾驭 AI 的创作者，将拥有远超以往的优势。</div>\n</div>`,

  tech: `<div style="width:100%;max-width:677px;margin:0 auto;background:#f8fafc;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">\n  <div style="background:#0f172a;padding:32px 20px;border-radius:0 0 14px 14px;margin-bottom:24px">\n    <h1 style="font-size:22px;font-weight:700;color:#fff;line-height:1.5;margin-bottom:10px">人工智能正在重塑内容创作行业</h1>\n    <p style="font-size:14px;color:#94a3b8;line-height:1.8;margin:0">生成式 AI 深刻改变创作效率与方式，「人机协作」成为新范式</p>\n  </div>\n  <div style="padding:0 16px 32px">\n    <h2 style="font-size:18px;font-weight:600;color:#0f172a;margin:32px 0 16px;line-height:1.5"><span style="color:#3b82f6;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>创作效率的飞跃</h2>\n    <p style="font-size:14px;line-height:1.9;color:#374151;margin-bottom:24px">借助 AI 工具，创作流程被压缩至原来的 <code style="background:#1e293b;color:#7dd3fc;padding:2px 7px;border-radius:4px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">1/10</code>。某头部自媒体团队引入后，日均产出量提升 <code style="background:#1e293b;color:#7dd3fc;padding:2px 7px;border-radius:4px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">300%</code>，成本下降 <code style="background:#1e293b;color:#7dd3fc;padding:2px 7px;border-radius:4px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">40%</code>。</p>\n    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:14px 18px;font-size:14px;color:#1e40af;line-height:1.8;margin:20px 0">📌 核心结论：效率提升显著，但质量把控仍需人工介入。</div>\n    <h2 style="font-size:18px;font-weight:600;color:#0f172a;margin:32px 0 16px;line-height:1.5"><span style="color:#3b82f6;margin-right:8px;font-size:20px;line-height:1;vertical-align:middle">▌</span>未来的创作范式</h2>\n    <p style="font-size:14px;line-height:1.9;color:#374151;margin-bottom:24px">「人机协作」模式正在成为行业共识——<code style="background:#1e293b;color:#7dd3fc;padding:2px 7px;border-radius:4px;font-size:14px;font-family:Menlo,Monaco,Consolas,monospace">AI</code> 负责效率，人负责深度与创意。懂得驾驭 AI 的创作者，将拥有远超以往的竞争优势。</p>\n    <div style="background:#0f172a;color:#e2e8f0;border-radius:12px;padding:18px 20px;margin-top:28px;font-size:14px;line-height:1.85">📋 <strong>小结：</strong>内容创作的核心竞争力，从"产出速度"转向"独特视角与情感连接"。</div>\n  </div>\n</div>`,

  blueai: `<div style="width:100%;max-width:677px;margin:0 auto;padding:24px 16px 28px;background-color:#eaf7ff;box-sizing:border-box;font-family:PingFang SC,Hiragino Sans GB,Microsoft YaHei,sans-serif">
  <div style="background-color:#cfeeff;padding:24px 20px;margin:0 0 22px;border-left:6px solid #0b7ec3;border-bottom:3px solid #7fc7ee">
    <p style="font-size:15px;color:#168bd1;font-weight:700;margin:0 0 6px">2026 数字启征程</p>
    <p style="font-size:12px;color:#2f75ad;line-height:1.6;margin:0">INTELLIGENTLY CONNECT ALL WORLDS</p>
    <h1 style="font-size:25px;font-weight:800;color:#07508f;line-height:1.35;margin:8px 0">赋能行业，智联万象</h1>
    <span style="display:inline-block;background-color:#168bd1;color:#fff;padding:5px 12px;margin-top:10px;font-size:14px;font-weight:700;border-bottom:4px solid #f6c433">破局先科创，致远靠智能</span>
  </div>

  <section style="background-color:#f5fbff;border-left:6px solid #168bd1;border-top:2px solid #7fc7ee;padding:16px 14px;margin:18px 0 26px">
    <p style="text-align:center;margin:0 0 14px;font-size:16px;color:#0968ad;font-weight:800">——  ● 内容简要 ●  ——</p>
    <p style="font-size:14px;line-height:1.95;color:#374151;margin:0">科技是国家强盛之基，创新是民族进步之魂。回望时代征程，科技发展始终是推动社会进步、改善人民生活、引领未来方向的强大动力。</p>
  </section>

  <p style="margin:28px 0 14px;line-height:1.6;white-space:nowrap"><span style="display:inline-block;background-color:#0878bd;color:#fff;font-size:18px;font-weight:800;font-style:italic;text-align:center;padding:6px 14px;border-radius:6px;margin-right:4px">01</span><span style="display:inline-block;background-color:#bfe4f8;color:#07508f;font-size:18px;font-weight:800;font-style:italic;padding:6px 18px;border-left:4px solid #48aee2;max-width:72%;vertical-align:middle;white-space:normal">新技迭代，创见非凡</span></p>

  <section style="background-color:#f7fcff;border-left:6px solid #9bd4f5;border-top:2px solid #c8e9fb;padding:18px 16px;margin:14px 0 22px">
    <div style="height:168px;background-color:#bde4fa;border:6px solid #ffffff;box-sizing:border-box;margin:0 0 18px;text-align:center;color:#0b7ec3;line-height:156px;font-size:14px">图片占位 / 封面图</div>
    <p style="font-size:14px;line-height:1.95;color:#374151;margin:0 0 18px;text-align:justify">科技是国家强盛之基，创新是民族进步之魂。回望时代征程，科技发展始终是推动社会进步、改善人民生活、引领未来方向的强大动力。</p>
    <p style="margin:18px 0 12px;padding:5px 0"><span style="display:inline-block;background-color:#0a68b7;color:#fff;text-align:center;font-size:13px;font-weight:800;padding:2px 8px;margin-right:8px">1</span><strong style="font-size:15px;color:#07508f;line-height:1.5;border-bottom:2px solid #7fc7ee;padding-bottom:3px">宏观战略与生态布局类</strong></p>
    <p style="border-left:1px dashed #78bdec;margin:0 0 20px 12px;padding:10px 0 0 22px;font-size:14px;line-height:1.95;color:#5b6672">科技发展始终是推动社会进步的重要力量。以智能化手段重塑产业协同，让创新成果转化为高质量发展的确定性。</p>
    <p style="margin:18px 0 12px;padding:5px 0"><span style="display:inline-block;background-color:#0a68b7;color:#fff;text-align:center;font-size:13px;font-weight:800;padding:2px 8px;margin-right:8px">2</span><strong style="font-size:15px;color:#07508f;line-height:1.5;border-bottom:2px solid #7fc7ee;padding-bottom:3px">科创开新局</strong></p>
    <p style="border-left:1px dashed #78bdec;margin:0 0 4px 12px;padding:10px 0 0 22px;font-size:14px;line-height:1.95;color:#5b6672">不同需求总有适合你的赛道，智能工具正在帮助团队更快完成学习、传播与业务复盘。</p>
  </section>

  <div style="margin:24px 0 12px;padding:0 0 8px 12px;border-left:6px solid #168bd1;border-bottom:2px solid #41a9e4"><strong style="font-size:17px;color:#2f3338">科创开新局</strong><span style="font-size:12px;color:#85a7d2;margin-left:10px">SMART LINKS EVERYTHING</span><p style="font-size:12px;color:#86a8cd;margin:4px 0 0">不同需求总有适合你的赛道</p></div>
  <p style="font-size:14px;line-height:1.95;color:#374151;margin:0 0 18px;text-align:justify">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。创作者的价值不在于产出速度，而在于独特的观点、真实的经历和与读者的情感连接。</p>
  <section style="background-color:#f8fcff;border-left:6px solid #168bd1;border-top:2px solid #c8e9fb;padding:16px 18px;margin:18px 0;color:#374151;line-height:1.85">
    <p style="margin:0 0 10px;color:#3b3f46;font-weight:800">▶ 聚焦发展 赋能增长</p>
    <p style="margin:0;font-size:14px"><span style="display:inline-block;width:48%">● 深耕专业领域</span><span style="display:inline-block;width:48%">● 加强跨岗位学习</span><span style="display:inline-block;width:96%;margin-top:8px">● 赋能千行业，智联万象新</span></p>
  </section>
</div>`,

  green: `<div style="width:100%;max-width:677px;margin:0 auto;padding:20px 16px;background:#f2f8f4;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">
  <div style="background:#fff;border-radius:14px;padding:22px 18px;margin-bottom:16px;border-top:4px solid #1a5c3a">
    <h1 style="font-size:22px;font-weight:700;color:#1a5c3a;line-height:1.5;margin:0 0 10px">人工智能正在重塑内容创作行业</h1>
    <p style="font-size:14px;color:#5a7a64;line-height:1.85;margin:0">以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。</p>
  </div>
  <div style="background:#fff;border-radius:14px;padding:20px 18px;margin-bottom:16px;border:1px solid #c8e6d0">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <span style="background:#1a5c3a;color:#fff;font-size:14px;font-weight:700;padding:5px 11px;border-radius:6px;flex-shrink:0">01</span>
      <span style="color:#8cc63f;font-weight:900;font-size:18px">❯❯</span>
      <span style="font-size:18px;font-weight:700;color:#1a5c3a;font-style:italic">筑牢产业硬根基</span>
    </div>
    <p style="font-size:14px;line-height:1.9;color:#333;margin:0 0 12px">核心技术是新能源产业发展的立身之本。持续的技术突破发展瓶颈，大幅提升我国新能源产业的全球竞争力与自主可控能力。</p>
    <div style="height:3px;background:#8cc63f;border-radius:2px;width:48px;margin:4px 0 0 auto"></div>
  </div>
  <div style="background:#fff;border-radius:14px;padding:20px 18px;margin-bottom:16px;border:1px solid #c8e6d0">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <span style="background:#1a5c3a;color:#fff;font-size:14px;font-weight:700;padding:5px 11px;border-radius:6px;flex-shrink:0">02</span>
      <span style="color:#8cc63f;font-weight:900;font-size:18px">❯❯</span>
      <span style="font-size:18px;font-weight:700;color:#1a5c3a;font-style:italic">打通发展快车道</span>
    </div>
    <p style="font-size:14px;line-height:1.9;color:#333;margin:0 0 12px">新能源发展绝非单一环节的突破。全链条协同发力才能破解发展堵点，构建安全高效、韧性十足的新能源产业生态。</p>
    <div style="height:3px;background:#8cc63f;border-radius:2px;width:48px;margin:4px 0 0 auto"></div>
  </div>
  <div style="background:#eef7f1;border-left:3px solid #1a5c3a;padding:14px 18px;font-size:14px;color:#1a5c3a;line-height:1.9;margin:14px 0;border-radius:0 8px 8px 0">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</div>
  <div style="background:#1a5c3a;border-radius:12px;padding:20px 18px;color:#fff;font-size:14px;line-height:1.85;margin-top:16px">
    <div style="font-size:14px;font-weight:700;margin-bottom:10px;color:#8cc63f">核心洞察</div>
    懂得驾驭 AI 工具的创作者，将拥有远超以往的创作能力和竞争优势。
  </div>
</div>`,

  editorial: `<div style="width:100%;max-width:677px;margin:0 auto;padding:24px 16px;background:#faf6ef;box-sizing:border-box;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif">\n  <!-- 顶部信息条 -->\n  <div style="padding-bottom:16px;margin-bottom:24px;border-bottom:2px solid #e5ddd0">\n    <div style="margin-bottom:14px">\n      <span style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.12em">FEATURE</span>\n      <span style="font-size:11px;color:#bbb;margin-left:12px;letter-spacing:0.05em">2026</span>\n    </div>\n    <p style="font-size:14px;color:#999;margin:0 0 8px;line-height:1.6">以结构驱动阅读，让内容更有层次</p>\n    <h1 style="font-size:24px;font-weight:700;color:#1a1a1a;line-height:1.4;margin:0 0 10px">人工智能正在重塑内容创作行业</h1>\n    <p style="font-size:14px;color:#666;line-height:1.8;margin:0">以大语言模型为代表的生成式 AI 技术迅猛发展，深刻改变了内容创作的方式与效率。</p>\n  </div>\n\n  <!-- 数据高亮卡 -->\n  <div style="display:flex;gap:12px;margin-bottom:24px">\n    <div style="flex:1;border:1px solid #e5ddd0;border-radius:4px;padding:14px 16px;background:#fff">\n      <span style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.08em;display:block;margin-bottom:6px">效率提升</span>\n      <span style="font-size:34px;font-weight:700;color:#1a1a1a;line-height:1;display:block">1/10</span>\n      <span style="font-size:13px;color:#888;margin-top:5px;display:block">原有创作时间</span>\n    </div>\n    <div style="flex:1;border:1px solid #e5ddd0;border-radius:4px;padding:14px 16px;background:#fff">\n      <span style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.08em;display:block;margin-bottom:6px">产出增长</span>\n      <span style="font-size:34px;font-weight:700;color:#1a1a1a;line-height:1;display:block">300%</span>\n      <span style="font-size:13px;color:#888;margin-top:5px;display:block">日均内容产出</span>\n    </div>\n  </div>\n\n  <!-- 章节标题 -->\n  <div style="margin:32px 0 16px;padding-bottom:12px;border-bottom:1px solid #e5ddd0">\n    <div><span style="font-size:40px;font-weight:700;color:#b5451b;line-height:1;margin-right:14px;vertical-align:middle">01</span><span style="font-size:18px;font-weight:600;color:#1a1a1a;vertical-align:middle">创作效率的飞跃</span></div>\n    <div style="font-size:11px;color:#bbb;letter-spacing:0.14em;margin-top:6px">EFFICIENCY · AI · CREATION</div>\n  </div>\n  <p style="font-size:14px;line-height:1.9;color:#3a3530;margin-bottom:20px">传统内容创作需要作者花费大量时间进行资料搜集、整理和写作。借助 AI 工具，这一过程被压缩至原来的 <code style="background:#f0ece4;color:#b5451b;padding:2px 6px;border-radius:3px;font-size:14px;font-family:Menlo,Monaco,monospace">1/10</code>。以某头部自媒体团队为例，引入 AI 辅助写作后，日均产出内容量提升了 300%，人力成本下降了 40%。</p>\n\n  <!-- 引导标注块 -->\n  <div style="margin:20px 0;display:flex;align-items:flex-start;gap:10px">\n    <span style="flex-shrink:0;background:#b5451b;color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:2px;letter-spacing:0.05em;margin-top:3px">引导</span>\n    <span style="font-size:14px;color:#1a1a1a;font-weight:600;line-height:1.7">真正的竞争力，在于将 AI 作为工具，而非替代人的思考。</span>\n  </div>\n\n  <!-- 章节标题 2 -->\n  <div style="margin:32px 0 16px;padding-bottom:12px;border-bottom:1px solid #e5ddd0">\n    <div><span style="font-size:40px;font-weight:700;color:#b5451b;line-height:1;margin-right:14px;vertical-align:middle">02</span><span style="font-size:18px;font-weight:600;color:#1a1a1a;vertical-align:middle">未来的创作范式</span></div>\n    <div style="font-size:11px;color:#bbb;letter-spacing:0.14em;margin-top:6px">COLLABORATION · DEPTH · VALUE</div>\n  </div>\n  <p style="font-size:14px;line-height:1.9;color:#3a3530;margin-bottom:24px">业界正在形成新的共识：最佳实践是「人机协作」模式——AI 负责效率，人负责深度。创作者的价值不在于产出速度，而在于独特的观点、真实的经历和与读者的情感连接。</p>\n\n  <!-- 观点强调块 -->\n  <div style="margin:28px 0;padding:18px 0 0;border-top:2px solid #b5451b">\n    <div style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.1em;margin-bottom:12px">观点强调</div>\n    <div style="font-size:20px;font-weight:700;color:#1a1a1a;line-height:1.55">懂得驾驭 AI 的创作者，将拥有远超以往的创作能力和竞争优势。</div>\n    <div style="font-size:13px;color:#aaa;margin-top:12px">— 内容创作行业观察</div>\n  </div>\n\n  <!-- 结论块 -->\n  <div style="background:#fff;border:1px solid #e5ddd0;border-top:3px solid #b5451b;border-radius:0 0 4px 4px;padding:16px 20px;margin:24px 0">\n    <span style="font-size:11px;color:#b5451b;font-weight:700;letter-spacing:0.08em;display:block;margin-bottom:8px">一句话结论</span>\n    <span style="font-size:14px;font-weight:600;color:#1a1a1a;line-height:1.65">先结构，再主题，排版会更稳——这才是 AI 辅助创作真正的价值所在。</span>\n  </div>\n</div>`,
};
