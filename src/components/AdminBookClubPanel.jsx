import React, { useEffect, useState } from "react";
import { authFetch } from "../utils/auth.js";
import { formatMeetingDate, pickCurrentMeeting } from "../utils/library.js";
import AdminLibraryCover from "./AdminLibraryCover.jsx";
import { AdminSection, AdminField, AdminFieldTable, AdminFormActions, AdminStatus, AdminList, AdminRow } from "./AdminUI.jsx";

// 책마실 독서모임 관리 (매달 한 번, 날짜는 직접 입력)
const EMPTY_FORM = {
  meetingDate: "",
  meetingTime: "",
  place: "",
  bookTitle: "",
  author: "",
  publisher: "",
  coverImage: null,
  coverUrl: null,
  guidance: "",
};

export default function AdminBookClubPanel({ token, onAuthExpired }) {
  const [clubs, setClubs] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await authFetch(token, "/api/library/book-clubs");
      if (!res.ok) throw new Error();
      setClubs(await res.json());
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setClubs([]);
      setStatus({ ok: false, msg: "독서모임 목록을 불러오지 못했습니다." });
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  // 지난 모임을 불러와 새 모임으로 쓰기 좋게: 장소·시간은 이어서 쓰는 경우가 많음
  const startNew = () => {
    const last = clubs?.[0];
    setForm({ ...EMPTY_FORM, meetingTime: last?.meetingTime || "", place: last?.place || "" });
    setEditingId(null);
    setStatus(null);
  };

  const startEdit = (c) => {
    setForm({
      meetingDate: c.meetingDate || "",
      meetingTime: c.meetingTime || "",
      place: c.place || "",
      bookTitle: c.bookTitle || "",
      author: c.author || "",
      publisher: c.publisher || "",
      coverImage: c.coverImage || null,
      coverUrl: c.coverUrl || null,
      guidance: c.guidance || "",
    });
    setEditingId(c.id);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.meetingDate) return setStatus({ ok: false, msg: "모임 날짜를 입력해주세요." });
    if (!form.bookTitle.trim()) return setStatus({ ok: false, msg: "책 제목을 입력해주세요." });

    const body = {
      meetingDate: form.meetingDate,
      meetingTime: form.meetingTime,
      place: form.place,
      bookTitle: form.bookTitle.trim(),
      author: form.author,
      publisher: form.publisher,
      coverImage: form.coverImage,
      guidance: form.guidance,
    };

    setSaving(true);
    try {
      const res = await authFetch(token, editingId ? `/api/library/book-clubs/${editingId}` : "/api/library/book-clubs", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "저장에 실패했습니다.");
      }
      setStatus({ ok: true, msg: editingId ? "수정되었습니다." : "등록되었습니다." });
      resetForm();
      load();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`${formatMeetingDate(c.meetingDate)} "${c.bookTitle}" 모임을 삭제할까요?`)) return;
    try {
      const res = await authFetch(token, `/api/library/book-clubs/${c.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === c.id) resetForm();
      setStatus({ ok: true, msg: "삭제되었습니다." });
      load();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "삭제에 실패했습니다." });
    }
  };

  const current = pickCurrentMeeting(clubs);

  return (
    <>
      <AdminSection
        title={editingId ? "독서모임 수정" : "새 독서모임 등록"}
        desc="홈페이지에는 오늘 이후 가장 가까운 모임이 '이번 모임'으로 크게 보이고, 나머지는 지난 모임 목록에 표지와 함께 보입니다."
        actions={
          !editingId && clubs?.length > 0 ? (
            <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={startNew}>
              지난 시간·장소 불러오기
            </button>
          ) : null
        }
      >
        <form onSubmit={handleSubmit}>
          <AdminFieldTable>
            <AdminField label="날짜" required>
              <input className="hc-adm-input hc-adm-input--date" type="date" value={form.meetingDate} onChange={setField("meetingDate")} />
            </AdminField>
            <AdminField label="시간" hint="적은 그대로 보입니다.">
              <input className="hc-adm-input" type="text" placeholder="예: 오후 7시 30분" value={form.meetingTime} onChange={setField("meetingTime")} maxLength={50} />
            </AdminField>
            <AdminField label="장소">
              <input className="hc-adm-input" type="text" placeholder="예: 하나교회 1층 책마실 작은도서관" value={form.place} onChange={setField("place")} maxLength={100} />
            </AdminField>
            <AdminField label="책 제목" required>
              <input className="hc-adm-input" type="text" value={form.bookTitle} onChange={setField("bookTitle")} maxLength={200} />
            </AdminField>
            <AdminField label="저자 / 출판사">
              <div className="hc-adm-grid2">
                <input className="hc-adm-input" type="text" placeholder="저자" value={form.author} onChange={setField("author")} maxLength={100} />
                <input className="hc-adm-input" type="text" placeholder="출판사" value={form.publisher} onChange={setField("publisher")} maxLength={100} />
              </div>
            </AdminField>
            <AdminField label="표지 사진" hint="책 표지를 찍거나 인터넷 서점의 표지 이미지를 저장해 올려주세요.">
              <AdminLibraryCover
                token={token}
                value={form}
                removable
                onChange={(v) => setForm((f) => ({ ...f, ...v }))}
                onError={(msg) => setStatus({ ok: false, msg })}
                onAuthExpired={onAuthExpired}
              />
            </AdminField>
            <AdminField label="안내 글" hint="읽어 올 범위, 준비물, 문의처 등. 줄바꿈이 그대로 보입니다.">
              <textarea
                className="hc-adm-textarea"
                placeholder={"예: 1~5장을 읽고 오시면 됩니다.\n처음 오시는 분도 환영합니다.\n문의: 010-0000-0000"}
                value={form.guidance}
                onChange={setField("guidance")}
                maxLength={5000}
                rows={5}
              />
            </AdminField>
          </AdminFieldTable>
          <AdminFormActions>
            {editingId && (
              <button type="button" className="hc-adm-btn" onClick={resetForm}>
                취소
              </button>
            )}
            <button type="submit" className="hc-adm-btn hc-adm-btn--primary" disabled={saving}>
              {saving ? "저장 중..." : editingId ? "수정 저장" : "등록"}
            </button>
          </AdminFormActions>
          <AdminStatus status={status} />
        </form>
      </AdminSection>

      <AdminSection title="등록된 독서모임" count={clubs?.length}>
        <AdminList loading={clubs === null} empty={clubs?.length === 0} emptyText="등록된 독서모임이 없습니다.">
          {clubs?.map((c) => (
            <AdminRow
              key={c.id}
              highlight={editingId === c.id}
              badge={c === current ? <span className="hc-adm-badge hc-adm-badge--on">홈페이지 표시 중</span> : null}
              title={c.bookTitle}
              meta={[formatMeetingDate(c.meetingDate), c.meetingTime, c.place].filter(Boolean).join(" · ")}
              actions={
                <>
                  <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={() => startEdit(c)}>
                    수정
                  </button>
                  <button type="button" className="hc-adm-btn hc-adm-btn--sm hc-adm-btn--danger" onClick={() => handleDelete(c)}>
                    삭제
                  </button>
                </>
              }
            />
          ))}
        </AdminList>
      </AdminSection>
    </>
  );
}
