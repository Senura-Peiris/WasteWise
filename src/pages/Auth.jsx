
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Leaf,
  Recycle,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sprout,
  ShieldCheck,
} from "lucide-react";

import "../styles/Auth.css";

function Auth() {
  const location = useLocation();
  const navigate = useNavigate();

  const isRegister = location.pathname === "/register";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const switchMode = (register) => {
    setMessage("");
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

    navigate(register ? "/register" : "/login");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    if (isRegister && formData.password !== formData.confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    // Connect this form to your authentication backend.
    setMessage(
      "The form is ready. Connect your authentication service to continue."
    );
  };

  return (
    <div className="auth-page">
      {/* LEFT IMAGE PANEL */}
      <section className="auth-visual">
        <div className="auth-visual-overlay" />

        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon">
            <Recycle size={26} />
            <Leaf size={13} className="auth-brand-leaf" />
          </span>

          <span className="auth-brand-name">
            Waste<span>Wise</span>
            <small>SMARTER WASTE. GREENER FUTURE.</small>
          </span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-tag">
            <Sprout size={15} />
            A GREENER TOMORROW STARTS TODAY
          </span>

          <h1>
            Together, we can
            <br />
            create a <span>cleaner</span>
            <br />
            world.
          </h1>

          <p>
            Join a community that cares about responsible waste
            management, cleaner neighbourhoods and a healthier planet.
          </p>

          <div className="auth-benefits">
            <div>
              <CheckCircle2 size={19} />
              <span>Stay updated on waste collection</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Learn smarter waste disposal habits</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Help build cleaner communities</span>
            </div>
          </div>
        </div>

        <div className="auth-visual-footer">
          <Leaf size={17} />
          <span>Small actions. Meaningful change.</span>
        </div>
      </section>

      {/* RIGHT FORM PANEL */}
      <section className="auth-form-section">
        <div className="auth-form-container">
          <Link to="/" className="auth-back">
            <ArrowLeft size={17} />
            Back to home
          </Link>

          <div className="auth-mobile-brand">
            <span className="auth-brand-icon">
              <Recycle size={25} />
              <Leaf size={12} className="auth-brand-leaf" />
            </span>
            <span className="auth-brand-name">
              Waste<span>Wise</span>
              <small>SMARTER WASTE. GREENER FUTURE.</small>
            </span>
          </div>

          <div className="auth-heading">
            <span className="auth-heading-icon">
              <Leaf size={19} />
            </span>

            <span className="auth-eyebrow">
              {isRegister ? "JOIN THE MOVEMENT" : "WELCOME BACK"}
            </span>

            <h2>
              {isRegister ? (
                <>
                  Create your
                  <br />
                  <span>WasteWise account.</span>
                </>
              ) : (
                <>
                  Welcome back to
                  <br />
                  <span>a greener future.</span>
                </>
              )}
            </h2>

            <p>
              {isRegister
                ? "Create an account and become part of a cleaner, more responsible community."
                : "Sign in to stay connected with your community and waste collection updates."}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={!isRegister ? "active" : ""}
              onClick={() => switchMode(false)}
            >
              Login
            </button>

            <button
              type="button"
              className={isRegister ? "active" : ""}
              onClick={() => switchMode(true)}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="auth-field">
                <label htmlFor="name">Full name</label>
                <div className="auth-input-wrap">
                  <User size={19} />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <div className="auth-input-wrap">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-input-wrap">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm password</label>
                <div className="auth-input-wrap">
                  <Lock size={19} />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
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
            )}

            {!isRegister && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>

                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            )}

            {message && (
              <div className="auth-message" role="alert">
                {message}
              </div>
            )}

            <button type="submit" className="auth-submit">
              {isRegister ? "Create my account" : "Sign in to WasteWise"}
              <ArrowRight size={19} />
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <>
                Already have an account?
                <button onClick={() => switchMode(false)} type="button">
                  Sign in
                </button>
              </>
            ) : (
              <>
                New to WasteWise?
                <button onClick={() => switchMode(true)} type="button">
                  Create an account
                </button>
              </>
            )}
          </div>

          <div className="auth-security">
            <ShieldCheck size={17} />
            <span>Your community. Your environment. Your future.</span>
          </div>
        </div>

        <div className="auth-copyright">
          © {new Date().getFullYear()} WasteWise. All rights reserved.
        </div>
      </section>
    </div>
  );
}

export default Auth;
