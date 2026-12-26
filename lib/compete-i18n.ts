import type {
  ContextTask,
  DesktopIcon,
  DragItem,
  Folder,
  ScamQ,
  TypingPhrase,
} from './compete-content';
import type { Locale } from './i18n';

// English equivalents for competition items, keyed by item ID so lib/compete-content.ts
// stays 100% pure and deterministic (same room seed => same item IDs & order across TH/EN)
// and scripts/gen-audio-app.mjs checks remain untouched.

const TYPING_EN_BY_ID: Record<string, string> = {
  't-easy-07': 'F G H J',
  't-easy-08': 'R T Y U',
  't-easy-12': 'V B N M',
  't-easy-15': 'E D C R',
  't-th-01': 'I like reading books.',
  't-th-02': 'The weather is nice today.',
  't-th-03': 'A black cat naps under the desk.',
  't-th-04': 'Flowers bloom in the park.',
  't-th-05': 'I eat lunch with my family.',
  't-th-06': 'My family visits the beach together.',
  't-th-07': 'Small birds fly high across the sky.',
  't-th-08': 'I help water the plants every evening.',
  't-th-09': 'My classmate has a warm friendly smile.',
  't-th-10': 'A bright rainbow appears after rain.',
  't-th-11': 'We eat fresh fruit every morning.',
  't-th-12': 'This weekend my family will walk in the park near our home.',
  't-th-13': 'Students planted young trees to keep the schoolyard green and cool.',
  't-th-14': 'After the rain stops, birds hop across the wet grass looking for seeds.',
  't-th-15': 'Grandma reads a favorite bedtime story to the children every night.',
  't-th-16': 'Classmates sang a birthday song and signed a handmade card together.',
  't-th-17': 'Morning sunlight shines through the window and warms our classroom.',
};

const DRAGDROP_EN: Record<string, string> = {
  'd-doc-01': 'old-notes.docx',
  'd-img-01': 'blurry-photo.jpg',
  'd-mp3-01': 'duplicate-song.mp3',
  'd-doc-02': 'draft-homework.pdf',
  'd-img-02': 'old-sticker.png',
  'd-mp3-02': 'ringtone-copy.mp3',
  'd-doc-03': 'scratch-sheet.xlsx',
  'd-img-03': 'old-screenshot.png',
};

const DESKTOP_ICON_EN: Record<string, string> = {
  'ic-recycle': 'Recycle Bin',
  'ic-browser': 'Web Browser',
  'ic-docs': 'Documents Folder',
  'ic-mail': 'Email App',
  'ic-paint': 'Drawing App',
  'ic-calc': 'Calculator',
  'ic-music': 'Music Player',
  'ic-camera': 'Camera',
};

const CONTEXT_TASK_EN: Record<string, { fileLabel: string; action: string; decoys: [string, string, string] }> = {
  'ctx-rename': { fileLabel: 'new-document.docx', action: 'Rename', decoys: ['Copy', 'Delete', 'Print'] },
  'ctx-delete': { fileLabel: 'temp-junk.tmp', action: 'Delete', decoys: ['Rename', 'Share', 'Compress (Zip)'] },
  'ctx-copy': { fileLabel: 'important-photo.png', action: 'Copy', decoys: ['Delete', 'Rename', 'Set as Wallpaper'] },
  'ctx-zip': { fileLabel: 'Group-Project-Folder', action: 'Compress (Zip)', decoys: ['Rename', 'Delete', 'Copy'] },
  'ctx-share': { fileLabel: 'science-report.pdf', action: 'Share', decoys: ['Delete', 'Compress (Zip)', 'Print'] },
  'ctx-print': { fileLabel: 'math-worksheet.pdf', action: 'Print', decoys: ['Rename', 'Delete', 'Share'] },
};

const FOLDER_EN: Record<string, string> = {
  pictures: 'Pictures',
  documents: 'Documents',
  music: 'Music',
  videos: 'Videos',
  apps: 'Applications',
};

const FILESORT_ITEM_EN: Record<string, string> = {
  'f-img-01': 'beach-trip.jpg',
  'f-img-02': 'birthday.png',
  'f-img-03': 'classmates.jpg',
  'f-img-04': 'blue-sky.png',
  'f-img-05': 'my-pet.jpeg',
  'f-doc-01': 'report.pdf',
  'f-doc-02': 'homework.docx',
  'f-doc-03': 'worksheet.pdf',
  'f-doc-04': 'lesson-notes.docx',
  'f-doc-05': 'timetable.xlsx',
  'f-mus-01': 'favorite-song.mp3',
  'f-mus-02': 'kids-choir.mp3',
  'f-mus-03': 'piano-piece.mp3',
  'f-mus-04': 'soundtrack.mp3',
  'f-vid-01': 'birthday-clip.mp4',
  'f-vid-02': 'cartoon-episode.mp4',
  'f-vid-03': 'sports-day.mov',
  'f-vid-04': 'drawing-tutorial.mp4',
  'f-app-01': 'game-installer.exe',
  'f-app-02': 'paint-studio.exe',
  'f-app-03': 'calculator.exe',
  'f-app-04': 'typing-tutor.exe',
};

const SCAM_EN: Record<string, { text: string; why: string }> = {
  's-01': {
    text: '"Congratulations! You won a free phone—click this link within 5 minutes to claim it!"',
    why: 'Urgent free-prize pop-ups with countdown timers are a classic scam tactic. Never click them.',
  },
  's-02': {
    text: '"Hi everyone, please hand in your homework tomorrow at 9:00 AM. — Ms. Aoi"',
    why: 'A normal classroom reminder from a known teacher asking for no personal data or links.',
  },
  's-03': {
    text: 'An email from "Your Bank" asking you to click a link and type your password immediately.',
    why: 'Real banks never ask for your password by email. This is a phishing attempt.',
  },
  's-04': {
    text: 'A stranger in an online game asks for your home address and phone number to "mail a gift."',
    why: 'Giving your real home address or phone number to an online stranger puts your safety at risk.',
  },
  's-05': {
    text: 'Your official school website using https:// showing this week’s class schedule.',
    why: 'An encrypted official school page displaying public timetable info is safe to use.',
  },
  's-06': {
    text: '"Download this app now and allow ALL permissions to unlock free games!" with a flashing button.',
    why: 'Pop-ups pressuring you to grant every permission blindly often bundle malware.',
  },
  's-07': {
    text: 'An email from your project partner attaching the group slides you just discussed in class.',
    why: 'An expected file from a classmate you actually spoke with is low risk.',
  },
  's-08': {
    text: 'A "free cartoons" website asks you to turn off your antivirus software before watching.',
    why: 'Any site asking you to disable security protection is a major danger sign.',
  },
  's-09': {
    text: '"You won the newest iPhone! Enter your national ID number to verify your prize."',
    why: 'Asking for government ID numbers to claim a surprise prize is identity theft.',
  },
  's-10': {
    text: 'A message in your class group chat noting that Art class moved to Room 203 today.',
    why: 'Routine schedule updates in a known school group chat carry no suspicious request.',
  },
  's-11': {
    text: 'An email claiming to be "IT Support" asking you to reply with your school email password.',
    why: 'Real IT administrators never ask users to send passwords by email.',
  },
  's-12': {
    text: 'A well-known public news broadcaster’s website showing today’s weather forecast.',
    why: 'Established news organizations publishing standard weather reports are safe.',
  },
  's-13': {
    text: '"Click here to see who secretly viewed your profile today!" with an unfamiliar short link.',
    why: '"Who viewed your profile" lures are fake bait used to hijack accounts.',
  },
  's-14': {
    text: 'A stranger in chat asks for a private video call and pressures you to take off clothes.',
    why: 'This is severe online abuse—close the chat immediately and tell a trusted adult.',
  },
  's-15': {
    text: 'A confirmation email for the school science camp your parents registered you for.',
    why: 'Expected confirmation for an event your family actually signed up for is safe.',
  },
  's-16': {
    text: 'A full-screen alert: "WARNING: 5 viruses detected! Click here to install Free Cleaner now!"',
    why: 'Browser pop-ups cannot scan your computer—these fake alerts trick people into installing malware.',
  },
  's-17': {
    text: 'An unencrypted (no https) toy shop with 90%-off prices demanding a credit card before browsing.',
    why: 'Unsecured sites demanding payment details upfront are dangerous.',
  },
  's-18': {
    text: 'Your family group chat sharing photos from yesterday’s school field trip.',
    why: 'Photos shared inside a trusted family group chat are safe.',
  },
};

export function getTypingText(p: TypingPhrase, lang: Locale): string {
  if (lang === 'en') return TYPING_EN_BY_ID[p.id] ?? p.text;
  return p.text;
}

export function getDragItemLabel(d: DragItem, lang: Locale): string {
  if (lang === 'en') return DRAGDROP_EN[d.id] ?? FILESORT_ITEM_EN[d.id] ?? d.label;
  return d.label;
}

export function getRecycleBinLabel(bin: Folder, lang: Locale): string {
  return lang === 'en' ? 'Recycle Bin' : bin.label;
}

export function getFolderLabel(f: Folder, lang: Locale): string {
  if (lang === 'en') return FOLDER_EN[f.id] ?? f.label;
  return f.label;
}

export function getDesktopIconLabel(i: DesktopIcon, lang: Locale): string {
  if (lang === 'en') return DESKTOP_ICON_EN[i.id] ?? i.label;
  return i.label;
}

export function getContextTaskText(t: ContextTask, lang: Locale): {
  fileLabel: string;
  action: string;
  decoys: string[];
} {
  if (lang === 'en') {
    const en = CONTEXT_TASK_EN[t.id];
    if (en) return { fileLabel: en.fileLabel, action: en.action, decoys: [...en.decoys] };
  }
  return { fileLabel: t.fileLabel, action: t.action, decoys: [...t.decoys] };
}

export function getScamPrompt(q: ScamQ, lang: Locale): { text: string; why: string } {
  if (lang === 'en') {
    const en = SCAM_EN[q.id];
    if (en) return en;
  }
  return { text: q.text, why: q.why };
}
