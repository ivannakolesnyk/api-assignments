function layout(title: string, body: string, username?: string) {
  const nav = username
    ? `<nav>
        <a href="/notes">Notes</a>
        <span>${username}</span>
        <form method="POST" action="/auth/logout" style="display:inline">
          <button type="submit">Logout</button>
        </form>
      </nav>`
    : `<nav>
        <a href="/auth/login">Login</a>
        <a href="/auth/register">Register</a>
      </nav>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; color: #333; line-height: 1.5; font-size: 0.9rem; }
    nav { background: #fff; border-bottom: 1px solid #ddd; padding: 0.5rem 1.5rem; display: flex; align-items: center; gap: 1rem; }
    nav a { color: #333; text-decoration: none; font-weight: 500; }
    nav a:hover { color: #0066cc; }
    nav span { margin-left: auto; color: #666; }
    nav button { background: none; border: 1px solid #ccc; padding: 0.2rem 0.6rem; border-radius: 3px; cursor: pointer; font-size: 0.8rem; }
    nav button:hover { background: #eee; }
    .container { max-width: 700px; margin: 1.5rem auto; padding: 0 1rem; }
    .card { background: #fff; border: 1px solid #ddd; border-radius: 6px; padding: 1rem; margin-bottom: 0.75rem; }
    h1 { margin-bottom: 1rem; font-size: 1.4rem; }
    label { display: block; margin-bottom: 0.25rem; font-weight: 500; font-size: 0.8rem; color: #555; }
    input, textarea, select { width: 100%; padding: 0.4rem 0.5rem; border: 1px solid #ccc; border-radius: 3px; font-size: 0.85rem; font-family: inherit; margin-bottom: 0.75rem; }
    textarea { min-height: 100px; resize: vertical; }
    .btn { display: inline-block; padding: 0.35rem 0.75rem; border: none; border-radius: 3px; font-size: 0.85rem; cursor: pointer; text-decoration: none; font-family: inherit; }
    .btn-primary { background: #0066cc; color: #fff; }
    .btn-primary:hover { background: #0055aa; }
    .btn-secondary { background: #fff; color: #333; border: 1px solid #ccc; }
    .btn-secondary:hover { background: #f0f0f0; }
    .btn-danger { background: #cc3333; color: #fff; }
    .btn-danger:hover { background: #aa2222; }
    .btn-sm { padding: 0.2rem 0.5rem; font-size: 0.8rem; }
    .filters { display: flex; gap: 0.5rem; align-items: flex-end; }
    .filters label { margin-bottom: 0.2rem; }
    .filters input, .filters select { width: auto; margin-bottom: 0; }
    .filters .filter-search { flex: 1; }
    .note-item { display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #eee; }
    .note-item:last-child { border-bottom: none; }
    .note-title { font-weight: 600; }
    .note-meta { font-size: 0.75rem; color: #999; }
    .note-content { font-size: 0.85rem; color: #666; }
    .note-actions { display: flex; gap: 0.3rem; flex-shrink: 0; margin-left: 1rem; align-items: center; }
    .note-actions form { margin: 0; padding: 0; line-height: 0; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 0.75rem; margin-top: 1rem; font-size: 0.85rem; }
    .pagination span { color: #666; }
    .link { color: #0066cc; text-decoration: none; }
    .link:hover { text-decoration: underline; }
    .error { background: #fee; border: 1px solid #fcc; color: #c33; padding: 0.5rem 0.75rem; border-radius: 3px; margin-bottom: 0.75rem; font-size: 0.85rem; }
    .empty { text-align: center; color: #999; padding: 1.5rem; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
  </style>
</head>
<body>
  ${nav}
  <div class="container">
    ${body}
  </div>
</body>
</html>`;
}

function escape(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export { layout, escape };
