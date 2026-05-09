# 部署与运维文档

本文档记录「夜晚人格空间」在服务器上的部署方式，方便后续迁移到生产环境。

## 1. 服务器信息

```text
IP: 47.86.225.135
用户: root
项目目录: /root/workspace/ai-space
运行端口: 80
Node.js: v20.20.2
npm: 10.8.2
```

当前访问地址：

```text
http://47.86.225.135/
```

## 2. 目录规范

项目根目录：

```bash
/root/workspace/ai-space
```

systemd 服务文件：

```bash
/etc/systemd/system/night-persona-space.service
```

日志文件：

```bash
/root/workspace/ai-space/app.log
```

## 3. 当前运行方式

当前应用使用：

```text
Vue 3 + Vite -> npm run build -> dist/ -> Node.js static server
Node.js /api/chat -> DeepSeek API
```

入口文件：

```bash
/root/workspace/ai-space/server.js
```

前端源码目录：

```bash
/root/workspace/ai-space/src
```

生产静态文件目录：

```bash
/root/workspace/ai-space/dist
```

systemd 服务名：

```bash
night-persona-space
```

## 4. 首次部署步骤

### 4.1 创建项目目录

```bash
mkdir -p /root/workspace/ai-space
cd /root/workspace/ai-space
```

### 4.2 上传项目文件

```bash
scp -r package.json vite.config.js index.html server.js src deploy README.md DEPLOYMENT.md PRODUCTION_TODO.md Night-Persona-Space-PRD.md root@47.86.225.135:/root/workspace/ai-space/
```

如果本地有 `package-lock.json`，也一起上传：

```bash
scp package-lock.json root@47.86.225.135:/root/workspace/ai-space/
```

### 4.3 安装依赖并构建

```bash
cd /root/workspace/ai-space
npm install
npm run build
```

### 4.4 安装 systemd 服务

```bash
cp /root/workspace/ai-space/deploy/night-persona-space.service /etc/systemd/system/night-persona-space.service
systemctl daemon-reload
systemctl enable --now night-persona-space
```

### 4.5 验证服务

```bash
systemctl status night-persona-space
curl -I http://127.0.0.1/
curl -I http://47.86.225.135/
```

## 5. 日常发布流程

### 5.1 上传代码

```bash
scp -r package.json vite.config.js index.html server.js src deploy README.md DEPLOYMENT.md PRODUCTION_TODO.md Night-Persona-Space-PRD.md root@47.86.225.135:/root/workspace/ai-space/
```

### 5.2 构建生产包

```bash
ssh root@47.86.225.135 "cd /root/workspace/ai-space && npm install && npm run build"
```

### 5.3 重启服务

```bash
ssh root@47.86.225.135 "systemctl restart night-persona-space"
```

### 5.4 查看状态

```bash
ssh root@47.86.225.135 "systemctl status night-persona-space --no-pager -l"
```

### 5.5 查看日志

```bash
ssh root@47.86.225.135 "tail -n 100 /root/workspace/ai-space/app.log"
```

## 6. systemd 服务

服务文件：

```text
/etc/systemd/system/night-persona-space.service
```

当前配置：

```ini
[Unit]
Description=Night Persona Space H5 service
After=network.target

[Service]
Type=simple
WorkingDirectory=/root/workspace/ai-space
Environment=PORT=80
ExecStart=/usr/bin/node /root/workspace/ai-space/server.js
Restart=always
RestartSec=3
StandardOutput=append:/root/workspace/ai-space/app.log
StandardError=append:/root/workspace/ai-space/app.log

[Install]
WantedBy=multi-user.target
```

## 7. 端口说明

当前 Node.js 直接监听 80 端口，并读取 `dist/`。

MVP 阶段这样最简单。

生产环境建议改成：

```text
用户
↓
HTTPS / Nginx
↓
127.0.0.1:3000 Node.js
↓
dist/ + API
```

## 8. 后续接入 AI API

当前已经接入 DeepSeek API，调用路径：

```text
Vue 前端
↓
POST /api/chat
↓
Node.js server.js
↓
DeepSeek /chat/completions
```

环境变量文件：

```text
/etc/systemd/system/night-persona-space.service.d/deepseek.conf
```

该文件不放入项目目录，不上传到仓库。

如果后续更换 API key 或模型，需要：

```bash
vim /etc/systemd/system/night-persona-space.service.d/deepseek.conf
systemctl daemon-reload
systemctl restart night-persona-space
```

注意：

- API key 只放服务端环境变量
- 前端只请求自己的后端
- 后端再请求外部大模型

systemd 示例：

```ini
Environment=DEEPSEEK_API_KEY=replace_with_real_key
Environment=DEEPSEEK_BASE_URL=https://api.deepseek.com
Environment=DEEPSEEK_MODEL=deepseek-v4-flash
```

接口验证：

```bash
curl -s -X POST http://127.0.0.1/api/chat \
  -H 'Content-Type: application/json' \
  --data '{"character":"fangxian","userInput":"今天有点烦","timeState":"深夜","ambience":"冰柜低频"}'
```

## 9. 静态资源生产建议

当前版本没有真实音频和图片素材，主要依赖 CSS 与 Web Audio。

后续建议：

- 背景图使用 WebP
- 单张图片控制在 200KB - 600KB
- 音频使用 mp3/ogg
- 单个循环声景控制在 300KB - 2MB
- 图片和音频放到 CDN / OSS / Cloudflare R2
- 服务器只提供 HTML、CSS、JS 和 API

## 10. 回滚方式

发布前备份：

```bash
cd /root/workspace
cp -r ai-space ai-space-backup-$(date +%Y%m%d-%H%M%S)
```

回滚：

```bash
systemctl stop night-persona-space
rm -rf /root/workspace/ai-space
mv /root/workspace/ai-space-backup-YYYYMMDD-HHMMSS /root/workspace/ai-space
systemctl start night-persona-space
```
