<template>
  <main
    class="app"
    :data-view="view"
    :data-scene="currentScene.id"
    :data-transition="spaceTransition || 'idle'"
    :data-cat-position="catPositionId"
    :data-books-level="booksLevel"
    :data-lamp-state="lampState"
    :data-cloud-preset="cloudPreset"
    :data-door-light="doorLightState"
  >
    <section class="home-view" aria-label="选择今晚去哪里">
      <div class="city-layer" aria-hidden="true"></div>

      <header class="home-header">
        <h1>此间</h1>
        <p>选一处，待一会儿。</p>
      </header>

      <section class="scene-grid">
        <span class="map-route" aria-hidden="true"></span>
        <button
          v-for="scene in sceneList"
          :key="scene.id"
          class="scene-card"
          :class="{ entering: pendingSceneId === scene.id }"
          type="button"
          :data-card="scene.id"
          @click="enterScene(scene.id)"
        >
          <span class="scene-symbol" aria-hidden="true"></span>
          <span>
            <strong>{{ scene.name }}</strong>
            <em>{{ scene.place }}</em>
            <small>{{ scene.homeLines[0] }}</small>
          </span>
        </button>
      </section>

      <footer class="home-footer">
        <span></span>
        <span>{{ visitText }}</span>
        <span></span>
      </footer>
    </section>

    <section class="room-view" aria-label="沉浸场景">
      <div ref="stageEl" class="stage" aria-hidden="true">
        <div class="scene-canvas" :style="sceneCanvasStyle">
          <div class="scene-bg"></div>
          <div class="visual-layer visual-cloud visual-cloud-back"></div>
          <div class="visual-layer visual-cloud visual-cloud-front"></div>
          <div class="weather-layer"></div>
          <div class="visual-layer visual-books"></div>
          <div class="visual-layer visual-cat"></div>
          <div class="visual-layer visual-door-light"></div>
          <div class="visual-layer visual-lamp"></div>
          <div class="light-layer"></div>
          <div class="foreground"></div>
        </div>
      </div>

      <div
        class="room-hit-area"
        @pointerdown="onRoomPointerDown"
        @pointerup="onRoomPointerUp"
        @pointercancel="resetGesture"
      ></div>

      <button
        class="icon-button room-fab back-fab"
        :class="{ hidden: !roomUiVisible }"
        type="button"
        aria-label="返回封面"
        @click="leaveScene"
      >
        ‹
      </button>

      <button
        class="icon-button room-fab sound-fab"
        :class="{ hidden: !roomUiVisible, active: soundPanelVisible }"
        type="button"
        aria-label="声音"
        @click="toggleSoundPanel"
      >
        {{ records.soundEnabled ? "♪" : "♩" }}
      </button>

      <button
        class="icon-button room-fab lock-fab"
        :class="{ hidden: !roomUiVisible, active: roomUiLocked }"
        type="button"
        :aria-label="roomUiLocked ? '解除锁定界面' : '锁定界面'"
        @click="toggleRoomUiLock"
      >
        {{ roomUiLocked ? "●" : "○" }}
      </button>

      <section class="sound-panel" :class="{ hidden: !roomUiVisible || !soundPanelVisible }" @pointerdown.stop="touchActivity('ui')">
        <button class="sound-toggle" type="button" aria-label="声音开关" @click="toggleSound">
          {{ records.soundEnabled ? "♪" : "♩" }}
        </button>
        <input v-model.number="currentSceneVolume" min="0" max="1" step="0.05" type="range" @input="handleSceneVolumeInput" />
        <span>{{ volumePercent }}</span>
      </section>

      <section class="dialogue-zone">
        <p class="ambient-line">{{ ambientLine }}</p>
        <p class="event-line" :class="{ visible: eventLine }">{{ eventLine }}</p>
        <div ref="logEl" class="message-log">
          <article v-for="message in visibleMessages" :key="message.id" class="bubble" :class="message.type">
            {{ message.text }}
          </article>
        </div>
      </section>

      <form
        class="composer"
        :class="{ hidden: !roomUiVisible }"
        @submit.prevent="sendMessage"
        @pointerdown.stop="touchActivity('ui')"
      >
        <input
          v-model.trim="inputText"
          :disabled="isReplying"
          :placeholder="currentScene.placeholder"
          maxlength="120"
          @focus="onComposerFocus"
          @blur="onComposerBlur"
        />
        <button type="submit" aria-label="发送" :disabled="isReplying || !inputText">
          {{ isReplying ? "…" : "↗" }}
        </button>
      </form>
    </section>

    <div class="space-curtain" aria-hidden="true"></div>
  </main>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { getFallbackKey, getFallbackReply, pickNonRepeatingItem, randomItem, scenes } from "./data/scenes";

const defaultRecords = {
  visitCount: 0,
  stayMinutes: 0,
  favoriteCharacter: "weiyang",
  soundEnabled: false,
  soundPreferenceVersion: 2,
  silenceEnabled: true,
  slowText: true,
  volume: 0.48,
  sceneVolumes: {
    weiyang: 1,
    boming: 1,
    fangxian: 1
  },
  sceneState: {
    fangxian: {
      catPosition: "under_lamp",
      catPositionUpdatedAt: 0,
      catPositionMinDurationMs: 3 * 60 * 60 * 1000
    }
  },
  visualState: {
    weiyang: {
      booksLevel: 1,
      booksUpdatedAt: 0,
      booksMinDurationMs: 4 * 60 * 60 * 1000
    },
    boming: {
      cloudPreset: 1,
      cloudUpdatedAt: 0,
      cloudMinDurationMs: 2 * 60 * 60 * 1000
    }
  },
  events: []
};

const ambientAudioFiles = {
  weiyang: "/audio/ambient-weiyang-rain.mp3?v=3",
  boming: "/audio/ambient-boming-wind.mp3?v=3",
  fangxian: "/audio/ambient-fangxian-store.mp3?v=3"
};

const ambientVolumes = {
  weiyang: 0.16,
  boming: 0.13,
  fangxian: 0.17
};

const ambientEventFiles = {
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
};

const CAT_POSITIONS = [
  { id: "under_lamp", label: "路灯下面", weight: 30 },
  { id: "near_door", label: "自动门旁边", weight: 25 },
  { id: "by_wall", label: "墙角", weight: 25 },
  { id: "near_fangxian", label: "方闲脚边", weight: 10 },
  { id: "shadow", label: "阴影里", weight: 10 }
];

const voiceLineFiles = {
  weiyang: {
    intro: { source: "/audio/voice/weiyang-intro.wav", volume: 0.52 },
    leave: { source: "/audio/voice/weiyang-leave.wav", volume: 0.46 }
  }
};

const voiceLineEnabled = false;

const AMBIENT_CROSSFADE_MS = 9000;
const FIRST_EVENT_DELAY = [26000, 52000];
const EVENT_DELAY = [70000, 160000];

const sceneList = Object.values(scenes);
const records = reactive(loadRecords());
const view = ref("home");
const currentSceneId = ref(records.favoriteCharacter || "weiyang");
const inputText = ref("");
const messages = ref([]);
const ambientLine = ref("");
const eventLine = ref("");
const isReplying = ref(false);
const isLeaving = ref(false);
const spaceTransition = ref("idle");
const pendingSceneId = ref("");
const soundPanelVisible = ref(false);
const logEl = ref(null);
const stageEl = ref(null);
const enteredAt = ref(Date.now());
const lastUserActivity = ref(Date.now());
const lastUiActivity = ref(Date.now());
const idleStage = ref(0);
const lastAutoSilenceLine = ref("");
const lastFallbackKey = ref("");
const fallbackStreak = ref(0);
const recentFallbackReplies = ref({});
const now = ref(Date.now());
const roomUiVisible = ref(true);
const roomUiLocked = ref(false);
const composerFocused = ref(false);
const lampState = ref("normal");
const doorLightState = ref("normal");
const sceneFrame = reactive({
  width: 0,
  height: 0
});
const gesture = reactive({
  pointerId: null,
  startX: 0,
  startY: 0,
  tracking: false
});

let tickTimer = 0;
let transitionTimer = 0;
let introTimer = 0;
let eventCaptionTimer = 0;
let visualTimer = 0;
let visualResetTimer = 0;
let sceneResizeObserver = null;
let audio = null;
let roomSession = 0;
const ambientBufferCache = new Map();
const recentAudibleEvents = ref([]);
const ambientEventState = reactive({});

const currentScene = computed(() => scenes[currentSceneId.value]);
const visibleMessages = computed(() => messages.value.filter((message) => message.type !== "user").slice(-2));
const catPositionId = computed(() => records.sceneState.fangxian?.catPosition || "under_lamp");
const booksLevel = computed(() => records.visualState.weiyang?.booksLevel ?? 1);
const cloudPreset = computed(() => records.visualState.boming?.cloudPreset ?? 1);
const sceneCanvasStyle = computed(() => {
  const aspect = 0.635;
  const frameWidth = sceneFrame.width || 430;
  const frameHeight = sceneFrame.height || 720;
  const frameAspect = frameWidth / frameHeight;
  const width = frameAspect > aspect ? frameWidth : frameHeight * aspect;
  const height = frameAspect > aspect ? frameWidth / aspect : frameHeight;
  return {
    width: `${Math.ceil(width)}px`,
    height: `${Math.ceil(height)}px`
  };
});
const visitText = computed(() => `来过 ${Math.max(1, records.visitCount)} 次`);
const timeState = computed(() => {
  const hour = new Date(now.value).getHours();
  if (hour >= 4 && hour < 6) return { key: "dawn", label: "快天亮" };
  if (hour >= 1 && hour < 4) return { key: "after_midnight", label: "凌晨" };
  return { key: "late_night", label: "深夜" };
});
const currentSceneVolume = computed({
  get() {
    return records.sceneVolumes[currentScene.value.id] ?? 1;
  },
  set(value) {
    records.sceneVolumes[currentScene.value.id] = clampVolume(value);
    saveRecords();
    updateSound();
  }
});
const volumePercent = computed(() => `${Math.round(currentSceneVolume.value * 100)}`);

function loadRecords() {
  try {
    return sanitizeRecords(JSON.parse(localStorage.getItem("night-persona-records") || "{}"));
  } catch {
    return sanitizeRecords({});
  }
}

function sanitizeRecords(value) {
  const merged = { ...defaultRecords, ...(value && typeof value === "object" ? value : {}) };
  const sceneVolumes = merged.sceneVolumes && typeof merged.sceneVolumes === "object" ? merged.sceneVolumes : {};
  const shouldResetLegacySound = merged.soundPreferenceVersion !== 2;
  return {
    ...merged,
    soundPreferenceVersion: 2,
    visitCount: Number.isFinite(Number(merged.visitCount)) ? Number(merged.visitCount) : 0,
    stayMinutes: Number.isFinite(Number(merged.stayMinutes)) ? Number(merged.stayMinutes) : 0,
    favoriteCharacter: scenes[merged.favoriteCharacter] ? merged.favoriteCharacter : "weiyang",
    soundEnabled: shouldResetLegacySound ? false : merged.soundEnabled === true,
    silenceEnabled: merged.silenceEnabled !== false,
    slowText: merged.slowText !== false,
    volume: clampVolume(merged.volume ?? 0.55),
    sceneVolumes: {
      weiyang: clampVolume(sceneVolumes.weiyang ?? 1),
      boming: clampVolume(sceneVolumes.boming ?? 1),
      fangxian: clampVolume(sceneVolumes.fangxian ?? 1)
    },
    sceneState: sanitizeSceneState(merged.sceneState),
    visualState: sanitizeVisualState(merged.visualState),
    events: Array.isArray(merged.events) ? merged.events.slice(-30) : []
  };
}

function sanitizeSceneState(value) {
  const source = value && typeof value === "object" ? value : {};
  const fangxian = source.fangxian && typeof source.fangxian === "object" ? source.fangxian : {};
  const catPosition = CAT_POSITIONS.some((item) => item.id === fangxian.catPosition)
    ? fangxian.catPosition
    : "under_lamp";
  return {
    fangxian: {
      catPosition,
      catPositionUpdatedAt: Number.isFinite(Number(fangxian.catPositionUpdatedAt))
        ? Number(fangxian.catPositionUpdatedAt)
        : 0,
      catPositionMinDurationMs: Number.isFinite(Number(fangxian.catPositionMinDurationMs))
        ? Number(fangxian.catPositionMinDurationMs)
        : 3 * 60 * 60 * 1000
    }
  };
}

function sanitizeVisualState(value) {
  const source = value && typeof value === "object" ? value : {};
  const weiyang = source.weiyang && typeof source.weiyang === "object" ? source.weiyang : {};
  const boming = source.boming && typeof source.boming === "object" ? source.boming : {};
  return {
    weiyang: {
      booksLevel: [0, 1, 2].includes(Number(weiyang.booksLevel)) ? Number(weiyang.booksLevel) : 1,
      booksUpdatedAt: Number.isFinite(Number(weiyang.booksUpdatedAt)) ? Number(weiyang.booksUpdatedAt) : 0,
      booksMinDurationMs: Number.isFinite(Number(weiyang.booksMinDurationMs))
        ? Number(weiyang.booksMinDurationMs)
        : 4 * 60 * 60 * 1000
    },
    boming: {
      cloudPreset: [1, 2, 3].includes(Number(boming.cloudPreset)) ? Number(boming.cloudPreset) : 1,
      cloudUpdatedAt: Number.isFinite(Number(boming.cloudUpdatedAt)) ? Number(boming.cloudUpdatedAt) : 0,
      cloudMinDurationMs: Number.isFinite(Number(boming.cloudMinDurationMs))
        ? Number(boming.cloudMinDurationMs)
        : 2 * 60 * 60 * 1000
    }
  };
}

function clampVolume(value) {
  return Math.min(1, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0));
}

function saveRecords() {
  localStorage.setItem("night-persona-records", JSON.stringify(records));
}

function updateSceneFrame() {
  if (!stageEl.value) return;
  const rect = stageEl.value.getBoundingClientRect();
  sceneFrame.width = rect.width;
  sceneFrame.height = rect.height;
}

function maybeUpdateSceneState(sceneId) {
  if (sceneId !== "fangxian") return;
  const state = records.sceneState.fangxian;
  const timestamp = Date.now();
  const elapsed = timestamp - (state.catPositionUpdatedAt || 0);
  const minDuration = state.catPositionMinDurationMs || 3 * 60 * 60 * 1000;
  if (state.catPosition && elapsed < minDuration) return;
  if (state.catPosition && Math.random() >= 0.35) {
    state.catPositionUpdatedAt = timestamp;
    state.catPositionMinDurationMs = randomBetween(2, 8) * 60 * 60 * 1000;
    return;
  }
  state.catPosition = pickWeightedCatPosition(state.catPosition);
  state.catPositionUpdatedAt = timestamp;
  state.catPositionMinDurationMs = randomBetween(2, 8) * 60 * 60 * 1000;
}

function maybeUpdateVisualState(sceneId) {
  const timestamp = Date.now();
  if (sceneId === "weiyang") {
    const state = records.visualState.weiyang;
    const elapsed = timestamp - (state.booksUpdatedAt || 0);
    const minDuration = state.booksMinDurationMs || 4 * 60 * 60 * 1000;
    if (elapsed >= minDuration) {
      if (Math.random() < 0.34) state.booksLevel = pickDifferentNumber([0, 1, 2], state.booksLevel);
      state.booksUpdatedAt = timestamp;
      state.booksMinDurationMs = randomBetween(3, 8) * 60 * 60 * 1000;
      saveRecords();
    }
  }
  if (sceneId === "boming") {
    const state = records.visualState.boming;
    const elapsed = timestamp - (state.cloudUpdatedAt || 0);
    const minDuration = state.cloudMinDurationMs || 2 * 60 * 60 * 1000;
    if (elapsed >= minDuration) {
      if (Math.random() < 0.5) state.cloudPreset = pickDifferentNumber([1, 2, 3], state.cloudPreset);
      state.cloudUpdatedAt = timestamp;
      state.cloudMinDurationMs = randomBetween(2, 6) * 60 * 60 * 1000;
      saveRecords();
    }
  }
}

function pickDifferentNumber(pool, current) {
  const candidates = pool.filter((item) => item !== Number(current));
  return candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
}

function resetSceneVisualRuntime(sceneId) {
  window.clearTimeout(visualTimer);
  window.clearTimeout(visualResetTimer);
  lampState.value = "normal";
  doorLightState.value = "normal";
  if (view.value !== "room" || isLeaving.value) return;
  scheduleSceneVisualCue(sceneId, randomBetween(18000, 42000));
}

function scheduleSceneVisualCue(sceneId, delay = randomBetween(90000, 240000)) {
  window.clearTimeout(visualTimer);
  visualTimer = window.setTimeout(() => {
    if (view.value !== "room" || isLeaving.value || currentScene.value.id !== sceneId) return;
    triggerSceneVisualCue(sceneId);
    scheduleSceneVisualCue(sceneId);
  }, delay);
}

function triggerSceneVisualCue(sceneId) {
  window.clearTimeout(visualResetTimer);
  if (sceneId === "weiyang") {
    lampState.value = "bright";
    visualResetTimer = window.setTimeout(() => {
      lampState.value = "normal";
    }, randomBetween(5200, 8600));
    return;
  }
  if (sceneId === "boming") {
    const state = records.visualState.boming;
    state.cloudPreset = pickDifferentNumber([1, 2, 3], state.cloudPreset);
    state.cloudUpdatedAt = Date.now();
    saveRecords();
    return;
  }
  if (sceneId === "fangxian") {
    doorLightState.value = "bright";
    visualResetTimer = window.setTimeout(() => {
      doorLightState.value = "normal";
    }, randomBetween(2200, 3600));
  }
}

function pickWeightedCatPosition(currentId) {
  const pool = CAT_POSITIONS.filter((item) => item.id !== currentId);
  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let cursor = Math.random() * total;
  for (const item of pool) {
    cursor -= item.weight;
    if (cursor <= 0) return item.id;
  }
  return pool[0]?.id || "under_lamp";
}

function getCatPositionLabel() {
  const catPosition = records.sceneState.fangxian?.catPosition || "under_lamp";
  return CAT_POSITIONS.find((item) => item.id === catPosition)?.label || "路灯下面";
}

function buildSceneStateForRequest(sceneId) {
  const activeEvents = pruneRecentAudibleEvents().map((event) => ({
    id: event.id,
    label: event.label,
    source: event.source,
    ageSec: Math.max(0, Math.round((Date.now() - event.at) / 1000))
  }));
  return {
    recentAudibleEvents: activeEvents,
    catPosition: sceneId === "fangxian" ? getCatPositionLabel() : ""
  };
}

function enterScene(sceneId) {
  if (view.value !== "home" || spaceTransition.value !== "idle") return;
  window.clearTimeout(transitionTimer);
  window.clearTimeout(introTimer);
  stopVoiceLines();
  roomSession += 1;
  const sessionSnapshot = roomSession;
  isReplying.value = false;
  isLeaving.value = false;
  currentSceneId.value = sceneId;
  pendingSceneId.value = sceneId;
  records.favoriteCharacter = sceneId;
  records.visitCount += 1;
  maybeUpdateSceneState(sceneId);
  maybeUpdateVisualState(sceneId);
  saveRecords();
  spaceTransition.value = "home-out";
  if (records.soundEnabled) {
    resumeAudioEngine();
    playVoiceLine("intro", { sceneId, allowOutsideRoom: true });
  }
  transitionTimer = window.setTimeout(() => {
    view.value = "room";
    pendingSceneId.value = "";
    messages.value = [];
    clearEventLine();
    recentAudibleEvents.value = [];
    resetAmbientEventState(sceneId);
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    enteredAt.value = Date.now();
    lastFallbackKey.value = "";
    fallbackStreak.value = 0;
    recentFallbackReplies.value = {};
    roomUiVisible.value = true;
    roomUiLocked.value = false;
    composerFocused.value = false;
    soundPanelVisible.value = false;
    touchActivity("user");
    resetSceneVisualRuntime(sceneId);
    addEvent(`去了${currentScene.value.place}`);
    spaceTransition.value = "room-in";
    introTimer = window.setTimeout(() => {
    if (view.value === "room" && sessionSnapshot === roomSession) {
        addMessage(pickSceneLine(currentScene.value.introPool, currentScene.value.intro), "role", { includeInHistory: false });
      }
    }, 820);
    if (records.soundEnabled) {
      window.setTimeout(() => {
        if (view.value === "room" && sessionSnapshot === roomSession) startAmbientSound({ fadeIn: true });
      }, 980);
    }
    transitionTimer = window.setTimeout(() => {
      spaceTransition.value = "idle";
    }, 960);
  }, 520);
}

function leaveScene() {
  if (isLeaving.value || view.value !== "room") return;
  window.clearTimeout(transitionTimer);
  window.clearTimeout(introTimer);
  isLeaving.value = true;
  roomSession += 1;
  isReplying.value = false;
  soundPanelVisible.value = false;
  roomUiVisible.value = false;
  addMessage(pickSceneLine(currentScene.value.leavePool, currentScene.value.replies.leave), "role", { includeInHistory: false });
  playVoiceLine("leave");
  persistStay();
  fadeAudio(0, 1300);
  window.clearTimeout(visualTimer);
  window.clearTimeout(visualResetTimer);
  window.setTimeout(() => {
    if (view.value === "room") spaceTransition.value = "room-out";
  }, 420);
  window.setTimeout(() => {
    view.value = "home";
    roomUiVisible.value = true;
    roomUiLocked.value = false;
    stopAmbientSound();
    spaceTransition.value = "home-in";
    transitionTimer = window.setTimeout(() => {
      spaceTransition.value = "idle";
      isLeaving.value = false;
    }, 620);
  }, 1900);
}

function sendMessage() {
  if (!inputText.value || isReplying.value || view.value !== "room") return;
  const userText = inputText.value;
  const sceneSnapshot = currentScene.value;
  const sessionSnapshot = roomSession;
  inputText.value = "";
  addMessage(userText, "user");
  touchActivity("user");
  isReplying.value = true;
  const delay = records.slowText ? 520 : 160;
  window.setTimeout(async () => {
    const reply = await requestRoleReply(userText, sceneSnapshot);
    if (view.value === "room" && sessionSnapshot === roomSession) {
      addMessage(reply, "role");
      isReplying.value = false;
      touchActivity("system");
    }
  }, delay);
}

async function requestRoleReply(userText, sceneSnapshot) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        character: sceneSnapshot.id,
        userInput: userText,
        messages: buildChatHistory(),
        timeState: timeState.value.label,
        ambience: sceneSnapshot.ambience.base,
        sceneState: buildSceneStateForRequest(sceneSnapshot.id)
      })
    });

    if (!response.ok) throw new Error("chat_request_failed");
    const data = await response.json();
    if (data.reply) return data.reply;
    return getLocalFallbackReply(sceneSnapshot, userText);
  } catch {
    return getLocalFallbackReply(sceneSnapshot, userText);
  } finally {
    window.clearTimeout(timeout);
  }
}

function getLocalFallbackReply(sceneSnapshot, userText) {
  const keyBase = sceneSnapshot.id;
  const nextKey = `${sceneSnapshot.id}.${getFallbackKey(userText.trim())}`;
  const streak = lastFallbackKey.value === nextKey ? fallbackStreak.value + 1 : 1;
  const result = getFallbackReply(sceneSnapshot, userText, {
    streak,
    recentReplies: recentFallbackReplies.value[keyBase] || []
  });

  lastFallbackKey.value = `${sceneSnapshot.id}.${result.key}`;
  fallbackStreak.value = streak;
  recentFallbackReplies.value = {
    ...recentFallbackReplies.value,
    [keyBase]: [...(recentFallbackReplies.value[keyBase] || []), result.reply].slice(-6)
  };
  return result.reply;
}

function buildChatHistory() {
  return messages.value
    .filter((message) => message.includeInHistory !== false)
    .slice(-8)
    .map((message) => ({
      role: message.type === "user" ? "user" : "assistant",
      content: message.text
    }))
    .filter((message) => message.content && message.content.length <= 240);
}

function addMessage(text, type, options = {}) {
  messages.value.push({
    id: makeId(),
    text,
    type,
    includeInHistory: options.includeInHistory !== false
  });
  nextTick(() => {
    if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight;
  });
}

function addEvent(text) {
  records.events.push({ id: makeId(), text, at: Date.now() });
  records.events = records.events.slice(-30);
  saveRecords();
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function touchActivity(source = "system") {
  const timestamp = Date.now();
  now.value = timestamp;
  if (source === "user") {
    lastUserActivity.value = timestamp;
    idleStage.value = 0;
  }
  if (source === "user" || source === "ui") {
    lastUiActivity.value = timestamp;
    roomUiVisible.value = true;
  }
}

function showRoomUi() {
  touchActivity("ui");
}

function hideRoomUi() {
  if (roomUiLocked.value) return;
  if (composerFocused.value) return;
  roomUiVisible.value = false;
  soundPanelVisible.value = false;
}

function toggleRoomUiLock() {
  roomUiLocked.value = !roomUiLocked.value;
  roomUiVisible.value = true;
  soundPanelVisible.value = false;
  touchActivity("ui");
}

function toggleSoundPanel() {
  showRoomUi();
  soundPanelVisible.value = !soundPanelVisible.value;
}

function handleSceneVolumeInput() {
  showRoomUi();
  updateSound();
}

function onRoomPointerDown(event) {
  const target = event.target;
  if (target instanceof HTMLElement && target.closest(".composer, .room-fab, .sound-panel")) return;
  gesture.pointerId = event.pointerId;
  gesture.startX = event.clientX;
  gesture.startY = event.clientY;
  gesture.tracking = true;
}

function onRoomPointerUp(event) {
  if (!gesture.tracking || gesture.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - gesture.startX;
  const deltaY = event.clientY - gesture.startY;
  const fromLeftEdge = gesture.startX <= 36;
  resetGesture();

  if (fromLeftEdge && deltaX > 84 && Math.abs(deltaY) < 56) {
    leaveScene();
    return;
  }

  if (Math.abs(deltaX) < 12 && Math.abs(deltaY) < 12) {
    if (roomUiVisible.value && !composerFocused.value) {
      hideRoomUi();
      return;
    }
    showRoomUi();
  }
}

function resetGesture() {
  gesture.pointerId = null;
  gesture.startX = 0;
  gesture.startY = 0;
  gesture.tracking = false;
}

function onComposerFocus() {
  composerFocused.value = true;
  showRoomUi();
}

function onComposerBlur() {
  composerFocused.value = false;
}

function checkSilence() {
  if (view.value !== "room") return;
  now.value = Date.now();
  const elapsed = Date.now() - lastUserActivity.value;
  const uiElapsed = Date.now() - lastUiActivity.value;
  if (!roomUiLocked.value && !composerFocused.value && uiElapsed > 4200) {
    hideRoomUi();
  }
  if (elapsed > 120000) {
    if (idleStage.value >= 3) return;
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    addEvent(`环境变化 · ${ambientLine.value}`);
    idleStage.value = 3;
    return;
  }
  if (elapsed > 60000) {
    if (idleStage.value >= 2) return;
    if (records.silenceEnabled) {
      const line = pickNonRepeatingLine(currentScene.value.silence, lastAutoSilenceLine.value);
      lastAutoSilenceLine.value = line;
      addMessage(line, "role", { includeInHistory: false });
    }
    idleStage.value = 2;
    return;
  }
  if (elapsed > 30000) {
    if (idleStage.value >= 1) return;
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    idleStage.value = 1;
  }
}

function pickNonRepeatingLine(list, lastLine) {
  return pickNonRepeatingItem(list, [lastLine]);
}

function pickSceneLine(pool, fallback) {
  if (Array.isArray(pool) && pool.length) return randomItem(pool);
  return fallback || "";
}

function persistStay() {
  if (view.value !== "room") return;
  records.stayMinutes += Math.max(1, Math.round((Date.now() - enteredAt.value) / 60000));
  saveRecords();
}

function setupAudio() {
  if (audio) return audio;
  audio = {
    context: null,
    master: null,
    nodes: [],
    ambientSource: null,
    ambientGain: null,
    ambientToken: "",
    ambientEl: null,
    nextAmbientEl: null,
    ambientLevel: 1,
    nextAmbientLevel: 0,
    fade: 1,
    fadeTimer: 0,
    loopTimer: 0,
    crossfadeTimer: 0,
    eventTimer: 0,
    eventEls: [],
    voiceEls: []
  };
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (AudioContext) {
    const context = new AudioContext();
    const master = context.createGain();
    master.connect(context.destination);
    audio.context = context;
    audio.master = master;
  }
  updateSound();
  return audio;
}

function resumeAudioEngine() {
  const engine = setupAudio();
  if (engine?.context?.state === "suspended") {
    engine.context.resume().catch(() => {});
  }
  return engine;
}

function startAmbientSound(options = {}) {
  const engine = resumeAudioEngine();
  if (!engine) return;
  stopAmbientSound(false);
  if (!records.soundEnabled) return;
  engine.fade = options.fadeIn ? 0 : 1;
  const source = ambientAudioFiles[currentScene.value.id];
  if (source) {
    if (engine.context) {
      startBufferedAmbient(engine, source, currentScene.value.id);
      if (options.fadeIn) fadeAudio(1, 2400);
      return;
    }
    const element = createAudioElement(source, false);
    engine.ambientEl = element;
    engine.ambientLevel = 1;
    engine.nextAmbientLevel = 0;
    armAmbientElement(engine, element, source);
    updateSound();
    element.play().then(() => {
      scheduleAmbientEvent(randomBetween(FIRST_EVENT_DELAY[0], FIRST_EVENT_DELAY[1]));
    }).catch(() => {
      startSyntheticAmbient(engine);
    });
    if (options.fadeIn) fadeAudio(1, 2400);
    return;
  }
  startSyntheticAmbient(engine);
  if (options.fadeIn) fadeAudio(1, 2400);
}

async function startBufferedAmbient(engine, source, sceneId) {
  const token = makeId();
  engine.ambientToken = token;
  try {
    const buffer = await loadAmbientBuffer(engine.context, source);
    if (
      !records.soundEnabled ||
      view.value !== "room" ||
      isLeaving.value ||
      currentScene.value.id !== sceneId ||
      engine.ambientToken !== token
    ) {
      return;
    }
    const sourceNode = engine.context.createBufferSource();
    const gainNode = engine.context.createGain();
    sourceNode.buffer = buffer;
    sourceNode.loop = true;
    sourceNode.connect(gainNode);
    gainNode.connect(engine.context.destination);
    engine.ambientSource = sourceNode;
    engine.ambientGain = gainNode;
    updateSound();
    sourceNode.start(0);
    scheduleAmbientEvent(randomBetween(FIRST_EVENT_DELAY[0], FIRST_EVENT_DELAY[1]));
  } catch {
    if (records.soundEnabled && view.value === "room" && currentScene.value.id === sceneId) {
      startSyntheticAmbient(engine);
    }
  }
}

function loadAmbientBuffer(context, source) {
  if (!ambientBufferCache.has(source)) {
    ambientBufferCache.set(
      source,
      fetch(source)
        .then((response) => {
          if (!response.ok) throw new Error("ambient_fetch_failed");
          return response.arrayBuffer();
        })
        .then((buffer) => context.decodeAudioData(buffer))
    );
  }
  return ambientBufferCache.get(source);
}

function startSyntheticAmbient(engine = setupAudio()) {
  if (!engine?.context || !engine.master) return;
  if (engine.context.state === "suspended") engine.context.resume();
  const baseMap = { weiyang: 210, boming: 132, fangxian: 92 };
  const modMap = { weiyang: 19, boming: 31, fangxian: 47 };
  const osc = engine.context.createOscillator();
  const gain = engine.context.createGain();
  osc.type = currentScene.value.id === "weiyang" ? "triangle" : "sine";
  osc.frequency.value = baseMap[currentScene.value.id];
  gain.gain.value = currentSceneGain() * 0.28;
  osc.connect(gain);
  gain.connect(engine.master);
  osc.start();

  const low = engine.context.createOscillator();
  const lowGain = engine.context.createGain();
  low.type = "sine";
  low.frequency.value = modMap[currentScene.value.id];
  lowGain.gain.value = currentSceneGain() * 0.18;
  low.connect(lowGain);
  lowGain.connect(engine.master);
  low.start();
  engine.nodes = [osc, low, gain, lowGain];
  updateSound();
}

function stopAmbientSound(clear = true) {
  if (!audio) return;
  window.clearInterval(audio.fadeTimer);
  window.clearTimeout(audio.loopTimer);
  window.clearInterval(audio.crossfadeTimer);
  window.clearTimeout(audio.eventTimer);
  audio.ambientToken = "";
  if (audio.ambientSource) {
    try { audio.ambientSource.stop(); } catch {}
    try { audio.ambientSource.disconnect(); } catch {}
    audio.ambientSource = null;
  }
  if (audio.ambientGain) {
    try { audio.ambientGain.disconnect(); } catch {}
    audio.ambientGain = null;
  }
  if (audio.ambientEl) {
    audio.ambientEl.pause();
    audio.ambientEl.currentTime = 0;
    audio.ambientEl.ontimeupdate = null;
    audio.ambientEl.onended = null;
    audio.ambientEl.onloadedmetadata = null;
    audio.ambientEl.src = "";
    audio.ambientEl = null;
  }
  if (audio.nextAmbientEl) {
    audio.nextAmbientEl.pause();
    audio.nextAmbientEl.currentTime = 0;
    audio.nextAmbientEl.ontimeupdate = null;
    audio.nextAmbientEl.onended = null;
    audio.nextAmbientEl.onloadedmetadata = null;
    audio.nextAmbientEl.src = "";
    audio.nextAmbientEl = null;
  }
  audio.eventEls.forEach((entry) => {
    entry.element.pause();
    entry.element.src = "";
  });
  audio.eventEls = [];
  audio.nodes.forEach((node) => {
    if (typeof node.stop === "function") {
      try { node.stop(); } catch {}
    }
    try { node.disconnect(); } catch {}
  });
  if (clear) audio.nodes = [];
  audio.fade = 1;
  audio.ambientLevel = 1;
  audio.nextAmbientLevel = 0;
}

function stopVoiceLines() {
  if (!audio) return;
  audio.voiceEls.forEach((element) => {
    element.pause();
    element.src = "";
  });
  audio.voiceEls = [];
}

function currentSceneGain() {
  return (ambientVolumes[currentScene.value.id] || 0.5) * (records.sceneVolumes[currentScene.value.id] ?? 1);
}

function updateSound() {
  if (!audio) return;
  const fade = audio.fade ?? 1;
  if (audio.master) {
    audio.master.gain.value = records.soundEnabled ? records.volume * 0.2 * fade : 0;
  }
  if (audio.ambientGain) {
    audio.ambientGain.gain.value = records.soundEnabled ? records.volume * currentSceneGain() * fade : 0;
  }
  if (audio.ambientEl) {
    audio.ambientEl.volume = records.soundEnabled ? records.volume * currentSceneGain() * fade * (audio.ambientLevel ?? 1) : 0;
  }
  if (audio.nextAmbientEl) {
    audio.nextAmbientEl.volume = records.soundEnabled ? records.volume * currentSceneGain() * fade * (audio.nextAmbientLevel ?? 0) : 0;
  }
  audio.eventEls.forEach((entry) => {
    entry.element.volume = records.soundEnabled
      ? records.volume * (records.sceneVolumes[entry.sceneId] ?? 1) * entry.volume * fade
      : 0;
  });
}

function fadeAudio(target, duration = 700, onDone) {
  const engine = setupAudio();
  if (!engine) return;
  window.clearInterval(engine.fadeTimer);
  const start = performance.now();
  const from = engine.fade ?? 1;
  const to = clampVolume(target);
  engine.fadeTimer = window.setInterval(() => {
    const progress = Math.min(1, (performance.now() - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    engine.fade = from + (to - from) * eased;
    updateSound();
    if (progress >= 1) {
      window.clearInterval(engine.fadeTimer);
      engine.fade = to;
      updateSound();
      if (onDone) onDone();
    }
  }, 40);
}

function toggleSound() {
  showRoomUi();
  if (!records.soundEnabled) {
    records.soundEnabled = true;
    saveRecords();
    startAmbientSound({ fadeIn: true });
    window.setTimeout(() => {
      if (records.soundEnabled && view.value === "room" && currentScene.value.id === "weiyang") {
        playVoiceLine("intro");
      }
    }, 360);
  } else {
    fadeAudio(0, 650, () => {
      records.soundEnabled = false;
      saveRecords();
      stopAmbientSound();
      stopVoiceLines();
      updateSound();
    });
  }
  updateSound();
}

function createAudioElement(source, loop) {
  const element = new Audio(source);
  element.preload = "auto";
  element.loop = loop;
  element.setAttribute("playsinline", "true");
  return element;
}

function armAmbientElement(engine, element, source) {
  element.onloadedmetadata = () => scheduleAmbientLoop(engine, element, source);
  element.onended = () => {
    if (engine.ambientEl === element && records.soundEnabled && view.value === "room" && !isLeaving.value) {
      beginAmbientCrossfade(engine, element, source);
    }
  };
}

function scheduleAmbientLoop(engine, element, source) {
  window.clearTimeout(engine.loopTimer);
  if (!records.soundEnabled || view.value !== "room" || engine.ambientEl !== element) return;
  const duration = Number.isFinite(element.duration) ? element.duration * 1000 : 38000;
  const delay = Math.max(2500, duration - AMBIENT_CROSSFADE_MS);
  engine.loopTimer = window.setTimeout(() => {
    beginAmbientCrossfade(engine, element, source);
  }, delay);
}

function beginAmbientCrossfade(engine, currentElement, source) {
  if (!records.soundEnabled || view.value !== "room" || isLeaving.value || engine.ambientEl !== currentElement || engine.nextAmbientEl) return;
  const nextElement = createAudioElement(source, false);
  nextElement.volume = 0;
  engine.nextAmbientEl = nextElement;
  engine.nextAmbientLevel = 0;
  armAmbientElement(engine, nextElement, source);
  nextElement.play().then(() => {
    window.clearInterval(engine.crossfadeTimer);
    const startedAt = performance.now();
    engine.crossfadeTimer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / AMBIENT_CROSSFADE_MS);
      const eased = progress * progress * (3 - 2 * progress);
      engine.ambientLevel = 1 - eased;
      engine.nextAmbientLevel = eased;
      updateSound();
      if (progress >= 1) {
        window.clearInterval(engine.crossfadeTimer);
        currentElement.pause();
        currentElement.src = "";
        engine.ambientEl = nextElement;
        engine.nextAmbientEl = null;
        engine.ambientLevel = 1;
        engine.nextAmbientLevel = 0;
        updateSound();
        scheduleAmbientLoop(engine, nextElement, source);
      }
    }, 40);
  }).catch(() => {
    engine.nextAmbientEl = null;
    scheduleAmbientLoop(engine, currentElement, source);
  });
}

function scheduleAmbientEvent(delay = randomBetween(EVENT_DELAY[0], EVENT_DELAY[1])) {
  if (!audio) return;
  window.clearTimeout(audio.eventTimer);
  if (!records.soundEnabled || view.value !== "room" || isLeaving.value) return;
  audio.eventTimer = window.setTimeout(() => {
    playAmbientEvent();
    scheduleAmbientEvent();
  }, delay);
}

function playAmbientEvent() {
  if (!audio || !records.soundEnabled || view.value !== "room" || isLeaving.value) return;
  const list = ambientEventFiles[currentScene.value.id] || [];
  if (!list.length) return;
  const item = pickAmbientEvent(list, currentScene.value.id);
  if (!item) return;
  const element = createAudioElement(item.source, false);
  element.volume = records.volume * (records.sceneVolumes[currentScene.value.id] ?? 1) * item.volume * (audio.fade ?? 1);
  recordAudibleEvent(item);
  maybeShowEventLine(item);
  const entry = { element, sceneId: currentScene.value.id, volume: item.volume };
  element.onended = () => {
    audio.eventEls = audio.eventEls.filter((item) => item !== entry);
    element.src = "";
  };
  audio.eventEls.push(entry);
  element.play().catch(() => {
    audio.eventEls = audio.eventEls.filter((item) => item !== entry);
  });
}

function pickAmbientEvent(list, sceneId) {
  const timestamp = Date.now();
  const state = ambientEventState[sceneId] || { lastPlayedAt: {}, recentIds: [] };
  const eligible = list.filter((item) => {
    const lastPlayedAt = state.lastPlayedAt[item.id] || 0;
    const enoughTimePassed = timestamp - lastPlayedAt >= (item.minIntervalMs || 0);
    const recentlyPlayed = state.recentIds.includes(item.id);
    return enoughTimePassed && !recentlyPlayed;
  });
  const pool = eligible.length ? eligible : list.filter((item) => {
    const lastPlayedAt = state.lastPlayedAt[item.id] || 0;
    return timestamp - lastPlayedAt >= Math.max(45000, Math.round((item.minIntervalMs || 0) * 0.5));
  });
  const picked = pickWeightedItem((pool.length ? pool : list), "weight");
  state.lastPlayedAt[picked.id] = timestamp;
  state.recentIds = [...state.recentIds, picked.id].slice(-2);
  ambientEventState[sceneId] = state;
  return picked;
}

function pickWeightedItem(list, key) {
  const total = list.reduce((sum, item) => sum + (Number(item[key]) || 1), 0);
  let cursor = Math.random() * total;
  for (const item of list) {
    cursor -= Number(item[key]) || 1;
    if (cursor <= 0) return item;
  }
  return list[0];
}

function resetAmbientEventState(sceneId) {
  ambientEventState[sceneId] = { lastPlayedAt: {}, recentIds: [] };
}

function recordAudibleEvent(item) {
  const timestamp = Date.now();
  const label = resolveEventText(item.label);
  if (!label) return;
  recentAudibleEvents.value = [
    ...pruneRecentAudibleEvents(),
    {
      id: item.id,
      label,
      source: item.sourceType || "environment",
      at: timestamp,
      expiresAt: timestamp + (item.expiresMs || 70000)
    }
  ].slice(-6);
}

function pruneRecentAudibleEvents() {
  const timestamp = Date.now();
  recentAudibleEvents.value = recentAudibleEvents.value.filter((event) => event.expiresAt > timestamp);
  return recentAudibleEvents.value;
}

function maybeShowEventLine(item) {
  const chance = item.displayChance || 0;
  if (!item.caption || Math.random() > chance) return;
  eventLine.value = resolveEventText(item.caption);
  window.clearTimeout(eventCaptionTimer);
  eventCaptionTimer = window.setTimeout(clearEventLine, 4200);
}

function resolveEventText(text) {
  return String(text || "").replace("{catPosition}", getCatPositionLabel()).trim();
}

function clearEventLine() {
  window.clearTimeout(eventCaptionTimer);
  eventLine.value = "";
}

function playVoiceLine(kind, options = {}) {
  if (!voiceLineEnabled) return;
  if (!records.soundEnabled) return;
  if (view.value !== "room" && !options.allowOutsideRoom) return;
  const engine = setupAudio();
  const sceneId = options.sceneId || currentScene.value.id;
  const item = voiceLineFiles[sceneId]?.[kind];
  if (!engine || !item) return;
  const element = createAudioElement(item.source, false);
  element.volume = records.volume * (records.sceneVolumes[sceneId] ?? 1) * item.volume;
  element.onended = () => {
    engine.voiceEls = engine.voiceEls.filter((entry) => entry !== element);
    element.src = "";
  };
  engine.voiceEls.push(element);
  element.play().catch(() => {
    engine.voiceEls = engine.voiceEls.filter((entry) => entry !== element);
  });
}

function randomBetween(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

watch(currentSceneId, () => {
  if (view.value === "room") {
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    soundPanelVisible.value = false;
    resetSceneVisualRuntime(currentScene.value.id);
    startAmbientSound();
  }
});

onMounted(() => {
  ambientLine.value = randomItem(currentScene.value.ambience.lines);
  nextTick(updateSceneFrame);
  if (typeof ResizeObserver !== "undefined") {
    sceneResizeObserver = new ResizeObserver(updateSceneFrame);
    if (stageEl.value) sceneResizeObserver.observe(stageEl.value);
  } else {
    window.addEventListener("resize", updateSceneFrame);
  }
  tickTimer = window.setInterval(checkSilence, 1000);
  window.addEventListener("beforeunload", persistStay);
});

onBeforeUnmount(() => {
  window.clearInterval(tickTimer);
  window.clearTimeout(transitionTimer);
  window.clearTimeout(introTimer);
  window.clearTimeout(eventCaptionTimer);
  window.clearTimeout(visualTimer);
  window.clearTimeout(visualResetTimer);
  if (sceneResizeObserver) sceneResizeObserver.disconnect();
  window.removeEventListener("resize", updateSceneFrame);
  window.removeEventListener("beforeunload", persistStay);
  stopAmbientSound();
  stopVoiceLines();
});
</script>
