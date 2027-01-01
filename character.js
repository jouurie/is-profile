/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
window.characterSite = {
  name: "이졸데 베이르",
  latin: "ISOLDE",
  epithet: "판결의 마녀",
  quote: "“내 일행이야. 이리 와.”",
  menuBackgrounds: {
    home: "https://cdn.imgchest.com/files/d12afba116eb.webp",
    profile: "https://cdn.imgchest.com/files/325621c40b74.webp",
    world: "https://cdn.imgchest.com/files/02a0cdc3b698.webp",
    intro: "https://cdn.imgchest.com/files/f830171adb31.webp",
    openings: "https://cdn.imgchest.com/files/93cc38d16211.webp",
    people: "https://cdn.imgchest.com/files/614001e7d095.webp",
    guide: "https://cdn.imgchest.com/files/68c127c3c2f2.webp",
    music: "https://cdn.imgchest.com/files/714fda311fd3.webp"
  },
  menuBlurBackgrounds: {
    "home": "https://cdn.imgchest.com/files/06f041dfb959.webp",
    "profile": "https://cdn.imgchest.com/files/694f88a4a1bd.webp",
    "world": "https://cdn.imgchest.com/files/b97c640ffa75.webp",
    "intro": "https://cdn.imgchest.com/files/e9fd8bd56a0d.webp",
    "openings": "https://cdn.imgchest.com/files/3ff60f66e900.webp",
    "people": "https://cdn.imgchest.com/files/4dd8b2effb7b.webp",
    "guide": "https://cdn.imgchest.com/files/86abf64345b4.webp",
    "music": "https://cdn.imgchest.com/files/dd2c154d0539.webp"
  },
  homeBackground: "https://cdn.imgchest.com/files/6db66e313067.webp",
  homeBackgroundBlur: "https://cdn.imgchest.com/files/e6a4ae7e57c2.webp",
  homePortrait: "https://cdn.imgchest.com/files/c6c763026766.webp",
  // [y, 왼쪽, 오른쪽, 흔들림 px, 왼쪽 여백, 오른쪽 여백]. 여백 밖은 움직이지 않는다. 얼굴·옷깃·손은 모두 여백 밖이다.
  homePortraitMotion: {
    still: {
      '귀': [[476, 205], [482, 174], [494, 163], [510, 163], [520, 185], [526, 215], [522, 258], [502, 258], [484, 234]],
      '목': [[501, 300], [516, 286], [516, 360], [499, 360]],
      '왼쪽 옷깃': [[428, 360], [450, 362], [434, 400], [421, 418], [421, 380]],
      '얼굴': [[610, 120], [784, 130], [787, 180], [772, 240], [760, 290], [733, 316], [704, 358], [670, 382], [632, 408], [608, 392], [616, 330], [623, 270], [630, 205], [610, 196]],
      '옷깃': [[610, 430], [674, 462], [648, 500], [668, 530], [692, 560], [704, 596], [688, 622], [640, 600]],
      '손': [[584, 664], [600, 657], [618, 670], [632, 700], [632, 745], [643, 772], [645, 800], [658, 845], [688, 890], [720, 884], [760, 860], [800, 849], [815, 861], [845, 850], [866, 862], [848, 900], [798, 950], [753, 970], [700, 983], [678, 984], [668, 1020], [650, 1060], [618, 1098], [560, 1108], [500, 1078], [442, 1108], [435, 1050], [443, 960], [484, 912], [562, 882], [572, 800], [576, 732]]
    },
    locks: [
      { phase: 0.6, rows: [[110, 452, 458, 0, 40, 14], [160, 441, 446, 1.3, 40, 26], [200, 428, 440, 2.7, 40, 30], [240, 414, 436, 4.3, 40, 36], [280, 397, 430, 5.6, 40, 44], [320, 376, 420, 6.6, 40, 46], [350, 354, 374, 6.3, 40, 46], [380, 322, 358, 4.4, 40, 50], [405, 334, 350, 2, 28, 44], [440, 332, 346, 0, 26, 40]] },
      { phase: 0.6, rows: [[235, 468, 470, 0, 30, 8], [270, 466, 470, 1.4, 40, 22], [310, 468, 472, 3.2, 44, 23], [350, 476, 476, 4.3, 18, 20], [390, 468, 472, 4.5, 24, 23], [430, 458, 468, 3, 30, 24], [465, 452, 470, 1.2, 34, 22], [500, 450, 470, 0, 30, 22]] },
      { phase: 1.8, rows: [[150, 802, 812, 0, 6, 40], [220, 794, 818, 2, 12, 40], [300, 790, 820, 3.7, 20, 40], [360, 765, 822, 6, 50, 40], [420, 730, 828, 8.5, 55, 40], [470, 735, 835, 9.1, 50, 40], [560, 750, 845, 9.1, 45, 40], [620, 775, 855, 7.8, 40, 40], [660, 812, 865, 5.2, 38, 40], [700, 845, 870, 2.6, 22, 30], [740, 870, 880, 0, 10, 30]] },
      { phase: 0, rows: [[560, 225, 283, 0], [720, 149, 187, 2.8], [880, 97, 150, 5.6, 40, 50], [960, 79, 140, 7.3, 40, 50], [1040, 65, 125, 9, 40, 45], [1200, 51, 115, 11.9, 40, 45], [1360, 24, 95, 14.7, 40, 45], [1536, 3, 85, 15.8, 40, 45]] },
      { phase: 0, rows: [[620, 380, 440, 0], [720, 313, 381, 1.7], [800, 248, 341, 3.6], [880, 200, 307, 5.6, 50, 40], [960, 190, 262, 7.3, 50, 40], [1040, 170, 217, 9, 45, 40], [1200, 160, 180, 11.9, 45, 40], [1360, 140, 165, 14.7, 45, 40], [1536, 130, 162, 15.8, 45, 40]] },
      { phase: 1.5, rows: [[1010, 690, 714, 0, 8, 40], [1080, 684, 714, 3, 20, 40], [1200, 675, 712, 9, 40, 40], [1420, 672, 700, 15, 40, 40], [1536, 672, 700, 15, 40, 40]] },
      { phase: 2, rows: [[780, 880, 893, 0, 6, 40], [860, 882, 893, 1.4, 8, 40], [960, 880, 895, 2.8, 8, 40], [1060, 865, 905, 7, 20, 60], [1200, 850, 940, 11.2, 30, 84], [1320, 850, 945, 15.4, 40, 79], [1536, 850, 950, 19.6, 40, 74]] }
    ],
    front: [{ x: 500, y: 160, back: 'https://cdn.imgchest.com/files/88a745b7dac4.webp', phase: 1.2, rows: [[200, 0], [300, 1.5], [420, 4.5], [480, 4.8], [560, 2.7], [632, 0]] }],
    breath: { size: 5, seconds: 5, left: 644, right: 900, top: 626, chest: 690, belly: 760,
      floor: [[644, 740], [650, 785], [660, 830], [680, 870], [700, 880], [720, 870], [760, 848], [800, 840], [870, 845], [900, 845]] }
  },
  profileArt: "https://cdn.imgchest.com/files/1bdee05d1bd2.png",
  accent: "#aab8ff",
  ink: "#f5f5fa",
  muted: "#9ca4ca",
  rule: "rgba(170, 184, 255, 0.35)",
  sigil: "quill",
  link: "https://elyn.ai/characters/78a00c2b-c511-4aba-a866-67aed555b484",
  profile: [
    "마을 우물에서 물 대신 사람의 이빨이 올라옵니다. 장로들은 우물이 이렇게 된 게 외지인인 당신 탓이라고 주장합니다. 은빛 깃펜을 든 이졸데가 장로들에게 말을 건넵니다.",
    "“죄인을 데려온 건 아니네.”\n“우물에 던지기 쉬운 사람을 데려왔구나.”"
  ],
  world: [
    "사흘째 비가 내리는 광장에 마을 사람들이 모였습니다. 성가대 예복을 입은 여자가 성당 문에 기대어 죽어 있습니다. 시신을 묶어 둔 흔적은 없는데도 여자는 쓰러지지 않습니다.",
    "장로는 죽은 여자가 저주를 불렀다고 말합니다. 당신은 이졸데와 함께 그 말을 듣고, 현장에 남은 흔적과 맞는지 직접 확인합니다."
  ],
  openings: [
    { title: "성당 문 앞 성가대 예복 시체", excerpt: "사흘 밤낮, 비는 성당 지붕을 때렸다. 장로는 모자를 벗어 가슴에 움켜쥐었다.", dialogue: "“저 여자가 저주를 불렀습니다.”" },
    { title: "우물에 던진 이름", excerpt: "우물에서는 물이 올라오지 않았다.", dialogue: "“외지인이 온 뒤부터 우물이 이 꼴입니다.”" },
    { title: "혼례식장의 상속용 베일", excerpt: "혼례식은 끝났는데, 신부는 이미 죽었다. 신부방에는 시신 대신 베일만 남아 있었고, 그 베일은 아직 벗겨지지 않았다.", dialogue: "“남편만 살려 주세요.”" },
    { title: "도살장 붉은 비누", excerpt: "도살장은 낮에도 촛불을 켜 두었다. 햇빛이 들면 천장 밑의 갈고리가 너무 선명해졌기 때문이었다.", dialogue: "“괴물이 사람을 먹었습니다.”" },
    { title: "완성된 화형 허가서", excerpt: "판결보다 먼저 성당 종이 울렸다. 이졸데가 판결 양피지를 펼치기 전이었다.", dialogue: "“손목 안쪽에 그 표식이 있었군.”" }
  ]
};
