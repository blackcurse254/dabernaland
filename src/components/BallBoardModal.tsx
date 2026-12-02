/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Grid } from 'lucide-react';

interface BallBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  drawnNumbers: number[];
  currentDrawnNumber: number | null;
}

export const BallBoardModal: React.FC<BallBoardModalProps> = ({
  isOpen,
  onClose,
  drawnNumbers,
  currentDrawnNumber,
}) => {
  if (!isOpen) return null;

  const drawnSet = new Set(drawnNumbers);

  const numbers: number[] = [];
  for (let i = 1; i <= 90; i++) numbers.push(i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg card-3d border border-amber-500/30 rounded-3xl p-4 sm:p-5 shadow-2xl max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center border border-amber-500/30 shrink-0">
              <Grid className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">تابلوی کلی ۹۰ شماره دبرنا</h3>
              <p className="text-[11px] text-slate-400">
                {drawnNumbers.length.toLocaleString('fa-IR')} شماره از ۹۰ شماره خوانده شده است
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="بستن"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 10 x 9 Grid */}
        <div className="overflow-y-auto flex-1 pr-0.5">
          <div dir="ltr" className="grid grid-cols-10 gap-1 sm:gap-1.5">
            {numbers.map((num) => {
              const isDrawn = drawnSet.has(num);
              const isCurrent = num === currentDrawnNumber;

              return (
                <div
                  key={num}
                  className={`aspect-square rounded-md sm:rounded-lg flex items-center justify-center text-[11px] sm:text-xs font-mono tabular-nums font-bold transition-all ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 font-black scale-105 shadow-lg shadow-amber-400/40 z-10 animate-pulse'
                      : isDrawn
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'bg-slate-900/60 text-slate-500 border border-slate-800/60'
                  }`}
                >
                  {num}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-800 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              خوانده شده
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
              شماره جاری
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-800 border border-slate-700" />
              باقیمانده
            </span>
          </div>
          <button
            onClick={onClose}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold text-xs"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
