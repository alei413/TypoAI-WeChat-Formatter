#!/bin/bash
cd "$(dirname "$0")"

echo "================================================"
echo "  TypoAI 微信排版工具"
echo "================================================"

# 检查 Node.js
if ! command -v node &> /dev/null; then
  echo ""
  echo "❌ 未检测到 Node.js，请先安装："
  echo "   https://nodejs.org  下载 LTS 版本"
  echo ""
  read -p "按回车键退出..."
  exit 1
fi

echo ""
echo "▶ 正在安装依赖（首次运行需要约1分钟）..."
npm install --silent

echo "▶ 正在构建..."
npm run build --silent

echo ""
echo "✅ 启动成功！正在打开浏览器..."
echo "   地址：http://localhost:5174"
echo ""
echo "（关闭此窗口即可停止服务）"
echo "================================================"

# 延迟2秒后自动打开浏览器
sleep 2 && open "http://localhost:5174" &

NODE_ENV=production tsx server.ts
