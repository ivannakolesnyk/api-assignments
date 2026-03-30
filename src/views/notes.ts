import { layout, escape } from "./layout";

interface Note {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

interface NotesListData {
  notes: Note[];
  page: number;
  totalPages: number;
  search: string;
  period: string;
  sort: string;
  limit: number;
  username: string;
}

function buildQueryString(data: NotesListData, overrides: Record<string, string | number> = {}) {
  const params = new URLSearchParams();
  const values: Record<string, string | number> = {
    search: data.search,
    period: data.period,
    sort: data.sort,
    limit: data.limit,
    page: data.page,
    ...overrides,
  };
  for (const [k, v] of Object.entries(values)) {
    if (v !== "" && v !== undefined) params.set(k, String(v));
  }
  return params.toString();
}

function selected(current: string | number, value: string | number) {
  return String(current) === String(value) ? " selected" : "";
}

function notesListPage(data: NotesListData) {
  const qs = buildQueryString(data);
  const exportUrl = `/notes/export.csv${qs ? "?" + qs : ""}`;

  const noteItems = data.notes.length === 0
    ? `<div class="empty">No notes found.</div>`
    : data.notes.map(n => `
      <div class="note-item">
        <div>
          <div class="note-title">${escape(n.title)}</div>
          <div class="note-content">${escape(n.content).substring(0, 100)}${n.content.length > 100 ? "..." : ""}</div>
          <div class="note-meta">${new Date(n.created_at).toLocaleString()}</div>
        </div>
        <div class="note-actions">
          <a href="/notes/${n.id}/edit" class="btn btn-secondary btn-sm">Edit</a>
          <form method="POST" action="/notes/${n.id}/delete" style="display:inline">
            <button class="btn btn-danger btn-sm" type="submit">Delete</button>
          </form>
        </div>
      </div>
    `).join("");

  const prevQs = buildQueryString(data, { page: data.page - 1 });
  const nextQs = buildQueryString(data, { page: data.page + 1 });

  const pagination = `
    <div class="pagination">
      ${data.page > 1 ? `<a href="/notes?${prevQs}" class="btn btn-secondary btn-sm">Prev</a>` : `<span></span>`}
      <span>Page ${data.page} of ${data.totalPages}</span>
      ${data.page < data.totalPages ? `<a href="/notes?${nextQs}" class="btn btn-secondary btn-sm">Next</a>` : `<span></span>`}
    </div>
  `;

  return layout("Notes", `
    <div class="toolbar">
      <h1>Notes</h1>
      <a href="/notes/new" class="btn btn-primary">New Note</a>
    </div>

    <form method="GET" action="/notes" class="card filters">
      <div class="filter-search">
        <label>Search</label>
        <input name="search" value="${escape(data.search)}" placeholder="Search...">
      </div>
      <div>
        <label>Period</label>
        <select name="period">
          <option value="all"${selected(data.period, "all")}>All</option>
          <option value="7d"${selected(data.period, "7d")}>7 days</option>
          <option value="30d"${selected(data.period, "30d")}>30 days</option>
        </select>
      </div>
      <div>
        <label>Sort</label>
        <select name="sort">
          <option value="newest"${selected(data.sort, "newest")}>Newest</option>
          <option value="oldest"${selected(data.sort, "oldest")}>Oldest</option>
        </select>
      </div>
      <div>
        <label>Limit</label>
        <select name="limit">
          <option value="5"${selected(data.limit, 5)}>5</option>
          <option value="10"${selected(data.limit, 10)}>10</option>
          <option value="20"${selected(data.limit, 20)}>20</option>
          <option value="50"${selected(data.limit, 50)}>50</option>
        </select>
      </div>
      <div>
        <label>&nbsp;</label>
        <button class="btn btn-primary" type="submit">Apply</button>
        <a href="/notes" class="btn btn-secondary">Reset</a>
      </div>
    </form>

    <div class="card">
      ${noteItems}
    </div>

    ${pagination}

    <div style="text-align:center;margin-top:1rem">
      <a href="${exportUrl}" class="btn btn-secondary">Export CSV</a>
    </div>
  `, data.username);
}

function newNotePage(username: string) {
  return layout("New Note", `
    <div class="card">
      <h1>New Note</h1>
      <form method="POST" action="/notes">
        <label>Title</label>
        <input name="title" required>
        <label>Content</label>
        <textarea name="content"></textarea>
        <button class="btn btn-primary" type="submit">Create</button>
        <a href="/notes" class="btn btn-secondary" style="margin-left:0.5rem">Cancel</a>
      </form>
    </div>
  `, username);
}

function editNotePage(note: Note, username: string) {
  return layout("Edit Note", `
    <div class="card">
      <h1>Edit Note</h1>
      <form method="POST" action="/notes/${note.id}">
        <label>Title</label>
        <input name="title" value="${escape(note.title)}" required>
        <label>Content</label>
        <textarea name="content">${escape(note.content)}</textarea>
        <button class="btn btn-primary" type="submit">Save</button>
        <a href="/notes" class="btn btn-secondary" style="margin-left:0.5rem">Cancel</a>
      </form>
    </div>
  `, username);
}

export { notesListPage, newNotePage, editNotePage };
