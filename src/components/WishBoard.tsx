import React, { useState } from 'react';
import { Send, Sparkles, User, Heart, Gift } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Wish } from '../types';

interface WishBoardProps {
  wishes: Wish[];
  onAddWish: (wish: Partial<Wish>) => Promise<any>;
}

const AVATARS = ["🌸", "🎂", "💖", "🧸", "🕊️", "✨", "🌙", "🎁", "🍭", "🦄", "⭐", "🦋"];

export default function WishBoard({ wishes, onAddWish }: WishBoardProps) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [text, setText] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !text) return;

    setIsSubmitting(true);
    try {
      await onAddWish({
        name,
        relation: relation || "Friend",
        text,
        avatar: selectedAvatar
      });
      
      // Reset
      setName('');
      setRelation('');
      setText('');
      setSelectedAvatar(AVATARS[Math.floor(Math.random() * AVATARS.length)]);
    } catch (err) {
      console.error("Failed to post wish:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Pastel sticky-note backgrounds
  const noteColors = [
    "bg-pink-50/90 border-pink-200 text-pink-950",
    "bg-amber-50/90 border-amber-200 text-amber-950",
    "bg-blue-50/90 border-blue-200 text-blue-950",
    "bg-purple-50/90 border-purple-200 text-purple-950",
    "bg-orange-50/90 border-orange-200 text-orange-950",
    "bg-emerald-50/90 border-emerald-200 text-emerald-950"
  ];

  return (
    <div id="wish-board-section" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* 1. LEFT COLUMN: POST A WISH FORM */}
      <div className="lg:col-span-1 bg-white border-4 border-pink-100 rounded-[32px] p-6 md:p-8 shadow-vibrant">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center border border-pink-200">
            <Gift className="w-5 h-5 text-pink-500 animate-float" />
          </div>
          <h3 className="font-display text-2xl text-gray-800 font-black tracking-tight">Bless Gunnu</h3>
        </div>
        <p className="font-sans text-neutral-500 text-xs mb-6">Leave a heartwarming birthday blessing or beautiful memory wish on her board!</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar picker */}
          <div>
            <label className="block text-[10px] font-black text-pink-600 uppercase tracking-wider mb-2">Select Your Icon</label>
            <div className="flex flex-wrap gap-2 justify-between bg-pink-50/50 p-2 rounded-2xl border border-pink-100">
              {AVATARS.map((av) => (
                <button
                  id={`avatar-${av}`}
                  key={av}
                  type="button"
                  onClick={() => setSelectedAvatar(av)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all ${
                    selectedAvatar === av
                      ? 'bg-pink-500 text-white shadow-sm scale-110 border border-pink-400 font-bold'
                      : 'hover:bg-pink-100 hover:scale-105'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Your Name</label>
              <input
                id="wish-form-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gunu, Auntie"
                className="w-full px-3 py-2.5 rounded-xl bg-pink-50/20 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent text-xs font-sans font-medium text-gray-800"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Relation</label>
              <input
                id="wish-form-relation"
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="e.g. Sister, Mom, Friend"
                className="w-full px-3 py-2.5 rounded-xl bg-pink-50/20 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent text-xs font-sans font-medium text-gray-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Your Blessings & Wishes</label>
            <textarea
              id="wish-form-text"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Wishing you a year full of laughter, love, starry skies and perfect desserts! ✨🎂"
              className="w-full px-3 py-2.5 rounded-xl bg-pink-50/20 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent text-xs font-sans font-medium text-gray-800 whitespace-pre-wrap"
              required
            ></textarea>
          </div>

          <button
            id="wish-submit"
            type="submit"
            disabled={isSubmitting || !name || !text}
            className="w-full py-3.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-200 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 text-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Pin Blessing to Board</span>
          </button>
        </form>
      </div>

      {/* 2. RIGHT 2 COLUMNS: MEMORY GRID BOARD OF WISHES */}
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between mb-4 px-2">
          <h4 className="font-display text-xl font-black text-gray-800">Gunnu's Wish Board</h4>
          <span className="font-mono text-xs text-pink-600 font-bold bg-pink-50 border border-pink-100 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 text-pink-400 animate-pulse" />
            <span>{wishes.length} Warm Wishes</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
          <AnimatePresence initial={false}>
            {wishes.map((wish, index) => {
              const bgClass = noteColors[index % noteColors.length];
              return (
                <motion.div
                  key={wish.id}
                  initial={{ opacity: 0, scale: 0.9, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className={`${bgClass} border-2 rounded-[24px] p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all relative overflow-hidden`}
                >
                  {/* Pin Circle Effect */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-pink-300 rounded-full shadow-inner border border-white"></div>
                  
                  <div className="flex gap-3 items-start mt-1">
                    <span className="text-2xl shrink-0 mt-0.5">{wish.avatar || "🎈"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <h5 className="font-sans font-black text-sm text-gray-800 truncate">{wish.name}</h5>
                        {wish.relation && (
                          <span className="text-[10px] font-display text-pink-600 font-bold uppercase tracking-wider bg-white/70 px-1.5 py-0.5 rounded border border-pink-200/50 shrink-0 shadow-sm">
                            {wish.relation}
                          </span>
                        )}
                      </div>
                      <p className="font-sans text-xs text-gray-700 leading-relaxed whitespace-pre-wrap mt-2 italic font-semibold">
                        "{wish.text}"
                      </p>
                      
                      {/* Heart Accent Decoration */}
                      <div className="flex items-center gap-1 text-[10px] text-pink-400 mt-4 font-mono font-semibold">
                        <Heart className="w-2.5 h-2.5 text-pink-500 fill-current" />
                        <span>Pinned with sister's love</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
