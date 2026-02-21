import { useState, useEffect, useCallback, useRef } from 'react';
import Hourglass from './components/Hourglass';

type TimerState = 'idle' | 'running' | 'paused' | 'complete';

function App() {
  const [duration, setDuration] = useState(57); // minutes
  const [timeRemaining, setTimeRemaining] = useState(duration * 60); // seconds
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [isFlipped, setIsFlipped] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const totalSeconds = duration * 60;
  const progress = timerState === 'idle' ? 0 : 1 - (timeRemaining / totalSeconds);

  const playTone = useCallback((frequency: number, duration: number) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, []);

  const playCompletionSound = useCallback(() => {
    [0, 0.15, 0.3, 0.45].forEach((delay, i) => {
      setTimeout(() => {
        playTone(440 * (i % 2 === 0 ? 1 : 1.5), 0.3);
      }, delay * 1000);
    });
  }, [playTone]);

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = window.setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setTimerState('complete');
            playCompletionSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState, playCompletionSound]);

  const handleStart = () => {
    if (timerState === 'idle') {
      setIsFlipped(true);
      setTimeRemaining(duration * 60);
      setTimeout(() => setTimerState('running'), 600);
      playTone(660, 0.1);
    } else if (timerState === 'paused') {
      setTimerState('running');
      playTone(660, 0.1);
    } else if (timerState === 'running') {
      setTimerState('paused');
      playTone(440, 0.1);
    }
  };

  const handleReset = () => {
    setTimerState('idle');
    setTimeRemaining(duration * 60);
    setIsFlipped(false);
    playTone(330, 0.15);
  };

  const handleDurationChange = (newDuration: number) => {
    if (timerState === 'idle') {
      setDuration(newDuration);
      setTimeRemaining(newDuration * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#1a1814] flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] md:w-[800px] md:h-[800px] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(201,162,39,0.3) 0%, rgba(212,165,116,0.1) 40%, transparent 70%)',
          }}
        />
      </div>

      <main className="relative z-10 flex flex-col items-center w-full max-w-lg">
        {/* Title */}
        <h1
          className="font-display text-3xl md:text-4xl lg:text-5xl text-[#f4efe4] tracking-[0.15em] mb-2 text-center"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          GET IT DONE
        </h1>
        <p
          className="text-[#a65c3d] text-xs md:text-sm tracking-[0.3em] uppercase mb-8 md:mb-12"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {duration} Minutes of Focus
        </p>

        {/* Hourglass */}
        <div className="relative mb-8 md:mb-12">
          <Hourglass
            progress={progress}
            isFlipped={isFlipped}
            isRunning={timerState === 'running'}
            isComplete={timerState === 'complete'}
          />
        </div>

        {/* Timer Display */}
        <div
          className={`text-5xl md:text-7xl lg:text-8xl tracking-[0.1em] mb-8 md:mb-12 transition-colors duration-500 ${
            timerState === 'complete' ? 'text-[#c9a227] animate-pulse' : 'text-[#f4efe4]'
          }`}
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {formatTime(timeRemaining)}
        </div>

        {/* Duration Selector */}
        {timerState === 'idle' && (
          <div className="flex items-center gap-4 mb-8">
            <span
              className="text-[#a65c3d] text-xs tracking-wider uppercase"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              Duration
            </span>
            <div className="flex gap-2">
              {[57, 58, 59, 60].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleDurationChange(mins)}
                  className={`w-12 h-12 md:w-14 md:h-14 rounded-full border-2 transition-all duration-300 ${
                    duration === mins
                      ? 'border-[#c9a227] bg-[#c9a227]/20 text-[#f4efe4]'
                      : 'border-[#3a352d] text-[#6a6259] hover:border-[#a65c3d] hover:text-[#a65c3d]'
                  }`}
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {mins}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-4">
          <button
            onClick={handleStart}
            className={`px-8 md:px-12 py-4 md:py-5 rounded-full text-sm md:text-base tracking-[0.2em] uppercase transition-all duration-300 transform hover:scale-105 active:scale-95 ${
              timerState === 'running'
                ? 'bg-[#a65c3d] text-[#f4efe4] hover:bg-[#8a4d33]'
                : timerState === 'complete'
                ? 'bg-[#c9a227] text-[#1a1814] hover:bg-[#d4b030]'
                : 'bg-[#c9a227] text-[#1a1814] hover:bg-[#d4b030]'
            }`}
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {timerState === 'idle' && 'Start'}
            {timerState === 'running' && 'Pause'}
            {timerState === 'paused' && 'Resume'}
            {timerState === 'complete' && 'Done!'}
          </button>

          {(timerState === 'paused' || timerState === 'complete') && (
            <button
              onClick={handleReset}
              className="px-8 md:px-12 py-4 md:py-5 rounded-full text-sm md:text-base tracking-[0.2em] uppercase border-2 border-[#3a352d] text-[#6a6259] hover:border-[#a65c3d] hover:text-[#a65c3d] transition-all duration-300 transform hover:scale-105 active:scale-95"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              Reset
            </button>
          )}
        </div>

        {/* Status Message */}
        <p
          className="mt-8 text-[#6a6259] text-xs md:text-sm tracking-wider text-center max-w-xs"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {timerState === 'idle' && 'Flip the hourglass. Begin your focused session.'}
          {timerState === 'running' && 'The sand is falling. Stay locked in.'}
          {timerState === 'paused' && 'Time frozen. Ready when you are.'}
          {timerState === 'complete' && 'Time\'s up. You got shit done.'}
        </p>
      </main>

      {/* Footer */}
      <footer
        className="absolute bottom-4 md:bottom-6 left-0 right-0 text-center text-[#4a453d] text-[10px] md:text-xs tracking-wider"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        Requested by @stringer_kade · Built by @clonkbot
      </footer>
    </div>
  );
}

export default App;
