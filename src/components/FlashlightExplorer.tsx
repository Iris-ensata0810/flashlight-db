import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Compass,
  GitCompare,
  LayoutGrid,
  Table as TableIcon,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Check,
  ArrowUpRight,
  Info,
} from 'lucide-react';
import {
  BATTERY_TYPES,
  DRIVER_TYPES,
  FORM_FACTORS,
  SWITCH_TYPES,
  UI_TYPES,
  type BatteryType,
  type DriverType,
  type FlashlightItem,
  type FormFactor,
  type PresetId,
  type SortKey,
  type SwitchType,
  type UiType,
} from '../types/flashlight';
import {
  INITIAL_FILTERS,
  OBJECTIVE_PRESETS,
  filterAndSortItems,
  formatBattery,
  formatCri,
  formatLength,
  formatLumens,
  formatThrow,
  formatVerificationBadge,
  formatWeight,
  formatYen,
  type FilterState,
} from '../lib/flashlight';
import { CompareModal } from './CompareModal';
import { LightFinderModal } from './LightFinderModal';

interface FlashlightExplorerProps {
  items: FlashlightItem[];
}

export const FlashlightExplorer: React.FC<FlashlightExplorerProps> = ({ items }) => {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);

  const brands = useMemo(
    () => Array.from(new Set(items.map((i) => i.brand))).sort((a, b) => a.localeCompare(b)),
    [items]
  );

  const presetCounts = useMemo(() => {
    const counts: Record<PresetId, number> = {
      'high-cri': 0,
      'aa-14500': 0,
      '21700-throw': 0,
      'usbc-ip68': 0,
    };
    for (const preset of OBJECTIVE_PRESETS) {
      counts[preset.id] = items.filter(preset.predicate).length;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => filterAndSortItems(items, filters), [items, filters]);

  const lumenBounds = useMemo(() => {
    const positive = items
      .map((i) => i.max_lumens)
      .filter((v): v is number => typeof v === 'number' && v > 0);
    if (positive.length === 0) return { minLog: 2, maxLog: 4 };
    return {
      minLog: Math.log10(Math.min(...positive)),
      maxLog: Math.log10(Math.max(...positive)),
    };
  }, [items]);

  const activePresetDef = useMemo(
    () => OBJECTIVE_PRESETS.find((p) => p.id === filters.preset) ?? null,
    [filters.preset]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.batteryType !== 'all') count++;
    if (filters.driverType !== 'all') count++;
    if (filters.uiType !== 'all') count++;
    if (filters.switchType !== 'all') count++;
    if (filters.formFactor !== 'all') count++;
    if (filters.brand !== 'all') count++;
    if (filters.highCriOnly) count++;
    if (filters.usbCOnly) count++;
    if (filters.magneticOnly) count++;
    if (filters.maxPrice !== null) count++;
    return count;
  }, [filters]);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => items.find((i) => i.id === id))
        .filter((i): i is FlashlightItem => Boolean(i)),
    [compareIds, items]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const togglePreset = (id: PresetId) => {
    setFilters((prev) => ({
      ...prev,
      preset: prev.preset === id ? null : id,
    }));
  };

  const resetAll = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="space-y-5">
      {/* 1. Prominent 4-card Objective One-Click Presets */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
            OBJECTIVE ONE-CLICK PRESETS（客観条件プリセット）
          </div>
          {filters.preset && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, preset: null }))}
              className="text-xs font-medium text-sky-700 hover:underline cursor-pointer"
            >
              プリセット解除
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OBJECTIVE_PRESETS.map((preset) => {
            const isActive = filters.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => togglePreset(preset.id)}
                className={`group rounded-sm border p-4 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-sky-700 bg-sky-50/80 ring-1 ring-sky-700'
                    : 'border-slate-200 bg-white hover:border-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs sm:text-sm font-bold ${
                      isActive ? 'text-sky-900' : 'text-slate-900'
                    }`}
                  >
                    {preset.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                      isActive
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white'
                    }`}
                  >
                    {presetCounts[preset.id]}件
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                  {preset.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Transparent Rule Banner */}
        {activePresetDef && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs text-sky-900">
            <div className="flex items-center gap-2">
              <Info className="h-3.5 w-3.5 shrink-0 text-sky-700" />
              <span className="font-bold">{activePresetDef.title}</span>
              <span className="font-mono text-[11px] text-sky-800">
                ({activePresetDef.ruleText})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, preset: null }))}
              className="text-[11px] font-semibold text-sky-800 underline hover:text-slate-900 cursor-pointer"
            >
              解除
            </button>
          </div>
        )}
      </div>

      {/* 2. Toolbar: Search + Finder + Collapsible Filters + Sort + View Mode */}
      <div className="rounded-sm border border-slate-200 bg-white p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="モデル名・LED (519A, XHP70.3)・Anduril 2・21700等で検索..."
              className="w-full rounded-sm border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFinderOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700 transition-colors cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5" />
              用途・電池規格 診断
            </button>

            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                filtersOpen || activeFilterCount > 0
                  ? 'border-sky-700 bg-sky-50 text-sky-900'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              詳細フィルタ
              {activeFilterCount > 0 && (
                <span className="rounded-xs bg-sky-700 px-1.5 py-0.2 font-mono text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
              {filtersOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <select
              aria-label="並び替え"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sortBy: e.target.value as SortKey }))
              }
              className="rounded-sm border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-sky-600 focus:outline-none"
            >
              <option value="price_asc">価格が安い順</option>
              <option value="price_desc">価格が高い順</option>
              <option value="lumens_desc">最大ルーメンが高い順</option>
              <option value="throw_desc">照射距離(m)が長い順</option>
              <option value="weight_asc">軽量順(g)</option>
              <option value="cri_desc">演色性(CRI)が高い順</option>
            </select>

            <div className="inline-flex rounded-sm border border-slate-300 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-xs px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                aria-label="テーブル表示"
              >
                <TableIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">表</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1 rounded-xs px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                aria-label="カード表示"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">カード</span>
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Detailed Filter Panel (Collapsed by default) */}
        {filtersOpen && (
          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  電池規格
                </label>
                <select
                  value={filters.batteryType}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      batteryType: e.target.value as BatteryType | 'all',
                    }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて</option>
                  {BATTERY_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  ドライバ制御
                </label>
                <select
                  value={filters.driverType}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      driverType: e.target.value as DriverType | 'all',
                    }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて</option>
                  {DRIVER_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  UIタイプ
                </label>
                <select
                  value={filters.uiType}
                  onChange={(e) =>
                    setFilters((p) => ({ ...p, uiType: e.target.value as UiType | 'all' }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて</option>
                  {UI_TYPES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  スイッチ配置
                </label>
                <select
                  value={filters.switchType}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      switchType: e.target.value as SwitchType | 'all',
                    }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて</option>
                  {SWITCH_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  形状カテゴリ
                </label>
                <select
                  value={filters.formFactor}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      formFactor: e.target.value as FormFactor | 'all',
                    }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて</option>
                  {FORM_FACTORS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  ブランド
                </label>
                <select
                  value={filters.brand}
                  onChange={(e) => setFilters((p) => ({ ...p, brand: e.target.value }))}
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="all">すべて ({brands.length})</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  予算上限
                </label>
                <select
                  value={filters.maxPrice ?? ''}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      maxPrice: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="w-full rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">指定なし</option>
                  <option value="5000">¥5,000以下</option>
                  <option value="10000">¥10,000以下</option>
                  <option value="15000">¥15,000以下</option>
                </select>
              </div>

              <div className="flex flex-col justify-end gap-1.5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.highCriOnly}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, highCriOnly: e.target.checked }))
                    }
                    className="rounded-xs border-slate-300 text-sky-700"
                  />
                  高演色 (CRI90+) のみ
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.usbCOnly}
                    onChange={(e) => setFilters((p) => ({ ...p, usbCOnly: e.target.checked }))}
                    className="rounded-xs border-slate-300 text-sky-700"
                  />
                  本体USB-C充電あり
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.magneticOnly}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, magneticOnly: e.target.checked }))
                    }
                    className="rounded-xs border-slate-300 text-sky-700"
                  />
                  マグネットテール搭載
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                すべての条件をリセット
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Result Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div>
          表示件数:{' '}
          <span className="font-mono font-bold text-slate-900">{filteredItems.length}</span> /{' '}
          <span className="font-mono">{items.length}</span> モデル
        </div>
        <div className="text-[11px] text-slate-500">
          チェックボックスで最大4台まで横並び比較可能
        </div>
      </div>

      {/* 3. Main Listing: Table or Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-sm border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            条件に一致するフラッシュライトがありません
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-3 rounded-sm bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
          >
            フィルタをリセット
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="rounded-sm border border-slate-200 bg-white overflow-hidden">
          {/* Mobile Compact 4-column Spec Table (no horizontal scroll) */}
          <div className="md:hidden">
            <table className="table-fixed w-full border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-500">
                  <th className="w-[44%] px-2 py-2.5 text-left">モデル名</th>
                  <th className="w-[19%] px-1.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, sortBy: 'lumens_desc' }))}
                      className={`inline-flex items-center justify-end gap-0.5 cursor-pointer ${
                        filters.sortBy === 'lumens_desc'
                          ? 'font-bold text-sky-700'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      最大lm
                      {filters.sortBy === 'lumens_desc' && <ChevronDown className="h-3 w-3" />}
                    </button>
                  </th>
                  <th className="w-[15%] px-1 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, sortBy: 'cri_desc' }))}
                      className={`inline-flex items-center justify-center gap-0.5 cursor-pointer ${
                        filters.sortBy === 'cri_desc'
                          ? 'font-bold text-sky-700'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      CRI
                      {filters.sortBy === 'cri_desc' && <ChevronDown className="h-3 w-3" />}
                    </button>
                  </th>
                  <th className="w-[22%] px-2 py-2.5 text-right">電池</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.map((item) => {
                  const span = Math.max(lumenBounds.maxLog - lumenBounds.minLog, 0.01);
                  const barWidth =
                    item.max_lumens !== null
                      ? Math.round(
                          Math.max(
                            0.08,
                            Math.min(
                              1,
                              (Math.log10(Math.max(item.max_lumens, 1)) - lumenBounds.minLog) / span
                            )
                          ) * 100
                        )
                      : 0;
                  const compactBattery = formatBattery(item).replace('内蔵リチウム', '内蔵Li');
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-2 py-2 align-middle">
                        <a
                          href={`/items/${item.id}/`}
                          className="block truncate font-bold text-slate-900 hover:text-sky-700"
                        >
                          {item.name}
                        </a>
                        <div className="mt-0.5 truncate font-mono text-[9px] text-slate-500">
                          <span className="font-semibold text-sky-700">{item.brand}</span>
                          {item.is_discontinued ? ' · 販売終了' : ''}
                          {' · '}
                          {item.led_emitter}
                          {item.throw_m !== null ? ` · ${item.throw_m}m` : ''}
                        </div>
                      </td>
                      <td className="relative px-1.5 py-2 text-right align-middle font-mono font-bold text-slate-900">
                        {barWidth > 0 && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-1 left-0 rounded-r-xs"
                            style={{
                              width: `${barWidth}%`,
                              backgroundColor: 'rgba(250, 204, 21, 0.35)',
                            }}
                          />
                        )}
                        <span className="relative z-10">
                          {item.max_lumens !== null
                            ? item.max_lumens.toLocaleString('ja-JP')
                            : '—'}
                        </span>
                      </td>
                      <td className="px-1 py-2 text-center align-middle font-mono">
                        <span
                          className={`inline-block rounded-xs px-1 py-0.5 text-[10px] font-bold ${
                            (item.cri ?? 0) >= 90
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'text-slate-400'
                          }`}
                        >
                          {item.cri === null ? '—' : item.cri >= 90 ? `${item.cri}+` : `${item.cri}`}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right align-middle font-mono text-[10px] font-semibold text-slate-800 whitespace-nowrap truncate">
                        {compactBattery}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Desktop Full Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <th className="w-10 px-3 py-3 text-center">比較</th>
                  <th className="px-3 py-3">ブランド / モデル</th>
                  <th className="px-3 py-3">LED / CRI / CCT</th>
                  <th className="px-3 py-3 text-right">出力 / 距離</th>
                  <th className="px-3 py-3">電池 / USB-C</th>
                  <th className="px-3 py-3">ドライバ / UI</th>
                  <th className="px-3 py-3">防水 / 重量</th>
                  <th className="px-3 py-3 text-right">参考価格</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.map((item) => {
                  const isSelected = compareIds.includes(item.id);
                  const disableSelect = !isSelected && compareIds.length >= 4;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-sky-50/50' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          disabled={disableSelect}
                          onClick={() => toggleCompare(item.id)}
                          aria-label={`${item.name}を比較に選択`}
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-xs border transition-colors ${
                            isSelected
                              ? 'border-sky-700 bg-sky-700 text-white cursor-pointer'
                              : disableSelect
                                ? 'border-slate-200 bg-slate-100 text-slate-300 cursor-not-allowed'
                                : 'border-slate-300 bg-white hover:border-slate-900 cursor-pointer'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-sky-700">
                            {item.brand}
                          </span>
                          <span className="rounded-xs bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-600">
                            {item.form_factor}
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
                          className="mt-0.5 inline-flex items-center gap-1 font-bold text-slate-900 hover:text-sky-700"
                        >
                          {item.name}
                          <ArrowUpRight className="h-3 w-3 text-slate-400" />
                        </a>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono text-[11px] font-semibold text-slate-800">
                          {item.led_emitter}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-xs px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                              (item.cri ?? 0) >= 90
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {formatCri(item.cri)}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">{item.cct_k}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono">
                        <div className="font-bold text-slate-900">
                          {formatLumens(item.max_lumens)}
                        </div>
                        <div className="text-[11px] text-slate-500">{formatThrow(item.throw_m)}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono font-semibold text-slate-900">
                          {formatBattery(item)}
                        </div>
                        <div className="mt-0.5 text-[10px]">
                          {item.usb_c_charging ? (
                            <span className="rounded-xs bg-sky-50 border border-sky-200 px-1.5 py-0.2 font-semibold text-sky-800">
                              USB-C直充電
                            </span>
                          ) : (
                            <span className="text-slate-400">本体USB-Cなし</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block rounded-xs px-1.5 py-0.5 text-[10px] font-medium ${
                            item.driver_type === '定電流/Buck・Boost'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : item.driver_type === 'FET/ダイレクト'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.driver_type}
                        </span>
                        <div className="mt-1 text-[11px] text-slate-600">
                          {item.ui_type} / {item.switch_type}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono">
                        <div className="font-semibold text-slate-800">{item.ip_rating}</div>
                        <div className="text-[11px] text-slate-500">
                          {formatWeight(item.weight_g)} / {formatLength(item.length_mm)}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold text-slate-900">
                        {formatYen(item.price_jpy_est)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const isSelected = compareIds.includes(item.id);
            const disableSelect = !isSelected && compareIds.length >= 4;
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-sm border bg-white p-4 transition-colors ${
                  isSelected ? 'border-sky-700 ring-1 ring-sky-700' : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-sky-700">
                          {item.brand}
                        </span>
                        <span className="rounded-xs bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {item.form_factor}
                        </span>
                        <span
                          className={`rounded-xs px-1.5 py-0.5 text-[10px] font-semibold ${formatVerificationBadge(item.verification_status).className}`}
                        >
                          {formatVerificationBadge(item.verification_status).label}
                        </span>
                        {item.is_discontinued && (
                          <span className="rounded-xs bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                            販売終了
                          </span>
                        )}
                      </div>
                      <a
                        href={`/items/${item.id}/`}
                        className="mt-1 block text-sm font-bold text-slate-900 hover:text-sky-700"
                      >
                        {item.name}
                      </a>
                    </div>
                    <button
                      type="button"
                      disabled={disableSelect}
                      onClick={() => toggleCompare(item.id)}
                      className={`shrink-0 rounded-xs border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? 'border-sky-700 bg-sky-700 text-white cursor-pointer'
                          : disableSelect
                            ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900 cursor-pointer'
                      }`}
                    >
                      {isSelected ? '比較中' : '+ 比較'}
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="rounded-xs border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <div className="text-[10px] text-slate-500">出力 / 距離</div>
                      <div className="font-bold text-slate-900">
                        {formatLumens(item.max_lumens)} / {formatThrow(item.throw_m)}
                      </div>
                    </div>
                    <div className="rounded-xs border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <div className="text-[10px] text-slate-500">電池 / 防水</div>
                      <div className="font-bold text-slate-900">
                        {formatBattery(item)} / {item.ip_rating}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                    <span className="rounded-xs bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">
                      {item.led_emitter}
                    </span>
                    <span
                      className={`rounded-xs px-1.5 py-0.5 font-mono font-bold ${
                        (item.cri ?? 0) >= 90
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {formatCri(item.cri)}
                    </span>
                    <span className="rounded-xs bg-slate-100 px-1.5 py-0.5 text-slate-700">
                      {item.driver_type}
                    </span>
                    <span className="rounded-xs bg-slate-100 px-1.5 py-0.5 text-slate-700">
                      {item.ui_type}
                    </span>
                    {item.usb_c_charging && (
                      <span className="rounded-xs bg-sky-50 border border-sky-200 px-1.5 py-0.5 font-semibold text-sky-800">
                        USB-C
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {formatYen(item.price_jpy_est)}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-slate-500">
                      {formatWeight(item.weight_g)}
                    </span>
                  </div>
                  <a
                    href={`/items/${item.id}/`}
                    className="inline-flex items-center gap-0.5 text-xs font-bold text-sky-700 hover:underline"
                  >
                    詳細スペック
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Compare Bar */}
      {compareItems.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-sm border border-slate-900 bg-slate-900 px-4 py-3 text-white shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-sky-300">
                比較選択 ({compareItems.length}/4):
              </span>
              {compareItems.map((i) => (
                <span
                  key={i.id}
                  className="inline-flex items-center gap-1 rounded-xs bg-slate-800 px-2 py-0.5 text-[11px]"
                >
                  {i.brand} {i.name.split(' ')[0]}
                  <button
                    type="button"
                    onClick={() => toggleCompare(i.id)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                    aria-label={`${i.name}を外す`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                クリア
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-sm bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <GitCompare className="h-3.5 w-3.5" />
                横並び比較を開く
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {compareOpen && (
        <CompareModal
          items={compareItems}
          onClose={() => setCompareOpen(false)}
          onRemove={(id) => {
            setCompareIds((prev) => {
              const next = prev.filter((x) => x !== id);
              if (next.length === 0) setCompareOpen(false);
              return next;
            });
          }}
        />
      )}

      {finderOpen && (
        <LightFinderModal
          items={items}
          onClose={() => setFinderOpen(false)}
          onCompareSelected={(ids) => {
            setCompareIds(ids.slice(0, 4));
            setCompareOpen(true);
          }}
        />
      )}
    </div>
  );
};
