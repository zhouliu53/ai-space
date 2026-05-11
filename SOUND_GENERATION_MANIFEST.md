# 回声旅馆声音生成清单 V1

这份文档用于一次性准备「回声旅馆」的声景资源。目标不是做音乐，也不是做明显的游戏音效，而是做可以长时间低音量循环的真实夜晚空间。

当前代码已经接入 3 条环境底噪：

```text
public/audio/ambient-weiyang-rain.wav
public/audio/ambient-boming-wind.wav
public/audio/ambient-fangxian-store.wav
```

交互音效目前建议暂不接入，因为用户反馈人物页需要更安静、更少 UI 感。可以先生成并归档，后续如果要恢复轻交互，再小音量使用。

## 01. 总体声音原则

### 整体听感

- 真实、细腻、低存在感。
- 像真实地点的空气，不像配乐。
- 可以连续听 10 分钟不烦。
- 手机外放和普通耳机都不能刺耳。
- 不要让声音抢过角色文字。
- 不要有明显开头和结尾。
- 不要有一听就重复的循环点。

### 技术规格

| 类型 | 时长 | 格式 | 声道 | 响度 | 峰值 | 是否循环 |
|---|---:|---|---|---|---|---|
| 环境底噪 | 120-300 秒 | WAV 源文件，最终可转 OGG/MP3 | Stereo | -30 到 -24 LUFS | 低于 -6 dB | 是 |
| 稀疏环境事件 | 1-8 秒 | WAV/OGG | Mono 或 Stereo | -32 到 -22 LUFS | 低于 -8 dB | 否 |
| 进出场过渡 | 2-5 秒 | WAV/OGG | Stereo | -30 到 -24 LUFS | 低于 -6 dB | 否 |
| 极轻 UI 反馈 | 0.1-0.5 秒 | WAV/OGG | Mono | -30 到 -24 LUFS | 低于 -10 dB | 否 |

### 全局反向提示词

每条 AI 声音生成都建议附上：

```text
no music, no melody, no vocals, no speech, no talking, no whispering, no crowd, no cafe chatter, no radio, no lyrics, no notification sound, no UI beep, no game sound effect, no cinematic boom, no horror, no suspense, no jumpscare, no thunder, no birds, no insects, no obvious loop, no heavy reverb, no close footsteps
```

中文理解：

```text
不要音乐，不要旋律，不要人声，不要说话，不要耳语，不要人群，不要广播，不要歌词，不要提示音，不要游戏音效，不要电影化低频，不要恐怖感，不要雷声，不要鸟叫虫鸣，不要明显循环，不要很重的混响，不要近距离脚步声。
```

## 02. 当前必须生成的 3 条环境底噪

这 3 条是当前版本最重要的声音。优先级最高。

---

## A01 · 未央 · 深夜图书馆雨声

### 文件名

```text
public/audio/ambient-weiyang-rain.wav
```

### 使用场景

未央人物页持续循环播放。用户进入深夜图书馆后，声音应该让人感觉窗外有细雨，室内有暖灯、书页和木质空间的安静空气。

### 自然描述

深夜旧图书馆内部。窗外一直下着细雨，但雨声隔着玻璃，不贴耳，不夸张。室内有很轻的空气感，像旧书、木桌、暖黄台灯和安静的房间。偶尔可以有极轻微的纸张摩擦或暖气片细小响动，但不能太频繁。

### AI 生成提示词

```text
Long loopable ambience inside an old quiet library at midnight, soft steady rain outside a large window, rain filtered through glass, warm desk lamp atmosphere, subtle old paper and wooden desk room tone, very calm and intimate but not ASMR, sparse tiny radiator ticks and almost imperceptible paper texture, no people, no voices, no music, seamless loop.
```

### 中文提示词

```text
深夜旧图书馆室内的可循环环境声，窗外有持续细雨，雨声隔着玻璃传进来，暖黄色台灯，旧纸页和木桌的安静空气感，整体很慢很轻，偶尔有极轻微暖气片细响或纸张质感，没有人声，没有音乐，没有明显事件，适合长时间循环。
```

### 声音比例

| 元素 | 占比 | 说明 |
|---|---:|---|
| 窗外细雨 | 60% | 主体，但要隔着玻璃 |
| 室内空气感 | 25% | 木质、旧书、暖灯的静 |
| 纸页/暖气细节 | 10% | 非常少，不要规律 |
| 低频环境 | 5% | 只要一点空间厚度 |

### 规格

- 时长：180 秒最佳，最低 120 秒。
- 声道：立体声。
- 循环：必须无缝。
- 响度：约 -28 LUFS。
- 音色：柔、暖、湿润、暗。
- 避免：雷声、暴雨、近距离翻书、脚步声、椅子声、图书馆人声、打字声。

### 验收标准

- 手机 30% 音量播放，不刺耳。
- 戴耳机听 3 分钟，不能有明显重复。
- 听起来是“人在图书馆里听窗外雨”，不是“人站在雨里”。

---

## A02 · 薄明 · 雨后凌晨天台风声

### 文件名

```text
public/audio/ambient-boming-wind.wav
```

### 使用场景

薄明人物页持续循环播放。用户进入雨后天台，应该感到空间开阔、微冷、空旷，远处城市还没完全醒。

### 自然描述

雨刚停的凌晨天台。地面潮湿，有几处积水。轻风从楼顶掠过，远处城市有很低的嗡鸣。偶尔有屋檐水滴落到积水里。整体是空旷、清冷、稀薄的，不恐怖，不压抑。

### AI 生成提示词

```text
Seamless loopable ambience on an empty rooftop before dawn after rain, gentle cold wind moving across wet concrete, distant low city hum far below, occasional tiny water drops from roof edges into shallow puddles, spacious, quiet, sparse, lonely but calm, no people, no music, no close traffic.
```

### 中文提示词

```text
雨后凌晨空天台的可循环环境声，轻冷的风掠过潮湿水泥地，远处城市有很低很远的嗡鸣，偶尔有屋檐水滴落入浅浅积水，空间开阔、清冷、安静，没有人声，没有音乐，没有近处车辆，适合长时间循环。
```

### 声音比例

| 元素 | 占比 | 说明 |
|---|---:|---|
| 轻风 | 55% | 主体，不能像风暴 |
| 远处城市低频 | 25% | 很远、很低、很平 |
| 滴水 | 10% | 稀疏、不规律 |
| 空旷空气感 | 10% | 让空间变宽 |

### 规格

- 时长：180-300 秒。
- 声道：宽立体声。
- 循环：必须无缝。
- 响度：约 -29 LUFS。
- 音色：冷、薄、开阔、干净。
- 避免：大风呼啸、恐怖氛围、警笛、近处汽车、鸟叫、虫鸣、明显无人机低频。

### 验收标准

- 听起来像“站在天台上”，不是“暴风天气素材”。
- 远处城市只能是底色，不能有清楚的车辆经过。
- 风声不刺耳，不会让耳机用户疲劳。

---

## A03 · 方闲 · 凌晨便利店门口

### 文件名

```text
public/audio/ambient-fangxian-store.wav
```

### 使用场景

方闲人物页持续循环播放。用户在凌晨便利店门口停留，声音应该有冷白灯、冰柜低频、空街和偶尔远车的烟火气。

### 自然描述

凌晨便利店门口。店内冷白灯亮着，玻璃门后有冰柜低频嗡声。外面的街很空，偶尔远处有车经过，声音很软。自动门可以很偶尔有一点电机声，但不要有门铃，不要有人讲话，不要收银声。

### AI 生成提示词

```text
Seamless loopable late-night ambience outside a small convenience store entrance, cold white light behind glass doors, low refrigerator hum from inside, quiet empty street outside, occasional very distant soft car passing, faint automatic sliding door motor far in the background, ordinary calm urban night, no customers, no voices, no music.
```

### 中文提示词

```text
凌晨便利店门口的可循环环境声，玻璃门内有冷白灯和低低的冰柜嗡鸣，门外是安静空街，偶尔远处有一辆车很轻地经过，自动门电机声可以非常偶尔出现，但没有门铃、没有人声、没有收银声、没有店内音乐，普通、懒散、真实。
```

### 声音比例

| 元素 | 占比 | 说明 |
|---|---:|---|
| 冰柜低频 | 45% | 稳定，但不能闷得难受 |
| 空街空气 | 25% | 夜街的距离感 |
| 远车 | 15% | 很远，很少 |
| 自动门/玻璃门细节 | 10% | 低调，不要铃声 |
| 低频城市底色 | 5% | 只要一点 |

### 规格

- 时长：180 秒左右。
- 声道：中等宽度立体声。
- 循环：必须无缝。
- 响度：约 -27 LUFS。
- 音色：冷白、普通、生活化、微空。
- 避免：店内广播、收银机、顾客说话、强交通、便利店音乐、明显门铃。

### 验收标准

- 听起来像“便利店门口坐着”，不是“便利店内部”。
- 冰柜声不能太大，否则 3 分钟后会烦。
- 车声要远，不能破坏安静陪伴。

## 03. 可选生成：稀疏环境事件

这些声音当前不建议默认接入人物页，但可以生成备用。后续如果要做更真实的“场景自己在呼吸”，可以以极低音量、低频率随机播放。

### 未央事件音

| ID | 建议文件名 | 时长 | 自然描述 | AI 生成提示词 | 使用频率 |
|---|---|---:|---|---|---|
| E-WY-01 | `fx-page.wav` | 0.8-1.8s | 一本旧书缓慢翻过一页，纸张干燥柔软，没有手掌拍打声。 | `A single soft old book page turning slowly in a quiet library, dry paper texture, close but gentle, no loud rustle, no hand slap.` | 45-120s |
| E-WY-02 | `fx-cup.wav` | 0.4-1.0s | 陶瓷杯轻轻放在木桌上，声音温和，不清脆。 | `A ceramic cup softly placed on a wooden library desk, warm muted contact sound, no sharp clink.` | 90-180s |
| E-WY-03 | `fx-radiator-tick.wav` | 0.5-2.0s | 老暖气片极轻的一两下金属热胀冷缩声。 | `One or two tiny distant warm metal ticks from an old radiator in a quiet night room.` | 120-240s |
| E-WY-04 | `fx-rain-window.wav` | 1.5-4.0s | 窗边雨声短暂更清晰一点，像风把雨推近玻璃。 | `A short gentle swell of rain against a window, soft and filtered through glass, then fading back.` | 90-180s |

### 薄明事件音

| ID | 建议文件名 | 时长 | 自然描述 | AI 生成提示词 | 使用频率 |
|---|---|---:|---|---|---|
| E-BM-01 | `fx-drop.wav` | 0.3-0.8s | 一滴水从屋檐滴进浅浅积水里，远且轻。 | `One small water drop falling from a roof edge into a shallow puddle on concrete, distant and soft.` | 30-100s |
| E-BM-02 | `fx-spark.wav` | 0.3-0.8s | 便宜金属打火机轻轻一响，被风削弱一点。 | `A cheap metal lighter flicks once in open rooftop air, tiny spark, slightly softened by wind, not sharp.` | 仅动作触发 |
| E-BM-03 | `fx-far-train.wav` | 6-18s | 极远处地铁或列车低低掠过，很淡。 | `A very distant train passes far below the city, low, soft, barely noticeable, fading naturally.` | 180-300s |
| E-BM-04 | `fx-wind-edge.wav` | 2-5s | 天台边缘一阵稍微明显的风，随后恢复安静。 | `A brief soft wind passing over a rooftop edge, airy and cold, no dramatic whoosh.` | 90-180s |

### 方闲事件音

| ID | 建议文件名 | 时长 | 自然描述 | AI 生成提示词 | 使用频率 |
|---|---|---:|---|---|---|
| E-FX-01 | `fx-can.wav` | 0.5-1.2s | 罐装咖啡拉环轻响，带一点很小的气声。 | `A canned coffee opens softly, small pull-tab click and tiny hiss, close but not loud, physical and dry.` | 仅动作触发 |
| E-FX-02 | `fx-door.wav` | 2-4s | 便利店自动玻璃门远处轻轻开合，只有电机和空气声，没有叮咚。 | `A convenience store automatic sliding door opens and closes softly in the background, faint motor and air movement, no bell.` | 60-180s |
| E-FX-03 | `fx-cat.wav` | 0.5-2s | 店门口的猫很轻地叫一声或呼噜一下，自然，不卖萌。 | `A quiet stray cat makes a small short natural meow or sleepy purr near a storefront, restrained, not cartoonish.` | 120-300s |
| E-FX-04 | `fx-far-car.wav` | 4-10s | 一辆远车从湿漉漉的夜街开过，轮胎声软。 | `A single distant car passes on a wet late-night street, soft tires, no engine roar, fading naturally.` | 90-240s |
| E-FX-05 | `fx-stone.wav` | 0.3-1s | 小石子在路面轻轻滚一下，短促、干。 | `A tiny pebble lightly kicked and rolling once on pavement, dry, small, understated.` | 仅动作触发 |

## 04. 可选生成：进出场过渡音

如果后面要强化“进入一个空间”的感觉，可以使用这些。当前也可以先生成归档。

| ID | 建议文件名 | 时长 | 自然描述 | AI 生成提示词 |
|---|---|---:|---|---|
| T-WY-IN | `transition-weiyang-enter.wav` | 2-4s | 黑暗中雨声靠近，随后变成隔着玻璃的图书馆室内声。 | `Rain outside grows slightly clearer, then softens into warm old library room tone, like stepping inside from a dark hallway, no door slam.` |
| T-WY-OUT | `transition-weiyang-leave.wav` | 2-4s | 图书馆暖空气慢慢退远，只剩夜雨一点点淡出。 | `Warm library room tone gently lowers, rain remains for a moment, then fades into quiet night air.` |
| T-BM-IN | `transition-boming-enter.wav` | 2-4s | 暗处打开到天台，轻风先到，远城低频慢慢铺开。 | `Indoor darkness opens into rooftop air, a small soft wind swell arrives first, distant city hum settles underneath, no dramatic whoosh.` |
| T-BM-OUT | `transition-boming-leave.wav` | 2-4s | 风变薄，远城低频退后，像从天台边走回室内。 | `Wind thins out and distant city hum falls away, like stepping back from a rooftop edge into darkness.` |
| T-FX-IN | `transition-fangxian-enter.wav` | 2-4s | 冷白便利店低频逐渐出现，远处车声轻轻擦过。 | `Cold convenience store refrigerator hum gradually comes into focus, faint empty street and a soft distant car, like arriving at a lit storefront at night.` |
| T-FX-OUT | `transition-fangxian-leave.wav` | 2-4s | 冰柜低频沉下去，空街声留下很短一瞬后淡出。 | `The refrigerator hum and quiet street tone sink back into the night, fading smoothly with no musical ending.` |

## 05. 极简 UI 声音，不建议第一版使用

用户已经明确希望人物页减少交互打扰，所以这些只作为备选。除非后续想让开关音量、发送消息更有触感，否则不用接入。

| ID | 建议文件名 | 时长 | 自然描述 | AI 生成提示词 |
|---|---|---:|---|---|
| U-01 | `ui-soft-tap.wav` | 0.08-0.18s | 很轻的玻璃或布面触感，不像按钮。 | `Very soft muted physical tap, like fingertip on glass covered by fabric, no click, no beep, no game UI.` |
| U-02 | `ui-send-soft.wav` | 0.12-0.25s | 发送时极轻的气息感或纸面滑动感。 | `Extremely subtle soft paper slide or air movement, understated message send feedback, no digital beep.` |
| U-03 | `ui-volume-soft.wav` | 0.08-0.2s | 音量滑块轻微移动的触感。 | `Tiny soft slider movement texture, muted and tactile, no electronic beep.` |

## 06. 建议一次性生成的完整数量

### 最小可上线版本

只生成 3 条：

```text
public/audio/ambient-weiyang-rain.wav
public/audio/ambient-boming-wind.wav
public/audio/ambient-fangxian-store.wav
```

这是当前代码真正需要的资源。

### 推荐一次性生成版本

建议生成 3 条环境底噪 + 13 条环境事件 + 6 条过渡音，共 22 条：

```text
ambient-weiyang-rain.wav
ambient-boming-wind.wav
ambient-fangxian-store.wav

fx-page.wav
fx-cup.wav
fx-radiator-tick.wav
fx-rain-window.wav

fx-drop.wav
fx-spark.wav
fx-far-train.wav
fx-wind-edge.wav

fx-can.wav
fx-door.wav
fx-cat.wav
fx-far-car.wav
fx-stone.wav

transition-weiyang-enter.wav
transition-weiyang-leave.wav
transition-boming-enter.wav
transition-boming-leave.wav
transition-fangxian-enter.wav
transition-fangxian-leave.wav
```

### 不建议现在生成太多的内容

暂时不建议生成：

- 大量 UI 点击音。
- 明显人物动作音。
- 带音乐性的环境音。
- 有人声的空间声。
- 过于完整的“故事事件声”，例如开门走进来、有人离开、脚步靠近。

这些会让产品从“陪伴空间”变成“音频剧”，反而破坏沉默感。

## 07. 生成后的筛选流程

每条声音生成后，按这个顺序筛：

1. 戴耳机听 30 秒，先排除刺耳、高频太多、低频太闷。
2. 手机外放 30% 音量听 1 分钟，确认不会吵。
3. 环境底噪循环播放 5 分钟，确认不烦、不明显重复。
4. 打开人物页，边看文字边听，确认声音不会抢戏。
5. 三个角色来回切换，确认音量主观一致。
6. 只保留最自然、最没表演感的一版。

## 08. 最终导出建议

生成模型通常输出 WAV。建议保留 WAV 源文件，再转：

```text
WAV: 源文件和当前测试可用
OGG: 生产优先，体积更小
MP3: 兼容备用
```

生产环境优先使用：

```text
public/audio/ambient-weiyang-rain.ogg
public/audio/ambient-boming-wind.ogg
public/audio/ambient-fangxian-store.ogg
```

但当前代码用的是 `.wav`，所以如果先测试，直接覆盖当前 3 个 WAV 文件即可。
