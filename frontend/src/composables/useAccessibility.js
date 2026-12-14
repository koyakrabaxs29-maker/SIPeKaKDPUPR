/**
 * Composable Sistem Aksesibilitas Terpadu (WCAG 2.1 & Text-to-Speech ID)
 * Developer ID / Signature: Oultra29
 */

import { reactive, ref, watch, onMounted, onUnmounted } from 'vue';

const STORAGE_KEY = 'epayment_sda_a11y_settings';

const defaultSettings = {
  fontSize: 'normal', // 'normal' | 'large' | 'xlarge'
  highContrast: false,
  grayscale: false,
  readableFont: false,
  highlightLinks: false,
  reduceMotion: false
};

const loadSettings = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
};

const settings = reactive(loadSettings());
const isOpen = ref(false);
const isSpeaking = ref(false);
const announcement = ref('');

const applyToDocument = (val) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  // Skala ukuran huruf berbasis rem (100%, 112.5%, 125%)
  const sizeMap = {
    normal: '16px',
    large: '18px',
    xlarge: '20px'
  };
  root.style.fontSize = sizeMap[val.fontSize] || '16px';

  root.classList.toggle('a11y-high-contrast', Boolean(val.highContrast));
  root.classList.toggle('a11y-grayscale', Boolean(val.grayscale));
  root.classList.toggle('a11y-readable-font', Boolean(val.readableFont));
  root.classList.toggle('a11y-highlight-links', Boolean(val.highlightLinks));
  root.classList.toggle('a11y-reduce-motion', Boolean(val.reduceMotion));
};

watch(
  settings,
  (val) => {
    applyToDocument(val);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    } catch {
      // Abaikan jika storage penuh
    }
  },
  { deep: true, immediate: true }
);

export const useAccessibility = () => {
  const announce = (msg) => {
    announcement.value = '';
    setTimeout(() => {
      announcement.value = msg;
    }, 30);
  };

  const setFontSize = (size) => {
    settings.fontSize = size;
    const label = size === 'xlarge' ? 'Ekstra Besar' : size === 'large' ? 'Besar' : 'Normal';
    announce(`Ukuran teks diubah ke ${label}`);
  };

  const cycleFontSize = (direction = 1) => {
    const order = ['normal', 'large', 'xlarge'];
    const idx = order.indexOf(settings.fontSize);
    const nextIdx = Math.min(order.length - 1, Math.max(0, idx + direction));
    setFontSize(order[nextIdx]);
  };

  const toggleOption = (key, label) => {
    settings[key] = !settings[key];
    announce(`${label} ${settings[key] ? 'diaktifkan' : 'dinonaktifkan'}`);
  };

  const resetAll = () => {
    stopSpeech();
    Object.assign(settings, defaultSettings);
    localStorage.removeItem(STORAGE_KEY);
    announce('Seluruh pengaturan aksesibilitas dikembalikan ke awal');
  };

  // Text-to-Speech Bahasa Indonesia (Web Speech API)
  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    isSpeaking.value = false;
  };

  const speakContent = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      announce('Browser tidak mendukung fitur pembaca suara.');
      return;
    }

    stopSpeech();

    const selectedText = window.getSelection()?.toString().trim();
    const mainEl = document.getElementById('main-content') || document.body;
    const rawText = selectedText || mainEl.innerText || '';
    const cleanText = rawText.replace(/\s+/g, ' ').trim().slice(0, 2500);

    if (!cleanText) {
      announce('Tidak ada teks yang dapat dibacakan.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'id-ID';
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().includes('id'));
    if (idVoice) utterance.voice = idVoice;

    utterance.onstart = () => {
      isSpeaking.value = true;
    };
    utterance.onend = () => {
      isSpeaking.value = false;
    };
    utterance.onerror = () => {
      isSpeaking.value = false;
    };

    window.speechSynthesis.speak(utterance);
  };

  // Pintasan Keyboard Global (Alt+A, Alt+R, Escape)
  const handleKeydown = (e) => {
    if (e.altKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      isOpen.value = !isOpen.value;
    } else if (e.altKey && e.key.toLowerCase() === 'r') {
      e.preventDefault();
      resetAll();
    } else if (e.key === 'Escape' && isOpen.value) {
      isOpen.value = false;
    }
  };

  const bindGlobalShortcuts = () => {
    onMounted(() => {
      applyToDocument(settings);
      window.addEventListener('keydown', handleKeydown);
    });
    onUnmounted(() => {
      window.removeEventListener('keydown', handleKeydown);
    });
  };

  return {
    settings,
    isOpen,
    isSpeaking,
    announcement,
    setFontSize,
    cycleFontSize,
    toggleOption,
    resetAll,
    speakContent,
    stopSpeech,
    bindGlobalShortcuts
  };
};