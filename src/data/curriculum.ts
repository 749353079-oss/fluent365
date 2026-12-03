// 52 周课表：四阶段螺旋上升，每周关联词汇组与剧本
export interface WeekPlan {
  week: number
  phase: string
  phaseCn: string
  theme: string
  themeCn: string
  focus: string // 大白话说明本周重点
  vocabGroupIds: string[]
  scenarioIds: string[]
}

export const phases = [
  { id: 'p1', name: 'Phase 1 · 生存口语', weeks: '第 1–12 周', desc: '先学会开口：打招呼、点餐、问路、买东西，全部是最短最实用的句子。' },
  { id: 'p2', name: 'Phase 2 · 日常扩展', weeks: '第 13–26 周', desc: '把日常生活整个拿下：酒店、机场、看病、社交，开始能聊两分钟以上。' },
  { id: 'p3', name: 'Phase 3 · 职场沟通', weeks: '第 27–40 周', desc: '会议发言、回邮件、汇报进展、客户沟通，职场场景逐个击破。' },
  { id: 'p4', name: 'Phase 4 · 流利输出', weeks: '第 41–52 周', desc: '复习全部内容并加快输出：自由复述、即兴表达，达成日常沟通目标。' },
]

export const curriculum: WeekPlan[] = [
  { week: 1, phase: 'p1', phaseCn: '生存口语', theme: 'Greetings', themeCn: '打招呼与自我介绍', focus: '先会说 Hi、介绍自己、问别人好不好。目标：敢开口。', vocabGroupIds: ['greetings'], scenarioIds: ['small-talk-neighbor'] },
  { week: 2, phase: 'p1', phaseCn: '生存口语', theme: 'Coffee', themeCn: '咖啡店点单', focus: 'Can I get a … 一句走天下，学会冷热、杯型、换奶。', vocabGroupIds: ['cafe'], scenarioIds: ['coffee-order'] },
  { week: 3, phase: 'p1', phaseCn: '生存口语', theme: 'Restaurant Basics', themeCn: '餐厅基础', focus: '从报预订到点主菜，把 I\'ll have the … 练顺。', vocabGroupIds: ['restaurant'], scenarioIds: ['restaurant-dinner'] },
  { week: 4, phase: 'p1', phaseCn: '生存口语', theme: 'Restaurant Plus', themeCn: '餐厅进阶', focus: '复习上周剧本，加上买单、打包和小费。开始尝试脱稿复述。', vocabGroupIds: ['restaurant'], scenarioIds: ['restaurant-dinner', 'coffee-order'] },
  { week: 5, phase: 'p1', phaseCn: '生存口语', theme: 'Getting Around', themeCn: '交通出行', focus: '地铁公交打车，学会报地址和问多久。', vocabGroupIds: ['transport'], scenarioIds: ['taxi-ride'] },
  { week: 6, phase: 'p1', phaseCn: '生存口语', theme: 'Asking the Way', themeCn: '问路', focus: 'How do I get to … 开口问，听懂 turn left / right。', vocabGroupIds: ['directions'], scenarioIds: ['asking-directions'] },
  { week: 7, phase: 'p1', phaseCn: '生存口语', theme: 'Shopping', themeCn: '购物', focus: '问价格、试穿、砍价意识：学会 I\'m just looking 挡推销。', vocabGroupIds: ['shopping'], scenarioIds: ['supermarket'] },
  { week: 8, phase: 'p1', phaseCn: '生存口语', theme: 'Shopping Returns', themeCn: '退换货', focus: 'I\'d like to return this 礼貌办事，听懂 refund 和 store credit。', vocabGroupIds: ['shopping'], scenarioIds: ['returning-item'] },
  { week: 9, phase: 'p1', phaseCn: '生存口语', theme: 'Review Week', themeCn: '复习周 1', focus: '不学新内容：把前 8 周的 6 个剧本重新复述一遍，单词复习一轮。', vocabGroupIds: [], scenarioIds: ['coffee-order', 'restaurant-dinner', 'asking-directions'] },
  { week: 10, phase: 'p1', phaseCn: '生存口语', theme: 'Social Basics', themeCn: '社交基础', focus: '约朋友、聊爱好，学会 Wanna …? 和 Count me in。', vocabGroupIds: ['social'], scenarioIds: ['making-plans'] },
  { week: 11, phase: 'p1', phaseCn: '生存口语', theme: 'Small Talk', themeCn: '闲聊入门', focus: 'How\'s it going 来回抛，闲聊两分钟不冷场。', vocabGroupIds: ['greetings', 'social'], scenarioIds: ['small-talk-neighbor', 'making-plans'] },
  { week: 12, phase: 'p1', phaseCn: '生存口语', theme: 'Phase 1 Review', themeCn: '第一阶段总复习', focus: '第一阶段结业：所有日常剧本能跟读、能复述核心句。', vocabGroupIds: [], scenarioIds: ['coffee-order', 'taxi-ride', 'supermarket'] },
  { week: 13, phase: 'p2', phaseCn: '日常扩展', theme: 'Hotel', themeCn: '酒店入住', focus: '办入住全流程，Is … included? 问清费用。', vocabGroupIds: ['hotel'], scenarioIds: ['hotel-checkin'] },
  { week: 14, phase: 'p2', phaseCn: '日常扩展', theme: 'Airport', themeCn: '机场出行', focus: '值机三件套：护照、托运、登机牌。', vocabGroupIds: ['airport'], scenarioIds: ['airport-checkin'] },
  { week: 15, phase: 'p2', phaseCn: '日常扩展', theme: 'Travel Combo', themeCn: '旅行组合拳', focus: '把酒店和机场连起来：模拟一次完整的出行对话。', vocabGroupIds: ['hotel', 'airport'], scenarioIds: ['hotel-checkin', 'airport-checkin'] },
  { week: 16, phase: 'p2', phaseCn: '日常扩展', theme: 'Health Basics', themeCn: '看病基础', focus: 'I\'ve had … for … days 说清症状，过敏要说出口。', vocabGroupIds: ['health'], scenarioIds: ['seeing-a-doctor'] },
  { week: 17, phase: 'p2', phaseCn: '日常扩展', theme: 'Bank & Money', themeCn: '银行办事', focus: '开户、问费用，checking 和 savings 分清楚。', vocabGroupIds: ['directions'], scenarioIds: ['at-the-bank'] },
  { week: 18, phase: 'p2', phaseCn: '日常扩展', theme: 'Review Week', themeCn: '复习周 2', focus: '复习第 13–17 周内容，重点复述酒店和机场剧本。', vocabGroupIds: [], scenarioIds: ['hotel-checkin', 'airport-checkin', 'seeing-a-doctor'] },
  { week: 19, phase: 'p2', phaseCn: '日常扩展', theme: 'Social Life', themeCn: '社交深入', focus: '聊电影音乐、约饭改约，rain check 用得自然。', vocabGroupIds: ['social'], scenarioIds: ['making-plans'] },
  { week: 20, phase: 'p2', phaseCn: '日常扩展', theme: 'Phone & Text', themeCn: '电话与消息', focus: 'Text me when you arrive——学会在消息里说清安排。', vocabGroupIds: ['social'], scenarioIds: ['making-plans'] },
  { week: 21, phase: 'p2', phaseCn: '日常扩展', theme: 'Mixed Practice', themeCn: '日常混搭练习', focus: '随机组合日常场景，练习临场反应。', vocabGroupIds: ['restaurant', 'shopping'], scenarioIds: ['supermarket', 'returning-item'] },
  { week: 22, phase: 'p2', phaseCn: '日常扩展', theme: 'Fluency Boost', themeCn: '流利度训练', focus: '每个剧本跟读提速：从 0.8 倍速到正常速度。', vocabGroupIds: [], scenarioIds: ['coffee-order', 'taxi-ride'] },
  { week: 23, phase: 'p2', phaseCn: '日常扩展', theme: 'Health & Wellness', themeCn: '健康话题', focus: '聊聊锻炼、饮食、睡眠，闲聊加深度。', vocabGroupIds: ['health'], scenarioIds: ['seeing-a-doctor'] },
  { week: 24, phase: 'p2', phaseCn: '日常扩展', theme: 'Directions Master', themeCn: '方位大师', focus: '左右、街区、对面旁边，指路也能听得明白。', vocabGroupIds: ['directions'], scenarioIds: ['asking-directions'] },
  { week: 25, phase: 'p2', phaseCn: '日常扩展', theme: 'Review Week', themeCn: '复习周 3', focus: '复习第 19–24 周，尝试把两个剧本串成一段完整对话。', vocabGroupIds: [], scenarioIds: ['making-plans', 'at-the-bank'] },
  { week: 26, phase: 'p2', phaseCn: '日常扩展', theme: 'Phase 2 Review', themeCn: '第二阶段总复习', focus: '第二阶段结业：日常场景全部能开口，恭喜你已完成一半！', vocabGroupIds: [], scenarioIds: ['hotel-checkin', 'seeing-a-doctor', 'supermarket'] },
  { week: 27, phase: 'p3', phaseCn: '职场沟通', theme: 'First Day', themeCn: '入职自我介绍', focus: 'I\'m a designer, and I\'ll be working on … 两句说清自己。', vocabGroupIds: ['office'], scenarioIds: ['first-day-intro'] },
  { week: 28, phase: 'p3', phaseCn: '职场沟通', theme: 'Office Basics', themeCn: '职场日常', focus: '日程、任务、deadline，办公室高频词一网打尽。', vocabGroupIds: ['office'], scenarioIds: ['asking-for-leave'] },
  { week: 29, phase: 'p3', phaseCn: '职场沟通', theme: 'Meetings 101', themeCn: '会议入门', focus: 'Can I say something 切入，I like …, but … 提意见。', vocabGroupIds: ['meetings'], scenarioIds: ['speaking-in-meeting'] },
  { week: 30, phase: 'p3', phaseCn: '职场沟通', theme: 'Meetings Plus', themeCn: '会议进阶', focus: '同意、不同意、确认对方意思，开会不怕听不懂。', vocabGroupIds: ['meetings'], scenarioIds: ['speaking-in-meeting', 'scheduling-meeting'] },
  { week: 31, phase: 'p3', phaseCn: '职场沟通', theme: 'Scheduling', themeCn: '约时间', focus: 'Does … work for you 来回敲定时间。', vocabGroupIds: ['office'], scenarioIds: ['scheduling-meeting'] },
  { week: 32, phase: 'p3', phaseCn: '职场沟通', theme: 'Review Week', themeCn: '复习周 4', focus: '复习第 27–31 周，自我介绍和会议发言要能脱稿。', vocabGroupIds: [], scenarioIds: ['first-day-intro', 'speaking-in-meeting'] },
  { week: 33, phase: 'p3', phaseCn: '职场沟通', theme: 'Emails', themeCn: '回邮件', focus: '六封最常见的职场邮件模板，收到会回。', vocabGroupIds: ['email'], scenarioIds: ['replying-emails'] },
  { week: 34, phase: 'p3', phaseCn: '职场沟通', theme: 'Email Plus', themeCn: '邮件进阶', focus: '跟进、婉拒、催反馈，邮件语气拿捏。', vocabGroupIds: ['email'], scenarioIds: ['replying-emails'] },
  { week: 35, phase: 'p3', phaseCn: '职场沟通', theme: 'Progress Update', themeCn: '汇报进展', focus: 'on track / behind 一句话说清状态，waiting for 说卡点。', vocabGroupIds: ['projects'], scenarioIds: ['progress-update'] },
  { week: 36, phase: 'p3', phaseCn: '职场沟通', theme: 'Video Calls', themeCn: '视频会议', focus: 'Can you hear me、You\'re on mute，线上会议不慌。', vocabGroupIds: ['meetings'], scenarioIds: ['video-call-trouble'] },
  { week: 37, phase: 'p3', phaseCn: '职场沟通', theme: 'Workplace Chat', themeCn: '职场闲聊', focus: '茶水间两分钟闲聊，Tell me about it 共鸣神器。', vocabGroupIds: ['work-social'], scenarioIds: ['water-cooler-chat'] },
  { week: 38, phase: 'p3', phaseCn: '职场沟通', theme: 'Review Week', themeCn: '复习周 5', focus: '复习第 33–37 周，写三封真实邮件发给 AI 或朋友。', vocabGroupIds: [], scenarioIds: ['replying-emails', 'progress-update'] },
  { week: 39, phase: 'p3', phaseCn: '职场沟通', theme: 'Client Calls', themeCn: '客户沟通', focus: '自报家门、同步进展、约反馈时间。', vocabGroupIds: ['projects'], scenarioIds: ['client-call'] },
  { week: 40, phase: 'p3', phaseCn: '职场沟通', theme: 'Phase 3 Review', themeCn: '第三阶段总复习', focus: '第三阶段结业：会议、邮件、汇报都能应对。', vocabGroupIds: [], scenarioIds: ['speaking-in-meeting', 'replying-emails', 'client-call'] },
  { week: 41, phase: 'p4', phaseCn: '流利输出', theme: 'Design Feedback', themeCn: '反馈与改稿', focus: '听懂修改要求，一次问完所有改动。', vocabGroupIds: ['projects'], scenarioIds: ['design-feedback'] },
  { week: 42, phase: 'p4', phaseCn: '流利输出', theme: 'Delivering Bad News', themeCn: '项目延期沟通', focus: 'I\'m afraid + 事实 + 原因 + 方案，坏消息说得专业。', vocabGroupIds: ['projects'], scenarioIds: ['project-delay'] },
  { week: 43, phase: 'p4', phaseCn: '流利输出', theme: 'One-on-One', themeCn: '一对一汇报', focus: '聊进展、聊困难、聊成长，展示态度。', vocabGroupIds: ['office'], scenarioIds: ['one-on-one'] },
  { week: 44, phase: 'p4', phaseCn: '流利输出', theme: 'Retell Challenge', themeCn: '复述挑战周', focus: '不看英文，只凭中文关键词复述 5 个剧本。', vocabGroupIds: [], scenarioIds: ['coffee-order', 'hotel-checkin', 'speaking-in-meeting'] },
  { week: 45, phase: 'p4', phaseCn: '流利输出', theme: 'Speed Week', themeCn: '提速周', focus: '所有跟读用正常语速，训练耳朵和嘴跟上母语速度。', vocabGroupIds: ['greetings', 'social'], scenarioIds: ['small-talk-neighbor', 'water-cooler-chat'] },
  { week: 46, phase: 'p4', phaseCn: '流利输出', theme: 'Free Talk 1', themeCn: '自由表达 1', focus: '用学过的句型描述你的一天、你的工作，录音听自己说。', vocabGroupIds: [], scenarioIds: ['first-day-intro', 'progress-update'] },
  { week: 47, phase: 'p4', phaseCn: '流利输出', theme: 'Free Talk 2', themeCn: '自由表达 2', focus: '描述你的设计作品，用上反馈和改稿的表达。', vocabGroupIds: [], scenarioIds: ['design-feedback', 'client-call'] },
  { week: 48, phase: 'p4', phaseCn: '流利输出', theme: 'Mixed Review', themeCn: '混合复习', focus: '日常 + 职场随机抽题，模拟真实世界的不可预测。', vocabGroupIds: [], scenarioIds: ['restaurant-dinner', 'scheduling-meeting'] },
  { week: 49, phase: 'p4', phaseCn: '流利输出', theme: 'Weak Spots', themeCn: '查漏补缺', focus: '回看你标记"没掌握"的单词和句子，集中攻克。', vocabGroupIds: [], scenarioIds: ['seeing-a-doctor', 'project-delay'] },
  { week: 50, phase: 'p4', phaseCn: '流利输出', theme: 'Real World', themeCn: '实战周', focus: '本周任务：在真实世界用一次英语——点单、发消息或留言都行。', vocabGroupIds: [], scenarioIds: ['coffee-order', 'making-plans'] },
  { week: 51, phase: 'p4', phaseCn: '流利输出', theme: 'Final Review 1', themeCn: '总复习 1', focus: '复习全部日常剧本，每个复述一遍。', vocabGroupIds: [], scenarioIds: ['hotel-checkin', 'airport-checkin', 'supermarket'] },
  { week: 52, phase: 'p4', phaseCn: '流利输出', theme: 'Final Review 2', themeCn: '总复习 2', focus: '复习全部职场剧本。一年目标达成，为自己鼓掌！', vocabGroupIds: [], scenarioIds: ['replying-emails', 'one-on-one', 'design-feedback'] },
]
