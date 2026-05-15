export const sceneRuntime = {
  defaultSceneId: "weiyang",
  ambientAudio: {
    weiyang: "/audio/ambient-weiyang-rain.mp3?v=3",
    boming: "/audio/ambient-boming-wind.mp3?v=3",
    fangxian: "/audio/ambient-fangxian-store.mp3?v=3",
    duchuan: "/audio/ambient-duchuan-train.mp3?v=1"
  },
  ambientVolumes: {
    weiyang: 0.16,
    boming: 0.13,
    fangxian: 0.17,
    duchuan: 0.14
  },
  syntheticAmbient: {
    weiyang: { baseFrequency: 210, modFrequency: 19, oscillator: "triangle" },
    boming: { baseFrequency: 132, modFrequency: 31, oscillator: "sine" },
    fangxian: { baseFrequency: 92, modFrequency: 47, oscillator: "sine" },
    duchuan: { baseFrequency: 74, modFrequency: 18, oscillator: "sine" }
  },
  silentScenes: {
    duchuan: {
      mode: "tram_flow",
      initialMotionState: "stopped",
      ambientWhenMotionState: "moving",
      entryLines: [
        "车门合上了。",
        "你坐到靠窗的位置。\n\n对面的座位空着。"
      ],
      leaveLines: [
        "车慢了下来。\n\n你站起来，走向车门。\n\n靠窗的位置空了下来。",
        "门开了一会儿。\n\n站台风很轻。\n\n这节车厢又往前去了。",
        "你从靠窗的位置离开。\n\n身后的灯晃了一下。\n\n车门慢慢合上。"
      ],
      flow: {
        firstMoveDelayMs: 1800,
        firstFlowDelayMs: 90000,
        eventCaptionDurationMs: 6200,
        visualDurations: {
          default: 3600,
          station: 6400
        },
        delays: {
          nextStation: [240000, 420000],
          nextStationAfterStop: [260000, 520000],
          cruise: [110000, 190000],
          between: [120000, 210000],
          approachToOpen: [9000, 15000],
          openToBoarding: [6000, 11000],
          passengerToClose: [5000, 9000],
          resumeMotion: 1400
        },
        passenger: {
          boardChance: 0.42,
          sitBesideChance: 0.52,
          leaveBesideChance: 0.52
        },
        cruiseEvents: [
          {
            id: "window_lights",
            line: "窗外的楼影平平地往后滑。",
            eventLine: "远处的灯贴着窗边过去。",
            visualState: "glow"
          },
          {
            id: "quiet_car",
            line: "对面的座位一直空着。\n\n车厢轻轻晃着。",
            eventLine: "空座椅晃了一下。",
            visualState: "joint"
          },
          {
            id: "long_window",
            line: "窗外的河面暗了一点。\n\n灯影还在往后退。",
            eventLine: "车还在往前。",
            visualState: "glow"
          }
        ],
        steps: {
          approach: {
            id: "station_approach",
            line: "车慢了下来。\n\n远处站台的光靠近了一点。",
            eventLine: "电车正在靠站。",
            visualState: "station"
          },
          doorsOpen: {
            id: "doors_open",
            line: "门开了。\n\n站台的风短短地进来一下。",
            eventLine: "车门开了一会儿。",
            visualState: "station"
          },
          board: {
            id: "passenger_door",
            line: "有人上车了。\n\n他站在门边，没有坐过来。",
            eventLine: "车门边多了一道很淡的影子。",
            visualState: "station"
          },
          sitBeside: {
            id: "seat_sinks",
            line: "身侧的座位轻轻陷下去一点。\n\n伞靠在脚边，还在滴水。",
            eventLine: "身侧短暂有人坐下。",
            visualState: "glow"
          },
          leaveBeside: {
            id: "seat_empty",
            line: "旁边的人拿起伞，下了车。\n\n座位又空了。",
            eventLine: "车厢里又少了一点声音。",
            visualState: "station"
          },
          doorsClose: {
            id: "doors_close",
            line: "门关上了。\n\n车又慢慢往前。",
            eventLine: "站台退到后面。",
            visualState: "glow"
          }
        }
      },
      silence: {
        ambientLineMs: 90000,
        ambientRefreshMs: 240000
      }
    }
  },
  voiceLinesEnabled: false,
  voiceLines: {
    weiyang: {
      intro: { source: "/audio/voice/weiyang-intro.wav", volume: 0.52 },
      leave: { source: "/audio/voice/weiyang-leave.wav", volume: 0.46 }
    }
  },
  sceneStateDefaults: {
    fangxian: {
      catPosition: "under_lamp",
      catPositionUpdatedAt: 0,
      catPositionMinDurationMs: 3 * 60 * 60 * 1000
    }
  },
  visualStateDefaults: {
    boming: {
      cloudPreset: 1,
      cloudUpdatedAt: 0,
      cloudMinDurationMs: 2 * 60 * 60 * 1000
    }
  },
  fangxianCatPositions: [
    { id: "under_lamp", label: "售货机灯下", weight: 34 },
    { id: "near_door", label: "自动门旁边", weight: 33 },
    { id: "near_fangxian", label: "方闲脚边", weight: 33 }
  ],
  sceneEvents: {
    weiyang: [
      {
        id: "page",
        type: "character_action",
        weight: 3,
        minIntervalMs: 190000,
        audio: { source: "/audio/events/weiyang-page.mp3?v=3", volume: 0.2 },
        caption: { text: "书页翻过去一页。", chance: 0.34 },
        aiContext: { label: "未央刚才翻过去一页书", source: "role", expiresMs: 90000 }
      },
      {
        id: "radiator",
        type: "environment",
        weight: 1.2,
        minIntervalMs: 220000,
        audio: { source: "/audio/events/weiyang-radiator.mp3?v=3", volume: 0.12 },
        caption: { text: "暖气片轻轻响了一下。", chance: 0.2 },
        aiContext: { label: "暖气片刚才轻轻响了一下", source: "environment", expiresMs: 70000 }
      },
      {
        id: "lamp_breathe",
        type: "light",
        weight: 1,
        minIntervalMs: 150000,
        visual: { kind: "dataAttribute", key: "lampState", value: "bright", resetValue: "normal", durationMs: [5200, 8600] },
        caption: { text: "台灯的光轻轻晃了一下。", chance: 0.12 },
        aiContext: { label: "台灯刚才亮了一点", source: "light", expiresMs: 60000 }
      }
    ],
    boming: [
      {
        id: "tram",
        type: "environment",
        weight: 2,
        minIntervalMs: 210000,
        audio: { source: "/audio/events/boming-tram.mp3?v=3", volume: 0.1 },
        caption: { text: "很远的电车过去了。", chance: 0.16 },
        aiContext: { label: "很远的电车从城市那边过去了", source: "environment", expiresMs: 80000 }
      },
      {
        id: "lighter",
        type: "character_action",
        weight: 1.1,
        minIntervalMs: 260000,
        audio: { source: "/audio/events/boming-lighter.mp3?v=3", volume: 0.14 },
        caption: { text: "打火机轻轻响了一下。", chance: 0.28 },
        aiContext: { label: "薄明刚才碰了一下打火机", source: "role", expiresMs: 90000 }
      },
      {
        id: "cloud_shift",
        type: "environment",
        weight: 1,
        minIntervalMs: 160000,
        visual: { kind: "bomingCloudState" },
        caption: { text: "云层慢慢挪开一点。", chance: 0.12 },
        aiContext: { label: "云层刚才慢慢挪开一点", source: "environment", expiresMs: 70000 }
      }
    ],
    fangxian: [
      {
        id: "cat",
        type: "creature",
        weight: 1.4,
        minIntervalMs: 260000,
        audio: { source: "/audio/events/fangxian-cat.mp3?v=3", volume: 0.16 },
        caption: { text: "猫醒了一下。", chance: 0.3 },
        aiContext: { label: "猫在{catPosition}轻轻叫了一声", source: "cat", expiresMs: 120000 }
      },
      {
        id: "doorbell",
        type: "environment",
        weight: 1.2,
        minIntervalMs: 220000,
        audio: { source: "/audio/events/fangxian-doorbell.mp3?v=3", volume: 0.13 },
        caption: { text: "门口响了一下车铃。", chance: 0.18 },
        aiContext: { label: "门口那边有辆自行车按了一下铃", source: "environment", expiresMs: 70000 }
      },
      {
        id: "wet_car",
        type: "environment",
        weight: 2.4,
        minIntervalMs: 130000,
        audio: { source: "/audio/events/fangxian-wet-car.mp3?v=3", volume: 0.1 },
        aiContext: { label: "远处有车压过湿路面", source: "environment", expiresMs: 65000 }
      },
      {
        id: "can_open",
        type: "character_action",
        weight: 0.75,
        minIntervalMs: 360000,
        audio: { source: "/audio/events/fangxian-can-open.mp3?v=3", volume: 0.17 },
        caption: { text: "他又开了一罐。", chance: 0.42 },
        aiContext: { label: "方闲刚才又拉开了一罐饮料", source: "role", expiresMs: 90000 }
      },
      {
        id: "door_light",
        type: "light",
        weight: 1,
        minIntervalMs: 150000,
        visual: { kind: "dataAttribute", key: "doorLightState", value: "bright", resetValue: "normal", durationMs: [2200, 3600] },
        caption: { text: "便利店门口的光亮了一下。", chance: 0.12 },
        aiContext: { label: "便利店门口的灯刚才亮了一下", source: "light", expiresMs: 60000 }
      }
    ],
    duchuan: [
      {
        id: "window_glow",
        type: "environment",
        weight: 2.6,
        minIntervalMs: 95000,
        visual: { kind: "dataAttribute", key: "trainLightState", value: "glow", resetValue: "normal", durationMs: [2600, 4200] },
        caption: { text: "窗外有一排灯慢慢滑过去。", chance: 0.2 },
        aiContext: { label: "窗外刚有一排灯慢慢滑过去", source: "environment", expiresMs: 70000 }
      },
      {
        id: "station_light",
        type: "environment",
        weight: 1.1,
        minIntervalMs: 260000,
        visual: { kind: "dataAttribute", key: "trainLightState", value: "station", resetValue: "normal", durationMs: [5200, 7800] },
        caption: { text: "车厢忽然亮了一点，又暗回去。", chance: 0.18 },
        aiContext: { label: "电车刚才像经过一段站台灯", source: "environment", expiresMs: 90000 }
      },
      {
        id: "rail_joint",
        type: "environment",
        weight: 1.7,
        minIntervalMs: 140000,
        visual: { kind: "dataAttribute", key: "trainLightState", value: "joint", resetValue: "normal", durationMs: [900, 1400] },
        caption: { text: "车身很轻地顿了一下。", chance: 0.16 },
        aiContext: { label: "电车刚才很轻地顿了一下", source: "environment", expiresMs: 65000 }
      }
    ]
  }
};

export function buildSceneVolumes(sceneIds, savedVolumes = {}) {
  return Object.fromEntries(sceneIds.map((id) => [id, clampVolume(savedVolumes[id] ?? 1)]));
}

export function buildSceneState(savedState = {}) {
  const fangxian = savedState.fangxian && typeof savedState.fangxian === "object" ? savedState.fangxian : {};
  return {
    ...sceneRuntime.sceneStateDefaults,
    fangxian: {
      ...sceneRuntime.sceneStateDefaults.fangxian,
      catPosition: isValidCatPosition(fangxian.catPosition)
        ? fangxian.catPosition
        : sceneRuntime.sceneStateDefaults.fangxian.catPosition,
      catPositionUpdatedAt: numberOr(fangxian.catPositionUpdatedAt, sceneRuntime.sceneStateDefaults.fangxian.catPositionUpdatedAt),
      catPositionMinDurationMs: numberOr(
        fangxian.catPositionMinDurationMs,
        sceneRuntime.sceneStateDefaults.fangxian.catPositionMinDurationMs
      )
    }
  };
}

export function buildVisualState(savedState = {}) {
  const boming = savedState.boming && typeof savedState.boming === "object" ? savedState.boming : {};
  return {
    ...sceneRuntime.visualStateDefaults,
    boming: {
      ...sceneRuntime.visualStateDefaults.boming,
      cloudPreset: 1,
      cloudUpdatedAt: numberOr(boming.cloudUpdatedAt, sceneRuntime.visualStateDefaults.boming.cloudUpdatedAt),
      cloudMinDurationMs: numberOr(boming.cloudMinDurationMs, sceneRuntime.visualStateDefaults.boming.cloudMinDurationMs)
    }
  };
}

export function maybeUpdateSceneState(sceneState, sceneId, randomBetween, now = Date.now()) {
  if (sceneId !== "fangxian") return false;
  const state = sceneState.fangxian;
  const elapsed = now - (state.catPositionUpdatedAt || 0);
  const minDuration = state.catPositionMinDurationMs || sceneRuntime.sceneStateDefaults.fangxian.catPositionMinDurationMs;
  if (state.catPosition && elapsed < minDuration) return false;
  if (state.catPosition && Math.random() >= 0.35) {
    state.catPositionUpdatedAt = now;
    state.catPositionMinDurationMs = randomBetween(2, 8) * 60 * 60 * 1000;
    return true;
  }
  state.catPosition = pickWeightedCatPosition(state.catPosition);
  state.catPositionUpdatedAt = now;
  state.catPositionMinDurationMs = randomBetween(2, 8) * 60 * 60 * 1000;
  return true;
}

export function maybeUpdateVisualState(visualState, sceneId, randomBetween, now = Date.now()) {
  if (sceneId !== "boming") return false;
  const state = visualState.boming;
  const elapsed = now - (state.cloudUpdatedAt || 0);
  const minDuration = state.cloudMinDurationMs || sceneRuntime.visualStateDefaults.boming.cloudMinDurationMs;
  if (elapsed < minDuration) return false;
  state.cloudUpdatedAt = now;
  state.cloudMinDurationMs = randomBetween(2, 6) * 60 * 60 * 1000;
  return true;
}

export function getCatPositionLabel(sceneState) {
  const catPosition = sceneState.fangxian?.catPosition || sceneRuntime.sceneStateDefaults.fangxian.catPosition;
  return sceneRuntime.fangxianCatPositions.find((item) => item.id === catPosition)?.label || "售货机灯下";
}

export function pickWeightedCatPosition(currentId) {
  const pool = sceneRuntime.fangxianCatPositions.filter((item) => item.id !== currentId);
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * total;
  for (const item of pool) {
    cursor -= item.weight;
    if (cursor <= 0) return item.id;
  }
  return pool[0]?.id || sceneRuntime.sceneStateDefaults.fangxian.catPosition;
}

export function getSceneRequestState(sceneId, sceneState) {
  return {
    catPosition: sceneId === "fangxian" ? getCatPositionLabel(sceneState) : ""
  };
}

export function getAudioEventList(sceneId) {
  return getSceneEventList(sceneId).filter((event) => event.audio);
}

export function getVisualEventList(sceneId) {
  return getSceneEventList(sceneId).filter((event) => event.visual);
}

export function getSceneEventList(sceneId) {
  return sceneRuntime.sceneEvents[sceneId] || [];
}

export function resolveSceneEventLabel(event, sceneState) {
  return replaceSceneTokens(event?.aiContext?.label || event?.label || "", sceneState);
}

export function resolveSceneEventCaption(event, sceneState) {
  return replaceSceneTokens(event?.caption?.text || "", sceneState);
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

function numberOr(value, fallback) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function replaceSceneTokens(text, sceneState) {
  return String(text || "").replace("{catPosition}", getCatPositionLabel(sceneState)).trim();
}
