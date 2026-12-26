'use strict';

// Four-season personal color palettes, avoid swatches, jewelry guidance, and 5-question quiz.
// All color science data is curated locally with zero external runtime dependencies.

const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

const SEASONS = {
  spring: {
    id: 'spring',
    accent: '#D97B59',
    accentSoft: '#FDF0E8',
    posterBgTop: '#FFF9F3',
    posterBgBottom: '#F7E7DA',
    ink: '#3A2A22',
    muted: '#7B6054',
    metrics: { undertone: 84, value: 82, chroma: 78 }, // 0=Cool/Dark/Soft, 100=Warm/Light/Clear
    en: {
      name: 'Spring',
      full: 'Spring Warm Bright',
      short: 'Warm · Light · Clear',
      tagline: 'Radiant, sunlit hues bring out natural warmth and glow.',
      jewelry: '18K Yellow Gold · Champagne Gold · Warm Pearls',
      hair: 'Honey Brown, Golden Caramel, Warm Milk Tea',
      lip: 'Peach Coral, Apricot Nude, Juicy Poppy',
      avoidTip: 'Icy grays, heavy black, and dusty muted purples can dull your glow.',
      bestBase: 'Warm Ivory & Camel'
    },
    'zh-TW': {
      name: '春季暖亮',
      full: '春季暖亮型 · Spring',
      short: '暖調 · 明亮 · 清透',
      tagline: '陽光感暖色調能瞬間提亮氣色，呈現透亮活力感。',
      jewelry: '18K 暖黃金 · 香檳金 · 暖光澤珍珠',
      hair: '蜂蜜棕、焦糖暖茶、柔亮栗棕',
      lip: '蜜桃珊瑚、暖杏奶茶、元氣橘紅',
      avoidTip: '冷調灰、純黑厚重色與濁感灰紫容易讓臉色顯暗黃或疲累。',
      bestBase: '暖象牙白、淺駝色'
    },
    swatches: [
      { id: 'sp-ivory', hex: '#FFF5E1', en: 'Warm Ivory', 'zh-TW': '暖象牙白' },
      { id: 'sp-peach', hex: '#F6A888', en: 'Peach Coral', 'zh-TW': '蜜桃珊瑚' },
      { id: 'sp-poppy', hex: '#E85D4A', en: 'Bright Poppy', 'zh-TW': '亮彩罌粟紅' },
      { id: 'sp-butter', hex: '#F6D365', en: 'Sunflower Gold', 'zh-TW': '向日葵黃' },
      { id: 'sp-apple', hex: '#90C978', en: 'Fresh Apple', 'zh-TW': '清脆蘋果綠' },
      { id: 'sp-aqua', hex: '#63C2B8', en: 'Warm Aqua', 'zh-TW': '晴空松石藍' },
      { id: 'sp-camel', hex: '#D1A06F', en: 'Light Camel', 'zh-TW': '輕盈淺駝' },
      { id: 'sp-salmon', hex: '#F0806E', en: 'Warm Salmon', 'zh-TW': '鮭魚暖粉' }
    ],
    avoid: [
      { hex: '#141416', en: 'Jet Black', 'zh-TW': '死沉純黑' },
      { hex: '#7A8089', en: 'Cool Slate', 'zh-TW': '冷感鐵灰' },
      { hex: '#8A7B8E', en: 'Dusty Mauve', 'zh-TW': '濁灰紫藕' },
      { hex: '#C62B7A', en: 'Icy Fuchsia', 'zh-TW': '螢光冷桃' }
    ]
  },
  summer: {
    id: 'summer',
    accent: '#7189B8',
    accentSoft: '#EFF3FA',
    posterBgTop: '#F8FAFD',
    posterBgBottom: '#E6ECF5',
    ink: '#262E3D',
    muted: '#5D6A80',
    metrics: { undertone: 18, value: 80, chroma: 34 },
    en: {
      name: 'Summer',
      full: 'Summer Cool Soft',
      short: 'Cool · Light · Soft',
      tagline: 'Powdered cool pastels create a refined, serene brightness.',
      jewelry: 'Silver · Platinum · Rose-Silver & Cool White Pearls',
      hair: 'Ash Brown, Cool Cocoa, Soft Charcoal',
      lip: 'Dusty Rose, Cool Berry Sheer, Soft Mauve',
      avoidTip: 'Orange-heavy yellows, brassy earth tones, and harsh neon colors overpower you.',
      bestBase: 'Soft Off-White & Cool Gray'
    },
    'zh-TW': {
      name: '夏季冷柔',
      full: '夏季冷柔型 · Summer',
      short: '冷調 · 明亮 · 柔和',
      tagline: '帶灰感的冷調粉彩能襯出細膩透明感與知性氣質。',
      jewelry: '純銀 · 鉑金 · 白 K 金 · 冷光珍珠',
      hair: '霧感灰棕、冷可可、柔和茶黑',
      lip: '乾燥玫瑰、豆沙冷粉、梅子透潤紅',
      avoidTip: '高飽和橘黃、焦土大地色與刺眼螢光色容易讓膚色泛黃顯髒。',
      bestBase: '柔霧白、淺冷灰'
    },
    swatches: [
      { id: 'su-white', hex: '#F3F4F8', en: 'Soft Mist White', 'zh-TW': '柔霧冷白' },
      { id: 'su-rose', hex: '#D99BA8', en: 'Dusty Rose', 'zh-TW': '乾燥玫瑰粉' },
      { id: 'su-berry', hex: '#A84E68', en: 'Muted Berry', 'zh-TW': '柔和覆盆子' },
      { id: 'su-lavender', hex: '#B4A7D6', en: 'Cool Lavender', 'zh-TW': '薰衣草柔紫' },
      { id: 'su-sage', hex: '#8FB2A8', en: 'Seafoam Sage', 'zh-TW': '海霧薄荷綠' },
      { id: 'su-sky', hex: '#94B3D8', en: 'Powder Blue', 'zh-TW': '霧霾粉藍' },
      { id: 'su-slate', hex: '#6B7E99', en: 'Slate Denim', 'zh-TW': '知性丹寧藍' },
      { id: 'su-mauve', hex: '#B07B93', en: 'Soft Mauve', 'zh-TW': '藕荷梅紫' }
    ],
    avoid: [
      { hex: '#E36B24', en: 'Warm Orange', 'zh-TW': '濃烈橘黃' },
      { hex: '#B89B2D', en: 'Mustard Gold', 'zh-TW': '暖調芥末黃' },
      { hex: '#5D3C26', en: 'Warm Espresso', 'zh-TW': '偏紅深咖啡' },
      { hex: '#00B865', en: 'Acid Green', 'zh-TW': '亮翠螢光綠' }
    ]
  },
  autumn: {
    id: 'autumn',
    accent: '#A8643A',
    accentSoft: '#F8EFE7',
    posterBgTop: '#FAF4EC',
    posterBgBottom: '#EADBC8',
    ink: '#31241C',
    muted: '#725B4A',
    metrics: { undertone: 88, value: 30, chroma: 44 },
    en: {
      name: 'Autumn',
      full: 'Autumn Warm Deep',
      short: 'Warm · Deep · Rich',
      tagline: 'Toasted earth tones lend depth, warmth, and quiet luxury.',
      jewelry: 'Antique Gold · Brushed Brass · Warm Bronze',
      hair: 'Deep Chestnut, Dark Caramel, Espresso Brown',
      lip: 'Terracotta, Spiced Brick, Warm Cinnamon',
      avoidTip: 'Icy pastels, neon pink, and cool silvery grays can look detached or washed out.',
      bestBase: 'Ecru Cream & Deep Cocoa'
    },
    'zh-TW': {
      name: '秋季暖深',
      full: '秋季暖深型 · Autumn',
      short: '暖調 · 深邃 · 濃郁',
      tagline: '大地色與烘焙暖色最能展現高級質感與沉穩氣場。',
      jewelry: '霧面古金 · 黃銅 · 暖玫瑰銅金',
      hair: '深栗暖棕、焦糖摩卡、濃焙茶棕',
      lip: '陶土南瓜、焦糖紅棕、肉桂豆沙',
      avoidTip: '冰涼馬卡龍粉、螢光芭比桃與冷鐵灰容易顯得蒼白缺乏血色。',
      bestBase: '米杏奶白、深可可棕'
    },
    swatches: [
      { id: 'au-ecru', hex: '#EDE3CF', en: 'Warm Ecru', 'zh-TW': '米杏奶白' },
      { id: 'au-terracotta', hex: '#BA5A3A', en: 'Terracotta', 'zh-TW': '赤陶番茄橘' },
      { id: 'au-brick', hex: '#8E372E', en: 'Brick Red', 'zh-TW': '復古磚紅' },
      { id: 'au-mustard', hex: '#C7922E', en: 'Spiced Mustard', 'zh-TW': '琥珀芥末黃' },
      { id: 'au-olive', hex: '#636D3E', en: 'Olive Moss', 'zh-TW': '知性橄欖綠' },
      { id: 'au-teal', hex: '#2F6B68', en: 'Deep Teal', 'zh-TW': '松石墨綠' },
      { id: 'au-camel', hex: '#B98756', en: 'Toasted Camel', 'zh-TW': '焦糖駝色' },
      { id: 'au-cocoa', hex: '#4A3125', en: 'Deep Cocoa', 'zh-TW': '深焙可可' }
    ],
    avoid: [
      { hex: '#F3B4DA', en: 'Baby Cool Pink', 'zh-TW': '冷感嬰兒粉' },
      { hex: '#CBE3F5', en: 'Icy Sky Blue', 'zh-TW': '冰透寶寶藍' },
      { hex: '#D91C84', en: 'Hot Magenta', 'zh-TW': '刺眼冷玫紅' },
      { hex: '#9DA4AE', en: 'Cool Silver Gray', 'zh-TW': '冰冷銀灰' }
    ]
  },
  winter: {
    id: 'winter',
    accent: '#8E2951',
    accentSoft: '#F9ECF1',
    posterBgTop: '#F8F7FA',
    posterBgBottom: '#E9E2EB',
    ink: '#1E1B24',
    muted: '#5D5668',
    metrics: { undertone: 12, value: 24, chroma: 88 },
    en: {
      name: 'Winter',
      full: 'Winter Cool Vivid',
      short: 'Cool · High-Contrast · Crisp',
      tagline: 'Pure white, ink black, and jewel tones sharpen your natural contrast.',
      jewelry: 'Mirror Silver · White Gold · Platinum',
      hair: 'Blue-Black, Jet Black, Deep Cool Espresso',
      lip: 'Crimson Red, Cool Cherry, Deep Plum',
      avoidTip: 'Muddy beige, warm camel, and mustard hues soften your contrast and look tired.',
      bestBase: 'Crisp White & Ink Black'
    },
    'zh-TW': {
      name: '冬季冷豔',
      full: '冬季冷豔型 · Winter',
      short: '冷調 · 高對比 · 俐落',
      tagline: '純淨黑白與寶石冷色最能放大五官立體度與時髦氣場。',
      jewelry: '鏡面純銀 · 白金 · 鉑金鑽飾',
      hair: '藍黑光澤、原生烏黑、冷調極深棕',
      lip: '氣場正紅、冷調櫻桃、漿果梅紅',
      avoidTip: '濁感米駝、暖黃大地色與芥末黃容易稀釋五官銳利度而顯倦容。',
      bestBase: '純淨雪白、曜石黑'
    },
    swatches: [
      { id: 'wi-white', hex: '#FFFFFF', en: 'Crisp Snow White', 'zh-TW': '純淨雪白' },
      { id: 'wi-fuchsia', hex: '#C21E6B', en: 'Vivid Fuchsia', 'zh-TW': '冷豔玫紅' },
      { id: 'wi-crimson', hex: '#A5182B', en: 'True Crimson', 'zh-TW': '氣場正紅' },
      { id: 'wi-ice', hex: '#CFE4F5', en: 'Icy Glacier', 'zh-TW': '冰河淺藍' },
      { id: 'wi-emerald', hex: '#0D6E59', en: 'Jewel Emerald', 'zh-TW': '祖母翠綠' },
      { id: 'wi-royal', hex: '#1E4699', en: 'Royal Cobalt', 'zh-TW': '寶石皇家藍' },
      { id: 'wi-plum', hex: '#4B2354', en: 'Deep Plum', 'zh-TW': '絲絨深李紫' },
      { id: 'wi-black', hex: '#18181D', en: 'Obsidian Black', 'zh-TW': '曜石純黑' }
    ],
    avoid: [
      { hex: '#C99E67', en: 'Warm Camel', 'zh-TW': '濁感暖駝' },
      { hex: '#D9A73E', en: 'Mustard Yellow', 'zh-TW': '琥珀土黃' },
      { hex: '#D67C43', en: 'Pumpkin Orange', 'zh-TW': '暖橘南瓜' },
      { hex: '#B5B09B', en: 'Warm Greige', 'zh-TW': '混濁卡其灰' }
    ]
  }
};

// 5-question guided undertone + depth/chroma quiz.
// Each option contributes weighted scores to [spring, summer, autumn, winter].
const QUIZ_QUESTIONS = [
  {
    id: 'vein',
    en: {
      prompt: 'Check your inner wrist veins under natural daylight.',
      hint: 'Hold your arm relaxed near a window.'
    },
    'zh-TW': {
      prompt: '在自然窗邊看手腕內側的血管顏色？',
      hint: '避免黃燈或強烈日光燈，效果最準確。'
    },
    options: [
      {
        id: 'blue-purple',
        dot: '#6E7BC4',
        en: 'Mostly blue or purple (Cool)',
        'zh-TW': '明顯偏藍或偏紫（冷調）',
        score: { spring: 0, summer: 3, autumn: 0, winter: 3 }
      },
      {
        id: 'green-olive',
        dot: '#5B9A6E',
        en: 'Mostly green or olive (Warm)',
        'zh-TW': '明顯偏綠或橄欖綠（暖調）',
        score: { spring: 3, summer: 0, autumn: 3, winter: 0 }
      },
      {
        id: 'mixed',
        dot: '#5E98A8',
        en: 'A mix of both blue and green',
        'zh-TW': '藍綠交錯、不太明顯（中性）',
        score: { spring: 1.5, summer: 1.5, autumn: 1.5, winter: 1.5 }
      }
    ]
  },
  {
    id: 'jewelry',
    en: {
      prompt: 'Toggle the gold / silver frame above. Which flatters your face more?',
      hint: 'Watch which metal brightens under-eye shadows.'
    },
    'zh-TW': {
      prompt: '切換畫面上的金／銀飾品框，哪一種更顯白提氣色？',
      hint: '重點觀察眼下暗沉與臉部輪廓是否更明亮俐落。'
    },
    options: [
      {
        id: 'gold',
        dot: '#D9B258',
        en: 'Warm gold makes my skin glow',
        'zh-TW': '暖金飾品更柔和、顯氣色',
        score: { spring: 3, summer: 0, autumn: 3, winter: 0 }
      },
      {
        id: 'silver',
        dot: '#BDC6D1',
        en: 'Cool silver looks crisp and clean',
        'zh-TW': '冷銀飾品更顯白、清爽高級',
        score: { spring: 0, summer: 3, autumn: 0, winter: 3 }
      },
      {
        id: 'both',
        dot: 'linear-gradient(135deg,#D9B258 50%,#BDC6D1 50%)',
        en: 'Both look evenly balanced',
        'zh-TW': '金與銀都差不多好看',
        score: { spring: 1.5, summer: 1.5, autumn: 1.5, winter: 1.5 }
      }
    ]
  },
  {
    id: 'eyes-hair',
    en: {
      prompt: 'In daylight, how do your eyes and natural hair look?',
      hint: 'Think of contrast level between eyes, hair, and skin.'
    },
    'zh-TW': {
      prompt: '自然光下，你的瞳色與原生髮色偏向哪一種？',
      hint: '觀察五官與髮色之間的明暗對比感。'
    },
    options: [
      {
        id: 'light-warm',
        dot: '#A37043',
        en: 'Clear amber or light tea brown',
        'zh-TW': '清透淺琥珀棕／柔亮茶色',
        score: { spring: 3, summer: 0.5, autumn: 1, winter: 0 }
      },
      {
        id: 'soft-cool',
        dot: '#6F6872',
        en: 'Soft gray-brown or muted dark brown',
        'zh-TW': '柔霧灰棕／柔和黑褐色',
        score: { spring: 0, summer: 3, autumn: 0.5, winter: 0.5 }
      },
      {
        id: 'deep-warm',
        dot: '#51311E',
        en: 'Rich dark chocolate or warm espresso',
        'zh-TW': '濃郁深焦糖／深咖啡暖棕',
        score: { spring: 0.5, summer: 0, autumn: 3, winter: 0.5 }
      },
      {
        id: 'high-contrast',
        dot: '#1B1A22',
        en: 'Crisp dark espresso / jet black contrast',
        'zh-TW': '黑白分明、烏黑濃郁高對比',
        score: { spring: 0, summer: 0.5, autumn: 0.5, winter: 3 }
      }
    ]
  },
  {
    id: 'white',
    en: {
      prompt: 'Which white fabric next to your face looks freshest?',
      hint: 'Compare the ivory / crisp white drapes in the preview.'
    },
    'zh-TW': {
      prompt: '哪一種「白色系」布料貼近臉部時最襯膚色？',
      hint: '可直接切換左側的雪白／暖象牙／米杏布料比較。'
    },
    options: [
      {
        id: 'warm-ivory',
        dot: '#FFF4DA',
        en: 'Warm ivory / bright cream',
        'zh-TW': '明亮暖象牙／奶油白',
        score: { spring: 3, summer: 0, autumn: 1.5, winter: 0 }
      },
      {
        id: 'soft-offwhite',
        dot: '#ECEEF3',
        en: 'Soft misty off-white',
        'zh-TW': '柔和霧白／微冷米灰白',
        score: { spring: 0, summer: 3, autumn: 0, winter: 1 }
      },
      {
        id: 'ecru-beige',
        dot: '#E4D4B7',
        en: 'Rich ecru / oatmeal beige',
        'zh-TW': '溫潤米杏／燕麥奶茶色',
        score: { spring: 1, summer: 0, autumn: 3, winter: 0 }
      },
      {
        id: 'pure-white',
        dot: '#FFFFFF',
        en: 'Pure optical snow white',
        'zh-TW': '純淨俐落雪白色',
        score: { spring: 0.5, summer: 1, autumn: 0, winter: 3 }
      }
    ]
  },
  {
    id: 'sun',
    en: {
      prompt: 'How does your bare skin usually react to strong sunlight?',
      hint: 'Consider how your skin behaves after an hour outdoors.'
    },
    'zh-TW': {
      prompt: '沒特別防曬時，曬太陽後的皮膚通常怎麼變化？',
      hint: '依照平常多數時候的直覺印象作答即可。'
    },
    options: [
      {
        id: 'tan-golden',
        dot: '#C68C58',
        en: 'Tans smoothly into a warm honey or bronze tone',
        'zh-TW': '容易均勻曬黑，呈現小麥暖棕感',
        score: { spring: 1.5, summer: 0, autumn: 3, winter: 0.5 }
      },
      {
        id: 'bright-golden',
        dot: '#E4AE80',
        en: 'Gets a light peachy glow, fades back quickly',
        'zh-TW': '微泛暖紅後快褪回明亮膚色',
        score: { spring: 3, summer: 0.5, autumn: 1, winter: 0 }
      },
      {
        id: 'burn-pink',
        dot: '#E39FA8',
        en: 'Turns pink / red easily, rarely tans deeply',
        'zh-TW': '容易曬紅發粉、較不容易曬黑',
        score: { spring: 0.5, summer: 3, autumn: 0, winter: 1.5 }
      },
      {
        id: 'burn-then-cool',
        dot: '#B58E88',
        en: 'Minimal redness, shifts to a deeper neutral tone',
        'zh-TW': '不太發紅或輕微泛紅，變深速度慢',
        score: { spring: 0, summer: 1.5, autumn: 1, winter: 3 }
      }
    ]
  }
];

function computeQuizResult(answers) {
  const scores = { spring: 0, summer: 0, autumn: 0, winter: 0 };
  let answered = 0;
  for (const q of QUIZ_QUESTIONS) {
    const picked = answers[q.id];
    if (!picked) continue;
    const opt = q.options.find(o => o.id === picked);
    if (!opt) continue;
    answered++;
    for (const s of SEASON_ORDER) scores[s] += opt.score[s];
  }
  const ranked = [...SEASON_ORDER].sort((a, b) => scores[b] - scores[a]);
  const total = SEASON_ORDER.reduce((acc, s) => acc + scores[s], 0) || 1;
  const primary = ranked[0];
  const secondary = ranked[1];
  const percentages = Object.fromEntries(
    SEASON_ORDER.map(s => [s, Math.round((scores[s] / total) * 100)])
  );
  const warmScore = scores.spring + scores.autumn;
  const coolScore = scores.summer + scores.winter;
  const undertonePct = Math.round((warmScore / Math.max(0.01, warmScore + coolScore)) * 100);
  const isTied = answered > 0 && Math.abs(scores[primary] - scores[secondary]) < 0.01;
  return {
    answered,
    complete: answered === QUIZ_QUESTIONS.length,
    primary,
    secondary,
    isTied,
    scores,
    percentages,
    undertoneWarmPct: undertonePct
  };
}

if (typeof module !== 'undefined') {
  module.exports = { SEASON_ORDER, SEASONS, QUIZ_QUESTIONS, computeQuizResult };
}
