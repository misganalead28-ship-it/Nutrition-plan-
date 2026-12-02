import { useState } from 'react';
import type { BloodSugarReading } from '../types';
import { TIMING_SHORT_LABELS, classifyBloodSugar } from '../data/ethiopianMeals';

interface BloodSugarChartProps {
  readings: BloodSugarReading[];
}

function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, '0');
  const mins = date.getMinutes().toString().padStart(2, '0');
  return `${month}/${day} ${hours}:${mins}`;
}

export default function BloodSugarChart({ readings }: BloodSugarChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sorted = [...readings]
    .sort((a, b) => new Date(a.recordedAtIso).getTime() - new Date(b.recordedAtIso).getTime())
    .slice(-14);

  if (sorted.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-500">
        ገና የደም ስኳር ንባብ አልተመዘገበም። ከላይ ባለው ቅጽ የመጀመሪያውን ንባብ ያስገቡ።
      </div>
    );
  }

  const width = 680;
  const height = 240;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 36;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = sorted.map((r) => r.valueMgDl);
  const minVal = Math.min(50, Math.floor((Math.min(...values) - 15) / 10) * 10);
  const maxVal = Math.max(220, Math.ceil((Math.max(...values) + 20) / 10) * 10);

  const yFor = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return padTop + plotH - ratio * plotH;
  };

  const xFor = (idx: number) => {
    if (sorted.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (sorted.length - 1)) * plotW;
  };

  const points = sorted.map((r, i) => ({
    reading: r,
    x: xFor(i),
    y: yFor(r.valueMgDl),
    status: classifyBloodSugar(r.valueMgDl, r.timing),
  }));

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const y70 = yFor(70);
  const y130 = yFor(130);
  const y180 = yFor(180);
  const gridTicks = [70, 130, 180].filter((v) => v >= minVal && v <= maxVal);

  const activePoint =
    points.find((p) => p.reading.id === hoveredId) ?? points[points.length - 1];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
          <span>
            የዒላማ ክልል (በባዶ ሆድ) <strong className="font-mono-num text-emerald-700">80–130</strong> mg/dL
          </span>
          <span aria-hidden="true">·</span>
          <span>
            ከምግብ በኋላ <strong className="font-mono-num text-slate-800">&lt; 180</strong> mg/dL
          </span>
        </div>
        {activePoint && (
          <div className="text-xs text-slate-700 font-mono-num">
            {activePoint.reading.valueMgDl} mg/dL · {TIMING_SHORT_LABELS[activePoint.reading.timing]} ·{' '}
            {formatShortTime(activePoint.reading.recordedAtIso)}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[480px] h-auto select-none"
          role="img"
          aria-label="የደም ስኳር ለውጥ ግራፍ"
        >
          {/* Target fasting zone 70–130 */}
          <rect
            x={padLeft}
            y={Math.min(y130, y70)}
            width={plotW}
            height={Math.max(0, y70 - y130)}
            fill="#16A34A"
            fillOpacity={0.07}
          />

          {/* Acceptable post-meal band 130–180 */}
          <rect
            x={padLeft}
            y={Math.min(y180, y130)}
            width={plotW}
            height={Math.max(0, y130 - y180)}
            fill="#D97706"
            fillOpacity={0.04}
          />

          {/* Horizontal reference lines */}
          {gridTicks.map((tick) => {
            const y = yFor(tick);
            const strokeColor =
              tick === 180 ? '#D97706' : tick === 130 ? '#16A34A' : '#94A3B8';
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke={strokeColor}
                  strokeOpacity={0.45}
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[11px] font-mono-num"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Baseline */}
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={padLeft + plotW}
            y2={padTop + plotH}
            stroke="#CBD5E1"
            strokeWidth={1}
          />

          {areaPath && (
            <path d={areaPath} fill="#15803D" fillOpacity={0.08} />
          )}

          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#15803D"
              strokeWidth={2.25}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {points.map((pt, idx) => {
            const fill =
              pt.status.statusKey === 'normal'
                ? '#16A34A'
                : pt.status.statusKey === 'elevated'
                  ? '#D97706'
                  : '#DC2626';
            const isActive = activePoint?.reading.id === pt.reading.id;
            const showXLabel =
              idx === 0 ||
              idx === points.length - 1 ||
              points.length <= 7 ||
              idx % 2 === 0;

            return (
              <g
                key={pt.reading.id}
                onMouseEnter={() => setHoveredId(pt.reading.id)}
                onClick={() => setHoveredId(pt.reading.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6.5 : 4.5}
                  fill={fill}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
                {showXLabel && (
                  <text
                    x={pt.x}
                    y={padTop + plotH + 18}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono-num"
                  >
                    {formatShortTime(pt.reading.recordedAtIso).split(' ')[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
