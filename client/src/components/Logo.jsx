import './Logo.css';

export default function Logo({ size = 'medium', showName = true }) {
  return (
    <div className={`logo-container logo-${size}`}>
      <div className="logo-globe" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="globe-svg">
          <circle cx="60" cy="60" r="54" fill="#1a7fb5" />
          <ellipse cx="60" cy="60" rx="54" ry="20" fill="none" stroke="#4db8e8" strokeWidth="2" />
          <ellipse cx="60" cy="60" rx="20" ry="54" fill="none" stroke="#4db8e8" strokeWidth="2" />
          <path d="M6 60 Q60 30 114 60 Q60 90 6 60" fill="none" stroke="#4db8e8" strokeWidth="1.5" />
          <path d="M6 60 Q60 90 114 60" fill="none" stroke="#4db8e8" strokeWidth="1.5" />
          <g className="hands">
            <path d="M8 75 Q2 85 8 95 Q14 90 12 80 Z" fill="#f5c99a" />
            <path d="M10 78 Q5 88 10 98 Q16 93 14 83 Z" fill="#e8b88a" />
            <path d="M112 75 Q118 85 112 95 Q106 90 108 80 Z" fill="#f5c99a" />
            <path d="M110 78 Q115 88 110 98 Q104 93 106 83 Z" fill="#e8b88a" />
          </g>
        </svg>
      </div>
      {showName && (
        <div className="logo-text">
          <span className="logo-name-en">Global Smart Company Limited</span>
          <span className="logo-name-jp">グローバルスマート株式会社</span>
        </div>
      )}
    </div>
  );
}
