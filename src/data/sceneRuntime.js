export const sceneRuntime = {
  defaultSceneId: "weiyang",
  ambientAudio: {
    weiyang: "/audio/ambient-weiyang-rain.mp3?v=3",
    boming: "/audio/ambient-boming-wind.mp3?v=3",
    fangxian: "/audio/ambient-fangxian-store.mp3?v=3"
  },
  ambientVolumes: {
    weiyang: 0.16,
    boming: 0.13,
    fangxian: 0.17
  },
  syntheticAmbient: {
    weiyang: { baseFrequency: 210, modFrequency: 19, oscillator: "triangle" },
    boming: { baseFrequency: 132, modFrequency: 31, oscillator: "sine" },
    fangxian: { baseFrequency: 92, modFrequency: 47, oscillator: "sine" }
  },
  voiceLinesEnabled: false,
  voiceLines: {
    weiyang: {
      intro: { source: "/audio/voice/weiyang-intro.wav", volume: 0.52 },
      leave: { source: "/audio/voice/weiyang-leave.wav", volume: 0.46 }
    }
  },
  fangxianCatPositions: [
    { id: "under_lamp", label: "售货机灯下", weight: 34 },
    { id: "near_door", label: "自动门旁边", weight: 33 },
    { id: "near_fangxian", label: "方闲脚边", weight: 33 }
  ],
  ambientEvents: {
    weiyang: [
      {
        id: "page",
        source: "/audio/events/weiyang-page.mp3?v=3",
        volume: 0.2,
        weight: 3,
        minIntervalMs: 190000,
        sourceType: "role",
        label: "未央刚才翻过去一页书",
        caption: "书页翻过去一页。",
        displayChance: 0.34,
        expiresMs: 90000
      },
      {
        id: "radiator",
        source: "/audio/events/weiyang-radiator.mp3?v=3",
        volume: 0.12,
        weight: 1.2,
        minIntervalMs: 220000,
        sourceType: "environment",
        label: "暖气片刚才轻轻响了一下",
        caption: "暖气片轻轻响了一下。",
        displayChance: 0.2,
        expiresMs: 70000
      }
    ],
    boming: [
      {
        id: "tram",
        source: "/audio/events/boming-tram.mp3?v=3",
        volume: 0.1,
        weight: 2,
        minIntervalMs: 210000,
        sourceType: "environment",
        label: "很远的电车从城市那边过去了",
        caption: "很远的电车过去了。",
        displayChance: 0.16,
        expiresMs: 80000
      },
      {
        id: "lighter",
        source: "/audio/events/boming-lighter.mp3?v=3",
        volume: 0.14,
        weight: 1.1,
        minIntervalMs: 260000,
        sourceType: "role",
        label: "薄明刚才碰了一下打火机",
        caption: "打火机轻轻响了一下。",
        displayChance: 0.28,
        expiresMs: 90000
      }
    ],
    fangxian: [
      {
        id: "cat",
        source: "/audio/events/fangxian-cat.mp3?v=3",
        volume: 0.16,
        weight: 1.4,
        minIntervalMs: 260000,
        sourceType: "cat",
        label: "猫在{catPosition}轻轻叫了一声",
        caption: "猫醒了一下。",
        displayChance: 0.3,
        expiresMs: 120000
      },
      {
        id: "doorbell",
        source: "/audio/events/fangxian-doorbell.mp3?v=3",
        volume: 0.13,
        weight: 1.2,
        minIntervalMs: 220000,
        sourceType: "environment",
        label: "门口那边有辆自行车按了一下铃",
        caption: "门口响了一下车铃。",
        displayChance: 0.18,
        expiresMs: 70000
      },
      {
        id: "wet_car",
        source: "/audio/events/fangxian-wet-car.mp3?v=3",
        volume: 0.1,
        weight: 2.4,
        minIntervalMs: 130000,
        sourceType: "environment",
        label: "远处有车压过湿路面",
        caption: "",
        displayChance: 0,
        expiresMs: 65000
      },
      {
        id: "can_open",
        source: "/audio/events/fangxian-can-open.mp3?v=3",
        volume: 0.17,
        weight: 0.75,
        minIntervalMs: 360000,
        sourceType: "role",
        label: "方闲刚才又拉开了一罐饮料",
        caption: "他又开了一罐。",
        displayChance: 0.42,
        expiresMs: 90000
      }
    ]
  }
};

export function buildSceneVolumes(sceneIds, savedVolumes = {}) {
  return Object.fromEntries(sceneIds.map((id) => [id, clampVolume(savedVolumes[id] ?? 1)]));
}

export function getAmbientEventList(sceneId) {
  return sceneRuntime.ambientEvents[sceneId] || [];
}

export function getAmbientVolume(sceneId) {
  return sceneRuntime.ambientVolumes[sceneId] || 0.5;
}

export function getSyntheticAmbient(sceneId) {
  return sceneRuntime.syntheticAmbient[sceneId] || {
    baseFrequency: 120,
    modFrequency: 29,
    oscillator: "sine"
  };
}

export function isValidCatPosition(id) {
  return sceneRuntime.fangxianCatPositions.some((item) => item.id === id);
}

function clampVolume(value) {
  return Math.min(1, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0));
}
