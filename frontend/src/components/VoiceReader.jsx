import React, { useState, useEffect } from 'react';
import { Volume2, Pause, Play, Square } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function VoiceReader({ text, label = 'Listen' }) {
  const { lang } = useLanguage();
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [rate, setRate] = useState(0.95);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  if (!supported || !text) return null;

  const handlePlayOrResume = () => {
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = rate;
    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => setStatus('idle');

    setStatus('playing');
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (status === 'playing') {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setStatus('idle');
  };

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap" role="group" aria-label="Voice controls">
      <select
        aria-label="Playback speed"
        value={rate}
        onChange={(e) => setRate(Number(e.target.value))}
        className="min-h-[40px] px-2 rounded-xl bg-surface border border-ink/15 text-xs font-semibold text-ink"
      >
        <option value={0.75}>0.75x</option>
        <option value={0.95}>1.0x</option>
        <option value={1.2}>1.2x</option>
      </select>

      {status === 'playing' ? (
        <button
          type="button"
          onClick={handlePause}
          aria-label="Pause voice playback"
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-orange text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pause</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePlayOrResume}
          aria-label={status === 'paused' ? 'Resume voice playback' : label}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface hover:bg-chalk border border-ink/15 text-ink text-xs font-semibold flex items-center gap-1.5"
        >
          {status === 'paused' ? (
            <Play className="w-3.5 h-3.5 text-leaf" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-orange-deep" aria-hidden="true" />
          )}
          <span>{status === 'paused' ? 'Resume' : label}</span>
        </button>
      )}

      {status !== 'idle' && (
        <button
          type="button"
          onClick={handleStop}
          aria-label="Stop voice playback"
          className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-verdict-rejectBg text-verdict-reject text-xs font-semibold flex items-center gap-1"
        >
          <Square className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Stop</span>
        </button>
      )}
    </div>
  );
}
