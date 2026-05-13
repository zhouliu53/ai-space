# PC Handoff Context

更新时间：2026-05-13

## 当前目标

新增第四个场景「黄昏电车 · 渡川」，用低成本分层实现“在路上、不急着到达、下班后的空白”的沉浸感。

## 最近安全提交

- 当前基线提交：`4e16af7 refactor: unify scene event config`
- 本轮新增渡川提交：`9405814 feat: add dusk train scene`
- 本轮完成后会同步到服务器目录：`/root/workspace/pc-ai-space-env`

## 本轮实现思路

- 场景文本：在 `src/data/scenes.js` 中新增 `duchuan`，包含首页信息、四个动作池、沉默句、离开句和自由输入 fallback 池。
- 运行时事件：在 `src/data/sceneRuntime.js` 中新增 `duchuan` 的视觉事件，继续使用配置化事件模型。
- 视觉表现：在 `src/App.vue` 新增电车专属视觉层，在 `src/styles.css` 中实现窗外慢移动、车厢轻晃、光扫和站台灯状态。
- AI 人格：在 `server.js` 中新增渡川 prompt、fallback line、括号动作约束和场景声明清洗。
- 测试：`scripts/playwright-smoke.mjs` 已改为期望 4 个首页场景卡片。

## 新增素材

- `src/assets/scene-duchuan-train-interior.png`
- `src/assets/scene-duchuan-city-strip.png`

构建前会在服务器上转换为：

- `src/assets/scene-duchuan-train-interior.webp`
- `src/assets/scene-duchuan-city-strip.webp`

## 技术注意

- 目前渡川的常驻音频先使用 WebAudio synthetic ambient fallback，不引用不存在的音频文件，避免 404。
- 随机事件目前先做视觉事件：`window_glow`、`station_light`、`rail_joint`。之后如果补真实声音，可以在同一事件对象上增加 `audio` 字段。
- 视觉事件通过 `data-train-light` 驱动，不需要继续在 `App.vue` 写特例逻辑。
- 不建议把整张车厢图做大幅移动，当前只做 1px 级别微晃，行驶感主要靠窗外层和光影。

## 待检查

- Playwright 截图里确认首页四个场景卡片不重叠。
- 进入渡川后确认背景图、窗外滚动层、光扫层都可见，且不会盖住对话。
- 如果素材风格不稳定，下一版优先重新生成“车厢内景”和“窗外超宽城市灯带”，不要用裁剪拼贴。
