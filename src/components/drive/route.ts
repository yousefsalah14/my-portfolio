export type Billboard = { name: string; logo: string | null };
export type Stop = {
  id: string;
  title: string;
  story: string;
  projectSign: string;
  place: string;
  href: string;
  employer: Billboard;
  skill: Billboard;
  text: string;
  items: string[];
};

// All distances are in metres. Physics and rendering share the same course.
export const leg = 480;
export const laneWidth = 4.1;
export const outerLane = 2;
export const roadEdge = laneWidth * (outerLane + 0.5);
export const barrier = roadEdge + 1.35;
// The gantry, chequered road marking, score and race clock share the same line.
export const gateOffset = leg;
export const vehicles = ["racer", "porsche", "lamborghini", "taxi", "tuktuk", "microbus"] as const;
export type Vehicle = (typeof vehicles)[number];
export const nitroCapacity = 5;
export const difficulties = ["easy", "sport", "expert"] as const;
export type Difficulty = (typeof difficulties)[number];

// Acceleration (m/s²), lateral speed (m/s), nitro ceiling (km/h) and duration (s).
export const tuning = {
  racer: { acceleration: 17, lateral: 9.8, nitro: 140, duration: 2.4 },
  porsche: { acceleration: 15, lateral: 10.8, nitro: 140, duration: 2.4 },
  lamborghini: { acceleration: 13, lateral: 9.8, nitro: 150, duration: 2.4 },
  taxi: { acceleration: 13, lateral: 9.8, nitro: 140, duration: 2.4 },
  tuktuk: { acceleration: 13, lateral: 12, nitro: 140, duration: 2.4 },
  microbus: { acceleration: 13, lateral: 9.8, nitro: 140, duration: 3.2 },
} satisfies Record<Vehicle, object>;
const markers = [15, 58, 105, 152, 201, 248, 296, 343, 391, 437];
export const pickupsPerLeg = markers.length;
export function roadPickups(index: number) {
  const side = index % 2 ? 1 : -1;
  // Keep the first three pickups straight before introducing lane changes.
  const lanes =
    index === 0
      ? [0, 0, 0, 1, 1, 1, 0, 0, -1, -1]
      : [0, side, side * 2, side, 0, -side, -side * 2, -side, 0, side];
  return markers.map((at, n) => ({
    id: index * pickupsPerLeg + n,
    distance: index * leg + at,
    offset: lanes[n] * laneWidth,
    star: n % 2 === 0,
  }));
}
export const numberLabel = (n: number) => String(n).padStart(2, "0");

const en = {
  title: "Yousef Portfolio Map",
  description: "Drive through Cairo and Giza to explore Yousef Salah’s interactive portfolio.",
  exit: "Exit to portfolio",
  map: "Map",
  visited: "Gate crossed",
  back: "Back",
  accelerate: "Drive",
  mode: "Driving mode",
  exploreMode: "Explore",
  raceMode: "Race",
  finish: "Finish",
  start: "Start",
  pause: "Pause",
  position: "Position",
  lead: "Lead",
  behind: "Behind",
  lap: "1 lap",
  rivals: "2 rivals",
  difficulty: "Difficulty",
  levels: { easy: "Easy", sport: "Sport", expert: "Expert" },
  lapBest: "Best lap",
  newBest: "New best lap",
  ghost: "Your ghost",
  overtakes: "Overtakes",
  nitro: "Nitro",
  charged: "Nitro ready",
  active: "Nitro active",
  traits: {
    racer: "Fastest launch",
    porsche: "Agile handling",
    lamborghini: "150 km/h nitro",
    taxi: "Faster recharge",
    tuktuk: "Quickest turns",
    microbus: "Longest nitro",
  },
  raceTip: "Follow a rival, then change lanes to boost.",
  draft: { following: "Slipstream", ready: "Pull out to boost", passing: "Passing boost" },
  go: "Go!",
  paused: "Race paused",
  won: "You won!",
  results: "Race results",
  you: "You",
  metres: "m",
  kilometres: "km",
  restart: "Restart",
  rematch: "Race again",
  brake: "Handbrake",
  garage: "Garage",
  instructions: "How to drive",
  horn: "Horn",
  mute: "Mute audio",
  unmute: "Enable audio",
  retryAudio: "Retry sound",
  dismiss: "Keep driving",
  choose: "Choose your ride",
  vehicles: {
    racer: "Circuit racer",
    porsche: "Porsche 911",
    lamborghini: "Lamborghini",
    taxi: "Cairo taxi",
    tuktuk: "Egyptian tuk-tuk",
    microbus: "Microbus",
  },
  score: "Score",
  best: "Best",
  crash: "Crash! Back at the checkpoint.",
  retry: "Press Drive to try again",
  credits: "Audio credits",
  rewards: { pickup: "Speed boost", pass: "Pass", near: "Close pass", weave: "Weave", gate: "Gate" },
  scoring:
    "Pass a car for 50 points, or 150 for a close pass. Weave through a pair or switch sides between quick passes for 350. Collect consecutive pickups for 100, 200, then 300 points each until you miss one. Gates add 250. A crash restarts the current stretch with a fresh score. Jumping to a stop also resets the score.",
  left: "Steer left",
  right: "Steer right",
  ready: "Getting the car ready…",
  section: "Open section",
  next: "Resume",
  replay: "Another lap",
  jump: "Drive from here",
  collected: "Collected",
  skip: "Explore stop",
  stopHere: "Stop here",
  actions: {
    about: "Meet Yousef",
    roles: "Explore experience",
    services: "View services",
    projects: "View projects",
    skills: "Explore skills",
    testimonials: "Read testimonials",
    contact: "Get in touch",
  } as Record<string, string>,
  drive: "Enable 3D drive",
  fallback: "Explore the stops here. 3D is unavailable in this browser.",
  reduced: "Choose a stop or opt in to motion for the 3D drive.",
  case: "Case study",
  previous: "Previous project",
  following: "Next project",
  experience: "Experience",
  skill: "Skill",
  units: "km/h",
  controls:
    "Tap Drive to cruise or hold for 100 km/h. Tap an arrow or swipe for one lane. Hold or drag to cross lanes. Gold arrows point to a gap. Stars and icons boost speed and charge nitro. Close passes, weaves and slipstream boosts add two bars. Tap Nitro when full. Braking cancels boosts. Tap the station button to pause and explore.",
  keys: "Use WASD or the arrow keys to drive. Space brakes. N fires nitro. Enter or H sounds the horn. E stops at the station. G opens the garage and M opens the map.",
  places: {
    about: "Giza Plateau",
    roles: "Helwan",
    services: "Nile crossing",
    projects: "Downtown Cairo",
    skills: "Nile docks",
    testimonials: "Khan el-Khalili",
    contact: "Cairo Tower",
  } as Record<string, string>,
};

const ar: typeof en = {
  title: "خريطة أعمال يوسف",
  description: "قد سيارتك في القاهرة والجيزة واستكشف أعمال يوسف صلاح.",
  exit: "العودة للموقع",
  map: "الخريطة",
  visited: "عبرت البوابة",
  back: "رجوع",
  accelerate: "انطلق",
  mode: "وضع القيادة",
  exploreMode: "استكشاف",
  raceMode: "سباق",
  finish: "النهاية",
  start: "ابدأ",
  pause: "إيقاف مؤقت",
  position: "المركز",
  lead: "متقدّم",
  behind: "متأخّر",
  lap: "لفة واحدة",
  rivals: "منافسان",
  difficulty: "صعوبة السباق",
  levels: { easy: "سهل", sport: "رياضي", expert: "محترف" },
  lapBest: "أفضل لفة",
  newBest: "رقم قياسي جديد",
  ghost: "شبح أفضل لفة",
  overtakes: "التجاوزات",
  nitro: "نيترو",
  charged: "النيترو جاهز",
  active: "النيترو شغّال",
  traits: {
    racer: "أسرع انطلاقة",
    porsche: "تحكّم مرن",
    lamborghini: "نيترو ١٥٠ كم/س",
    taxi: "شحن أسرع",
    tuktuk: "أسرع تغيير حارة",
    microbus: "أطول دفعة نيترو",
  },
  raceTip: "امشِ ورا منافسك وغيّر الحارة عشان تسرّع.",
  draft: { following: "خليك وراه", ready: "غيّر الحارة عشان تسرّع", passing: "دفعة للتجاوز" },
  go: "انطلق!",
  paused: "السباق متوقف",
  won: "كسبت السباق!",
  results: "نتيجة السباق",
  you: "أنت",
  metres: "م",
  kilometres: "كم",
  restart: "من البداية",
  rematch: "سباق جديد",
  brake: "فرامل اليد",
  garage: "الجراج",
  instructions: "طريقة القيادة",
  horn: "كلاكس",
  mute: "كتم الصوت",
  unmute: "تشغيل الصوت",
  retryAudio: "حاول تشغيل الصوت",
  dismiss: "واصل القيادة",
  choose: "اختر سيارتك",
  vehicles: {
    racer: "سيارة سباق",
    porsche: "بورشه 911",
    lamborghini: "لامبورغيني",
    taxi: "تاكسي القاهرة",
    tuktuk: "توك توك مصري",
    microbus: "ميكروباص",
  },
  score: "النقاط",
  best: "الأفضل",
  crash: "خبطت! رجعت لبداية المرحلة.",
  retry: "اضغط «انطلق» وحاول تاني",
  credits: "مصادر الأصوات",
  rewards: { pickup: "زيادة السرعة", pass: "تجاوز", near: "تجاوز قريب", weave: "غرزة", gate: "بوابة" },
  scoring:
    "عدّي عربية واكسب 50 نقطة، أو 150 لو عدّيت من جنبها على مسافة قريبة. خد غرزة بين عربيتين أو بدّل الجنب بين تجاوزين سريعين واكسب 350 نقطة. اجمع نجوم ورموز ورا بعض واكسب 100، بعدها 200، وبعدها 300 لكل واحدة لحد ما تفوّت واحدة. كل بوابة بـ250. الخبطة بترجّعك لبداية المرحلة الحالية ونقاطك بتبدأ من صفر. اختيار محطة من الخريطة بيصفّر النقاط كمان.",
  left: "إلى اليسار",
  right: "إلى اليمين",
  ready: "جارٍ تجهيز السيارة…",
  section: "افتح القسم",
  next: "متابعة",
  replay: "جولة أخرى",
  jump: "ابدأ من هنا",
  collected: "تم الجمع",
  skip: "استكشف المحطة",
  stopHere: "توقف هنا",
  actions: {
    about: "تعرّف على يوسف",
    roles: "استكشف خبراتي",
    services: "تصفّح الخدمات",
    projects: "شاهد المشاريع",
    skills: "استكشف المهارات",
    testimonials: "اقرأ الآراء",
    contact: "تواصل معي",
  },
  drive: "تفعيل القيادة ثلاثية الأبعاد",
  fallback: "اختر محطة لاستكشافها. العرض ثلاثي الأبعاد غير متاح في هذا المتصفح.",
  reduced: "اختر محطة أو فعّل الحركة للقيادة ثلاثية الأبعاد.",
  case: "دراسة الحالة",
  previous: "المشروع السابق",
  following: "المشروع التالي",
  experience: "خبرة",
  skill: "مهارة",
  units: "كم/س",
  controls:
    "اضغط «انطلق» مرة عشان تمشي، أو خليك ضاغط عشان توصل لـ١٠٠ كم/س. اضغط السهم أو اسحب لتغيير الحارة. الأسهم الدهبي بتدلّك على حارة فاضية. النجوم والرموز بتزوّد سرعتك وبتشحن النيترو. التجاوز القريب والغرز ودفعة التجاوز بيشحنوا شرطتين. اضغط «نيترو» لما العداد يتملي. الفرامل بتلغي الدفعة. اضغط زر المحطة لو حابب تقف وتستكشفها.",
  keys: "استخدم WASD أو الأسهم للقيادة، والمسافة للفرامل، وN للنيترو، وEnter أو H للكلاكس، وE للتوقف عند المحطة، وG للجراج، وM للخريطة.",
  places: {
    about: "هضبة الجيزة",
    roles: "حلوان",
    services: "عبور النيل",
    projects: "وسط البلد",
    skills: "مرسى النيل",
    testimonials: "خان الخليلي",
    contact: "برج القاهرة",
  },
};
export const driveCopy = { en, ar };
