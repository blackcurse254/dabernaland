/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Trophy,
  Bell,
  Sparkles,
  Volume2,
  VolumeX,
  Grid,
  Send,
  Users,
  Plus,
  Minus,
  Clock,
  Coins,
  Zap,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameRoom, Ticket, User } from '../types';
import { BallBoardModal } from '../components/BallBoardModal';
import { SoundEngine, numberToPersianWords } from '../utils/audio';
import { socket } from '../services/socket';
import { VoiceCaller } from '../components/VoiceCaller';
import { CelebratoryWinnerOverlay } from '../components/CelebratoryWinnerOverlay';

interface GameRoomViewProps {
  room: GameRoom;
  user: User | null;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onLeaveRoom: () => void;
  onBuyTickets: (count: number) => void;
  onOpenDeposit: () => void;
  onOpenAuth: () => void;
}

// Convert seconds to Persian MM:SS (e.g. 172 -> ۰۲:۵۲)
function formatSecondsToPersianTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, totalSeconds);
  const m = Math.floor(safeSeconds / 60);
  const s = safeSeconds % 60;
  const mStr = m.toString().padStart(2, '0');
  const sStr = s.toString().padStart(2, '0');
  const raw = `${mStr}:${sStr}`;
  return raw.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d, 10)]);
}

export const GameRoomView: React.FC<GameRoomViewProps> = ({
  room,
  user,
  isMuted: propMuted,
  onToggleMute,
  onLeaveRoom,
  onBuyTickets,
  onOpenDeposit,
  onOpenAuth,
}) => {
  const [ticketBuyCount, setTicketBuyCount] = useState(1);
  const [isBoardOpen, setIsBoardOpen] = useState(false);
  const [localMuted, setLocalMuted] = useState(SoundEngine.getMuted());
  const [showWinnerOverlay, setShowWinnerOverlay] = useState(false);

  const isMuted = propMuted !== undefined ? propMuted : localMuted;

  // Trigger celebration on tombola (full deberna) win or game ended
  useEffect(() => {
    if (room.status === 'ended' || room.winners?.tombola) {
      setShowWinnerOverlay(true);
      SoundEngine.playWinFanfare();
      try {
        confetti({
          particleCount: 140,
          spread: 85,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    } else if (room.status === 'waiting') {
      setShowWinnerOverlay(false);
    }
  }, [room.status, room.winners?.tombola]);

  const toggleMute = () => {
    if (onToggleMute) {
      onToggleMute();
    } else {
      const next = !localMuted;
      setLocalMuted(next);
      SoundEngine.setMuted(next);
    }
  };

  const handleFastStart = () => {
    socket.emit('start:game_now', { roomId: room.id });
  };

  const totalCardsSold = room.participants?.reduce((sum, p) => sum + p.cardsCount, 0) || 0;
  const maxCards = room.maxCards || 30;
  const isPlaying = room.status === 'playing';
  const isWaiting = room.status === 'waiting';

  const tickets = room.tickets || [];
  const userTickets = tickets.filter((t) => t.userId === user?.id);
  const otherTickets = tickets.filter((t) => t.userId !== user?.id);
  const orderedTickets = [...userTickets, ...otherTickets];
  const drawnSet = new Set(room.drawnNumbers || []);
  const totalBuyCost = ticketBuyCount * room.cardPrice;
  const hasEnoughBalance = (user?.balance || 0) >= totalBuyCost;

  const renderTicketCard = (ticket: Ticket, tIdx: number) => {
    const isUserTicket = ticket.userId === user?.id;
    let hitsCount = 0;
    ticket.matrix.forEach((row) =>
      row.forEach((val) => {
        if (val > 0 && drawnSet.has(val)) hitsCount++;
      })
    );

    return (
      <div
        key={ticket.id || tIdx}
        className={`rounded-2xl p-2.5 sm:p-3 border transition-all ${
          isUserTicket
            ? 'bg-[#121622] border-2 border-amber-400 shadow-xl glow-gold'
            : 'bg-[#08090d] border border-amber-500/20'
        }`}
      >
        {/* Ticket Top Name & Status */}
        <div className="pb-2 mb-2 border-b border-amber-500/20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs sm:text-sm font-black text-slate-200 truncate">
              {ticket.userName}
            </span>
            {isUserTicket && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 text-[10px] font-black border border-amber-500/50 shrink-0">
                برگه شما
              </span>
            )}
          </div>
          <span className="text-[10px] font-mono tabular-nums font-bold text-amber-300/80 shrink-0">
            {isPlaying || room.status === 'ended'
              ? `${hitsCount.toLocaleString('fa-IR')} از ۱۵`
              : `برگه #${(tIdx + 1).toLocaleString('fa-IR')}`}
          </span>
        </div>

        {/* 3 Rows x 9 Columns Matrix */}
        <div dir="ltr" className="grid grid-rows-3 gap-1 sm:gap-1.5 select-none">
          {ticket.matrix.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-9 gap-0.5 sm:gap-1.5">
              {row.map((val, cIdx) => {
                const isBlank = val === 0;
                const isHit = val > 0 && drawnSet.has(val);

                if (isBlank) {
                  return (
                    <div
                      key={cIdx}
                      className="min-h-[30px] sm:min-h-[36px] rounded-md sm:rounded-lg bg-[#0d1017] border border-amber-500/10 opacity-40"
                    />
                  );
                }

                return (
                  <div
                    key={cIdx}
                    className={`min-h-[30px] sm:min-h-[36px] rounded-md sm:rounded-lg font-black font-mono tabular-nums text-[11px] sm:text-sm flex items-center justify-center transition-all ${
                      isHit
                        ? 'bg-[#00a859] text-white shadow-md border border-emerald-300/60'
                        : 'bg-[#232733] text-slate-100 border border-slate-700/60'
                    }`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // RENDER PHASE 1: PRE-GAME WAITING ROOM / LOBBY
  // ---------------------------------------------------------------------------
  if (isWaiting) {
    return (
      <div className="space-y-4 pb-24 pt-1 max-w-4xl mx-auto px-3 sm:px-4 animate-fade-in text-right">
        {/* Top Header Bar: Balance & Deposit */}
        <div className="flex items-center justify-between gap-2 card-3d p-2.5 sm:p-3 rounded-2xl border border-amber-500/25">
          <div className="flex items-center gap-2">
            <button
              onClick={onLeaveRoom}
              className="w-11 h-11 rounded-xl bg-[#111319] border border-amber-500/30 text-amber-400 hover:text-white flex items-center justify-center transition-colors"
              title="بازگشت به فهرست اتاق‌ها"
              aria-label="بازگشت به فهرست اتاق‌ها"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onOpenDeposit}
              className="min-h-[44px] px-3.5 sm:px-4 rounded-xl btn-3d-green text-white font-black text-xs flex items-center gap-1.5 active:scale-95 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>افزایش</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-left">
              <span className="text-sm font-black text-[#FFE600] font-mono">
                {(user?.balance || 0).toLocaleString('fa-IR')}
              </span>
              <span className="text-xs text-amber-200/80 mr-1 font-bold">تومان</span>
            </div>
            <div className="w-9 h-9 rounded-xl ball-3d border border-amber-300 text-slate-950 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Big Digital Countdown Card */}
        <div className="card-3d rounded-3xl p-6 border-2 border-amber-500/40 text-center relative overflow-hidden shadow-2xl glow-gold">
          <div className="flex items-center justify-center gap-2 text-amber-300/90 text-xs sm:text-sm font-bold mb-1">
            <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>شروع بازی تا</span>
          </div>

          {/* Large Amber Digital Timer */}
          <div className="text-5xl sm:text-6xl font-black font-mono tracking-wider text-[#FFD700] drop-shadow-[0_0_25px_rgba(255,215,0,0.5)] my-2">
            {formatSecondsToPersianTime(room.countdown)}
          </div>

          {/* Fast Start Button when at least 1 ticket has been bought */}
          {tickets.length > 0 && (
            <div className="mt-4">
              <button
                onClick={handleFastStart}
                className="px-5 py-2.5 rounded-2xl btn-3d-green text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg active:scale-95 transition-all"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>شروع فوری بازی و قرعه‌کشی</span>
              </button>
            </div>
          )}

          {/* Metrics: Sold Cards & Room Capacity */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-amber-500/25">
            {/* Left in RTL: ظرفیت اتاق */}
            <div className="text-center">
              <div className="text-xs text-slate-400 font-medium mb-1">ظرفیت اتاق</div>
              <div className="text-base sm:text-lg font-black text-white font-mono">
                {maxCards.toLocaleString('fa-IR')} کارت
              </div>
            </div>

            {/* Right in RTL: کارت‌های فروخته شده */}
            <div className="text-center">
              <div className="text-xs text-slate-400 font-medium mb-1">کارت‌های فروخته شده</div>
              <div className="text-base sm:text-lg font-black text-amber-400 font-mono">
                {totalCardsSold.toLocaleString('fa-IR')} کارت
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Purchase Card */}
        <div className="card-3d rounded-3xl p-5 border border-amber-500/30 shadow-xl space-y-4">
          <div className="text-center text-xs sm:text-sm font-black text-white">
            خرید برگه دبرنا ({room.cardPrice.toLocaleString('fa-IR')} تومان هر برگه)
          </div>

          {/* Stepper with Green Plus and Crimson Minus */}
          <div className="flex items-center justify-between bg-[#08090d] border border-amber-500/30 rounded-2xl p-1.5 shadow-inner">
            <button
              onClick={() => setTicketBuyCount((prev) => Math.min(6, prev + 1))}
              className="w-12 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center justify-center transition-all active:scale-95 shadow-md"
              title="افزایش تعداد برگه"
            >
              <Plus className="w-5 h-5" />
            </button>

            <span className="text-xl font-black text-[#FFE600] font-mono px-4">
              {ticketBuyCount.toLocaleString('fa-IR')}
            </span>

            <button
              onClick={() => setTicketBuyCount((prev) => Math.max(1, prev - 1))}
              className="w-12 h-11 rounded-xl bg-rose-900/90 hover:bg-rose-800 text-white font-black flex items-center justify-center transition-all active:scale-95 shadow-md"
              title="کاهش تعداد برگه"
            >
              <Minus className="w-5 h-5" />
            </button>
          </div>

          {/* Price Summary */}
          <div className="flex items-center justify-between text-xs sm:text-sm px-1 font-bold">
            <span className="text-slate-400">مبلغ کل:</span>
            <span className="text-[#FFE600] font-mono text-base font-black">
              {totalBuyCost.toLocaleString('fa-IR')} تومان
            </span>
          </div>

          {user && !hasEnoughBalance && (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex items-center justify-between gap-2 text-xs">
              <span className="text-amber-200 font-bold">
                موجودی فعلی شما برای خرید کافی نیست.
              </span>
              <button
                onClick={onOpenDeposit}
                className="px-3 py-1.5 rounded-xl btn-3d-green text-white font-black text-[11px] shrink-0"
              >
                شارژ کیف پول
              </button>
            </div>
          )}

          {/* Large Gold Purchase Button */}
          {user ? (
            <button
              onClick={() => onBuyTickets(ticketBuyCount)}
              className="w-full h-13 rounded-2xl btn-3d-gold text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 active:scale-98 transition-all shadow-xl"
            >
              <span>🎮 خرید برگه دبرنا</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="w-full h-13 rounded-2xl btn-3d-gold text-slate-950 font-black text-sm flex items-center justify-center gap-2 active:scale-98 transition-all shadow-xl"
            >
              <span>🔐 ورود با پیامک جهت خرید برگه</span>
            </button>
          )}
        </div>

        {/* Purchased Tickets Preview in Waiting Room */}
        <div className="card-3d rounded-3xl p-5 border border-amber-500/30 shadow-xl space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
            <div className="flex items-center gap-2 text-white font-black text-sm">
              <Grid className="w-4 h-4 text-amber-400" />
              <span>برگه‌های دبرنا شما و بازیکنان</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold text-xs font-mono">
              {tickets.length.toLocaleString('fa-IR')} برگه
            </span>
          </div>

          {orderedTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {orderedTickets.map((ticket, tIdx) => renderTicketCard(ticket, tIdx))}
            </div>
          ) : (
            <div className="py-6 px-4 rounded-2xl bg-[#080a0f] border border-dashed border-amber-500/25 text-center space-y-1.5">
              <div className="text-sm font-black text-amber-300">
                هنوز برگه‌ای در این دور خریداری نشده است
              </div>
              <p className="text-xs text-slate-400">
                پس از کلیک روی دکمه «خرید برگه دبرنا»، جدول ۹۰ عددی برگه‌های شما بلافاصله در همین بخش نمایش داده می‌شود.
              </p>
            </div>
          )}
        </div>

        {/* Pre-game Persian Voice Caller Settings & Test */}
        <VoiceCaller
          roomId={room.id}
          currentNumber={null}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          variant="stage"
          autoAnnounce={false}
        />

        {/* Participants List */}
        <div className="card-3d rounded-3xl p-5 border border-amber-500/25 shadow-xl space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
            <div className="flex items-center gap-2 text-white font-black text-sm">
              <Users className="w-4 h-4 text-amber-400" />
              <span>👥 شرکت‌کنندگان</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold text-xs">
              {(room.participants?.length || 0).toLocaleString('fa-IR')} نفر
            </span>
          </div>

          {/* Scrollable list */}
          {room.participants?.length > 0 ? (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {room.participants.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#080a0f] border border-amber-500/20 hover:border-amber-400/50 transition-all"
                >
                  {/* Left in RTL: Card count badge */}
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-black font-mono">
                    {p.cardsCount.toLocaleString('fa-IR')} کارت
                  </span>

                  {/* Right in RTL: User avatar & Name */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs sm:text-sm font-bold text-slate-100">
                      {p.name}
                      {p.id === user?.id && (
                        <span className="mr-1.5 text-[10px] text-amber-400 font-bold">(شما)</span>
                      )}
                    </span>
                    <div className="w-9 h-9 rounded-full ball-3d text-slate-950 font-black text-xs flex items-center justify-center shadow-md border border-amber-300">
                      {p.avatar || p.name.slice(0, 1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-slate-500 font-bold">
              اولین بازیکن این میز باشید!
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // RENDER PHASE 2: IN-GAME PLAY ARENA
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-4 pb-24 pt-1 max-w-5xl mx-auto px-3 sm:px-4 animate-fade-in text-right">
      {/* Top Bar with Prize Boxes & Audio Control */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 card-3d p-2.5 sm:p-3 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
          <button
            onClick={onLeaveRoom}
            className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            title="خروج از بازی"
            aria-label="خروج از بازی"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={toggleMute}
            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${
              isMuted
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
            }`}
            title={isMuted ? 'روشن کردن صدای گوینده فارسی' : 'قطع صدای گوینده'}
            aria-label={isMuted ? 'روشن کردن صدای گوینده' : 'قطع صدای گوینده'}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>

        {/* Prize Boxes */}
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center">
          {/* جایزه دبرنا خطی */}
          <div className="min-w-0 sm:min-w-[140px] px-2.5 sm:px-4 py-2 rounded-2xl bg-[#0d1017] border-2 border-amber-500/40 text-center shadow-lg">
            <div className="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-amber-300 truncate">
              <Bell className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">جایزه دبرنا خطی</span>
            </div>
            <div className="text-xs sm:text-base font-black text-white font-mono tabular-nums mt-0.5 truncate">
              {room.line1Prize.toLocaleString('fa-IR')}
              <span className="text-[10px] text-amber-200/70 font-normal mr-1">تومان</span>
            </div>
          </div>

          {/* جایزه دبرنا پر */}
          <div className="min-w-0 sm:min-w-[150px] px-2.5 sm:px-4 py-2 rounded-2xl bg-gradient-to-br from-[#241a05] via-[#1a1304] to-[#0c0902] border-2 border-amber-400 text-center shadow-xl glow-gold">
            <div className="flex items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold text-amber-300 truncate">
              <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">جایزه دبرنا پر</span>
            </div>
            <div className="text-xs sm:text-base font-black text-[#FFE600] font-mono tabular-nums mt-0.5 truncate">
              {room.tombolaPrize.toLocaleString('fa-IR')}
              <span className="text-[10px] text-amber-200/80 font-normal mr-1">تومان</span>
            </div>
          </div>
        </div>
      </div>

      {/* Large Yellow Center Drawn Ball */}
      <div className="text-center py-2">
        <div className="inline-block relative">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full ball-3d text-slate-950 flex items-center justify-center font-black text-4xl sm:text-5xl shadow-[0_0_40px_rgba(245,158,11,0.55)] border-4 border-amber-300 animate-bounce transition-all">
            {room.currentDrawnNumber || '...'}
          </div>
        </div>

        {/* Persian Voice Caller Component Stage */}
        <div className="max-w-xl mx-auto mt-3 space-y-2">
          <VoiceCaller
            roomId={room.id}
            currentNumber={room.currentDrawnNumber}
            drawnNumbers={room.drawnNumbers}
            isMuted={isMuted}
            onToggleMute={toggleMute}
            variant="stage"
            autoAnnounce={isPlaying}
          />

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <button
              onClick={() => setIsBoardOpen(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#111319] hover:bg-[#1a1d26] border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Grid className="w-4 h-4 text-amber-400" />
              <span>تابلوی ۹۰ شماره ({(room.drawnNumbers?.length || 0).toLocaleString('fa-IR')})</span>
            </button>

            <button
              onClick={() => setShowWinnerOverlay(true)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600/30 via-yellow-500/30 to-amber-600/30 hover:from-amber-600/50 hover:to-yellow-500/50 border border-amber-400/60 text-[#FFE600] text-xs font-black flex items-center gap-1.5 transition-all shadow-md active:scale-95"
              title="مشاهده جشن پیروزی برندگان این دور"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>جشن قهرمانان</span>
            </button>
          </div>
        </div>
      </div>

      {/* Winning Milestones Alert Banner */}
      {room.winners?.line1 && (
        <div className="p-3 rounded-2xl bg-gradient-to-r from-[#1f1704] via-[#2c2006] to-[#1f1704] border-2 border-amber-400 text-amber-200 text-xs sm:text-sm font-bold flex items-center justify-between animate-pulse shadow-lg">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-400" />
            <span>
              تبریک! جایزه خط اول (دبرنا خطی) توسط <strong>{room.winners.line1.name}</strong> برنده شد!
            </span>
          </div>
          <span className="font-mono text-amber-300 font-black">
            {room.winners.line1.prize.toLocaleString('fa-IR')} تومان
          </span>
        </div>
      )}

      {room.winners?.tombola && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2e1f04] via-[#473007] to-[#2e1f04] border-2 border-amber-300 text-amber-100 text-sm font-black flex items-center justify-between shadow-2xl glow-gold-luxury">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>
              🎉 دبرنا پر! برنده بزرگ مسابقه: <strong>{room.winners.tombola.name}</strong>
            </span>
          </div>
          <span className="font-mono text-[#FFE600] text-base font-black">
            {room.winners.tombola.prize.toLocaleString('fa-IR')} تومان
          </span>
        </div>
      )}

      {/* Multi-Ticket Arena Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs text-slate-400 font-medium">
          <span>برگه‌های بازی ({tickets.length.toLocaleString('fa-IR')} برگه فعال)</span>
          <span className="text-emerald-400 font-bold">خانه سبز = شماره قرعه‌کشی شده</span>
        </div>

        {orderedTickets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {orderedTickets.map((ticket, tIdx) => renderTicketCard(ticket, tIdx))}
          </div>
        ) : (
          <div className="card-3d rounded-3xl p-6 border border-amber-500/25 text-center space-y-3">
            <div className="text-sm font-black text-amber-300">
              در این دور هیچ برگه‌ای ثبت نشده است
            </div>
            <p className="text-xs text-slate-400">
              می‌توانید به لابی برگردید و اتاق دیگری را انتخاب کنید یا منتظر شروع دور بعدی بمانید.
            </p>
            <button
              onClick={onLeaveRoom}
              className="px-5 py-2.5 rounded-xl btn-3d-gold text-slate-950 font-black text-xs"
            >
              بازگشت به تالارها
            </button>
          </div>
        )}
      </div>

      {/* 90 Ball Board Modal */}
      <BallBoardModal
        isOpen={isBoardOpen}
        onClose={() => setIsBoardOpen(false)}
        drawnNumbers={room.drawnNumbers}
        currentDrawnNumber={room.currentDrawnNumber}
      />

      {/* Celebratory Luxury Gold 'Winner' Overlay */}
      <CelebratoryWinnerOverlay
        isOpen={showWinnerOverlay}
        onClose={() => setShowWinnerOverlay(false)}
        room={room}
        currentUser={user}
        onLeaveToLobby={onLeaveRoom}
        onPlayNextRound={() => {
          setShowWinnerOverlay(false);
          socket.emit('start:game_now', { roomId: room.id });
        }}
      />
    </div>
  );
};
