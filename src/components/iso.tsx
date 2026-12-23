import { FILL, type Ink } from './pixel';

// Cảnh pixel góc xiên nhìn xuống (isometric 2:1) của ba vai trò và quán đóng cửa. Mỗi cảnh là các khối hộp 3D, chiếu xuống
// lưới pixel (chạy ở server, trình duyệt chỉ nhận path; riêng trang lỗi tự tính). Trục x đi xuống phải, y đi xuống trái, z đi lên; nhân vật quay mặt về +x.
// Mỗi `part` là một <g data-part> riêng để `scene-motion.tsx` chuyển động; không có JS thì cảnh vẫn đủ ở tư thế cuối.
type Box = [x: number, y: number, z: number, dx: number, dy: number, dz: number, ink: Ink];
type Part = [name: string, boxes: Box[]];
type View = { x: number; y: number; w: number; h: number };

const at = (x: number, y: number, z: number, boxes: Box[]): Box[] => boxes.map(([a, b, c, ...rest]) => [a + x, b + y, c + z, ...rest]);

/** Bắn tia song song từ mắt nhìn qua từng ô: khối nào chạm trước thì tô, mặt trên sáng, mặt phải tối hơn, mặt trái tối nhất. */
function project(boxes: Box[], v: View) {
  const paths: Record<string, string> = {};
  const add = (key: string, x: number, y: number, n: number) => { paths[key] = `${paths[key] ?? ''}M${x} ${y}h${n}v1h${-n}z`; };
  for (let r = 0; r < v.h; r++) {
    const run: [ink: string, shade: string][] = [];
    for (let c = 0; c < v.w; c++) {
      const sx = (v.x + c + 0.5) / 2;
      const sy = v.y + r + 0.5;
      // Điểm z = 0 trên tia; đi dọc (1, 1, 1) là đi về phía mắt nhìn.
      const p = [(sy + sx) / 2, (sy - sx) / 2, 0];
      let near = -Infinity;
      let hit: [string, string] = ['', ''];
      for (const b of boxes) {
        const exit = [0, 1, 2].map((i) => (b[i] as number) + (b[i + 3] as number) - p[i]);
        const out = Math.min(...exit);
        const into = Math.max(...[0, 1, 2].map((i) => (b[i] as number) - p[i]));
        if (out > into && out > near) {
          near = out;
          const face = exit.indexOf(out);
          // Mực và màu đậm không tối thêm được nữa: làm sáng mặt trên thay vì làm tối mặt bên. Da tối bằng màu ấm, không ngả xám.
          hit = [b[6], (b[6] === 'k' || b[6] === 'd' ? ['+', '', '++'] : b[6] === 'c' ? ['', 'skin', ''] : ['-', '--', ''])[face]];
        }
      }
      run.push(hit);
    }
    for (const i of [0, 1] as const) {
      for (let c = 0; c < v.w;) {
        let end = c + 1;
        while (end < v.w && run[end][i] === run[c][i]) end++;
        if (run[c][i]) add(run[c][i], v.x + c, v.y + r, end - c);
        c = end;
      }
    }
  }
  // Lớp bóng luôn nằm trên mọi lớp màu.
  return Object.entries(paths).sort(([a], [b]) => Number(a in SHADE) - Number(b in SHADE));
}

const SHADE: Record<string, string> = { '-': 'fill-ink/15', '--': 'fill-ink/30', '+': 'fill-white/10', '++': 'fill-white/20', skin: 'fill-accent/40' };

type Look = { shirt: Ink; hair: 'short' | 'bun' | 'side' };
/** Đầu, tóc, mặt: gốc tọa độ ở giữa cổ. */
const head = ({ hair }: Look): Box[] => [
  [-4, -5, 0, 9, 10, 9, 'c'],
  [5, -4, 4, 0.1, 1, 2, 'k'], [5, 3, 4, 0.1, 1, 2, 'k'], [5, -2, 2, 0.1, 1, 1, 'k'], [5, 1, 2, 0.1, 1, 1, 'k'], [5, -1, 1, 0.1, 2, 1, 'k'],
  [-5, -6, 8, 11, 12, 2, 'k'], [-5, -6, 1, 4, 12, 8, 'k'], [-2, -6, 5, 3, 12, 4, 'k'],
  ...(hair === 'short' ? [[5, -6, 7, 1, 7, 2, 'k'], [-4, -4, 10, 8, 7, 1, 'k']] as Box[] : []),
  ...(hair === 'bun' ? [[5, -6, 7, 1, 12, 1, 'k'], [-4, -2, 10, 5, 5, 4, 'k']] as Box[] : []),
  ...(hair === 'side' ? [[5, -2, 6, 1, 8, 3, 'k'], [-4, -5, 10, 9, 9, 1, 'k']] as Box[] : []),
];
const torso = ({ shirt }: Look): Box[] => [[-3, -4, 0, 6, 8, 9, shirt], [-2, -6, 3, 4, 2, 6, shirt], [-2, 4, 3, 4, 2, 6, shirt]];
const hand = (y: number): Box[] => [[1, y, 3, 6, 2, 2, 'c']];
const lid = (logo: Ink): Box[] => [[6, -5, 1, 1, 10, 7, 'w'], [7, -1, 3, 0.1, 2, 2, logo]];
const base: Box[] = [[0, -5, 0, 6, 10, 1, 'l'], [1, -4, 1, 3, 8, 0.1, 's']];
const card = (stripe: Ink, mark?: Ink): Box[] => [
  [0, 0, 0, 1, 16, 12, 'w'], [1, 0, 9, 0.1, 16, 3, stripe], [1, 7, 6, 0.1, 7, 1, 's'], [1, 9, 4, 0.1, 5, 1, 's'], [1, 7, 2, 0.1, 7, 1, 's'],
  [1, 2, 3, 0.1, 3, 3, mark ?? 't'],
];
const cup: Box[] = [[0, 0, 0, 5, 5, 5, 'w'], [1, 1, 5, 3, 3, 0.1, 'k'], [5, 1, 1, 1, 3, 3, 'w']];
const steam: Box[] = [[1, 2, 8, 1, 1, 1, 'w'], [2, 1, 10, 1, 1, 2, 'w'], [1, 2, 14, 1, 1, 1, 'w']];
const pin = (ink: Ink): Box[] => [[1, 1, 0, 1, 1, 2, ink], [0, 0, 2, 3, 3, 4, ink], [3, 1, 4, 0.1, 1, 1, 'w']];

const W: Look = { shirt: 'w', hair: 'short' };
const E: Look = { shirt: 'g', hair: 'bun' };
const A: Look = { shirt: 'i', hair: 'side' };

type Scene = 'worker' | 'employer' | 'admin' | 'closed';
const SCENE: Record<Scene, Part[]> = {
  // Học sinh ngồi trên thảm, laptop trên đùi, ba lô bên cạnh: ca hợp giờ bay ra.
  worker: [
    ['floor', [[-16, -14, -2, 36, 32, 2, 'd']]],
    ['prop', at(-6, 8, 0, [[0, 0, 0, 6, 7, 9, 'y'], [6, 1, 1, 2, 5, 4, 'y'], [2, 2, 9, 1, 3, 2, 'k']])],
    ['body', [
      ...at(0, 0, 2, torso(W)),
      [-3, -6, 0, 10, 4, 3, 'i'], [-3, 2, 0, 10, 4, 3, 'i'], [6, -7, 0, 4, 14, 2, 'i'], [7, -9, 0, 3, 3, 2, 'w'], [7, 6, 0, 3, 3, 2, 'w'],
    ]],
    ['base', at(4, 0, 3, base)],
    ['hand', at(0, -6, 2, hand(0))], ['hand', at(0, 4, 2, hand(0))],
    ['lid', at(4, 0, 3, lid('b'))],
    ['head', at(0, 0, 11, head(W))],
    ['cup', at(13, -12, 0, cup)], ['steam', at(13, -12, 0, steam)],
    ['card', at(28, -22, 3, card('y'))], ['card', at(32, -26, 19, card('g', 'g'))],
  ],
  // Chủ quán sau quầy gỗ kéo ra từ mép trái.
  employer: [
    ['floor', [[-16, -16, -2, 38, 32, 2, 'b']]],
    ['body', [[-3, -4, 0, 5, 8, 8, 'k'], ...at(0, 0, 8, torso(E)), [3, -3, 8, 0.1, 6, 6, 'w']]],
    ['prop', [[9, -14, 0, 9, 28, 9, 'd'], [8, -15, 9, 11, 30, 2, 'w'], [18, -11, 2, 0.1, 8, 5, 'b'], [18, 1, 2, 0.1, 8, 5, 'b']]],
    ['base', at(9, 0, 11, base)],
    ['hand', at(3, -6, 9, hand(0))], ['hand', at(3, 4, 9, hand(0))],
    ['lid', at(9, 0, 11, lid('b'))],
    ['head', at(0, 0, 17, head(E))],
    ['cup', at(12, 9, 11, cup)], ['steam', at(12, 9, 11, steam)],
    ['card', at(28, -22, 5, card('b'))], ['card', at(32, -26, 21, card('g', 'g'))],
  ],
  // Điều phối viên trước bàn bản đồ: ghim ca rơi xuống.
  admin: [
    ['floor', [[-16, -17, -2, 45, 30, 2, 'b']]],
    ['body', [[-3, -4, 0, 5, 8, 8, 'k'], ...at(0, 0, 8, torso(A))]],
    ['prop', [
      [8, -15, 7, 20, 27, 2, 'w'], [9, -14, 0, 2, 2, 7, 's'], [25, -14, 0, 2, 2, 7, 's'], [25, 9, 0, 2, 2, 7, 's'], [9, 9, 0, 2, 2, 7, 's'],
      [16, -14, 9, 11, 25, 0.01, 'G'], [16, -14, 9, 11, 7, 0.02, 'I'], [16, -7, 9, 4, 3, 0.02, 'I'], [21, -7, 9, 1, 18, 0.03, 'w'], [16, 2, 9, 11, 1, 0.03, 'w'],
    ]],
    ['base', at(9, 0, 9, base)],
    ['hand', at(3, -6, 8, hand(0))], ['hand', at(3, 4, 8, hand(0))],
    ['lid', at(9, 0, 9, lid('y'))],
    ['head', [...at(0, 0, 17, head(A)), [-1, -7, 20, 3, 1, 4, 'y'], [-1, 6, 20, 3, 1, 4, 'y'], [-1, -7, 24, 2, 1, 4, 'y'], [-1, 6, 24, 2, 1, 4, 'y'], [-1, -7, 28, 2, 14, 1, 'y'], [2, 6, 20, 4, 1, 1, 'y']]],
    ['pin', at(16, 6, 9, pin('r'))], ['pin', at(23, 6, 9, pin('b'))], ['pin', at(23, -5, 9, pin('y'))],
  ],
  // Quán kéo cửa cuốn, treo biển mặt buồn, mèo ngồi trước cửa (trang lỗi, trên nền chalk).
  closed: [['shop', [
    [-16, -17, -2, 32, 34, 2, 'l'], [-12, -14, 0, 16, 28, 22, 'd'], [-13, -15, 22, 18, 30, 2, 'b'],
    [4, -11, 0, 0.1, 22, 18, 'w'], ...[3, 6, 9, 12, 15].map((z): Box => [4.1, -11, z, 0.1, 22, 1, 's']),
    ...[0, 1, 2, 3, 4, 5, 6].flatMap((n): Box[] => [[4, 4 * n - 14, 20, 2, 4, 2, n % 2 ? 'w' : 'b'], [6, 4 * n - 14, 18, 2, 4, 2, n % 2 ? 'w' : 'b']]),
    [4.2, -4, 12, 0.2, 1, 4, 'k'], [4.2, 3, 12, 0.2, 1, 4, 'k'], [4.2, -6, 3, 1, 12, 9, 'k'], [5.2, -5, 4, 0.1, 10, 7, 'y'],
    [5.3, -3, 8, 0.1, 1, 2, 'k'], [5.3, 2, 8, 0.1, 1, 2, 'k'], [5.3, -1, 6, 0.1, 2, 1, 'k'], [5.3, -2, 5, 0.1, 1, 1, 'k'], [5.3, 1, 5, 0.1, 1, 1, 'k'],
    [8, 13, 0, 3, 3, 3, 's'], [7, 12, 3, 5, 5, 4, 'g'], [8, 13, 7, 3, 3, 2, 'g'],
    [8, -13, 0, 5, 5, 5, 'y'], [13, -13, 0, 1, 2, 1, 'w'], [13, -10, 0, 1, 2, 1, 'w'], [7, -8, 0, 5, 2, 1, 'y'],
    [8, -14, 5, 6, 7, 5, 'y'], [10, -14, 10, 2, 2, 2, 'y'], [10, -9, 10, 2, 2, 2, 'y'], [14, -13, 7, 0.1, 1, 1, 'k'], [14, -9, 7, 0.1, 1, 1, 'k'], [14, -11, 6, 0.1, 1, 1, 'r'],
  ]]],
};

// Tính khi dùng tới rồi giữ lại: trang lỗi là Client Component nên file này có trong trình duyệt, không tính sẵn cảnh không vẽ.
const GRID: View = { x: -70, y: -70, w: 190, h: 116 };
const CLOSED: View = { x: -70, y: -78, w: 140, h: 114 };
const BLEED: View = { x: -40, y: -62, w: 160, h: 106 };
const drawn: Partial<Record<Scene, { name: string; paths: [string, string][] }[]>> = {};
const draw = (role: Scene) => (drawn[role] ??= SCENE[role].map(([name, boxes]) => ({ name, paths: project(boxes, role === 'closed' ? CLOSED : GRID) })));

/** Cảnh minh họa một vai trò, hoặc quán đóng cửa (`closed`). `bleed`: neo mép trái, sàn bị mép khung chứa xén (khung phải `overflow-hidden`), dùng ở /login. */
export function IsoScene({ role, bleed = false, className = '' }: { role: Scene; bleed?: boolean; className?: string }) {
  const v = role === 'closed' ? CLOSED : bleed ? BLEED : GRID;
  return (
    <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden="true" className={`overflow-visible ${className}`}>
      {draw(role).map(({ name, paths }, i) => (
        <g key={i} data-part={name}>
          {paths.map(([k, d]) => <path key={k} d={d} className={SHADE[k] ?? FILL[k as Ink]} />)}
        </g>
      ))}
    </svg>
  );
}
