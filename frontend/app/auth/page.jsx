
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const passwordRules = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", valid: /[a-z]/.test(password) },
    { label: "One number (0-9)", valid: /[0-9]/.test(password) },
    { label: "One special character (!@#$...)", valid: /[^A-Za-z0-9]/.test(password) },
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

          <div className="auth-field">
            <label className="auth-label">Password</label>

            <input
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              minLength={isLogin ? 1 : 8}
            />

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
