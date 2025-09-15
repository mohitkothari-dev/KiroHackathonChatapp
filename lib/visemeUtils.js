/**
 * Viseme Utilities for Lip-Sync Animation
 * Handles phoneme-to-viseme mapping and timeline generation
 */

// Viseme mapping based on common phonemes
export const VISEME_MAP = {
  // Silence
  'sil': { mouthOpen: 0, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 },
  
  // Vowels
  'aa': { mouthOpen: 0.8, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "father"
  'ae': { mouthOpen: 0.6, mouthSmile: 0.3, mouthFrown: 0, mouthPucker: 0 }, // "cat"
  'ah': { mouthOpen: 0.7, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "but"
  'ao': { mouthOpen: 0.5, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.4 }, // "law"
  'aw': { mouthOpen: 0.6, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.3 }, // "how"
  'ay': { mouthOpen: 0.4, mouthSmile: 0.5, mouthFrown: 0, mouthPucker: 0 }, // "hide"
  'eh': { mouthOpen: 0.4, mouthSmile: 0.2, mouthFrown: 0, mouthPucker: 0 }, // "red"
  'er': { mouthOpen: 0.3, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.2 }, // "bird"
  'ey': { mouthOpen: 0.3, mouthSmile: 0.4, mouthFrown: 0, mouthPucker: 0 }, // "ate"
  'ih': { mouthOpen: 0.2, mouthSmile: 0.3, mouthFrown: 0, mouthPucker: 0 }, // "sit"
  'iy': { mouthOpen: 0.1, mouthSmile: 0.6, mouthFrown: 0, mouthPucker: 0 }, // "eat"
  'ow': { mouthOpen: 0.4, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.6 }, // "show"
  'oy': { mouthOpen: 0.5, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.4 }, // "toy"
  'uh': { mouthOpen: 0.3, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.2 }, // "book"
  'uw': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.8 }, // "too"
  
  // Consonants
  'b': { mouthOpen: 0, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "big" (lips closed)
  'ch': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.3 }, // "chin"
  'd': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "dig"
  'dh': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "then"
  'f': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0.2, mouthPucker: 0 }, // "four"
  'g': { mouthOpen: 0.3, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "green"
  'hh': { mouthOpen: 0.3, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "house"
  'jh': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.2 }, // "large"
  'k': { mouthOpen: 0.3, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "key"
  'l': { mouthOpen: 0.2, mouthSmile: 0.2, mouthFrown: 0, mouthPucker: 0 }, // "lay"
  'm': { mouthOpen: 0, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "mouse" (lips closed)
  'n': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "nice"
  'ng': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "sing"
  'p': { mouthOpen: 0, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "put" (lips closed)
  'r': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.3 }, // "red"
  's': { mouthOpen: 0.1, mouthSmile: 0.2, mouthFrown: 0, mouthPucker: 0 }, // "say"
  'sh': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.4 }, // "show"
  't': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "take"
  'th': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0 }, // "think"
  'v': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0.2, mouthPucker: 0 }, // "voice"
  'w': { mouthOpen: 0.2, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.6 }, // "way"
  'y': { mouthOpen: 0.1, mouthSmile: 0.4, mouthFrown: 0, mouthPucker: 0 }, // "yes"
  'z': { mouthOpen: 0.1, mouthSmile: 0.2, mouthFrown: 0, mouthPucker: 0 }, // "zoo"
  'zh': { mouthOpen: 0.1, mouthSmile: 0, mouthFrown: 0, mouthPucker: 0.3 }, // "measure"
};

/**
 * Simple phoneme extraction from text
 * This is a basic implementation - in production, you'd use a proper phoneme library
 */
export const textToPhonemes = (text) => {
  if (!text || typeof text !== 'string') return [];
  
  // Simple mapping of common words to phonemes
  const wordToPhonemes = {
    'hello': ['hh', 'eh', 'l', 'ow'],
    'hi': ['hh', 'ay'],
    'how': ['hh', 'aw'],
    'are': ['aa', 'r'],
    'you': ['y', 'uw'],
    'what': ['w', 'ah', 't'],
    'the': ['dh', 'ah'],
    'and': ['ae', 'n', 'd'],
    'yes': ['y', 'eh', 's'],
    'no': ['n', 'ow'],
    'good': ['g', 'uh', 'd'],
    'great': ['g', 'r', 'ey', 't'],
    'thanks': ['th', 'ae', 'ng', 'k', 's'],
    'thank': ['th', 'ae', 'ng', 'k'],
    'please': ['p', 'l', 'iy', 'z'],
    'sorry': ['s', 'aa', 'r', 'iy'],
    'okay': ['ow', 'k', 'ey'],
    'ok': ['ow', 'k', 'ey'],
  };
  
  const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
  const phonemes = [];
  
  words.forEach(word => {
    if (wordToPhonemes[word]) {
      phonemes.push(...wordToPhonemes[word]);
    } else {
      // Fallback: simple letter-to-phoneme mapping
      for (let char of word) {
        switch (char) {
          case 'a': phonemes.push('ae'); break;
          case 'e': phonemes.push('eh'); break;
          case 'i': phonemes.push('ih'); break;
          case 'o': phonemes.push('ow'); break;
          case 'u': phonemes.push('uh'); break;
          default: phonemes.push(char);
        }
      }
    }
    phonemes.push('sil'); // Add silence between words
  });
  
  return phonemes;
};

/**
 * Create a timeline of visemes from text
 */
export const createVisemeTimeline = (text, duration = null) => {
  const phonemes = textToPhonemes(text);
  
  if (phonemes.length === 0) {
    return {
      timeline: [],
      duration: 0,
    };
  }
  
  // Estimate duration if not provided (roughly 150ms per phoneme)
  const estimatedDuration = duration || (phonemes.length * 0.15);
  const phonemeDuration = estimatedDuration / phonemes.length;
  
  const timeline = phonemes.map((phoneme, index) => ({
    time: index * phonemeDuration,
    phoneme,
    blendShapes: VISEME_MAP[phoneme] || VISEME_MAP['sil'],
  }));
  
  return {
    timeline,
    duration: estimatedDuration,
  };
};

/**
 * Get the current viseme at a specific time
 */
export const getVisemeAtTime = (timeline, currentTime) => {
  if (!timeline || timeline.length === 0) {
    return {
      phoneme: 'sil',
      blendShapes: VISEME_MAP['sil'],
    };
  }
  
  // Find the current viseme based on time
  let currentViseme = timeline[0];
  
  for (let i = 0; i < timeline.length; i++) {
    if (timeline[i].time <= currentTime) {
      currentViseme = timeline[i];
    } else {
      break;
    }
  }
  
  // Interpolate between current and next viseme for smoother animation
  const nextIndex = timeline.findIndex(v => v.time > currentTime);
  if (nextIndex > 0 && nextIndex < timeline.length) {
    const current = timeline[nextIndex - 1];
    const next = timeline[nextIndex];
    const progress = (currentTime - current.time) / (next.time - current.time);
    
    // Interpolate blend shapes
    const interpolatedBlendShapes = {};
    Object.keys(current.blendShapes).forEach(key => {
      const currentValue = current.blendShapes[key];
      const nextValue = next.blendShapes[key];
      interpolatedBlendShapes[key] = currentValue + (nextValue - currentValue) * progress;
    });
    
    return {
      phoneme: current.phoneme,
      blendShapes: interpolatedBlendShapes,
    };
  }
  
  return currentViseme;
};

/**
 * Smooth viseme transitions using easing
 */
export const easeInOutQuad = (t) => {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
};

export default {
  VISEME_MAP,
  textToPhonemes,
  createVisemeTimeline,
  getVisemeAtTime,
  easeInOutQuad,
};