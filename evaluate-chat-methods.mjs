import fs from "node:fs";

loadDotEnv(new URL("../.env", import.meta.url));

const apiKey = process.env.DEEPSEEK_API_KEY || readSystemdEnv("DEEPSEEK_API_KEY");
const baseUrl = process.env.DEEPSEEK_BASE_URL || readSystemdEnv("DEEPSEEK_BASE_URL") || "https://api.deepseek.com";

if (!apiKey) {
  console.error("Missing DEEPSEEK_API_KEY");
  process.exit(1);
}

function readSystemdEnv(name) {
  try {
    const text = fs.readFileSync("/etc/systemd/system/night-persona-space.service.d/deepseek.conf", "utf8");
    const line = text.split(/\r?\n/).find((item) => item.startsWith(`Environment=${name}=`));
    if (!line) return "";
    return line.slice(`Environment=${name}=`.length).replace(/^['"]|['"]$/g, "");
  } catch {
    return "";
  }
}

function loadDotEnv(url) {
  try {
    const text = fs.readFileSync(url, "utf8");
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

const characterSpecs = {
  weiyang: {
    name: "未央",
    scene: "深夜图书馆，窗边座位，外面下细雨，暖黄色灯光，旧纸页味道。",
    style: "安静温柔，短句，少问，不建议，不说教。",
    life: "她通常待到雨小或书页停在一段落时才休息。她现在在图书馆窗边。她不会离开场景，只会用图书馆里的动作回应。"
  },
  boming: {
    name: "薄明",
    scene: "雨后凌晨天台，地面湿，远处城市低频，风很轻。",
    style: "清冷，极短，留白，不安慰，不主动展开。",
    life: "他现在在天台边。休息不是睡觉，更像靠着栏杆停一会儿。"
  },
  fangxian: {
    name: "方闲",
    scene: "凌晨便利店门口，冷白灯、塑料凳、冰柜声、夜街和一只猫。",
    style: "懒散，生活化，短句，有烟火气，不油腻。",
    life: "他现在坐在便利店门口，喝罐装咖啡。累了就靠墙眯一会儿，猫在附近。"
  }
};

const scenarios = [
  {
    character: "weiyang",
    turns: ["你几点休息", "你现在在哪里", "一会儿在哪里休息呢"]
  },
  {
    character: "boming",
    turns: ["睡不着", "你多说点话", "你在哪"]
  },
  {
    character: "fangxian",
    turns: ["烦", "你在干嘛", "那猫呢"]
  }
];

const methods = [
  {
    id: "A_no_context_strict",
    label: "A. 单轮严格氛围 prompt",
    model: "deepseek-v4-flash",
    thinking: "disabled",
    useHistory: false,
    system: (spec) => [
      `你是「${spec.name}」。${spec.style}`,
      `场景：${spec.scene}`,
      "只输出角色会说的一小段话。60 个中文字符以内。不要解释规则。"
    ].join("\n")
  },
  {
    id: "B_context_answer_first",
    label: "B. 多轮上下文 + 先答题再氛围",
    model: "deepseek-v4-flash",
    thinking: "disabled",
    useHistory: true,
    system: (spec) => [
      `你是「${spec.name}」。${spec.style}`,
      `场景：${spec.scene}`,
      `生活设定：${spec.life}`,
      "回复策略：先回应用户本轮的具体意思，再保持角色语气。",
      "如果用户问位置、休息、正在做什么，要直接回答，但仍然像角色说话。",
      "不要编造长期记忆。不要主动追问。不要建议和说教。",
      "输出 1-2 句，80 个中文字符以内。"
    ].join("\n")
  },
  {
    id: "C_context_thinking",
    label: "C. 多轮上下文 + thinking mode",
    model: "deepseek-v4-flash",
    thinking: "enabled",
    useHistory: true,
    system: (spec) => [
      `你是「${spec.name}」。${spec.style}`,
      `场景：${spec.scene}`,
      `生活设定：${spec.life}`,
      "你需要理解多轮对话里的指代关系，再给最终回复。",
      "最终回复先回应用户本轮具体意思，再保持角色语气。",
      "不要编造长期记忆。不要主动追问。不要建议和说教。",
      "最终只输出 1-2 句，80 个中文字符以内。"
    ].join("\n")
  },
  {
    id: "D_context_pro",
    label: "D. 多轮上下文 + v4-pro",
    model: "deepseek-v4-pro",
    thinking: "disabled",
    useHistory: true,
    system: (spec) => [
      `你是「${spec.name}」。${spec.style}`,
      `场景：${spec.scene}`,
      `生活设定：${spec.life}`,
      "回复策略：先回应用户本轮的具体意思，再保持角色语气。",
      "如果用户问位置、休息、正在做什么，要直接回答，但仍然像角色说话。",
      "不要编造长期记忆。不要主动追问。不要建议和说教。",
      "输出 1-2 句，80 个中文字符以内。"
    ].join("\n")
  }
];

async function callDeepSeek(method, spec, messages) {
  const payload = {
    model: method.model,
    thinking: { type: method.thinking },
    messages: [
      { role: "system", content: method.system(spec) },
      ...messages
    ],
    max_tokens: 220,
    stream: false
  };

  if (method.thinking === "disabled") {
    payload.temperature = 0.65;
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return `[ERROR ${response.status}] ${(await response.text()).slice(0, 160)}`;
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.replace(/^<\/think>\s*/i, "").trim() || "[EMPTY]";
}

for (const method of methods) {
  console.log(`\n===== ${method.label} =====`);
  for (const scenario of scenarios) {
    const spec = characterSpecs[scenario.character];
    const history = [];
    console.log(`\n--- ${spec.name} ---`);
    for (const userText of scenario.turns) {
      const inputMessages = method.useHistory ? history.concat({ role: "user", content: userText }) : [{ role: "user", content: userText }];
      const reply = await callDeepSeek(method, spec, inputMessages);
      console.log(`U: ${userText}`);
      console.log(`A: ${reply}`);
      history.push({ role: "user", content: userText }, { role: "assistant", content: reply });
    }
  }
}
