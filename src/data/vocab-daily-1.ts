// 高频词数据：16 组 × 32 词 = 512 词
// 元组格式：[单词, 音标, 词性, 中文, 例句, 例句中文]
export type WordTuple = [string, string, string, string, string, string]

export interface Word {
  id: string
  word: string
  phonetic: string
  pos: string
  cn: string
  ex: string
  exCn: string
  groupId: string
}

export interface WordGroup {
  id: string
  name: string
  nameCn: string
  category: 'daily' | 'work'
  icon: string // lucide icon key
  words: WordTuple[]
}

export const wordGroups: WordGroup[] = [
  {
    id: 'greetings', name: 'Greetings', nameCn: '打招呼与寒暄', category: 'daily', icon: 'hand',
    words: [
      ['hello', '/həˈloʊ/', 'int.', '你好', 'Hello, nice to meet you.', '你好，很高兴认识你。'],
      ['hi', '/haɪ/', 'int.', '嗨', 'Hi, how are you doing?', '嗨，你好吗？'],
      ['hey', '/heɪ/', 'int.', '嘿（熟人打招呼）', 'Hey, long time no see!', '嘿，好久不见！'],
      ['good morning', '/ɡʊd ˈmɔːrnɪŋ/', 'phr.', '早上好', 'Good morning, did you sleep well?', '早上好，睡得好吗？'],
      ['how are you', '/haʊ ɑːr juː/', 'phr.', '你好吗', 'How are you? I\'m good, thanks.', '你好吗？我很好，谢谢。'],
      ['how\'s it going', '/haʊz ɪt ˈɡoʊɪŋ/', 'phr.', '最近怎么样', 'Hey Tom, how\'s it going?', '嘿汤姆，最近怎么样？'],
      ['what\'s up', '/wʌts ʌp/', 'phr.', '怎么了／在忙啥', 'What\'s up? Not much, just working.', '在忙啥？没啥，就上班。'],
      ['nice to meet you', '/naɪs tə miːt juː/', 'phr.', '很高兴认识你', 'Nice to meet you too.', '我也很高兴认识你。'],
      ['see you', '/siː juː/', 'phr.', '再见', 'See you tomorrow!', '明天见！'],
      ['take care', '/teɪk ker/', 'phr.', '保重', 'Take care, drive safe.', '保重，开车小心。'],
      ['have a good one', '/hæv ə ɡʊd wʌn/', 'phr.', '祝你今天愉快', 'Thanks, you too. Have a good one!', '谢谢，你也是，祝你今天愉快！'],
      ['goodbye', '/ɡʊdˈbaɪ/', 'int.', '再见', 'Goodbye, see you next week.', '再见，下周见。'],
      ['welcome', '/ˈwelkəm/', 'v./adj.', '欢迎', 'Welcome to our office.', '欢迎来到我们办公室。'],
      ['please', '/pliːz/', 'adv.', '请', 'Come in, please.', '请进。'],
      ['thank you', '/θæŋk juː/', 'phr.', '谢谢', 'Thank you for your help.', '谢谢你的帮助。'],
      ['you\'re welcome', '/jʊr ˈwelkəm/', 'phr.', '不客气', 'You\'re welcome, anytime.', '不客气，随时找我。'],
      ['sorry', '/ˈsɑːri/', 'adj.', '对不起', 'Sorry, I\'m late.', '对不起，我迟到了。'],
      ['excuse me', '/ɪkˈskjuːz miː/', 'phr.', '打扰一下', 'Excuse me, where is the restroom?', '打扰一下，洗手间在哪里？'],
      ['no problem', '/noʊ ˈprɑːbləm/', 'phr.', '没问题', 'Thanks a lot! No problem.', '多谢！小事一桩。'],
      ['my name is', '/maɪ neɪm ɪz/', 'phr.', '我叫……', 'My name is Torres. What\'s yours?', '我叫托雷斯，你呢？'],
      ['I\'m from', '/aɪm frʌm/', 'phr.', '我来自……', 'I\'m from China.', '我来自中国。'],
      ['introduce', '/ˌɪntrəˈduːs/', 'v.', '介绍', 'Let me introduce myself.', '让我自我介绍一下。'],
      ['fine', '/faɪn/', 'adj.', '很好', 'I\'m fine, thanks. And you?', '我很好，谢谢。你呢？'],
      ['great', '/ɡreɪt/', 'adj.', '很棒', 'That\'s great news!', '这消息太棒了！'],
      ['busy', '/ˈbɪzi/', 'adj.', '忙', 'I\'ve been really busy lately.', '我最近特别忙。'],
      ['tired', '/ˈtaɪərd/', 'adj.', '累', 'I\'m a little tired today.', '我今天有点累。'],
      ['weekend', '/ˈwiːkend/', 'n.', '周末', 'Any plans for the weekend?', '周末有什么安排吗？'],
      ['hobby', '/ˈhɑːbi/', 'n.', '爱好', 'What do you do in your free time?', '你空闲时喜欢做什么？'],
      ['catch up', '/kætʃ ʌp/', 'phr.', '叙旧', 'Let\'s grab coffee and catch up.', '我们喝杯咖啡叙叙旧吧。'],
      ['sounds good', '/saʊndz ɡʊd/', 'phr.', '听起来不错', 'Sounds good, let\'s do it.', '听起来不错，就这么办。'],
      ['see you later', '/siː juː ˈleɪtər/', 'phr.', '回头见', 'I have to run. See you later!', '我得走了，回头见！'],
      ['talk to you soon', '/tɔːk tə juː suːn/', 'phr.', '回头聊', 'Talk to you soon, bye!', '回头聊，拜！'],
    ],
  },
  {
    id: 'restaurant', name: 'Restaurant', nameCn: '餐厅点餐', category: 'daily', icon: 'utensils',
    words: [
      ['reservation', '/ˌrezərˈveɪʃn/', 'n.', '预订', 'I have a reservation under Torres.', '我用托雷斯的名字订了位。'],
      ['table for two', '/ˈteɪbl fər tuː/', 'phr.', '两人桌', 'A table for two, please.', '请给我们一张两人桌。'],
      ['menu', '/ˈmenjuː/', 'n.', '菜单', 'Can I see the menu, please?', '请给我看一下菜单好吗？'],
      ['waiter', '/ˈweɪtər/', 'n.', '服务员（男）', 'The waiter was very friendly.', '那位服务员很友善。'],
      ['order', '/ˈɔːrdər/', 'v./n.', '点餐', 'Are you ready to order?', '可以点餐了吗？'],
      ['appetizer', '/ˈæpɪtaɪzər/', 'n.', '开胃菜', 'We\'ll start with some appetizers.', '我们先来点开胃菜。'],
      ['main course', '/meɪn kɔːrs/', 'n.', '主菜', 'For the main course, I\'ll have the steak.', '主菜我要牛排。'],
      ['dessert', '/dɪˈzɜːrt/', 'n.', '甜点', 'Would you like any dessert?', '要来点甜点吗？'],
      ['drink', '/drɪŋk/', 'n./v.', '饮料；喝', 'Can I get you a drink?', '要喝点什么吗？'],
      ['water', '/ˈwɔːtər/', 'n.', '水', 'Just water for me, thanks.', '我只要水，谢谢。'],
      ['steak', '/steɪk/', 'n.', '牛排', 'How would you like your steak?', '牛排要几分熟？'],
      ['medium', '/ˈmiːdiəm/', 'adj.', '五分熟；中等的', 'Medium, please.', '五分熟，谢谢。'],
      ['rare', '/rer/', 'adj.', '一分熟；稀有的', 'I like my steak rare.', '我喜欢一分熟的牛排。'],
      ['well-done', '/wel dʌn/', 'adj.', '全熟', 'Well-done, please.', '请做全熟。'],
      ['chicken', '/ˈtʃɪkɪn/', 'n.', '鸡肉', 'The grilled chicken is popular here.', '这里的烤鸡很受欢迎。'],
      ['fish', '/fɪʃ/', 'n.', '鱼', 'Today\'s special is the salmon.', '今日特餐是三文鱼。'],
      ['vegetarian', '/ˌvedʒəˈteriən/', 'adj./n.', '素食的；素食者', 'Do you have vegetarian options?', '有素食选择吗？'],
      ['spicy', '/ˈspaɪsi/', 'adj.', '辣的', 'Is this dish spicy?', '这道菜辣吗？'],
      ['bill', '/bɪl/', 'n.', '账单', 'Can we get the bill, please?', '请给我们结账好吗？'],
      ['check', '/tʃek/', 'n.', '账单（美式）', 'Check, please.', '买单，谢谢。'],
      ['tip', '/tɪp/', 'n.', '小费', 'In the US, people usually tip 15 to 20 percent.', '在美国通常给15%到20%的小费。'],
      ['delicious', '/dɪˈlɪʃəs/', 'adj.', '美味的', 'This is delicious!', '这太好吃了！'],
      ['recommend', '/ˌrekəˈmend/', 'v.', '推荐', 'What do you recommend?', '你有什么推荐？'],
      ['special', '/ˈspeʃl/', 'n./adj.', '特餐；特别的', 'What\'s today\'s special?', '今天的特餐是什么？'],
      ['takeout', '/ˈteɪkaʊt/', 'n.', '外卖', 'Can I get this to go?', '这个可以打包带走吗？'],
      ['to go', '/tə ɡoʊ/', 'phr.', '带走', 'One burger to go, please.', '一个汉堡带走，谢谢。'],
      ['fork', '/fɔːrk/', 'n.', '叉子', 'Can I have a fork, please?', '请给我一把叉子。'],
      ['knife', '/naɪf/', 'n.', '刀', 'This knife is not very sharp.', '这把刀不太锋利。'],
      ['spoon', '/spuːn/', 'n.', '勺子', 'Could I get a spoon for the soup?', '能给我一把喝汤的勺子吗？'],
      ['napkin', '/ˈnæpkɪn/', 'n.', '餐巾', 'Can I have some napkins?', '能给我几张餐巾纸吗？'],
      ['allergy', '/ˈælərdʒi/', 'n.', '过敏', 'I have a peanut allergy.', '我对花生过敏。'],
      ['full', '/fʊl/', 'adj.', '饱了；满的', 'I\'m so full, that was great.', '我吃饱了，太好吃了。'],
    ],
  },
  {
    id: 'cafe', name: 'Coffee Shop', nameCn: '咖啡与轻食', category: 'daily', icon: 'coffee',
    words: [
      ['coffee', '/ˈkɔːfi/', 'n.', '咖啡', 'I need a coffee to wake up.', '我需要杯咖啡提神。'],
      ['latte', '/ˈlɑːteɪ/', 'n.', '拿铁', 'A medium latte, please.', '请给我一杯中杯拿铁。'],
      ['cappuccino', '/ˌkæpuˈtʃiːnoʊ/', 'n.', '卡布奇诺', 'Can I get a cappuccino?', '能给我一杯卡布奇诺吗？'],
      ['espresso', '/eˈspresoʊ/', 'n.', '浓缩咖啡', 'He drinks a double espresso every morning.', '他每天早上喝一杯双份浓缩。'],
      ['americano', '/əˌmerɪˈkɑːnoʊ/', 'n.', '美式咖啡', 'One iced americano, please.', '请给我一杯冰美式。'],
      ['iced', '/aɪst/', 'adj.', '冰的', 'Iced or hot?', '要冰的还是热的？'],
      ['hot', '/hɑːt/', 'adj.', '热的', 'I\'ll have it hot.', '我要热的。'],
      ['size', '/saɪz/', 'n.', '杯型；尺寸', 'What size would you like?', '您要什么杯型？'],
      ['small', '/smɔːl/', 'adj.', '小杯；小的', 'A small coffee, please.', '请给我小杯咖啡。'],
      ['medium size', '/ˈmiːdiəm saɪz/', 'phr.', '中杯', 'Medium size, please.', '中杯，谢谢。'],
      ['large', '/lɑːrdʒ/', 'adj.', '大杯；大的', 'Can I upgrade to a large?', '能升级成大杯吗？'],
      ['milk', '/mɪlk/', 'n.', '牛奶', 'Any milk in your coffee?', '咖啡里要加奶吗？'],
      ['oat milk', '/oʊt mɪlk/', 'n.', '燕麦奶', 'Can I get that with oat milk?', '可以换成燕麦奶吗？'],
      ['sugar', '/ˈʃʊɡər/', 'n.', '糖', 'No sugar for me, thanks.', '我的不加糖，谢谢。'],
      ['syrup', '/ˈsɪrəp/', 'n.', '糖浆', 'One pump of vanilla syrup, please.', '请加一泵香草糖浆。'],
      ['cream', '/kriːm/', 'n.', '奶油', 'Do you want whipped cream on top?', '上面要加奶油吗？'],
      ['extra shot', '/ˈekstrə ʃɑːt/', 'phr.', '加一份浓缩', 'Can I add an extra shot?', '能加一份浓缩吗？'],
      ['decaf', '/ˈdiːkæf/', 'adj./n.', '低因（咖啡）', 'Is this decaf?', '这是低因的吗？'],
      ['for here or to go', '/fər hɪr ɔːr tə ɡoʊ/', 'phr.', '堂食还是带走', 'For here or to go? — To go, please.', '堂食还是带走？——带走，谢谢。'],
      ['lid', '/lɪd/', 'n.', '杯盖', 'Could I get a lid for this?', '能给这个配个杯盖吗？'],
      ['straw', '/strɔː/', 'n.', '吸管', 'Can I have a straw?', '能给我一根吸管吗？'],
      ['sandwich', '/ˈsænwɪtʃ/', 'n.', '三明治', 'I\'ll take the turkey sandwich.', '我要火鸡三明治。'],
      ['bagel', '/ˈbeɪɡl/', 'n.', '贝果', 'A bagel with cream cheese, please.', '请给我一个奶油奶酪贝果。'],
      ['muffin', '/ˈmʌfɪn/', 'n.', '麦芬', 'The blueberry muffins look good.', '蓝莓麦芬看起来不错。'],
      ['cookie', '/ˈkʊki/', 'n.', '曲奇', 'I\'ll add a chocolate chip cookie.', '我再要一块巧克力曲奇。'],
      ['warm up', '/wɔːrm ʌp/', 'phr.', '加热', 'Can you warm it up for me?', '能帮我加热一下吗？'],
      ['wifi', '/ˈwaɪfaɪ/', 'n.', '无线网络', 'What\'s the wifi password?', 'WiFi 密码是多少？'],
      ['charge', '/tʃɑːrdʒ/', 'v./n.', '充电；收费', 'Can I charge my phone here?', '我能在这里给手机充电吗？'],
      ['receipt', '/rɪˈsiːt/', 'n.', '收据', 'Can I have a receipt, please?', '能给我收据吗？'],
      ['refill', '/ˌriːˈfɪl/', 'n./v.', '续杯', 'Do you offer free refills?', '你们可以免费续杯吗？'],
      ['take a break', '/teɪk ə breɪk/', 'phr.', '休息一下', 'Let\'s grab a coffee and take a break.', '我们喝杯咖啡休息一下吧。'],
      ['on the house', '/ɑːn ðə haʊs/', 'phr.', '店家请客', 'This one\'s on the house.', '这杯算我们请的。'],
    ],
  },
  {
    id: 'shopping', name: 'Shopping', nameCn: '购物', category: 'daily', icon: 'shopping-bag',
    words: [
      ['store', '/stɔːr/', 'n.', '商店', 'The store closes at nine.', '这家店九点关门。'],
      ['mall', '/mɔːl/', 'n.', '购物中心', 'Let\'s go to the mall this weekend.', '这周末我们去购物中心吧。'],
      ['price', '/praɪs/', 'n.', '价格', 'What\'s the price of this jacket?', '这件夹克多少钱？'],
      ['how much', '/haʊ mʌtʃ/', 'phr.', '多少钱', 'How much is this?', '这个多少钱？'],
      ['expensive', '/ɪkˈspensɪv/', 'adj.', '贵的', 'That\'s too expensive for me.', '那对我来说太贵了。'],
      ['cheap', '/tʃiːp/', 'adj.', '便宜的', 'This one is much cheaper.', '这个便宜多了。'],
      ['discount', '/ˈdɪskaʊnt/', 'n.', '折扣', 'Is there a discount on this?', '这个有折扣吗？'],
      ['sale', '/seɪl/', 'n.', '促销', 'These shoes are on sale.', '这双鞋在打折。'],
      ['on sale', '/ɑːn seɪl/', 'phr.', '打折中', 'Everything is 30% off today.', '今天全场七折。'],
      ['coupon', '/ˈkuːpɑːn/', 'n.', '优惠券', 'Do you have any coupons?', '你有优惠券吗？'],
      ['try on', '/traɪ ɑːn/', 'phr.', '试穿', 'Can I try this on?', '我可以试穿这件吗？'],
      ['fitting room', '/ˈfɪtɪŋ ruːm/', 'n.', '试衣间', 'Where is the fitting room?', '试衣间在哪里？'],
      ['size', '/saɪz/', 'n.', '尺码', 'Do you have this in a medium?', '这件有中码吗？'],
      ['color', '/ˈkʌlər/', 'n.', '颜色', 'Does this come in other colors?', '这款有其他颜色吗？'],
      ['cash', '/kæʃ/', 'n.', '现金', 'Can I pay in cash?', '可以付现金吗？'],
      ['credit card', '/ˈkredɪt kɑːrd/', 'n.', '信用卡', 'Do you take credit cards?', '你们收信用卡吗？'],
      ['pay', '/peɪ/', 'v.', '付款', 'I\'ll pay by card.', '我刷卡支付。'],
      ['receipt', '/rɪˈsiːt/', 'n.', '小票', 'Keep the receipt for returns.', '留着小票方便退货。'],
      ['return', '/rɪˈtɜːrn/', 'v./n.', '退货', 'Can I return this?', '这个可以退吗？'],
      ['exchange', '/ɪksˈtʃeɪndʒ/', 'v./n.', '换货', 'I\'d like to exchange this for a larger size.', '我想换个大一码的。'],
      ['refund', '/ˈriːfʌnd/', 'n.', '退款', 'Can I get a refund?', '可以退款吗？'],
      ['bag', '/bæɡ/', 'n.', '袋子', 'Do you need a bag?', '需要袋子吗？'],
      ['checkout', '/ˈtʃekaʊt/', 'n.', '收银台', 'The checkout is over there.', '收银台在那边。'],
      ['out of stock', '/aʊt əv stɑːk/', 'phr.', '缺货', 'Sorry, that\'s out of stock.', '抱歉，那个缺货了。'],
      ['in stock', '/ɪn stɑːk/', 'phr.', '有货', 'Let me check if it\'s in stock.', '我看看有没有货。'],
      ['bargain', '/ˈbɑːrɡən/', 'n.', '便宜货', 'This was a real bargain.', '这真是个大便宜。'],
      ['quality', '/ˈkwɑːləti/', 'n.', '质量', 'The quality is really good.', '质量真的很好。'],
      ['brand', '/brænd/', 'n.', '品牌', 'What brand is this?', '这是什么牌子的？'],
      ['customer', '/ˈkʌstəmər/', 'n.', '顾客', 'The customer is always right.', '顾客永远是对的。'],
      ['looking for', '/ˈlʊkɪŋ fər/', 'phr.', '在找', 'I\'m looking for a gift for my friend.', '我在给朋友挑礼物。'],
      ['just looking', '/dʒʌst ˈlʊkɪŋ/', 'phr.', '随便看看', 'Thanks, I\'m just looking.', '谢谢，我随便看看。'],
      ['wrap', '/ræp/', 'v.', '包装', 'Can you gift-wrap this?', '能把这包装成礼物吗？'],
    ],
  },
]
