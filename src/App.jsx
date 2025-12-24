import React, { useState, useEffect } from 'react';
import {
  Music,
  Disc,
  Image as ImageIcon,
  Copy,
  Mic2,
  Sparkles,
  RefreshCw,
  Layers,
  Settings,
  Hash,
  FileText,
  AlignLeft,
  Clock,
  Trash2,
  Archive,
  ChevronDown,
  Wand2,
  PlayCircle,
  Zap,
  Globe,
  Menu,
  X,
  Languages,
  BarChart3,
  Radio,
  CheckCircle2,
  AlertTriangle,
  Cloud,
  CloudOff,
  Download,
  Upload,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  serverTimestamp,
  getDocs,
} from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

/**
 * AI MUSIC STUDIO - CLOUD EDITION v10.5 (PADDING FIX FINAL)
 * Design: Cyber-Luxe / Dark Glassmorphism
 * Fixes: Resolved conflict between md:p-8 and pt-36 ensuring header never overlaps content
 * Author: Dang Ka (Foxconn)
 */

const apiKey = '';

// --- FIREBASE SETUP ---
let firebaseConfig;
try {
  firebaseConfig = JSON.parse(__firebase_config);
} catch (e) {
  console.warn('Using custom config fallback');
  firebaseConfig = {
    apiKey: 'AIzaSyCfYyikviEhF3DbJTI1dPLTJhw0mltVcuQ',
    authDomain: 'music-gemini-aeed7.firebaseapp.com',
    projectId: 'music-gemini-aeed7',
    storageBucket: 'music-gemini-aeed7.firebasestorage.app',
    messagingSenderId: '298883212732',
    appId: '1:298883212732:web:5c885641e6a0206aea37b9',
    measurementId: 'G-0768FW42FE',
  };
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let analytics;
if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app);
  } catch (e) {
    console.warn('Analytics failed:', e);
  }
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- TRANSLATION DICTIONARY ---
const translations = {
  vi: {
    app_name: 'AI Music Studio',
    slogan: 'Cloud Production Suite',
    tab_create: 'Sáng tạo',
    tab_library: 'Thư viện Cloud',
    config_title: 'Trung tâm Điều khiển',
    config_desc: 'Thiết lập thông số cho bản hit tiếp theo của bạn.',
    mode_simple: 'Cơ bản',
    mode_pro: 'Chuyên nghiệp',
    label_topic: 'Chủ đề / Vibe',
    placeholder_topic: 'VD: Cyberpunk Sài Gòn, mưa đêm...',
    label_genre: 'Thể loại nhạc',
    label_language: 'Ngôn ngữ bài hát',
    placeholder_custom_genre: 'Nhập thể loại...',
    placeholder_custom_lang: 'Nhập ngôn ngữ...',
    label_batch: 'Số lượng',
    btn_generate: 'Khởi tạo',
    status_connecting: 'Đang kết nối Neural Core...',
    status_rendering: 'Đang render Artwork...',
    status_compressing: 'Đang nén ảnh (Lite Mode)...',
    status_done: 'Hoàn tất quy trình.',
    results_title: 'Kết quả Render',
    library_title: 'Kho lưu trữ Đám mây',
    library_empty: 'Chưa có dữ liệu trên Cloud.',
    btn_clear_all: 'Xóa Cloud',
    btn_backup: 'Tải Backup (JSON)',
    label_lyrics: 'Lyrics Sheet',
    label_style: 'Style Matrix',
    btn_copy: 'Sao chép',
    custom_option: 'Tùy chỉnh (Custom)',
    copyright: 'DESIGNED & DEVELOPED BY',
    author: 'Dang Ka (Foxconn)',
    toast_copy_success: 'Đã sao chép vào clipboard! ✅',
    toast_copy_error: 'Lỗi khi sao chép ❌',
    storage_warning: 'File quá lớn. Chỉ lưu Metadata.',
    sync_status: 'Đã lưu Firestore (Nén ảnh)',
    sync_error: 'Lỗi đồng bộ Cloud',
    backup_success: 'Đã tải xuống file Backup! Hãy lưu vào Xiaomi Cloud của bạn.',
  },
  en: {
    app_name: 'AI Music Studio',
    slogan: 'Cloud Production Suite',
    tab_create: 'Create',
    tab_library: 'Cloud Library',
    config_title: 'Command Center',
    config_desc: 'Configure parameters for your next hit song.',
    mode_simple: 'Simple',
    mode_pro: 'Professional',
    label_topic: 'Concept / Theme',
    placeholder_topic: 'Ex: Cyberpunk city, lost love...',
    label_genre: 'Genre',
    label_language: 'Song Language',
    placeholder_custom_genre: 'Enter genre...',
    placeholder_custom_lang: 'Enter language...',
    label_batch: 'Batch Size',
    btn_generate: 'Initialize',
    status_connecting: 'Connecting to Neural Core...',
    status_rendering: 'Rendering Artwork...',
    status_compressing: 'Compressing Images...',
    status_done: 'Process Complete.',
    results_title: 'Render Results',
    library_title: 'Cloud Archives',
    library_empty: 'No cloud data found.',
    btn_clear_all: 'Clear Cloud',
    btn_backup: 'Download Backup',
    label_lyrics: 'Lyrics Sheet',
    label_style: 'Style Matrix',
    btn_copy: 'Copy',
    custom_option: 'Custom Input',
    copyright: 'DESIGNED & DEVELOPED BY',
    author: 'HUY ĐẸP TRAI NHẤT (Foxconn)',
    toast_copy_success: 'Copied to clipboard! ✅',
    toast_copy_error: 'Copy failed ❌',
    storage_warning: 'File too large. Metadata only saved.',
    sync_status: 'Firestore Saved (Compressed)',
    sync_error: 'Sync Error',
    backup_success: 'Backup downloaded! Save it to your Xiaomi Cloud.',
  },
};

const App = () => {
  const [lang, setLang] = useState('vi');
  const t = translations[lang];

  const [activeTab, setActiveTab] = useState('studio');
  const [theme, setTheme] = useState('');

  const [genre, setGenre] = useState('Pop');
  const [customGenre, setCustomGenre] = useState('');
  const [isCustomGenre, setIsCustomGenre] = useState(false);

  const [targetLang, setTargetLang] = useState('Vietnamese');
  const [customTargetLang, setCustomTargetLang] = useState('');
  const [isCustomTargetLang, setIsCustomTargetLang] = useState(false);

  const [count, setCount] = useState(3);
  const [isCustomMode, setIsCustomMode] = useState(true);

  const [user, setUser] = useState(null);
  const [songs, setSongs] = useState([]);
  const [history, setHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [processLog, setProcessLog] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const [toast, setToast] = useState(null);

  // --- FIREBASE AUTH & SYNC ---
  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (err) {
          console.warn('Custom token failed, falling back to anon:', err);
          await signInAnonymously(auth);
        }
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'artifacts', appId, 'users', user.uid, 'history'),
      orderBy('createdAt', 'desc'),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const cloudData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setHistory(cloudData);
        setIsSyncing(false);
      },
      (error) => {
        console.error('Firestore Sync Error:', error);
        setToast(t.sync_error);
      },
    );
    return () => unsubscribe();
  }, [user]);

  // --- HELPER: Client-side Image Compression ---
  const compressImage = (base64Str, maxWidth = 300, quality = 0.5) =>
    new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => resolve(null);
    });

  // --- CONSTANTS ---
  const predefinedGenres = [
    'Vietnamese Pop (V-Pop)',
    'Vietnamese Ballad',
    'Bolero / Trữ tình',
    'Vinahouse',
    'Vietnamese Rap',
    'Indie Vietnam',
    'Pop',
    'K-Pop',
    'J-Pop',
    'C-Pop',
    'Latin Pop',
    'Reggaeton',
    'Lofi Hip Hop',
    'Trap',
    'Drill',
    'Boom Bap',
    'Rage',
    'Phonk',
    'EDM',
    'House',
    'Techno',
    'Dubstep',
    'Cyberpunk / Synthwave',
    'Rock',
    'Metal',
    'Indie Rock',
    'R&B',
    'Jazz',
    'Classical',
    'Cinematic',
    'Custom Input',
  ];
  const outputLanguages = [
    'Vietnamese',
    'English',
    'Korean',
    'Japanese',
    'Chinese',
    'Spanish',
    'French',
    'Custom Input',
  ];

  const handleGenreChange = (e) => {
    const selected = e.target.value;
    if (selected === 'Custom Input') {
      setIsCustomGenre(true);
      setGenre('');
    } else {
      setIsCustomGenre(false);
      setGenre(selected);
    }
  };

  const handleTargetLangChange = (e) => {
    const selected = e.target.value;
    if (selected === 'Custom Input') {
      setIsCustomTargetLang(true);
      setTargetLang('');
    } else {
      setIsCustomTargetLang(false);
      setTargetLang(selected);
    }
  };

  const generateMetadata = async () => {
    const finalGenre = isCustomGenre ? customGenre : genre;
    const finalLang = isCustomTargetLang ? customTargetLang : targetLang;
    try {
      setProcessLog(t.status_connecting);
      const prompt = isCustomMode
        ? `I want to generate ${count} songs using Suno AI (Custom Mode). Input Topic: "${theme}". Target Genre: "${finalGenre}". Output Language: "${finalLang}". Act as a world-class Songwriter. Return a pure JSON Array. Each song: "title" (Creative Title), "artist" (Cool Virtual Artist), "style_tags" (English Style Tags - STRING ONLY), "lyrics" (COMPLETE LYRICS in ${finalLang}), "visual_prompt" (Artistic prompt).`
        : `I want to generate ${count} songs using Suno AI (Simple Mode). Input Topic: "${theme}". Target Genre: "${finalGenre}". Output Language: "${finalLang}". Act as a Producer. Return a pure JSON Array. Each song: "title" (Creative Title), "artist" (Virtual Artist), "suno_description" (Detailed English song description), "visual_prompt" (Artistic prompt).`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        },
      );
      const data = await response.json();
      const rawText = data.candidates[0].content.parts[0].text;
      const cleanText = rawText.replace(/```json|```/g, '').trim();
      const parsedData = JSON.parse(cleanText);

      return parsedData.map((song, index) => {
        const safeString = (val) => {
          if (val === null || val === undefined) return '';
          if (Array.isArray(val)) return val.map(String).join(', ');
          if (typeof val === 'object') return JSON.stringify(val);
          return String(val);
        };
        return {
          title: safeString(song.title),
          artist: safeString(song.artist),
          style_tags: safeString(song.style_tags),
          lyrics: safeString(song.lyrics),
          visual_prompt: safeString(song.visual_prompt),
          suno_description: safeString(song.suno_description),
          id: Date.now() + index,
          coverUrl: null,
          status: 'pending_cover',
          mode: isCustomMode ? 'custom' : 'simple',
          finalGenre: String(finalGenre),
          finalLang: String(finalLang),
        };
      });
    } catch (error) {
      console.error('Text Gen Error:', error);
      setProcessLog('Error. Try again.');
      return [];
    }
  };

  const generateCoverImage = async (song) => {
    try {
      const prompt = `Album cover art, masterpiece, ${song.finalGenre} music style, song title "${song.title}", ${song.visual_prompt}, 8k resolution, cinematic lighting, neon cyberpunk style`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt }],
            parameters: { sampleCount: 1 },
          }),
        },
      );
      const data = await response.json();
      return data.predictions?.[0]?.bytesBase64Encoded
        ? `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`
        : null;
    } catch (error) {
      return null;
    }
  };

  const sanitizeForFirestore = (obj) => {
    if (obj === undefined) return null;
    if (obj === null) return null;
    if (typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) {
      return obj.map((item) => {
        if (item === undefined) return null;
        if (Array.isArray(item)) return JSON.stringify(item);
        if (typeof item === 'object' && item !== null) return sanitizeForFirestore(item);
        return item;
      });
    }
    const newObj = {};
    Object.keys(obj).forEach((key) => {
      const val = obj[key];
      newObj[key] = val === undefined ? null : sanitizeForFirestore(val);
    });
    return newObj;
  };

  const saveToCloud = async (newBatchSongs) => {
    if (!user) return;
    setIsSyncing(true);
    setProcessLog(t.status_compressing);

    const processedSongs = await Promise.all(
      newBatchSongs.map(async (song) => {
        let finalCoverUrl = null;
        if (song.coverUrl && song.coverUrl.startsWith('data:')) {
          const compressed = await compressImage(song.coverUrl, 256, 0.6);
          finalCoverUrl = compressed || null;
        }
        return { ...song, coverUrl: finalCoverUrl, status: 'archived' };
      }),
    );

    const timestamp = new Date().toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
    const cleanedSongs = sanitizeForFirestore(processedSongs);

    const newBatch = {
      createdAt: serverTimestamp(),
      displayTime: timestamp,
      theme,
      genre: isCustomGenre ? customGenre : genre,
      lang: isCustomTargetLang ? customTargetLang : targetLang,
      songs: cleanedSongs,
    };

    try {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'history'), newBatch);
      setToast(`${t.sync_status} ✅`);
    } catch (e) {
      console.error('Cloud Save Error (Size Limit):', e);
      setToast(t.storage_warning);
      const metadataBatch = {
        ...newBatch,
        songs: cleanedSongs.map((s) => ({ ...s, coverUrl: null })),
      };
      try {
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'history'), metadataBatch);
      } catch (retryErr) {
        setToast(t.sync_error);
      }
    }
    setIsSyncing(false);
  };

  const clearCloudHistory = async () => {
    if (!user) return;
    if (window.confirm('Delete ALL data on Cloud? This cannot be undone.')) {
      setIsSyncing(true);
      const q = query(collection(db, 'artifacts', appId, 'users', user.uid, 'history'));
      const snapshot = await getDocs(q);
      await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
      setHistory([]);
      setIsSyncing(false);
    }
  };

  const exportBackup = () => {
    if (history.length === 0) return alert('Không có dữ liệu để backup!');
    const dataStr = JSON.stringify(history, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    const exportFileDefaultName = `AI_Music_Studio_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    setToast(t.backup_success);
  };

  const handleGenerate = async () => {
    if (!theme) return alert('Please enter a topic!');
    setIsGenerating(true);
    setSongs([]);
    setActiveTab('studio');
    const newSongs = await generateMetadata();
    if (newSongs.length > 0) {
      setSongs(newSongs);
      setProcessLog(t.status_rendering);
      const updatedSongs = [...newSongs];
      for (let i = 0; i < updatedSongs.length; i += 1) {
        const coverBase64 = await generateCoverImage(updatedSongs[i]);
        updatedSongs[i] = { ...updatedSongs[i], coverUrl: coverBase64, status: 'ready' };
        setSongs([...updatedSongs]);
      }
      await saveToCloud(updatedSongs);
      setProcessLog(t.status_done);
    }
    setIsGenerating(false);
  };

  const copyToClipboard = async (text) => {
    if (!text) return;
    const showSuccess = () => {
      setToast(t.toast_copy_success);
      setTimeout(() => setToast(null), 3000);
    };
    const showError = () => {
      setToast(t.toast_copy_error);
      setTimeout(() => setToast(null), 3000);
    };
    try {
      await navigator.clipboard.writeText(text);
      showSuccess();
    } catch (err) {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '0';
        textArea.style.top = '0';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) showSuccess();
        else showError();
      } catch (e) {
        showError();
      }
    }
  };

  const SongCard = ({ song }) => (
    <div className="group relative bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/50 transition-all duration-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] flex flex-col md:flex-row mb-6 backdrop-blur-xl">
      <div
        className={`relative p-5 flex flex-col ${
          song.mode === 'custom' ? 'md:w-[320px] shrink-0' : 'md:w-full md:flex-row'
        }`}
      >
        <div
          className={`relative rounded-xl overflow-hidden shadow-2xl ${
            song.mode === 'simple' ? 'w-40 h-40 mr-6 shrink-0' : 'aspect-square w-full'
          }`}
        >
          {song.coverUrl ? (
            <img
              src={song.coverUrl}
              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center border border-white/5">
              {song.status === 'pending_cover' ? (
                <RefreshCw className="animate-spin w-8 h-8 text-purple-400" />
              ) : (
                <div className="text-center">
                  <ImageIcon className="w-10 h-10 text-white/20 mx-auto mb-2" />
                  <span className="text-[10px] text-white/30 font-mono uppercase">No Image</span>
                </div>
              )}
            </div>
          )}
          <div className="absolute top-2 left-2 backdrop-blur-md bg-black/60 border border-white/10 px-2 py-1 rounded text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                song.mode === 'custom'
                  ? 'bg-purple-500 shadow-[0_0_5px_#a855f7]'
                  : 'bg-blue-500 shadow-[0_0_5px_#3b82f6]'
              }`}
            ></span>
            {song.mode}
          </div>
        </div>
        <div
          className={`flex-1 min-w-0 flex flex-col ${
            song.mode === 'custom' ? 'mt-5' : 'justify-center'
          }`}
        >
          <h3 className="text-2xl font-bold text-white mb-1 truncate leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-gray-400">
            {song.title}
          </h3>
          <div className="flex items-center gap-3 text-sm mb-4">
            <span className="text-purple-400 font-medium flex items-center gap-1">
              <Mic2 size={12} /> {song.artist}
            </span>
            <span className="text-gray-500">|</span>
            <span className="text-blue-400 font-medium flex items-center gap-1">
              <Globe size={12} /> {song.finalLang}
            </span>
          </div>
          <div className="mt-auto space-y-3">
            <div className="relative bg-white/5 border border-white/10 p-3 rounded-xl group/field hover:border-white/20 transition-colors">
              <label className="text-[9px] uppercase font-bold text-gray-500 mb-1 block tracking-wider">
                {t.label_style}
              </label>
              <p className="text-xs text-purple-200 font-mono truncate pr-6">
                {song.mode === 'simple' ? song.suno_description : song.style_tags}
              </p>
              <button
                onClick={() =>
                  copyToClipboard(song.mode === 'simple' ? song.suno_description : song.style_tags)
                }
                className="absolute right-2 bottom-2 text-gray-400 hover:text-white transition-colors active:scale-95"
              >
                <Copy size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
      {song.mode === 'custom' && (
        <div className="md:flex-1 bg-black/20 border-l border-white/5 flex flex-col min-h-[400px] md:min-h-0 relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none"></div>
          <div className="relative z-10 flex justify-between items-center p-4 border-b border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-2 text-white/80">
              <AlignLeft size={16} className="text-purple-500" />
              <h4 className="font-bold text-xs uppercase tracking-widest">{t.label_lyrics}</h4>
            </div>
            <button
              onClick={() => copyToClipboard(song.lyrics)}
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/90 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:bg-purple-500/20 hover:text-purple-300 hover:border-purple-500/30 active:scale-95"
            >
              <Copy size={12} /> {t.btn_copy}
            </button>
          </div>
          <div className="flex-1 p-5 overflow-y-auto custom-scrollbar relative z-10 max-h-[400px]">
            <pre className="font-sans whitespace-pre-wrap text-gray-300 leading-7 text-sm selection:bg-purple-500/30 selection:text-white">
              {song.lyrics}
            </pre>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-purple-500/30 selection:text-white flex flex-col overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/20 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      </div>

      <header className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/80 backdrop-blur-2xl transition-all duration-300 min-h-[5rem]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(147,51,234,0.3)]">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                AI MUSIC <span className="text-purple-500">STUDIO</span>
              </h1>
              <p className="text-[9px] font-bold text-gray-500 tracking-[0.2em] uppercase">
                V10.5 Final Layout Fix
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-white/5 p-1 rounded-full border border-white/5 backdrop-blur-md">
              <button
                onClick={() => setActiveTab('studio')}
                className={`px-5 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all duration-300 ${
                  activeTab === 'studio'
                    ? 'bg-white/10 text-white shadow-lg border border-white/10'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Wand2 size={14} /> {t.tab_create}
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-5 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all duration-300 ${
                  activeTab === 'history'
                    ? 'bg-white/10 text-white shadow-lg border border-white/10'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <Cloud size={14} /> {t.tab_library}{' '}
                <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[9px]">
                  {history.length}
                </span>
              </button>
            </div>
            <button
              onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
              className="w-9 h-9 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors font-bold text-xs"
            >
              {lang === 'vi' ? 'EN' : 'VN'}
            </button>
          </div>
        </div>
      </header>

      {/* FIX: Changed from p-6 md:p-8 to px-6 md:px-8 to avoid overwriting pt-40 with p-8 on desktop */}
      <main className="flex-1 max-w-7xl mx-auto px-6 md:px-8 w-full pt-40 z-10 relative pb-24">
        {activeTab === 'studio' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <section className="mb-12">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
                <div className="relative bg-[#0A0A0A] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-3xl">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Zap className="text-yellow-400 w-5 h-5" /> {t.config_title}
                      </h2>
                      <p className="text-gray-500 text-sm mt-1">{t.config_desc}</p>
                    </div>
                    <div className="flex bg-black p-1.5 rounded-xl border border-white/10">
                      <button
                        onClick={() => setIsCustomMode(false)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                          !isCustomMode
                            ? 'bg-white/10 text-white shadow border border-white/5'
                            : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        <PlayCircle size={14} /> {t.mode_simple}
                      </button>
                      <button
                        onClick={() => setIsCustomMode(true)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${
                          isCustomMode
                            ? 'bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg'
                            : 'text-gray-500 hover:text-gray-300'
                        }`}
                      >
                        <Settings size={14} /> {t.mode_pro}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-12 space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={12} className="text-purple-500" /> {t.label_topic}
                      </label>
                      <input
                        type="text"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder={t.placeholder_topic}
                        className="w-full bg-black border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:border-purple-500/50 text-white placeholder:text-gray-700 transition-all font-medium"
                      />
                    </div>
                    <div className="md:col-span-5 space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Music size={12} className="text-blue-500" /> {t.label_genre}
                      </label>
                      {isCustomGenre ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={customGenre}
                            onChange={(e) => setCustomGenre(e.target.value)}
                            placeholder={t.placeholder_custom_genre}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 text-white"
                            autoFocus
                          />
                          <button
                            onClick={() => {
                              setIsCustomGenre(false);
                              setGenre('Pop');
                            }}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 text-gray-400"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <select
                            value={genre}
                            onChange={handleGenreChange}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none text-white appearance-none cursor-pointer hover:bg-white/5 transition-colors"
                          >
                            {predefinedGenres.map((g) => (
                              <option key={g} value={g} className="bg-black text-white">
                                {g === 'Custom Input' ? t.custom_option : g}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                            size={16}
                          />
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-4 space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Globe size={12} className="text-green-500" /> {t.label_language}
                      </label>
                      {isCustomTargetLang ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={customTargetLang}
                            onChange={(e) => setCustomTargetLang(e.target.value)}
                            placeholder={t.placeholder_custom_lang}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-green-500/50 text-white"
                            autoFocus
                          />
                          <button
                            onClick={() => {
                              setIsCustomTargetLang(false);
                              setTargetLang('Vietnamese');
                            }}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 text-gray-400"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <select
                            value={targetLang}
                            onChange={handleTargetLangChange}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none text-white appearance-none cursor-pointer hover:bg-white/5 transition-colors"
                          >
                            {outputLanguages.map((l) => (
                              <option key={l} value={l} className="bg-black text-white">
                                {l === 'Custom Input' ? t.custom_option : l}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                            size={16}
                          />
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 space-y-2 flex flex-col">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Hash size={12} className="text-pink-500" /> {t.label_batch}
                      </label>
                      <div className="flex-1 flex gap-2">
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={count}
                          onChange={(e) => setCount(Math.max(1, Number(e.target.value)))}
                          className="w-16 bg-black border border-white/10 rounded-xl text-center font-bold text-white focus:outline-none"
                        />
                        <button
                          onClick={handleGenerate}
                          disabled={isGenerating}
                          className={`flex-1 rounded-xl font-bold flex items-center justify-center gap-2 transition-all relative overflow-hidden group/btn ${
                            isGenerating
                              ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                              : 'bg-white text-black hover:scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                          }`}
                        >
                          {isGenerating ? (
                            <RefreshCw className="animate-spin w-4 h-4" />
                          ) : (
                            <>
                              <span className="relative z-10">{t.btn_generate}</span>
                              <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-blue-200 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isGenerating && (
                    <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-4 animate-in fade-in">
                      <div className="relative w-4 h-4">
                        <div className="absolute inset-0 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                      </div>
                      <span className="text-xs font-mono text-purple-300 tracking-tight">
                        {processLog}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>
            <section>
              {songs.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-6 px-2 border-l-4 border-purple-500 pl-4">
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {t.results_title}
                    </h3>
                  </div>
                  {songs.map((song) => (
                    <SongCard key={song.id} song={song} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="animate-in slide-in-from-right-8 duration-500">
            <div className="flex justify-between items-end mb-10 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-black text-white mb-1">{t.library_title}</h2>
                {isSyncing && <RefreshCw className="animate-spin text-purple-500 w-5 h-5" />}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={exportBackup}
                  className="text-green-400 hover:text-green-300 text-xs font-bold bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20 flex items-center gap-2"
                >
                  <Download size={12} /> {t.btn_backup}
                </button>
                {history.length > 0 && (
                  <button
                    onClick={clearCloudHistory}
                    className="text-red-400 hover:text-red-300 text-xs font-bold bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20"
                  >
                    {t.btn_clear_all}
                  </button>
                )}
              </div>
            </div>
            {history.length === 0 ? (
              <div className="text-center py-32 opacity-30">
                <CloudOff className="w-24 h-24 mx-auto mb-6" />
                <p className="text-2xl font-bold">{t.library_empty}</p>
              </div>
            ) : (
              <div className="space-y-12">
                {history.map((batch) => (
                  <div key={batch.id} className="relative">
                    <div className="absolute -left-3 top-0 bottom-0 w-[1px] bg-gradient-to-b from-purple-500/50 to-transparent"></div>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7]"></div>
                      <span className="text-xs font-mono text-purple-300">{batch.displayTime}</span>
                      <div className="h-[1px] flex-1 bg-white/5"></div>
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                        {batch.genre} • {batch.lang}
                      </span>
                    </div>
                    <div className="space-y-4 pl-4">
                      {batch.songs.map((song) => (
                        <SongCard key={song.id} song={song} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="w-full border-t border-white/5 bg-black/50 backdrop-blur-xl py-6 mt-auto z-50 relative">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600 font-mono tracking-wider">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-green-500/50 font-bold">CLOUD SYSTEM ONLINE</span>
          </div>
          <div className="flex items-center gap-3">
            <p className="uppercase">
              {t.copyright} <span className="text-white font-bold glow-text">{t.author}</span>
            </p>
            <div className="relative group cursor-pointer">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
              <img
                src="https://raw.githubusercontent.com/Kater-01/Book/main/1890cc1e1e699137c878.jpg"
                className="relative w-8 h-8 rounded-full border border-white shadow-sm object-cover"
              />
            </div>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-24 right-6 z-50 animate-in slide-in-from-right-10 fade-in duration-300 pointer-events-none">
          <div
            className={`bg-[#18181b] border ${
              toast.includes('❌') || toast.includes('lớn') || toast.includes('CORS')
                ? 'border-red-500/30 text-red-100'
                : 'border-purple-500/30 text-white'
            } px-6 py-3 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex items-center gap-3 backdrop-blur-md`}
          >
            <span
              className={`${
                toast.includes('❌') || toast.includes('lớn') || toast.includes('CORS')
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-green-500/20 text-green-400'
              } p-1 rounded-full`}
            >
              {toast.includes('❌') || toast.includes('lớn') || toast.includes('CORS') ? (
                <AlertTriangle size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}
            </span>
            <span className="text-sm font-bold">{toast}</span>
          </div>
        </div>
      )}

      <style>{`
        /* CUSTOM SCROLLBAR FOR ALL BROWSERS */
        * { scrollbar-width: thin; scrollbar-color: #333 transparent; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #555; }
        
        /* DROPDOWN FIX FOR WINDOWS/ANDROID */
        option { background-color: #000; color: #fff; }
        
        .glow-text { text-shadow: 0 0 10px rgba(255,255,255,0.3); }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
};

export default App;
