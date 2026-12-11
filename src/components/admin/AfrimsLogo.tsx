import React from 'react'

export const AfrimsLogo: React.FC = () => {
  return (
    <div className="afrims-admin-logo">
      <div className="afrims-admin-logo__emblem">
        <svg width="36" height="36" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M32 6L12 15v16c0 14.2 8.5 27.3 20 30.8C43.5 58.3 52 45.2 52 31V15L32 6z"
            fill="#081c0f"
            stroke="#d4a017"
            strokeWidth="3.5"
          />
          <path d="M32 19v24M20 31h24" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      </div>
      <div className="afrims-admin-logo__text">
        <div className="afrims-admin-logo__title">สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</div>
        <div className="afrims-admin-logo__sub">AFRIMS Online Admin CMS</div>
      </div>
    </div>
  )
}