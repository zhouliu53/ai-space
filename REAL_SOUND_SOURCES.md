# 真实音效来源记录

日期：2026-05-10

## 引入真实音效的原因

AudioLDM2 生成的具体拟音不稳定。之前的 `fangxian-cat.wav`、`weiyang-radiator.wav`、`weiyang-rain-window.wav`、`boming-wind-edge.wav`、`fangxian-door.wav` 都出现了“听起来不像对应场景”的问题。

因此当前策略调整为：

- 背景底噪暂时保留 AI 生成版本。
- 随机环境事件优先使用真实素材。
- 找不到足够准确的素材时，宁可移除，不用假的声音硬撑。

## 当前实际接入的真实随机音效

### 未央 · 翻页

```text
文件：public/audio/events/weiyang-page-real.mp3
来源：Mixkit
标题：Page turn single
ID：1104
原始链接：https://assets.mixkit.co/active_storage/sfx/1104/1104-preview.mp3
页面：https://mixkit.co/free-sound-effects/page/
用途：图书馆里偶尔翻过一页书
```

### 未央 · 雨打玻璃

```text
文件：public/audio/events/weiyang-rain-glass-real.mp3
来源：Mixkit
标题：Heavy rain on car glass interior
ID：1248
原始链接：https://assets.mixkit.co/active_storage/sfx/1248/1248-preview.mp3
页面：https://mixkit.co/free-sound-effects/rain/
用途：窗边雨声偶尔变近一点
备注：不是图书馆窗户原录，但比 AI 生成版更接近“雨打玻璃”的质感
```

### 未央 · 纸页摩擦

```text
文件：public/audio/events/weiyang-paper-moving-real.mp3
来源：Mixkit
标题：Pages of paper moving
ID：2386
原始链接：https://assets.mixkit.co/active_storage/sfx/2386/2386-preview.mp3
页面：https://mixkit.co/free-sound-effects/office/
用途：图书馆里偶尔有纸页被轻轻碰动
```

### 未央 · 木椅轻响

```text
文件：public/audio/events/weiyang-chair-real.mp3
来源：Mixkit
标题：Chair seat wood squeak
ID：1016
原始链接：https://assets.mixkit.co/active_storage/sfx/1016/1016-preview.mp3
页面：https://mixkit.co/free-sound-effects/chair/
用途：旧图书馆里椅子轻轻响一下
```

### 未央 · 杯具轻碰

```text
文件：public/audio/events/weiyang-glass-clink-real.mp3
来源：Mixkit
标题：Glasses clinking
ID：2836
原始链接：https://assets.mixkit.co/active_storage/sfx/2836/2836-preview.mp3
页面：https://mixkit.co/free-sound-effects/drink/
用途：茶杯轻放或杯沿轻碰的替代素材，音量已压低
```

### 薄明 · 天台风

```text
文件：public/audio/events/boming-rooftop-wind-real.mp3
来源：Mixkit
标题：Wind in the top of the mountain
ID：1267
原始链接：https://assets.mixkit.co/active_storage/sfx/1267/1267-preview.mp3
页面：https://mixkit.co/free-sound-effects/wind/
用途：凌晨天台边缘偶尔掠过一阵风
备注：不是城市天台原录，但比 AI 生成版更自然
```

### 薄明 · 远处电车/城市远声

```text
文件：public/audio/events/boming-distant-tram-real.mp3
来源：Mixkit
标题：Slow tram passing
ID：3019
原始链接：https://assets.mixkit.co/active_storage/sfx/3019/3019-preview.mp3
页面：https://mixkit.co/free-sound-effects/transport/
用途：远处交通经过，强化凌晨城市仍在运转的感觉
```

### 薄明 · 打火机/点火

```text
文件：public/audio/events/boming-lighter-real.mp3
来源：Mixkit
标题：Fire match lighting
ID：2590
原始链接：https://assets.mixkit.co/active_storage/sfx/2590/2590-preview.mp3
页面：https://mixkit.co/free-sound-effects/fire/
用途：点烟动作的低频环境事件
备注：不是严格 Zippo 原录，但比 AI 生成版更自然
```

### 薄明 · 远处飞机

```text
文件：public/audio/events/boming-airplane-real.mp3
来源：Mixkit
标题：Low airplane flying over
ID：1579
原始链接：https://assets.mixkit.co/active_storage/sfx/1579/1579-preview.mp3
页面：https://mixkit.co/free-sound-effects/airplane/
用途：凌晨天台上很远处的飞机低频经过
```

### 方闲 · 猫叫

```text
文件：public/audio/events/fangxian-cat-real.mp3
来源：Mixkit
标题：Sweet kitty meow
ID：93
原始链接：https://assets.mixkit.co/active_storage/sfx/93/93-preview.mp3
页面：https://mixkit.co/free-sound-effects/cat/
用途：便利店门口偶尔有猫叫
```

### 方闲 · 自动门

```text
文件：public/audio/events/fangxian-auto-door-real.mp3
来源：Mixkit
标题：Automatic door shut
ID：204
原始链接：https://assets.mixkit.co/active_storage/sfx/204/204-preview.mp3
页面：https://mixkit.co/free-sound-effects/doors/
用途：便利店自动门偶尔开合
```

### 方闲 · 门铃

```text
文件：public/audio/events/fangxian-doorbell-real.mp3
来源：Mixkit
标题：Modern classic door bell sound
ID：113
原始链接：https://assets.mixkit.co/active_storage/sfx/113/113-preview.mp3
页面：https://mixkit.co/free-sound-effects/doors/
用途：便利店门口偶尔响起很轻的门铃感
```

### 方闲 · 远处车声

```text
文件：public/audio/events/fangxian-passing-car-real.mp3
来源：Mixkit
标题：Passing car and urban ambience
ID：1554
原始链接：https://assets.mixkit.co/active_storage/sfx/1554/1554-preview.mp3
页面：https://mixkit.co/free-sound-effects/city/
用途：夜街远处偶尔有车经过
```

### 方闲 · 空罐轻响

```text
文件：public/audio/events/fangxian-empty-can-real.mp3
来源：Mixkit
标题：Falling empty can
ID：389
原始链接：https://assets.mixkit.co/active_storage/sfx/389/389-preview.mp3
页面：https://mixkit.co/free-sound-effects/metal/
用途：便利店门口咖啡罐或空罐轻碰
```

### 方闲 · 塑料轻响

```text
文件：public/audio/events/fangxian-plastic-rustle-real.mp3
来源：Mixkit
标题：Search in a plastic container
ID：852
原始链接：https://assets.mixkit.co/active_storage/sfx/852/852-preview.mp3
页面：https://mixkit.co/free-sound-effects/plastic/
用途：塑料袋或台阶边杂物被轻轻碰到
```

### 方闲 · 远处收银提示

```text
文件：public/audio/events/fangxian-register-beep-real.mp3
来源：Mixkit
标题：Appliance ready beep
ID：1076
原始链接：https://assets.mixkit.co/active_storage/sfx/1076/1076-preview.mp3
页面：https://mixkit.co/free-sound-effects/appliances/
用途：便利店内很远、很轻的一声提示音
备注：不是严格收银机原录，若听感不合适可移除
```

## 已从实际播放池移除的 AI 生成随机音效

```text
public/audio/events/weiyang-radiator.wav
public/audio/events/weiyang-rain-window.wav
public/audio/events/boming-wind-edge.wav
public/audio/events/boming-far-train.wav
public/audio/events/fangxian-door.wav
public/audio/events/fangxian-far-car.wav
```

这些文件已经从当前项目的 `public/audio` 目录删除。背景底噪仍保留 AudioLDM2 版本。

## 许可说明

Mixkit 许可页面：

```text
https://mixkit.co/license/
```

上线前建议人工复核一次许可条款，并保留本文档作为素材来源记录。
