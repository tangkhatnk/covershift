import { JOB_LABEL, type JobType } from '@/lib/constants';

// Hình pixel vẽ bằng SVG, chỉ dùng token màu nên tự đổi theo hai bộ màu. Hàm thuần: dùng được ở server lẫn client.
// Luôn là hình minh họa (aria-hidden): chữ bên cạnh phải nói đủ ý.

// Tên lớp viết nguyên văn để Tailwind sinh CSS.
export const FILL = {
  k: 'fill-ink', b: 'fill-brand', d: 'fill-brand-deep', t: 'fill-brand-tint', y: 'fill-accent', c: 'fill-accent-tint', w: 'fill-white',
  g: 'fill-ok', G: 'fill-ok-tint', i: 'fill-info', I: 'fill-info-tint', s: 'fill-rule-strong', l: 'fill-rule', r: 'fill-danger',
} as const;
export type Ink = keyof typeof FILL;
type Rect = [x: number, y: number, w: number, h: number, ink: Ink];
type Stamp = { rows: readonly string[]; x?: number; y?: number; swap?: Record<string, Ink> };

/** Tô lần lượt từng lớp lên lưới rồi gộp các ô cùng màu thành một path. `.` là ô trong suốt. */
function Pixels({ w, h, layers, className = '' }: { w: number; h: number; layers: (Rect | Stamp)[]; className?: string }) {
  const grid: (Ink | undefined)[] = [];
  const dot = (x: number, y: number, ink: Ink) => { if (x >= 0 && x < w && y >= 0 && y < h) grid[y * w + x] = ink; };
  for (const l of layers) {
    if (Array.isArray(l)) {
      for (let y = 0; y < l[3]; y++) for (let x = 0; x < l[2]; x++) dot(l[0] + x, l[1] + y, l[4]);
    } else {
      l.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') dot((l.x ?? 0) + x, (l.y ?? 0) + y, l.swap?.[ch] ?? (ch as Ink)); }));
    }
  }
  const paths: Partial<Record<Ink, string>> = {};
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w;) {
      const ink = grid[y * w + x];
      let end = x + 1;
      while (end < w && grid[y * w + end] === ink) end++;
      if (ink) paths[ink] = `${paths[ink] ?? ''}M${x} ${y}h${end - x}v1H${x}z`;
      x = end;
    }
  }
  return (
    <svg viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
      {(Object.keys(paths) as Ink[]).map((ink) => <path key={ink} d={paths[ink]} className={FILL[ink]} />)}
    </svg>
  );
}

// H: tóc, S: áo.
const HEAD = [
  '', '',
  '....cccccccc....',
  '....cccccccc....',
  '...cccccccccc...',
  '...cccccccccc...',
  '...cccccccccc...',
  '...cckcccckcc...',
  '...cckcccckcc...',
  '...cccccccccc...',
  '....cckcckcc....',
  '.....cckkcc.....',
  '......cccc......',
];
const BODY = ['....SSSccSSS....', '...SSSSSSSSSS...', '..SSSSSSSSSSSS..'];
const HAIR = {
  short: ['', '.....HHHHHHH....', '...HHHHHHHHHH...', '...HHHHHHHHHH...', '...HHHHHHHHHH...', '...HH.HH...HH...', '...H........H...'],
  bob: ['', '....HHHHHHHH....', '...HHHHHHHHHH...', '..HHHHHHHHHHHH..', '..HHHHHHHHHHHH..', '..HHHH....HHHH..', '..HH........HH..', '..HH........HH..', '..HH........HH..', '..HH........HH..', '..HHH......HHH..'],
  long: ['', '....HHHHHHHH....', '...HHHHHHHHHH...', '..HHHHHHHHHHHH..', '..HHHHH.HHHHHH..', '..HHH.....HHHH..', '..HH........HH..', '..HH........HH..', '..HH........HH..', '..HH........HH..', '..HHH......HHH..', '..HHHH....HHHH..', '..HHHH....HHHH..', '..HHH......HHH..'],
  bun: ['......HHHH......', '......HHHH......', '....HHHHHHHH....', '...HHHHHHHHHH...', '...HHHHHHHHHH...', '...HH......HH...', '...H........H...'],
  spiky: ['....H..H..H.....', '...HHH.HH.HHH...', '...HHHHHHHHHH...', '...HHHHHHHHHH...', '...HHHHHHHHHH...', '...H.HH.HH.HH...'],
  curly: ['....HH.HH.HH....', '...HHHHHHHHHH...', '..HHHHHHHHHHHH..', '..HHHHHHHHHHHH..', '.HHHHHHHHHHHHHH.', '.HHHH.HH.HHHHHH.', '..HH........HH..', '..HH........HH..'],
  side: ['', '...HHHHHHHH.....', '..HHHHHHHHHHH...', '..HHHHHHHHHHH...', '..HHHHHHHHHHH...', '..HHHHHHH..HH...', '...HHHH.....H...'],
  cap: ['', '....SSSSSSSS....', '...SSSSSSSSSS...', '...SSSSwwSSSS...', '...SSSSSSSSSS...', '.kkkkkkkkkkk....', '...H........H...', '...H........H...'],
} as const;
const GLASSES = ['....www..www....', '...kwkwkkwkwk...', '....www..www....'];

const HAIRS = Object.values(HAIR);
const HAIR_INK: Ink[] = ['k', 'd', 's'];
// Nền và áo đi theo cặp để áo luôn tách khỏi nền.
const OUTFIT: [bg: string, shirt: Ink][] = [
  ['bg-brand-tint', 'b'], ['bg-accent', 'i'], ['bg-ok-tint', 'g'], ['bg-info-tint', 'd'], ['bg-brand', 'y'], ['bg-info', 'w'], ['bg-ok', 'c'],
];

/**
 * Ảnh đại diện pixel của người làm, sinh từ họ tên nên cùng một người có cùng một mặt ở mọi trang (tên là thứ duy nhất trang nào cũng có).
 * Không thu ảnh chân dung. shortcut: trùng họ tên thì trùng mặt; muốn tự chọn thì cần thêm cột ở database.
 */
export function PixelAvatar({ name, className = 'h-12 w-12' }: { name: string; className?: string }) {
  let h = 2166136261;
  for (const ch of name.normalize('NFC').trim().toLowerCase()) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  const pick = (n: number) => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) % n; };
  const hair = HAIRS[pick(HAIRS.length)];
  const hairInk = HAIR_INK[pick(HAIR_INK.length)];
  const [bg, shirt] = OUTFIT[pick(OUTFIT.length)];
  const swap = { H: hairInk, S: shirt };
  const layers: Stamp[] = [{ rows: BODY, y: 13, swap }, { rows: HEAD }, { rows: hair, swap }];
  if (pick(4) === 0) layers.push({ rows: GLASSES, y: 6 });
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-ui ${bg} ${className}`}>
      <Pixels w={16} h={16} layers={layers} className="h-full w-full" />
    </span>
  );
}

// Quán kéo cửa cuốn, treo biển (trên nền chalk).
const CLOSED: Rect[] = [
  [5, 8, 38, 26, 'd'], [8, 11, 32, 23, 'w'],
  ...[13, 16, 19, 22, 25, 28, 31].map((y): Rect => [8, y, 32, 1, 'l']), [21, 32, 6, 1, 's'],
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((n): Rect[] => [[4 + n * 5, 1, 5, 7, n % 2 ? 't' : 'b'], [5 + n * 5, 8, 3, 1, n % 2 ? 't' : 'b']]),
  [18, 12, 1, 3, 'k'], [29, 12, 1, 3, 'k'], [14, 15, 20, 11, 'k'], [15, 16, 18, 9, 'y'],
  [19, 18, 2, 2, 'k'], [27, 18, 2, 2, 'k'], [21, 22, 6, 1, 'k'], [20, 23, 1, 1, 'k'], [27, 23, 1, 1, 'k'],
  [2, 34, 44, 1, 'k'],
];

/** Quán đóng cửa ở trang lỗi (48x36 ô). */
export function ClosedShop({ className }: { className?: string }) {
  return <Pixels w={48} h={36} layers={CLOSED} className={className} />;
}

const JOB: Record<JobType, readonly string[]> = {
  phuc_vu: ['', '.......kk.......', '.......kk.......', '.....kkkkkk.....', '....kbbbbbbk....', '...kbwbbbbbbk...', '..kbwbbbbbbbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '.kkkkkkkkkkkkkk.', '.kyyyyyyyyyyyyk.', '.kkkkkkkkkkkkkk.', '......kcck......', '......kcck......', '......kkkk......'],
  pha_che: ['.....s...s......', '....s...s.......', '.....s...s......', '', '..kkkkkkkkkk....', '..kwwwwwwwwkkk..', '..kwbbbbbbwk..k.', '..kwwwwwwwwk..k.', '..kwwwwwwwwk..k.', '..kwwwwwwwwkkk..', '..kwwwwwwwwk....', '...kwwwwwwk.....', '....kkkkkk......', '.kkkkkkkkkkkk...', '.kyyyyyyyyyyk...', '.kkkkkkkkkkkk...'],
  thu_ngan: ['', '....kkkkkkk.....', '....kggggyk.....', '....kkkkkkk.....', '......kk........', '..kkkkkkkkkkkk..', '..kwwwwwwwwwwk..', '..kwbwbwbwyywk..', '..kwwwwwwwwwwk..', '..kwbwbwbwyywk..', '..kwwwwwwwwwwk..', '.kkkkkkkkkkkkkk.', '.kbbbbbkkbbbbbk.', '.kbbbbbbbbbbbbk.', '.kkkkkkkkkkkkkk.'],
  don_phong: ['', '', '.kk.............', '.kk.............', '.kk.kkkkk.......', '.kk.kwwwk.......', '.kkkkwwwkkkkkk..', '.kkbbbbbbbbbbbk.', '.kkbbbbbbbbbbbk.', '.kkbbybbybbybbk.', '.kkbbbbbbbbbbbk.', '.kkkkkkkkkkkkkk.', '.kk..........kk.', '.kk..........kk.'],
  le_tan: ['', '', '.......kk.......', '......kyyk......', '.......kk.......', '.....kkkkkk.....', '....kyyyyyyk....', '...kyywyyyyyk...', '..kyywyyyyyyyk..', '..kyyyyyyyyyyk..', '..kyyyyyyyyyyk..', '.kkkkkkkkkkkkkk.', '.kbbbbbbbbbbbbk.', '.kkkkkkkkkkkkkk.'],
  phu_bep_nhe: ['.....s..s.......', '......s..s......', '.....s..s.......', '', '......kkkk......', '..kkkkkkkkkkkk..', '..kttttttttttk..', '..kkkkkkkkkkkk..', '.kkiiiiiiiiiikk.', 'k.kiwiiiiiiiik.k', '.kkiwiiiiiiiikk.', '..kiiiiiiiiiik..', '..kiiiiiiiiiik..', '...kkkkkkkkkk...'],
  ho_tro_su_kien: ['...kkkk.........', '..kbbbbk.kkkk...', '.kbwbbbbkyyyyk..', '.kbwbbbkywyyyyk.', '.kbbbbbkywyyyyk.', '.kbbbbbkyyyyyyk.', '..kbbbbkyyyyyyk.', '...kkkk.kyyyyk..', '....k....kkkk...', '....k.....k.....', '.....k....k.....', '.....k...k......', '......k.k.......', '......kkk.......', '.....kk.kk......'],
};

/** Hình loại việc trên ô nền sáng (đọc được trên cả khối tím lẫn nền trắng). */
export function JobSprite({ job, className = 'h-12 w-12' }: { job: JobType; className?: string }) {
  if (!Object.hasOwn(JOB_LABEL, job)) return null;
  return (
    <span className={`inline-block shrink-0 rounded-ui bg-accent-tint p-1 ${className}`}>
      <Pixels w={16} h={16} layers={[{ rows: JOB[job] }]} className="h-full w-full" />
    </span>
  );
}
