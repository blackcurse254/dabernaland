/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, Trophy, Sparkles, Users, Clock, Crown } from 'lucide-react';
import { GameRoom } from '../types';

interface LobbyViewProps {
  rooms: GameRoom[];
  onSelectRoom: (roomId: string) => void;
  onBack: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  rooms,
  onSelectRoom,
  onBack,
}) => {
  const enabledRooms = rooms.filter((r) => r.isEnabled !== false);
  const goldRoom = enabledRooms.find((r) => r.id === 'gold_vip') || enabledRooms[0];
  const regularRooms = enabledRooms.filter((r) => r.id !== goldRoom?.id);

  return (
    <div className="space-y-4 pb-24 pt-1 max-w-5xl mx-auto px-3 sm:px-4 animate-fade-in text-right">
      {/* Top Header */}
      <div className="relative flex items-center justify-between pb-2 mb-1">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-xl bg-[#111319] border border-amber-500/30 text-amber-400 hover:text-white flex items-center justify-center transition-colors shadow-sm"
          title="بازگشت به خانه"
          aria-label="بازگشت به خانه"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="text-center absolute inset-x-0 pointer-events-none">
          <h1 className="text-base sm:text-lg font-black text-white">تالارهای بازی دبرنا لند</h1>
          <p className="text-[11px] text-amber-300/80 font-bold">اتاق مورد نظر خود را انتخاب کنید</p>
        </div>

        <div className="w-11" />
      </div>

      {/* 1. 3D Golden VIP Room (Luxury Casino Style) */}
      {goldRoom && (
        <div
          onClick={() => onSelectRoom(goldRoom.id)}
          className="cursor-pointer rounded-3xl bg-gradient-to-r from-[#2a1d04] via-[#453109] to-[#1c1303] border-2 border-amber-400 p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 relative overflow-hidden transition-all hover:border-amber-300 glow-gold-luxury"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-amber-400/15 blur-2xl pointer-events-none" />

          {/* Right (in RTL): Gold Trophy Icon, Title & Badges */}
          <div className="flex items-center gap-3 relative z-10 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full ball-3d border-2 border-amber-300 flex items-center justify-center text-slate-950 shadow-xl shrink-0">
              <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>

            <div className="text-right min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm sm:text-base font-black text-[#FFE600] drop-shadow-sm truncate">
                  {goldRoom.name || 'اتاق دبرنا طلایی VIP'}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black shadow-sm inline-flex items-center gap-0.5 shrink-0">
                  <Crown className="w-3 h-3" />
                  ویژه
                </span>
              </div>
              <div className="text-[11px] text-amber-200 mt-0.5 flex items-center gap-1 font-bold truncate">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">
                  جایزه دبرنا پر: {goldRoom.tombolaPrize.toLocaleString('fa-IR')} تومان
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-amber-300/80 mt-1 font-mono">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {(goldRoom.connectedPlayers?.length || 0).toLocaleString('fa-IR')} آنلاین
                </span>
                <span>·</span>
                <span>
                  {goldRoom.status === 'playing'
                    ? 'در حال قرعه‌کشی'
                    : `شروع: ${goldRoom.countdown.toLocaleString('fa-IR')}ث`}
                </span>
              </div>
            </div>
          </div>

          {/* Left (in RTL): 3D Gold Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectRoom(goldRoom.id);
            }}
            className="min-h-[44px] px-6 rounded-2xl btn-3d-gold text-slate-950 font-black text-xs sm:text-sm shadow-xl active:scale-95 shrink-0 relative z-10"
          >
            ورود به تالار
          </button>
        </div>
      )}

      {/* 2. Regular 3D Rooms Grid (Obsidian & Gold Edges) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {regularRooms.map((room) => {
          const isPlaying = room.status === 'playing';
          const soldCards =
            room.tickets?.length ??
            room.participants?.reduce((sum, p) => sum + p.cardsCount, 0) ??
            0;
          const onlineCount = room.connectedPlayers?.length || 0;

          return (
            <div
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              className="group cursor-pointer card-3d-interactive rounded-2xl p-3.5 sm:p-4 shadow-xl flex items-center justify-between gap-3 border border-amber-500/25 hover:border-amber-400/60"
            >
              {/* Right Column (in RTL): Stake Card & Real-time status */}
              <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                <div className="text-xs sm:text-sm font-black text-white truncate">{room.name}</div>

                {/* 3D Banknote graphic with gold tint */}
                <div className="w-full h-14 sm:h-16 rounded-xl overflow-hidden border border-amber-500/35 bg-gradient-to-r from-[#171308] via-[#241c0a] to-[#120e05] flex items-center justify-between px-2.5 sm:px-3 shadow-inner gap-2">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ball-3d flex items-center justify-center text-[11px] font-black text-slate-950 border border-amber-300 shrink-0">
                    دبرنا
                  </div>
                  <div className="text-left min-w-0">
                    <div className="text-[10px] text-slate-400">بهای هر کارت</div>
                    <div className="text-xs sm:text-sm font-black text-[#FFE600] font-mono tabular-nums truncate">
                      {room.cardPrice.toLocaleString('fa-IR')}{' '}
                      <span className="text-[9px] text-amber-300/80 font-sans">تومان</span>
                    </div>
                  </div>
                </div>

                {/* Real-time Status */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                    {isPlaying ? (
                      <span className="text-amber-300 font-bold">در حال بازی</span>
                    ) : (
                      <span>شروع: {room.countdown.toLocaleString('fa-IR')}ث</span>
                    )}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400 shrink-0" />
                    {onlineCount.toLocaleString('fa-IR')} آنلاین
                  </span>
                </div>
              </div>

              {/* Left Column (in RTL): Capsule badge + 3D Green "ورود" Button */}
              <div className="flex flex-col items-end gap-2 shrink-0">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono tabular-nums">
                  {soldCards.toLocaleString('fa-IR')} / {room.maxCards.toLocaleString('fa-IR')} کارت
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRoom(room.id);
                  }}
                  className="min-h-[44px] px-5 sm:px-6 rounded-xl btn-3d-green text-white font-black text-xs sm:text-sm active:scale-95 shadow-md"
                >
                  ورود
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
