import { Router, Request, Response } from "express";
import pool from "../db";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: Request, res: Response) => {
  const result = await pool.query(
    "SELECT * FROM notes WHERE user_id = $1 ORDER BY created_at DESC",
    [req.session.userId]
  );
  res.json(result.rows);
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
