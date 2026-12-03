// 情景剧本 · 日常篇 1（咖啡店 / 餐厅 / 问路 / 打车 / 超市 / 寒暄）
export interface ScenarioLine {
  name: string // 角色名
  en: string
  cn: string
}

export interface Pattern {
  pattern: string // 句型，用 … 表示可替换部分
  cn: string
  tip: string // 大白话说明
  subs: { en: string; cn: string }[] // 替换练习
}

export interface Scenario {
  id: string
  category: 'daily' | 'work'
  title: string
  titleCn: string
  desc: string
  level: 1 | 2 | 3 // 1=入门 2=基础 3=进阶
  minutes: number
  roles: string[]
  lines: ScenarioLine[]
  patterns: Pattern[]
  tip: string // 「这样说才地道」大白话提示
  retell: string[] // 复述中文关键词提示
}

export const dailyScenarios1: Scenario[] = [
  {
    id: 'coffee-order',
    category: 'daily',
    title: 'Ordering Coffee',
    titleCn: '咖啡店点单',
    desc: '在美国咖啡店点一杯你想喝的，从进门到拿到手。',
    level: 1,
    minutes: 10,
    roles: ['Barista', 'You'],
    lines: [
      { name: 'Barista', en: 'Hi there! What can I get for you?', cn: '嗨！要点什么？' },
      { name: 'You', en: 'Hi! Can I get a medium latte, please?', cn: '嗨！请给我一杯中杯拿铁。' },
      { name: 'Barista', en: 'Sure. Hot or iced?', cn: '好的，热的还是冰的？' },
      { name: 'You', en: 'Iced, please. And can I get that with oat milk?', cn: '冰的，谢谢。可以换燕麦奶吗？' },
      { name: 'Barista', en: 'No problem. Anything to eat?', cn: '没问题。要来点吃的吗？' },
      { name: 'You', en: 'Yeah, I\'ll take a blueberry muffin.', cn: '嗯，我要一个蓝莓麦芬。' },
      { name: 'Barista', en: 'You got it. That\'s $8.50. For here or to go?', cn: '好的，一共 8.5 美元。堂食还是带走？' },
      { name: 'You', en: 'To go, please. Thank you!', cn: '带走，谢谢！' },
      { name: 'Barista', en: 'You\'re welcome. Have a good one!', cn: '不客气，祝你今天愉快！' },
    ],
    patterns: [
      {
        pattern: 'Can I get a …?',
        cn: '我要一个……（点餐万能句）',
        tip: '点餐别背"我想要"的语法，就把 Can I get a … 当一整块记住，美国人天天这么说。',
        subs: [
          { en: 'Can I get a medium latte?', cn: '我要一杯中杯拿铁。' },
          { en: 'Can I get a turkey sandwich?', cn: '我要一个火鸡三明治。' },
          { en: 'Can I get a glass of water?', cn: '能给我一杯水吗？' },
          { en: 'Can I get the check, please?', cn: '请给我买单。' },
        ],
      },
      {
        pattern: 'For here or to go? — To go, please.',
        cn: '堂食还是带走？——带走。',
        tip: '美国店员几乎必问这句。听到 For here or to go，直接答 to go（带走）或 for here（堂食）就行。',
        subs: [
          { en: 'For here, please.', cn: '堂食，谢谢。' },
          { en: 'To go, please.', cn: '带走，谢谢。' },
        ],
      },
    ],
    tip: '点单结尾说 "Thank you" 店员回 "You\'re welcome" 或 "Have a good one"。后者就是"祝你今天愉快"，回一句 "You too" 就完美收尾。',
    retell: ['进门店员打招呼', '点中杯拿铁', '冰的、换燕麦奶', '加蓝莓麦芬', '8.5 美元', '选择带走', '道谢收尾'],
  },
  {
    id: 'restaurant-dinner',
    category: 'daily',
    title: 'Dinner at a Restaurant',
    titleCn: '餐厅吃晚饭',
    desc: '从进门报预订到点菜买单，一次完整的餐厅对话。',
    level: 1,
    minutes: 12,
    roles: ['Host', 'Server', 'You'],
    lines: [
      { name: 'Host', en: 'Good evening! Do you have a reservation?', cn: '晚上好！有预订吗？' },
      { name: 'You', en: 'Yes, I have a reservation under Torres.', cn: '有，我用托雷斯的名字订了位。' },
      { name: 'Host', en: 'Got it. Right this way, please.', cn: '找到了，这边请。' },
      { name: 'Server', en: 'Hi, I\'m Sam. Can I start you off with something to drink?', cn: '嗨，我是萨姆。先给您上点喝的吗？' },
      { name: 'You', en: 'Just water for now, thanks.', cn: '先给我水就好，谢谢。' },
      { name: 'Server', en: 'Sure thing. Are you ready to order, or do you need a few more minutes?', cn: '好的。可以点餐了吗，还是需要再看一会儿？' },
      { name: 'You', en: 'I think we\'re ready. I\'ll have the grilled salmon.', cn: '可以了。我要烤三文鱼。' },
      { name: 'Server', en: 'Great choice. Anything else?', cn: '选得好。还要别的吗？' },
      { name: 'You', en: 'That\'s it for now, thank you.', cn: '先这些，谢谢。' },
      { name: 'You', en: 'Excuse me, can we get the check, please?', cn: '打扰一下，买单。' },
      { name: 'Server', en: 'Of course. I\'ll be right back with that.', cn: '好的，我马上拿过来。' },
    ],
    patterns: [
      {
        pattern: 'I\'ll have the …',
        cn: '我要……（点菜句）',
        tip: '点菜时 I\'ll have the … 比 I want … 礼貌得多，记住这一块就够用了。',
        subs: [
          { en: 'I\'ll have the steak, medium.', cn: '我要牛排，五分熟。' },
          { en: 'I\'ll have the grilled chicken.', cn: '我要烤鸡。' },
          { en: 'I\'ll have today\'s special.', cn: '我要今日特餐。' },
          { en: 'I\'ll have the same thing.', cn: '我要一样的。' },
        ],
      },
      {
        pattern: 'under + 名字',
        cn: '用某人的名字（预订/排队）',
        tip: '报预订时不用复杂句子，under Torres 两个词就够了，意思是"用托雷斯这个名字订的"。',
        subs: [
          { en: 'I have a reservation under Torres.', cn: '我用托雷斯的名字订了位。' },
          { en: 'It should be under Mike.', cn: '应该是用迈克的名字。' },
        ],
      },
    ],
    tip: '在美国餐厅，买单说 "Can we get the check?"（check 比 bill 更常用）。小费一般是餐费的 15%–20%，直接留在桌上或签在刷卡单上。',
    retell: ['报预订名字', '入座点饮料', '先看菜单', '点烤三文鱼', '叫服务员买单'],
  },
  {
    id: 'asking-directions',
    category: 'daily',
    title: 'Asking for Directions',
    titleCn: '问路',
    desc: '迷路了怎么办？开口问路、听懂指路。',
    level: 1,
    minutes: 10,
    roles: ['Stranger', 'You'],
    lines: [
      { name: 'You', en: 'Excuse me, sorry to bother you.', cn: '打扰一下，不好意思。' },
      { name: 'Stranger', en: 'No worries. What\'s up?', cn: '没事，怎么了？' },
      { name: 'You', en: 'How do I get to the Central Park?', cn: '请问中央公园怎么走？' },
      { name: 'Stranger', en: 'Sure. Go straight for two blocks.', cn: '简单。直走两个街区。' },
      { name: 'Stranger', en: 'Then turn left at the traffic light.', cn: '然后在红绿灯左转。' },
      { name: 'Stranger', en: 'You\'ll see it on your right. You can\'t miss it.', cn: '它就在你右手边，一眼就能看到。' },
      { name: 'You', en: 'So, straight, then left at the light?', cn: '所以是直走，然后在红绿灯左转？' },
      { name: 'Stranger', en: 'Exactly. It\'s about a five-minute walk.', cn: '对，走路大约五分钟。' },
      { name: 'You', en: 'Great, thank you so much!', cn: '太好了，非常感谢！' },
      { name: 'Stranger', en: 'You bet. Have a good day!', cn: '客气了，祝你愉快！' },
    ],
    patterns: [
      {
        pattern: 'How do I get to …?',
        cn: '……怎么走？',
        tip: '问路万能句。How do I get to 后面直接加地名，一句话解决问题。',
        subs: [
          { en: 'How do I get to the subway station?', cn: '地铁站怎么走？' },
          { en: 'How do I get to the nearest pharmacy?', cn: '最近的药店怎么走？' },
          { en: 'How do I get to the airport?', cn: '机场怎么走？' },
        ],
      },
      {
        pattern: 'Turn left / right at …',
        cn: '在……左转/右转',
        tip: '指路最常见的句型。左转 turn left，右转 turn right，后面接 at 加地标。',
        subs: [
          { en: 'Turn left at the corner.', cn: '在拐角左转。' },
          { en: 'Turn right at the bank.', cn: '在银行那里右转。' },
          { en: 'Turn left at the second light.', cn: '在第二个红绿灯左转。' },
        ],
      },
    ],
    tip: '没听清就大大方方重复一遍确认："So, straight, then left?" 用升调复述对方的话，对方就知道你在确认，比硬撑着说 OK 强一百倍。',
    retell: ['礼貌开场打扰一下', '问中央公园怎么走', '直走两个街区', '红绿灯左转', '在右手边', '复述确认路线', '道谢'],
  },
  {
    id: 'taxi-ride',
    category: 'daily',
    title: 'Taking a Taxi',
    titleCn: '打车',
    desc: '上车报地址、路上闲聊、下车付钱。',
    level: 2,
    minutes: 10,
    roles: ['Driver', 'You'],
    lines: [
      { name: 'Driver', en: 'Hey, where to?', cn: '嘿，去哪儿？' },
      { name: 'You', en: 'Hi, can you take me to 45 Riverside Drive?', cn: '嗨，请带我去滨河大道 45 号。' },
      { name: 'Driver', en: 'You got it. Buckle up.', cn: '好嘞，系好安全带。' },
      { name: 'You', en: 'Thanks. About how long will it take?', cn: '谢谢。大概要开多久？' },
      { name: 'Driver', en: 'With this traffic? Maybe twenty minutes.', cn: '这么堵，可能二十分钟吧。' },
      { name: 'Driver', en: 'So, are you visiting or do you live here?', cn: '你是来旅游的，还是住这儿？' },
      { name: 'You', en: 'I\'m just visiting for a few days.', cn: '我来玩几天。' },
      { name: 'Driver', en: 'Nice. Well, here we are. That\'s $18.50.', cn: '不错。好了，到了。18.5 美元。' },
      { name: 'You', en: 'Can I pay by card?', cn: '可以刷卡吗？' },
      { name: 'Driver', en: 'Sure, the screen\'s right there.', cn: '可以，屏幕就在那儿。' },
      { name: 'You', en: 'Great. Keep the change. Have a good one!', cn: '好，零头不用找了。祝你愉快！' },
    ],
    patterns: [
      {
        pattern: 'Can you take me to …?',
        cn: '请带我去……',
        tip: '打车第一句。take me to 后面直接跟地址，简单粗暴有效。',
        subs: [
          { en: 'Can you take me to the airport?', cn: '请带我去机场。' },
          { en: 'Can you take me to this address?', cn: '请带我去这个地址。' },
          { en: 'Can you take me to the Hilton Hotel?', cn: '请带我去希尔顿酒店。' },
        ],
      },
      {
        pattern: 'How long will it take?',
        cn: '要多久？',
        tip: '问路程、等餐、等快递都能用。it 就指"这件事"，不用想太多。',
        subs: [
          { en: 'How long will it take to the airport?', cn: '去机场要多久？' },
          { en: 'How long will the repair take?', cn: '修好要多久？' },
          { en: 'About how long is the wait?', cn: '大概要等多久？' },
        ],
      },
    ],
    tip: '司机闲聊问 "Are you visiting?"，不想多聊就简短回答加一句 "How about you?" 把球抛回去，或者直接说 "I\'m a bit tired, mind if I just relax?"——礼貌结束聊天完全没问题。',
    retell: ['上车报地址', '问要开多久', '堵车二十分钟', '闲聊：来玩几天', '到达 18.5 美元', '刷卡付款', '零头不用找'],
  },
  {
    id: 'supermarket',
    category: 'daily',
    title: 'At the Supermarket',
    titleCn: '超市购物',
    desc: '找东西、问促销、结账时被问的那些话。',
    level: 2,
    minutes: 10,
    roles: ['Staff', 'Cashier', 'You'],
    lines: [
      { name: 'You', en: 'Excuse me, where can I find the oat milk?', cn: '打扰一下，燕麦奶在哪里？' },
      { name: 'Staff', en: 'It\'s in aisle 6, next to the coffee.', cn: '在六号货架，咖啡旁边。' },
      { name: 'You', en: 'Great, thanks! Oh, is this on sale?', cn: '太好了，谢谢！对了，这个在打折吗？' },
      { name: 'Staff', en: 'Yeah, it\'s buy one get one free this week.', cn: '对，这周买一送一。' },
      { name: 'You', en: 'Nice, I\'ll take two then.', cn: '不错，那我拿两个。' },
      { name: 'Cashier', en: 'Hi! Did you find everything okay?', cn: '嗨！东西都找到了吗？' },
      { name: 'You', en: 'Yes, thank you.', cn: '找到了，谢谢。' },
      { name: 'Cashier', en: 'Do you need any bags?', cn: '需要袋子吗？' },
      { name: 'You', en: 'No, I brought my own.', cn: '不用，我自己带了。' },
      { name: 'Cashier', en: 'That\'s $24.36. Cash or card?', cn: '一共 24.36 美元。现金还是刷卡？' },
      { name: 'You', en: 'Card, please.', cn: '刷卡。' },
      { name: 'Cashier', en: 'Have a great day!', cn: '祝你愉快！' },
    ],
    patterns: [
      {
        pattern: 'Where can I find …?',
        cn: '……在哪里？',
        tip: '在超市、商场、机场找东西都用这一句。Where can I find 后面加名词就行。',
        subs: [
          { en: 'Where can I find the shampoo?', cn: '洗发水在哪里？' },
          { en: 'Where can I find a shopping cart?', cn: '购物车在哪里？' },
          { en: 'Where can I find the restroom?', cn: '洗手间在哪里？' },
        ],
      },
      {
        pattern: 'buy one get one free',
        cn: '买一送一',
        tip: '美国促销高频词。看到 BOGO 就是 buy one get one 的缩写，听到就赚到了。',
        subs: [
          { en: 'It\'s buy one get one 50% off.', cn: '第二件半价。' },
          { en: 'These are two for five dollars.', cn: '这些五美元两个。' },
        ],
      },
    ],
    tip: '收银员那句 "Did you find everything okay?" 只是礼貌问候，不用详细汇报。简单说 "Yes, thank you" 就够了。',
    retell: ['问燕麦奶在哪', '六号货架', '问是否打折', '买一送一', '拿两个', '结账：都找到了', '自带袋子', '刷卡 24.36 美元'],
  },
  {
    id: 'small-talk-neighbor',
    category: 'daily',
    title: 'Small Talk with a Neighbor',
    titleCn: '和邻居闲聊',
    desc: '电梯里遇到邻居，几句闲聊不慌。',
    level: 2,
    minutes: 10,
    roles: ['Amy', 'You'],
    lines: [
      { name: 'Amy', en: 'Hey! How\'s it going?', cn: '嘿！最近怎么样？' },
      { name: 'You', en: 'Hey Amy! Pretty good. How about you?', cn: '嘿艾米！挺好的。你呢？' },
      { name: 'Amy', en: 'Not bad. Busy week at work.', cn: '还不错，这周工作挺忙。' },
      { name: 'Amy', en: 'Hey, did you hear about the new café downstairs?', cn: '对了，你听说楼下新开的咖啡馆了吗？' },
      { name: 'You', en: 'Oh really? No, I didn\'t. Is it any good?', cn: '哦真的吗？没听说。怎么样，好喝吗？' },
      { name: 'Amy', en: 'Yeah! Their lattes are amazing.', cn: '好喝！他们家的拿铁绝了。' },
      { name: 'You', en: 'I\'ll have to check it out.', cn: '那我得去试试。' },
      { name: 'Amy', en: 'You should! Anyway, have a good one.', cn: '去吧！好啦，祝你愉快。' },
      { name: 'You', en: 'You too. See you around!', cn: '你也是，回头见！' },
    ],
    patterns: [
      {
        pattern: 'How\'s it going? — Pretty good. How about you?',
        cn: '最近怎样？——挺好，你呢？',
        tip: '这句不是真的问问题，只是打招呼。回答越短越好，再把 How about you 抛回去，就算完成社交任务。',
        subs: [
          { en: 'Not bad. You?', cn: '还行，你呢？' },
          { en: 'Can\'t complain. How about you?', cn: '过得去，你呢？' },
          { en: 'Busy as usual!', cn: '还是老样子，忙！' },
        ],
      },
      {
        pattern: 'I\'ll have to check it out.',
        cn: '我得去试试／看看。',
        tip: '别人推荐东西时的万能回应，表示"我有兴趣"，既礼貌又不冷场。',
        subs: [
          { en: 'I\'ll have to try it sometime.', cn: '找时间我得试试。' },
          { en: 'I\'ll definitely check it out.', cn: '我一定会去看看。' },
        ],
      },
    ],
    tip: '美国人闲聊讲究"一来一回"：对方说一句，你接一句再抛回去。不知道说啥就问 How about you? 或 Really? Tell me more，对话就不会死。',
    retell: ['打招呼问近况', '对方工作忙', '提到新咖啡馆', '你表示没听说', '拿铁很好喝', '表示要去试试', '互道再见'],
  },
]
