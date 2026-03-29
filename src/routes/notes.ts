import { Router, Request, Response } from "express";
import pool from "../db";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

const VALID_LIMITS = [5, 10, 20, 50];
const VALID_PERIODS = ["all", "7d", "30d"] as const;
const VALID_SORTS = ["newest", "oldest"] as const;

function buildNotesFilter(userId: number, query: Record<string, unknown>) {
  const search = typeof query.search === "string" ? query.search.trim() : "";
  const period = VALID_PERIODS.includes(query.period as any) ? (query.period as string) : "all";
  const sort = VALID_SORTS.includes(query.sort as any) ? (query.sort as string) : "newest";

  const conditions = ["user_id = $1"];
  const values: unknown[] = [userId];
  let paramIndex = 2;

  if (search) {
    conditions.push(`(title ILIKE $${paramIndex} OR content ILIKE $${paramIndex})`);
    values.push(`%${search}%`);
    paramIndex++;
  }

  if (period === "7d") {
    conditions.push("created_at >= NOW() - INTERVAL '7 days'");
  } else if (period === "30d") {
    conditions.push("created_at >= NOW() - INTERVAL '30 days'");
  }

  const whereClause = conditions.join(" AND ");
  const orderClause = sort === "oldest" ? "created_at ASC" : "created_at DESC";

  return { whereClause, values, orderClause, paramIndex, search, period, sort };
}

router.get("/", async (req: Request, res: Response) => {
  const { whereClause, values, orderClause, paramIndex, search, period, sort } =
    buildNotesFilter(req.session.userId!, req.query);

  const rawLimit = Number(req.query.limit);
  const limit = VALID_LIMITS.includes(rawLimit) ? rawLimit : 10;
  const rawPage = Number(req.query.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const offset = (page - 1) * limit;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM notes WHERE ${whereClause}`,
    values
  );
  const total = parseInt(countResult.rows[0].count, 10);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const paginatedValues = [...values, limit, offset];
  const result = await pool.query(
    `SELECT * FROM notes WHERE ${whereClause} ORDER BY ${orderClause} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
    paginatedValues
  );

  res.json({ notes: result.rows, page, totalPages, search, period, sort, limit });
});

router.get("/export.csv", async (req: Request, res: Response) => {
  const { whereClause, values, orderClause } =
    buildNotesFilter(req.session.userId!, req.query);

  const result = await pool.query(
    `SELECT id, title, content, created_at FROM notes WHERE ${whereClause} ORDER BY ${orderClause}`,
    values
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="notes.csv"');

  let csv = "id,title,content,created_at\n";
  for (const row of result.rows) {
    const title = `"${String(row.title).replace(/"/g, '""')}"`;
    const content = `"${String(row.content).replace(/"/g, '""')}"`;
    csv += `${row.id},${title},${content},${row.created_at}\n`;
  }
  res.send(csv);
});

router.get("/new", (_req: Request, res: Response) => {
  res.send(`
    <h1>New Note</h1>
    <form method="POST" action="/notes">
      <label>Title: <input name="title" required /></label><br/>
      <label>Content: <textarea name="content"></textarea></label><br/>
      <button type="submit">Create</button>
    </form>
    <a href="/notes">Back</a>
  `);
});

router.post("/", async (req: Request, res: Response) => {
  const { title, content } = req.body;
  if (!title) {
    return res.status(400).send("Title is required.");
  }
  await pool.query(
    "INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3)",
    [req.session.userId, title, content || ""]
  );
  res.redirect("/notes");
});

router.get("/:id/edit", async (req: Request, res: Response) => {
  const result = await pool.query(
    "SELECT * FROM notes WHERE id = $1 AND user_id = $2",
    [req.params.id, req.session.userId]
  );
  if (result.rows.length === 0) {
    return res.status(404).send("Note not found.");
  }
  const note = result.rows[0];
  res.send(`
    <h1>Edit Note</h1>
    <form method="POST" action="/notes/${note.id}">
      <label>Title: <input name="title" value="${note.title}" required /></label><br/>
      <label>Content: <textarea name="content">${note.content}</textarea></label><br/>
      <button type="submit">Save</button>
    </form>
    <a href="/notes">Back</a>
  `);
});

router.post("/:id", async (req: Request, res: Response) => {
  const { title, content } = req.body;
  if (!title) {
    return res.status(400).send("Title is required.");
  }
  const result = await pool.query(
    "UPDATE notes SET title = $1, content = $2 WHERE id = $3 AND user_id = $4",
    [title, content || "", req.params.id, req.session.userId]
  );
  if (result.rowCount === 0) {
    return res.status(404).send("Note not found.");
  }
  res.redirect("/notes");
});

router.post("/:id/delete", async (req: Request, res: Response) => {
  const result = await pool.query(
    "DELETE FROM notes WHERE id = $1 AND user_id = $2",
    [req.params.id, req.session.userId]
  );
  if (result.rowCount === 0) {
    return res.status(404).send("Note not found.");
  }
  res.redirect("/notes");
});

export default router;
