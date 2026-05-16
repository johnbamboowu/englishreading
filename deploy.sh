#!/bin/bash
# edu-site 部署脚本
# 用法: bash deploy.sh

set -e
cd "$(dirname "$0")"

echo "1. 构建 Next.js..."
rm -rf .next
npm run build

echo "2. 组装部署包..."
rm -rf fc-deploy
mkdir -p fc-deploy

# 复制 standalone 产物（server.js + node_modules）
cp -r .next/standalone/edu-site/* fc-deploy/

# 复制完整的 .next 构建产物
mkdir -p fc-deploy/.next
cp -r .next/static fc-deploy/.next/
cp -r .next/server fc-deploy/.next/
cp -r .next/build fc-deploy/.next/
cp .next/*.json fc-deploy/.next/

# 复制 public
cp -r public fc-deploy/

# 下载 Node.js 二进制（如果不存在）
if [ ! -f fc-deploy/node ]; then
  echo "3. 下载 Node.js 二进制..."
  curl -L "https://nodejs.org/dist/v20.19.0/node-v20.19.0-linux-x64.tar.xz" -o /tmp/node-deploy.tar.xz
  tar xf /tmp/node-deploy.tar.xz -C /tmp/ node-v20.19.0-linux-x64/bin/node --strip-components=2
  mv /tmp/node fc-deploy/node
  rm /tmp/node-deploy.tar.xz
fi

# 创建 bootstrap 脚本
cat > fc-deploy/bootstrap << 'BOOTSTRAP'
#!/bin/bash
chmod +x /code/node 2>/dev/null
exec /code/node /code/server.js
BOOTSTRAP

# 修复 server.js 中的 Windows 路径
sed -i 's|"outputFileTracingRoot":"C:\\\\Users\\\\johnb"|"outputFileTracingRoot":null|g' fc-deploy/server.js
sed -i 's|"turbopack":{"root":"C:\\\\Users\\\\johnb"}|"turbopack":{"root":null}|g' fc-deploy/server.js

echo "3. 部署包大小:"
du -sh fc-deploy/

echo "4. 部署到 FC..."
s deploy -y

echo "5. 验证..."
sleep 5
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" https://edu-site-ftcnnhdujj.cn-hangzhou.fcapp.run)
echo "HTTP 状态码: $HTTP_CODE"

if [ "$HTTP_CODE" = "200" ]; then
  echo "部署成功！"
else
  echo "部署可能有问题，请检查日志"
fi
