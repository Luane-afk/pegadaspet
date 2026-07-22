import { PawPrint } from 'lucide-react';

export default function FloatingPaws() {
  return (
    <div className="paw-prints-container">
      {[...Array(14)].map((_, i) => (
        <div
          key={i}
          className="paw-print"
          style={{
            animationDelay: `${i * 0.6}s`,
            left: `${(i * 8 + 2) % 94}%`,
            top: `${(i * 6 + 8) % 90}%`,
            transform: `rotate(${i * 37 + 12}deg)`,
          }}
        >
          <PawPrint size={28 + (i % 3) * 10} />
        </div>
      ))}
    </div>
  );
}