'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button, SearchBar } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

interface AudioAndVoiceContextType {
  isPlaying: boolean;
  isPaused: boolean;
  startListening: (customText?: string, label?: string) => void;
  stopListening: () => void;
  togglePlayPause: () => void;
  openVoiceSearch: () => void;
  closeVoiceSearch: () => void;
}

const AudioAndVoiceContext = createContext<AudioAndVoiceContextType>({
  isPlaying: false,
  isPaused: false,
  startListening: () => {},
  stopListening: () => {},
  togglePlayPause: () => {},
  openVoiceSearch: () => {},
  closeVoiceSearch: () => {},
});

export const useAudioAndVoice = () => useContext(AudioAndVoiceContext);

const ECOUTER_TIP_STORAGE_KEY = 'kazibox_ecouter_tip_count';
const MAX_TIP_APPEARANCES = 3;

export const AudioAndVoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { language } = useTranslation();

  // TTS state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [trackTitle, setTrackTitle] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [estimatedSec, setEstimatedSec] = useState(60);
  const [showTip, setShowTip] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Voice search modal state
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'denied' | 'unsupported'>('idle');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [typedFallback, setTypedFallback] = useState('');
  const recognitionRef = useRef<any>(null);

  // Show Écouter onboarding tooltip up to 3 times across visits
  useEffect(() => {
    try {
      const count = Number(localStorage.getItem(ECOUTER_TIP_STORAGE_KEY) || '0');
      if (count < MAX_TIP_APPEARANCES) {
        setShowTip(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [pathname]);

  const dismissTip = useCallback(() => {
    setShowTip(false);
    try {
      const count = Number(localStorage.getItem(ECOUTER_TIP_STORAGE_KEY) || '0');
      localStorage.setItem(ECOUTER_TIP_STORAGE_KEY, String(Math.min(count + 1, MAX_TIP_APPEARANCES)));
    } catch {
      // ignore
    }
  }, []);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const stopListening = useCallback(() => {
    clearTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setElapsedSec(0);
  }, []);

  // Stop speech cleanly on route change
  useEffect(() => {
    stopListening();
  }, [pathname, stopListening]);

  const startListening = useCallback(
    (customText?: string, label?: string) => {
      dismissTip();
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }

      window.speechSynthesis.cancel();
      clearTimer();

      const mainEl = document.querySelector('main');
      const rawText =
        customText ||
        (mainEl?.innerText || document.body.innerText || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 1800);

      if (!rawText) return;

      const utterance = new SpeechSynthesisUtterance(rawText);
      utterance.lang = language === 'en' ? 'en-US' : 'fr-FR';
      utterance.rate = 0.98;

      const wordCount = rawText.split(/\s+/).length;
      const est = Math.max(10, Math.round(wordCount / 2.3));
      setEstimatedSec(est);
      setElapsedSec(0);
      setTrackTitle(
        label ||
          document.querySelector('main h1')?.textContent?.trim() ||
          (language === 'fr' ? 'Page KaziBox' : 'KaziBox Page')
      );

      utterance.onend = () => {
        clearTimer();
        setIsPlaying(false);
        setIsPaused(false);
        setElapsedSec(0);
      };

      utterance.onerror = () => {
        clearTimer();
        setIsPlaying(false);
        setIsPaused(false);
      };

      setIsPlaying(true);
      setIsPaused(false);
      window.speechSynthesis.speak(utterance);

      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => (prev < est ? prev + 1 : prev));
      }, 1000);
    },
    [dismissTip, language]
  );

  const togglePlayPause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isPaused]);

  // Voice Search handlers
  const openVoiceSearch = useCallback(() => {
    setVoiceTranscript('');
    setTypedFallback('');
    setVoiceState('idle');
    setVoiceOpen(true);
  }, []);

  const closeVoiceSearch = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setVoiceOpen(false);
  }, []);

  const startVoiceRecognition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceState('unsupported');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = language === 'en' ? 'en-US' : 'fr-FR';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setVoiceState('listening');
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((r: any) => r[0]?.transcript || '')
          .join(' ')
          .trim();
        setVoiceTranscript(transcript);
        if (event.results[0]?.isFinal && transcript) {
          closeVoiceSearch();
          router.push(`/search?q=${encodeURIComponent(transcript)}`);
        }
      };
      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceState('denied');
        } else {
          setVoiceState('idle');
        }
      };
      recognition.onend = () => {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setVoiceState('denied');
    }
  }, [closeVoiceSearch, language, router]);

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const exampleQueries =
    language === 'fr'
      ? ['Trouver une pharmacie', 'Activer KaziVendeur', 'Calculateur de bénéfice']
      : ['Find a pharmacy', 'Activate KaziVendeur', 'Profit calculator'];

  return (
    <AudioAndVoiceContext.Provider
      value={{
        isPlaying,
        isPaused,
        startListening,
        stopListening,
        togglePlayPause,
        openVoiceSearch,
        closeVoiceSearch,
      }}
    >
      {children}

      {/* Floating Écouter Button + 3-appearance Tooltip */}
      {!isPlaying && (
        <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-20 flex flex-col items-end gap-2">
          {showTip && (
            <div className="w-[236px] bg-white rounded-[24px] p-4 shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] border border-[rgba(38,38,38,0.08)] animate-fade-in">
              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#e8f5e6] text-[#075065] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </span>
                <p className="text-[13px] leading-[18px] font-medium text-[#262626]">
                  {language === 'fr'
                    ? 'Appuyez pour écouter cette page'
                    : 'Tap to listen to this page'}
                </p>
              </div>
              <div className="mt-3 flex justify-end">
                <Button variant="secondary" size="sm" onClick={dismissTip}>
                  {language === 'fr' ? 'Compris' : 'Got it'}
                </Button>
              </div>
            </div>
          )}

          <Button
            variant="listen"
            onClick={() => startListening()}
            aria-label={language === 'fr' ? 'Écouter cette page' : 'Listen to this page'}
            leftIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            }
          >
            {language === 'fr' ? 'Écouter' : 'Listen'}
          </Button>
        </div>
      )}

      {/* Docked Audio Player when Playing */}
      {isPlaying && (
        <div className="fixed bottom-24 left-4 right-4 md:left-auto md:bottom-6 md:right-6 md:w-[360px] z-20 bg-white rounded-full px-3.5 py-2.5 shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] border border-[rgba(38,38,38,0.08)] flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPaused ? 'Resume' : 'Pause'}
            className="w-10 h-10 rounded-full bg-[#e8f5e6] text-[#075065] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPaused ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] leading-[16px] font-bold text-[#262626] truncate">
              {language === 'fr' ? 'Écoute' : 'Listening'} : {trackTitle}
            </p>
            <p className="text-[12px] leading-[16px] font-medium text-[#6b6b6b]">
              {formatSec(elapsedSec)} / {formatSec(estimatedSec)}
            </p>
          </div>
          <button
            type="button"
            onClick={stopListening}
            aria-label="Close player"
            className="w-9 h-9 rounded-full bg-[#f5f5f3] hover:bg-[#ededea] text-[#262626] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Voice Search Modal */}
      {voiceOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div
            className="fixed inset-0 bg-[#262626]/40 backdrop-blur-[2px]"
            onClick={closeVoiceSearch}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'fr' ? 'Rechercher par la voix' : 'Voice search'}
            className="relative z-10 w-full sm:max-w-md bg-white rounded-t-[32px] sm:rounded-[32px] shadow-[0_8px_24px_0_rgba(38,38,38,0.16)] p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[21px] leading-[28px] font-extrabold text-[#262626]">
                {voiceState === 'denied'
                  ? language === 'fr'
                    ? 'Micro non autorisé'
                    : 'Microphone denied'
                  : language === 'fr'
                  ? 'Rechercher par la voix'
                  : 'Voice search'}
              </h2>
              <button
                type="button"
                onClick={closeVoiceSearch}
                aria-label="Close"
                className="w-[44px] h-[44px] rounded-full bg-[#f5f5f3] hover:bg-[#ededea] text-[#262626] flex items-center justify-center cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {voiceState === 'denied' ? (
              <div className="space-y-4">
                <p className="text-[15px] leading-[22px] text-[#6b6b6b]">
                  {language === 'fr'
                    ? 'KaziBox a besoin d’accéder au microphone pour la recherche vocale.'
                    : 'KaziBox needs microphone access for voice search.'}
                </p>
                <ol className="text-[14px] leading-[20px] text-[#262626] space-y-1.5 list-decimal list-inside bg-[#f5f5f3] p-4 rounded-[18px]">
                  <li>{language === 'fr' ? 'Ouvrez les réglages du navigateur.' : 'Open browser settings.'}</li>
                  <li>{language === 'fr' ? 'Autorisez le microphone pour KaziBox.' : 'Allow microphone for KaziBox.'}</li>
                  <li>{language === 'fr' ? 'Revenez ici et appuyez sur Réessayer.' : 'Return here and tap Try again.'}</li>
                </ol>
                <div className="flex flex-col gap-2.5">
                  <Button variant="primary" fullWidth onClick={startVoiceRecognition}>
                    {language === 'fr' ? 'Réessayer' : 'Try again'}
                  </Button>
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      closeVoiceSearch();
                      router.push('/search');
                    }}
                  >
                    {language === 'fr' ? 'Continuer à l’écrit' : 'Continue by typing'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col items-center text-center gap-3 py-2">
                  <button
                    type="button"
                    onClick={startVoiceRecognition}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      voiceState === 'listening'
                        ? 'bg-[#075065] text-white ring-8 ring-[#b7e94b]/40 animate-pulse'
                        : 'bg-[#b7e94b] text-[#075065] hover:bg-[#a5da36]'
                    }`}
                    aria-label="Start microphone"
                  >
                    <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 1a3 3 0 00-3 3v7a3 3 0 006 0V4a3 3 0 00-3-3zm0 14a6 6 0 006-6m-6 6a6 6 0 01-6-6m6 6v4m-3 0h6" />
                    </svg>
                  </button>
                  <p className="text-[15px] font-bold text-[#262626]">
                    {voiceState === 'listening'
                      ? voiceTranscript || (language === 'fr' ? 'Je vous écoute...' : 'I am listening...')
                      : voiceState === 'unsupported'
                      ? language === 'fr'
                        ? 'Reconnaissance vocale non disponible sur ce navigateur — saisissez ci-dessous.'
                        : 'Speech recognition unavailable in this browser — type below.'
                      : language === 'fr'
                      ? 'Appuyez pour parler'
                      : 'Tap to speak'}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[13px] font-bold text-[#6b6b6b] uppercase tracking-wider">
                    {language === 'fr' ? 'Essayez de dire...' : 'Try saying...'}
                  </p>
                  {exampleQueries.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        closeVoiceSearch();
                        router.push(`/search?q=${encodeURIComponent(q)}`);
                      }}
                      className="w-full text-left px-4 py-3 rounded-[18px] bg-[#f5f5f3] hover:bg-[#e8f5e6] text-[15px] font-semibold text-[#262626] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>« {q} »</span>
                      <span className="text-[#075065]">→</span>
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    closeVoiceSearch();
                    router.push(`/search?q=${encodeURIComponent(typedFallback.trim())}`);
                  }}
                >
                  <SearchBar
                    showVoiceButton={false}
                    value={typedFallback}
                    onChange={(e) => setTypedFallback(e.target.value)}
                    placeholder={
                      language === 'fr' ? 'Ou écrivez votre recherche' : 'Or type your search'
                    }
                  />
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </AudioAndVoiceContext.Provider>
  );
};
