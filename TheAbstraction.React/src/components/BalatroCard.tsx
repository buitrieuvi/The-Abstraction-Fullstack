import type * as React from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type BalatroCardProps = {
  src: string
  alt: string
  /** Lớp hiệu ứng trên mặt bài */
  edition?: 'base' | 'foil' | 'holo' | 'poly'
  /** Lệch pha (giây) để nhiều lá không chuyển động giống hệt nhau */
  delay?: number
  className?: string
  /** Phủ kín khung cha (cha phải có class `relative`) */
  fill?: boolean
  /** Vẫn chuyển động khi hệ điều hành đã tắt animation */
  alwaysAnimate?: boolean
}

const styles = `
.bc-float  { animation: bc-float 2.8s ease-in-out var(--bc-delay) infinite alternate; }
.bc-tilt   { animation: bc-tilt 6s linear var(--bc-delay) infinite; }
.bc-shadow { animation: bc-shadow 2.8s ease-in-out var(--bc-delay) infinite alternate; }
.bc-layer  { position: absolute; inset: 0; pointer-events: none; }

.bc-glare {
  background: linear-gradient(105deg, transparent 40%, rgb(255 255 255 / .65) 50%, transparent 60%) 100% 0 / 300% 100%;
  mix-blend-mode: overlay;
  animation: bc-sweep 3.5s ease-in-out var(--bc-delay) infinite;
}
.bc-foil {
  background: repeating-linear-gradient(60deg, #3d7bff 0%, #eaf4ff 8%, #3d7bff 16%) 0 0 / 200% 200%;
  mix-blend-mode: overlay;
  opacity: .55;
  animation: bc-shift 5s linear var(--bc-delay) infinite alternate;
}
.bc-holo {
  background: linear-gradient(120deg, #ff4f9a, #ffd447, #4fe0a0, #4fa8ff, #b56bff, #ff4f9a) 0 0 / 300% 300%;
  mix-blend-mode: color-dodge;
  opacity: .3;
  animation: bc-shift 4s ease-in-out var(--bc-delay) infinite alternate;
}
.bc-poly {
  background: conic-gradient(#ff3b6b, #ffd447, #3be08f, #3bb4ff, #b44bff, #ff3b6b);
  mix-blend-mode: color;
  opacity: .45;
  animation: bc-hue 4s linear var(--bc-delay) infinite;
}

@keyframes bc-float {
  from { transform: translateY(4px) rotate(calc(-2.5deg * var(--bc-k))); }
  to   { transform: translateY(-6px) rotate(calc(2.5deg * var(--bc-k))); }
}
@keyframes bc-tilt {
  0%, 100% { transform: perspective(var(--bc-p)) rotateX(calc(10deg * var(--bc-k))) rotateY(0deg); }
  12.5%    { transform: perspective(var(--bc-p)) rotateX(calc(7deg * var(--bc-k)))  rotateY(calc(10deg * var(--bc-k))); }
  25%      { transform: perspective(var(--bc-p)) rotateX(0deg)  rotateY(calc(14deg * var(--bc-k))); }
  37.5%    { transform: perspective(var(--bc-p)) rotateX(calc(-7deg * var(--bc-k))) rotateY(calc(10deg * var(--bc-k))); }
  50%      { transform: perspective(var(--bc-p)) rotateX(calc(-10deg * var(--bc-k))) rotateY(0deg); }
  62.5%    { transform: perspective(var(--bc-p)) rotateX(calc(-7deg * var(--bc-k))) rotateY(calc(-10deg * var(--bc-k))); }
  75%      { transform: perspective(var(--bc-p)) rotateX(0deg)  rotateY(calc(-14deg * var(--bc-k))); }
  87.5%    { transform: perspective(var(--bc-p)) rotateX(calc(7deg * var(--bc-k)))  rotateY(calc(-10deg * var(--bc-k))); }
}
@keyframes bc-shadow {
  from { transform: translate(-6px, 0) scale(1); opacity: .9; }
  to   { transform: translate(6px, 10px) scale(.93); opacity: .6; }
}
@keyframes bc-sweep {
  0%, 15%   { background-position: 100% 0; }
  85%, 100% { background-position: 0% 0; }
}
@keyframes bc-shift { to { background-position: 100% 100%; } }
@keyframes bc-hue   { to { filter: hue-rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .bc:not([data-motion]) * { animation: none !important; }
}
`

export function BalatroCard({ src, alt, edition = 'holo', delay = 0, className, fill = false, alwaysAnimate = false }: BalatroCardProps) {
  return (
    <div
      className={cn('bc', fill ? 'absolute inset-10' : 'relative w-48', className)}
      data-motion={alwaysAnimate || undefined}
      // Lá bài lớn cần nghiêng ít hơn và phối cảnh xa hơn để không bị méo
      style={{ '--bc-delay': `${-delay}s`, '--bc-k': fill ? 0.3 : 1, '--bc-p': fill ? '2500px' : '700px' } as React.CSSProperties}
    >
      {/* React 19 tự đưa style lên <head> và chỉ chèn một lần */}
      <style href="balatro-card-2" precedence="default">{styles}</style>

      <div aria-hidden className="bc-shadow absolute inset-x-2 top-4 -bottom-3 rounded-xl bg-black/45 blur-md" />

      <div className={cn('bc-float relative', fill && 'h-full')}>
        <Card className={cn("bc-tilt relative isolate gap-0 overflow-hidden rounded-xl border-0 bg-[#f5f2e9] p-1.5 shadow-none", fill ? 'h-full' : 'aspect-[5/7]')}>
          <div className="relative size-full min-h-0 overflow-hidden rounded-lg">
            {/* Bản mờ của chính ảnh lấp phần trống hai bên */}
            {fill && <img src={src} alt="" aria-hidden draggable={false} className="absolute inset-0 size-full scale-110 transform-gpu object-cover blur-2xl brightness-75" />}
            <img src={src} alt={alt} draggable={false} className={cn('relative size-full', fill ? 'object-contain' : 'object-cover')} />
          </div>
          {edition !== 'base' && <div aria-hidden className={`bc-layer bc-${edition}`} />}
          <div aria-hidden className="bc-layer bc-glare" />
        </Card>
      </div>
    </div>
  )
}
