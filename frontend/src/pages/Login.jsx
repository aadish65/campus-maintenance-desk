
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  Wrench,
} from "lucide-react";

export default function Login({ onSwitch }) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      await login({
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form
        className="login-card auth-card"
        onSubmit={handleSubmit}
      >
        <div className="auth-brand-icon">
          <Wrench size={27} />
        </div>

        <h1>CampusDesk</h1>

        <p className="auth-description">
          Welcome back! Sign in to manage your campus maintenance requests.
        </p>

        <div className="auth-field">
          <label htmlFor="login-email">Email Address</label>

          <div className="auth-input-wrapper">
            <Mail size={18} />

            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>

          <div className="auth-input-wrapper">
            <LockKeyhole size={18} />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="auth-switch">
          <span>Don't have an account?</span>

          <button
            type="button"
            onClick={onSwitch}
          >
            Create Account
          </button>
        </div>

        <div className="auth-footer">
          CampusDesk · Campus Maintenance Portal
        </div>
      </form>
    </div>
  );
}
