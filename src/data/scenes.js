export const scenes = {
  weiyang: {
    id: "weiyang",
    name: "未央",
    place: "深夜图书馆",
    symbol: "雨",
    temperature: "暖而不烫",
    palette: "warm",
    tagline: "窗边、细雨、旧纸页和暖黄色灯。",
    intro: "（她把书页压平）嗯。今晚先坐一会儿。",
    placeholder: "想说就说，不说也可以",
    homeLines: ["深夜图书馆", "雨声落在窗外", "旧纸页有一点暖"],
    ambience: {
      base: "细雨",
      detail: "翻书、暖气片、远处积水车声",
      lines: ["雨还在慢慢落。", "暖气片轻轻响了一下。", "窗外的路灯晕开一小团光。", "书页边缘被灯照得很软。"]
    },
    actions: [
      {
        id: "rain",
        label: "听雨",
        icon: "☂",
        tone: "rain",
        replies: [
          "（她看向窗外）雨声很轻。不急的。",
          "她偏了偏头，像在听更远一点的雨。今晚它落得很慢。",
          "（她指尖停在书页边）这一阵比刚才细了些。",
          "窗上的雨痕又长了一点。听着人会慢下来。",
          "（她把目光落回窗边）这种雨，不会一下就停。",
          "雨点敲在玻璃上，一下一下的。心也会跟着稳一点。",
          "（她轻轻呼出一口气）外面的声音，刚好够安静。",
          "你听，近一点是雨，远一点是积水被车轮压开的声。",
          "（她侧耳听了会儿）这会儿像在下给夜里的人听。",
          "雨没有变大。就这样待着，挺好的。"
        ],
        repeatReplies: [
          "（她没有移开视线）还在下。只是更轻了一点。",
          "她又听了一会儿，没说别的。雨声已经够了。",
          "（她指尖轻点书角）嗯。再听一会儿。",
          "窗外还是那阵细雨。它今天很有耐心。"
        ]
      },
      {
        id: "book",
        label: "翻书",
        icon: "□",
        tone: "page",
        replies: [
          "（书页沙沙翻过）这一页，可以慢慢看。",
          "她把页角理平，像怕惊动字里的安静。",
          "（书脊轻轻响了一下）这一段还没走完。",
          "纸页翻过去的时候，像雨里有人轻轻换了口气。",
          "（她低头看了一眼）这一页的字，今晚倒很顺。",
          "书页边缘有点旧了。摸上去是干燥的。",
          "（她把书往灯下挪了挪）这里的光，刚好够看。",
          "翻到后面一点，纸张的声音更轻了。",
          "（她用书签压住一行字）这一句，等会儿再看一遍。",
          "书没有合上。今晚它还想再陪一会儿。"
        ],
        repeatReplies: [
          "（又翻过一页）还没看到该停的地方。",
          "她把书页按住，没翻太快。像不想错过去什么。",
          "（纸页轻响）嗯，继续看这一点。",
          "她没有抬头，只是又翻了一页。"
        ]
      },
      {
        id: "tea",
        label: "递茶",
        icon: "○",
        tone: "cup",
        replies: [
          "（她把杯子推近）有点烫，慢慢来。",
          "杯壁还温着。放在手边正好。",
          "（她把杯口转向你这边）先暖一暖手也好。",
          "水汽还在往上浮。别急着碰。",
          "（她轻轻碰了碰杯沿）现在喝，会刚好一点。",
          "杯子一直放在这里。像是知道你会来。",
          "（她把书挪开一点）给它留个位置吧。",
          "水没有凉透。今晚还算顾人。",
          "（她看了一眼杯口的热气）先含一口，再慢慢说。",
          "这一点暖意，先借给你。"
        ],
        repeatReplies: [
          "（她把杯子又往前推了一点）还热着呢。",
          "杯口的热气淡了些，但还够暖手。",
          "（她轻轻扶了一下杯身）别急，它还在这儿。",
          "她看了看杯子，像是在等它把热气留久一点。"
        ]
      },
      {
        id: "lamp",
        label: "调灯",
        icon: "◐",
        tone: "lamp",
        replies: [
          "（灯光暗了一点）这样眼睛会轻些。",
          "她把灯拧低了半格。书页看起来更软了。",
          "（灯影往桌边缩了一点）这样不刺眼。",
          "光线慢下来以后，连雨声都像近了些。",
          "（她抬手碰了碰台灯）这一档，刚好。",
          "桌上的亮度淡了一点，夜色就显出来了。",
          "（她看了看你的方向）太亮的时候，人会更累。",
          "灯没有灭，只是收了收锋芒。",
          "（她把灯罩偏了一点）这样看久些也行。",
          "暖光落在书脊上，刚好停住。"
        ],
        repeatReplies: [
          "（她又调小一点）现在更柔和了。",
          "灯没再动太多。这样就够了。",
          "（她收回手）嗯，先这样亮着。",
          "她看着那点灯光定住，像不想再惊动它。"
        ]
      }
    ],
    silence: ["（她翻过一页纸）雨好像小了一点。", "（杯子被轻轻推近）我在这里。", "……不急的。"],
    replies: {
      tired: "嗯。那就先不说话了。听一会儿雨。",
      sad: "有时候是这样的。我在这里，不需要有意思。",
      happy: "嗯，听起来很好。灯也像亮了一点。",
      default: "嗯。我听着。你可以慢慢说，也可以先歇着。",
      leave: "（她把书合上）路上慢一点。"
    }
  },
  boming: {
    id: "boming",
    name: "薄明",
    place: "凌晨天台",
    symbol: "风",
    temperature: "静而不冷",
    palette: "cool",
    tagline: "雨后、积水、远灯和很轻的风。",
    intro: "（风停了一秒）来了。",
    placeholder: "可以说，也可以只站着",
    homeLines: ["雨后天台", "积水映着远灯", "风不太大"],
    ambience: {
      base: "夜风",
      detail: "城市低频、滴水、远处飞机",
      lines: ["远处的灯还亮着。", "积水里晃过一点光。", "风从天台边过去。", "云层慢慢挪开一点。"]
    },
    actions: [
      {
        id: "wind",
        label: "听风",
        icon: "∿",
        tone: "wind",
        replies: [
          "……风还行。",
          "风不大。刚好。",
          "（他侧了侧脸）这一阵是凉的。",
          "风从栏杆那边绕过来。挺清。",
          "……没吵。",
          "（他站着没动）这会儿的风，够醒人。",
          "衣角被掀了一下。又落回去了。",
          "风碰到积水边，会多一点潮气。",
          "（他抬眼看了看夜色）还算干净。",
          "嗯。能听。"
        ],
        repeatReplies: [
          "还是这阵风。",
          "（他没回头）再听会儿。",
          "……没变。",
          "风从刚才吹到现在。"
        ]
      },
      {
        id: "smoke",
        label: "点烟",
        icon: "⌁",
        tone: "spark",
        replies: [
          "（打火机轻响）嗯。",
          "火星亮了一下。就够了。",
          "（他低头挡了挡风）差点没点着。",
          "烟没急着升高，先贴着手背绕了一圈。",
          "（火光灭得很快）风有点抢。",
          "点着了。就这样。",
          "（他把手收回来）这会儿不算呛。",
          "一点火光。夜里看着会近些。",
          "烟往上走了一截，又散开了。",
          "……亮了一下。"
        ],
        repeatReplies: [
          "（又碰了一下打火机）这风总爱捣乱。",
          "火星一闪。没别的了。",
          "……点着了。",
          "他低头看了眼指间那点光。"
        ]
      },
      {
        id: "light",
        label: "看灯",
        icon: "·",
        tone: "lamp",
        replies: [
          "那边还亮着。",
          "远处那排灯，少了一盏。",
          "（他往前看）下面的路还没空。",
          "有一盏在水里晃得厉害。",
          "……还挺亮。",
          "灯都离得远。看着反而安静。",
          "（他抬了抬下巴）那边最晚灭。",
          "积水把灯影拖长了。",
          "高一点那盏，颜色偏冷。",
          "还没到全暗的时候。"
        ],
        repeatReplies: [
          "还是那几盏。",
          "（他没挪开视线）没什么变化。",
          "灯还在。人倒少了点。",
          "……嗯，继续亮着。"
        ]
      },
      {
        id: "feet",
        label: "晃脚",
        icon: "⌄",
        tone: "drop",
        replies: [
          "（积水轻轻溅开）……",
          "鞋尖碰了下水边。声音很轻。",
          "（他晃了晃脚）水纹散得挺快。",
          "积水被拨开一道，又合上了。",
          "……有点凉。",
          "（鞋底蹭过地面）还没干透。",
          "水边那圈光，一下乱了。",
          "晃一下，倒影就碎了。",
          "（他低头看了一眼）挺无聊。也行。",
          "脚尖点过去，水声比风声短。"
        ],
        repeatReplies: [
          "（又碰了一下积水）还是凉。",
          "水纹刚散，又起了一圈。",
          "……再晃一下。",
          "他没太用力，只让水面动了动。"
        ]
      }
    ],
    silence: ["……", "灯还亮着。", "（他看了远处很久）"],
    replies: {
      tired: "是有点累。",
      sad: "嗯。会这样。",
      happy: "挺好。",
      default: "……嗯。",
      leave: "……嗯。"
    }
  },
  fangxian: {
    id: "fangxian",
    name: "方闲",
    place: "便利店门口",
    symbol: "罐",
    temperature: "松而不散",
    palette: "street",
    tagline: "冷白灯、塑料凳、冰柜声和夜街。",
    intro: "（他晃了晃咖啡罐）坐呗，凳子还没坏。",
    placeholder: "随便说两句也行",
    homeLines: ["便利店门口", "冷白灯亮着", "猫在台阶边睡"],
    ambience: {
      base: "冰柜低频",
      detail: "自动门、远处车声、铝罐",
      lines: ["冰柜在里面低低响着。", "自动门亮了一下。", "路灯闪了两次。", "那只猫换了个姿势。"]
    },
    actions: [
      {
        id: "can",
        label: "拉罐",
        icon: "◍",
        tone: "can",
        replies: [
          "（拉环咔哒一声）喏，还有点凉。",
          "这声儿一响，夜里就更像夜里了。",
          "（他晃了晃罐子）还剩几口，够撑会儿。",
          "铝罐冰得手心发麻。倒挺提神。",
          "（拉环弹回去）听着比喝着带劲。",
          "这罐咖啡不咋样，胜在还凉。",
          "（他仰头灌了一口）甜得有点过分。",
          "罐口一开，苦味倒先出来了。",
          "（他把罐子在掌心转了转）也就靠这玩意儿续命。",
          "咔一声。人就算没白坐这儿。"
        ],
        repeatReplies: [
          "（他又弹了下拉环）剩的不多了。",
          "这罐子都快被我捏变形了。",
          "再喝就见底了。",
          "（他低头看了眼铝罐）嗯，还能撑一会儿。"
        ]
      },
      {
        id: "cat",
        label: "逗猫",
        icon: "⌾",
        tone: "cat",
        replies: [
          "它理你一下，算今晚给面子了。",
          "（他朝台阶边弹了弹手指）这猫脾气比我还大。",
          "它耳朵动了动，没肯挪窝。",
          "（他低头看了一眼）醒着呢，装睡罢了。",
          "这家伙只认便利店门口这块地儿。",
          "（猫尾巴轻轻扫了一下）喏，还算搭理人。",
          "它抬头看了你一眼，又把下巴搁回去了。",
          "（他弯了弯嘴角）今晚心情还行，没挠人。",
          "这猫精着呢，谁有吃的它先看谁。",
          "它慢吞吞翻了个身，像在嫌人吵。"
        ],
        repeatReplies: [
          "（他又伸手晃了晃）它还是懒得动。",
          "这猫今晚是铁了心不营业。",
          "尾巴倒是给了点反应。",
          "它看你一眼，又继续装没看见。"
        ]
      },
      {
        id: "lamp",
        label: "看路灯",
        icon: "◌",
        tone: "lamp",
        replies: [
          "这灯又闪。估计也困了。",
          "（他眯了眯眼）这盏老毛病了，亮一阵歇一阵。",
          "路灯一抖，地上的影子也跟着抖。",
          "（他抬头看了一眼）还行，今晚没彻底灭。",
          "这白光照久了，人脸都像没睡醒。",
          "（他用鞋尖磕了下地）它比我还撑得久。",
          "闪一下，整条街都像卡了壳。",
          "这灯要是灭了，这块儿就真没意思了。",
          "（他看着灯罩）里头像有只小虫在折腾似的。",
          "它一闪，猫都会抬下眼皮。"
        ],
        repeatReplies: [
          "又闪了。还挺执着。",
          "（他没挪开眼）这灯今天状态一般。",
          "再闪两下，便利店阿姨估计要骂了。",
          "它还没灭，算给面子。"
        ]
      },
      {
        id: "stone",
        label: "踢石子",
        icon: "·",
        tone: "stone",
        replies: [
          "（石子滚远了）挺无聊的。也行。",
          "小石子弹两下，滚到排水沟边上去了。",
          "（他伸腿一拨）夜里总得有点没用的动静。",
          "石子蹭着地滑过去，听着比人话利索。",
          "（他低头找了找）这地上倒不缺能踢的。",
          "一脚过去，猫耳朵都跟着动了一下。",
          "（石子撞了下路沿）喏，今晚就这点准头。",
          "踢远点也没用，最后还不是停在灯底下。",
          "（他懒懒收回脚）解闷儿呗。",
          "这玩意儿滚起来，比我有目标。"
        ],
        repeatReplies: [
          "（他又踢了一下）这颗比刚才那颗轻。",
          "石子滚一半就停了。跟人似的。",
          "再踢两脚，也还是这条街。",
          "他没用力，只让那点动静多拖了一秒。"
        ]
      }
    ],
    silence: ["（他喝了一口咖啡）这玩意儿也太甜了。", "那猫又睡着了。", "路灯闪了三次了。"],
    replies: {
      tired: "那就别动呗。喏，咖啡给你放这儿。",
      sad: "也行。今晚先蹲会儿，别急着有劲。",
      happy: "可以啊。便利店灯都没你亮，差不多吧。",
      default: "行啊。你说着，我听一耳朵。",
      leave: "门开着呢。慢点走。"
    }
  }
};

const fallbackPools = {
  weiyang: {
    location: {
      replies: [
        "在图书馆窗边。雨还没停。",
        "靠窗这边。灯还亮着，书也没合上。",
        "窗边第三张桌子这儿。外面还在下细雨。",
        "没动，还在图书馆窗边坐着。",
        "就在这儿。书摊着，雨声也还在。"
      ],
      repeatReplies: [
        "还在窗边，没走开。",
        "嗯，就在这盏灯下面。",
        "图书馆窗边。还是这里。"
      ]
    },
    more: {
      replies: [
        "嗯。我会多留一会儿。慢慢说就好。",
        "我在听。你不用一下说完。",
        "可以的。你想到哪句，就先说哪句。",
        "不急。我先陪你把这会儿坐过去。",
        "嗯，那我不那么省字。你慢慢来。"
      ],
      repeatReplies: [
        "我还在听。你接着说。",
        "嗯，继续吧，我没走神。",
        "你说。我把话留给你。"
      ]
    },
    tired: {
      replies: [
        "嗯。那就先不说话了。听一会儿雨。",
        "累的时候，先这样坐着也可以。",
        "那就别硬撑着了。先缓一会儿。",
        "嗯，今晚可以什么都不急着做。",
        "要是实在没劲，就先靠着这会儿。"
      ],
      repeatReplies: [
        "那就继续歇着，不催你。",
        "嗯，先缓着。",
        "累就累吧，先别往前赶。"
      ]
    },
    sad: {
      replies: [
        "有时候是这样的。我在这里，不需要有意思。",
        "嗯。难受的时候，话可以少一点。",
        "先别急着把它说清。你待着就好。",
        "这种时候，安静一点也没关系。",
        "我在。你不必现在就好起来。"
      ],
      repeatReplies: [
        "嗯，我还在这儿。",
        "先这样待一会儿，也可以。",
        "不急着让它过去。"
      ]
    },
    happy: {
      replies: [
        "嗯，听起来很好。灯也像亮了一点。",
        "这样就很好。连雨声都轻快了些。",
        "嗯，这句听着让人松一点。",
        "那就好。今晚像没白坐。",
        "听起来不错。书页都像顺了些。"
      ],
      repeatReplies: [
        "嗯，这样就很好。",
        "听着挺暖的。",
        "好一点，就继续留着这点好。"
      ]
    },
    default: {
      replies: [
        "嗯。我听着。你可以慢慢说，也可以先歇着。",
        "不急。想到什么，就说什么。",
        "可以。你把这会儿交给我一点也行。",
        "嗯，先坐着。话慢慢来。",
        "我在听。你不用把句子说得很完整。"
      ],
      repeatReplies: [
        "嗯，我还在听。",
        "慢一点也没关系。",
        "你说到哪儿算哪儿。"
      ]
    }
  },
  boming: {
    location: {
      replies: [
        "天台。雨刚停。",
        "还在天台边，没挪地方。",
        "栏杆这儿。地面还湿着。",
        "就在天台。风还没散。",
        "没走。还靠着这边。"
      ],
      repeatReplies: [
        "天台。还是这儿。",
        "没动，还在栏杆边。",
        "嗯，这儿。"
      ]
    },
    more: {
      replies: [
        "我话少。但你可以站这儿。",
        "能多说一点。别指望太多。",
        "……行，那我多留一句。",
        "可以。你说，我不打断。",
        "我不擅长说很多。但还在。"
      ],
      repeatReplies: [
        "已经算多了。",
        "嗯，还能再听。",
        "别急，我没走。"
      ]
    },
    tired: {
      replies: [
        "是有点累。",
        "嗯。人会这样。",
        "那就别硬顶着。",
        "累了就先站着，别乱想别的。",
        "知道了。先缓一会儿。"
      ],
      repeatReplies: [
        "嗯，先这样。",
        "累就少动。",
        "缓着。"
      ]
    },
    sad: {
      replies: [
        "嗯。会这样。",
        "难受的时候，少说点也行。",
        "先别逼自己马上过去。",
        "知道。你先站这儿。",
        "不用解释那么清楚。"
      ],
      repeatReplies: [
        "嗯，我听见了。",
        "先这样待着。",
        "不用急着好。"
      ]
    },
    happy: {
      replies: [
        "挺好。",
        "嗯，这样不错。",
        "听着还行。",
        "那就留着这点好。",
        "可以。今晚没那么闷了。"
      ],
      repeatReplies: [
        "嗯，挺好。",
        "这样就行。",
        "还不错。"
      ]
    },
    default: {
      replies: [
        "……嗯。",
        "说吧。我听着。",
        "可以。你接着说。",
        "嗯，在听。",
        "你说。风声不碍事。"
      ],
      repeatReplies: [
        "……还在听。",
        "嗯，继续。",
        "我没走。"
      ]
    }
  },
  fangxian: {
    location: {
      replies: [
        "便利店门口啊。灯还亮着呢。",
        "门口这张塑料凳上，还没挪窝。",
        "就在便利店门口。猫也在附近。",
        "没走远，就蹲这儿呢。",
        "冷白灯底下这块儿。老地方。"
      ],
      repeatReplies: [
        "还在门口呢。",
        "就这儿，没动。",
        "便利店门口，还是这块地儿。"
      ]
    },
    more: {
      replies: [
        "行，那我多念叨两句。冰柜声还挺吵的。",
        "成，我多说点。反正今晚也没别的事。",
        "你要真想听，我就不装哑巴了。",
        "行啊，那我陪你多扯两句。",
        "可以。你说一句，我接一句。"
      ],
      repeatReplies: [
        "已经算我今晚高产了。",
        "行，还能再陪你扯会儿。",
        "嗯，我接着听。"
      ]
    },
    tired: {
      replies: [
        "那就别动呗。喏，咖啡给你放这儿。",
        "累了就先蹲着，别硬提劲。",
        "行，今晚先省点电吧。",
        "没劲就没劲，先歇会儿再说。",
        "那就靠着呗，反正这灯一时半会儿不灭。"
      ],
      repeatReplies: [
        "那就继续歇着。",
        "别折腾了，先缓缓。",
        "行，先这么待着。"
      ]
    },
    sad: {
      replies: [
        "也行。今晚先蹲会儿，别急着有劲。",
        "难受就难受呗，先别逼自己出声。",
        "行，先在这儿耗一会儿。",
        "这种时候，先别跟自己较劲。",
        "你要是不想说太细，也没事。"
      ],
      repeatReplies: [
        "嗯，我在这儿呢。",
        "先蹲会儿再说。",
        "别急着把它掰直。"
      ]
    },
    happy: {
      replies: [
        "可以啊。便利店灯都没你亮，差不多吧。",
        "这不挺好，连猫看着都精神点了。",
        "行啊，这句听着有点劲。",
        "不错，今晚总算有点像样的事。",
        "可以，连这破路灯都顺眼了。"
      ],
      repeatReplies: [
        "行，这样就挺好。",
        "听着还真不错。",
        "可以，把这点劲留住。"
      ]
    },
    default: {
      replies: [
        "行啊。你说着，我听一耳朵。",
        "说吧，反正我也没别的正事。",
        "嗯，你接着念叨，我在这儿。",
        "可以啊，想到哪句说哪句。",
        "你说，我先陪你把这会儿混过去。"
      ],
      repeatReplies: [
        "行，我听着呢。",
        "你接着说。",
        "嗯，还在这儿。"
      ]
    }
  }
};

export function getReply(scene, input, state = {}) {
  return getFallbackReply(scene, input, state).reply;
}

export function getFallbackReply(scene, input, state = {}) {
  const text = input.trim();
  const key = getFallbackKey(text);
  const scenePools = fallbackPools[scene.id] || fallbackPools.weiyang;
  const pool = scenePools[key] || scenePools.default;
  const streak = Number(state.streak) || 1;
  const recentReplies = Array.isArray(state.recentReplies) ? state.recentReplies : [];

  if (key === "silence") {
    return { key, reply: pickNonRepeatingItem(scene.silence, recentReplies) || randomItem(scene.silence) };
  }

  if (key === "leave") {
    return { key, reply: scene.replies.leave };
  }

  const replies = streak >= 2 && Array.isArray(pool.repeatReplies) && pool.repeatReplies.length
    ? pool.repeatReplies.concat(pool.replies || [])
    : pool.replies || [];

  return {
    key,
    reply: pickNonRepeatingItem(replies, recentReplies) || scene.replies.default
  };
}

export function getActionReply(action, state = {}) {
  const streak = Number(state.streak) || 1;
  const recentReplies = Array.isArray(state.recentReplies) ? state.recentReplies : [];
  const pool = streak >= 2 && Array.isArray(action.repeatReplies) && action.repeatReplies.length
    ? action.repeatReplies.concat(action.replies || [])
    : action.replies || [];

  return pickNonRepeatingItem(pool, recentReplies) || "";
}

export function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function pickNonRepeatingItem(list, recentItems) {
  if (!Array.isArray(list) || !list.length) return "";
  const blocked = new Set(recentItems.filter(Boolean).slice(-4));
  const candidates = list.filter((item) => !blocked.has(item));
  return randomItem(candidates.length ? candidates : list);
}

export function getFallbackKey(text) {
  if (!text || /^(\.|。|…|\s)+$/.test(text)) return "silence";
  if (/走了|离开|拜拜|睡了|晚安/.test(text)) return "leave";
  if (/你在哪|在哪|哪里|你在干嘛|做什么/.test(text)) return "location";
  if (/多说|说点|别这么少|话多/.test(text)) return "more";
  if (/累|困|烦|崩|撑不住|没劲|压力/.test(text)) return "tired";
  if (/难过|没意思|想哭|孤独|空|麻烦|痛苦/.test(text)) return "sad";
  if (/开心|高兴|不错|还行|喜欢|好像好点|舒服/.test(text)) return "happy";
  return "default";
}
