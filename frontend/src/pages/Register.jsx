
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    Wrench,
} from "lucide-react";

export default function Register({ onSwitch }) {
    const { register } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError("");

        if (name.trim().length < 2) {
            setError("Please enter your full name.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                password,
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create your account. Please try again."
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
                    Create your student account and make campus maintenance easier.
                </p>

                {/* NAME */}

                <div className="auth-field">
                    <label htmlFor="register-name">Full Name</label>

                    <div className="auth-input-wrapper">
                        <UserRound size={18} />

                        <input
                            id="register-name"
                            type="text"
                            value={name}
                            onChange={(event) => {
                                setName(event.target.value);
                                setError("");
                            }}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            minLength={2}
                            required
                        />
                    </div>
                </div>

                {/* EMAIL */}

                <div className="auth-field">
                    <label htmlFor="register-email">Email Address</label>

                    <div className="auth-input-wrapper">
                        <Mail size={18} />

                        <input
                            id="register-email"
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

                {/* PASSWORD */}

                <div className="auth-field">
                    <label htmlFor="register-password">Password</label>

                    <div className="auth-input-wrapper">
                        <LockKeyhole size={18} />

                        <input
                            id="register-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                                setError("");
                            }}
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
                            minLength={8}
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

                {/* CONFIRM PASSWORD */}

                <div className="auth-field">
                    <label htmlFor="register-confirm-password">
                        Confirm Password
                    </label>

                    <div className="auth-input-wrapper">
                        <LockKeyhole size={18} />

                        <input
                            id="register-confirm-password"
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(event) => {
                                setConfirmPassword(event.target.value);
                                setError("");
                            }}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            required
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() =>
                                setShowConfirmPassword((current) => !current)
                            }
                            aria-label={
                                showConfirmPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                        >
                            {showConfirmPassword ? (
                                <EyeOff size={18} />
                            ) : (
                                <Eye size={18} />
                            )}
                        </button>
                    </div>
                </div>

                {/* ERROR */}

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                {/* SUBMIT */}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? "Creating account..." : "Create Account"}
                </button>

                {/* LOGIN SWITCH */}

                <div className="auth-switch">
                    <span>Already have an account?</span>

                    <button
                        type="button"
                        onClick={onSwitch}
                    >
                        Sign In
                    </button>
                </div>

                <div className="auth-footer">
                    CampusDesk · Campus Maintenance Portal
                </div>
            </form>
        </div>
    );
}
