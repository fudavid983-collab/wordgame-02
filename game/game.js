const vocabulary = [
  {
    radical: '氵',
    common: `河流 洗衣 海风 海水 海浪 沙滩 沙漠 泳池 游泳 泡沫 泡茶 泥土 泥沙 清水 清洗 清洁 清晨 清凉 清楚 消息 消防 活动 生活 洋葱 洋流 湖泊 湖水 流水 流汗 流泪 流星 流动 温泉 温暖 温度 湿润 滑冰 滴水 汗水 汽水 汽车 池塘 江河 江边 海洋 渔船 港口 洗衣机 游泳池 消防车 海岸线`,
    rare: `汪洋大海 波澜壮阔 海阔天空 水泄不通 汗流浃背 涓涓细流 浑水摸鱼 风平浪静 波涛汹涌 溢于言表`,
  },
  {
    radical: '艹',
    common: `花朵 花园 花瓣 草地 草原 草莓 草坪 青草 茶叶 茶杯 茶馆 绿茶 红茶 莲花 莲藕 荷叶 荷花 菊花 茉莉 玫瑰花 兰花 芦苇 芦笋 芹菜 菠菜 白菜 菜园 菜单 蘑菇 香菇 苹果 香蕉 葡萄 蓝莓 芒果 苦瓜 苦茶 芭蕉 蒲公英 蒸汽 蒜苗 药店 药方 中药 获奖 落叶 落花 薄荷 蜂蜜茶 葱花`,
    rare: `花好月圆 草木皆兵 花团锦簇 花枝招展 枯草逢春 蓬勃发展 芳草萋萋 一叶落知天下秋 落英缤纷 藕断丝连`,
  },
  {
    radical: '木',
    common: `森林 树林 树叶 树枝 树根 树皮 树苗 木头 木板 木材 木棉 木耳 木马 桌子 书桌 桌面 桌布 椅子 摇椅 木椅 果树 桃树 柳树 松树 柏树 梅花 桃花 桂花 樱花 榕树 枫叶 校园 学校 校长 校服 样子 榜样 村庄 农村 村民 材料 桥梁 木桥 楼梯 高楼 楼房 楼上 楼下 果汁机 图书柜`,
    rare: `桃李满门 枝繁叶茂 枯木逢春 梧桐细雨 树大招风 柳暗花明 独木难支 木已成舟 梁上君子 根深蒂固`,
  },
  {
    radical: '扌',
    common: `打球 打开 打扫 打听 打针 打工 打字 打伞 打雷 打算 拍手 拍球 拍照 拍摄 拍卖 推门 推开 推动 推荐 推车 拉手 拉车 拉链 拉面 拉开 抱住 抱枕 拥抱 拥挤 抖动 摇头 摇晃 摇篮 换衣 换鞋 换班 接力 接球 接收 接送 接待 提问 提醒 提高 挂钟 挂画 扫地 扫帚 搬家 捡垃圾`,
    rare: `拍案叫绝 推陈出新 扬长避短 指手画脚 披星戴月 拔苗助长 捕风捉影 挥汗如雨 挑灯夜读 拾金不昧`,
  },
  {
    radical: '口',
    common: `唱歌 唱戏 唱片 喝水 喝茶 吃饭 吃菜 吃药 吃苦 叫声 叫喊 喊话 吹风 吹牛 吹气 吹笛 呼吸 呼叫 呼喊 咳嗽 咖啡 咬牙 咬人 吐气 吐司 向日葵 吵架 吵闹 喷水 喷泉 喂养 叮咚 叮嘱 味道 品味 口味 味觉 喜欢 喜爱 喜事 启发 启动 咽喉 喉咙 售票 销售 售货员 叮叮当当 吹泡泡 哈哈大笑`,
    rare: `吐故纳新 呼风唤雨 味同嚼蜡 唇亡齿寒 咄咄逼人 哑口无言 唉声叹气 唯唯诺诺 喧宾夺主 嗷嗷待哺`,
  },
];

for (const group of vocabulary) {
  group.points = new Map(group.common.split(/\s+/).map(word => [word, 0]));
  for (const word of group.rare.split(/\s+/)) {
    group.points.set(word, 8);
  }
}

const ui = Object.fromEntries(
  'start begin play root time score streak clock guess word feedback count words end total summary best bestPoints again'
    .split(' ').map(id => [id, document.getElementById(id)]),
);
const roundSeconds = 90;
const penaltySeconds = 3;
let nextGroup = 0;
let round;

function showScreen(screen) {
  for (const name of ['start', 'play', 'end']) {
    ui[name].hidden = name !== screen;
  }
}

function showFeedback(message, error = false) {
  ui.feedback.textContent = message;
  ui.feedback.dataset.error = String(error);
}

function showScore() {
  ui.score.textContent = round.score;
  ui.streak.textContent = round.streak;
  ui.count.textContent = round.used.size;
}

function updateClock() {
  const seconds = Math.max(0, Math.ceil((round.deadline - performance.now()) / 1000));
  ui.time.textContent = seconds;
  ui.clock.value = seconds;
  if (seconds === 0) {
    clearInterval(round.timer);
    round.active = false;
    ui.total.textContent = round.score;
    ui.summary.textContent = `词根「${round.group.radical}」 · 拾到 ${round.used.size} 个词`;
    ui.best.textContent = round.best?.word ?? '—';
    ui.bestPoints.textContent = round.best ? `单词得分 +${round.best.points}` : '本局还没有拾到词';
    showScreen('end');
    ui.again.focus();
  }
  return round.active;
}

function startRound() {
  if (round?.active) return;
  const group = vocabulary[nextGroup];
  nextGroup = (nextGroup + 1) % vocabulary.length;
  round = {
    group,
    active: true,
    deadline: performance.now() + roundSeconds * 1000,
    score: 0,
    streak: 0,
    used: new Set(),
    best: null,
    timer: setInterval(updateClock, 100),
  };
  ui.root.textContent = group.radical;
  ui.root.dataset.radical = group.radical;
  ui.word.value = '';
  ui.words.replaceChildren();
  showFeedback('每词只能得分一次。');
  showScore();
  updateClock();
  showScreen('play');
  ui.word.focus();
}

function submitWord(event) {
  event.preventDefault();
  if (!round?.active || !updateClock()) return;
  const word = ui.word.value.trim();
  if (!word) return;

  ui.word.value = '';
  ui.word.focus();
  const rarity = round.group.points.get(word);
  const repeated = round.used.has(word);
  if (repeated || rarity === undefined) {
    round.streak = 0;
    round.deadline -= penaltySeconds * 1000;
    showFeedback(repeated ? '这个词已拾过 · −3 秒' : '这个词不符合本局词根或不在词表里 · −3 秒', true);
    showScore();
    updateClock();
    return;
  }

  const combo = round.streak * 2;
  const points = [...word].length * 5 + rarity + combo;
  round.used.add(word);
  round.score += points;
  round.streak += 1;
  if (!round.best || points > round.best.points) {
    round.best = { word, points };
  }

  const item = document.createElement('li');
  const pointsLabel = document.createElement('b');
  pointsLabel.textContent = `+${points}`;
  item.append(word, pointsLabel);
  ui.words.prepend(item);
  ui.words.scrollTop = 0;

  const feedback = [word, `+${points} 分`];
  if (rarity) feedback.push(`稀有词 +${rarity}`);
  if (combo) feedback.push(`连击 +${combo}`);
  showFeedback(feedback.join(' · '));
  showScore();
}

ui.begin.addEventListener('click', startRound);
ui.again.addEventListener('click', startRound);
ui.guess.addEventListener('submit', submitWord);
ui.word.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.isComposing || event.keyCode === 229)) {
    event.preventDefault();
  }
});
