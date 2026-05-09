# 夜晚人格空间

H5 沉浸式陪伴 App MVP。

当前版本使用 **Vue 3 + Vite** 作为前端工程，生产环境通过 `npm run build` 生成 `dist/`，再由 Node.js 提供静态资源和 `/api/chat` 接口。

## 当前线上地址

```text
http://47.86.225.135/
```

## 服务器代码目录

```text
/root/workspace/ai-space/
```

## 当前功能

- 三个夜晚场景入口：未央、薄明、方闲
- 手机 H5 沉浸式界面
- 场景动态背景与基础环境音
- 场景动作按钮
- 自动沉默回应
- localStorage 本地轻记录
- 夜晚记录面板
- 声景控制面板
- 文字速度与音量控制
- 后端 `/api/chat`
- DeepSeek API 服务端接入
- systemd 托管与开机自启

## 当前未接入

- 真实 mp3/ogg 声景资源
- CDN 静态资源
- HTTPS / 域名
- 账号系统
- 长期记忆

## 当前聊天策略

当前线上默认方案：

```text
DeepSeek v4-pro
+ 最近 8 条对话上下文
+ 先回应用户本轮具体意思
+ 再保持角色语气
+ thinking mode disabled
```

### 角色与场景边界

- 每个角色都绑定在固定场景内，不离开当前地点。
- 用户邀请角色去吃饭、出门、见面或换地方时，角色必须留在原场景，只能自然婉拒。
- 回复里不允许伪造长期记忆，不说“上次”“昨天”“还记得”。
- 不默认用户已经在角色身边，不随意描述递东西、肢体接触或面对面互动。

### 模型回复策略

- 先答用户这一轮真正问了什么，再补上角色氛围。
- 位置、休息、正在做什么、猫在哪等具体问题必须直接回答。
- 不主动追问，不展开成长故事，不编造工作经历或过去。
- 输出控制在短句、两句以内，避免散文化和过度文艺。

### 本地化策略

应用并不是所有回复都依赖模型，当前有三层本地化策略：

1. 动作按钮优先走本地预设。
2. 静默时优先走本地沉默台词和环境事件。
3. `/api/chat` 失败、超时或无返回时，走本地 fallback 回复。

当前本地化实现重点：

- 动作按钮已使用文案池，不再是单条固定回复。
- 动作按钮带短期去重，避免连续点击快速复读。
- 同一动作连续点击时，会进入更轻的“延续式”说法。
- 本地 fallback 也已池化，按 `location`、`more`、`tired`、`sad`、`happy`、`default` 等意图分类。
- 本地 fallback 同样带短期去重和连续触发递进。

### 自动沉默策略

- 30 秒无操作：只切环境文案。
- 60 秒无操作：可插入一条本地沉默台词。
- 120 秒无操作：触发一次环境事件。
- 每次连续沉默只触发一次阶段事件，不会每秒重复刷消息。
- 自动沉默台词不进入真正的聊天历史，避免污染后续模型上下文。

### 安全策略

- 明确自伤、自杀、伤害他人或现实紧急危险输入，优先走服务端本地安全回复。
- 安全回复保持角色口吻，但语气会明显更严肃、更直接。
- 安全回复必须明确要求用户立刻联系身边可信任的人，或当地急救 / 紧急服务。
- 高风险场景不依赖模型临场发挥，优先使用本地兜底。

## 项目结构

```text
ai-space/
├── README.md
├── DEPLOYMENT.md
├── PRODUCTION_TODO.md
├── IMPLEMENTATION_AUDIT.md
├── TRAE_UI_WORKFLOW.md
├── TRAE_TASK_CHECKLIST.md
├── CHAT_METHOD_EVALUATION.md
├── UI_RESOURCE_PLAN.md
├── SOUND_RESOURCE_PLAN.md
├── Night-Persona-Space-PRD.md
├── package.json
├── package-lock.json
├── vite.config.js
├── index.html
├── server.js
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── styles.css
│   └── data/
│       └── scenes.js
├── deploy/
│   └── night-persona-space.service
└── dist/
    └── Vite production build output
```

## 开发与构建

```bash
cd /root/workspace/ai-space
npm install
npm run build
```

## 服务运维

```bash
cd /root/workspace/ai-space
systemctl status night-persona-space
systemctl restart night-persona-space
tail -f /root/workspace/ai-space/app.log
```

## AI 配置

DeepSeek API key 不写入前端，也不放入项目文档。

当前服务器使用 systemd drop-in 保存环境变量：

```text
/etc/systemd/system/night-persona-space.service.d/deepseek.conf
```

修改后需要执行：

```bash
systemctl daemon-reload
systemctl restart night-persona-space
```

## 聊天调试日志

后端会把每次 `/api/chat` 的关键信息写入：

```text
/root/workspace/ai-space/chat-debug.log
```

查看最近记录：

```bash
tail -n 220 /root/workspace/ai-space/chat-debug.log
```

日志包含：

- `userInput`：用户本轮输入
- `systemPrompt`：发送给 DeepSeek 的系统提示词
- `history`：最近上下文
- `outboundMessages`：实际发给 DeepSeek 的 messages
- `rawReply`：模型原始回复
- `finalReply`：清洗后返回给前端的回复

日志不会记录 API key。
