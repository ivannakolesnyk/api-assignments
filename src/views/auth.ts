import { layout } from "./layout";

function loginPage(error?: string) {
  const errorHtml = error ? `<div class="error">${error}</div>` : "";
  return layout("Login", `
    <div class="card">
      <h1>Login</h1>
      ${errorHtml}
      <form method="POST" action="/auth/login">
        <label>Email</label>
        <input name="email" type="email" required>
        <label>Password</label>
        <input name="password" type="password" required>
        <button class="btn btn-primary" type="submit">Login</button>
      </form>
      <p style="margin-top:1rem">Don't have an account? <a class="link" href="/auth/register">Register</a></p>
    </div>
  `);
}

function registerPage(error?: string) {
  const errorHtml = error ? `<div class="error">${error}</div>` : "";
  return layout("Register", `
    <div class="card">
      <h1>Register</h1>
      ${errorHtml}
      <form method="POST" action="/auth/register">
        <label>Username</label>
        <input name="username" required>
        <label>Email</label>
        <input name="email" type="email" required>
        <label>Password</label>
        <input name="password" type="password" required>
        <label>Confirm Password</label>
        <input name="confirmPassword" type="password" required>
        <button class="btn btn-primary" type="submit">Register</button>
      </form>
      <p style="margin-top:1rem">Already have an account? <a class="link" href="/auth/login">Login</a></p>
    </div>
  `);
}

export { loginPage, registerPage };
