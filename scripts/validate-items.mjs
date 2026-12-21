import fs from 'node:fs';
import path from 'node:path';

const filePath = path.resolve(process.cwd(), 'src/data/items.json');
const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const VALID_BATTERIES = new Set([
  '18650',
  '21700',
  '14500/単3',
  '14500',
  '単3',
  '16340',
  'CR123A',
  '内蔵リチウム',
]);
const VALID_SWITCHES = new Set(['テール', 'サイド', 'デュアル', 'ロータリー']);
const VALID_DRIVERS = new Set(['定電流/Buck・Boost', 'FET/ダイレクト', '非公表']);
const VALID_UIS = new Set(['シンプル段階', 'Anduril 2', 'タクティカル']);
const VALID_FORM_FACTORS = new Set([
  'ハンディEDC',
  'L字・ヘッドランプ',
  'タクティカル・遠距離',
  '高出力マルチセル',
]);

const FORBIDDEN_FIELDS = ['stars', 'star_rating', 'rating', 'score', 'rank'];

const seenIds = new Set();
const errors = [];

for (const [idx, item] of items.entries()) {
  const prefix = `[#${idx} ${item.id || 'NO_ID'}]`;
  if (!item.id || typeof item.id !== 'string') errors.push(`${prefix} missing id`);
  if (seenIds.has(item.id)) errors.push(`${prefix} duplicate id`);
  seenIds.add(item.id);

  for (const field of FORBIDDEN_FIELDS) {
    if (field in item) errors.push(`${prefix} forbidden subjective field "${field}" present`);
  }

  if (!item.brand || !item.name) errors.push(`${prefix} missing brand or name`);
  if (!VALID_FORM_FACTORS.has(item.form_factor)) {
    errors.push(`${prefix} invalid form_factor: ${item.form_factor}`);
  }
  if (!item.led_emitter) errors.push(`${prefix} missing led_emitter`);
  if (typeof item.cri !== 'number' || item.cri < 50 || item.cri > 100) {
    errors.push(`${prefix} invalid cri: ${item.cri}`);
  }
  if (!item.cct_k) errors.push(`${prefix} missing cct_k`);
  if (typeof item.max_lumens !== 'number' || item.max_lumens <= 0) {
    errors.push(`${prefix} invalid max_lumens`);
  }
  if (typeof item.throw_m !== 'number' || item.throw_m <= 0) {
    errors.push(`${prefix} invalid throw_m`);
  }
  if (!VALID_BATTERIES.has(item.battery_type)) {
    errors.push(`${prefix} invalid battery_type: ${item.battery_type}`);
  }
  if (typeof item.usb_c_charging !== 'boolean') {
    errors.push(`${prefix} invalid usb_c_charging`);
  }
  if (!VALID_SWITCHES.has(item.switch_type)) {
    errors.push(`${prefix} invalid switch_type: ${item.switch_type}`);
  }
  if (!item.ip_rating) errors.push(`${prefix} missing ip_rating`);
  if (typeof item.weight_g !== 'number' || item.weight_g <= 0) {
    errors.push(`${prefix} invalid weight_g`);
  }
  if (typeof item.length_mm !== 'number' || item.length_mm <= 0) {
    errors.push(`${prefix} invalid length_mm`);
  }
  if (!VALID_DRIVERS.has(item.driver_type)) {
    errors.push(`${prefix} invalid driver_type: ${item.driver_type}`);
  }
  if (!VALID_UIS.has(item.ui_type)) {
    errors.push(`${prefix} invalid ui_type: ${item.ui_type}`);
  }
  if (typeof item.price_jpy_est !== 'number' || item.price_jpy_est <= 0) {
    errors.push(`${prefix} invalid price_jpy_est`);
  }
  if (!item.last_verified) errors.push(`${prefix} missing last_verified`);
  if (!Array.isArray(item.official_use) || item.official_use.length === 0) {
    errors.push(`${prefix} empty official_use`);
  }
  if (!Array.isArray(item.community_use)) errors.push(`${prefix} missing community_use array`);
  if (!Array.isArray(item.pros) || item.pros.length === 0) errors.push(`${prefix} empty pros`);
  if (!Array.isArray(item.cons) || item.cons.length === 0) errors.push(`${prefix} empty cons`);
  if (!Array.isArray(item.field_notes) || item.field_notes.length === 0) {
    errors.push(`${prefix} empty field_notes`);
  }
  if (!Array.isArray(item.sources) || item.sources.length === 0) {
    errors.push(`${prefix} empty sources`);
  }
}

if (errors.length > 0) {
  console.error('Validation failed:');
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

const byBattery = {};
const byDriver = {};
let highCriCount = 0;
for (const item of items) {
  byBattery[item.battery_type] = (byBattery[item.battery_type] || 0) + 1;
  byDriver[item.driver_type] = (byDriver[item.driver_type] || 0) + 1;
  if (item.cri >= 90) highCriCount += 1;
}

console.log(`Validated ${items.length} flashlight items successfully.`);
console.log('High CRI (90+):', highCriCount);
console.log('By battery_type:', byBattery);
console.log('By driver_type:', byDriver);
