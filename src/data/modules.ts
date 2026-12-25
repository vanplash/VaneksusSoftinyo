export type ModuleCategory = 'Combat' | 'Movement' | 'Render' | 'Player';

export type SettingDef =
  | {
      key: string;
      label: string;
      type: 'slider';
      min: number;
      max: number;
      step: number;
      unit?: string;
      value: number;
    }
  | {
      key: string;
      label: string;
      type: 'toggle';
      value: boolean;
    }
  | {
      key: string;
      label: string;
      type: 'mode';
      options: string[];
      value: string;
    };

export interface ModuleItem {
  id: string;
  name: string;
  category: ModuleCategory;
  column?: 1 | 2;
  enabled: boolean;
  keybind: string | null;
  description: string;
  settings: SettingDef[];
}

export const COLOR_PALETTE = [
  { hex: '#F05365', name: 'Coral' },
  { hex: '#FFB055', name: 'Amber' },
  { hex: '#FDE047', name: 'Yellow' },
  { hex: '#86EFAC', name: 'Mint' },
  { hex: '#2DD4BF', name: 'Teal' },
  { hex: '#60A5FA', name: 'Sky' },
  { hex: '#9B5CFF', name: 'Violet' },
  { hex: '#F472B6', name: 'Pink' },
  { hex: '#FFFFFF', name: 'White' },
  { hex: '#94A3B8', name: 'Slate' },
];

export const INITIAL_MODULES: ModuleItem[] = [
  // Combat
  {
    id: 'killaura',
    name: 'KillAura',
    category: 'Combat',
    enabled: true,
    keybind: 'R',
    description: 'Автоматичні удари по найближчій цілі в заданому радіусі.',
    settings: [
      { key: 'range', label: 'Радіус', type: 'slider', min: 2.5, max: 6.0, step: 0.1, unit: 'б', value: 3.4 },
      { key: 'cps', label: 'CPS', type: 'slider', min: 4, max: 20, step: 1, unit: '', value: 12 },
      { key: 'rotation', label: 'Ротація', type: 'mode', options: ['Smooth', 'Snap', 'Silent', 'None'], value: 'Smooth' },
      { key: 'target', label: 'Пріоритет', type: 'mode', options: ['Distance', 'Health', 'Angle'], value: 'Distance' },
      { key: 'crit', label: 'Тільки критами', type: 'toggle', value: true },
      { key: 'autoblock', label: 'AutoBlock', type: 'toggle', value: false },
      { key: 'walls', label: 'Крізь стіни', type: 'toggle', value: false },
    ],
  },
  {
    id: 'reach',
    name: 'Reach',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Збільшує дистанцію взаємодії та ударів.',
    settings: [
      { key: 'distance', label: 'Дистанція', type: 'slider', min: 3.0, max: 6.0, step: 0.1, unit: 'б', value: 3.5 },
      { key: 'onlyWeapon', label: 'Тільки зі зброєю', type: 'toggle', value: true },
    ],
  },
  {
    id: 'autoclicker',
    name: 'AutoClicker',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Автоматична серія кліків при утриманні кнопки.',
    settings: [
      { key: 'minCps', label: 'Мін CPS', type: 'slider', min: 1, max: 20, step: 1, value: 9 },
      { key: 'maxCps', label: 'Макс CPS', type: 'slider', min: 1, max: 25, step: 1, value: 14 },
      { key: 'jitter', label: 'Jitter', type: 'toggle', value: false },
    ],
  },
  {
    id: 'smoothaim',
    name: 'SmoothAim',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Плавне доведення прицілу на ціль.',
    settings: [
      { key: 'fov', label: 'FOV', type: 'slider', min: 15, max: 180, step: 5, unit: '°', value: 65 },
      { key: 'speed', label: 'Плавність', type: 'slider', min: 1, max: 10, step: 0.5, value: 4.5 },
      { key: 'bone', label: 'Зона', type: 'mode', options: ['Head', 'Body', 'Nearest'], value: 'Body' },
    ],
  },
  {
    id: 'superknockback',
    name: 'SuperKnockback',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Посилює відкидання суперника при ударі.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Packet', 'Sprint', 'W-Tap'], value: 'W-Tap' },
      { key: 'chance', label: 'Шанс', type: 'slider', min: 10, max: 100, step: 5, unit: '%', value: 100 },
    ],
  },
  {
    id: 'superhit',
    name: 'SuperHit',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Швидке нанесення серії ударів з урахуванням кулдауну.',
    settings: [
      { key: 'packets', label: 'Сила', type: 'slider', min: 1, max: 8, step: 1, value: 3 },
      { key: 'onlyCrits', label: 'Тільки крит', type: 'toggle', value: true },
    ],
  },
  {
    id: 'bowaimbot',
    name: 'BowAimbot',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Розрахунок траєкторії стріли при натягуванні лука.',
    settings: [
      { key: 'predict', label: 'Предикт руху', type: 'toggle', value: true },
      { key: 'silent', label: 'Silent Aim', type: 'toggle', value: true },
    ],
  },
  {
    id: 'fastbow',
    name: 'FastBow',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Прискорена стрільба з лука.',
    settings: [
      { key: 'power', label: 'Заряд', type: 'slider', min: 5, max: 20, step: 1, value: 15 },
    ],
  },
  {
    id: 'autosoup',
    name: 'AutoSoup',
    category: 'Combat',
    enabled: false,
    keybind: null,
    description: 'Автоматично лікується при низькому здоров’ї.',
    settings: [
      { key: 'health', label: 'Поріг HP', type: 'slider', min: 2, max: 18, step: 1, unit: ' HP', value: 12 },
      { key: 'dropBowl', label: 'Викидати миску', type: 'toggle', value: true },
    ],
  },

  // Movement
  {
    id: 'sprint',
    name: 'Sprint',
    category: 'Movement',
    enabled: true,
    keybind: null,
    description: 'Автоматичний біг без утримання Ctrl.',
    settings: [
      { key: 'omni', label: 'У всі боки', type: 'toggle', value: false },
      { key: 'keepSprint', label: 'Не скидати при ударі', type: 'toggle', value: true },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    category: 'Movement',
    enabled: false,
    keybind: 'V',
    description: 'Прискорення пересування персонажа.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Strafe', 'BHop', 'LowHop', 'Ground'], value: 'Strafe' },
      { key: 'speed', label: 'Множник', type: 'slider', min: 1.0, max: 2.5, step: 0.05, unit: 'x', value: 1.25 },
    ],
  },
  {
    id: 'step',
    name: 'Step',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Швидкий підйом на блоки без стрибка.',
    settings: [
      { key: 'height', label: 'Висота', type: 'slider', min: 1.0, max: 2.5, step: 0.5, unit: 'б', value: 1.5 },
    ],
  },
  {
    id: 'spider',
    name: 'Spider',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Можливість підійматися по вертикальних стінах.',
    settings: [
      { key: 'speed', label: 'Швидкість', type: 'slider', min: 0.1, max: 0.6, step: 0.05, value: 0.25 },
    ],
  },
  {
    id: 'fly',
    name: 'Fly',
    category: 'Movement',
    enabled: false,
    keybind: 'F',
    description: 'Вільний політ у повітрі.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Vanilla', 'Glide', 'Jump'], value: 'Glide' },
      { key: 'hSpeed', label: 'Швидкість H', type: 'slider', min: 0.5, max: 4.0, step: 0.1, value: 1.2 },
      { key: 'vSpeed', label: 'Швидкість V', type: 'slider', min: 0.2, max: 2.0, step: 0.1, value: 0.6 },
    ],
  },
  {
    id: 'fastladder',
    name: 'FastLadder',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Швидкий підйом по драбинах і ліанах.',
    settings: [
      { key: 'speed', label: 'Швидкість', type: 'slider', min: 0.15, max: 0.6, step: 0.05, value: 0.3 },
    ],
  },
  {
    id: 'highjump',
    name: 'HighJump',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Збільшує висоту стрибка.',
    settings: [
      { key: 'height', label: 'Сила', type: 'slider', min: 1.2, max: 3.5, step: 0.1, value: 1.8 },
    ],
  },
  {
    id: 'longjump',
    name: 'LongJump',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Довгі стрибки вперед.',
    settings: [
      { key: 'boost', label: 'Прискорення', type: 'slider', min: 1.1, max: 2.5, step: 0.1, value: 1.6 },
    ],
  },
  {
    id: 'jesus',
    name: 'Jesus',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Пересування по поверхні води та лави.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Solid', 'Bounce', 'Dolphin'], value: 'Solid' },
    ],
  },
  {
    id: 'autoparkour',
    name: 'AutoParkour',
    category: 'Movement',
    enabled: false,
    keybind: null,
    description: 'Автоматичний стрибок на краю блока.',
    settings: [
      { key: 'edge', label: 'Відступ', type: 'slider', min: 0.05, max: 0.3, step: 0.05, value: 0.15 },
    ],
  },

  // Render
  {
    id: 'hitfx',
    name: 'HitFX',
    category: 'Render',
    enabled: false,
    keybind: null,
    description: 'Ефекти частинок при ударі по цілі.',
    settings: [
      { key: 'amount', label: 'Кількість', type: 'slider', min: 2, max: 20, step: 1, value: 8 },
      { key: 'style', label: 'Стиль', type: 'mode', options: ['Sparks', 'Stars', 'Hearts'], value: 'Sparks' },
    ],
  },
  {
    id: 'trails',
    name: 'Trails',
    category: 'Render',
    enabled: false,
    keybind: null,
    description: 'Неоновий слід позаду гравця.',
    settings: [
      { key: 'length', label: 'Довжина', type: 'slider', min: 5, max: 40, step: 1, value: 18 },
      { key: 'rainbow', label: 'RGB слід', type: 'toggle', value: false },
    ],
  },
  {
    id: 'chinahat',
    name: 'ChinaHat',
    category: 'Render',
    enabled: false,
    keybind: null,
    description: 'Декоративний конус над головою персонажа.',
    settings: [
      { key: 'radius', label: 'Радіус', type: 'slider', min: 0.4, max: 1.0, step: 0.05, value: 0.65 },
      { key: 'alpha', label: 'Прозорість', type: 'slider', min: 0.2, max: 1.0, step: 0.05, value: 0.6 },
    ],
  },
  {
    id: 'skyfall',
    name: 'SkyFall',
    category: 'Render',
    enabled: false,
    keybind: null,
    description: 'Візуальний ефект падіння світла або снігу з неба.',
    settings: [
      { key: 'density', label: 'Щільність', type: 'slider', min: 10, max: 100, step: 5, value: 45 },
    ],
  },
  {
    id: 'sky',
    name: 'Sky',
    category: 'Render',
    enabled: true,
    keybind: null,
    description: 'Кастомний колір та час доби на небі.',
    settings: [
      { key: 'time', label: 'Час доби', type: 'mode', options: ['Night', 'Sunset', 'Dawn', 'Day'], value: 'Night' },
      { key: 'fog', label: 'Туман', type: 'toggle', value: true },
    ],
  },
  {
    id: 'jumpring',
    name: 'JumpRing',
    category: 'Render',
    enabled: false,
    keybind: null,
    description: 'Кільця хвиль на землі при кожному стрибку.',
    settings: [
      { key: 'size', label: 'Розмір', type: 'slider', min: 0.8, max: 3.0, step: 0.1, value: 1.6 },
    ],
  },
  {
    id: 'hud',
    name: 'HUD',
    category: 'Render',
    enabled: true,
    keybind: null,
    description: 'Показує логотип, координати та список активних модулів.',
    settings: [
      { key: 'watermark', label: 'Watermark', type: 'toggle', value: true },
      { key: 'arrayList', label: 'ArrayList', type: 'toggle', value: true },
      { key: 'coords', label: 'Координати', type: 'toggle', value: true },
    ],
  },
  {
    id: 'clientcolor',
    name: 'ClientColor',
    category: 'Render',
    enabled: true,
    keybind: null,
    description: 'Головний акцентний колір інтерфейсу клієнта.',
    settings: [
      { key: 'rgbSpeed', label: 'Швидкість RGB', type: 'slider', min: 1, max: 10, step: 1, value: 4 },
    ],
  },
  {
    id: 'fullbright',
    name: 'Fullbright',
    category: 'Render',
    enabled: false,
    keybind: 'B',
    description: 'Максимальна яскравість у темних печерах та вночі.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Gamma', 'NightVision'], value: 'Gamma' },
    ],
  },
  {
    id: 'esp',
    name: 'ESP',
    category: 'Render',
    enabled: false,
    keybind: 'X',
    description: 'Підсвічування рамок та здоров’я сутностей.',
    settings: [
      { key: 'box', label: '2D Box', type: 'toggle', value: true },
      { key: 'health', label: 'HP Bar', type: 'toggle', value: true },
      { key: 'nametags', label: 'NameTags', type: 'toggle', value: true },
      { key: 'tracers', label: 'Tracers', type: 'toggle', value: false },
    ],
  },

  // Player — Column 1
  {
    id: 'nofall',
    name: 'NoFall',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Зменшує або прибирає шкоду від падіння.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Packet', 'Ground', 'Catch'], value: 'Packet' },
    ],
  },
  {
    id: 'antifire',
    name: 'AntiFire',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Захист від візуального ефекту та тривалості вогню.',
    settings: [
      { key: 'hideOverlay', label: 'Сховати вогонь', type: 'toggle', value: true },
    ],
  },
  {
    id: 'velocity',
    name: 'Velocity',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Налаштування відкидання при отриманні шкоди.',
    settings: [
      { key: 'horizontal', label: 'Horizontal', type: 'slider', min: 0, max: 100, step: 5, unit: '%', value: 0 },
      { key: 'vertical', label: 'Vertical', type: 'slider', min: 0, max: 100, step: 5, unit: '%', value: 100 },
    ],
  },
  {
    id: 'fastconsume',
    name: 'FastConsume',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Прискорює використання їжі та зілля.',
    settings: [
      { key: 'speed', label: 'Швидкість', type: 'slider', min: 1.0, max: 3.0, step: 0.2, unit: 'x', value: 1.8 },
    ],
  },
  {
    id: 'instantpickup',
    name: 'InstantPickUp',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Миттєво підбирає дроп поруч.',
    settings: [
      { key: 'filterTrash', label: 'Фільтр сміття', type: 'toggle', value: false },
    ],
  },
  {
    id: 'invmove',
    name: 'InvMove',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Дозволяє рухатися з відкритим інвентарем.',
    settings: [
      { key: 'allowJump', label: 'Стрибки', type: 'toggle', value: true },
      { key: 'allowSprint', label: 'Біг', type: 'toggle', value: false },
    ],
  },
  {
    id: 'anticactus',
    name: 'AntiCactus',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Захист від шкоди кактусів.',
    settings: [
      { key: 'active', label: 'Твердий хітбокс', type: 'toggle', value: true },
    ],
  },
  {
    id: 'teleport',
    name: 'Teleport',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Коротке переміщення на вибраний блок.',
    settings: [
      { key: 'range', label: 'Дистанція', type: 'slider', min: 3, max: 20, step: 1, unit: 'б', value: 8 },
    ],
  },
  {
    id: 'autoarmor',
    name: 'AutoArmor',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Автоматично одягає найкращу броню з інвентаря.',
    settings: [
      { key: 'delay', label: 'Затримка', type: 'slider', min: 20, max: 400, step: 10, unit: 'мс', value: 120 },
      { key: 'openInv', label: 'Тільки в інв.', type: 'toggle', value: true },
    ],
  },
  {
    id: 'potionsaver',
    name: 'PotionSaver',
    category: 'Player',
    column: 1,
    enabled: false,
    keybind: null,
    description: 'Економить час дії ефектів, коли гравець стоїть.',
    settings: [
      { key: 'onlyGood', label: 'Тільки бафи', type: 'toggle', value: true },
    ],
  },

  // Player — Column 2
  {
    id: 'tower',
    name: 'Tower',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Швидке будівництво стовпа під собою.',
    settings: [
      { key: 'mode', label: 'Режим', type: 'mode', options: ['Jump', 'Motion', 'Fast'], value: 'Jump' },
    ],
  },
  {
    id: 'cheststealer',
    name: 'ChestStealer',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Автоматично забирає речі зі скринь.',
    settings: [
      { key: 'delay', label: 'Затримка', type: 'slider', min: 10, max: 300, step: 10, unit: 'мс', value: 80 },
      { key: 'autoClose', label: 'Закривати скриню', type: 'toggle', value: true },
    ],
  },
  {
    id: 'minebot',
    name: 'MineBot',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Допомога в автоматичному копанні блоків.',
    settings: [
      { key: 'radius', label: 'Радіус', type: 'slider', min: 2, max: 5, step: 1, unit: 'б', value: 4 },
    ],
  },
  {
    id: 'chestaura',
    name: 'ChestAura',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Автоматично відкриває скрині поруч.',
    settings: [
      { key: 'range', label: 'Радіус', type: 'slider', min: 2.0, max: 5.0, step: 0.2, unit: 'б', value: 3.6 },
    ],
  },
  {
    id: 'timer',
    name: 'Timer',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Змінює швидкість ігрового тику.',
    settings: [
      { key: 'speed', label: 'Швидкість', type: 'slider', min: 0.5, max: 2.5, step: 0.05, unit: 'x', value: 1.0 },
    ],
  },
  {
    id: 'nofairplace',
    name: 'NoAirPlace',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Забороняє випадкове встановлення блоків у повітрі.',
    settings: [
      { key: 'strict', label: 'Strict check', type: 'toggle', value: true },
    ],
  },
  {
    id: 'autorespawn',
    name: 'AutoRespawn',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Миттєво відроджує персонажа після смерті.',
    settings: [
      { key: 'delay', label: 'Затримка', type: 'slider', min: 0, max: 1000, step: 50, unit: 'мс', value: 150 },
    ],
  },
  {
    id: 'fastbreak',
    name: 'FastBreak',
    category: 'Player',
    column: 2,
    enabled: false,
    keybind: null,
    description: 'Прискорює руйнування блоків.',
    settings: [
      { key: 'speed', label: 'Множник', type: 'slider', min: 1.0, max: 2.0, step: 0.05, unit: 'x', value: 1.25 },
    ],
  },
];
