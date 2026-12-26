import React, { useState } from 'react';
import { formatINR } from '../../utils/formatters.js';

const SERIES_BY_RANGE = {
  '7D': [
    { label: 'Mon', revenue: 184000, orders: 14 },
    { label: 'Tue', revenue: 218000, orders: 17 },
    { label: 'Wed', revenue: 196000, orders: 15 },
    { label: 'Thu', revenue: 284000, orders: 22 },
    { label: 'Fri', revenue: 362000, orders: 28 },
    { label: 'Sat', revenue: 448000, orders: 34 },
    { label: 'Sun', revenue: 412000, orders: 31 },
  ],
  '30D': [
    { label: 'W1', revenue: 1120000, orders: 86 },
    { label: 'W2', revenue: 1385000, orders: 104 },
    { label: 'W3', revenue: 1640000, orders: 125 },
    { label: 'W4', revenue: 2104000, orders: 161 },
  ],
  '90D': [
    { label: 'Oct', revenue: 4650000, orders: 342 },
    { label: 'Nov', revenue: 5420000, orders: 405 },
    { label: 'Dec', revenue: 6890000, orders: 518 },
  ],
  '12M': [
    { label: 'Jan', revenue: 2100000, orders: 158 },
    { label: 'Mar', revenue: 2740000, orders: 204 },
    { label: 'May', revenue: 3320000, orders: 249 },
    { label: 'Jul', revenue: 3980000, orders: 294 },
    { label: 'Sep', revenue: 4720000, orders: 356 },
    { label: 'Nov', revenue: 5890000, orders: 441 },
    { label: 'Dec', revenue: 6890000, orders: 518 },
  ],
};

/** Interactive Crimson Burgundy & Warm Ivory SVG revenue/order performance chart. */
export default function SalesChart() {
  const [range, setRange] = useState('7D');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const data = SERIES_BY_RANGE[range];
  const width = 680;
  const height = 250;
  const padX = 36;
  const padTop = 24;
  const padBottom = 34;

  const maxRevenue = Math.max(...data.map((d) => d.revenue)) * 1.12;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padX + plotW / 2
        : padX + (idx / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.revenue / maxRevenue) * plotH;
    return { ...d, x, y, idx };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1];

  return (
    <div className="glass-panel rounded-none p-5 sm:p-6 flex flex-col gap-5 h-full justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6CBBB]">
            REVENUE &amp; ORDER VELOCITY
          </span>
          <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase mt-0.5 tracking-wide">
            Sales Performance
          </h2>
        </div>

        <div className="flex items-center gap-1 border border-[#F3EBDD]/20 bg-[#140D0F] p-1">
          {Object.keys(SERIES_BY_RANGE).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRange(key);
                setHoveredIdx(null);
              }}
              className={`px-3 py-1 font-mono text-xs transition-colors ${
                range === key
                  ? 'bg-[#F3EBDD] text-[#251B1D] font-bold'
                  : 'text-[#D6CBBB]/70 hover:text-[#F3EBDD]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* Active Point Readout Strip */}
      {activePoint && (
        <div className="grid grid-cols-3 gap-3 border border-[#F3EBDD]/15 bg-[#160F11]/85 px-4 py-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#D6CBBB]/70">
              Interval
            </p>
            <p className="font-title text-sm text-[#F3EBDD]">{activePoint.label}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#D6CBBB]/70">
              Revenue
            </p>
            <p className="font-title text-sm text-[#F3EBDD] tabular-nums">
              {formatINR(activePoint.revenue)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#D6CBBB]/70">
              Orders
            </p>
            <p className="font-title text-sm text-[#F6C48C] tabular-nums">
              {activePoint.orders} pairs
            </p>
          </div>
        </div>
      )}

      {/* Interactive SVG Area + Bar Graph */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-56 sm:h-64 overflow-visible"
          role="img"
          aria-label="Sales performance area graph"
        >
          <defs>
            <linearGradient id="sxCrimsonArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9E3852" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#541C2A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#160F11" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="sxCrimsonBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9E3852" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#541C2A" stopOpacity="0.2" />
            </linearGradient>
            <filter id="sxIvoryGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const gy = padTop + plotH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padX}
                x2={width - padX}
                y1={gy}
                y2={gy}
                stroke="rgba(243,235,221,0.08)"
                strokeDasharray="4 4"
              />
            );
          })}

          {/* Deep Crimson Order Bars */}
          {points.map((pt) => {
            const barH = Math.max(
              12,
              (pt.orders / Math.max(...data.map((d) => d.orders))) * (plotH * 0.42)
            );
            return (
              <rect
                key={`bar-${pt.label}`}
                x={pt.x - 10}
                y={padTop + plotH - barH}
                width={20}
                height={barH}
                rx={0}
                fill="url(#sxCrimsonBar)"
              />
            );
          })}

          {/* Burgundy Area + Warm Ivory Curve */}
          {areaPath && <path d={areaPath} fill="url(#sxCrimsonArea)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#F3EBDD"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#sxIvoryGlow)"
            />
          )}

          {/* Hover Vertical Guide & Points */}
          {points.map((pt) => {
            const isActive = activePoint?.idx === pt.idx;
            return (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(pt.idx)}
                className="cursor-pointer"
              >
                <rect
                  x={pt.x - 28}
                  y={padTop}
                  width={56}
                  height={plotH + 24}
                  fill="transparent"
                />
                {isActive && (
                  <line
                    x1={pt.x}
                    x2={pt.x}
                    y1={padTop}
                    y2={padTop + plotH}
                    stroke="rgba(243, 235, 221, 0.32)"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 7 : 4.5}
                  fill={isActive ? '#F3EBDD' : '#541C2A'}
                  stroke="#F3EBDD"
                  strokeWidth="2.2"
                />
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fill={isActive ? '#F3EBDD' : 'rgba(214,203,187,0.65)'}
                  fontSize="11"
                  fontFamily="Red Hat Mono, monospace"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center gap-6 text-xs text-[#D6CBBB]">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className="w-4 h-0.5 bg-[#F3EBDD]" />
          <span>Gross Revenue (INR)</span>
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className="w-2.5 h-2.5 bg-[#9E3852]" />
          <span>Order Volume</span>
        </span>
      </div>
    </div>
  );
}
