import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../memberOnly.css";

// 로그인한 성도님만 볼 수 있는 곳(교회 앨범 등)에서 로그인 안 했을 때 보여 주는 안내
// 로그인하면 보던 주소로 돌아옴 (Login.jsx가 state.from을 봄)
export default function MemberOnlyNotice({ title = "로그인 후 보실 수 있습니다", children }) {
  const location = useLocation();
  const from = location.pathname + location.search;
  return (
    <div className="hc-member-only">
      <span className="hc-member-only-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        </svg>
      </span>
      <p className="hc-member-only-title">{title}</p>
      {!children && <div className="hc-member-only-gap" />}
      {children && <p className="hc-member-only-desc">{children}</p>}
      <div className="hc-member-only-actions">
        <Link to="/login" state={{ from }} className="hc-member-only-btn hc-member-only-btn--primary">
          로그인하러 가기
        </Link>
        <Link to="/signup/agree" className="hc-member-only-btn">
          회원가입
        </Link>
      </div>
    </div>
  );
}
