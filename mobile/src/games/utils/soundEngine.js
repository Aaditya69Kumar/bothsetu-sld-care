import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

// Cross-platform Sound Effects & Speech Synthesis Engine for Bodh Setu Mobile
// Uses Web Audio + Web Speech API on Web and expo-speech on iOS / Android.

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.16, type = 'sine', volume = 0.14, delay = 0) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio restrictions
  }
}

export const soundEngine = {
  playClick(enabled = true) {
    if (!enabled) return;
    playTone(540, 0.07, 'triangle', 0.09);
  },

  playPop(enabled = true) {
    if (!enabled) return;
    playTone(620, 0.08, 'sine', 0.12);
    playTone(840, 0.08, 'sine', 0.1, 0.04);
  },

  playSuccess(enabled = true) {
    if (!enabled) return;
    playTone(523.25, 0.14, 'triangle', 0.14, 0);
    playTone(659.25, 0.14, 'triangle', 0.14, 0.08);
    playTone(783.99, 0.22, 'triangle', 0.16, 0.16);
  },

  playStar(enabled = true) {
    if (!enabled) return;
    playTone(880, 0.12, 'sine', 0.13, 0);
    playTone(1174.66, 0.2, 'sine', 0.14, 0.09);
  },

  playTryAgain(enabled = true) {
    if (!enabled) return;
    playTone(310, 0.16, 'sine', 0.11, 0);
    playTone(255, 0.22, 'sine', 0.1, 0.11);
  },

  playFanfare(enabled = true) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.15, idx * 0.11);
    });
  },
};

export function stopSpeech() {
  if (Platform.OS !== 'web') {
    try {
      Speech.stop();
    } catch {
      // Ignore native speech stop errors
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function speakText(text, options = {}) {
  const {
    enabled = true,
    rate = 0.88,
    pitch = 1.05,
    onStart,
    onEnd,
    onWordBoundary,
  } = options;

  if (!enabled || !text) {
    if (onEnd) onEnd();
    return null;
  }

  if (Platform.OS !== 'web') {
    try {
      Speech.stop();
      Speech.speak(String(text), {
        language: 'en-US',
        rate,
        pitch,
        onStart,
        onDone: onEnd,
        onStopped: onEnd,
        onError: onEnd,
      });
    } catch {
      if (onEnd) onEnd();
    }
    return null;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return null;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = pitch;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && /natural|google|samantha|aria|jenny/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
    }

    if (onStart) utterance.onstart = onStart;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    if (onWordBoundary) {
      utterance.onboundary = (event) => {
        if (event.name === 'word' || typeof event.charIndex === 'number') {
          onWordBoundary(event.charIndex);
        }
      };
    }

    window.speechSynthesis.speak(utterance);
    return utterance;
  } catch {
    if (onEnd) onEnd();
    return null;
  }
}
