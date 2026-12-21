import React, { useMemo, useState } from 'react';
import { X, Compass, ArrowUpRight, GitCompare } from 'lucide-react';
import type { FlashlightItem } from '../types/flashlight';
import {
  findRecommendedLights,
  formatBattery,
  formatCri,
  formatLumens,
  formatThrow,
  formatWeight,
  formatYen,
  type FinderBatteryPref,
  type FinderBudget,
  type FinderCriPref,
  type FinderUse,
} from '../lib/flashlight';

interface LightFinderModalProps {
  items: FlashlightItem[];
  onClose: () => void;
  onCompareSelected: (ids: string[]) => void;
}

const USE_OPTIONS: { value: FinderUse; label: string; desc: string }[] = [
  { value: 'edc', label: 'EDC・日常携行', desc: 'ポケットサイズ・軽量・ムーンライト' },
  { value: 'disaster', label: '防災・停電備蓄', desc: '単3乾電池対応・定電流・高防水' },
  { value: 'camp', label: 'キャンプ・夜釣り', desc: '高演色・L字ヘッドランプ・自立/固定' },
  { value: 'work', label: '点検・作業', desc: 'マグネットテール・CRI90+・定電流' },
  { value: 'throw', label: '遠距離照射', desc: '照射距離300m+・21700高出力' },
];

const BATTERY_OPTIONS: { value: FinderBatteryPref; label: string }[] = [
  { value: 'any', label: 'こだわりなし' },
  { value: 'aa_required', label: '単3乾電池対応必須' },
  { value: 'liion_18650_21700', label: '18650 / 21700充電池' },
];

const CRI_OPTIONS: { value: FinderCriPref; label: string }[] = [
  { value: 'high_cri', label: '高演色 (CRI90+) 優先' },
  { value: 'output', label: '明るさ・効率優先' },
  { value: 'any', label: 'こだわらない' },
];

const BUDGET_OPTIONS: { value: FinderBudget; label: string }[] = [
  { value: 5000, label: '〜¥5,000' },
  { value: 10000, label: '〜¥10,000' },
  { value: 20000, label: '〜¥20,000' },
  { value: 999999, label: '上限なし' },
];

export const LightFinderModal: React.FC<LightFinderModalProps> = ({
  items,
  onClose,
  onCompareSelected,
}) => {
  const [primaryUse, setPrimaryUse] = useState<FinderUse>('edc');
  const [batteryPref, setBatteryPref] = useState<FinderBatteryPref>('any');
  const [criPref, setCriPref] = useState<FinderCriPref>('high_cri');
  const [budget, setBudget] = useState<FinderBudget>(10000);

  const results = useMemo(
    () =>
      findRecommendedLights(items, {
        primaryUse,
        batteryPref,
        criPref,
        budget,
      }),
    [items, primaryUse, batteryPref, criPref, budget]
  );

  const handleCompareTop3 = () => {
    const ids = results.map((r) => r.item.id);
    if (ids.length > 0) {
      onCompareSelected(ids);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="用途・電池規格 診断モーダル"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-sm border border-slate-300 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-sky-700 text-white">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                用途・電池規格 診断 (Light Finder)
              </h2>
              <p className="text-[11px] text-slate-500">
                電池規格・CRI・ドライバ・照射距離・予算の条件一致でTop-3を抽出
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="閉じる"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-auto p-5 space-y-6">
          {/* Step 1: Primary Use */}
          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              1. メイン用途を選択
            </div>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {USE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPrimaryUse(opt.value)}
                  className={`rounded-sm border p-2.5 text-left transition-colors cursor-pointer ${
                    primaryUse === opt.value
                      ? 'border-sky-700 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-1 text-[10px] leading-snug text-slate-500">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2, 3, 4 */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">2. 電池規格の希望</div>
              <div className="flex flex-col gap-1.5">
                {BATTERY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBatteryPref(opt.value)}
                    className={`rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                      batteryPref === opt.value
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">3. 演色性 (CRI) の優先度</div>
              <div className="flex flex-col gap-1.5">
                {CRI_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCriPref(opt.value)}
                    className={`rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                      criPref === opt.value
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">4. 予算上限（目安）</div>
              <div className="grid grid-cols-2 gap-1.5">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBudget(opt.value)}
                    className={`rounded-sm border px-3 py-2 text-center font-mono text-xs font-medium transition-colors cursor-pointer ${
                      budget === opt.value
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="border-t border-slate-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  条件一致 Top-3 候補
                </h3>
                <p className="text-[11px] text-slate-500">
                  指定条件に該当する候補が少ない場合は予算・電池制約を緩和して近いモデルを表示します
                </p>
              </div>
              <button
                type="button"
                onClick={handleCompareTop3}
                className="inline-flex items-center gap-1.5 rounded-sm bg-sky-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-800 transition-colors cursor-pointer"
              >
                <GitCompare className="h-3.5 w-3.5" />
                この3台を横並び比較する
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {results.map((res, index) => (
                <div
                  key={res.item.id}
                  className="flex flex-col justify-between rounded-sm border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-xs bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        MATCH #{index + 1}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {formatYen(res.item.price_jpy_est)}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-[11px] font-semibold text-sky-700">
                      {res.item.brand}
                    </div>
                    <div className="text-sm font-bold text-slate-900">{res.item.name}</div>

                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-700">
                      <div className="rounded-xs bg-white border border-slate-200 px-2 py-1">
                        {formatLumens(res.item.max_lumens)} / {formatThrow(res.item.throw_m)}
                      </div>
                      <div className="rounded-xs bg-white border border-slate-200 px-2 py-1">
                        {formatCri(res.item.cri)} / {formatBattery(res.item)}
                      </div>
                    </div>

                    <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                      {res.reasons.map((reason) => (
                        <li key={reason} className="flex items-start gap-1.5">
                          <span className="text-sky-700 font-bold">✓</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-2.5 text-[11px]">
                    <span className="font-mono text-slate-500">
                      {formatWeight(res.item.weight_g)} ・ {res.item.ip_rating}
                    </span>
                    <a
                      href={`/items/${res.item.id}/`}
                      className="inline-flex items-center gap-0.5 font-bold text-sky-700 hover:underline"
                    >
                      詳細を見る
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
