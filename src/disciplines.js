// Stable IDs are persisted with blocks. Display names stay the same in both languages.
// Curated from the community tag families in osusimmilar's 2026-02-24 catalog.
const groups = {
  Basics: [
    ['easy', 'Easy Mode', 'лёгкий режим разминка изи'],
    ['jump', 'Jump Practice', 'jumps прыжки джампы'],
    ['stream', 'Stream Practice', 'streams стримы потоки'],
    ['aim', 'Aim Control', 'контроль прицела аим эйм'],
    ['accuracy', 'Accuracy', 'acc точность аккураси'],
    ['precision', 'Precision', 'точность прицел small circles'],
    ['alt', 'Alternating', 'alt альт чередование'],
    ['tech', 'Tech', 'тех техника'],
    ['reading', 'Reading', 'чтение ридинг'],
  ],
  Jumps: [
    ['sharp', 'Sharp Jumps', 'резкие прыжки джампы'],
    ['wide', 'Wide Jumps', 'широкие прыжки джампы'],
    ['cross', 'Cross-Screen Jumps', 'через экран прыжки джампы'],
    ['linear', 'Linear Jumps', 'линейные прыжки джампы'],
    ['jumpStamina', 'Jump Stamina', 'выносливость прыжки джампы'],
    ['squares', 'Squares', 'квадраты'],
    ['triangles', 'Triangles', 'треугольники'],
    ['backForth', 'Back and Forth', 'туда обратно'],
    ['freeform', 'Freeform Jumps', 'свободные прыжки джампы'],
    ['stars', 'Star Jumps', 'звезды прыжки джампы'],
  ],
  Streams: [
    ['bursts', 'Bursts', 'берсты бёрсты короткие стримы'],
    ['flow', 'Flow Aim', 'флоу аим эйм ведение'],
    ['stamina', 'Stream Stamina', 'выносливость стамина стримы'],
    ['spaced', 'Spaced Streams', 'спейс стримы разреженные'],
    ['cut', 'Cutstreams', 'cut streams катстримы'],
    ['speed', 'Speed', 'скорость спид'],
    ['doubles', 'Doubles', 'двойки даблы'],
    ['quads', 'Quads', 'четверки квады'],
    ['finger', 'Finger Control', 'контроль пальцев фингер'],
  ],
  Sliders: [
    ['sliderTech', 'Slider Tech', 'слайдеры тех'],
    ['shapes', 'Complex Slider Shapes', 'формы слайдеров'],
    ['complexSV', 'Complex SV', 'сложная скорость слайдеров'],
    ['highSV', 'High SV', 'быстрые слайдеры'],
    ['lowSV', 'Low SV', 'медленные слайдеры'],
    ['sliderOnly', 'Slider Only', 'только слайдеры'],
  ],
  'Reading & Rhythm': [
    ['overlaps', 'Overlaps', 'перекрытия чтение'],
    ['dense', 'Visually Dense', 'плотность чтение'],
    ['stacks', 'Perfect Stacks', 'стаки чтение'],
    ['memory', 'Memory', 'память'],
    ['variable', 'Variable Timing', 'переменный тайминг ритм'],
    ['accelerate', 'Accelerating BPM', 'ускорение темп'],
    ['signatures', 'Time Signatures', 'размеры ритм'],
    ['swing', 'Swing', 'свинг ритм'],
    ['snap', 'Complex Snap', 'сложный ритм'],
    ['circles', 'Circle Only', 'только круги'],
  ],
  'osu!mania': [
    ['chordjack', 'Chordjack', 'кордджеки'],
    ['jumpstream', 'Jumpstream', 'джампстрим'],
    ['speedjack', 'Speedjack', 'спидджеки'],
    ['lnCoord', 'LN Coordination', 'long notes координация холды'],
    ['lnDensity', 'LN Density', 'long notes плотность холды'],
    ['chordstream', 'Chordstream', 'кордстрим'],
    ['wristjack', 'Wristjack', 'ристджек'],
    ['lnMixed', 'LN Mixed', 'long notes холды'],
    ['handstream', 'Handstream', 'хендстрим'],
    ['hybrid', 'Technical Hybrid', 'гибрид'],
    ['lnRelease', 'LN Release', 'long notes отпускание холды'],
    ['inverse', 'LN Inverse', 'long notes инверс холды'],
    ['rice', 'Mixed Rice', 'райс'],
    ['longjack', 'Longjack', 'лонгджек'],
    ['quadstream', 'Quadstream', 'квадстрим'],
  ],
  'osu!taiko': [
    ['tnt', 'TNT', 'тайко'],
    ['doubleBpm', 'Double BPM', 'двойной темп'],
    ['finisher', 'Finisher-Heavy', 'финишеры'],
    ['mono', 'Mono-Heavy', 'моно'],
    ['yellow', 'Yellow Notes', 'желтые ноты'],
  ],
  'osu!catch': [
    ['catchFlow', 'Flow', 'флоу'],
    ['wiggles', 'Wiggles', 'виглы'],
    ['longSliders', 'Long Sliders', 'длинные слайдеры'],
    ['noHyper', 'No Hyperdashes', 'без гипердэшей'],
    ['hyperwalk', 'Hyperwalks', 'гиперволки'],
    ['antiflow', 'Antiflow', 'антифлоу'],
    ['dodge', 'Dodge the Beat', 'уклонение'],
  ],
};
export const catalog = Object.entries(groups).flatMap(([category, items]) =>
  items.map(([id, name, aliases]) => ({ id, name, category, aliases })),
);
export const byId = Object.fromEntries(catalog.map((item) => [item.id, item]));
export const categories = Object.keys(groups);
const popular = [
  'easy',
  'jump',
  'stream',
  'aim',
  'accuracy',
  'bursts',
  'flow',
  'finger',
  'sharp',
  'alt',
  'stamina',
  'tech',
];
const normalize = (value) =>
  value
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]/g, '');
export function suggestions(category, query) {
  const term = normalize(query);
  if (term)
    return catalog.filter((item) =>
      [item.name, item.aliases, item.category].some((field) =>
        normalize(field).includes(term),
      ),
    );
  if (category === 'popular') return popular.map((id) => byId[id]);
  return catalog.filter((item) => !category || item.category === category);
}
export function findKind(name) {
  return catalog.find(
    (item) => item.name.toLowerCase() === name.trim().toLowerCase(),
  )?.id;
}
