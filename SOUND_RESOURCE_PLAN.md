# 声景资源需求说明

本文档记录「夜晚人格空间」当前声景实现、完备性判断、需要补充的声音资源、推荐文件规格，以及可直接用于声音 AI / 音频设计的生成提示词。

更新时间：2026-05-09

## 1. 当前声景实现

当前声音全部在前端 `src/App.vue` 中用 Web Audio 合成。

### 1.1 场景底噪

当前逻辑：

```text
startAmbientSound()
-> setupAudio()
-> 创建 2 个 oscillator
-> 一个基础频率
-> 一个低频调制
-> 接到 master gain
```

当前频率映射：

```text
未央：210Hz + 19Hz
薄明：132Hz + 31Hz
方闲：92Hz + 47Hz
```

判断：

- 优点：体积极小，不需要加载音频文件，移动端启动成本低。
- 问题：听感更像电子底噪，不像真实空间声音。
- 问题：三个场景的“地方感”不足，用户无法从声音上立刻识别图书馆、天台、便利店。
- 问题：缺少层次，例如近景动作声、中景环境声、远景城市声。

### 1.2 交互音效

当前逻辑：

```text
playEffect(tone)
-> 创建 oscillator
-> 0.18 秒快速衰减
-> 用不同频率模拟动作音
```

当前 tone：

```text
rain, page, cup, lamp, wind, spark, drop, can, cat, stone
```

判断：

- 优点：交互有即时反馈。
- 问题：所有动作听感都像短促电子提示音。
- 问题：动作和物件之间的真实联系不强，比如翻书不像纸、拉罐不像铝罐、杯子不像陶瓷。
- 问题：声音过于统一，削弱角色差异。

## 2. 完备性判断

当前声景可以支撑 MVP，但不够支撑长期高留存。

原因：

- 声音目前表达的是“这里有氛围”，还不是“我真的在这个地方”。
- 缺少真实材质声：纸、杯子、栏杆、积水、铝罐、自动门。
- 缺少空间纵深：近处动作、中处场景、远处城市没有分层。
- 缺少随机变化：循环底噪如果完全不变，长时间停留会变机械。
- 缺少角色差异：未央应柔软、薄明应稀薄、方闲应生活化和低频。

当前结论：

```text
Web Audio 合成适合作为兜底，不应作为最终声景。
正式体验需要真实循环环境音 + 动作短音效 + 少量随机事件声。
```

## 3. 推荐文件规格

### 3.1 循环环境音

用途：

- 进入场景后持续播放。
- 替代当前 oscillator 底噪。

规格：

```text
格式：ogg + mp3 双格式
采样率：44.1kHz
声道：stereo
时长：45-90 秒
循环：必须无缝 loop
响度：-24 LUFS 到 -20 LUFS
峰值：不高于 -3 dBTP
单文件体积：建议 300KB-900KB
```

命名：

```text
src/assets/audio/ambient-weiyang.ogg
src/assets/audio/ambient-weiyang.mp3
src/assets/audio/ambient-boming.ogg
src/assets/audio/ambient-boming.mp3
src/assets/audio/ambient-fangxian.ogg
src/assets/audio/ambient-fangxian.mp3
```

### 3.2 动作短音效

用途：

- 用户点击动作按钮。
- 自动沉默时的轻动作反馈。

规格：

```text
格式：ogg 优先，可补 mp3
采样率：44.1kHz
声道：mono 或 stereo
时长：0.25-1.8 秒
响度：-20 LUFS 到 -16 LUFS
峰值：不高于 -3 dBTP
单文件体积：建议 20KB-160KB
```

命名：

```text
src/assets/audio/sfx-rain.ogg
src/assets/audio/sfx-page.ogg
src/assets/audio/sfx-cup.ogg
src/assets/audio/sfx-lamp.ogg
src/assets/audio/sfx-wind.ogg
src/assets/audio/sfx-spark.ogg
src/assets/audio/sfx-drop.ogg
src/assets/audio/sfx-can.ogg
src/assets/audio/sfx-cat.ogg
src/assets/audio/sfx-stone.ogg
```

### 3.3 随机事件声

用途：

- 场景静置时偶发播放。
- 增加空间“活着”的感觉。

规格：

```text
格式：ogg
采样率：44.1kHz
时长：0.8-4 秒
触发频率：每 45-120 秒低概率触发
音量：低于动作音效 20%-35%
```

命名示例：

```text
src/assets/audio/event-library-heater.ogg
src/assets/audio/event-rooftop-distant-car.ogg
src/assets/audio/event-store-door.ogg
```

## 4. 三套场景环境音需求

### 4.1 未央：深夜图书馆

目标听感：

- 暖、近、细。
- 不能太湿、太戏剧化。
- 雨声在窗外，书页和室内空气在近处。

声音层次：

- 近景：轻微翻书、纸张摩擦、杯子轻碰桌面。
- 中景：暖气片轻响、木桌细小共振。
- 远景：窗外细雨、远处偶尔车轮压过积水。

环境音提示词：

```text
Seamless ambient loop, quiet old library at midnight, fine rain tapping softly on window glass outside, warm desk lamp atmosphere, very subtle paper rustle, distant muffled car through wet street, gentle heater pipe hum, intimate and calm, no music, no voices, no thunder, no birds, no dramatic effects, stereo, 60 seconds.
```

动作音提示词：

听雨 `sfx-rain.ogg`：

```text
Short sound effect, close quiet window rain detail, a few fine raindrops tapping glass, soft and delicate, no thunder, no music, 1 second.
```

翻书 `sfx-page.ogg`：

```text
Short sound effect, old paper page turning slowly in a quiet library, dry paper texture, soft rustle, no voice, no music, 1 second.
```

递茶 `sfx-cup.ogg`：

```text
Short sound effect, warm ceramic cup gently placed or slid on wooden desk, very soft contact sound, intimate quiet room, no liquid pouring, no voice, 0.8 seconds.
```

调灯 `sfx-lamp.ogg`：

```text
Short sound effect, small desk lamp switch or dimmer click, warm electrical tiny click, very subtle, quiet library, no buzz, 0.5 seconds.
```

随机事件：

```text
Subtle old heater pipe tick in a quiet library at night, soft wooden room resonance, no voice, no music, 1.5 seconds.
```

## 5. 薄明：凌晨天台

目标听感：

- 冷、空、稀薄。
- 风要轻，不要像暴风。
- 城市低频在远处，不能压迫。

声音层次：

- 近景：衣角轻动、打火机、鞋尖碰积水。
- 中景：天台风、滴水。
- 远景：城市低频、很远的车流或飞机。

环境音提示词：

```text
Seamless ambient loop, rooftop after rain before dawn, light cool wind moving across open concrete, faint water drops from pipes, distant city low hum, occasional very distant traffic, spacious and lonely but not scary, no music, no voices, no birds, no heavy storm, stereo, 60 seconds.
```

动作音提示词：

听风 `sfx-wind.ogg`：

```text
Short sound effect, light rooftop wind passing close to railing, airy and thin, no storm, no whistle, no music, 1.2 seconds.
```

点烟 `sfx-spark.ogg`：

```text
Short sound effect, small metal lighter flick and tiny flame ignition in light wind, close and dry, no voice, 0.6 seconds.
```

看灯 `sfx-distant-light.ogg`：

```text
Short sound effect, distant urban electrical hum with a tiny far light flicker feeling, very subtle, cool night air, no alarm, no music, 1 second.
```

晃脚 `sfx-drop.ogg`：

```text
Short sound effect, shoe tip lightly touching a shallow rooftop puddle, small water ripple, wet concrete, soft and close, 0.8 seconds.
```

随机事件：

```text
Very distant car passing below after rain, muffled by height and night air, subtle rooftop ambience, no horn, no voice, 3 seconds.
```

## 6. 方闲：便利店门口

目标听感：

- 生活化、冷白、松散。
- 冰柜和自动门是核心地点识别。
- 不能太吵，仍然是深夜陪伴。

声音层次：

- 近景：拉罐、塑料凳轻响、脚边小动静。
- 中景：便利店冰柜低频、自动门提示或滑门声。
- 远景：夜街车声、路灯电流感。

环境音提示词：

```text
Seamless ambient loop, convenience store entrance late at night, cool fluorescent light hum, refrigerator low frequency hum from inside, occasional automatic door soft slide, distant empty street traffic, relaxed everyday atmosphere, no music, no voices, no brand jingle, no crowd, stereo, 60 seconds.
```

动作音提示词：

拉罐 `sfx-can.ogg`：

```text
Short sound effect, aluminum canned coffee tab opening with a crisp click and soft fizzless metal ring, close microphone, convenience store night ambience, no voice, 0.8 seconds.
```

逗猫 `sfx-cat.ogg`：

```text
Short sound effect, very soft small cat movement near concrete step, tiny paw shift and faint collar-like movement, no meow, no voice, subtle, 0.8 seconds.
```

看路灯 `sfx-streetlamp.ogg`：

```text
Short sound effect, old street lamp faint electrical flicker, cool fluorescent buzz, subtle and brief, no alarm, no music, 1 second.
```

踢石子 `sfx-stone.ogg`：

```text
Short sound effect, small pebble kicked lightly across concrete outside a store, rolling and stopping, dry street texture, no voice, 1 second.
```

随机事件：

```text
Convenience store automatic door opens and closes softly in the distance, cool fluorescent indoor hum, no announcement, no voices, 2 seconds.
```

## 7. 接入建议

### 7.1 短期实现

保留当前 Web Audio 作为兜底，同时新增真实音频路径配置。

建议结构：

```text
src/data/audio.js
```

内容示例：

```js
export const audioAssets = {
  weiyang: {
    ambient: ["/assets/audio/ambient-weiyang.ogg", "/assets/audio/ambient-weiyang.mp3"],
    effects: {
      rain: "/assets/audio/sfx-rain.ogg",
      page: "/assets/audio/sfx-page.ogg",
      cup: "/assets/audio/sfx-cup.ogg",
      lamp: "/assets/audio/sfx-lamp.ogg"
    }
  }
};
```

### 7.2 播放策略

- 用户第一次进入场景或打开声音时初始化音频。
- 环境音使用循环播放。
- 切换场景时做 `400-800ms` 淡出淡入。
- 动作音效允许轻微随机音量和播放速率，例如 `volume 0.85-1.0`、`playbackRate 0.96-1.04`。
- 自动沉默触发的音效音量应低于用户主动点击。
- 页面不可见时暂停或降低音量。

### 7.3 移动端注意事项

- iOS Safari 需要用户手势后才能播放音频。
- 音频文件应预加载首个场景，其余场景懒加载。
- 环境音不要太响，默认音量应保守。
- 如果真实音频加载失败，回退当前 oscillator 合成声。

## 8. 优先级建议

第一批最值得做：

- `ambient-weiyang`
- `ambient-boming`
- `ambient-fangxian`
- `sfx-page`
- `sfx-can`
- `sfx-spark`
- `sfx-drop`

原因：

- 三条环境音决定空间真实感。
- 翻书、拉罐、打火机、积水是角色识别度最高的动作声音。

第二批：

- 杯子、台灯、路灯、电动门、远车、暖气片。

第三批：

- 更细的随机事件声和多版本动作音效。

## 9. 当前工程结论

```text
当前声音系统在技术上完整，但声音资产不完整。
它能让用户知道“有声音”，但还不能让用户相信“我在这里”。
优先补真实环境音，其次补高识别度动作音，最后补随机事件声。
```
