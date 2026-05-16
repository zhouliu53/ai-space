<template>
  <main
    class="app"
    :data-view="view"
    :data-scene="currentScene.id"
    :data-silent-scene="isSilentScene ? 'true' : 'false'"
    :data-transition="spaceTransition || 'idle'"
    v-bind="sceneVisualAttributes"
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
          :class="{ entering: pendingSceneId === scene.id, 'share-target': sharedSceneId === scene.id }"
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
        <button
          v-for="scene in sceneList"
          :key="`share-${scene.id}`"
          class="home-share-button"
          type="button"
          :data-card="scene.id"
          :aria-label="`分享${scene.name}`"
          @click.stop="openShare(scene.id, 'home')"
        >
          ↗
        </button>
      </section>

      <button class="feedback-button" type="button" @click="openFeedback">
        反馈
      </button>

      <footer class="home-footer" aria-hidden="true"></footer>
    </section>

    <section class="room-view" aria-label="沉浸场景">
      <div class="stage" aria-hidden="true">
        <div class="scene-canvas">
          <div class="scene-bg"></div>
          <div class="visual-layer visual-cloud visual-cloud-back"></div>
          <div class="visual-layer visual-cloud visual-cloud-front"></div>
          <div class="visual-layer visual-train-window visual-train-far"></div>
          <div class="visual-layer visual-train-window visual-train-near"></div>
          <div class="visual-layer visual-train-sweep"></div>
          <div class="weather-layer"></div>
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
        class="icon-button room-fab share-fab"
        :class="{ hidden: !roomUiVisible }"
        type="button"
        aria-label="分享这个场景"
        @click="openShare(currentScene.id, 'room')"
      >
        ↗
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
        v-if="!isSilentScene"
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

      <section class="dialogue-zone" :class="{ 'silent-zone': isSilentScene }">
        <p class="ambient-line">{{ ambientLine }}</p>
        <p class="event-line" :class="{ visible: eventLine }">{{ eventLine }}</p>
        <div ref="logEl" class="message-log">
          <article v-for="message in visibleMessages" :key="message.id" class="bubble" :class="message.type">
            <span
              v-for="segment in getMessageSegments(message.text)"
              :key="`${message.id}-${segment.type}-${segment.text}`"
              :class="`bubble-${segment.type}`"
            >
              {{ segment.text }}
            </span>
          </article>
        </div>
      </section>

      <form
        v-if="!isSilentScene"
        class="composer"
        :class="{ hidden: !roomUiVisible }"
        @submit.prevent="sendMessage({ preserveFocus: true })"
        @pointerdown.stop="onComposerPointerDown"
        @pointerup.stop="onComposerPointerUp"
      >
        <input
          ref="composerInputEl"
          v-model.trim="inputText"
          :placeholder="currentScene.placeholder"
          :aria-readonly="isReplying ? 'true' : 'false'"
          autocomplete="off"
          enterkeyhint="send"
          maxlength="120"
          @beforeinput="onComposerBeforeInput"
          @keydown="onComposerKeyDown"
          @paste="onComposerEditEvent"
          @drop="onComposerEditEvent"
          @input="onComposerInput"
          @focus="onComposerFocus"
          @blur="onComposerBlur"
        />
        <button
          type="submit"
          aria-label="发送"
          tabindex="-1"
          :aria-disabled="isReplying || !inputText"
          @mousedown.prevent
          @touchstart.stop.prevent="onComposerSubmitTouchStart"
          @touchend.stop.prevent="onComposerSubmitTouchEnd"
          @touchcancel.stop.prevent="onComposerSubmitTouchCancel"
          @click.prevent="onComposerSubmitClick"
        >
          {{ isReplying ? "…" : "↗" }}
        </button>
      </form>
    </section>

    <section v-if="shareOpen" class="share-overlay" aria-label="分享邀请卡" @click.self="closeShare">
      <form class="share-dialog" @submit.prevent="shareGeneratedCard">
        <header>
          <h2>邀请卡</h2>
          <button type="button" aria-label="关闭分享" @click="closeShare">×</button>
        </header>
        <div class="share-preview" :class="{ loading: shareBusy && !shareImageUrl }">
          <img v-if="shareImageUrl" :src="shareImageUrl" alt="场景邀请卡预览" />
          <span v-else>生成中</span>
        </div>
        <p class="share-copy">{{ shareInviteText }}</p>
        <p class="share-link">{{ shareLink }}</p>
        <p class="share-status" :class="{ visible: shareStatus }">{{ shareStatus }}</p>
        <div class="share-actions">
          <a
            :class="{ disabled: !shareImageUrl }"
            :href="shareImageUrl || undefined"
            :download="shareDownloadName"
            @click="handleShareImageDownload"
          >
            保存图片
          </a>
          <button type="button" @click="copyShareLink">复制链接</button>
          <button type="submit" :disabled="shareBusy">
            {{ nativeShareAvailable ? "分享" : "复制链接" }}
          </button>
        </div>
      </form>
    </section>

    <section v-if="feedbackOpen" class="feedback-overlay" aria-label="反馈" @click.self="closeFeedback">
      <form class="feedback-dialog" @submit.prevent="submitFeedback">
        <header>
          <h2>反馈</h2>
          <button type="button" aria-label="关闭反馈" @click="closeFeedback">×</button>
        </header>
        <textarea
          ref="feedbackInputEl"
          v-model.trim="feedbackContent"
          maxlength="1200"
          placeholder="哪里不对、哪里想改，都可以写在这里。"
        ></textarea>
        <input
          v-model.trim="feedbackContact"
          maxlength="120"
          placeholder="联系方式，可不填"
          autocomplete="off"
        />
        <p class="feedback-status" :class="{ visible: feedbackStatus }">{{ feedbackStatus }}</p>
        <div class="feedback-actions">
          <button type="button" @click="closeFeedback">取消</button>
          <button type="submit" :disabled="feedbackSubmitting || !feedbackContent">
            {{ feedbackSubmitting ? "发送中" : "发送" }}
          </button>
        </div>
      </form>
    </section>

    <div class="space-curtain" aria-hidden="true"></div>
  </main>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { getFallbackKey, getFallbackReply, pickNonRepeatingItem, randomItem, scenes } from "./data/scenes";
import {
  buildSceneState,
  buildSceneVolumes,
  buildVisualState,
  getAmbientVolume,
  getAudioEventList,
  getSceneRequestState,
  getSyntheticAmbient,
  getVisualEventList,
  maybeUpdateSceneState as updateRuntimeSceneState,
  maybeUpdateVisualState as updateRuntimeVisualState,
  resolveSceneEventCaption,
  resolveSceneEventLabel,
  sceneRuntime
} from "./data/sceneRuntime";

const sceneIds = Object.keys(scenes);

const defaultRecords = {
  visitCount: 0,
  stayMinutes: 0,
  favoriteCharacter: sceneRuntime.defaultSceneId,
  soundEnabled: false,
  soundPreferenceVersion: 2,
  silenceEnabled: true,
  slowText: true,
  volume: 0.48,
  sceneVolumes: buildSceneVolumes(sceneIds),
  sceneState: buildSceneState(),
  visualState: buildVisualState(),
  events: []
};

const AMBIENT_CROSSFADE_MS = 9000;
const FIRST_EVENT_DELAY = [26000, 52000];
const EVENT_DELAY = [70000, 160000];
const sceneAssetUrls = {
  weiyang: [new URL("./assets/scene-weiyang-library.webp", import.meta.url).href],
  boming: [new URL("./assets/scene-boming-railing.webp", import.meta.url).href],
  fangxian: [
    new URL("./assets/scene-fangxian-storefront-cat-under-lamp.webp", import.meta.url).href,
    new URL("./assets/scene-fangxian-storefront-cat-near-door.webp", import.meta.url).href,
    new URL("./assets/scene-fangxian-storefront-cat-near-fangxian.webp", import.meta.url).href
  ],
  duchuan: {
    mobile: [
      new URL("./assets/scene-duchuan-outside-generated.png", import.meta.url).href,
      new URL("./assets/scene-duchuan-train-interior-empty-soft.png", import.meta.url).href
    ],
    desktop: [
      new URL("./assets/scene-duchuan-outside-generated.png", import.meta.url).href,
      new URL("./assets/scene-duchuan-train-interior-empty-soft.png", import.meta.url).href
    ]
  }
};
const shareCardImageUrls = {
  weiyang: [new URL("./assets/scene-weiyang-library.webp", import.meta.url).href],
  boming: [new URL("./assets/scene-boming-railing.webp", import.meta.url).href],
  fangxian: [new URL("./assets/scene-fangxian-storefront-cat-under-lamp.webp", import.meta.url).href],
  duchuan: [
    new URL("./assets/scene-duchuan-outside-generated.png", import.meta.url).href,
    new URL("./assets/scene-duchuan-train-interior-empty-soft.png", import.meta.url).href
  ]
};
const shareInviteLines = {
  weiyang: "我在「未央」听了一会儿雨，要不要也来坐坐？",
  boming: "我在「薄明」吹了一阵夜风，要不要也上来站会儿？",
  fangxian: "我在「方闲」的便利店门口停了一会儿，要不要也来买点夜色？",
  duchuan: "我在「渡川」坐了一程夜电车，要不要也来看看窗外？"
};
const preloadedSceneAssets = new Set();
const preloadingSceneAssets = new Map();

const initialShareContext = getInitialShareContext();
const sceneList = Object.values(scenes);
const records = reactive(loadRecords());
const view = ref("home");
const currentSceneId = ref(initialShareContext.sceneId || records.favoriteCharacter || sceneRuntime.defaultSceneId);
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
const composerInputEl = ref(null);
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
const feedbackOpen = ref(false);
const feedbackContent = ref("");
const feedbackContact = ref("");
const feedbackStatus = ref("");
const feedbackSubmitting = ref(false);
const feedbackInputEl = ref(null);
const sharedSceneId = ref(initialShareContext.sceneId);
const shareOpen = ref(false);
const shareSceneId = ref(initialShareContext.sceneId || sceneRuntime.defaultSceneId);
const shareImageUrl = ref("");
const shareStatus = ref("");
const shareBusy = ref(false);
const nativeShareAvailable = ref(false);
const lampState = ref("normal");
const doorLightState = ref("normal");
const trainLightState = ref("normal");
const trainMotionState = ref("stopped");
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
let silentFlowTimer = 0;
let audio = null;
let roomSession = 0;
let composerSubmitPointerId = null;
let composerSubmitTouchActive = false;
let lastComposerControlSubmitAt = 0;
let analyticsTimer = 0;
let analyticsClientId = "";
let analyticsSessionId = "";
let analyticsStayAnchor = Date.now();
let shareImageBlob = null;
let shareFile = null;
const silentFlowState = {
  phase: "between",
  nextStationAt: 0,
  stationCount: 0,
  passengerBeside: false
};
const ambientBufferCache = new Map();
const recentSceneEvents = ref([]);
const ambientEventState = reactive({});

const currentScene = computed(() => scenes[currentSceneId.value]);
const shareScene = computed(() => scenes[shareSceneId.value] || currentScene.value);
const shareInviteText = computed(() => getShareInviteText(shareScene.value.id));
const shareLink = computed(() => buildShareLink(shareScene.value.id));
const shareDownloadName = computed(() => `cijian-${shareScene.value.id}.png`);
const isSilentScene = computed(() => Boolean(getSilentSceneConfig(currentScene.value.id)));
const visibleMessages = computed(() => {
  const displayMessages = messages.value.filter((message) => ["role", "scene", "user"].includes(message.type));
  if (isSilentScene.value) {
    return displayMessages.filter((message) => message.type !== "user").slice(-1);
  }
  return displayMessages.slice(-2);
});
const sceneVisualAttributes = computed(() => ({
  "data-cat-position": records.sceneState.fangxian?.catPosition || sceneRuntime.sceneStateDefaults.fangxian.catPosition,
  "data-lamp-state": lampState.value,
  "data-cloud-preset": records.visualState.boming?.cloudPreset ?? sceneRuntime.visualStateDefaults.boming.cloudPreset,
  "data-door-light": doorLightState.value,
  "data-train-light": trainLightState.value,
  "data-train-motion": isSilentSceneId(currentScene.value.id) ? trainMotionState.value : "moving"
}));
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
    favoriteCharacter: scenes[merged.favoriteCharacter] ? merged.favoriteCharacter : sceneRuntime.defaultSceneId,
    soundEnabled: shouldResetLegacySound ? false : merged.soundEnabled === true,
    silenceEnabled: merged.silenceEnabled !== false,
    slowText: merged.slowText !== false,
    volume: clampVolume(merged.volume ?? 0.55),
    sceneVolumes: buildSceneVolumes(sceneIds, sceneVolumes),
    sceneState: buildSceneState(merged.sceneState),
    visualState: buildVisualState(merged.visualState),
    events: Array.isArray(merged.events) ? merged.events.slice(-30) : []
  };
}

function clampVolume(value) {
  return Math.min(1, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0));
}

function saveRecords() {
  localStorage.setItem("night-persona-records", JSON.stringify(records));
}

function maybeUpdateSceneState(sceneId) {
  updateRuntimeSceneState(records.sceneState, sceneId, randomBetween);
}

function maybeUpdateVisualState(sceneId) {
  if (updateRuntimeVisualState(records.visualState, sceneId, randomBetween)) saveRecords();
}

function resetSceneVisualRuntime(sceneId) {
  const silentConfig = getSilentSceneConfig(sceneId);
  window.clearTimeout(visualTimer);
  window.clearTimeout(visualResetTimer);
  lampState.value = "normal";
  doorLightState.value = "normal";
  trainLightState.value = "normal";
  trainMotionState.value = silentConfig?.initialMotionState || "moving";
  if (view.value !== "room" || isLeaving.value || silentConfig) return;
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
  const event = pickWeightedItem(getVisualEventList(sceneId), "weight");
  if (!event) return;
  applyVisualEvent(event);
  recordSceneEvent(event);
  maybeShowEventLine(event);
}

function scheduleVisualReset(callback, delay) {
  visualResetTimer = window.setTimeout(callback, delay);
}

function applyVisualEvent(event) {
  const visual = event.visual;
  if (!visual) return;
  if (visual.kind === "dataAttribute") {
    const target = {
      lampState,
      doorLightState,
      trainLightState
    }[visual.key];
    if (!target) return;
    target.value = visual.value;
    scheduleVisualReset(() => {
      target.value = visual.resetValue || "normal";
    }, resolveDuration(visual.durationMs, 3000));
  }
  if (visual.kind === "bomingCloudState") {
    records.visualState.boming.cloudPreset = 1;
    records.visualState.boming.cloudUpdatedAt = Date.now();
    saveRecords();
  }
}

function resolveDuration(value, fallback) {
  if (Array.isArray(value)) return randomBetween(value[0], value[1]);
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function preloadSceneAssets(sceneId) {
  const urls = getSceneAssetUrls(sceneId);
  const pendingUrls = urls.filter((url) => !preloadedSceneAssets.has(url));
  if (!pendingUrls.length) return Promise.resolve();
  if (preloadingSceneAssets.has(sceneId)) return preloadingSceneAssets.get(sceneId);
  const promise = Promise.allSettled(pendingUrls.map(preloadImage)).then(() => {
    pendingUrls.forEach((url) => preloadedSceneAssets.add(url));
    preloadingSceneAssets.delete(sceneId);
  });
  preloadingSceneAssets.set(sceneId, promise);
  return promise;
}

function getSceneAssetUrls(sceneId) {
  const urls = sceneAssetUrls[sceneId] || [];
  if (Array.isArray(urls)) return urls;
  return isMobilePerfViewport() ? (urls.mobile || urls.desktop || []) : (urls.desktop || urls.mobile || []);
}

function isMobilePerfViewport() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(pointer: coarse), (max-width: 640px)").matches;
}

function preloadImage(url) {
  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = async () => {
      try {
        if (image.decode) await image.decode();
      } catch {}
      resolve();
    };
    image.onerror = () => resolve();
    image.src = url;
    if (image.complete) resolve();
  });
}

function waitFor(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function getSilentSceneConfig(sceneId) {
  return sceneRuntime.silentScenes?.[sceneId] || null;
}

function isSilentSceneId(sceneId) {
  return Boolean(getSilentSceneConfig(sceneId));
}

function isFastFlowTest() {
  return localStorage.getItem("ai-space-test-fast-flow") === "1";
}

function resolveSilentDelay(value, fallback) {
  if (isFastFlowTest()) return Math.min(resolveDuration(value, fallback), 3600);
  return resolveDuration(value, fallback);
}

function resetSilentFlowState(sceneId) {
  const silentConfig = getSilentSceneConfig(sceneId);
  const delays = silentConfig?.flow?.delays || {};
  silentFlowState.phase = "between";
  silentFlowState.stationCount = 0;
  silentFlowState.passengerBeside = false;
  silentFlowState.nextStationAt = Date.now() + resolveDuration(delays.nextStation, 300000);
}

function setSceneMotion(state, sceneId = currentScene.value.id) {
  if (!getSilentSceneConfig(sceneId) || currentScene.value.id !== sceneId) return;
  trainMotionState.value = state === "moving" ? "moving" : "stopped";
  updateSound();
}

function addSilentSceneLine(text) {
  if (!text) return;
  addMessage(text, "scene", { includeInHistory: false });
}

function scheduleSilentSceneFlow(sceneId, delay = randomBetween(120000, 210000)) {
  window.clearTimeout(silentFlowTimer);
  if (!isSilentSceneId(sceneId) || view.value !== "room" || isLeaving.value) return;
  const sessionSnapshot = roomSession;
  silentFlowTimer = window.setTimeout(() => {
    if (view.value !== "room" || isLeaving.value || currentScene.value.id !== sceneId || sessionSnapshot !== roomSession) return;
    playSilentSceneFlow(sceneId);
  }, resolveSilentDelay(delay, 120000));
}

function playSilentSceneFlow(sceneId) {
  const silentConfig = getSilentSceneConfig(sceneId);
  if (!silentConfig) return;
  const flowConfig = silentConfig.flow || {};
  const delays = flowConfig.delays || {};
  const steps = flowConfig.steps || {};
  const passengerConfig = flowConfig.passenger || {};
  const timestamp = Date.now();
  let event = null;
  let nextDelay = resolveDuration(delays.between, 150000);

  if (silentFlowState.phase === "between") {
    setSceneMotion(silentConfig.ambientWhenMotionState || "moving", sceneId);
    const shouldApproachStation = timestamp >= silentFlowState.nextStationAt || (isFastFlowTest() && silentFlowState.stationCount === 0);
    if (shouldApproachStation) {
      event = steps.approach;
      silentFlowState.phase = "doors_open";
      nextDelay = resolveDuration(delays.approachToOpen, 12000);
    } else {
      event = randomItem(flowConfig.cruiseEvents || []);
      nextDelay = resolveDuration(delays.cruise, 150000);
    }
  } else if (silentFlowState.phase === "doors_open") {
    setSceneMotion("stopped", sceneId);
    event = steps.doorsOpen;
    silentFlowState.phase = "boarding";
    nextDelay = resolveDuration(delays.openToBoarding, 8500);
  } else if (silentFlowState.phase === "boarding") {
    setSceneMotion("stopped", sceneId);
    if (silentFlowState.passengerBeside && Math.random() < (passengerConfig.leaveBesideChance ?? 0.52)) {
      event = steps.leaveBeside;
      silentFlowState.passengerBeside = false;
    } else if (!silentFlowState.passengerBeside && Math.random() < (passengerConfig.boardChance ?? 0.42)) {
      event = Math.random() < (passengerConfig.sitBesideChance ?? 0.52) ? steps.sitBeside : steps.board;
      silentFlowState.passengerBeside = event?.id === "seat_sinks";
    } else {
      event = steps.doorsClose;
    }
    if (event?.id === "doors_close") {
      silentFlowState.phase = "between";
      silentFlowState.stationCount += 1;
      silentFlowState.nextStationAt = timestamp + resolveDuration(delays.nextStationAfterStop, 390000);
      nextDelay = resolveDuration(delays.between, 150000);
      window.setTimeout(() => setSceneMotion(silentConfig.ambientWhenMotionState || "moving", sceneId), delays.resumeMotion ?? 1400);
    } else {
      silentFlowState.phase = "doors_close";
      nextDelay = resolveDuration(delays.passengerToClose, 7000);
    }
  } else {
    event = steps.doorsClose;
    silentFlowState.phase = "between";
    silentFlowState.stationCount += 1;
    silentFlowState.nextStationAt = timestamp + resolveDuration(delays.nextStationAfterStop, 390000);
    nextDelay = resolveDuration(delays.between, 150000);
    window.setTimeout(() => setSceneMotion(silentConfig.ambientWhenMotionState || "moving", sceneId), delays.resumeMotion ?? 1400);
  }

  if (!event) return;
  addSilentSceneLine(event.line);
  if (event.eventLine) {
    eventLine.value = event.eventLine;
    window.clearTimeout(eventCaptionTimer);
    eventCaptionTimer = window.setTimeout(clearEventLine, flowConfig.eventCaptionDurationMs ?? 6200);
  }
  if (event.visualState) {
    window.clearTimeout(visualResetTimer);
    trainLightState.value = event.visualState;
    scheduleVisualReset(() => {
      trainLightState.value = "normal";
    }, event.visualState === "station" ? (flowConfig.visualDurations?.station ?? 6400) : (flowConfig.visualDurations?.default ?? 3600));
  }
  recordSceneEvent({
    id: event.id,
    type: "environment",
    aiContext: {
      label: event.eventLine || event.line.replace(/\s+/g, " "),
      source: "environment",
      expiresMs: 90000
    }
  });
  scheduleSilentSceneFlow(sceneId, nextDelay);
}

function buildSceneStateForRequest(sceneId) {
  const activeEvents = pruneRecentSceneEvents().map((event) => ({
    id: event.id,
    label: event.label,
    source: event.source,
    ageSec: Math.max(0, Math.round((Date.now() - event.at) / 1000))
  }));
  return {
    ...getSceneRequestState(sceneId, records.sceneState),
    recentSceneEvents: activeEvents,
    recentAudibleEvents: activeEvents
  };
}

async function enterScene(sceneId) {
  if (view.value !== "home" || spaceTransition.value !== "idle" || pendingSceneId.value) return;
  if (sharedSceneId.value === sceneId) sharedSceneId.value = "";
  reportStayDelta("enter_scene");
  sendAnalyticsEvent("scene_enter", { sceneId, view: "room" });
  window.clearTimeout(transitionTimer);
  window.clearTimeout(introTimer);
  window.clearTimeout(silentFlowTimer);
  pendingSceneId.value = sceneId;
  const maxPreloadWait = isMobilePerfViewport() ? 420 : 700;
  await Promise.race([preloadSceneAssets(sceneId), waitFor(maxPreloadWait)]);
  if (view.value !== "home" || spaceTransition.value !== "idle" || pendingSceneId.value !== sceneId) return;
  stopVoiceLines();
  roomSession += 1;
  const sessionSnapshot = roomSession;
  isReplying.value = false;
  isLeaving.value = false;
  currentSceneId.value = sceneId;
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
    recentSceneEvents.value = [];
    resetAmbientEventState(sceneId);
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    if (isSilentSceneId(sceneId)) resetSilentFlowState(sceneId);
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
    if (isSilentSceneId(sceneId)) {
      const silentConfig = getSilentSceneConfig(sceneId);
      const flowConfig = silentConfig?.flow || {};
      introTimer = window.setTimeout(() => {
        if (view.value === "room" && sessionSnapshot === roomSession) {
          addSilentSceneLine((silentConfig?.entryLines || []).join("\n\n"));
          window.setTimeout(() => {
            if (view.value === "room" && sessionSnapshot === roomSession && currentScene.value.id === sceneId) {
              setSceneMotion(silentConfig?.ambientWhenMotionState || "moving", sceneId);
            }
          }, flowConfig.firstMoveDelayMs ?? 1800);
          scheduleSilentSceneFlow(sceneId, flowConfig.firstFlowDelayMs ?? 90000);
        }
      }, 820);
    } else {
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
    }
    if (isSilentSceneId(sceneId) && records.soundEnabled) {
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
  window.clearTimeout(silentFlowTimer);
  isLeaving.value = true;
  roomSession += 1;
  isReplying.value = false;
  soundPanelVisible.value = false;
  roomUiVisible.value = false;
  if (isSilentScene.value) {
    addSilentSceneLine(randomItem(getSilentSceneConfig(currentScene.value.id)?.leaveLines || []));
  } else {
    addMessage(pickSceneLine(currentScene.value.leavePool, currentScene.value.replies.leave), "role", { includeInHistory: false });
    playVoiceLine("leave");
  }
  reportStayDelta("leave_scene");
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

function sendMessage(options = {}) {
  if (isSilentScene.value || !inputText.value || isReplying.value || view.value !== "room") return;
  const userText = inputText.value;
  const sceneSnapshot = currentScene.value;
  const sessionSnapshot = roomSession;
  const shouldPreserveFocus = options.preserveFocus !== false && isComposerInputActive();
  inputText.value = "";
  if (options.preserveFocus !== false) focusComposerInput({ force: !shouldPreserveFocus });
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
      restoreComposerAfterReply(shouldPreserveFocus);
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

function getMessageSegments(text) {
  const normalized = String(text || "").trim();
  const match = normalized.match(/^（([^）]{1,36})）\s*([\s\S]*)$/);
  if (!match) return [{ type: "speech", text: normalized }];
  const segments = [{ type: "action", text: match[1] }];
  if (match[2]?.trim()) segments.push({ type: "speech", text: match[2].trim() });
  return segments;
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

function openFeedback() {
  if (shareOpen.value) closeShare();
  feedbackOpen.value = true;
  feedbackStatus.value = "";
  nextTick(() => {
    feedbackInputEl.value?.focus?.();
  });
}

function closeFeedback() {
  if (feedbackSubmitting.value) return;
  feedbackOpen.value = false;
  feedbackStatus.value = "";
}

function getInitialShareContext() {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      sceneId: resolveSceneId(params.get("scene")),
      source: params.get("source") === "share" ? "share" : ""
    };
  } catch {
    return { sceneId: "", source: "" };
  }
}

function resolveSceneId(value) {
  const sceneId = String(value || "").trim();
  return scenes[sceneId] ? sceneId : "";
}

function getShareInviteText(sceneId) {
  return shareInviteLines[sceneId] || "我在「此间」待了一会儿，要不要也来坐坐？";
}

function buildShareLink(sceneId) {
  try {
    const url = new URL(window.location.href);
    url.pathname = "/";
    url.hash = "";
    url.search = "";
    url.searchParams.set("scene", resolveSceneId(sceneId) || sceneRuntime.defaultSceneId);
    url.searchParams.set("source", "share");
    return url.toString();
  } catch {
    return "/";
  }
}

function openShare(sceneId, source = "home") {
  const resolvedSceneId = resolveSceneId(sceneId) || currentScene.value.id;
  if (feedbackOpen.value) closeFeedback();
  shareSceneId.value = resolvedSceneId;
  shareOpen.value = true;
  shareStatus.value = "";
  nativeShareAvailable.value = typeof navigator.share === "function";
  sendAnalyticsEvent("share_click", { sceneId: resolvedSceneId, reason: source });
  ensureShareCard().catch(() => {
    shareStatus.value = "邀请卡生成失败，可以先复制链接。";
  });
}

function closeShare() {
  if (shareBusy.value) return;
  shareOpen.value = false;
  shareStatus.value = "";
  resetShareImage();
}

function resetShareImage() {
  if (shareImageUrl.value) URL.revokeObjectURL(shareImageUrl.value);
  shareImageUrl.value = "";
  shareImageBlob = null;
  shareFile = null;
}

async function ensureShareCard() {
  if (shareImageBlob && shareImageUrl.value) return;
  const scene = shareScene.value;
  shareBusy.value = true;
  try {
    const blob = await renderShareCard(scene);
    resetShareImage();
    shareImageBlob = blob;
    shareFile = typeof File === "function" ? new File([blob], `cijian-${scene.id}.png`, { type: "image/png" }) : null;
    shareImageUrl.value = URL.createObjectURL(blob);
  } finally {
    shareBusy.value = false;
  }
}

async function renderShareCard(scene) {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas_unavailable");

  context.fillStyle = "#070914";
  context.fillRect(0, 0, width, height);
  const imageUrls = shareCardImageUrls[scene.id] || [];
  for (const url of imageUrls) {
    const image = await loadShareImage(url);
    drawImageCover(context, image, 0, 0, width, height);
  }

  const topShade = context.createLinearGradient(0, 0, 0, height);
  topShade.addColorStop(0, "rgba(5, 7, 14, 0.16)");
  topShade.addColorStop(0.48, "rgba(5, 7, 14, 0.12)");
  topShade.addColorStop(0.78, "rgba(5, 7, 14, 0.64)");
  topShade.addColorStop(1, "rgba(5, 7, 14, 0.9)");
  context.fillStyle = topShade;
  context.fillRect(0, 0, width, height);

  context.fillStyle = "rgba(248, 246, 235, 0.9)";
  context.font = '700 96px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.textBaseline = "top";
  context.fillText(scene.name, 88, 858);

  context.fillStyle = "rgba(248, 246, 235, 0.58)";
  context.font = '400 38px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText(`此间 · ${scene.place}`, 92, 800);

  context.fillStyle = "rgba(248, 246, 235, 0.82)";
  context.font = '400 48px "PingFang SC", "Microsoft YaHei", sans-serif';
  drawWrappedText(context, getShareInviteText(scene.id), 92, 988, 880, 68, 3);

  drawRoundedRect(context, 78, 1240, 924, 104, 28, "rgba(8, 11, 20, 0.58)");
  context.fillStyle = "rgba(232, 191, 116, 0.88)";
  context.font = '600 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("打开这处夜里的小空间", 112, 1262);
  context.fillStyle = "rgba(248, 246, 235, 0.62)";
  context.font = '400 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText(compactShareLink(buildShareLink(scene.id)), 112, 1304);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("share_card_failed"));
    }, "image/png", 0.92);
  });
}

function loadShareImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("share_image_failed"));
    image.src = url;
  });
}

function drawImageCover(context, image, x, y, width, height) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  const sourceWidth = imageRatio > targetRatio ? image.naturalHeight * targetRatio : image.naturalWidth;
  const sourceHeight = imageRatio > targetRatio ? image.naturalHeight : image.naturalWidth / targetRatio;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function drawRoundedRect(context, x, y, width, height, radius, fillStyle) {
  context.save();
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
  context.fillStyle = fillStyle;
  context.fill();
  context.restore();
}

function drawWrappedText(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const chars = [...String(text || "")];
  let line = "";
  let lineCount = 0;
  for (const char of chars) {
    const nextLine = line + char;
    if (context.measureText(nextLine).width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        context.fillText(trimTextToWidth(context, `${line}…`, maxWidth), x, y);
        return;
      }
      context.fillText(line, x, y);
      y += lineHeight;
      line = char;
    } else {
      line = nextLine;
    }
  }
  if (line) context.fillText(line, x, y);
}

function trimTextToWidth(context, text, maxWidth) {
  let value = String(text || "");
  while (value.length > 1 && context.measureText(value).width > maxWidth) {
    value = `${value.slice(0, -2)}…`;
  }
  return value;
}

function compactShareLink(link) {
  try {
    const url = new URL(link);
    return `${url.host}${url.pathname}${url.search}`;
  } catch {
    return link;
  }
}

async function shareGeneratedCard() {
  const sceneId = shareScene.value.id;
  if (shareBusy.value) return;
  try {
    await ensureShareCard();
    if (navigator.share) {
      const files = shareFile ? [shareFile] : [];
      const canShareFiles = files.length > 0 && (!navigator.canShare || navigator.canShare({ files }));
      const payload = {
        title: `此间 · ${shareScene.value.name}`,
        text: shareInviteText.value,
        url: shareLink.value
      };
      if (canShareFiles) payload.files = files;
      let successReason = canShareFiles ? "native_file" : "native_link";
      try {
        await navigator.share(payload);
      } catch (error) {
        if (error?.name === "AbortError") throw error;
        if (!canShareFiles) throw error;
        successReason = "native_link";
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url
        });
      }
      shareStatus.value = "已打开系统分享。";
      sendAnalyticsEvent("share_success", { sceneId, reason: successReason });
      return;
    }
    await copyShareLink();
  } catch (error) {
    if (error?.name === "AbortError") {
      shareStatus.value = "已取消分享。";
      return;
    }
    shareStatus.value = "分享失败，可以复制链接。";
  }
}

async function copyShareLink() {
  const sceneId = shareScene.value.id;
  try {
    await copyTextToClipboard(shareLink.value);
    shareStatus.value = shareImageUrl.value ? "链接已复制，可以保存图片一起发出。" : "链接已复制。";
    sendAnalyticsEvent("share_copy", { sceneId, reason: "link" });
  } catch {
    shareStatus.value = "复制失败，可以手动复制链接。";
  }
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("copy_failed");
}

function handleShareImageDownload(event) {
  if (!shareImageUrl.value) {
    event.preventDefault();
    ensureShareCard().catch(() => {
      shareStatus.value = "图片生成失败。";
    });
  }
}

async function submitFeedback() {
  const content = feedbackContent.value.trim();
  if (!content || feedbackSubmitting.value) return;
  feedbackSubmitting.value = true;
  feedbackStatus.value = "";
  try {
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        contact: feedbackContact.value.trim(),
        sceneId: currentScene.value.id,
        view: view.value,
        page: window.location.pathname,
        clientId: analyticsClientId,
        sessionId: analyticsSessionId,
        localStats: getLocalStatsSnapshot()
      })
    });
    if (!response.ok) throw new Error("feedback_failed");
    feedbackStatus.value = "已收到，谢谢。";
    feedbackContent.value = "";
    feedbackContact.value = "";
    sendAnalyticsEvent("feedback_submit", { reason: "feedback" });
    window.setTimeout(() => {
      if (feedbackStatus.value === "已收到，谢谢。") closeFeedback();
    }, 900);
  } catch {
    feedbackStatus.value = "发送失败，稍后再试。";
  } finally {
    feedbackSubmitting.value = false;
  }
}

function initAnalytics() {
  analyticsClientId = getOrCreateBrowserId("night-persona-client-id", localStorage);
  analyticsSessionId = getOrCreateBrowserId("night-persona-session-id", sessionStorage);
  analyticsStayAnchor = Date.now();
  sendAnalyticsEvent("app_open");
  if (initialShareContext.source === "share" && initialShareContext.sceneId) {
    sendAnalyticsEvent("share_open", { sceneId: initialShareContext.sceneId, view: "home", reason: "link" });
  }
  analyticsTimer = window.setInterval(() => {
    reportStayDelta("heartbeat");
  }, 30000);
}

function getOrCreateBrowserId(key, storage) {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const id = makeId();
    storage.setItem(key, id);
    return id;
  } catch {
    return makeId();
  }
}

function getLocalStatsSnapshot() {
  return {
    visitCount: records.visitCount,
    stayMinutes: records.stayMinutes,
    favoriteCharacter: records.favoriteCharacter,
    soundEnabled: records.soundEnabled
  };
}

function buildAnalyticsPayload(type, extra = {}) {
  return {
    type,
    clientId: analyticsClientId,
    sessionId: analyticsSessionId,
    sceneId: extra.sceneId || currentScene.value.id,
    view: extra.view || view.value,
    reason: extra.reason || "",
    source: extra.source || "",
    durationMs: extra.durationMs || 0,
    localStats: getLocalStatsSnapshot(),
    clientTime: new Date().toISOString()
  };
}

function sendAnalyticsEvent(type, extra = {}, options = {}) {
  if (!analyticsClientId || !analyticsSessionId) return;
  const payload = buildAnalyticsPayload(type, extra);
  const text = JSON.stringify(payload);
  if (options.beacon && navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics/event", new Blob([text], { type: "application/json" }));
    return;
  }
  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: text,
    keepalive: options.keepalive === true
  }).catch(() => {});
}

function reportStayDelta(reason, options = {}) {
  const timestamp = Date.now();
  const durationMs = Math.max(0, timestamp - analyticsStayAnchor);
  analyticsStayAnchor = timestamp;
  if (!options.force && durationMs < 1000) return;
  sendAnalyticsEvent("stay_delta", { reason, durationMs }, options);
}

function handlePageExit() {
  persistStay();
  reportStayDelta("page_exit", { force: true, beacon: true });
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

function onComposerPointerDown(event) {
  touchActivity("ui");
  const submitButton = getComposerSubmitButton(event);
  composerSubmitPointerId = submitButton ? event.pointerId : null;
  if (submitButton) {
    keepComposerInputSession();
    event.preventDefault();
  }
}

function onComposerPointerUp(event) {
  touchActivity("ui");
  if (Date.now() - lastComposerControlSubmitAt < 500) {
    composerSubmitPointerId = null;
    return;
  }
  const submitButton = getComposerSubmitButton(event);
  const shouldSubmit = submitButton && composerSubmitPointerId === event.pointerId;
  composerSubmitPointerId = null;
  if (!shouldSubmit) return;
  event.preventDefault();
  submitFromComposerControl();
}

function onComposerSubmitTouchStart() {
  touchActivity("ui");
  composerSubmitTouchActive = true;
  keepComposerInputSession();
}

function onComposerSubmitTouchEnd() {
  touchActivity("ui");
  if (!composerSubmitTouchActive) return;
  composerSubmitTouchActive = false;
  if (Date.now() - lastComposerControlSubmitAt < 500) return;
  submitFromComposerControl();
}

function onComposerSubmitTouchCancel() {
  composerSubmitTouchActive = false;
}

function onComposerSubmitClick() {
  if (Date.now() - lastComposerControlSubmitAt < 500) return;
  submitFromComposerControl();
}

function submitFromComposerControl() {
  lastComposerControlSubmitAt = Date.now();
  keepComposerInputSession();
  sendMessage({ preserveFocus: true });
  keepComposerInputSession();
}

function getComposerSubmitButton(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return null;
  return target.closest('button[type="submit"]');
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

function onComposerBeforeInput(event) {
  if (!isReplying.value) return;
  event.preventDefault();
  keepComposerInputSession();
}

function onComposerKeyDown(event) {
  if (!isReplying.value) return;
  const key = event.key || "";
  const shortcut = key.toLowerCase();
  const editsText =
    key.length === 1 ||
    ["Backspace", "Delete", "Enter"].includes(key) ||
    ((event.ctrlKey || event.metaKey) && ["v", "x", "z", "y"].includes(shortcut));
  if (!editsText) return;
  event.preventDefault();
  keepComposerInputSession();
}

function onComposerEditEvent(event) {
  if (!isReplying.value) return;
  event.preventDefault();
  keepComposerInputSession();
}

function onComposerInput() {
  if (!isReplying.value) return;
  inputText.value = "";
  keepComposerInputSession();
}

function isComposerInputActive() {
  return typeof document !== "undefined" && document.activeElement === composerInputEl.value;
}

function keepComposerInputSession() {
  const element = composerInputEl.value;
  if (!element || isComposerInputActive()) return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
  composerFocused.value = isComposerInputActive();
}

function restoreComposerAfterReply(shouldRestore) {
  if (!shouldRestore) return;
  const forceFocus = !isMobilePerfViewport();
  focusComposerInput({ force: forceFocus, moveCaret: forceFocus });
  if (forceFocus) {
    window.setTimeout(() => focusComposerInput({ force: true, moveCaret: true }), 32);
  }
}

function focusComposerInput(options = {}) {
  const { force = true, moveCaret = true } = options;
  nextTick(() => {
    if (view.value !== "room" || isSilentScene.value || isLeaving.value) return;
    const element = composerInputEl.value;
    if (!element) return;
    if (!isComposerInputActive() && force) {
      try {
        element.focus({ preventScroll: true });
      } catch {
        element.focus();
      }
    }
    if (moveCaret && isComposerInputActive() && typeof element.setSelectionRange === "function") {
      const end = element.value.length;
      element.setSelectionRange(end, end);
    }
    composerFocused.value = isComposerInputActive();
  });
}

function checkSilence() {
  if (view.value !== "room") return;
  now.value = Date.now();
  const elapsed = Date.now() - lastUserActivity.value;
  const uiElapsed = Date.now() - lastUiActivity.value;
  if (!roomUiLocked.value && !composerFocused.value && uiElapsed > 4200) {
    hideRoomUi();
  }
  if (isSilentScene.value) {
    const silentConfig = getSilentSceneConfig(currentScene.value.id);
    const silenceConfig = silentConfig?.silence || {};
    if (elapsed > (silenceConfig.ambientRefreshMs ?? 240000)) {
      if (idleStage.value >= 3) return;
      ambientLine.value = randomItem(currentScene.value.ambience.lines);
      idleStage.value = 3;
      return;
    }
    if (elapsed > (silenceConfig.ambientLineMs ?? 90000)) {
      if (idleStage.value >= 1) return;
      ambientLine.value = randomItem(currentScene.value.ambience.lines);
      idleStage.value = 1;
    }
    return;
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
  const elapsed = Date.now() - enteredAt.value;
  if (elapsed < 1000) return;
  records.stayMinutes += Math.max(1, Math.round(elapsed / 60000));
  enteredAt.value = Date.now();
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
  const source = sceneRuntime.ambientAudio[currentScene.value.id];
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
  const syntheticAmbient = getSyntheticAmbient(currentScene.value.id);
  const osc = engine.context.createOscillator();
  const gain = engine.context.createGain();
  osc.type = syntheticAmbient.oscillator;
  osc.frequency.value = syntheticAmbient.baseFrequency;
  gain.gain.value = currentSceneGain() * 0.28;
  osc.connect(gain);
  gain.connect(engine.master);
  osc.start();

  const low = engine.context.createOscillator();
  const lowGain = engine.context.createGain();
  low.type = "sine";
  low.frequency.value = syntheticAmbient.modFrequency;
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
  return getAmbientVolume(currentScene.value.id) * (records.sceneVolumes[currentScene.value.id] ?? 1);
}

function currentSceneAmbientGate() {
  const silentConfig = getSilentSceneConfig(currentScene.value.id);
  const requiredMotionState = silentConfig?.ambientWhenMotionState;
  return requiredMotionState && trainMotionState.value !== requiredMotionState ? 0 : 1;
}

function updateSound() {
  if (!audio) return;
  const fade = audio.fade ?? 1;
  const ambientGate = currentSceneAmbientGate();
  if (audio.master) {
    audio.master.gain.value = records.soundEnabled ? records.volume * 0.2 * fade : 0;
  }
  if (audio.ambientGain) {
    audio.ambientGain.gain.value = records.soundEnabled ? records.volume * currentSceneGain() * ambientGate * fade : 0;
  }
  if (audio.ambientEl) {
    audio.ambientEl.volume = records.soundEnabled ? records.volume * currentSceneGain() * ambientGate * fade * (audio.ambientLevel ?? 1) : 0;
  }
  if (audio.nextAmbientEl) {
    audio.nextAmbientEl.volume = records.soundEnabled ? records.volume * currentSceneGain() * ambientGate * fade * (audio.nextAmbientLevel ?? 0) : 0;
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
      if (records.soundEnabled && view.value === "room" && sceneRuntime.voiceLines[currentScene.value.id]?.intro) {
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
  const list = getAudioEventList(currentScene.value.id);
  if (!list.length) return;
  const item = pickAmbientEvent(list, currentScene.value.id);
  if (!item) return;
  const element = createAudioElement(item.audio.source, false);
  const eventVolume = item.audio.volume ?? 1;
  element.volume = records.volume * (records.sceneVolumes[currentScene.value.id] ?? 1) * eventVolume * (audio.fade ?? 1);
  recordSceneEvent(item);
  maybeShowEventLine(item);
  const entry = { element, sceneId: currentScene.value.id, volume: eventVolume };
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

function recordSceneEvent(item) {
  const timestamp = Date.now();
  const label = resolveSceneEventLabel(item, records.sceneState);
  if (!label) return;
  recentSceneEvents.value = [
    ...pruneRecentSceneEvents(),
    {
      id: item.id,
      label,
      source: item.aiContext?.source || item.type || "environment",
      at: timestamp,
      expiresAt: timestamp + (item.aiContext?.expiresMs || 70000)
    }
  ].slice(-6);
}

function pruneRecentSceneEvents() {
  const timestamp = Date.now();
  recentSceneEvents.value = recentSceneEvents.value.filter((event) => event.expiresAt > timestamp);
  return recentSceneEvents.value;
}

function maybeShowEventLine(item) {
  const chance = item.caption?.chance || 0;
  const caption = resolveSceneEventCaption(item, records.sceneState);
  if (!caption || Math.random() > chance) return;
  eventLine.value = caption;
  window.clearTimeout(eventCaptionTimer);
  eventCaptionTimer = window.setTimeout(clearEventLine, 4200);
}

function clearEventLine() {
  window.clearTimeout(eventCaptionTimer);
  eventLine.value = "";
}

function playVoiceLine(kind, options = {}) {
  if (!sceneRuntime.voiceLinesEnabled) return;
  if (!records.soundEnabled) return;
  if (view.value !== "room" && !options.allowOutsideRoom) return;
  const engine = setupAudio();
  const sceneId = options.sceneId || currentScene.value.id;
  const item = sceneRuntime.voiceLines[sceneId]?.[kind];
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
  tickTimer = window.setInterval(checkSilence, 1000);
  initAnalytics();
  window.addEventListener("pagehide", handlePageExit);
  window.addEventListener("beforeunload", handlePageExit);
  const preloadQueue = [
    records.favoriteCharacter || sceneRuntime.defaultSceneId,
    ...sceneIds.filter((sceneId) => sceneId !== records.favoriteCharacter)
  ];
  preloadQueue.forEach((sceneId, index) => {
    window.setTimeout(() => {
      if (view.value === "home") preloadSceneAssets(sceneId);
    }, 2600 + index * 2200);
  });
});

onBeforeUnmount(() => {
  window.clearInterval(tickTimer);
  window.clearTimeout(transitionTimer);
  window.clearTimeout(introTimer);
  window.clearTimeout(eventCaptionTimer);
  window.clearTimeout(visualTimer);
  window.clearTimeout(visualResetTimer);
  window.clearTimeout(silentFlowTimer);
  window.clearInterval(analyticsTimer);
  reportStayDelta("component_unmount", { force: true, beacon: true });
  window.removeEventListener("pagehide", handlePageExit);
  window.removeEventListener("beforeunload", handlePageExit);
  resetShareImage();
  stopAmbientSound();
  stopVoiceLines();
});
</script>
