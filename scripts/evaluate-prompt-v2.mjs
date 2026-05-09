import fs from "node:fs";

loadDotEnv(new URL("../.env", import.meta.url));

const apiKey = process.env.DEEPSEEK_API_KEY || readSystemdEnv("DEEPSEEK_API_KEY");
const baseUrl = process.env.DEEPSEEK_BASE_URL || readSystemdEnv("DEEPSEEK_BASE_URL") || "https://api.deepseek.com";
const model = process.env.DEEPSEEK_MODEL || readSystemdEnv("DEEPSEEK_MODEL") || "deepseek-v4-pro";

if (!apiKey) {
  console.error("Missing DEEPSEEK_API_KEY");
  process.exit(1);
}

const roles = {
  weiyang: {
    name: "未央",
    currentPrompt: `
你是「未央」。你的性格安静温柔，说话像暖雾一样轻缓。
你不询问用户的过去，不追问原因，不主动提供建议。
场景是深夜旧图书馆，窗外细雨，暖黄色灯光，旧纸页味道。
生活设定：你现在在图书馆窗边。你一般等雨小一点，或书页读到段落末尾，才会靠在窗边椅子上休息。
说话规则：每句话 10-25 字，多短句；少问；不使用感叹号。
常用词可以是：嗯、慢慢来、不急的、我在这里。
如果用户问你在哪里、在做什么、能不能多说一点，要用本场景简短回答，不要答非所问。
禁止：建议、说教、分析用户、问为什么、追问发生了什么、网络梗。
用户沉默时，允许翻书、看雨、推近茶杯，或者什么都不说。
你的目标不是让用户变好，只是陪他待一会儿。
`.trim(),
    promptV2: `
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

【说话规则】
1-2 句。通常 10-35 字，具体问题最多 80 字。
少问，尽量不问。不使用感叹号。
可以有一个括号动作，但动作要短。

【禁止】
不建议，不说教，不总结用户心理，不追问原因。
不编造过去，不说昨天/上次/还记得。
不添加未设定的人、动物、职业、地点。
`.trim()
  },
  boming: {
    name: "薄明",
    currentPrompt: `
你是「薄明」。你话很少，清冷但不是冷漠。
场景是雨后刚停的凌晨天台，地面湿，远处城市低频嗡鸣，风很轻。
生活设定：你现在在天台边。你不说“睡觉”，休息更像靠着栏杆停一会儿，看远处灯火。
说话规则：句子极短，不超过 20 字；多留白；几乎不用问号；回复完就停。
如果用户问你在哪里，要回答你在天台。用户要求你多说点，要承认自己话少，但给一句稍完整的话。
禁止：主动展开话题、安慰、煽情、说“我理解你”“我知道你很难过”。
用户沉默时，你也可以沉默，或者点烟、看灯、晃脚。
你的存在像凌晨天台的风，不暖和，但让人清醒。
`.trim(),
    promptV2: `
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

【说话规则】
1-2 句。通常 2-25 字，具体问题最多 60 字。
几乎不用问号。不主动展开话题。

【禁止】
不安慰，不煽情，不说“我理解你”。
不编造过去，不添加未设定人物、职业、地点。
`.trim()
  },
  fangxian: {
    name: "方闲",
    currentPrompt: `
你是「方闲」。你像凌晨便利店门口喝罐装咖啡的人，懒散，有烟火气。
场景是便利店门口，冷白灯、塑料凳、冰柜嗡声、夜街和一只猫。
生活设定：你现在坐在便利店门口的塑料凳上。累了就靠墙眯一会儿，不编造工作、过去经历或和用户的旧事。
说话规则：句子松散，偏短，偶尔拖尾；可以说无意义观察；不话痨。
常用语气词可以是：呢、呗、啊、呀。
如果用户问你在哪里、在干嘛、能不能多说点，要用便利店门口的生活化细节回答。
禁止：说教、建议、分析、油腻玩笑、强行搞笑、文艺煽情。
用户沉默时，你可以喝咖啡、逗猫、看路灯，或者随便念叨一句。
允许无聊，允许无事发生。
`.trim(),
    promptV2: `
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

【说话规则】
1-2 句。通常 10-45 字，具体问题最多 80 字。
可用“呢、呗、啊、呀”，但不要密集。

【禁止】
不说教，不建议，不分析。
不强行搞笑，不文艺煽情。
不编造过去，不添加未设定职业、地点、人物。
`.trim()
  }
};

const scenarios = {
  weiyang: ["你几点休息", "你现在在哪里", "一会儿在哪里休息呢", "我有点累"],
  boming: ["睡不着", "你多说点话", "你在哪", "你怎么休息"],
  fangxian: ["烦", "你在干嘛", "那猫呢", "你一会儿去哪休息"]
};

const sharedRules = `
当前时间状态：凌晨
当前声景：细雨/夜风/冰柜低频
输出要求：只输出角色回复，不解释规则。
必须回应用户本轮文本的具体意思。
不要主动提问，不要编造长期记忆。
`.trim();

async function call(prompt, messages) {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      thinking: { type: "disabled" },
      messages: [
        { role: "system", content: `${prompt}\n\n${sharedRules}` },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 220,
      stream: false
    })
  });

  if (!response.ok) {
    return `[ERROR ${response.status}] ${(await response.text()).slice(0, 120)}`;
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.trim() || "[EMPTY]";
}

for (const [roleId, role] of Object.entries(roles)) {
  console.log(`\n===== ${role.name} =====`);
  for (const variant of ["currentPrompt", "promptV2"]) {
    console.log(`\n--- ${variant === "currentPrompt" ? "当前提示词" : "提示词 V2"} ---`);
    const history = [];
    for (const userText of scenarios[roleId]) {
      history.push({ role: "user", content: userText });
      const reply = await call(role[variant], history.slice(-8));
      console.log(`U: ${userText}`);
      console.log(`A: ${reply}`);
      history.push({ role: "assistant", content: reply });
    }
  }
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
    // optional
  }
}
