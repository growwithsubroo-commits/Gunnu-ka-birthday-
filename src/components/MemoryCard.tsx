import React, { useState } from 'react';
import { Heart, Trash2, Calendar, User, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { Memory } from '../types';

interface MemoryCardProps {
  key?: string;
  memory: Memory;
  isAdmin: boolean;
  onDelete: (id: string) => void;
  onLike: (id: string) => void;
}

export default function MemoryCard({ memory, isAdmin, onDelete, onLike }: MemoryCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({ transform: 'rotateX(0deg) rotateY(0deg)' });
  const [heartScale, setHeartScale] = useState(1);

  // Gentle 3D tilt hover effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within element
    const y = e.clientY - rect.top;  // y position within element
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Max rotation 10 degrees
    const rotateX = ((centerY - y) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    });
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartScale(1.4);
    setTimeout(() => setHeartScale(1), 200);
    onLike(memory.id);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this memory forever?")) {
      onDelete(memory.id);
    }
  };

  // Background gradient map for letter styles
  const letterStyles = {
    rose: "bg-gradient-to-br from-rose-50 to-pink-100 text-neutral-800 border-rose-200",
    gold: "bg-gradient-to-br from-amber-50 to-orange-100 text-neutral-800 border-amber-200",
    lavender: "bg-gradient-to-br from-violet-50 to-purple-100 text-neutral-800 border-purple-200",
    starry: "bg-gradient-to-br from-indigo-950 to-slate-900 text-slate-100 border-indigo-900",
    cream: "bg-gradient-to-br from-neutral-50 to-stone-100 text-neutral-800 border-stone-200"
  };

  const selectedBgStyle = memory.backgroundStyle || 'rose';

  return (
    <div
      className="relative w-full h-[420px] cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
      style={{ perspective: '1000px' }}
    >
      <motion.div
        className="w-full h-full relative transition-transform duration-700"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        {/* FRONT SIDE */}
        <div
          id={`card-front-${memory.id}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            ...tiltStyle,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className="absolute inset-0 w-full h-full rounded-[32px] p-6 shadow-vibrant border-4 border-pink-100 flex flex-col justify-between transition-all duration-300 group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] overflow-hidden bg-white"
        >
          {/* Decorative Sparkle Highlights */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-pink-200/40 to-transparent pointer-events-none rounded-tr-[28px]"></div>
          
          {/* Header */}
          <div className="flex justify-between items-center z-10">
            <span className="font-display text-xs text-pink-600 font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-pink-100/60 border border-pink-200/50">
              {memory.type}
            </span>
            <div className="flex items-center gap-1.5 text-pink-400 font-mono text-xs font-semibold">
              <Calendar className="w-3.5 h-3.5 text-pink-400" />
              <span>{memory.date}</span>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 flex flex-col justify-center items-center my-4 overflow-hidden z-10 w-full">
            {memory.type === 'letter' ? (
              /* Envelope style preview for letters */
              <div className="flex flex-col items-center justify-center w-full h-full text-center">
                <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4 shadow-sm border border-pink-200 animate-float">
                  <span className="text-3xl">✉️</span>
                </div>
                <h3 className="font-serif text-2xl text-gray-800 font-black italic leading-tight px-3">
                  {memory.title}
                </h3>
                <div className="mt-4 flex items-center gap-1 text-xs text-pink-500 font-bold tracking-wide uppercase">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Tap to open sister's letter</span>
                </div>
              </div>
            ) : memory.type === 'video' ? (
              /* Video Polaroid frame representation */
              <div className="relative w-full h-56 bg-neutral-900 rounded-2xl overflow-hidden border-2 border-pink-100 shadow-inner flex items-center justify-center">
                <video
                  src={memory.url}
                  className="w-full h-full object-cover opacity-80"
                  muted
                  loop
                  playsInline
                />
                {/* Visual Video Badge overlay */}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/10 transition-colors">
                  <div className="w-12 h-12 bg-white/95 rounded-full flex items-center justify-center shadow-md border-2 border-pink-200">
                    <span className="text-xl text-pink-500 ml-0.5">▶</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Image Polaroid frame representation */
              <div className="relative w-full h-56 bg-neutral-100 rounded-2xl overflow-hidden border-2 border-pink-100 shadow-inner">
                <img
                  src={memory.url}
                  alt={memory.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-pink-500/5 mix-blend-color"></div>
              </div>
            )}
          </div>

          {/* Footer for non-letter items */}
          {memory.type !== 'letter' && (
            <div className="z-10 mt-2 border-t border-pink-100 pt-3 flex justify-between items-center w-full">
              <div className="truncate pr-3">
                <h3 className="font-display font-black text-gray-800 text-lg leading-tight truncate">
                  {memory.title}
                </h3>
                <p className="font-sans text-xs text-neutral-500 truncate mt-0.5 font-medium">
                  Shared by {memory.sender}
                </p>
              </div>
              
              {/* Tap to view prompt */}
              <div className="flex items-center gap-1.5 text-pink-500 text-xs font-bold shrink-0">
                <span>View story</span>
                <span>→</span>
              </div>
            </div>
          )}

          {/* Simple letter footer */}
          {memory.type === 'letter' && (
            <div className="text-center z-10 border-t border-pink-100 pt-3 w-full">
              <p className="font-serif text-sm italic text-neutral-500">
                with love, {memory.sender}
              </p>
            </div>
          )}
        </div>


        {/* BACK SIDE (FLIPPED REVEAL) */}
        <div
          id={`card-back-${memory.id}`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
          className={`absolute inset-0 w-full h-full rounded-[32px] p-6 shadow-vibrant border-4 flex flex-col justify-between overflow-hidden ${
            memory.type === 'letter' 
              ? letterStyles[selectedBgStyle]
              : "bg-white border-pink-200 text-neutral-800"
          }`}
        >
          {/* Header */}
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs opacity-60">
              Story Behind The Photo
            </span>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  id={`delete-mem-${memory.id}`}
                  onClick={handleDeleteClick}
                  className="p-1.5 bg-rose-500/10 text-rose-600 rounded-full hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                  title="Delete memory"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="text-xs opacity-60 font-mono">{memory.date}</span>
            </div>
          </div>

          {/* Letter / Story Scroll Area */}
          <div className="flex-1 flex flex-col justify-center my-4 overflow-y-auto no-scrollbar pr-1">
            {memory.type === 'letter' ? (
              <div className="text-center py-2">
                <p className="font-serif text-lg leading-relaxed italic whitespace-pre-line text-neutral-800">
                  "{memory.caption}"
                </p>
              </div>
            ) : (
              <div className="text-left py-2">
                <h4 className="font-serif font-bold text-xl text-neutral-900 mb-2 leading-snug">
                  {memory.title}
                </h4>
                <p className="font-sans text-sm leading-relaxed text-neutral-700 whitespace-pre-line">
                  {memory.caption}
                </p>
              </div>
            )}
          </div>

          {/* Footer Action area */}
          <div className="border-t border-rose-100 pt-3 flex justify-between items-center mt-auto w-full">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-serif italic text-sm text-neutral-600">
                Always, {memory.sender}
              </span>
            </div>

            {/* Like Interactive Button */}
            <button
              id={`like-btn-${memory.id}`}
              onClick={handleLikeClick}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 rounded-full transition-all text-xs font-semibold shadow-sm"
              style={{ transform: `scale(${heartScale})` }}
            >
              <Heart className={`w-4 h-4 fill-current ${memory.likes && memory.likes > 0 ? 'scale-110 text-rose-500' : 'text-rose-400'}`} />
              <span>{memory.likes || 0} Likes</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
