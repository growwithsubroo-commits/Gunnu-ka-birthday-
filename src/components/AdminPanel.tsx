import React, { useState, useRef } from 'react';
import { Lock, Unlock, Upload, FileText, Video, Image, Plus, Check, LogOut, ArrowRight, X, AlertCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Memory, Wish } from '../types';

interface AdminPanelProps {
  onAddMemory: (memory: Partial<Memory>) => Promise<any>;
  onDeleteMemory: (id: string) => void;
  onDeleteWish: (id: string) => void;
  memories: Memory[];
  wishes: Wish[];
  onLogout: () => void;
  onLoginSuccess: () => void;
  isLoggedIn: boolean;
}

export default function AdminPanel({
  onAddMemory,
  onDeleteMemory,
  onDeleteWish,
  memories,
  wishes,
  onLogout,
  onLoginSuccess,
  isLoggedIn
}: AdminPanelProps) {
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Memory Creation Form State
  const [type, setType] = useState<'image' | 'video' | 'letter'>('image');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [dateStr, setDateStr] = useState('Tomorrow');
  const [bgStyle, setBgStyle] = useState<'rose' | 'gold' | 'lavender' | 'starry' | 'cream'>('rose');
  
  // Media source choices
  const [mediaSource, setMediaSource] = useState<'upload' | 'url'>('upload');
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Simple authentication check
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin123' && password === 'Admin@124') {
      setLoginError('');
      onLoginSuccess();
    } else {
      setLoginError('Invalid Gunu credentials. Please try again! 💕');
    }
  };

  // Base64 file reader and uploader
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    
    // Check type
    if (type === 'image' && !file.type.startsWith('image/')) {
      setUploadError("Please upload an image file (PNG, JPG, WEBP)!");
      return;
    }
    if (type === 'video' && !file.type.startsWith('video/')) {
      setUploadError("Please upload a video file (MP4, WEBM)!");
      return;
    }

    setUploadProgress(true);
    setUploadError('');

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            base64Data
          })
        });

        if (!response.ok) throw new Error("Upload failed");
        
        const data = await response.json();
        setUploadedUrl(data.url);
      } catch (err) {
        console.error("Upload error:", err);
        setUploadError("Failed to upload file to backend. Try pasting an external URL instead!");
      } finally {
        setUploadProgress(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const urlValue = type === 'letter' ? '' : (mediaSource === 'url' ? mediaUrl : uploadedUrl);
    
    if (type !== 'letter' && !urlValue) {
      alert("Please upload a media file or paste a working image/video URL!");
      return;
    }

    try {
      await onAddMemory({
        type,
        title,
        caption,
        date: dateStr || "Today",
        url: urlValue,
        backgroundStyle: type === 'letter' ? bgStyle : undefined,
        sender: "Gunu"
      });

      // Reset form on success
      setTitle('');
      setCaption('');
      setUploadedUrl('');
      setMediaUrl('');
      alert("Added memory card successfully! ✨");
    } catch (err) {
      alert("Failed to save memory.");
    }
  };

  return (
    <div id="admin-control-panel" className="w-full max-w-4xl mx-auto px-4 py-8">
      {!isLoggedIn ? (
        /* LOGIN MODE */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto rounded-[32px] bg-white border-4 border-pink-100 p-8 shadow-vibrant text-center"
        >
          <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6 border border-pink-200">
            <Lock className="w-6 h-6 text-pink-500 animate-float" />
          </div>
          <h2 className="font-display text-3xl text-gray-800 font-black tracking-tight mb-2">Gunu's Admin Lounge</h2>
          <p className="font-sans text-neutral-500 text-sm mb-6">Verify your sisterly key to add precious memories & wishes</p>
          
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-pink-600 uppercase tracking-wider mb-1.5 ml-1">Username</label>
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin123"
                className="w-full px-4 py-3 rounded-xl bg-pink-50/20 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all font-medium text-gray-800"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-pink-600 uppercase tracking-wider mb-1.5 ml-1">Password</label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-pink-50/20 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent transition-all font-medium text-gray-800"
                required
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 text-pink-600 bg-pink-50 p-3 rounded-lg text-xs font-semibold border border-pink-100 mt-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              id="admin-login-submit"
              type="submit"
              className="w-full mt-2 py-3.5 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Unlock Admin Panel</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      ) : (
        /* LOGGED IN MODE */
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-pink-100 pb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-pink-100 border border-pink-200 rounded-full flex items-center justify-center">
                  <Unlock className="w-4 h-4 text-pink-600" />
                </div>
                <h2 className="font-display text-3xl text-gray-800 font-black tracking-tight">Sister Gunu's Workshop</h2>
              </div>
              <p className="font-sans text-neutral-500 text-sm mt-1 font-medium">Add beautiful visual card secrets and oversee sisterly wishes.</p>
            </div>
            <button
              id="admin-logout-btn"
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2.5 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-xl transition-all text-xs font-bold border border-pink-200 shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Studio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT 2 COLUMNS: ADD MEMORY FORM */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border-4 border-pink-100 rounded-[32px] p-6 md:p-8 shadow-vibrant">
                <h3 className="font-display text-2xl text-gray-800 font-black mb-6 flex items-center gap-2">
                  <Plus className="w-6 h-6 text-pink-500" />
                  <span>Create Aesthetic Card</span>
                </h3>

                <form onSubmit={handleFormSubmit} className="space-y-6">
                  {/* TYPE SELECTOR */}
                  <div>
                    <label className="block text-xs font-bold text-pink-600 uppercase tracking-wider mb-2.5 ml-1">Card Type</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'image', label: 'Photo Polaroid', icon: Image },
                        { id: 'video', label: 'Video Clip', icon: Video },
                        { id: 'letter', label: 'Wishes Letter', icon: FileText }
                      ].map((item) => {
                        const Icon = item.icon;
                        const isSel = type === item.id;
                        return (
                          <button
                            id={`type-btn-${item.id}`}
                            key={item.id}
                            type="button"
                            onClick={() => { setType(item.id as any); setUploadedUrl(''); }}
                            className={`py-3.5 px-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1.5 font-sans text-xs font-black ${
                              isSel
                                ? 'bg-pink-500 text-white border-pink-400 shadow-sm scale-[1.02]'
                                : 'bg-white border-neutral-200 text-stone-600 hover:bg-pink-50/50'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* TITLE INPUT */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5 ml-1">Card Heading</label>
                      <input
                        id="form-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={type === 'letter' ? "Dear sister Gunnu..." : "Our Late Night Picnic"}
                        className="w-full px-4 py-3 rounded-xl bg-pink-50/10 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 font-medium text-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5 ml-1">Handwritten Date/Tag</label>
                      <input
                        id="form-date"
                        type="text"
                        value={dateStr}
                        onChange={(e) => setDateStr(e.target.value)}
                        placeholder="e.g., Summer 2026, Birthday Eve"
                        className="w-full px-4 py-3 rounded-xl bg-pink-50/10 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 font-medium text-gray-800"
                        required
                      />
                    </div>
                  </div>

                  {/* MEDIA UPLOADER (FOR PHOTO/VIDEO) */}
                  {type !== 'letter' && (
                    <div className="bg-pink-50/20 p-4 rounded-2xl border border-pink-100">
                      <div className="flex items-center justify-between mb-3 border-b border-pink-100 pb-2">
                        <label className="text-xs font-bold text-pink-600 uppercase tracking-wider">Media Source</label>
                        <div className="flex bg-white rounded-lg p-0.5 border border-pink-100">
                          <button
                            type="button"
                            onClick={() => setMediaSource('upload')}
                            className={`px-3 py-1 text-xs rounded-md font-bold transition-all ${mediaSource === 'upload' ? 'bg-pink-500 text-white shadow-sm' : 'text-neutral-500 hover:text-pink-600'}`}
                          >
                            Upload File
                          </button>
                          <button
                            type="button"
                            onClick={() => setMediaSource('url')}
                            className={`px-3 py-1 text-xs rounded-md font-bold transition-all ${mediaSource === 'url' ? 'bg-pink-500 text-white shadow-sm' : 'text-neutral-500 hover:text-pink-600'}`}
                          >
                            Paste URL
                          </button>
                        </div>
                      </div>

                      {mediaSource === 'upload' ? (
                        /* FILE UPLOAD DRAG/DROP */
                        <div className="space-y-3">
                          <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                              isDragOver 
                                ? 'border-pink-400 bg-pink-50/30' 
                                : 'border-pink-200 hover:border-pink-300 bg-white'
                            }`}
                          >
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleFileSelectChange}
                              accept={type === 'image' ? 'image/*' : 'video/*'}
                              className="hidden"
                            />
                            
                            {uploadProgress ? (
                              <div className="space-y-2">
                                <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                                <p className="text-xs text-neutral-500 font-medium">Drafting file to server...</p>
                              </div>
                            ) : uploadedUrl ? (
                              <div className="space-y-1 text-pink-600">
                                <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center mx-auto mb-1">
                                  <Check className="w-4 h-4 text-pink-600" />
                                </div>
                                <p className="text-xs font-black">Ready! File registered on server</p>
                                <p className="text-[10px] font-mono text-neutral-400 truncate max-w-xs mx-auto">{uploadedUrl}</p>
                              </div>
                            ) : (
                              <div className="space-y-1.5 text-neutral-500">
                                <Upload className="w-6 h-6 text-pink-400 mx-auto animate-float" />
                                <p className="text-xs font-bold text-neutral-700">Drag file here, or click to browse</p>
                                <p className="text-[10px] text-neutral-400">
                                  {type === 'image' ? 'Supports PNG, JPG, WEBP (Max 10MB)' : 'Supports MP4, WEBM (Max 40MB)'}
                                </p>
                              </div>
                            )}
                          </div>

                          {uploadError && (
                            <div className="text-xs text-pink-600 font-bold flex items-center gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{uploadError}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* DIRECT LINK URL */
                        <div>
                          <input
                            id="form-media-url"
                            type="url"
                            value={mediaUrl}
                            onChange={(e) => setMediaUrl(e.target.value)}
                            placeholder={type === 'image' ? "https://images.unsplash.com/photo-..." : "https://example.com/birthday_scenery.mp4"}
                            className="w-full px-4 py-3 rounded-xl bg-white border border-pink-150 focus:outline-none focus:ring-2 focus:ring-pink-300 font-medium text-xs text-gray-800"
                          />
                          <p className="text-[10px] text-neutral-400 mt-1.5 leading-relaxed">
                            Paste any direct URL. Works perfectly with hosting-free links, Unsplash imagery, or video streams.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* LETTER COLOR PICKER (FOR LETTER TYPE) */}
                  {type === 'letter' && (
                    <div>
                      <label className="block text-xs font-bold text-pink-600 uppercase tracking-wider mb-2.5 ml-1">Letter Stationery Backdrop</label>
                      <div className="grid grid-cols-5 gap-3">
                        {[
                          { id: 'rose', label: 'Rose Gold', color: 'bg-rose-100 border-rose-300' },
                          { id: 'gold', label: 'Champagne', color: 'bg-amber-100 border-amber-300' },
                          { id: 'lavender', label: 'Lavender', color: 'bg-purple-100 border-purple-300' },
                          { id: 'starry', label: 'Starry Sky', color: 'bg-indigo-950 border-indigo-900' },
                          { id: 'cream', label: 'Warm Linen', color: 'bg-stone-100 border-stone-300' }
                        ].map((item) => (
                          <button
                            id={`bg-picker-${item.id}`}
                            key={item.id}
                            type="button"
                            onClick={() => setBgStyle(item.id as any)}
                            className={`h-11 rounded-xl border-2 transition-all flex items-center justify-center relative ${item.color} ${
                              bgStyle === item.id ? 'scale-110 shadow-sm border-neutral-700 ring-2 ring-offset-2 ring-pink-400' : 'hover:scale-105'
                            }`}
                            title={item.label}
                          >
                            {bgStyle === item.id && <Check className={`w-4 h-4 ${item.id === 'starry' ? 'text-white' : 'text-neutral-800'}`} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CAPTION TEXT AREA */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5 ml-1">
                      {type === 'letter' ? "Full Personal Letter Content" : "The Beautiful Memory Story"}
                    </label>
                    <textarea
                      id="form-caption"
                      rows={type === 'letter' ? 6 : 4}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder={
                        type === 'letter'
                          ? "Gunnu, you are the most precious soul in the world to me..."
                          : "Remember that time we rode bicycles until midnight and laughed so hard we forgot where we parked?"
                      }
                      className="w-full px-4 py-3 rounded-xl bg-pink-50/10 border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-300 whitespace-pre-wrap font-sans text-sm font-medium text-gray-800"
                      required
                    ></textarea>
                  </div>

                  <button
                    id="submit-aesthetic-card"
                    type="submit"
                    className="w-full py-4 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-2xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Post Card to Gunnu's Garden</span>
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT COLUMN: MANAGE MEMORIES & WISHES */}
            <div className="space-y-6">
              {/* MANAGE WISHES */}
              <div className="bg-white border-4 border-pink-100 rounded-[32px] p-5 shadow-vibrant">
                <h3 className="font-display text-lg text-gray-800 font-black mb-4 border-b border-pink-100 pb-2 flex items-center justify-between">
                  <span>Mod Wish Board</span>
                  <span className="text-xs font-mono text-pink-600 px-2 py-0.5 rounded-full bg-pink-50 font-bold border border-pink-100">{wishes.length} Wishes</span>
                </h3>

                <div className="space-y-3 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
                  {wishes.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-4 font-serif">No wishes posted yet</p>
                  ) : (
                    wishes.map((wish) => (
                      <div key={wish.id} className="bg-pink-50/20 p-3 rounded-xl border border-pink-100 flex gap-2.5 items-start">
                        <span className="text-lg">{wish.avatar || "🎈"}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <h4 className="font-sans font-bold text-xs text-gray-800 truncate">{wish.name}</h4>
                            <button
                              id={`delete-wish-${wish.id}`}
                              onClick={() => {
                                if (confirm("Delete wish forever?")) onDeleteWish(wish.id);
                              }}
                              className="text-pink-400 hover:text-pink-600 p-0.5 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="font-sans text-[11px] text-gray-600 leading-normal line-clamp-2 mt-0.5 font-medium">{wish.text}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* QUICK LIST OF EXISTING CARDS */}
              <div className="bg-white border-4 border-pink-100 rounded-[32px] p-5 shadow-vibrant">
                <h3 className="font-display text-lg text-gray-800 font-black mb-4 border-b border-pink-100 pb-2 flex items-center justify-between">
                  <span>Manage Card Pile</span>
                  <span className="text-xs font-mono text-pink-600 px-2 py-0.5 rounded-full bg-pink-50 font-bold border border-pink-100">{memories.length} Cards</span>
                </h3>

                <div className="space-y-3 max-h-[350px] overflow-y-auto no-scrollbar pr-1">
                  {memories.map((mem) => (
                    <div key={mem.id} className="bg-pink-50/20 p-3 rounded-xl border border-pink-100 flex items-center gap-3">
                      {mem.type === 'letter' ? (
                        <div className="w-10 h-10 bg-pink-50 border border-pink-200 rounded-lg flex items-center justify-center shrink-0">
                          <span className="text-lg">✉️</span>
                        </div>
                      ) : mem.type === 'video' ? (
                        <div className="w-10 h-10 bg-neutral-900 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-neutral-300">
                          <span className="text-xs text-white">▶</span>
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-pink-200 bg-white">
                          <img src={mem.url} alt={mem.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-black text-xs text-gray-800 truncate leading-tight">{mem.title}</h4>
                        <p className="font-mono text-[9px] text-pink-500 font-bold uppercase mt-0.5">{mem.type} • {mem.date}</p>
                      </div>

                      <button
                        id={`quick-delete-mem-${mem.id}`}
                        onClick={() => {
                          if (confirm("Delete memory card forever?")) onDeleteMemory(mem.id);
                        }}
                        className="p-1.5 text-pink-400 hover:text-pink-600 hover:bg-pink-100 rounded-lg transition-all"
                        title="Delete Card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
