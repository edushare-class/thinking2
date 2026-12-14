const CONFETTI_ITEMS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + 2) % 96}%`,
  delay: `${(i % 7) * 0.35}s`,
  duration: `${3.6 + (i % 5) * 0.7}s`,
  color: i % 4 === 0 ? '#FBBF24' : i % 4 === 1 ? '#F43F5E' : i % 4 === 2 ? '#FEF3C7' : '#A78BFA',
  width: i % 2 === 0 ? '10px' : '7px',
  height: i % 2 === 0 ? '16px' : '11px',
}));

export function ConfettiLayer({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-20" aria-hidden="true">
      {CONFETTI_ITEMS.map((c) => (
        <span
          key={c.id}
          className="absolute -top-7 rounded-sm animate-confetti"
          style={{
            left: c.left,
            width: c.width,
            height: c.height,
            backgroundColor: c.color,
            animationDelay: c.delay,
            animationDuration: c.duration,
          }}
        />
      ))}
    </div>
  );
}
