# UI 逻辑与资源需求说明

本文档记录当前接口、UI 状态、沉浸感判断，以及后续需要补充的背景图、动效和图标资源。

更新时间：2026-05-09

## 1. 当前接口逻辑判断

### 1.1 `/api/chat`

当前职责：

- 校验 `character`、`userInput`、`messages`。
- 组装角色系统 Prompt、时间状态和声景状态。
- 识别明确自伤、自杀、伤害他人等高风险输入。
- 高风险输入直接返回本地角色化安全回复。
- 普通输入调用 DeepSeek `v4-pro`。
- 清洗模型回复并写入 `chat-debug.log`。

判断：

- 职责基本完整，接口边界清晰。
- 安全兜底放在服务端是合理的，避免前端绕过。
- 当前没有请求频率限制，后续生产化需要补。
- 当前 `characterPrompts` 与 `src/data/scenes.js` 的角色事实存在重复，短期可接受，长期建议抽成共享配置或构建时生成。

### 1.2 前端聊天链路

当前链路：

```text
用户输入
-> 前端加入用户消息
-> POST /api/chat
-> 成功则展示模型回复
-> 失败 / 超时 / 无 reply 则走本地 fallback
```

判断：

- 主链路完整。
- 本地 fallback 已池化并去重，接口抖动时不会立即暴露模板感。
- 自动沉默台词、动作按钮台词不进入模型历史，这是正确的。
- 当前缺少“正在输入”的更细粒度反馈，只用按钮文案变化表达 `isReplying`，后续可补角色差异化 typing 动效。

## 2. 当前 UI 逻辑判断

### 2.1 状态划分

当前前端状态主要包括：

- `view`：首页 / 房间
- `currentSceneId`：当前角色场景
- `messages`：当前房间消息流
- `records`：localStorage 轻记录
- `isReplying`：接口请求中
- `idleStage`：自动沉默阶段
- `recentActionReplies`：动作按钮短期去重
- `recentFallbackReplies`：本地 fallback 短期去重

判断：

- MVP 阶段足够完整。
- `App.vue` 已经承担了较多状态机职责，后续建议拆成 composable：
  - `useChatSession`
  - `useIdleScene`
  - `useAmbientAudio`
  - `useLocalReplyMemory`

### 2.2 重复逻辑

已处理：

- 动作回复和 fallback 回复都复用 `pickNonRepeatingItem`。
- fallback 意图识别通过 `getFallbackKey` 复用，不再在前端重复试算。

仍然存在：

- 服务端角色 Prompt 与前端 `scenes.js` 的角色事实重复。
- Web Audio 的底噪与交互音仍在 `App.vue` 内部，后续拆分会更清楚。
- UI 面板、动作区、输入区都在单文件内，继续扩展时会变重。

## 3. 当前沉浸感判断

### 3.1 已经有效的部分

- 三个场景的色温和性格区分清楚。
- 文案池、自动沉默、动作按钮已经能提供“待着”的感觉。
- 当前 CSS 舞台已补充场景物件层：
  - 未央：书架、窗、桌、灯
  - 薄明：栏杆、积水、远灯
  - 方闲：便利店招牌、门面、塑料凳、场景小物

### 3.2 仍然不足的部分

- 现在主要是 CSS 示意图，不是真正的场景插画或摄影级背景。
- 人物仍是抽象剪影，角色辨识度不足。
- 图标仍以字符符号为主，不够稳定，也不够产品化。
- 动效主要是雨、呼吸光、招牌闪烁、积水变化，还缺少更细节的“活物感”。

当前结论：

```text
沉浸感已经足够支撑 MVP 验证，但还不足以支撑长期高留存体验。
下一步最值得补的是三张场景背景图、三个人物半身剪影、动作按钮图标组和真实声景音频。
```

## 4. UI 各位置资源需求

### 4.1 首页背景

位置：

```text
src/styles.css -> .home-view / .city-layer
```

当前实现：

- CSS 城市剪影
- 月亮
- 建筑块
- 夜路细线

建议资源：

- 一张竖屏夜晚城市远景背景图。
- 尺寸：`1290x2796` 或 `1080x2340`。
- 格式：`webp`。
- 放置路径：`src/assets/home-night-city.webp`。

AI 生成提示词：

```text
Vertical mobile background, quiet late night city, distant low buildings, small warm windows, soft moonlight, empty street, cinematic but restrained, no people, no text, no logo, dark but readable, gentle atmosphere, high quality digital painting, 9:16.
```

### 4.2 未央房间背景

位置：

```text
src/styles.css -> .app[data-scene="weiyang"] .scene-bg
```

当前实现：

- CSS 渐变
- 书架、窗、桌、灯的 CSS 物件层

建议资源：

- 深夜旧图书馆窗边背景图。
- 包含窗、细雨、暖黄台灯、旧书桌、模糊书架。
- 不要出现清晰人物，人物单独一层处理。
- 放置路径：`src/assets/scene-weiyang-library.webp`。

AI 生成提示词：

```text
Vertical mobile game background, old library at midnight, window seat, fine rain on glass, warm amber desk lamp, old bookshelves, wooden table, quiet and intimate, no readable text, no clear person, soft painterly realism, layered depth, 9:16.
```

### 4.3 薄明房间背景

位置：

```text
src/styles.css -> .app[data-scene="boming"] .scene-bg
```

当前实现：

- CSS 渐变
- 栏杆、积水、远灯的 CSS 物件层

建议资源：

- 凌晨雨后天台背景图。
- 包含栏杆、积水反光、远处城市灯火、低云。
- 放置路径：`src/assets/scene-boming-rooftop.webp`。

AI 生成提示词：

```text
Vertical mobile game background, rooftop after rain before dawn, wet concrete floor, railing, puddle reflections, distant city lights, pale wind feeling, quiet and spacious, no text, no clear person, cinematic painterly realism, 9:16.
```

### 4.4 方闲房间背景

位置：

```text
src/styles.css -> .app[data-scene="fangxian"] .scene-bg
```

当前实现：

- CSS 渐变
- 便利店招牌、门面、塑料凳、场景小物

建议资源：

- 凌晨便利店门口背景图。
- 包含冷白灯、自动门、塑料凳、冰柜光、夜街边缘。
- 放置路径：`src/assets/scene-fangxian-storefront.webp`。

AI 生成提示词：

```text
Vertical mobile game background, convenience store entrance at late night, cool white fluorescent light, plastic stool outside, vending fridge glow, quiet empty street, grounded everyday atmosphere, no readable brand text, no clear person, cinematic painterly realism, 9:16.
```

### 4.5 角色剪影

位置：

```text
src/styles.css -> .figure
```

当前实现：

- CSS 抽象人物剪影

建议资源：

- 三张透明背景角色半身或坐姿剪影。
- 尺寸：`800x1200`。
- 格式：`webp` 或透明 `png`。
- 放置路径：
  - `src/assets/figure-weiyang.webp`
  - `src/assets/figure-boming.webp`
  - `src/assets/figure-fangxian.webp`

AI 生成提示词：

未央：

```text
Transparent background character silhouette, quiet young woman sitting by a library window, soft long hair, simple coat or cardigan, holding or near a book, warm low light edge, no detailed face, elegant restrained pose, mobile visual novel style.
```

薄明：

```text
Transparent background character silhouette, quiet young man standing near rooftop railing, slim coat, wind moving clothes slightly, cool rim light, no detailed face, restrained pose, mobile visual novel style.
```

方闲：

```text
Transparent background character silhouette, relaxed young man sitting on a plastic stool outside a convenience store, canned coffee in hand, loose posture, cool fluorescent rim light, no detailed face, grounded everyday style, mobile visual novel style.
```

### 4.6 动作按钮图标

位置：

```text
src/data/scenes.js -> actions[].icon
src/App.vue -> .action-dock
```

当前实现：

- 字符图标

建议资源：

- 12 个线性小图标，统一笔触。
- 尺寸：`64x64` SVG。
- 放置路径：`src/assets/icons/`。

图标清单：

- 未央：听雨、翻书、递茶、调灯
- 薄明：听风、点烟、看灯、晃脚
- 方闲：拉罐、逗猫、看路灯、踢石子

AI / 设计需求：

```text
Create a consistent 64x64 monochrome line icon set for a quiet night companion mobile app. Thin rounded strokes, no filled background, no text. Icons: rain listening, book page, warm cup, desk lamp, wind, lighter spark, distant light, dangling foot, soda can tab, teasing cat, street lamp, small pebble.
```

### 4.7 动效需求

当前已实现：

- 雨线移动
- 灯光呼吸
- 台灯轻微闪动
- 积水反光变化
- 便利店招牌轻闪

后续建议：

- 未央：窗雨更细、台灯局部闪烁、书页轻动。
- 薄明：云层慢移、远灯微闪、积水反光轻晃。
- 方闲：自动门冷光一闪、便利店招牌轻微电流感、路灯偶发闪烁。

实现建议：

- 短期继续用 CSS keyframes。
- 背景图落地后，用半透明 overlay 做局部动效。
- 不建议在 MVP 阶段上复杂 canvas，维护成本偏高。

### 4.8 声景资源

位置：

```text
src/App.vue -> setupAudio / startAmbientSound / playEffect
```

当前实现：

- Web Audio 合成底噪和短音效

建议资源：

- 未央：雨声、翻书、杯子轻响、台灯开关
- 薄明：风声、城市低频、滴水、打火机
- 方闲：冰柜低频、自动门、拉罐、路灯电流声

格式：

- 循环底噪：`ogg` + `mp3`
- 短音效：`ogg`
- 单个文件建议小于 `400KB`

## 5. 下一步技术建议

优先级从高到低：

1. 引入三张场景背景图，替换 CSS 主背景。
2. 引入 12 个动作 SVG 图标，替换字符图标。
3. 将 `App.vue` 拆出 `useChatSession`、`useIdleScene`、`useAmbientAudio`。
4. 增加 `/api/chat` 频率限制。
5. 增加角色打字节奏差异。
6. 引入真实声景音频，替换当前 Web Audio 底噪。
