import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../config.js";
import { authFetch } from "../utils/auth.js";
import RichContentEditor from "./RichContentEditor.jsx";
import { AdminSection, AdminField, AdminFieldTable, AdminFormActions, AdminStatus, AdminList, AdminRow, formatDate } from "./AdminUI.jsx";

export default function AdminNoticePanel({ token, onAuthExpired }) {
  const [notices, setNotices] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [editingId, setEditingId] = useState(null); // 수정 중인 공지 id (없으면 새 글 등록)
  const [saving, setSaving] = useState(false);

  const load = () => {
    fetch(`${API_BASE_URL}/api/notices`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setNotices)
      .catch(() => setNotices([]));
  };

  useEffect(load, []);

  // 입력란 비우기 (편집기는 resetKey가 바뀌어야 내용이 다시 그려짐)
  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setResetKey((k) => k + 1);
  };

  const startEdit = (n) => {
    setTitle(n.title || "");
    setContent(n.content || "");
    setEditingId(n.id);
    setResetKey((k) => k + 1);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch(token, editingId ? `/api/notices/${editingId}` : "/api/notices", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || (editingId ? "수정에 실패했습니다." : "등록에 실패했습니다."));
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

  const handleCancel = () => {
    resetForm();
    setStatus(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("이 공지사항을 삭제할까요?")) return;
    try {
      const res = await authFetch(token, `/api/notices/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === id) resetForm();
      load();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "삭제에 실패했습니다." });
    }
  };

  return (
    <>
      <AdminSection
        title={editingId ? "교회공지 고치기" : "새 교회공지 쓰기"}
        desc={editingId ? "내용을 고친 뒤 '수정 저장'을 누르세요. 본문에서 뺀 사진은 서버에서도 지워집니다." : null}
      >
        <form onSubmit={handleSubmit}>
          <AdminFieldTable>
            <AdminField label="제목" required>
              <input
                className="hc-adm-input"
                type="text"
                placeholder="제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </AdminField>
            <AdminField label="본문">
              <RichContentEditor value={content} onChange={setContent} token={token} resetKey={resetKey} />
            </AdminField>
          </AdminFieldTable>
          <AdminFormActions>
            {editingId && (
              <button type="button" className="hc-adm-btn" onClick={handleCancel}>
                취소
              </button>
            )}
            <button type="submit" className="hc-adm-btn hc-adm-btn--primary" disabled={saving}>
              {saving ? "저장 중..." : editingId ? "고친 내용 저장" : "공지 올리기"}
            </button>
          </AdminFormActions>
          <AdminStatus status={status} />
        </form>
      </AdminSection>

      <AdminSection title="올라간 교회공지" count={notices?.length}>
        <AdminList loading={notices === null} empty={notices?.length === 0} emptyText="등록된 공지사항이 없습니다.">
          {notices?.map((n) => (
            <AdminRow
              key={n.id}
              highlight={editingId === n.id}
              badge={editingId === n.id && <span className="hc-adm-badge hc-adm-badge--on">수정 중</span>}
              title={n.title}
              meta={formatDate(n.createdAt)}
              actions={
                <>
                  <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={() => startEdit(n)}>
                    수정
                  </button>
                  <button type="button" className="hc-adm-btn hc-adm-btn--sm hc-adm-btn--danger" onClick={() => handleDelete(n.id)}>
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
