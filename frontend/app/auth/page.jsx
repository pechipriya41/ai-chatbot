
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser, registerUser } from "../../services/authService";

export default function AuthPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const passwordRules = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", valid: /[a-z]/.test(password) },
    { label: "One number (0-9)", valid: /[0-9]/.test(password) },
    {
      label: "One special character (!@#$...)",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const emailError =
    emailTouched && !emailPattern.test(email.trim())
      ? email.trim()
        ? "Please enter a valid email address."
        : "Email address is required."
      : "";

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError("");
    setEmailTouched(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setEmailTouched(true);

    if (!email.trim() || !emailPattern.test(email.trim())) {
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (!isLogin && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!isLogin && passwordRules.some((rule) => !rule.valid)) {
      setError("Please satisfy all password requirements.");
      return;
    }

    setLoading(true);

    try {
      const data = isLogin
        ? await loginUser(email.trim(), password)
        : await registerUser(name.trim(), email.trim(), password);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/categories");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <h1 className="auth-title">
            AI <span>Chatspace</span>
          </h1>

          <p className="auth-subtitle">
            {isLogin
              ? "Welcome back! Sign in to continue."
              : "Create your account to get started."}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            onClick={() => switchMode(true)}
            className={`auth-tab ${isLogin ? "active" : ""}`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => switchMode(false)}
            className={`auth-tab ${!isLogin ? "active" : ""}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {!isLogin && (
            <div className="auth-field">
              <label className="auth-label">Full Name</label>

              <input
                type="text"
                className="auth-input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label">Email Address</label>

            <input
              type="text"
              inputMode="email"
              className={`auth-input ${emailError ? "invalid" : ""}`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setEmailTouched(false);
              }}
              onBlur={() => setEmailTouched(true)}
              placeholder="example123@gmail.com"
              autoComplete="email"
              required
              aria-invalid={Boolean(emailError)}
            />

            {emailError && (
              <p className="auth-error" role="alert">
                {emailError}
              </p>
            )}
          </div>

          {/* Password Field with Show/Hide Eye Button */}
          <div className="auth-field">
            <label className="auth-label">Password</label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="auth-input"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter your password"
                autoComplete={
                  isLogin ? "current-password" : "new-password"
                }
                required
                minLength={isLogin ? 1 : 8}
                style={{ paddingRight: "48px" }}
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                title={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-md p-1 text-gray-500 transition hover:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {showPassword ? (
                  // Eye-off icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.3 4.5 9 7-.3 1.1-1 2.2-2 3.2" />
                    <path d="M6.2 6.2C4.3 7.4 3.2 9.4 3 12c.7 2.5 4 7 9 7 1.3 0 2.5-.3 3.6-.9" />
                  </svg>
                ) : (
                  // Eye icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {!isLogin && (
              <div className="password-rules">
                <p className="password-rules-title">
                  Password Requirements
                </p>

                <div className="password-rule-list">
                  {passwordRules.map((rule, index) => (
                    <div
                      key={index}
                      className={`password-rule ${rule.valid ? "valid" : ""}`}
                    >
                      <span className="rule-icon">
                        {rule.valid ? "✓" : ""}
                      </span>

                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="auth-general-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => switchMode(!isLogin)}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </section>
    </main>
  );
}
