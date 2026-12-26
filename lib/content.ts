// DigComp 3.0 areas — game-only. Each category contains its playable mini-games
// (self-contained HTML served from /public/games). Progress is tracked per game
// code (up to 3 stars each), the same way across the whole app.
export type Game = {
  code: string;
  icon: string;
  th: string;
  en: string;
  desc: string;
  descEn: string;
  file: string;
};

// A Module groups several lessons (still `Game`s under the hood — same file format,
// same progress/stars tracking) under one skill area. Opening a module shows its
// lesson list; opening a lesson runs it through the 5-step flow and ends in stars.
// Only the AI course (area 6) uses this; every other area keeps the flat `games` list.
export type Module = {
  key: string;
  icon: string;
  title: string;
  titleEn: string;
  sub: string;
  subEn: string;
  games: Game[];
};

export type Area = {
  num: number;
  mascot: string;
  title: string;
  titleEn: string;
  sub: string;
  subEn: string;
  games?: Game[];
  modules?: Module[];
};

export const AREAS: Area[] = [
  {
    num: 0,
    mascot: '🖥️',
    title: 'พื้นฐานคอมพิวเตอร์',
    titleEn: 'Computer Fundamentals',
    sub: 'รู้จักเครื่อง ใช้เมาส์ และแป้นพิมพ์',
    subEn: 'Identify core hardware components, practice mouse control, and learn essential keyboard keys.',
    games: [
      {
        code: 'g-explorer',
        icon: '🖥️',
        th: 'สำรวจคอมพิวเตอร์',
        en: 'Computer Explorer',
        desc: 'รู้จักส่วนต่าง ๆ ของเครื่อง',
        descEn: 'Identify the main parts of a computer and how each component works.',
        file: '/games/unit1-computer-explorer.html',
      },
      {
        code: 'g-click',
        icon: '🖱️',
        th: 'ฝึกคลิกเมาส์',
        en: 'Mouse Accuracy Trainer',
        desc: 'ฝึกชี้และคลิกให้แม่นยำ',
        descEn: 'Practice pointing, clicking, double-clicking, and dragging accurately.',
        file: '/games/unit2-click-accuracy-trainer.html',
      },
      {
        code: 'g-keyboard',
        icon: '⌨️',
        th: 'ฝึกใช้แป้นพิมพ์',
        en: 'Keyboard Practice',
        desc: 'พิมพ์ตัวอักษรและปุ่มสำคัญ',
        descEn: 'Learn letter placement and essential modifier keys like Shift, Enter, and Backspace.',
        file: '/games/unit3-keyboard-master.html',
      },
    ],
  },
  {
    num: 1,
    mascot: '🔎',
    title: 'การค้นหา ประเมิน และจัดการข้อมูล',
    titleEn: 'Information & Data Literacy',
    sub: 'ค้นหาสิ่งที่อยากรู้ และดูว่าอะไรจริงอะไรหลอก',
    subEn: 'Search the web effectively, evaluate credible sources, and distinguish ads from real results.',
    games: [
      {
        code: 'g-browser',
        icon: '🌐',
        th: 'ผจญภัยในเบราว์เซอร์',
        en: 'Browser Quest',
        desc: 'ค้นหาและท่องเว็บอย่างเก่ง',
        descEn: 'Navigate a web browser, run searches, and evaluate trustworthy results.',
        file: '/games/unit4-browser-quest.html',
      },
    ],
  },
  {
    num: 2,
    mascot: '💬',
    title: 'การสื่อสารและการทำงานร่วมกัน',
    titleEn: 'Communication & Collaboration',
    sub: 'คุย แบ่งปัน และทำงานร่วมกับคนอื่นอย่างสุภาพและปลอดภัย',
    subEn: 'Send messages responsibly, spot phishing emails, and collaborate respectfully online.',
    games: [
      {
        code: 'g-message',
        icon: '📧',
        th: 'ฝึกใช้อีเมล',
        en: 'Email Essentials',
        desc: 'สร้างบัญชี เข้าสู่ระบบ อ่าน ตอบกลับ ส่งอีเมล และระวังฟิชชิง',
        descEn: 'Read, reply, compose emails, and recognize common phishing warning signs.',
        file: '/games/unit7-message-master.html',
      },
      {
        code: 'g-citizen',
        icon: '💬',
        th: 'พลเมืองดิจิทัล',
        en: 'Digital Citizenship',
        desc: 'มารยาทออนไลน์ ขออนุญาตก่อนโพสต์ ดูแลตัวตนดิจิทัล และทำงานกลุ่มออนไลน์ให้ราบรื่น',
        descEn: 'Practice online etiquette, ask permission before posting photos, and protect your digital footprint.',
        file: '/games/unit6-digital-citizen.html',
      },
    ],
  },
  {
    num: 3,
    mascot: '🔐',
    title: 'การสร้างเนื้อหาและดูแลบัญชีดิจิทัล',
    titleEn: 'Digital Content & Account Care',
    sub: 'สมัครบัญชีของตัวเอง สร้างผลงานของตัวเอง และใช้ผลงานคนอื่นอย่างถูกต้อง',
    subEn: 'Set up secure personal accounts, create original work, and respect copyright and attribution.',
    games: [
      {
        code: 'g-google-account',
        icon: '🔐',
        th: 'สร้างบัญชี Google',
        en: 'Creating a Google Account',
        desc: 'สมัครบัญชี Google ทีละขั้นตอน ตั้งรหัสผ่านที่ปลอดภัย',
        descEn: 'Walk through account registration step by step and create a strong password.',
        file: '/games/unit3-google-account.html',
      },
      {
        code: 'g-creator',
        icon: '🖼️',
        th: 'ลิขสิทธิ์และผลงานของฉัน',
        en: 'Copyright & Original Work',
        desc: 'รู้ว่าภาพ เพลง และข้อความอะไรใช้ได้ ให้เครดิตอย่างไร เขียนด้วยคำของตัวเอง และสร้างผลงานใหม่',
        descEn: 'Understand which media can be reused, how to credit creators, and how to write in your own words.',
        file: '/games/unit8-creator-rights.html',
      },
    ],
  },
  {
    num: 4,
    mascot: '🛡️',
    title: 'ความปลอดภัย ความเป็นอยู่ที่ดี และการใช้อย่างรับผิดชอบ',
    titleEn: 'Safety, Wellbeing & Responsible Use',
    sub: 'ดูแลเครื่อง ข้อมูลส่วนตัว สุขภาพ และสิ่งแวดล้อม',
    subEn: 'Protect personal data, recognize online scams, and maintain healthy screen habits.',
    games: [
      {
        code: 'g-safety',
        icon: '🛡️',
        th: 'โล่ป้องกันภัยไซเบอร์',
        en: 'Cyber Safety Shield',
        desc: 'ระวังภัยและใช้เน็ตอย่างปลอดภัย',
        descEn: 'Spot scam messages, guard private information, and know when to involve a trusted adult.',
        file: '/games/unit5-safety-shield.html',
      },
    ],
  },
  {
    num: 5,
    mascot: '🧩',
    title: 'การระบุปัญหาและการแก้ปัญหา',
    titleEn: 'Problem Solving & Troubleshooting',
    sub: 'แก้ปัญหาเครื่อง เลือกเครื่องมือ และคิดสิ่งใหม่ ๆ',
    subEn: 'Diagnose common hardware and software issues step by step and choose the right tool for a task.',
    games: [
      {
        code: 'g-itdoctor',
        icon: '🔧',
        th: 'หมอไอที',
        en: 'IT Doctor',
        desc: 'แก้ปัญหาเครื่องและเลือกเครื่องมือให้ถูก',
        descEn: 'Check cables, audio, connectivity, and frozen apps methodically before asking for help.',
        file: '/games/unit9-it-doctor.html',
      },
    ],
  },
  {
    num: 6,
    mascot: '🤖',
    title: 'ทักษะ AI เพื่ออนาคต',
    titleEn: 'AI Literacy',
    sub: 'จาก AI คืออะไร ไปจนถึงใช้งาน AI อย่างมีวิจารณญาณและรับผิดชอบ — 3 โมดูล 8 บทเรียน',
    subEn: 'From how AI models learn from data to critical evaluation and responsible everyday use — 3 modules, 8 lessons.',
    modules: [
      {
        key: 'm1-foundations',
        icon: '🤖',
        title: 'รากฐาน AI',
        titleEn: 'AI Foundations',
        sub: 'AI คืออะไร เรียนรู้จากข้อมูลยังไง ทำไมบางทีถึงลำเอียง และ AI ซ่อนอยู่ที่ไหนในชีวิตจริง',
        subEn: 'What AI is, how models learn from examples, why biased data produces unfair results, and where AI appears in daily life.',
        games: [
          {
            code: 'g-ai-foundations',
            icon: '🤖',
            th: 'AI คืออะไร และทำงานอย่างไร',
            en: 'What AI Is & How It Works',
            desc: 'พื้นฐาน AI คืออะไร เรียนรู้ยังไง และทำไมบางทีถึงตอบผิด',
            descEn: 'Learn how AI recognizes patterns from examples and why it can still make mistakes.',
            file: '/games/ai01-foundations.html',
          },
          {
            code: 'g-modeltrainer',
            icon: '🧑‍🏫',
            th: 'ครูฝึก AI',
            en: 'AI Model Trainer',
            desc: 'เป็นครูสอน AI เอง ติดป้ายข้อมูล ฝึกโมเดล และสืบหาอคติของ AI แล้วแก้ด้วยข้อมูลที่สมดุล',
            descEn: 'Label training data, test a classifier, then investigate AI bias and fix it with balanced data.',
            file: '/games/ai02-model-trainer.html',
          },
          {
            code: 'g-aiworld',
            icon: '🌏',
            th: 'AI รอบตัวเรา',
            en: 'AI in Everyday Life',
            desc: 'AI ซ่อนอยู่ที่ไหนบ้างในชีวิตจริง ช่วยอะไรได้ และต้องระวังอะไร ดูตัวอย่างจากหน้าจอแอปที่ใช้จริง เช่น ปลดล็อกมือถือ แผนที่ เพลง อีเมล คีย์บอร์ด และกล้อง แล้วแตะจุดที่ AI ทำงานอยู่',
            descEn: 'See real everyday app screens, such as phone unlock, maps, music, email, keyboard, and camera, and tap where AI is working.',
            file: '/games/ai12-ai-in-the-world.html',
          },
        ],
      },
      {
        key: 'm2-collab',
        icon: '🤝',
        title: 'ทำงานร่วมกับ AI',
        titleEn: 'Working with AI',
        sub: 'สั่งงาน AI ให้ชัดเจน ตรวจสอบก่อนเชื่อ และรู้ว่างานไหนควรใช้ AI',
        subEn: 'Write clear structured prompts, verify AI claims against reliable sources, and protect personal privacy.',
        games: [
          {
            code: 'g-ui-inspector',
            icon: '🖥️',
            th: 'แชต AI: รู้จักปุ่ม และเขียนคำสั่งให้ชัด',
            en: 'AI Chat Controls & Clear Prompting',
            desc: 'รู้จักปุ่มต่าง ๆ บนแชต AI เขียนคำสั่งให้ครบ 3 ส่วน (ใคร/ทำอะไร/ตอบแบบไหน) และบอกฉากกับแสงเมื่อสั่งสร้างภาพ',
            descEn: 'Understand AI chat controls and structure clear prompts with role, task, and output format.',
            file: '/games/ai04-ui-inspector.html',
          },
          {
            code: 'g-discernment',
            icon: '🔍',
            th: 'นักตรวจสอบคำตอบ AI',
            en: 'Evaluating AI Responses',
            desc: 'อ่านคำตอบของ AI อย่างเท่าทัน จับจุดที่ผิด มั่นใจเกินจริง หรือลำเอียง ก่อนเชื่อ',
            descEn: 'Review AI answers critically to catch factual errors, overconfident claims, and omissions.',
            file: '/games/ai06-discernment.html',
          },
          {
            code: 'g-diligence',
            icon: '🧾',
            th: 'ใช้ AI อย่างรับผิดชอบ',
            en: 'Responsible AI Use',
            desc: 'รู้ว่างานไหนควรให้ AI ช่วย ต้องบอกใครว่าใช้ AI และเช็กก่อนพิมพ์ว่าข้อมูลไหนปลอดภัย ควรถามผู้ใหญ่ หรือไม่ควรพิมพ์',
            descEn: 'Decide which tasks suit AI assistance, disclose AI use honestly, and never enter private data.',
            file: '/games/ai07-diligence.html',
          },
        ],
      },
      {
        key: 'm3-shaping',
        icon: '💎',
        title: 'ออกแบบพฤติกรรม AI แล้วใช้เรียนรู้',
        titleEn: 'Designing AI Assistants for Study',
        sub: 'ตั้งกฎให้ AI ผู้ช่วยของตัวเอง ปรับโทนให้เหมาะกับงาน แล้วใช้ AI ติวเตอร์ที่ออกแบบเองช่วยเรียนรู้เรื่องใหม่จริง ๆ',
        subEn: 'Define clear instructions and reference materials for a custom AI assistant, then use it to review coursework.',
        games: [
          {
            code: 'g-gemarchitect',
            icon: '💎',
            th: 'ออกแบบผู้ช่วย AI ของฉัน',
            en: 'Custom AI Assistant Builder',
            desc: 'เรียนรู้การตั้งชื่อ บทบาท และกฎให้ผู้ช่วย AI และการแนบเอกสารให้ตอบจากเอกสาร แล้วลองสร้างผู้ช่วยตัวจริงในเครื่องมือ',
            descEn: 'Configure a name, role, rules, and reference documents so an AI assistant stays focused and accurate.',
            file: '/games/ai09-gem-architect.html',
          },
          {
            code: 'g-learnwithai',
            icon: '🎓',
            th: 'ใช้ AI เป็นเครื่องมือเรียน',
            en: 'Studying with AI',
            desc: 'ใช้ AI ช่วยเตรียมสอบ 4 แบบ: สรุป ทำการ์ดคำศัพท์ ออกโจทย์ฝึก และให้สอนแนวคิด พร้อมรู้ว่าต้องตรวจอะไรก่อนเชื่อ',
            descEn: 'Use AI for summaries, flashcards, practice questions, and concept explanations—while checking against class notes.',
            file: '/games/ai11-learn-with-ai.html',
          },
        ],
      },
    ],
  },
];

// Capstone challenge shown on the home page — tests the five basic-skills areas
// (hardware, mouse, keyboard, browser, cyber safety), not every lesson.
export const FINAL_BOSS: Game = {
  code: 'g-boss',
  icon: '🏆',
  th: 'บอสไฟท์สุดท้าย',
  en: 'Final Skills Assessment',
  desc: 'ทดสอบทักษะพื้นฐาน 5 ด้าน: ฮาร์ดแวร์ เมาส์ แป้นพิมพ์ เบราว์เซอร์ และความปลอดภัยไซเบอร์',
  descEn: 'Capstone assessment covering hardware, mouse control, typing, web browsers, and cyber safety.',
  file: '/games/final-bossfight.html',
};

// Every game code (area games + final boss) — for totals/progress math.
// Areas may hold a flat `games` list or `modules` (each holding its own `games` list).
export const ALL_GAME_CODES: string[] = [
  ...AREAS.flatMap((a) => (a.games ?? a.modules?.flatMap((m) => m.games) ?? []).map((g) => g.code)),
  FINAL_BOSS.code,
];

export const DIGCOMP_AREAS = AREAS.filter((a) => a.num >= 1);
export const areaByNum = (n: number) => AREAS.find((a) => a.num === n);
