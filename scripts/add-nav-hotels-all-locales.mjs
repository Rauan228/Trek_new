import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const labels = {
  en: 'Hotels',
  ru: 'Отели',
  de: 'Hotels',
  es: 'Hoteles',
  fr: 'Hôtels',
  hu: 'Szállodák',
  it: 'Hotel',
  tr: 'Oteller',
  zh: '酒店',
  'zh-TW': '飯店',
  nl: 'Hotels',
  id: 'Hotel',
  ar: 'فنادق',
  br: 'Hotéis',
  cs: 'Hotely',
  pl: 'Hotele',
  ja: 'ホテル',
  ko: '호텔',
  uk: 'Готелі',
  gr: 'Ξενοδοχεία',
  sv: 'Hotell',
  vi: 'Khách sạn',
};

for (const [locale, label] of Object.entries(labels)) {
  const p = path.join(root, 'shared/src/i18n', locale, 'nav.ts');
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes("'nav.hotels'")) {
    console.log('skip', locale);
    continue;
  }
  const escaped = label.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  if (s.includes("'nav.help'")) {
    s = s.replace(/('nav\.help':\s*'[^']*')/, `$1,\n  'nav.hotels': '${escaped}'`);
  } else {
    s = s.replace(/\n\};\s*$/, `\n  'nav.hotels': '${escaped}',\n};\n`);
  }
  fs.writeFileSync(p, s);
  console.log('ok', locale);
}
