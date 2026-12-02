/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Volume2,
  VolumeX,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { User } from '../types';
import { updateProfile } from '../services/api';
import { PWAInstallBanner } from '../components/PWAInstallBanner';

interface ProfileViewProps {
  user: User | null;
  isMuted: boolean;
  isAdminActive?: boolean;
  onToggleMute: () => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenAdminPanel: () => void;
  onUpdateUser: (u: Partial<User>) => void;
  onBack?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  isMuted,
  isAdminActive,
  onToggleMute,
  onLogout,
  onOpenAuth,
  onOpenAdminPanel,
  onUpdateUser,
  onBack,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editUsername, setEditUsername] = useState(user?.username || '');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setEditName(user?.name || '');
    setEditUsername(user?.username || '');
  }, [user?.name, user?.username]);

  const displayName = user?.name || 'کاربر دبرنا لند';
  const displayPhone = user?.phone || '—';
  const displayUsername = user?.username || 'player';
  const displayDate = user?.createdAt || 'هم‌اکنون';
  const gamesPlayed = user?.stats.gamesPlayed || 0;
  const wins = user?.stats.wins || 0;
  const winPercent = gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0;

  const handleSave = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }
    setFeedback(null);
    setIsSaving(true);
    try {
      const res = await updateProfile({
        userId: user.id,
        name: editName.trim(),
        username: editUsername.trim(),
      });
      onUpdateUser({ name: res.user.name, username: res.user.username });
      setIsEditing(false);
      setFeedback({ type: 'success', text: 'تغییرات پروفایل با موفقیت ذخیره شد.' });
    } catch (e) {
      setFeedback({
        type: 'error',
        text: e instanceof Error ? e.message : 'خطا در ذخیره اطلاعات پروفایل',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 pb-24 pt-1 max-w-4xl mx-auto px-3 sm:px-4 animate-fade-in text-right">
      {/* Top Header */}
      <div className="relative flex items-center justify-between pb-2 mb-1">
        {onBack ? (
          <button
            onClick={onBack}
            className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            title="بازگشت"
            aria-label="بازگشت"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-11" />
        )}

        <div className="text-center absolute inset-x-0 pointer-events-none">
          <h1 className="text-base sm:text-lg font-black text-white">پروفایل من</h1>
        </div>

        <div className="w-11" />
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. Top User Card */}
      <div className="rounded-3xl card-3d border border-amber-500/35 p-6 shadow-2xl text-center flex flex-col items-center justify-center space-y-2 glow-gold">
        <div className="w-16 h-16 rounded-full ball-3d p-0.5 shadow-xl flex items-center justify-center mb-1 border-2 border-amber-300">
          <div className="w-full h-full rounded-full bg-[#120e04] flex items-center justify-center text-amber-300 font-black text-2xl">
            {displayName[0] || 'د'}
          </div>
        </div>

        <h2 className="text-base sm:text-lg font-black text-white">{displayName}</h2>
        <div className="text-xs text-slate-400 font-mono">{displayPhone}</div>
        <div className="text-xs text-[#FFE600] font-mono font-bold">@{displayUsername}</div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#08090d] border border-amber-500/25 text-[11px] text-amber-300/90 font-bold mt-2">
          <span>عضو از {displayDate}</span>
        </div>
      </div>

      {/* 2. Middle 3 Metric Boxes */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl card-3d border border-amber-500/25 p-3 sm:p-4 text-center">
          <div className="text-base sm:text-lg font-black font-mono tabular-nums text-[#FFE600]">
            {gamesPlayed.toLocaleString('fa-IR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-bold">بازی</div>
        </div>

        <div className="rounded-2xl card-3d border border-amber-500/25 p-3 sm:p-4 text-center">
          <div className="text-base sm:text-lg font-black font-mono tabular-nums text-[#FFE600]">
            {wins.toLocaleString('fa-IR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-bold">برد</div>
        </div>

        <div className="rounded-2xl card-3d border border-amber-500/25 p-3 sm:p-4 text-center">
          <div className="text-base sm:text-lg font-black font-mono tabular-nums text-[#FFE600]">
            %{winPercent.toLocaleString('fa-IR')}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-bold">درصد برد</div>
        </div>
      </div>

      {/* PWA Web App Banner */}
      <PWAInstallBanner />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* 3. Section: اطلاعات شخصی */}
        <div className="rounded-2xl card-3d border border-amber-500/25 p-4 sm:p-5 shadow-lg space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-amber-300 pb-2 border-b border-amber-500/20">
            <span className="flex items-center gap-1.5">
              <UserIcon className="w-4 h-4" />
              <span>اطلاعات شخصی</span>
            </span>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditName(user?.name || '');
                  setEditUsername(user?.username || '');
                }}
                className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px]"
              >
                <X className="w-3.5 h-3.5" />
                <span>انصراف</span>
              </button>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-400 shrink-0">نام و نام خانوادگی</span>
              {isEditing ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="min-w-0 flex-1 max-w-[180px] h-9 bg-slate-950 border border-amber-500/40 rounded-lg px-2.5 text-white text-xs outline-none"
                />
              ) : (
                <span className="font-bold text-white truncate">{displayName}</span>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-400 shrink-0">شماره موبایل</span>
              <span className="font-mono text-slate-200" dir="ltr">
                {displayPhone}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-400 shrink-0">نام کاربری</span>
              {isEditing ? (
                <input
                  type="text"
                  dir="ltr"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="min-w-0 flex-1 max-w-[180px] h-9 bg-slate-950 border border-amber-500/40 rounded-lg px-2.5 text-white text-xs font-mono outline-none"
                />
              ) : (
                <span className="font-mono font-bold text-amber-300 truncate">@{displayUsername}</span>
              )}
            </div>
          </div>
        </div>

        {/* 4. Section: تنظیمات */}
        <div className="rounded-2xl bg-[#0e162f] border border-slate-800 p-4 sm:p-5 shadow-lg space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-white pb-2 border-b border-slate-800">
            <span>تنظیمات و مدیریت</span>
          </div>

          {/* ویرایش اطلاعات */}
          <button
            type="button"
            disabled={isSaving}
            onClick={() => {
              if (isEditing) handleSave();
              else setIsEditing(true);
            }}
            className="w-full min-h-[46px] p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between transition-all disabled:opacity-50"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <UserIcon className="w-4 h-4 text-amber-400" />
              <span>{isEditing ? (isSaving ? 'در حال ذخیره...' : 'ذخیره تغییرات پروفایل') : 'ویرایش اطلاعات'}</span>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400" />
          </button>

          {/* صدا و گوینده فارسی */}
          <button
            type="button"
            onClick={onToggleMute}
            className="w-full min-h-[46px] p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
              <span>صدای گوینده و افکت‌های بازی</span>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                isMuted
                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {isMuted ? 'بی‌صدا' : 'فعال'}
            </span>
          </button>

          {/* ورود به پنل مدیریت (ادمین) */}
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="w-full min-h-[46px] p-3.5 rounded-xl bg-gradient-to-r from-[#1f1805] to-[#111524] hover:from-[#2c2108] hover:to-[#171c2e] border border-amber-500/40 flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-2 text-xs font-black text-[#FFE600]">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>{isAdminActive ? 'بازگشت به پنل مدیریت' : 'ورود به پنل مدیریت (ادمین)'}</span>
            </div>
            <ChevronLeft className="w-4 h-4 text-amber-400" />
          </button>

          {/* خروج از حساب */}
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[46px] p-3.5 rounded-xl bg-slate-900/60 hover:bg-rose-500/10 border border-slate-800/80 flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-rose-400">
              <LogOut className="w-4 h-4" />
              <span>خروج از حساب</span>
            </div>
            <ChevronLeft className="w-4 h-4 text-rose-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
