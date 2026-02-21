import { useMemo } from 'react';

interface HourglassProps {
  progress: number;
  isFlipped: boolean;
  isRunning: boolean;
  isComplete: boolean;
}

interface Particle {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
}

function Hourglass({ progress, isFlipped, isRunning, isComplete }: HourglassProps) {
  // Generate sand particles
  const particles: Particle[] = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: 48 + (Math.random() - 0.5) * 6,
      delay: Math.random() * 2,
      duration: 0.8 + Math.random() * 0.4,
      size: 1 + Math.random() * 1.5,
    }));
  }, []);

  const topSandHeight = Math.max(0, 25 * (1 - progress));
  const bottomSandHeight = Math.min(25, 25 * progress);

  return (
    <div
      className={`relative transition-transform duration-700 ease-in-out ${
        isFlipped ? 'rotate-180' : 'rotate-0'
      }`}
      style={{ transformOrigin: 'center center' }}
    >
      {/* Glow effect */}
      <div
        className={`absolute inset-0 blur-2xl transition-opacity duration-500 ${
          isComplete ? 'opacity-60' : 'opacity-30'
        }`}
        style={{
          background: 'radial-gradient(ellipse at center, rgba(201,162,39,0.5) 0%, transparent 70%)',
        }}
      />

      <svg
        viewBox="0 0 100 160"
        className="w-48 h-72 md:w-64 md:h-96 lg:w-72 lg:h-[28rem] relative z-10"
        style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))' }}
      >
        <defs>
          {/* Glass gradient */}
          <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4a453d" />
            <stop offset="15%" stopColor="#6a6259" />
            <stop offset="50%" stopColor="#8a7d6d" />
            <stop offset="85%" stopColor="#6a6259" />
            <stop offset="100%" stopColor="#4a453d" />
          </linearGradient>

          {/* Brass frame gradient */}
          <linearGradient id="brassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d4b030" />
            <stop offset="30%" stopColor="#c9a227" />
            <stop offset="50%" stopColor="#a68522" />
            <stop offset="70%" stopColor="#c9a227" />
            <stop offset="100%" stopColor="#8a6e1c" />
          </linearGradient>

          {/* Sand gradient */}
          <linearGradient id="sandGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8c090" />
            <stop offset="50%" stopColor="#d4a574" />
            <stop offset="100%" stopColor="#b8895c" />
          </linearGradient>

          {/* Clip paths for sand */}
          <clipPath id="topBulb">
            <path d="M25 15 Q25 55 50 75 Q75 55 75 15 Z" />
          </clipPath>

          <clipPath id="bottomBulb">
            <path d="M25 145 Q25 105 50 85 Q75 105 75 145 Z" />
          </clipPath>

          {/* Falling sand clip */}
          <clipPath id="neckClip">
            <rect x="46" y="75" width="8" height="10" />
          </clipPath>
        </defs>

        {/* Background glow inside glass */}
        <ellipse
          cx="50"
          cy="80"
          rx="20"
          ry="60"
          fill="rgba(212,165,116,0.05)"
        />

        {/* Top bulb outline */}
        <path
          d="M25 15 Q25 55 50 75 Q75 55 75 15"
          fill="none"
          stroke="url(#glassGradient)"
          strokeWidth="2"
          opacity="0.6"
        />

        {/* Bottom bulb outline */}
        <path
          d="M25 145 Q25 105 50 85 Q75 105 75 145"
          fill="none"
          stroke="url(#glassGradient)"
          strokeWidth="2"
          opacity="0.6"
        />

        {/* Neck */}
        <path
          d="M50 75 L50 85"
          stroke="url(#glassGradient)"
          strokeWidth="2"
          opacity="0.4"
        />

        {/* Top sand pile */}
        <g clipPath="url(#topBulb)" style={{ transform: isFlipped ? 'rotate(180deg)' : 'none', transformOrigin: '50px 80px' }}>
          <rect
            x="20"
            y={55 - topSandHeight}
            width="60"
            height={topSandHeight + 20}
            fill="url(#sandGradient)"
            className="transition-all duration-1000"
          />
          {/* Sand pile top curve */}
          <ellipse
            cx="50"
            cy={55 - topSandHeight + 3}
            rx="22"
            ry="4"
            fill="#e8c090"
            className="transition-all duration-1000"
          />
        </g>

        {/* Bottom sand pile */}
        <g clipPath="url(#bottomBulb)" style={{ transform: isFlipped ? 'rotate(180deg)' : 'none', transformOrigin: '50px 80px' }}>
          <rect
            x="20"
            y={145 - bottomSandHeight}
            width="60"
            height={bottomSandHeight + 5}
            fill="url(#sandGradient)"
            className="transition-all duration-1000"
          />
          {/* Sand pile top curve */}
          {bottomSandHeight > 2 && (
            <ellipse
              cx="50"
              cy={145 - bottomSandHeight + 3}
              rx={Math.min(22, 8 + bottomSandHeight * 0.6)}
              ry="3"
              fill="#e8c090"
              className="transition-all duration-1000"
            />
          )}
        </g>

        {/* Falling sand particles */}
        {isRunning && progress < 0.98 && (
          <g clipPath="url(#neckClip)">
            {particles.slice(0, 8).map((particle) => (
              <circle
                key={particle.id}
                cx={particle.x}
                cy="75"
                r={particle.size}
                fill="#d4a574"
                className="animate-sand-fall"
                style={{
                  animationDelay: `${particle.delay}s`,
                  animationDuration: `${particle.duration}s`,
                }}
              />
            ))}
          </g>
        )}

        {/* Stream of sand in the middle */}
        {isRunning && progress < 0.98 && (
          <line
            x1="50"
            y1="75"
            x2="50"
            y2="85"
            stroke="#d4a574"
            strokeWidth="2"
            opacity="0.8"
            className="animate-pulse"
          />
        )}

        {/* Top brass frame */}
        <rect
          x="18"
          y="8"
          width="64"
          height="8"
          rx="2"
          fill="url(#brassGradient)"
        />
        <rect
          x="15"
          y="10"
          width="70"
          height="4"
          rx="1"
          fill="url(#brassGradient)"
          opacity="0.8"
        />

        {/* Bottom brass frame */}
        <rect
          x="18"
          y="144"
          width="64"
          height="8"
          rx="2"
          fill="url(#brassGradient)"
        />
        <rect
          x="15"
          y="146"
          width="70"
          height="4"
          rx="1"
          fill="url(#brassGradient)"
          opacity="0.8"
        />

        {/* Side pillars */}
        <rect
          x="15"
          y="14"
          width="4"
          height="132"
          rx="2"
          fill="url(#brassGradient)"
        />
        <rect
          x="81"
          y="14"
          width="4"
          height="132"
          rx="2"
          fill="url(#brassGradient)"
        />

        {/* Decorative screws */}
        {[
          [20, 12],
          [80, 12],
          [20, 148],
          [80, 148],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="3" fill="#8a6e1c" />
            <circle cx={cx} cy={cy} r="2" fill="#c9a227" />
            <line
              x1={cx as number - 1}
              y1={cy}
              x2={(cx as number) + 1}
              y2={cy}
              stroke="#6a5518"
              strokeWidth="0.5"
            />
          </g>
        ))}

        {/* Glass reflection highlights */}
        <path
          d="M35 25 Q38 45 45 65"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M35 135 Q38 115 45 95"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1.5"
          fill="none"
        />

        {/* Completion glow effect */}
        {isComplete && (
          <>
            <ellipse
              cx="50"
              cy="130"
              rx="25"
              ry="15"
              fill="rgba(201,162,39,0.3)"
              className="animate-pulse"
            />
          </>
        )}
      </svg>

      {/* CSS for sand fall animation */}
      <style>{`
        @keyframes sandFall {
          0% {
            transform: translateY(0);
            opacity: 1;
          }
          100% {
            transform: translateY(10px);
            opacity: 0;
          }
        }
        .animate-sand-fall {
          animation: sandFall 0.8s ease-in infinite;
        }
      `}</style>
    </div>
  );
}

export default Hourglass;
