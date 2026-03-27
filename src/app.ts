import express from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pool from "./db";
import authRouter from "./routes/auth";
import notesRouter from "./routes/notes";
import { requireAuth } from "./middleware/auth";

declare module "express-session" {
  interface SessionData {
    userId: number;
    username: string;
  }
}

const pgSession = connectPgSimple(session);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  store: new pgSession({
    pool: pool,
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET || "change_this_secret_in_production",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }, // 7 days
}));

app.use(function (req, res, next) {
  res.locals.sessionUser = req.session.username || null;
  next();
});

app.use("/auth", authRouter);
app.use("/notes", notesRouter);

app.get("/", requireAuth, (req, res) => {
  res.json({ title: "Express", username: req.session.username });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
