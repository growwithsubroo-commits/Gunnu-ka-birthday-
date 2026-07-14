import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Gift, BookOpen, MessageSquare, Shield, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Memory, Wish, BirthdayState } from './types';
import MusicPlayer from './components/MusicPlayer';
import MemoryCard from './components/MemoryCard';
import WishBoard from './components/WishBoard';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [state, setState] = useState<BirthdayState>({ memories: [], wishes: [] });
  const [activeTab, setActiveTab] = useState<'garden' | 'wishes' | 'admin'>('garden');
  const [isGiftOpened, setIsGiftOpened] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Countdown timer calculation
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0, isBirthday: false });

  // Load backend state on mount
  const fetchState = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/state');
      if (!response.ok) throw new Error("Could not pull state");
      const data = await response.json();
      setState(data);
      setApiError('');
    } catch (err: any) {
      console.error(err);
      setApiError("Express backend is booting up. Stand by! 🌟");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    
    // Check if admin session exists locally
    const savedSession = localStorage.getItem('gunu_admin_session');
    if (savedSession === 'true') {
      setIsAdminLoggedIn(true);
    }
  }, []);

  // Sync Countdown to Tomorrow's Birthday
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      
      // Target: Tomorrow (sister Gunnu's birthday)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0); // Midnight
      
      const difference = tomorrow.getTime() - now.getTime();
      
      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isBirthday: true });
        return;
      }
      
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);
      
      setTimeLeft({ hours, minutes, seconds, isBirthday: false });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  // API Call: Add Memory
  const handleAddMemory = async (memoryData: Partial<Memory>) => {
    try {
      const response = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memoryData)
      });
      if (!response.ok) throw new Error("Failed to save memory");
      await fetchState();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // API Call: Delete Memory
  const handleDeleteMemory = async (id: string) => {
    try {
      const response = await fetch(`/api/memories/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error("Failed to delete memory");
      await fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // API Call: Add Wish
  const handleAddWish = async (wishData: Partial<Wish>) => {
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wishData)
      });
      if (!response.ok) throw new Error("Failed to save wish");
      await fetchState();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // API Call: Delete Wish
  const handleDeleteWish = async (id: string) => {
    try {
      const response = await fetch(`/api/wishes/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error("Failed to delete wish");
      await fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // API Call: Like Memory Card
  const handleLikeMemory = async (id: string) => {
    try {
      const response = await fetch(`/api/memories/${id}/like`, {
        method: 'POST'
      });
      if (!response.ok) throw new Error("Failed to like memory");
      
      // Update local state immediately for instant client response
      setState(prev => ({
        ...prev,
        memories: prev.memories.map(m => m.id === id ? { ...m, likes: (m.likes || 0) + 1 } : m)
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem('gunu_admin_session', 'true');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('gunu_admin_session');
    setActiveTab('garden');
  };

  return (
    <div className="min-h-screen bg-cream-mesh text-stone-800 font-sans relative overflow-x-hidden selection:bg-pink-200 selection:text-pink-900 pb-20">
      
      {/* 3D GIFT UNBOXING OVERLAY */}
      <AnimatePresence>
        {!isGiftOpened && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -100 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-50 bg-neutral-950 flex flex-col items-center justify-center p-4 text-center overflow-hidden"
          >
            {/* Ambient Starry particles */}
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
            
            {/* Floating Bokeh rings */}
            <div className="absolute w-72 h-72 rounded-full bg-pink-500/10 blur-3xl -top-20 -left-20 animate-pulse-slow"></div>
            <div className="absolute w-72 h-72 rounded-full bg-amber-500/10 blur-3xl -bottom-20 -right-20 animate-pulse-slow"></div>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative max-w-md w-full"
            >
              {/* 3D Box Illustration */}
              <div className="relative w-48 h-48 mx-auto mb-8 animate-float">
                {/* Ribbon decoration */}
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-b from-pink-400 to-pink-500 z-10 rounded-sm shadow-sm"></div>
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-8 bg-gradient-to-r from-pink-400 to-pink-500 z-10 rounded-sm shadow-sm"></div>
                
                {/* Satin Bow */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-14 h-14 bg-pink-400 rounded-full flex items-center justify-center z-20 border-2 border-pink-300 shadow">
                  <div className="w-8 h-8 rounded-full bg-pink-500 border border-pink-300 animate-ping"></div>
                </div>

                {/* Box body */}
                <div className="absolute inset-0 bg-pink-100 rounded-3xl border border-pink-200/50 shadow-lg flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-2 border-2 border-dashed border-pink-300/40 rounded-2xl flex items-center justify-center">
                    <Gift className="w-14 h-14 text-pink-500 opacity-80" />
                  </div>
                </div>
              </div>

              {/* Invitation Text */}
              <h1 className="font-display font-black text-4xl md:text-5xl text-neutral-100 tracking-tight mb-3 leading-tight">
                For My Sister, Gunnu
              </h1>
              <p className="font-sans text-neutral-300 text-sm md:text-base max-w-xs mx-auto mb-8 leading-relaxed font-semibold">
                You have received a magical memory garden. Unwrap Gunu's birthday secret below. 🤍
              </p>

              {/* Unlock Action */}
              <button
                id="unwrap-gift-btn"
                onClick={() => setIsGiftOpened(true)}
                className="px-10 py-4 bg-pink-500 hover:bg-pink-600 text-white font-black rounded-full transition-all shadow-lg hover:shadow-pink-500/20 hover:scale-105 flex items-center gap-2 mx-auto cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>Tap to Unwrap</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* MAIN BIRTHDAY GARDEN PAGE */}
      <div className="max-w-6xl mx-auto px-4 pt-12">
        
        {/* TOP STATUS / FLOATING ALERTS */}
        {apiError && (
          <div className="max-w-md mx-auto mb-6 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 flex gap-3 items-center shadow-sm">
            <RefreshCw className="w-5 h-5 text-amber-500 animate-spin shrink-0" />
            <div className="text-xs font-semibold leading-normal">{apiError}</div>
          </div>
        )}

        {/* HERO GREETING CONTAINER */}
        <header className="text-center mb-10 relative">
          {/* Aesthetic sparkles in margin */}
          <div className="absolute -top-6 left-12 opacity-40 animate-float text-pink-400">✨</div>
          <div className="absolute top-24 right-16 opacity-30 animate-float text-pink-300" style={{ animationDelay: '2s' }}>🌸</div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isGiftOpened ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            {/* Header Mini Badge */}
            <span className="font-display text-xs text-pink-600 font-bold bg-pink-50 border border-pink-200 px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
              Happy Birthday Gunnu! 🎂
            </span>

            {/* Title Display */}
            <h1 className="font-display text-5xl md:text-7xl text-gray-800 font-black tracking-tight leading-none">
              Gunnu's Celebration Garden
            </h1>
            
            {/* Subtitle */}
            <p className="font-sans text-neutral-600 text-sm md:text-base max-w-lg mx-auto leading-relaxed font-semibold">
              A digital visual memory canvas prepared with endless love by your sister <span className="font-serif italic font-black text-pink-600">Gunu</span>. Explore our polaroids, letters, and songs! 🌸
            </p>

            {/* COUNTDOWN COMPONENT */}
            <div className="flex justify-center gap-3 md:gap-4 mt-6">
              {timeLeft.isBirthday ? (
                <div className="px-6 py-3 bg-pink-500 text-white rounded-2xl font-serif italic font-bold shadow-md text-lg animate-float">
                  🎉 It's your birthday today, Gunnu! Celebrate life! 💖
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-white border-2 border-pink-100 p-2.5 px-4 rounded-full shadow-md text-xs font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
                  <span className="text-neutral-500">Birthday Countdown:</span>
                  <span className="font-mono text-pink-600 bg-pink-50 border border-pink-100 rounded px-2 py-0.5">{String(timeLeft.hours).padStart(2, '0')}h</span>
                  <span className="font-mono text-pink-600 bg-pink-50 border border-pink-100 rounded px-2 py-0.5">{String(timeLeft.minutes).padStart(2, '0')}m</span>
                  <span className="font-mono text-pink-600 bg-pink-50 border border-pink-100 rounded px-2 py-0.5">{String(timeLeft.seconds).padStart(2, '0')}s</span>
                </div>
              )}
            </div>
          </motion.div>
        </header>

        {/* FLOATING VIRTUAL TURNTABLE PLAYER */}
        <div className="flex justify-center mb-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isGiftOpened ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full max-w-sm"
          >
            <MusicPlayer />
          </motion.div>
        </div>

        {/* PILL NAVIGATION */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-white/95 p-1.5 rounded-full border-2 border-pink-100 shadow-md">
            {[
              { id: 'garden', label: 'Memory Garden', icon: BookOpen },
              { id: 'wishes', label: 'Wish Board', icon: MessageSquare },
              { id: 'admin', label: 'Admin Studio', icon: Shield }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  id={`nav-tab-${tab.id}`}
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs font-black transition-all cursor-pointer ${
                    isActive
                      ? 'bg-pink-500 text-white shadow-sm'
                      : 'text-stone-600 hover:text-pink-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB WORKSPACE */}
        <main className="min-h-[500px]">
          <AnimatePresence mode="wait">
            
            {/* 1. GARDEN TAB (3D CARDS GRID) */}
            {activeTab === 'garden' && (
              <motion.div
                key="garden-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-3">
                    <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-serif text-sm italic text-neutral-500">Unearthing memory cards...</p>
                  </div>
                ) : (
                  <div>
                    {state.memories.length === 0 ? (
                      <div className="text-center py-20 bg-white border-4 border-dashed border-pink-200 rounded-[32px] shadow-sm">
                        <span className="text-4xl block mb-3 animate-float">🌸</span>
                        <h3 className="font-serif text-xl font-semibold text-neutral-700">Garden is waiting to bloom</h3>
                        <p className="font-sans text-xs text-neutral-400 mt-1 max-w-xs mx-auto">Login to the Admin Studio tab as Gunu to plant your photos, letters, and videos.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {state.memories.map((mem) => (
                          <MemoryCard
                            key={mem.id}
                            memory={mem}
                            isAdmin={isAdminLoggedIn}
                            onDelete={handleDeleteMemory}
                            onLike={handleLikeMemory}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* 2. WISH BOARD TAB */}
            {activeTab === 'wishes' && (
              <motion.div
                key="wishes-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <WishBoard
                    wishes={state.wishes}
                    onAddWish={handleAddWish}
                  />
                )}
              </motion.div>
            )}

            {/* 3. ADMIN PANEL TAB */}
            {activeTab === 'admin' && (
              <motion.div
                key="admin-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <AdminPanel
                  onAddMemory={handleAddMemory}
                  onDeleteMemory={handleDeleteMemory}
                  onDeleteWish={handleDeleteWish}
                  memories={state.memories}
                  wishes={state.wishes}
                  onLogout={handleAdminLogout}
                  onLoginSuccess={handleAdminLoginSuccess}
                  isLoggedIn={isAdminLoggedIn}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* FOOTER */}
        <footer className="mt-20 border-t-2 border-pink-100 pt-6 text-center text-xs text-pink-600/70 space-y-1 font-semibold">
          <p className="font-serif italic">"Sisters are like stars. You don't always see them, but you know they're always there." 🤍</p>
          <p className="font-sans text-[10px]">Crafted for sister Gunnu with eternal love by Gunu • 2026</p>
        </footer>

      </div>
    </div>
  );
}
