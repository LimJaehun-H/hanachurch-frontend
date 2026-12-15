import React, { useEffect, useRef, useState } from "react";
import { authFetch } from "../utils/auth.js";
import { coverSrc, formatDot, groupByArrivalMonth, todayString } from "../utils/library.js";
import AdminLibraryCover from "./AdminLibraryCover.jsx";
import { AdminSection, AdminField, AdminFieldTable, AdminFormActions, AdminStatus, AdminList, AdminRow } from "./AdminUI.jsx";

// 책마실 신간 관리. 1년에 4번 정도 여러 권이 한꺼번에 들어오므로,
// 한 권 등록한 뒤에도 입고일은 그대로 남겨서 다음 책을 바로 이어서 입력할 수 있게 함
const emptyForm = (arrivedOn = todayString()) => ({
  title: "",
  author: "",
  publisher: "",
  arrivedOn,
  coverImage: null,
  coverUrl: null,
});

export default function AdminNewBookPanel({ token, onAuthExpired }) {
  const [books, setBooks] = useState(null);
  const [form, setForm] = useState(() => emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const titleRef = useRef(null);

  const load = async () => {
    try {
      const res = await authFetch(token, "/api/library/new-books");
      if (!res.ok) throw new Error();
      setBooks(await res.json());
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setBooks([]);
      setStatus({ ok: false, msg: "신간 목록을 불러오지 못했습니다." });
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const resetForm = (keepDate) => {
    setForm(emptyForm(keepDate || todayString()));
    setEditingId(null);
  };

  const startEdit = (b) => {
    setForm({
      title: b.title || "",
      author: b.author || "",
      publisher: b.publisher || "",
      arrivedOn: b.arrivedOn || todayString(),
      coverImage: b.coverImage,
      coverUrl: b.coverUrl,
    });
    setEditingId(b.id);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setStatus({ ok: false, msg: "책 제목을 입력해주세요." });
    if (!form.arrivedOn) return setStatus({ ok: false, msg: "입고일을 입력해주세요." });
    if (!form.coverImage) return setStatus({ ok: false, msg: "표지 사진을 올려주세요." });

    const body = {
      title: form.title.trim(),
      author: form.author,
      publisher: form.publisher,
      arrivedOn: form.arrivedOn,
      coverImage: form.coverImage,
    };

    setSaving(true);
    try {
      const res = await authFetch(token, editingId ? `/api/library/new-books/${editingId}` : "/api/library/new-books", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "저장에 실패했습니다.");
      }
      setStatus({
        ok: true,
        msg: editingId ? "수정되었습니다." : `"${body.title}" 등록되었습니다. 같은 입고일로 다음 책을 이어서 입력하세요.`,
      });
      resetForm(editingId ? null : form.arrivedOn);
      load();
      if (!editingId) titleRef.current?.focus();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`"${b.title}"을(를) 신간 목록에서 삭제할까요?`)) return;
    try {
      const res = await authFetch(token, `/api/library/new-books/${b.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === b.id) resetForm();
      setStatus({ ok: true, msg: "삭제되었습니다." });
      load();
    } catch (err) {
      if (err.message === "AUTH_EXPIRED") return onAuthExpired();
      setStatus({ ok: false, msg: "삭제에 실패했습니다." });
    }
  };

  const groups = groupByArrivalMonth(books);

  return (
    <>
      <AdminSection
        title={editingId ? "신간 수정" : "신간 등록"}
        desc="홈페이지에는 입고 달별로 묶여 표지와 함께 보이고, 가장 최근에 들어온 묶음에 N 표시가 붙습니다."
      >
        <form onSubmit={handleSubmit}>
          <AdminFieldTable>
            <AdminField label="입고일" required hint="등록 후에도 그대로 남아서, 같은 날 들어온 책을 이어서 입력할 수 있습니다.">
              <input className="hc-adm-input hc-adm-input--date" type="date" value={form.arrivedOn} onChange={setField("arrivedOn")} />
            </AdminField>
            <AdminField label="책 제목" required>
              <input ref={titleRef} className="hc-adm-input" type="text" value={form.title} onChange={setField("title")} maxLength={200} />
            </AdminField>
            <AdminField label="저자 / 출판사">
              <div className="hc-adm-grid2">
                <input className="hc-adm-input" type="text" placeholder="저자" value={form.author} onChange={setField("author")} maxLength={100} />
                <input className="hc-adm-input" type="text" placeholder="출판사" value={form.publisher} onChange={setField("publisher")} maxLength={100} />
              </div>
            </AdminField>
            <AdminField label="표지 사진" required hint="휴대폰으로 표지를 찍어 올려도 됩니다. 자동으로 줄여서 저장합니다.">
              <AdminLibraryCover
                token={token}
                value={form}
                onChange={(v) => setForm((f) => ({ ...f, ...v }))}
                onError={(msg) => setStatus({ ok: false, msg })}
                onAuthExpired={onAuthExpired}
              />
            </AdminField>
          </AdminFieldTable>
          <AdminFormActions>
            {editingId && (
              <button type="button" className="hc-adm-btn" onClick={() => resetForm()}>
                취소
              </button>
            )}
            <button type="submit" className="hc-adm-btn hc-adm-btn--primary" disabled={saving}>
              {saving ? "저장 중..." : editingId ? "고친 내용 저장" : "책 등록하기"}
            </button>
          </AdminFormActions>
          <AdminStatus status={status} />
        </form>
      </AdminSection>

      <AdminSection title="등록된 신간" count={books?.length}>
        <AdminList loading={books === null} empty={books?.length === 0} emptyText="등록된 신간이 없습니다.">
          {groups.map((g) => (
            <React.Fragment key={g.key}>
              <li className="hc-adm-list-group">{g.label} 입고 · {g.books.length}권</li>
              {g.books.map((b) => (
                <AdminRow
                  key={b.id}
                  highlight={editingId === b.id}
                  badge={<img className="hc-adm-row-cover" src={coverSrc(b.coverUrl)} alt="" />}
                  title={b.title}
                  meta={[b.author, b.publisher, `입고 ${formatDot(b.arrivedOn)}`].filter(Boolean).join(" · ")}
                  actions={
                    <>
                      <button type="button" className="hc-adm-btn hc-adm-btn--sm" onClick={() => startEdit(b)}>
                        수정
                      </button>
                      <button type="button" className="hc-adm-btn hc-adm-btn--sm hc-adm-btn--danger" onClick={() => handleDelete(b)}>
                        삭제
                      </button>
                    </>
                  }
                />
              ))}
            </React.Fragment>
          ))}
        </AdminList>
      </AdminSection>
    </>
  );
}
