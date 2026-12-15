import React from "react";

// 관리자 처음 화면: "무엇을 하시겠어요?" 큰 버튼 모음 (간사님용)
// groups는 Admin.jsx의 MENU에서 받아서, 메뉴와 같은 이름·설명을 씀
export default function AdminHome({ groups, onGo }) {
  return (
    <>
      {groups.map((g) => (
        <section key={g.section} className="hc-adm-home-group">
          <h3 className="hc-adm-home-group-title">{g.section}</h3>
          <div className="hc-adm-home-grid">
            {g.items.map((item) => (
              <button
                key={item.key}
                type="button"
                className="hc-adm-task"
                onClick={() => onGo(item.key)}
              >
                <span className="hc-adm-task-icon" aria-hidden="true">{item.icon}</span>
                <span className="hc-adm-task-title">{item.label}</span>
                <span className="hc-adm-task-desc">{item.short || item.desc}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
