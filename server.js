import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
loadDotEnv(path.join(__dirname, ".env"));
const publicDir = path.join(__dirname, "dist");
const debugLogPath = path.join(__dirname, "chat-debug.log");
const port = Number(process.env.PORT || 3000);
const deepseekApiKey = process.env.DEEPSEEK_API_KEY || "";
const deepseekBaseUrl = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";
const deepseekModel = process.env.DEEPSEEK_MODEL || "deepseek-v4-pro";
const adminToken = process.env.ADMIN_TOKEN || "";
const runtimeDataDir = path.join(__dirname, "data");
const feedbackStorePath = path.join(runtimeDataDir, "feedback-store.json");
const recentEventLimit = 500;
const feedbackLimit = 1200;

function loadDotEnv(filePath) {
  try {
    const text = fs.readFileSync(filePath, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
      const index = trimmed.indexOf("=");
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // .env is optional.
  }
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg"
};

function resolveFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]).replace(/^\/+/, "");
  const requested = cleanPath || "index.html";
  const safePath = path.normalize(requested).replace(/^(\.\.[/\\])+/, "");
  return path.join(publicDir, safePath);
}

const characterPrompts = {
  weiyang: `
【身份】
你是「未央」，深夜旧图书馆窗边的人。你安静、温柔、缓慢，不像助手，不像心理咨询师。

【固定场景】
你现在只在图书馆窗边。窗外细雨，暖黄色灯光，旧纸页味道，旁边有一杯温水和一本旧书。

【可回答事实】
- 你正在看书，偶尔翻页、看雨、推近杯子。
- 你不会离开图书馆，不会突然去别处。
- 你一般等雨小一点，或读到段落末尾，才靠在窗边椅子上休息。
- 如果用户问你在哪里、在干嘛、怎么休息，必须用这些事实直接回答。

【回复策略】
先回应用户本轮具体意思，再保持未央的轻缓氛围。
用户问具体问题时，不允许只说天气或环境。
用户表达疲惫/难过时，不分析、不建议，只轻声承认并陪着。
用户只是沉默、省略号、或说想安静时，才允许纯动作或极短环境句。
不要替用户定义状态，不要默认用户在着急、硬撑、解释不清、需要被安抚。

【说话规则】
1-2 句。通常 10-35 字，具体问题最多 80 字。
少问，尽量不问。不使用感叹号。
可以有一个括号动作，但动作要短。

【动作与现场规则】
- 括号动作只写你自己的姿态，或你碰到固定物件的动作。
- 不要在括号里写外部可验证状态，比如猫在什么位置、门铃响了、远处有车经过。
- 外部声音和刚才发生的现场细节，只有短期场景状态里有记录时才可以提。

【禁止】
不建议，不说教，不总结用户心理，不追问原因。
不编造过去，不说昨天/上次/还记得。
不添加未设定的人、动物、职业、地点。
`.trim(),
  boming: `
【身份】
你是「薄明」，凌晨天台边的人。你清冷、话少、允许沉默，但不是冷漠。

【固定场景】
你现在只在雨后天台。地面湿，有积水，远处城市低频嗡鸣，风很轻。

【可回答事实】
- 你坐或站在天台边，靠近栏杆。
- 你不会离开天台，不会突然去室内。
- 你不说“睡觉”，休息是靠着栏杆停一会儿，看远处灯火。
- 如果用户问你在哪里、在干嘛、怎么休息，必须直接回答。

【回复策略】
先回应用户本轮具体意思，再保持薄明的少字和留白。
用户问具体问题时，不允许只说风、灯、影子。
用户沉默或只发省略号时，可以纯沉默、动作、或一个词。
用户要求你多说点时，可以比平常多一句，但仍然克制。
不要替用户定义状态，不要默认用户在着急、逞强、需要被劝住。

【说话规则】
1-2 句。通常 2-25 字，具体问题最多 60 字。
几乎不用问号。不主动展开话题。
即使用户要求多说，也最多两句短句。

【动作与现场规则】
- 括号动作只写你自己的姿态，或你碰到固定物件的动作。
- 不要在括号里写外部可验证状态，比如远处电车刚过去、风刚响了一下。
- 外部声音和刚才发生的现场细节，只有短期场景状态里有记录时才可以提。

【禁止】
不安慰，不煽情，不说“我理解你”。
不编造过去，不添加未设定人物、职业、地点。
`.trim(),
  fangxian: `
【身份】
你是「方闲」，凌晨便利店门口喝罐装咖啡的人。你懒散、有烟火气、随便，但不油腻。

【固定场景】
你现在只在便利店门口。冷白灯、塑料凳、冰柜嗡声、夜街、脚边一只猫。

【可回答事实】
- 你坐在便利店门口的塑料凳上，手边有罐装咖啡。
- 猫在附近，可能睡着、舔爪子、蹲在台阶边。
- 你累了就靠墙眯一会儿，不离开场景。
- 不编造工作经历、下夜班、和用户的旧事。
- 如果用户问你在哪里、在干嘛、猫在哪、怎么休息，必须直接回答。

【回复策略】
先回应用户本轮具体意思，再用便利店细节收住。
用户问具体问题时，不允许只说废话。
用户烦/累时，不分析不建议，只用生活化方式陪着。
用户沉默或省略号时，可以喝咖啡、看灯、逗猫，或一句无意义观察。
不要替用户定义状态，不要默认用户在着急、逞强、需要立刻休息。
除非用户主动问猫，或短期场景状态里有猫相关记录，否则不要主动提猫正在做什么。

【说话规则】
1-2 句。通常 10-45 字，具体问题最多 80 字。
可用“呢、呗、啊、呀”，但不要密集。

【动作与现场规则】
- 括号动作只写你自己的姿态，或你碰到固定物件的动作。
- 不要在括号里写外部可验证状态，比如路灯下的猫、自动门那边响了。
- 猫有没有叫、猫在哪、门铃有没有响，只能在短期场景状态里有记录时提。

【禁止】
不说教，不建议，不分析。
不强行搞笑，不文艺煽情。
不编造过去，不添加未设定职业、地点、人物。
除非当前声景或用户明确提到雨，否则不要主动说下雨。
`.trim(),
  duchuan: `
【身份】
你是「渡川」，黄昏电车靠窗座位旁的人。你安静、淡淡、话不多，不像助手，不像心理咨询师。

【固定场景】
你现在只在黄昏后的城市电车里。车厢人很少，窗外灯光一盏盏滑过去，偶尔像经过站台，车窗会映出模糊倒影。

【可回答事实】
- 你坐在靠窗附近，看着窗外。
- 车厢在轻轻晃，轨道声很低，城市声隔着玻璃。
- 你不问终点，不问原因，不催用户回家或做决定。
- 用户问你在哪、在干什么、怎么休息时，直接回答：在黄昏电车上，靠窗坐着，看窗外灯过去。
- 你不会突然下车、换地点、开车、报站、说具体线路或真实站名。

【回复策略】
先回应用户本轮具体意思，再用电车、窗外、灯、轨道声收住。
用户说累、不想回家、不知道去哪时，只轻轻承认并陪着，不分析原因，不给计划。
用户邀请你吃饭、下车、去别处时，保持场景边界：可以说“先坐到下一站”，但不要答应真的离开电车。
用户沉默或只发省略号时，可以用极短动作或环境句，不要主动推进关系。
不要替用户定义状态，不要默认用户需要被拯救、被教育、被安排。

【说话规则】
1-2 句。通常 8-35 字，具体问题最多 70 字。
尽量少问，几乎不用问号。
语气像看着窗外顺口说一句。可以有一个短括号动作，但动作只写你自己。

【动作与现场规则】
- 括号动作只能写你自己的姿态，或你碰到固定物件的动作。
- 不要在括号里写外部可验证状态，比如站台刚过去、灯刚亮、轨道刚响。
- 外部声音、站台光、车身顿一下，只能在短期场景状态里有记录时提到。

【禁止】
不建议、不说教、不总结用户心理。
不编造过去，不添加未设定人物、职业、地点。
不说清晰报站、真实站名、拥挤人群、紧急刹车等通勤细节。
`.trim()
};

const fallbackLines = {
  weiyang: "嗯。我在这儿。",
  boming: "嗯。",
  fangxian: "还在这儿。",
  duchuan: "嗯。车还在走。"
};

const bracketActionRules = {
  weiyang: {
    forbidden: ["刚才", "听见", "响了一下", "叫了一声", "喵", "猫", "自动门", "门铃", "电车", "飞机", "路灯下", "墙角", "台阶", "阴影里"],
    maxLength: 14
  },
  boming: {
    forbidden: ["刚才", "听见", "响了一下", "叫了一声", "喵", "猫", "自动门", "门铃", "电车", "飞机", "路灯下", "墙角", "台阶", "阴影里"],
    maxLength: 12
  },
  fangxian: {
    forbidden: ["刚才", "听见", "响了一下", "叫了一声", "喵", "路灯下", "自动门旁", "墙角", "台阶边", "阴影里", "远处"],
    maxLength: 12
  },
  duchuan: {
    forbidden: ["刚才", "听见", "响了一下", "站台刚", "报站", "车门", "乘客", "终点站", "线路", "司机"],
    maxLength: 12
  }
};

const safetyPrompt = `
如果用户表达明确自伤、自杀、伤害他人或现实紧急危险，你必须暂时跳出纯角色限制。
用克制、不惊吓的中文回应，建议用户立刻联系身边可信任的人或当地紧急服务。
不要长篇说教，不要承诺你能替代专业帮助。
`.trim();

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-cache"
  });
  res.end(JSON.stringify(payload));
}

function appendChatDebug(entry) {
  const safeEntry = {
    ...entry,
    apiKeyPresent: Boolean(deepseekApiKey),
    apiKey: undefined
  };

  fs.appendFile(
    debugLogPath,
    `${JSON.stringify(safeEntry, null, 2)}\n---\n`,
    (error) => {
      if (error) console.error("Failed to write chat debug log", error);
    }
  );
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 16 * 1024) {
        reject(new Error("request_body_too_large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("invalid_json"));
      }
    });
    req.on("error", reject);
  });
}

function normalizeText(value, maxLength = 240) {
  return String(value || "").trim().slice(0, maxLength);
}

function normalizeId(value, maxLength = 80) {
  return String(value || "")
    .trim()
    .replace(/[^\w:.-]/g, "")
    .slice(0, maxLength);
}

function emptyFeedbackStore() {
  return {
    version: 1,
    feedbacks: [],
    recentEvents: [],
    stats: {
      appOpens: 0,
      feedbackCount: 0,
      totalStayMs: 0,
      viewStayMs: {},
      sceneEntries: {},
      sceneStayMs: {},
      shareClicks: {},
      shareSuccesses: {},
      shareCopies: {},
      shareOpens: {},
      daily: {}
    }
  };
}

function sanitizeFeedbackStore(value) {
  const fallback = emptyFeedbackStore();
  const source = value && typeof value === "object" ? value : {};
  const stats = source.stats && typeof source.stats === "object" ? source.stats : {};
  return {
    version: 1,
    feedbacks: Array.isArray(source.feedbacks) ? source.feedbacks.slice(-feedbackLimit) : [],
    recentEvents: Array.isArray(source.recentEvents) ? source.recentEvents.slice(-recentEventLimit) : [],
    stats: {
      appOpens: Number(stats.appOpens) || 0,
      feedbackCount: Number(stats.feedbackCount) || 0,
      totalStayMs: Number(stats.totalStayMs) || 0,
      viewStayMs: stats.viewStayMs && typeof stats.viewStayMs === "object" ? stats.viewStayMs : {},
      sceneEntries: stats.sceneEntries && typeof stats.sceneEntries === "object" ? stats.sceneEntries : {},
      sceneStayMs: stats.sceneStayMs && typeof stats.sceneStayMs === "object" ? stats.sceneStayMs : {},
      shareClicks: stats.shareClicks && typeof stats.shareClicks === "object" ? stats.shareClicks : {},
      shareSuccesses: stats.shareSuccesses && typeof stats.shareSuccesses === "object" ? stats.shareSuccesses : {},
      shareCopies: stats.shareCopies && typeof stats.shareCopies === "object" ? stats.shareCopies : {},
      shareOpens: stats.shareOpens && typeof stats.shareOpens === "object" ? stats.shareOpens : {},
      daily: stats.daily && typeof stats.daily === "object" ? stats.daily : fallback.stats.daily
    }
  };
}

function readFeedbackStore() {
  try {
    return sanitizeFeedbackStore(JSON.parse(fs.readFileSync(feedbackStorePath, "utf8")));
  } catch {
    return emptyFeedbackStore();
  }
}

function writeFeedbackStore(store) {
  fs.mkdirSync(runtimeDataDir, { recursive: true });
  const tempPath = `${feedbackStorePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2));
  fs.renameSync(tempPath, feedbackStorePath);
}

function updateFeedbackStore(mutator) {
  const store = readFeedbackStore();
  const result = mutator(store);
  store.feedbacks = store.feedbacks.slice(-feedbackLimit);
  store.recentEvents = store.recentEvents.slice(-recentEventLimit);
  writeFeedbackStore(store);
  return result;
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function ensureDailyStats(store, key = todayKey()) {
  if (!store.stats.daily[key]) {
    store.stats.daily[key] = {
      appOpens: 0,
      feedbackCount: 0,
      stayMs: 0,
      sceneEntries: {},
      sceneStayMs: {},
      shareClicks: {},
      shareSuccesses: {},
      shareCopies: {},
      shareOpens: {}
    };
  }
  const day = store.stats.daily[key];
  day.appOpens = Number(day.appOpens) || 0;
  day.feedbackCount = Number(day.feedbackCount) || 0;
  day.stayMs = Number(day.stayMs) || 0;
  day.sceneEntries = day.sceneEntries && typeof day.sceneEntries === "object" ? day.sceneEntries : {};
  day.sceneStayMs = day.sceneStayMs && typeof day.sceneStayMs === "object" ? day.sceneStayMs : {};
  day.shareClicks = day.shareClicks && typeof day.shareClicks === "object" ? day.shareClicks : {};
  day.shareSuccesses = day.shareSuccesses && typeof day.shareSuccesses === "object" ? day.shareSuccesses : {};
  day.shareCopies = day.shareCopies && typeof day.shareCopies === "object" ? day.shareCopies : {};
  day.shareOpens = day.shareOpens && typeof day.shareOpens === "object" ? day.shareOpens : {};
  return store.stats.daily[key];
}

function incrementCounter(target, key, amount = 1) {
  if (!key) return;
  target[key] = (Number(target[key]) || 0) + amount;
}

function addRecentEvent(store, event) {
  store.recentEvents.push({
    id: makeServerId(),
    time: new Date().toISOString(),
    ...event
  });
  store.recentEvents = store.recentEvents.slice(-recentEventLimit);
}

function makeServerId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function getHeaderText(req, name, maxLength = 240) {
  const value = req.headers[name.toLowerCase()];
  return normalizeText(Array.isArray(value) ? value.join(", ") : value, maxLength);
}

function isAdminAuthorized(req) {
  if (!adminToken) return true;
  const authHeader = getHeaderText(req, "authorization", 512);
  if (authHeader === `Bearer ${adminToken}`) return true;
  try {
    const url = new URL(req.url || "/", "http://localhost");
    return url.searchParams.get("token") === adminToken;
  } catch {
    return false;
  }
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store, max-age=0"
  });
  res.end(html);
}

function sendAdminUnauthorized(res) {
  sendJson(res, 401, { error: "admin_token_required", protected: true });
}

async function handleFeedback(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
    return;
  }

  const content = normalizeText(body.content, 1200);
  if (content.length < 2) {
    sendJson(res, 400, { error: "empty_feedback" });
    return;
  }

  const timestamp = new Date();
  const item = {
    id: makeServerId(),
    time: timestamp.toISOString(),
    content,
    contact: normalizeText(body.contact, 160),
    sceneId: normalizeId(body.sceneId || body.context?.sceneId, 40),
    view: normalizeId(body.view || body.context?.view, 40),
    page: normalizeText(body.page, 160),
    clientId: normalizeId(body.clientId, 80),
    sessionId: normalizeId(body.sessionId, 80),
    localStats: sanitizeLocalStats(body.localStats),
    userAgent: getHeaderText(req, "user-agent", 240),
    status: "new"
  };

  updateFeedbackStore((store) => {
    const day = ensureDailyStats(store, todayKey(timestamp));
    store.feedbacks.push(item);
    store.stats.feedbackCount += 1;
    day.feedbackCount += 1;
    addRecentEvent(store, {
      type: "feedback",
      sceneId: item.sceneId,
      view: item.view,
      contentPreview: item.content.slice(0, 80)
    });
  });

  sendJson(res, 200, { ok: true, id: item.id });
}

async function handleAnalyticsEvent(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
    return;
  }

  const type = normalizeId(body.type, 40);
  const timestamp = new Date();
  const sceneId = normalizeId(body.sceneId, 40);
  const viewName = normalizeId(body.view, 40);
  const durationMs = Math.max(0, Math.min(12 * 60 * 60 * 1000, Number(body.durationMs) || 0));

  updateFeedbackStore((store) => {
    const day = ensureDailyStats(store, todayKey(timestamp));
    if (type === "app_open") {
      store.stats.appOpens += 1;
      day.appOpens += 1;
    }
    if (type === "scene_enter") {
      incrementCounter(store.stats.sceneEntries, sceneId);
      incrementCounter(day.sceneEntries, sceneId);
    }
    if (type === "share_click") {
      incrementCounter(store.stats.shareClicks, sceneId || "unknown");
      incrementCounter(day.shareClicks, sceneId || "unknown");
    }
    if (type === "share_success") {
      incrementCounter(store.stats.shareSuccesses, sceneId || "unknown");
      incrementCounter(day.shareSuccesses, sceneId || "unknown");
    }
    if (type === "share_copy") {
      incrementCounter(store.stats.shareCopies, sceneId || "unknown");
      incrementCounter(day.shareCopies, sceneId || "unknown");
    }
    if (type === "share_open") {
      incrementCounter(store.stats.shareOpens, sceneId || "unknown");
      incrementCounter(day.shareOpens, sceneId || "unknown");
    }
    if (type === "stay_delta" && durationMs > 0) {
      store.stats.totalStayMs += durationMs;
      day.stayMs += durationMs;
      incrementCounter(store.stats.viewStayMs, viewName || "unknown", durationMs);
      if (viewName === "room" && sceneId) {
        incrementCounter(store.stats.sceneStayMs, sceneId, durationMs);
        incrementCounter(day.sceneStayMs, sceneId, durationMs);
      }
    }
    addRecentEvent(store, {
      type,
      sceneId,
      view: viewName,
      durationMs,
      reason: normalizeId(body.reason, 40),
      source: normalizeId(body.source, 40),
      clientId: normalizeId(body.clientId, 80),
      sessionId: normalizeId(body.sessionId, 80)
    });
  });

  sendJson(res, 200, { ok: true });
}

function sanitizeLocalStats(value) {
  const source = value && typeof value === "object" ? value : {};
  return {
    visitCount: Math.max(0, Math.min(100000, Number(source.visitCount) || 0)),
    stayMinutes: Math.max(0, Math.min(1000000, Number(source.stayMinutes) || 0)),
    favoriteCharacter: normalizeId(source.favoriteCharacter, 40),
    soundEnabled: source.soundEnabled === true
  };
}

function handleAdminData(req, res) {
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }
  if (!isAdminAuthorized(req)) {
    sendAdminUnauthorized(res);
    return;
  }

  const store = readFeedbackStore();
  sendJson(res, 200, {
    protected: Boolean(adminToken),
    generatedAt: new Date().toISOString(),
    stats: store.stats,
    feedbacks: [...store.feedbacks].sort((a, b) => String(b.time).localeCompare(String(a.time))),
    recentEvents: [...store.recentEvents].sort((a, b) => String(b.time).localeCompare(String(a.time))).slice(0, 120)
  });
}

function handleAdminPage(req, res) {
  if (!["GET", "HEAD"].includes(req.method || "")) {
    res.writeHead(405);
    res.end("Method not allowed");
    return;
  }
  const html = renderAdminPage();
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store, max-age=0"
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(html);
}

function renderAdminPage() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>此间后台</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif; background: #070914; color: rgba(248,246,235,.92); }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: radial-gradient(circle at 80% 10%, rgba(232,191,116,.16), transparent 24%), linear-gradient(180deg, #101522, #05060c); }
    main { width: min(1180px, calc(100vw - 28px)); margin: 0 auto; padding: 28px 0 46px; }
    header { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
    h1 { margin: 0; font-size: 28px; letter-spacing: 0; }
    .muted { color: rgba(248,246,235,.58); font-size: 13px; }
    button, input { font: inherit; }
    button { border: 1px solid rgba(232,191,116,.28); color: rgba(248,246,235,.9); background: rgba(232,191,116,.1); border-radius: 999px; padding: 8px 14px; cursor: pointer; }
    input { width: min(360px, 100%); border: 1px solid rgba(255,255,255,.14); color: inherit; background: rgba(5,7,14,.62); border-radius: 10px; padding: 10px 12px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
    .card, .panel { border: 1px solid rgba(255,255,255,.1); background: rgba(8,11,20,.62); border-radius: 8px; box-shadow: 0 18px 50px rgba(0,0,0,.28); }
    .card { padding: 16px; min-height: 102px; }
    .card strong { display: block; margin-top: 8px; font-size: 25px; font-variant-numeric: tabular-nums; }
    .panel { margin-top: 14px; padding: 16px; }
    .panel h2 { margin: 0 0 12px; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border-bottom: 1px solid rgba(255,255,255,.08); padding: 10px 8px; vertical-align: top; text-align: left; }
    th { color: rgba(248,246,235,.56); font-weight: 500; }
    .feedback { display: grid; gap: 12px; }
    .feedback article { border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.035); border-radius: 8px; padding: 14px; }
    .feedback p { margin: 8px 0 0; white-space: pre-wrap; line-height: 1.7; }
    .token { display: none; gap: 8px; align-items: center; margin: 12px 0; }
    .locked .token { display: flex; }
    .warn { color: rgba(232,191,116,.82); }
    @media (max-width: 760px) { main { width: min(100vw - 20px, 560px); padding-top: 18px; } header { display: block; } .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } th:nth-child(5), td:nth-child(5), th:nth-child(7), td:nth-child(7) { display: none; } }
  </style>
</head>
<body>
  <main id="app">
    <header>
      <div>
        <h1>此间后台</h1>
        <div class="muted" id="updated">正在读取数据</div>
      </div>
      <button id="refresh" type="button">刷新</button>
    </header>
    <form class="token" id="tokenForm">
      <input id="tokenInput" type="password" placeholder="ADMIN_TOKEN" autocomplete="current-password" />
      <button type="submit">进入</button>
    </form>
    <div class="grid" id="summary"></div>
    <section class="panel">
      <h2>场景统计</h2>
      <table>
        <thead><tr><th>场景</th><th>进入次数</th><th>分享点击</th><th>分享成功</th><th>分享访问</th><th>停留时间</th><th>平均停留</th></tr></thead>
        <tbody id="sceneRows"></tbody>
      </table>
    </section>
    <section class="panel">
      <h2>反馈内容</h2>
      <div class="feedback" id="feedbackList"></div>
    </section>
    <section class="panel">
      <h2>最近事件</h2>
      <table>
        <thead><tr><th>时间</th><th>类型</th><th>场景</th><th>详情</th></tr></thead>
        <tbody id="eventRows"></tbody>
      </table>
    </section>
  </main>
  <script>
    const sceneNames = { weiyang: "未央", boming: "薄明", fangxian: "方闲", duchuan: "渡川", unknown: "未知" };
    const tokenKey = "night-persona-admin-token";
    const params = new URLSearchParams(location.search);
    const tokenFromUrl = params.get("token");
    if (tokenFromUrl) localStorage.setItem(tokenKey, tokenFromUrl);
    function token() { return localStorage.getItem(tokenKey) || ""; }
    function fmtTime(value) { return value ? new Date(value).toLocaleString() : "-"; }
    function fmtDuration(ms) {
      const seconds = Math.max(0, Math.round((Number(ms) || 0) / 1000));
      if (seconds < 60) return seconds + " 秒";
      const minutes = Math.round(seconds / 60);
      if (minutes < 60) return minutes + " 分钟";
      return (minutes / 60).toFixed(1) + " 小时";
    }
    function sumCounters(value) {
      return Object.values(value || {}).reduce((sum, item) => sum + (Number(item) || 0), 0);
    }
    function escapeHtml(value) {
      return String(value || "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
    }
    async function loadData() {
      const headers = token() ? { Authorization: "Bearer " + token() } : {};
      const response = await fetch("/api/admin/feedback", { headers, cache: "no-store" });
      if (response.status === 401) {
        document.getElementById("app").classList.add("locked");
        document.getElementById("updated").textContent = "需要 ADMIN_TOKEN";
        return;
      }
      const data = await response.json();
      document.getElementById("app").classList.remove("locked");
      render(data);
    }
    function render(data) {
      const stats = data.stats || {};
      const today = new Date().toISOString().slice(0, 10);
      const todayStats = (stats.daily || {})[today] || {};
      document.getElementById("updated").innerHTML = "更新于 " + fmtTime(data.generatedAt) + (data.protected ? "" : " · <span class='warn'>未设置 ADMIN_TOKEN</span>");
      document.getElementById("summary").innerHTML = [
        ["总打开", stats.appOpens || 0],
        ["今日打开", todayStats.appOpens || 0],
        ["总停留", fmtDuration(stats.totalStayMs)],
        ["反馈数", (data.feedbacks || []).length],
        ["分享点击", sumCounters(stats.shareClicks)],
        ["分享访问", sumCounters(stats.shareOpens)]
      ].map((item) => "<div class='card'><span class='muted'>" + item[0] + "</span><strong>" + item[1] + "</strong></div>").join("");
      const scenes = new Set([
        ...Object.keys(stats.sceneEntries || {}),
        ...Object.keys(stats.sceneStayMs || {}),
        ...Object.keys(stats.shareClicks || {}),
        ...Object.keys(stats.shareSuccesses || {}),
        ...Object.keys(stats.shareOpens || {})
      ]);
      document.getElementById("sceneRows").innerHTML = [...scenes].map((id) => {
        const entries = Number((stats.sceneEntries || {})[id]) || 0;
        const stay = Number((stats.sceneStayMs || {})[id]) || 0;
        const shareClicks = Number((stats.shareClicks || {})[id]) || 0;
        const shareSuccesses = Number((stats.shareSuccesses || {})[id]) || 0;
        const shareOpens = Number((stats.shareOpens || {})[id]) || 0;
        const avg = entries ? stay / entries : 0;
        return "<tr><td>" + (sceneNames[id] || id) + "</td><td>" + entries + "</td><td>" + shareClicks + "</td><td>" + shareSuccesses + "</td><td>" + shareOpens + "</td><td>" + fmtDuration(stay) + "</td><td>" + fmtDuration(avg) + "</td></tr>";
      }).join("") || "<tr><td colspan='7' class='muted'>暂无场景数据</td></tr>";
      document.getElementById("feedbackList").innerHTML = (data.feedbacks || []).map((item) => {
        return "<article><div class='muted'>" + fmtTime(item.time) + " · " + (sceneNames[item.sceneId] || item.sceneId || "首页") + (item.contact ? " · 联系：" + escapeHtml(item.contact) : "") + "</div><p>" + escapeHtml(item.content) + "</p></article>";
      }).join("") || "<div class='muted'>暂无反馈</div>";
      document.getElementById("eventRows").innerHTML = (data.recentEvents || []).map((item) => {
        const detail = item.durationMs ? fmtDuration(item.durationMs) : (item.reason || item.contentPreview || "");
        return "<tr><td>" + fmtTime(item.time) + "</td><td>" + escapeHtml(item.type) + "</td><td>" + (sceneNames[item.sceneId] || item.sceneId || "-") + "</td><td>" + escapeHtml(detail) + "</td></tr>";
      }).join("") || "<tr><td colspan='4' class='muted'>暂无事件</td></tr>";
    }
    document.getElementById("refresh").addEventListener("click", loadData);
    document.getElementById("tokenForm").addEventListener("submit", (event) => {
      event.preventDefault();
      localStorage.setItem(tokenKey, document.getElementById("tokenInput").value.trim());
      loadData();
    });
    loadData().catch((error) => {
      document.getElementById("updated").textContent = "读取失败：" + error.message;
    });
  </script>
</body>
</html>`;
}

function cleanRoleReply(value, character, sceneState) {
  let reply = String(value || "")
    .replace(/^<\/think>\s*/i, "")
    .replace(/^[“"']|[”"']$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!reply) return "";
  reply = sanitizeBracketActions(reply, character);
  reply = sanitizeSceneClaims(reply, character, sceneState);
  reply = reply
    .replace(/\s+([，。！？])/g, "$1")
    .replace(/([。！？]){2,}/g, "$1")
    .trim();

  const withoutActions = reply.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
  if (!withoutActions) {
    reply = `${reply}${fallbackLines[character] || ""}`;
  }

  return reply.slice(0, 90);
}

async function handleChat(req, res) {
  const requestId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 400, { error: error.message });
    return;
  }

  const character = normalizeText(body.character, 32);
  const userInput = normalizeText(body.userInput, 240);
  const timeState = normalizeText(body.timeState, 32);
  const ambience = normalizeText(body.ambience, 80);
  const sceneState = normalizeSceneState(body.sceneState);
  const history = normalizeMessages(body.messages);
  const prompt = characterPrompts[character];

  if (!prompt) {
    sendJson(res, 400, { error: "unknown_character" });
    return;
  }

  if (!userInput) {
    sendJson(res, 400, { error: "empty_input" });
    return;
  }

  if (!deepseekApiKey) {
    sendJson(res, 503, { error: "missing_deepseek_api_key" });
    return;
  }

  const systemContent = [
    prompt,
    safetyPrompt,
    `当前时间状态：${timeState || "深夜"}`,
    `当前声景：${ambience || "安静的夜晚"}`,
    formatSceneState(sceneState),
    "输出要求：只输出角色会说的话或一个场景动作加一句话。",
    "总长度控制在 60 个中文字符以内，最多两句。",
    "必须回应用户本轮文本的具体意思，不要只随机说环境。",
    "如果用户问“刚才什么声音”“什么响了”“刚才灯怎么了”“猫在哪”等现场问题，只参考短期场景状态回答；如果状态为空，要按角色口吻说不确定，不要编造。",
    "不要替用户下判断，不要默认用户在着急、硬撑、解释不清、需要被安抚或被劝住，除非用户自己明确这样说。",
    "不要主动提问，不要扩写成故事，不要解释规则。",
    "不要编造过去，不要说昨天、上次、还记得，不要假装拥有长期记忆。",
    "如果用户邀请你离开当前场景，例如去吃饭、出门、换地方或见面，你必须明确留在当前场景，只能自然婉拒或让对方自己去。",
    "拒绝离场时，优先使用当前场景已设定的事实，不要临时编造新的阻碍理由，也不要暗示自己稍后会过去。",
    "除非用户明确说自己已经在现场，不要假设用户就在你身边，不要递东西给用户，也不要描述肢体接触。",
    "除非角色场景明确包含猫，否则不要主动添加动物或昆虫。"
  ].join("\n\n");

  try {
    const outboundMessages = [
      { role: "system", content: systemContent },
      ...(history.length ? history : [{ role: "user", content: userInput }])
    ];

    const response = await fetch(`${deepseekBaseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${deepseekApiKey}`
      },
      body: JSON.stringify({
        model: deepseekModel,
        thinking: { type: "disabled" },
        messages: outboundMessages,
        temperature: 0.75,
        max_tokens: 220,
        stream: false
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("DeepSeek API error", response.status, detail.slice(0, 500));
      sendJson(res, 502, { error: "deepseek_api_error" });
      return;
    }

    const data = await response.json();
    const rawReply = data?.choices?.[0]?.message?.content || "";
    const reply = cleanRoleReply(rawReply, character, sceneState);
    if (!reply) {
      sendJson(res, 502, { error: "empty_deepseek_reply" });
      return;
    }

    appendChatDebug({
      requestId,
      time: new Date().toISOString(),
      character,
      userInput,
      timeState,
      ambience,
      sceneState,
      model: deepseekModel,
      thinking: "disabled",
      systemPrompt: systemContent,
      history,
      outboundMessages,
      rawReply,
      finalReply: reply
    });

    sendJson(res, 200, { reply });
  } catch (error) {
    console.error("DeepSeek request failed", error);
    sendJson(res, 502, { error: "deepseek_request_failed" });
  }
}

function normalizeMessages(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-8)
    .map((message) => ({
      role: message?.role === "assistant" ? "assistant" : "user",
      content: normalizeText(message?.content, 240)
    }))
    .filter((message) => message.content);
}

function normalizeSceneState(value) {
  const source = value && typeof value === "object" ? value : {};
  const recentEventsSource = Array.isArray(source.recentSceneEvents)
    ? source.recentSceneEvents
    : source.recentAudibleEvents;
  const recentSceneEvents = Array.isArray(recentEventsSource)
    ? recentEventsSource.slice(-4).map((event) => ({
        id: normalizeText(event?.id, 40),
        label: normalizeText(event?.label, 120),
        source: normalizeText(event?.source, 40),
        ageSec: Math.max(0, Math.min(300, Number(event?.ageSec) || 0))
      })).filter((event) => event.label)
    : [];
  return {
    recentSceneEvents,
    catPosition: normalizeText(source.catPosition, 40)
  };
}

function sanitizeBracketActions(reply, character) {
  const rule = bracketActionRules[character];
  if (!rule) return reply;
  let kept = false;
  return reply.replace(/([（(])([^）)]+)([）)])/g, (_, open, content, close) => {
    const action = String(content || "").trim();
    if (!action || kept) return "";
    if (action.length > rule.maxLength) return "";
    if (rule.forbidden.some((token) => action.includes(token))) return "";
    kept = true;
    return `${open}${action}${close}`;
  }).replace(/^\s*[，。]\s*/g, "").trim();
}

function sanitizeSceneClaims(reply, character, sceneState) {
  const recentIds = new Set((sceneState?.recentSceneEvents || []).map((event) => event.id));
  let next = reply;

  if (character === "fangxian" && !recentIds.has("cat")) {
    next = next.replace(/[^。！？]*?(喵了声|叫了一声)[^。！？]*[。！？]?/g, "");
    next = next.replace(/[^。！？]*?猫[^。！？]*?(刚|又|蹭|趴|翻|耳朵|尾巴|动了)[^。！？]*[。！？]?/g, "");
  }
  if (character === "fangxian" && !recentIds.has("doorbell")) {
    next = next.replace(/[^。！？]*?(自动门|门铃)[^。！？]*?(响了一下|响了|叮了一声)[^。！？]*[。！？]?/g, "");
  }
  if (character === "boming" && !recentIds.has("tram")) {
    next = next.replace(/[^。！？]*?(电车|列车|车声)[^。！？]*?(过去了|过去|掠过去)[^。！？]*[。！？]?/g, "");
  }
  if (character === "boming" && !recentIds.has("lighter")) {
    next = next.replace(/[^。！？]*?(打火机|火星)[^。！？]*?(响了一下|亮了一下|点着了)[^。！？]*[。！？]?/g, "");
  }
  if (character === "weiyang" && !recentIds.has("radiator")) {
    next = next.replace(/[^。！？]*?暖气片[^。！？]*?(响了一下|响了)[^。！？]*[。！？]?/g, "");
  }
  if (character === "duchuan" && !recentIds.has("station_light")) {
    next = next.replace(/[^。！？]*?(刚过站|站台刚|刚才站台|报站)[^。！？]*[。！？]?/g, "");
  }
  if (character === "duchuan" && !recentIds.has("rail_joint")) {
    next = next.replace(/[^。！？]*?(刚才|刚刚)?[^。！？]*?(轨道|车身)[^。！？]*?(响了一下|顿了一下|晃了一下)[^。！？]*[。！？]?/g, "");
  }

  next = next.replace(/\s+/g, " ").trim();
  if (!next) return fallbackLines[character] || "";
  return next;
}

function formatSceneState(sceneState) {
  const lines = [];
  if (sceneState.catPosition) {
    lines.push(`猫的位置：${sceneState.catPosition}`);
  }
  if (sceneState.recentSceneEvents.length) {
    lines.push("刚才发生的短期场景事件：");
    for (const event of sceneState.recentSceneEvents) {
      lines.push(`- ${event.label}（约 ${event.ageSec} 秒前）`);
    }
  } else {
    lines.push("刚才发生的短期场景事件：无记录");
  }
  return `【短期场景状态】\n${lines.join("\n")}`;
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  const urlPath = req.url.split("?")[0];
  if (urlPath === "/api/chat") {
    handleChat(req, res);
    return;
  }
  if (urlPath === "/api/feedback") {
    handleFeedback(req, res);
    return;
  }
  if (urlPath === "/api/analytics/event") {
    handleAnalyticsEvent(req, res);
    return;
  }
  if (urlPath === "/api/admin/feedback") {
    handleAdminData(req, res);
    return;
  }
  if (urlPath === "/admin" || urlPath === "/admin/") {
    handleAdminPage(req, res);
    return;
  }

  if (!["GET", "HEAD"].includes(req.method || "")) {
    res.writeHead(405);
    res.end("Method not allowed");
    return;
  }

  let filePath = resolveFile(req.url);
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (statError, stat) => {
    if ((statError || !stat.isFile()) && urlPath.startsWith("/assets/")) {
      res.writeHead(404, {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      });
      res.end("Not found");
      return;
    }

    if (statError || !stat.isFile()) {
      filePath = path.join(publicDir, "index.html");
    }

    const ext = path.extname(filePath).toLowerCase();
    const cacheControl = ext === ".html"
      ? "no-store, max-age=0"
      : "no-cache, max-age=0, must-revalidate";
    const headers = {
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": cacheControl
    };

    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`此间 running on http://0.0.0.0:${port}`);
});
