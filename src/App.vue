<template>
  <main class="app" :data-view="view" :data-scene="currentScene.id" :data-panel="activePanel || 'none'">
    <section class="home-view" aria-label="选择今晚去哪儿">
      <div class="city-layer" aria-hidden="true">
        <span class="moon"></span>
        <span class="building b1"></span>
        <span class="building b2"></span>
        <span class="building b3"></span>
        <span class="road"></span>
      </div>

      <header class="home-header">
        <p class="kicker">Night Persona Space</p>
        <h1>夜晚人格空间</h1>
        <p>今晚不用做什么。选一个地方，待一会儿。</p>
      </header>

      <section class="scene-grid">
        <button
          v-for="scene in sceneList"
          :key="scene.id"
          class="scene-card"
          type="button"
          :data-card="scene.id"
          @click="enterScene(scene.id)"
        >
          <span class="scene-symbol">{{ scene.symbol }}</span>
          <span>
            <strong>{{ scene.name }}</strong>
            <em>{{ scene.place }}</em>
            <small v-for="line in scene.homeLines" :key="line">{{ line }}</small>
          </span>
        </button>
      </section>

      <footer class="home-footer">
        <button class="soft-button" type="button" @click="openPanel('records')">夜晚记录</button>
        <span>{{ visitText }}</span>
        <button class="soft-button" type="button" @click="openPanel('settings')">设置</button>
      </footer>
    </section>

    <section class="room-view" aria-label="沉浸场景">
      <div class="stage" aria-hidden="true">
        <div class="scene-bg"></div>
        <div class="weather-layer"></div>
        <div class="light-layer"></div>
        <div class="figure">
          <span class="figure-head"></span>
          <span class="figure-body"></span>
          <span class="figure-detail"></span>
        </div>
        <div class="foreground"></div>
      </div>

      <header class="room-topbar">
        <button class="icon-button" type="button" aria-label="返回首页" @click="leaveScene">‹</button>
        <div>
          <strong>{{ currentScene.name }}</strong>
          <span>{{ currentScene.place }} · {{ timeState.label }}</span>
        </div>
        <button class="icon-button" type="button" aria-label="声音开关" @click="toggleSound">
          {{ records.soundEnabled ? "♪" : "×" }}
        </button>
      </header>

      <aside class="scene-status">
        <span>{{ currentScene.ambience.base }}</span>
        <span>{{ currentScene.temperature }}</span>
        <span>{{ stayLabel }}</span>
      </aside>

      <section class="dialogue-zone">
        <p class="ambient-line">{{ ambientLine }}</p>
        <div ref="logEl" class="message-log">
          <article v-for="message in messages" :key="message.id" class="bubble" :class="message.type">
            {{ message.text }}
          </article>
        </div>
      </section>

      <section class="action-dock" aria-label="场景动作">
        <button
          v-for="action in currentScene.actions"
          :key="action.id"
          type="button"
          @click="triggerAction(action)"
        >
          <span>{{ action.icon }}</span>
          {{ action.label }}
        </button>
      </section>

      <form class="composer" @submit.prevent="sendMessage">
        <input v-model.trim="inputText" :disabled="isReplying" :placeholder="currentScene.placeholder" maxlength="120" />
        <button type="submit" :disabled="isReplying || !inputText">{{ isReplying ? "听着" : "递过去" }}</button>
      </form>

      <nav class="room-tabs" aria-label="场景面板">
        <button type="button" @click="openPanel('records')">记录</button>
        <button type="button" @click="openPanel('ambience')">声景</button>
        <button type="button" @click="openPanel('settings')">设置</button>
      </nav>
    </section>

    <aside class="side-panel" aria-live="polite">
      <header>
        <strong>{{ panelTitle }}</strong>
        <button class="icon-button" type="button" aria-label="关闭" @click="activePanel = ''">×</button>
      </header>

      <section v-if="activePanel === 'records'" class="panel-body">
        <div class="record-card">
          <span>回来过</span>
          <strong>{{ Math.max(1, records.visitCount) }} 个夜晚</strong>
        </div>
        <div class="record-card">
          <span>停留过</span>
          <strong>{{ records.stayMinutes }} 分钟</strong>
        </div>
        <div class="record-card">
          <span>常去的地方</span>
          <strong>{{ scenes[records.favoriteCharacter]?.place || "深夜图书馆" }}</strong>
        </div>
        <ul class="history-list">
          <li v-for="item in recentEvents" :key="item.id">{{ item.text }}</li>
        </ul>
      </section>

      <section v-else-if="activePanel === 'ambience'" class="panel-body">
        <div class="sound-card">
          <span>当前底噪</span>
          <strong>{{ currentScene.ambience.base }}</strong>
          <p>{{ currentScene.ambience.detail }}</p>
        </div>
        <label class="range-line">
          <span>声景音量</span>
          <input v-model.number="records.volume" min="0" max="1" step="0.05" type="range" @input="saveRecords(); updateSound()" />
        </label>
        <button class="wide-button" type="button" @click="cycleAmbient">让场景动一下</button>
      </section>

      <section v-else-if="activePanel === 'settings'" class="panel-body">
        <label class="setting-line">
          <span>环境音</span>
          <input v-model="records.soundEnabled" type="checkbox" @change="saveRecords(); updateSound()" />
        </label>
        <label class="setting-line">
          <span>自动沉默回应</span>
          <input v-model="records.silenceEnabled" type="checkbox" @change="saveRecords" />
        </label>
        <label class="setting-line">
          <span>慢速打字感</span>
          <input v-model="records.slowText" type="checkbox" @change="saveRecords" />
        </label>
        <button class="danger-button" type="button" @click="clearRecords">清除本地记录</button>
      </section>
    </aside>
  </main>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { getActionReply, getFallbackReply, randomItem, scenes } from "./data/scenes";

const defaultRecords = {
  visitCount: 0,
  stayMinutes: 0,
  favoriteCharacter: "weiyang",
  soundEnabled: true,
  silenceEnabled: true,
  slowText: true,
  volume: 0.55,
  actionCounts: {},
  events: []
};

const sceneList = Object.values(scenes);
const records = reactive(loadRecords());
const view = ref("home");
const activePanel = ref("");
const currentSceneId = ref(records.favoriteCharacter || "weiyang");
const inputText = ref("");
const messages = ref([]);
const ambientLine = ref("");
const isReplying = ref(false);
const isLeaving = ref(false);
const recentEvents = computed(() => records.events.slice(-8).reverse());
const logEl = ref(null);
const enteredAt = ref(Date.now());
const lastUserActivity = ref(Date.now());
const idleStage = ref(0);
const lastAutoSilenceLine = ref("");
const lastActionKey = ref("");
const actionStreak = ref(0);
const recentActionReplies = ref({});
const lastFallbackKey = ref("");
const fallbackStreak = ref(0);
const recentFallbackReplies = ref({});
const now = ref(Date.now());
let tickTimer = 0;
let audio = null;
let roomSession = 0;

const currentScene = computed(() => scenes[currentSceneId.value]);
const visitText = computed(() => `第 ${Math.max(1, records.visitCount)} 个夜晚`);
const timeState = computed(() => {
  const hour = new Date(now.value).getHours();
  if (hour >= 4 && hour < 6) return { key: "dawn", label: "快天亮" };
  if (hour >= 1 && hour < 4) return { key: "after_midnight", label: "凌晨" };
  return { key: "late_night", label: "深夜" };
});
const stayLabel = computed(() => {
  if (view.value !== "room") return "刚到";
  const minutes = Math.max(1, Math.floor((Date.now() - enteredAt.value) / 60000) + 1);
  return `待了 ${minutes} 分钟`;
});
const panelTitle = computed(() => {
  if (activePanel.value === "records") return "夜晚记录";
  if (activePanel.value === "ambience") return "声景";
  if (activePanel.value === "settings") return "设置";
  return "";
});

function loadRecords() {
  try {
    return sanitizeRecords(JSON.parse(localStorage.getItem("night-persona-records") || "{}"));
  } catch {
    return sanitizeRecords({});
  }
}

function sanitizeRecords(value) {
  const merged = { ...defaultRecords, ...(value && typeof value === "object" ? value : {}) };
  return {
    ...merged,
    visitCount: Number.isFinite(Number(merged.visitCount)) ? Number(merged.visitCount) : 0,
    stayMinutes: Number.isFinite(Number(merged.stayMinutes)) ? Number(merged.stayMinutes) : 0,
    favoriteCharacter: scenes[merged.favoriteCharacter] ? merged.favoriteCharacter : "weiyang",
    soundEnabled: Boolean(merged.soundEnabled),
    silenceEnabled: merged.silenceEnabled !== false,
    slowText: merged.slowText !== false,
    volume: Math.min(1, Math.max(0, Number.isFinite(Number(merged.volume)) ? Number(merged.volume) : 0.55)),
    actionCounts: merged.actionCounts && typeof merged.actionCounts === "object" ? merged.actionCounts : {},
    events: Array.isArray(merged.events) ? merged.events.slice(-30) : []
  };
}

function saveRecords() {
  localStorage.setItem("night-persona-records", JSON.stringify(records));
}

function enterScene(sceneId) {
  roomSession += 1;
  isReplying.value = false;
  isLeaving.value = false;
  currentSceneId.value = sceneId;
  records.favoriteCharacter = sceneId;
  records.visitCount += 1;
  saveRecords();
  view.value = "room";
  activePanel.value = "";
  messages.value = [];
  ambientLine.value = randomItem(currentScene.value.ambience.lines);
  enteredAt.value = Date.now();
  lastActionKey.value = "";
  actionStreak.value = 0;
  recentActionReplies.value = {};
  lastFallbackKey.value = "";
  fallbackStreak.value = 0;
  recentFallbackReplies.value = {};
  touchActivity("user");
  addMessage(currentScene.value.intro, "role", { includeInHistory: false });
  addEvent(`去了${currentScene.value.place}`);
  startAmbientSound();
}

function leaveScene() {
  if (isLeaving.value || view.value !== "room") return;
  isLeaving.value = true;
  roomSession += 1;
  isReplying.value = false;
  addMessage(currentScene.value.replies.leave, "role", { includeInHistory: false });
  persistStay();
  window.setTimeout(() => {
    view.value = "home";
    activePanel.value = "";
    stopAmbientSound();
  }, 520);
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
      touchActivity();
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
        messages: buildChatHistory(sceneSnapshot.id),
        timeState: timeState.value.label,
        ambience: sceneSnapshot.ambience.base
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
  const previousKey = lastFallbackKey.value;
  const draft = getFallbackReply(sceneSnapshot, userText, {
    streak: fallbackStreak.value,
    recentReplies: recentFallbackReplies.value[keyBase] || []
  });
  const nextKey = `${sceneSnapshot.id}.${draft.key}`;
  const streak = previousKey === nextKey ? fallbackStreak.value + 1 : 1;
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

function buildChatHistory(sceneId) {
  return messages.value
    .filter((message) => message.includeInHistory !== false)
    .slice(-8)
    .map((message) => ({
      role: message.type === "user" ? "user" : "assistant",
      content: message.text
    }))
    .filter((message) => message.content && message.content.length <= 240)
    .concat([]);
}

function triggerAction(action) {
  const key = `${currentScene.value.id}.${action.id}`;
  actionStreak.value = lastActionKey.value === key ? actionStreak.value + 1 : 1;
  lastActionKey.value = key;
  const reply = getActionReply(action, {
    streak: actionStreak.value,
    recentReplies: recentActionReplies.value[key] || []
  });
  records.actionCounts[key] = (records.actionCounts[key] || 0) + 1;
  addEvent(`${currentScene.value.name} · ${action.label}`);
  saveRecords();
  playEffect(action.tone);
  ambientLine.value = randomItem(currentScene.value.ambience.lines);
  addMessage(reply, "role", { includeInHistory: false });
  recentActionReplies.value = {
    ...recentActionReplies.value,
    [key]: [...(recentActionReplies.value[key] || []), reply].slice(-4)
  };
  touchActivity("user");
}

function cycleAmbient() {
  ambientLine.value = randomItem(currentScene.value.ambience.lines);
  addEvent(`声景变化 · ${ambientLine.value}`);
  playEffect(currentScene.value.id === "fangxian" ? "can" : currentScene.value.id === "boming" ? "wind" : "rain");
  touchActivity("user");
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
}

function checkSilence() {
  if (view.value !== "room") return;
  now.value = Date.now();
  const elapsed = Date.now() - lastUserActivity.value;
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
      playEffect(currentScene.value.id === "fangxian" ? "can" : currentScene.value.id === "boming" ? "wind" : "page");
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
  if (!Array.isArray(list) || !list.length) return "";
  if (list.length === 1) return list[0];
  const candidates = list.filter((item) => item !== lastLine);
  return randomItem(candidates.length ? candidates : list);
}

function persistStay() {
  if (view.value !== "room") return;
  records.stayMinutes += Math.max(1, Math.round((Date.now() - enteredAt.value) / 60000));
  saveRecords();
}

function openPanel(panel) {
  activePanel.value = activePanel.value === panel ? "" : panel;
}

function clearRecords() {
  Object.assign(records, freshDefaultRecords());
  saveRecords();
  updateSound();
}

function freshDefaultRecords() {
  return {
    ...defaultRecords,
    actionCounts: {},
    events: []
  };
}

function setupAudio() {
  if (audio) return audio;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  const context = new AudioContext();
  const master = context.createGain();
  master.connect(context.destination);
  audio = { context, master, nodes: [] };
  updateSound();
  return audio;
}

function startAmbientSound() {
  const engine = setupAudio();
  if (!engine) return;
  stopAmbientSound(false);
  if (engine.context.state === "suspended") engine.context.resume();
  const baseMap = { weiyang: 210, boming: 132, fangxian: 92 };
  const modMap = { weiyang: 19, boming: 31, fangxian: 47 };
  const osc = engine.context.createOscillator();
  const gain = engine.context.createGain();
  osc.type = currentScene.value.id === "weiyang" ? "triangle" : "sine";
  osc.frequency.value = baseMap[currentScene.value.id];
  gain.gain.value = currentScene.value.id === "boming" ? 0.09 : 0.07;
  osc.connect(gain);
  gain.connect(engine.master);
  osc.start();

  const low = engine.context.createOscillator();
  const lowGain = engine.context.createGain();
  low.type = "sine";
  low.frequency.value = modMap[currentScene.value.id];
  lowGain.gain.value = 0.07;
  low.connect(lowGain);
  lowGain.connect(engine.master);
  low.start();
  engine.nodes = [osc, low, gain, lowGain];
  updateSound();
}

function stopAmbientSound(clear = true) {
  if (!audio) return;
  audio.nodes.forEach((node) => {
    if (typeof node.stop === "function") {
      try { node.stop(); } catch {}
    }
    try { node.disconnect(); } catch {}
  });
  if (clear) audio.nodes = [];
}

function updateSound() {
  if (!audio) return;
  audio.master.gain.value = records.soundEnabled ? records.volume * 0.2 : 0;
}

function toggleSound() {
  records.soundEnabled = !records.soundEnabled;
  saveRecords();
  if (records.soundEnabled && view.value === "room") {
    startAmbientSound();
  } else {
    stopAmbientSound();
  }
  updateSound();
}

function playEffect(tone) {
  const engine = setupAudio();
  if (!engine || !records.soundEnabled) return;
  if (engine.context.state === "suspended") engine.context.resume();
  const nowTime = engine.context.currentTime;
  const osc = engine.context.createOscillator();
  const gain = engine.context.createGain();
  const frequencies = {
    rain: 720,
    page: 520,
    cup: 360,
    lamp: 260,
    wind: 180,
    spark: 980,
    drop: 440,
    can: 760,
    cat: 640,
    stone: 300
  };
  osc.type = tone === "wind" ? "sine" : "triangle";
  osc.frequency.setValueAtTime(frequencies[tone] || 500, nowTime);
  gain.gain.setValueAtTime(0.001, nowTime);
  gain.gain.exponentialRampToValueAtTime(0.16, nowTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, nowTime + 0.18);
  osc.connect(gain);
  gain.connect(engine.master);
  osc.start(nowTime);
  osc.stop(nowTime + 0.2);
}

watch(currentSceneId, () => {
  if (view.value === "room") {
    ambientLine.value = randomItem(currentScene.value.ambience.lines);
    startAmbientSound();
  }
});

onMounted(() => {
  ambientLine.value = randomItem(currentScene.value.ambience.lines);
  tickTimer = window.setInterval(checkSilence, 1000);
  window.addEventListener("beforeunload", persistStay);
});

onBeforeUnmount(() => {
  window.clearInterval(tickTimer);
  window.removeEventListener("beforeunload", persistStay);
  stopAmbientSound();
});
</script>
