# EdgeOne Pages 免费部署

本项目已同时支持本地 Express 开发和腾讯云 EdgeOne Pages Functions。线上部署不需要常驻服务器或数据库。

## 1. 准备代码仓库

将项目推送到 GitHub。不要提交 `.env`、API Key 或其他真实凭据。

## 2. 创建 Pages 项目

1. 登录腾讯云 EdgeOne Pages。
2. 选择“导入 Git 仓库”，授权并选择本项目。
3. 框架选择 `Vite`。
4. 安装命令使用 `npm install`。
5. 构建命令使用 `npm run build`。
6. 输出目录填写 `dist`。
7. 根目录保持项目根目录。

`functions/` 目录中的文件会作为 Pages Functions 部署：

- `/api/format`：DeepSeek 排版。
- `/api/test-qwen`：测试阿里云百炼连接。
- `/api/analyze-style-image`：Qwen-VL 识别参考排版图。
- `/api/extract-url`：提取网页正文。
- `/api/proxy-image`：受限图片代理。
- `/healthz`：健康检查。

## 3. API Key 模式

推荐公开版本采用 BYOK：用户在浏览器中填写自己的 DeepSeek 和阿里云百炼 API Key。Key 只保存在当前浏览器会话，并通过 HTTPS 请求头传给函数。

如只用于个人，可在 EdgeOne 项目环境变量中配置：

```text
DEEPSEEK_API_KEY=你的 DeepSeek Key
QWEN_API_KEY=你的阿里云百炼 Key
```

公开网站不建议配置平台统一 Key，否则可能被恶意消耗。

## 4. 部署后检查

访问：

```text
https://你的免费域名/healthz
```

预期返回：

```json
{"ok":true,"service":"typoai-wechat-formatter"}
```

然后依次测试：文本排版、网页提取、图片粘贴、Qwen-VL 自定义样式、复制到微信公众号编辑器。

## 5. 免费版本建议

- 第一版使用 EdgeOne 自动提供的免费域名。
- 在 EdgeOne 控制台为 `/api/*` 配置访问频率限制。
- 不启用未接入前端的微信公众号草稿同步接口。
- 定期查看 Functions 请求量与流量用量。
