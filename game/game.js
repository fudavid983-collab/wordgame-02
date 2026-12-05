// A round accepts words containing at least one character with the displayed radical.
// Extended vocabulary earns a fixed bonus in addition to length and streak points.
const lexicon = [
  {
    radical: '氵',
    common: `河流 河水 河边 河道 河口 河岸 黄河 长江 江南 江河 江水 江边 海洋 海水 海边 海风 海浪 海岛 海岸 海鲜 海滩 大海 沙滩 沙漠 沙发 沙子 沐浴 洗手 洗脸 洗澡 洗衣 洗碗 洗车 清水 清晨 清风 清洁 清凉 清楚 清香 清醒 清明 流水 流星 流汗 流泪 泪水 流动 流行 流量 旅游 游泳 游戏 游客 游船 湖水 湖边 湖泊 波浪 波纹 海波 浪花 涨潮 退潮 潮水 洪水 泥土 泥沙 油条 汽车 汽油 汽水 泡茶 泡沫 漂亮 漂流 温暖 温柔 温度 温泉 洋葱 深夜 深海 深秋`,
    rare: `汪洋大海 波光粼粼 浩浩荡荡 海阔天空 海市蜃楼 风平浪静 源远流长 水泄不通 清澈见底 川流不息 涓涓细流 汹涌澎湃 深不可测 泾渭分明 滴水穿石`
  },
  {
    radical: '艹',
    common: `花朵 鲜花 红花 花瓣 花园 花香 花草 花店 花生 花盆 花瓶 花灯 花束 花篮 花田 桃花 梅花 莲花 荷花 菊花 兰花 茉莉 玫瑰花 向日葵 油菜花 草地 草原 小草 草丛 草坪 草皮 草莓 草药 草帽 草稿 青草 茶叶 茶杯 茶馆 茶具 茶水 茶树 红茶 绿茶 奶茶 花茶 苹果 葡萄 香蕉 菠萝 芒果 荔枝 莲子 芝麻 芹菜 青菜 白菜 菜单 菜市场 菠菜 生菜 香菜 茄子 黄瓜苗 豆芽 发芽 萝卜 蒜苗 葱花 葱油 薄荷 苦瓜 苦味 苦笑 蓝天 蓝色 苍白 苍蝇 蘑菇 香菇 莴苣 蔬菜 芦苇 荒地 荒岛`,
    rare: `花好月圆 春暖花开 百花齐放 鸟语花香 走马观花 草长莺飞 打草惊蛇 落花流水 昙花一现 雾里看花 花团锦簇 草木皆兵 蓬勃发展 落叶归根 芳草如茵`
  },
  {
    radical: '木',
    common: `树木 大树 小树 树叶 树枝 树根 树皮 树苗 树林 森林 木材 木头 木板 木门 木桥 木屋 木床 木工 木偶 椅子 桌椅 栏杆 栅栏 村庄 村民 村口 山村 乡村 村长 村落 果树 果林 松树 松果 松林 松鼠 松柏 柏树 柳树 垂柳 柳枝 柳叶 杨树 杨柳 白杨 苹果树 桃树 桃子 桃花 樱花 樱桃 梅花 梅子 杨梅 李子 桂花 桂圆 桂树 杏树 杏花 杏仁 梨树 梨花 橘子 橙子 柚子 柠檬 柿子 柿饼 棉被 棉花 棉衣 枕头 枕套 校园 学校 校车 校服 样子 模样 模型 棋盘 象棋 围棋 枫叶 枫树 桥梁 铁桥 楼梯`,
    rare: `独木成林 桃李满天下 柳暗花明 枝繁叶茂 枯木逢春 树大招风 梅兰竹菊 木已成舟 桃红柳绿 松柏长青 雕梁画栋 根深蒂固 朽木难雕`
  }
].map(({ radical, common, rare }) => ({
  radical,
  words: new Map([
    ...common.split(/\s+/).map(word => [word, 0]),
    ...rare.split(/\s+/).map(word => [word, 8])
  ])
}));

const get = id => document.getElementById(id);
const input = get('word');
const feedback = get('feedback');
let round;
let timer;
let rootIndex = -1;

function showScreen(name) {
  for (const screen of ['start', 'play', 'end']) get(screen).hidden = screen !== name;
}

function updateDisplay() {
  const seconds = Math.max(0, Math.ceil((round.deadline - performance.now()) / 1000));
  get('time').textContent = seconds;
  get('clock').value = seconds;
  get('score').textContent = round.score;
  get('streak').textContent = round.streak;
  get('count').textContent = round.guesses.size;
  if (seconds === 0) finishRound();
}

function startRound() {
  rootIndex = (rootIndex + 1) % lexicon.length;
  round = {
    ...lexicon[rootIndex],
    deadline: performance.now() + 90000,
    score: 0,
    streak: 0,
    guesses: new Set(),
    best: null
  };
  get('root').textContent = round.radical;
  get('root').dataset.radical = round.radical;
  get('words').replaceChildren();
  feedback.textContent = '每词只能得分一次。';
  feedback.dataset.error = 'false';
  input.value = '';
  showScreen('play');
  updateDisplay();
  timer = setInterval(updateDisplay, 100);
  input.focus();
}

function finishRound() {
  clearInterval(timer);
  get('total').textContent = round.score;
  get('summary').textContent = '词根「' + round.radical + '」 · 拾到 ' + round.guesses.size + ' 个词';
  get('best').textContent = round.best?.word ?? '暂无';
  get('bestPoints').textContent = round.best ? '单词得分 +' + round.best.points : '本局未拾到词';
  showScreen('end');
  get('again').focus({ preventScroll: true });
}

function submitWord(event) {
  event.preventDefault();
  if (get('play').hidden) return;
  if (performance.now() >= round.deadline) {
    updateDisplay();
    return;
  }
  const word = input.value.trim();
  if (!word) return;

  const rarity = round.words.get(word);
  const repeated = round.guesses.has(word);
  const rejected = rarity === undefined || repeated;
  feedback.dataset.error = String(rejected);
  if (rejected) {
    round.deadline -= 3000;
    round.streak = 0;
    feedback.textContent = word + (repeated ? ' · 已拾过' : ' · 不在本轮词表') + ' · −3 秒';
  } else {
    const streakBonus = round.streak * 2;
    const points = [...word].length * 5 + rarity + streakBonus;
    round.score += points;
    round.streak++;
    round.guesses.add(word);
    if (!round.best || points > round.best.points) round.best = { word, points };
    const chip = document.createElement('li');
    const value = document.createElement('b');
    value.textContent = '+' + points;
    chip.append(word, value);
    get('words').prepend(chip);
    feedback.textContent = word + ' · +' + points + ' 分' +
      (rarity ? ' · 稀有词 +' + rarity : '') + (streakBonus ? ' · 连击 +' + streakBonus : '');
  }
  input.value = '';
  updateDisplay();
  if (!get('play').hidden) input.focus();
}

let composing = false;
input.addEventListener('compositionstart', () => { composing = true; });
input.addEventListener('compositionend', () => { composing = false; });
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.isComposing || composing || event.keyCode === 229)) {
    event.preventDefault();
  }
});
get('begin').addEventListener('click', startRound);
get('again').addEventListener('click', startRound);
get('guess').addEventListener('submit', submitWord);
