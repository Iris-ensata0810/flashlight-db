export type BatteryType =
  | '18650'
  | '21700'
  | '14500/単3'
  | '14500'
  | '単3'
  | '単4'
  | '16340'
  | 'CR123A'
  | '内蔵リチウム';

export type SwitchType = 'テール' | 'サイド' | 'デュアル' | 'ロータリー';

export type DriverType = '定電流/Buck・Boost' | 'FET/ダイレクト' | '非公表';

export type UiType = 'シンプル段階' | 'Anduril 2' | 'タクティカル';

export type FormFactor =
  | 'ハンディEDC'
  | 'L字・ヘッドランプ'
  | 'タクティカル・遠距離'
  | '高出力マルチセル';

export type VerificationStatus = '公式' | '販売店' | '推定' | '不明';

export interface PracticalFeatures {
  magnetic_tailcap: boolean;
  tailstand: boolean;
  moonlight_mode: boolean;
  lockout: boolean;
  pocket_clip: boolean;
  replaceable_cell: boolean;
}

export interface FieldNote {
  source_type: string;
  topic: string;
  summary: string;
  url?: string;
}

export interface SourceRef {
  type: string;
  label: string;
  url?: string;
}

export interface FlashlightItem {
  id: string;
  brand: string;
  name: string;
  form_factor: FormFactor;
  led_emitter: string;
  cri: number | null;
  cct_k: string;
  max_lumens: number | null;
  throw_m: number | null;
  battery_type: BatteryType;
  battery_count?: number;
  usb_c_charging: boolean;
  charging_note?: string;
  switch_type: SwitchType;
  ip_rating: string;
  weight_g: number;
  weight_note?: string;
  length_mm: number;
  driver_type: DriverType;
  ui_type: UiType;
  price_jpy_est: number;
  is_discontinued?: boolean;
  verification_status: VerificationStatus;
  official_use: string[];
  community_use: string[];
  features: PracticalFeatures;
  battery_notes: string;
  spec_note?: string;
  pros: string[];
  cons: string[];
  field_notes: FieldNote[];
  sources: SourceRef[];
  last_verified: string | null;
  affiliate_links: {
    official?: string;
    amazon?: string;
    rakuten?: string;
  };
}

export const FEATURE_LABELS: Record<keyof PracticalFeatures, string> = {
  magnetic_tailcap: 'マグネットテール',
  tailstand: 'テールスタンド可',
  moonlight_mode: 'ムーンライト(1lm以下)',
  lockout: 'ロックアウト機能',
  pocket_clip: 'ポケットクリップ',
  replaceable_cell: '電池交換可',
};

export const BATTERY_TYPES: BatteryType[] = [
  '18650',
  '21700',
  '14500/単3',
  '14500',
  '単3',
  '単4',
  '16340',
  'CR123A',
  '内蔵リチウム',
];

export const DRIVER_TYPES: DriverType[] = [
  '定電流/Buck・Boost',
  'FET/ダイレクト',
  '非公表',
];

export const UI_TYPES: UiType[] = ['シンプル段階', 'Anduril 2', 'タクティカル'];

export const SWITCH_TYPES: SwitchType[] = ['テール', 'サイド', 'デュアル', 'ロータリー'];

export const FORM_FACTORS: FormFactor[] = [
  'ハンディEDC',
  'L字・ヘッドランプ',
  'タクティカル・遠距離',
  '高出力マルチセル',
];

export type PresetId = 'high-cri' | 'aa-14500' | '21700-throw' | 'usbc-ip68';

export type SortKey =
  | 'price_asc'
  | 'price_desc'
  | 'lumens_desc'
  | 'throw_desc'
  | 'weight_asc'
  | 'cri_desc';
