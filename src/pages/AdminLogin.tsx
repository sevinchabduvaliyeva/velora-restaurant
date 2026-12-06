
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { loginAdmin } from "../lib/auth";
import "../App.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin");
    } catch {
      setError("Email yoki parol noto‘g‘ri. Qayta urinib ko‘ring.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <a href="/" className="admin-login-brand">
        <img src="/velora-logo.png" alt="VELORA" />
        <span>VELORA</span>
      </a>

      <form className="admin-login-card" onSubmit={handleLogin}>
        <span className="admin-login-label">ADMINISTRATION</span>

        <h1>Welcome <span>Back.</span></h1>

        <p className="admin-login-description">
          Sign in to manage your restaurant.
        </p>

        <label htmlFor="admin-email">Email address</label>
        <div className="admin-input-wrap">
          <Mail size={18} />
          <input
            id="admin-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <label htmlFor="admin-password">Password</label>
        <div className="admin-input-wrap">
          <LockKeyhole size={18} />
          <input
            id="admin-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p className="admin-login-error">{error}</p>}

        <button
          className="admin-login-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
          {!loading && <ArrowRight size={18} />}
        </button>

        <a href="/" className="admin-back-link">
          Back to website
        </a>
      </form>

      <p className="admin-login-copyright">
        © 2026 VELORA. All rights reserved.
      </p>
    </main>
  );
}
