# TypoAI WeChat Formatter

一个可本地运行、也可免费部署到 EdgeOne Pages 的微信公众号排版工具。粘贴文章内容后，可以选择内置排版样式，或上传参考排版截图生成一个自定义样式，再由 AI 输出适合复制到公众号编辑器的 HTML 排版。

## 功能

- 粘贴文章正文或 URL 提取正文
- 多种内置公众号排版样式
- 上传参考排版图，使用阿里云百炼 Qwen-VL 提炼自定义样式
- 使用 DeepSeek 生成排版 HTML
- 复制排版内容后粘贴到微信公众号编辑器
- 桌面/手机预览切换
- API Key 仅保存在当前浏览器会话，自定义样式保存在浏览器本地

## 环境要求

- Node.js 18 或更高版本
- npm

检查版本：

```bash
node -v
npm -v
```

## 下载并运行

```bash
git clone https://github.com/alei413/TypoAI-WeChat-Formatter.git
cd TypoAI-WeChat-Formatter
npm install
npm run dev
```

启动后在浏览器打开：

```text
http://localhost:5174
```

如果 5174 端口被占用，可以换一个端口：

```bash
PORT=5175 npm run dev
```

然后打开：

```text
http://localhost:5175
```

## API Key 配置

### DeepSeek API Key

用于生成最终排版 HTML。

方式一：在应用右上角设置里填写 `DeepSeek API Key`。

方式二：在 Terminal 启动时传入环境变量：

```bash
DEEPSEEK_API_KEY=你的_key npm run dev
```

### 阿里云百炼 API Key

用于“自定义样式”里的参考图识别和风格提炼，默认模型为 `qwen-vl-plus`。

方式一：点击“自定义样式”，在弹窗里填写阿里云百炼 API Key，然后点击“测试连接”。

方式二：在 Terminal 启动时传入环境变量：

```bash
QWEN_API_KEY=你的_key npm run dev
```

两个 Key 可以同时传入：

```bash
DEEPSEEK_API_KEY=你的_deepseek_key QWEN_API_KEY=你的_qwen_key npm run dev
```

## 生产模式运行

```bash
npm run build
NODE_ENV=production npm run dev
```

或者直接：

```bash
npm run start
```

## 使用流程

1. 在左侧输入框粘贴文章内容。
2. 选择一个排版样式。
3. 点击“一键美化排版”。
4. 在右侧预览结果。
5. 点击“复制排版内容”。
6. 粘贴到微信公众号编辑器。

## 自定义样式

1. 点击“自定义样式”。
2. 上传一张参考排版截图。
3. 填写阿里云百炼 API Key。
4. 点击“测试连接”确认 Key 可用。
5. 点击“提炼并保存自定义样式”。
6. 返回主界面后选择“自定义样式”生成排版。

当前版本每个浏览器只保存 1 个自定义模板，保存位置是浏览器 `localStorage`。

## 常见问题

### 提示没有 DeepSeek API Key

说明生成排版时没有可用的 DeepSeek Key。请在设置里填写，或用环境变量启动。

### Qwen-VL 测试连接失败

检查：

- API Key 是否正确
- 阿里云百炼服务是否已开通
- Key 所属地域是否支持兼容模式接口
- Key 是否有 `qwen-vl-plus` 模型权限

### 复制到公众号后部分样式丢失

微信公众号编辑器会清洗部分 CSS。项目已尽量使用 inline style 和微信兼容写法，但复杂渐变、阴影、定位、特殊字体等效果仍可能被平台移除。建议自定义样式参考图尽量选择结构清晰、边框/色块/文字层次明显的排版。

## 项目结构

```text
server.ts                  Express + Vite 服务和 AI API 代理
shared/api-handlers.ts     本地服务与 Edge Functions 共用的 API 实现
functions/                 EdgeOne Pages Functions 路由
src/App.tsx                主应用
src/data/templates.ts      内置排版模板 prompt
src/components/            弹窗、工具按钮和样式选择组件
```

## 注意

不要把真实 API Key 提交到 GitHub。项目已忽略 `.env` 文件，如果需要本地环境变量，可以复制 `.env.example` 为 `.env` 后自行填写。

## 免费在线部署

项目已适配腾讯云 EdgeOne Pages 免费方案。构建命令为 `npm run build`，输出目录为 `dist`，详细步骤见 [DEPLOY_EDGEONE.md](./DEPLOY_EDGEONE.md)。
