import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import pool from "../db";

const router = Router();

router.get("/register", (req: Request, res: Response) => {
  if (req.session.userId) {
    return res.redirect("/");
  }

  res.send(`
    <h1>Register</h1>
    <form method="POST" action="/auth/register">
      <label>Username: <input name="username" required /></label><br/>
      <label>Email: <input name="email" type="email" required /></label><br/>
      <label>Password: <input name="password" type="password" required /></label><br/>
      <label>Confirm Password: <input name="confirmPassword" type="password" required /></label><br/>
      <button type="submit">Register</button>
    </form>
    <p>Already have an account? <a href="/auth/login">Login</a></p>
  `);
});

router.get("/login", (req: Request, res: Response) => {
  if (req.session.userId) {
    return res.redirect("/");
  }

  res.send(`
    <h1>Login</h1>
    <form method="POST" action="/auth/login">
      <label>Email: <input name="email" type="email" required /></label><br/>
      <label>Password: <input name="password" type="password" required /></label><br/>
      <button type="submit">Login</button>
    </form>
    <p>Don't have an account? <a href="/auth/register">Register</a></p>
  `);
});

router.post("/register", async (req: Request, res: Response) => {
  const { username, email, password, confirmPassword } = req.body;

  if (!username || !email || !password || !confirmPassword) {
    return res.status(400).send("All fields are required.");
  }

  if (password !== confirmPassword) {
    return res.status(400).send("Passwords do not match.");
  }

  const existing = await pool.query(
    "SELECT id FROM users WHERE email = $1 OR username = $2",
    [email, username]
  );
  if (existing.rows.length > 0) {
    return res.status(409).send("A user with this email or username already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const result = await pool.query(
    "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id",
    [username, email, hashedPassword]
  );

  req.session.userId = result.rows[0].id;
  req.session.username = username;
  res.redirect("/");
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send("Email and password are required.");
  }

  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (result.rows.length === 0) {
    return res.status(401).send("Invalid email or password.");
  }

  const user = result.rows[0];

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).send("Invalid email or password.");
  }

  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect("/");
});

router.post("/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
});

export default router;
