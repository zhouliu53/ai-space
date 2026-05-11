# AudioLDM2 声音生成与测试结果

生成日期：2026-05-10

## 生成环境

```text
ssh -p 62104 root@i-1.gpushare.com
conda activate audioldm
export HF_ENDPOINT=https://hf-mirror.com
AudioLDM2 model: audioldm_48k
GPU: NVIDIA GeForce RTX 3090
```

## 生成内容

本轮生成了三类声音：

```text
9 条环境底噪候选
13 条稀疏环境事件音
6 条进出场过渡音
```

提示词与脚本保存在：

```text
audio_generation/prompts_ambient_candidates.txt
audio_generation/prompts_events.txt
audio_generation/prompts_transitions.txt
audio_generation/analyze_generated_audio.py
audio_generation/process_selected_audio.py
audio_generation/AUDIO_ANALYSIS.json
```

## 当前接入 App 的声音

当前人物页仍然只接入环境底噪，不接入交互音效，符合“人物页安静、少 UI 打扰”的方向。

```text
public/audio/ambient-weiyang-rain.wav
public/audio/ambient-boming-wind.wav
public/audio/ambient-fangxian-store.wav
```

## 选择结果

### 未央

选中候选：

```text
Warm late-night library room tone, gentle rain on distant glass...
```

理由：

- 比另一条图书馆候选高频更少；
- RMS 较低，更适合作为背景而不是前景雨声；
- 更接近“隔着玻璃听雨”的方向。

处理后规格：

```text
38s / 22050Hz / mono / PCM16 WAV
RMS: -29.1 dBFS
Size: 1.64MB
```

### 薄明

选中候选：

```text
Open city rooftop after rain, soft wind and wet concrete ambience...
```

理由：

- 比第一条天台候选更少尖锐高频；
- 比第三条天台候选更不吵；
- 更适合作为“空旷风声 + 远城底色”。

处理后规格：

```text
38s / 22050Hz / mono / PCM16 WAV
RMS: -30.1 dBFS
Size: 1.64MB
```

### 方闲

选中候选：

```text
Outside a small convenience store at 3 a.m., soft fridge hum from inside...
```

理由：

- 高频占比最低；
- 比另外两条便利店候选更少刺耳细节；
- 更接近“便利店门口”，不是“店内广播/收银环境”。

处理后规格：

```text
38s / 22050Hz / mono / PCM16 WAV
RMS: -28.5 dBFS
Size: 1.64MB
```

## 测试方式

本轮做了自动化客观测试：

- 采样率检查；
- 时长检查；
- 峰值检查；
- RMS 响度检查；
- 高频能量占比检查；
- 开头/结尾接缝差异检查；
- 线上 HTTP 资源可访问测试。

线上资源检查结果：

```text
ambient-weiyang-rain.wav    200 2646044
ambient-boming-wind.wav     200 2646044
ambient-fangxian-store.wav  200 2646044
```

最终 H5 接入版线上资源大小：

```text
ambient-weiyang-rain.wav    1675844 bytes
ambient-boming-wind.wav     1675844 bytes
ambient-fangxian-store.wav  1675844 bytes
```

## 已知限制

AudioLDM2 输出的环境声不一定天然适合无缝循环，所以本轮采用了：

- 先生成 30 秒候选；
- 选择更安静的版本；
- 降低到夜间背景响度；
- 拉长为 60 秒轻量 WAV；
- 让循环接缝更少出现。

这套方案适合当前 MVP 测试。后续如果用户对声音很敏感，最理想的生产做法是用专业音频工具或素材库补充真正无缝的 2-5 分钟环境底噪。

## 本轮结论

当前最适合产品方向的是：

```text
只接入 3 条环境底噪。
暂不接入事件音和交互音。
```

原因：

- 用户明确希望人物页减少交互打扰；
- 当前核心体验是沉默和停留；
- 事件音如果做不好，会把“空间”变成“音频剧”；
- 先让每个角色有稳定的空气感，比堆音效更重要。
