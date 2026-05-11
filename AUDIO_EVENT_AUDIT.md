# 随机场景事件音审核

日期：2026-05-10

## 结论

用户试听后确认：

```text
fangxian-cat.wav 并不像猫叫。
```

这说明 AudioLDM2 对“必须一听就识别出来”的具体音效并不稳定。它比较适合生成模糊氛围、风、雨、远处低频、机械/环境质感，不适合作为可靠拟音库。

## 本轮修正

已从 Mixkit 引入两个真实素材：

```text
fangxian-cat-real.mp3     Sweet kitty meow
weiyang-page-real.mp3     Page turn single
```

这两个声音重新接入随机事件池，音量很低，只作为偶发空间细节。

## 风险分类

### 高风险：暂不使用

这些声音如果不像目标，会非常出戏：

```text
fangxian-can.wav        拉罐
weiyang-cup.wav         杯子
boming-drop.wav         滴水
```

处理方式：

```text
保留文件，但从随机事件池移除。
后续如果要使用，应换成真实素材或专门音效库。
```

### 已替换为真实素材

```text
fangxian-cat.wav   -> fangxian-cat-real.mp3
weiyang-page.wav   -> weiyang-page-real.mp3
```

### 中低风险：保留使用

这些声音即使不是完全精确，也可以作为远处环境质感存在：

```text
weiyang-radiator.wav      暖气/室内细响
weiyang-rain-window.wav   窗边雨声变化
boming-wind-edge.wav      天台风
boming-far-train.wav      远处城市低频/列车
fangxian-door.wav         自动门/远处机械声
fangxian-far-car.wav      远处车辆
```

## 当前随机事件池

### 未央

```text
weiyang-page-real.mp3
weiyang-radiator.wav
weiyang-rain-window.wav
```

### 薄明

```text
boming-wind-edge.wav
boming-far-train.wav
```

### 方闲

```text
fangxian-cat-real.mp3
fangxian-door.wav
fangxian-far-car.wav
```

## 后续建议

如果要做高辨识度音效，例如猫叫、拉罐、翻页、杯子、打火机，建议不要继续依赖 AudioLDM2。

更稳的来源：

```text
真实录音素材库
Mixkit / Pixabay Sound Effects
Freesound / Sonniss
专业 Foley 素材包
手机实录后降噪处理
```

AudioLDM2 后续更适合继续生成：

```text
室内空气
远处城市低频
雨声层
风声层
湿街远车
模糊机械声
```
