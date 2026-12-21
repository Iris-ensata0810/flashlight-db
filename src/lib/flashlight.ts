import type {
  BatteryType,
  DriverType,
  FlashlightItem,
  FormFactor,
  PresetId,
  SortKey,
  SwitchType,
  UiType,
} from '../types/flashlight';

export function formatYen(value: number): string {
  return `¥${value.toLocaleString('ja-JP')}`;
}

export function formatLumens(value: number): string {
  return `${value.toLocaleString('ja-JP')} lm`;
}

export function formatThrow(value: number): string {
  return `${value.toLocaleString('ja-JP')} m`;
}

export function formatCri(value: number): string {
  return value >= 90 ? `CRI ${value}+` : `CRI ${value}`;
}

export function formatWeight(value: number): string {
  return `${value} g`;
}

export function formatLength(value: number): string {
  return `${value} mm`;
}

export function formatBattery(item: FlashlightItem): string {
  if (item.battery_count && item.battery_count > 1) {
    return `${item.battery_type} ×${item.battery_count}`;
  }
  return item.battery_type;
}

export interface PresetDefinition {
  id: PresetId;
  title: string;
  subtitle: string;
  ruleText: string;
  predicate: (item: FlashlightItem) => boolean;
}

export const OBJECTIVE_PRESETS: PresetDefinition[] = [
  {
    id: 'high-cri',
    title: '高演色(CRI90+)・自然光',
    subtitle: 'Nichia 519A等の自然な色再現・点検/キャンプ向け',
    ruleText: '抽出条件: cri >= 90',
    predicate: (item) => item.cri >= 90,
  },
  {
    id: 'aa-14500',
    title: '単3 / 14500兼用・防災EDC',
    subtitle: 'コンビニ調達できる乾電池対応・超小型リチウム兼用',
    ruleText: '抽出条件: battery_type に「単3」または「14500」を含む',
    predicate: (item) =>
      item.battery_type.includes('単3') || item.battery_type.includes('14500'),
  },
  {
    id: '21700-throw',
    title: '21700・長距離/高出力',
    subtitle: '大容量21700セルまたはANSI照射距離300m以上の遠距離機',
    ruleText: '抽出条件: battery_type === "21700" または throw_m >= 300',
    predicate: (item) => item.battery_type === '21700' || item.throw_m >= 300,
  },
  {
    id: 'usbc-ip68',
    title: 'USB-C直充電・IP68防水',
    subtitle: '充電器不要のUSB-C内蔵かつ防塵・水没対応IP68',
    ruleText: '抽出条件: usb_c_charging === true かつ ip_rating === "IP68"',
    predicate: (item) => item.usb_c_charging && item.ip_rating === 'IP68',
  },
];

export interface FilterState {
  query: string;
  preset: PresetId | null;
  batteryType: BatteryType | 'all';
  driverType: DriverType | 'all';
  uiType: UiType | 'all';
  switchType: SwitchType | 'all';
  formFactor: FormFactor | 'all';
  brand: string;
  highCriOnly: boolean;
  usbCOnly: boolean;
  magneticOnly: boolean;
  maxPrice: number | null;
  sortBy: SortKey;
}

export const INITIAL_FILTERS: FilterState = {
  query: '',
  preset: null,
  batteryType: 'all',
  driverType: 'all',
  uiType: 'all',
  switchType: 'all',
  formFactor: 'all',
  brand: 'all',
  highCriOnly: false,
  usbCOnly: false,
  magneticOnly: false,
  maxPrice: null,
  sortBy: 'price_asc',
};

export function filterAndSortItems(
  items: FlashlightItem[],
  filters: FilterState
): FlashlightItem[] {
  const q = filters.query.trim().toLowerCase();
  const activePreset = filters.preset
    ? OBJECTIVE_PRESETS.find((p) => p.id === filters.preset)
    : null;

  const filtered = items.filter((item) => {
    if (activePreset && !activePreset.predicate(item)) return false;
    if (filters.batteryType !== 'all' && item.battery_type !== filters.batteryType) return false;
    if (filters.driverType !== 'all' && item.driver_type !== filters.driverType) return false;
    if (filters.uiType !== 'all' && item.ui_type !== filters.uiType) return false;
    if (filters.switchType !== 'all' && item.switch_type !== filters.switchType) return false;
    if (filters.formFactor !== 'all' && item.form_factor !== filters.formFactor) return false;
    if (filters.brand !== 'all' && item.brand !== filters.brand) return false;
    if (filters.highCriOnly && item.cri < 90) return false;
    if (filters.usbCOnly && !item.usb_c_charging) return false;
    if (filters.magneticOnly && !item.features.magnetic_tailcap) return false;
    if (filters.maxPrice !== null && item.price_jpy_est > filters.maxPrice) return false;

    if (q) {
      const haystack = [
        item.brand,
        item.name,
        item.led_emitter,
        item.cct_k,
        item.battery_type,
        item.driver_type,
        item.ui_type,
        item.switch_type,
        item.ip_rating,
        ...item.official_use,
        ...item.community_use,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'price_asc':
        return a.price_jpy_est - b.price_jpy_est;
      case 'price_desc':
        return b.price_jpy_est - a.price_jpy_est;
      case 'lumens_desc':
        return b.max_lumens - a.max_lumens;
      case 'throw_desc':
        return b.throw_m - a.throw_m;
      case 'weight_asc':
        return a.weight_g - b.weight_g;
      case 'cri_desc':
        return b.cri - a.cri || a.price_jpy_est - b.price_jpy_est;
      default:
        return 0;
    }
  });

  return sorted;
}

export type FinderUse =
  | 'edc'
  | 'disaster'
  | 'camp'
  | 'work'
  | 'throw';

export type FinderBatteryPref = 'aa_required' | 'liion_18650_21700' | 'any';

export type FinderCriPref = 'high_cri' | 'output' | 'any';

export type FinderBudget = 5000 | 10000 | 20000 | 999999;

export interface FinderQuery {
  primaryUse: FinderUse;
  batteryPref: FinderBatteryPref;
  criPref: FinderCriPref;
  budget: FinderBudget;
}

export interface FinderResult {
  item: FlashlightItem;
  matchPoints: number;
  reasons: string[];
}

export function findRecommendedLights(
  items: FlashlightItem[],
  query: FinderQuery
): FinderResult[] {
  let pool = items.filter((item) => item.price_jpy_est <= query.budget);

  if (query.batteryPref === 'aa_required') {
    const aaPool = pool.filter((item) => item.battery_type.includes('単3'));
    if (aaPool.length > 0) pool = aaPool;
  } else if (query.batteryPref === 'liion_18650_21700') {
    const liPool = pool.filter(
      (item) => item.battery_type === '18650' || item.battery_type === '21700'
    );
    if (liPool.length > 0) pool = liPool;
  }

  if (pool.length === 0) {
    pool = [...items];
  }

  const scored: FinderResult[] = pool.map((item) => {
    let points = 0;
    const reasons: string[] = [];

    // Primary use objective rules
    if (query.primaryUse === 'edc') {
      if (item.form_factor === 'ハンディEDC') {
        points += 30;
        reasons.push('EDC向けコンパクト筐体');
      }
      if (item.weight_g <= 75) {
        points += 20;
        reasons.push(`軽量 ${item.weight_g}g`);
      }
      if (item.length_mm <= 115) {
        points += 15;
        reasons.push(`全長 ${item.length_mm}mm`);
      }
      if (item.features.pocket_clip) {
        points += 10;
      }
      if (item.features.moonlight_mode) {
        points += 10;
        reasons.push('ムーンライト対応');
      }
    } else if (query.primaryUse === 'disaster') {
      if (item.battery_type.includes('単3')) {
        points += 35;
        reasons.push(`乾電池対応 (${item.battery_type})`);
      }
      if (item.driver_type === '定電流/Buck・Boost') {
        points += 25;
        reasons.push('定電流ドライバで長時間安定点灯');
      }
      if (item.usb_c_charging) {
        points += 15;
        reasons.push('USB-C直充電対応');
      }
      if (item.ip_rating === 'IP68' || item.ip_rating === 'IPX8') {
        points += 10;
        reasons.push(`防水 ${item.ip_rating}`);
      }
      if (item.features.tailstand) {
        points += 10;
        reasons.push('テールスタンドで簡易ランタン化');
      }
    } else if (query.primaryUse === 'camp') {
      if (item.form_factor === 'L字・ヘッドランプ') {
        points += 25;
        reasons.push('ハンズフリー運用可');
      }
      if (item.cri >= 90) {
        points += 25;
        reasons.push(`高演色 CRI ${item.cri}+`);
      }
      if (item.features.moonlight_mode) {
        points += 15;
        reasons.push('テント内で眩しくないムーンライト');
      }
      if (item.features.magnetic_tailcap || item.features.tailstand) {
        points += 15;
        reasons.push('固定・自立設置に対応');
      }
      if (item.usb_c_charging) {
        points += 10;
      }
    } else if (query.primaryUse === 'work') {
      if (item.features.magnetic_tailcap) {
        points += 30;
        reasons.push('マグネットテールで金属面固定');
      }
      if (item.cri >= 90) {
        points += 25;
        reasons.push(`配線・色判別に有利な CRI ${item.cri}+`);
      }
      if (item.driver_type === '定電流/Buck・Boost') {
        points += 20;
        reasons.push('定電流ドライバで照度低下が少ない');
      }
      if (item.form_factor === 'L字・ヘッドランプ') {
        points += 15;
        reasons.push('L字/ヘッドランプで両手作業可');
      }
    } else if (query.primaryUse === 'throw') {
      if (item.throw_m >= 300) {
        points += 40;
        reasons.push(`長距離照射 ${item.throw_m}m`);
      } else if (item.throw_m >= 200) {
        points += 20;
        reasons.push(`照射距離 ${item.throw_m}m`);
      }
      if (item.max_lumens >= 2000) {
        points += 20;
        reasons.push(`高出力 ${item.max_lumens.toLocaleString('ja-JP')}lm`);
      }
      if (item.battery_type === '21700') {
        points += 15;
        reasons.push('大容量21700セル対応');
      }
      if (item.driver_type === '定電流/Buck・Boost') {
        points += 10;
      }
    }

    // Battery preference bonus
    if (query.batteryPref === 'aa_required' && item.battery_type.includes('単3')) {
      points += 20;
    } else if (
      query.batteryPref === 'liion_18650_21700' &&
      (item.battery_type === '18650' || item.battery_type === '21700')
    ) {
      points += 15;
      reasons.push(`高容量 ${item.battery_type}`);
    }

    // CRI preference bonus
    if (query.criPref === 'high_cri') {
      if (item.cri >= 90) {
        points += 25;
        if (!reasons.some((r) => r.includes('CRI'))) {
          reasons.push(`高演色 CRI ${item.cri}+ (${item.led_emitter})`);
        }
      }
    } else if (query.criPref === 'output') {
      if (item.max_lumens >= 1500) {
        points += 20;
        if (!reasons.some((r) => r.includes('lm'))) {
          reasons.push(`高出力 ${item.max_lumens.toLocaleString('ja-JP')}lm`);
        }
      }
    }

    // Budget compliance bonus (in case fallback pool was used)
    if (item.price_jpy_est <= query.budget) {
      points += 10;
    }

    return {
      item,
      matchPoints: points,
      reasons: reasons.slice(0, 4),
    };
  });

  scored.sort(
    (a, b) =>
      b.matchPoints - a.matchPoints || a.item.price_jpy_est - b.item.price_jpy_est
  );

  return scored.slice(0, 3);
}
