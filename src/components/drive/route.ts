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
export const gateOffset = leg - 10;
export const vehicles = ["racer", "porsche", "lamborghini", "taxi", "tuktuk", "microbus"] as const;
export type Vehicle = (typeof vehicles)[number];
const markers = [15, 58, 105, 152, 201, 248, 296, 343, 391, 437];
export const pickupsPerLeg = markers.length;
export function roadPickups(index: number) {
  const side = index % 2 ? 1 : -1;
  // The opening line teaches two passes, a lane change, then a weave.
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
  crash: "Crash! Back at the start.",
  retry: "Press Drive to try again",
  credits: "Audio credits",
  rewards: { pickup: "Speed boost", pass: "Pass", near: "Close pass", weave: "Weave", gate: "Gate" },
  scoring:
    "Pass a car for 50 points, or 150 for a close pass. Weave through a pair or switch sides between quick passes for 350. Collect consecutive pickups for 100, 200, then 300 points each until you miss one. Gates add 250. Hitting traffic or the barrier sends you back to the start. Jumping to a stop starts a new score.",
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
    "Tap Drive to cruise or hold it to reach 100 km/h. Tap an arrow or swipe for one lane. Hold to cross lanes or drag for precise steering. Collect stars and icons for a boost. Use Handbrake to slow down. Tap the station button to pause and explore, or keep driving.",
  keys: "Use WASD or the arrow keys to drive. Space brakes. Enter or H sounds the horn. E stops at the station. G opens the garage and M opens the map.",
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
  crash: "خبطت! رجعت للبداية.",
  retry: "اضغط «انطلق» وحاول تاني",
  credits: "مصادر الأصوات",
  rewards: { pickup: "زيادة السرعة", pass: "تجاوز", near: "تجاوز قريب", weave: "غرزة", gate: "بوابة" },
  scoring:
    "عدّي عربية واكسب 50 نقطة، أو 150 لو عدّيت من جنبها على مسافة قريبة. خد غرزة بين عربيتين أو بدّل الجنب بين تجاوزين سريعين واكسب 350 نقطة. اجمع نجوم ورموز ورا بعض واكسب 100، بعدها 200، وبعدها 300 لكل واحدة لحد ما تفوّت واحدة. كل بوابة بـ250. الخبطة بترجّعك للبداية. لو اخترت محطة من الخريطة بتبدأ من صفر.",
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
    "اضغط على «انطلق» واستمر بالضغط لتصل إلى 100 كم/س. اضغط على السهم أو اسحب بسرعة لتغيير حارة واحدة. اضغط مطولًا لعبور عدة حارات أو اسحب ببطء للتوجيه بدقة. اجمع النجوم والرموز لتزيد سرعتك. استخدم فرامل اليد لتخفيف السرعة. اضغط على زر المحطة للتوقف واستكشافها أو واصل القيادة.",
  keys: "استخدم WASD أو الأسهم للقيادة، والمسافة للفرامل، وEnter أو H للكلاكس، وE للتوقف عند المحطة، وG للجراج، وM للخريطة.",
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
