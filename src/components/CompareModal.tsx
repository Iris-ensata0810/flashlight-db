import React from 'react';
import { X, Trash2, ArrowUpRight, Check, Minus } from 'lucide-react';
import { FEATURE_LABELS, type FlashlightItem, type PracticalFeatures } from '../types/flashlight';
import {
  formatBattery,
  formatCri,
  formatLength,
  formatLumens,
  formatThrow,
  formatVerificationBadge,
  formatWeight,
  formatYen,
} from '../lib/flashlight';

interface CompareModalProps {
  items: FlashlightItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

const featureKeys = Object.keys(FEATURE_LABELS) as (keyof PracticalFeatures)[];

export const CompareModal: React.FC<CompareModalProps> = ({
  items,
  onClose,
  onRemove,
}) => {
  if (items.length === 0) return null;

  const lumenVals = items.map((i) => i.max_lumens).filter((v): v is number => v !== null);
  const throwVals = items.map((i) => i.throw_m).filter((v): v is number => v !== null);
  const maxLumens = lumenVals.length > 0 ? Math.max(...lumenVals) : null;
  const maxThrow = throwVals.length > 0 ? Math.max(...throwVals) : null;
  const minWeight = Math.min(...items.map((i) => i.weight_g));
  const minPrice = Math.min(...items.map((i) => i.price_jpy_est));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="横並びスペック比較"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-6xl flex-col rounded-sm border border-slate-300 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              横並びスペック比較（{items.length} / 4モデル）
            </h2>
            <p className="text-[11px] text-slate-500">
              ハイライトは比較候補内の最大出力・最大照射距離・最軽量・最安値
            </p>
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

        <div className="overflow-auto p-4 sm:p-5">
          <table className="w-full min-w-[680px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-36 bg-slate-50 p-3 text-left font-semibold text-slate-500 align-top">
                  比較項目
                </th>
                {items.map((item) => (
                  <th
                    key={item.id}
                    className="p-3 text-left align-top border-l border-slate-200 bg-white"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-sky-700">
                            {item.brand}
                          </span>
                          <span
                            className={`rounded-xs px-1.5 py-0.2 text-[10px] font-semibold ${formatVerificationBadge(item.verification_status).className}`}
                          >
                            {formatVerificationBadge(item.verification_status).label}
                          </span>
                          {item.is_discontinued && (
                            <span className="rounded-xs bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[10px] font-semibold text-rose-700">
                              販売終了
                            </span>
                          )}
                        </div>
                        <a
                          href={`/items/${item.id}/`}
                          className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-slate-900 hover:text-sky-700"
                        >
                          {item.name}
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="rounded-xs p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="比較から外す"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">参考価格</td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className={`border-l border-slate-200 p-3 font-mono font-bold ${
                      item.price_jpy_est === minPrice && items.length > 1
                        ? 'bg-emerald-50/70 text-emerald-800'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatYen(item.price_jpy_est)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">LEDエミッタ</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3 font-mono text-slate-800">
                    {item.led_emitter}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">CRI / 色温度(CCT)</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3">
                    <span
                      className={`inline-block rounded-xs px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                        (item.cri ?? 0) >= 90
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {formatCri(item.cri)}
                    </span>
                    <div className="mt-1 font-mono text-[11px] text-slate-600">{item.cct_k}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">最大出力 (ANSI)</td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className={`border-l border-slate-200 p-3 font-mono font-bold ${
                      maxLumens !== null && item.max_lumens === maxLumens && items.length > 1
                        ? 'bg-sky-50/70 text-sky-900'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatLumens(item.max_lumens)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">照射距離 (ANSI FL1)</td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className={`border-l border-slate-200 p-3 font-mono font-bold ${
                      maxThrow !== null && item.throw_m === maxThrow && items.length > 1
                        ? 'bg-sky-50/70 text-sky-900'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatThrow(item.throw_m)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">電池規格</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3 font-mono font-semibold text-slate-900">
                    {formatBattery(item)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">USB-C直充電</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3">
                    {item.usb_c_charging ? (
                      <span className="inline-flex items-center gap-1 rounded-xs bg-sky-50 border border-sky-200 px-1.5 py-0.5 text-[11px] font-bold text-sky-800">
                        <Check className="h-3 w-3" /> 対応
                      </span>
                    ) : (
                      <span className="text-slate-500">非対応</span>
                    )}
                    {item.charging_note && (
                      <div className="mt-1 text-[11px] text-slate-500">{item.charging_note}</div>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">ドライバ制御</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3">
                    <span
                      className={`inline-block rounded-xs px-1.5 py-0.5 text-[11px] font-medium ${
                        item.driver_type === '定電流/Buck・Boost'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : item.driver_type === 'FET/ダイレクト'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.driver_type}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">UI / スイッチ</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3 text-slate-800">
                    <div className="font-semibold">{item.ui_type}</div>
                    <div className="text-[11px] text-slate-500">スイッチ: {item.switch_type}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">防塵防水等級</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3 font-mono font-semibold text-slate-800">
                    {item.ip_rating}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">重量 / 全長</td>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className={`border-l border-slate-200 p-3 font-mono ${
                      item.weight_g === minWeight && items.length > 1
                        ? 'bg-emerald-50/70 text-emerald-800 font-bold'
                        : 'text-slate-800'
                    }`}
                  >
                    <div>{formatWeight(item.weight_g)} / {formatLength(item.length_mm)}</div>
                    {item.weight_note && (
                      <div className="font-sans text-[10px] font-normal text-slate-500">
                        ※{item.weight_note}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">実用装備</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3">
                    <div className="flex flex-wrap gap-1">
                      {featureKeys.map((key) => {
                        const ok = item.features[key];
                        return (
                          <span
                            key={key}
                            className={`inline-flex items-center gap-0.5 rounded-xs px-1.5 py-0.5 text-[10px] ${
                              ok
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {ok ? <Check className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
                            {FEATURE_LABELS[key]}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3 font-semibold text-slate-600">電池互換メモ</td>
                {items.map((item) => (
                  <td key={item.id} className="border-l border-slate-200 p-3 text-[11px] leading-relaxed text-slate-600">
                    {item.battery_notes}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
