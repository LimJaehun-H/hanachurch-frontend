import React from "react";

// 목록에서 가장 최신 글 1개에 붙이는 빨간 "N" 표시 (주보·공지·말씀·앨범 공통)
export default function NewBadge() {
  return (
    <span className="hc-new-badge" aria-label="새 글">
      N
    </span>
  );
}
