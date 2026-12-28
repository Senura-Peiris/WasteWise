
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
} from "firebase/auth";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase";
import "../styles/AdminAuth.css";

const APPROVAL_EMAIL = "mstechverse43@gmail.com";

function AdminAuth() {
    const navigate = useNavigate();

    const [isRegister, setIsRegister] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const resetMessages = () => {
        setError("");
        setSuccess("");
    };

    const handleRegister = async () => {
        const fullName = form.fullName.trim();
        const email = form.email.trim().toLowerCase();

        if (!fullName) {
            throw new Error("Please enter your full name.");
        }

        if (form.password !== form.confirmPassword) {
            throw new Error("Passwords do not match.");
        }

        if (form.password.length < 6) {
            throw new Error(
                "Password must contain at least 6 characters."
            );
        }

        if (email === APPROVAL_EMAIL) {
            throw new Error(
                "The owner account must sign in using its existing administrator account."
            );
        }

        const credential = await createUserWithEmailAndPassword(
            auth,
            email,
            form.password
        );

        const uid = credential.user.uid;

        try {
            // Create resident profile and pending admin request.
            await setDoc(doc(db, "users", uid), {
                fullName,
                email,
                role: "resident",
                adminAccessRequested: true,
                adminAccessStatus: "pending",
                createdAt: serverTimestamp(),
            });

            await setDoc(doc(db, "adminRequests", uid), {
                uid,
                fullName,
                email,
                status: "pending",
                createdAt: serverTimestamp(),
            });

            await signOut(auth);

            setForm({
                fullName: "",
                email: "",
                password: "",
                confirmPassword: "",
            });

            setIsRegister(false);

            setSuccess(
                "Your administrator access request has been submitted successfully. The owner can now review your request in the Admin Requests section. You will see the decision when you sign in again."
            );
        } catch (err) {
            // Do not leave the newly registered user signed in
            // if Firestore could not save the request.
            await signOut(auth);
            throw new Error(
                "Your account was created, but your access request could not be saved. Please contact the administrator. " +
                (err.message || "")
            );
        }
    };

    const handleLogin = async () => {
        const email = form.email.trim().toLowerCase();

        const credential = await signInWithEmailAndPassword(
            auth,
            email,
            form.password
        );

        const uid = credential.user.uid;

        const userDoc = await getDoc(doc(db, "users", uid));

        if (!userDoc.exists()) {
            await signOut(auth);

            throw new Error(
                "Your user profile was not found. Please contact the administrator."
            );
        }

        const userData = userDoc.data();

        // The owner account must already have role: admin
        // in its Firestore users/{uid} document.
        if (
            email === APPROVAL_EMAIL &&
            userData.role === "admin"
        ) {
            navigate("/admin", { replace: true });
            return;
        }

        if (userData.role === "admin") {
            navigate("/admin", { replace: true });
            return;
        }

        const requestDoc = await getDoc(
            doc(db, "adminRequests", uid)
        );

        const requestStatus = requestDoc.exists()
            ? requestDoc.data().status
            : userData.adminAccessStatus || "pending";

        await signOut(auth);

        if (
            requestStatus === "approved" ||
            userData.adminAccessStatus === "approved"
        ) {
            setSuccess(
                "ACCESS GRANTED: Your administrator request has been approved. Please sign in again. If your account still cannot enter the dashboard, contact the owner."
            );
            return;
        }

        if (
            requestStatus === "rejected" ||
            userData.adminAccessStatus === "rejected"
        ) {
            setError(
                "ACCESS DENIED: Your administrator access request has been rejected. Please contact the owner for more information."
            );
            return;
        }

        if (requestStatus === "pending") {
            setError(
                "ACCESS PENDING: Your administrator request is waiting for the owner's approval."
            );
            return;
        }

        setError(
            "This account does not have administrator access."
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        resetMessages();
        setLoading(true);

        try {
            if (isRegister) {
                await handleRegister();
            } else {
                await handleLogin();
            }
        } catch (err) {
            console.error("Admin authentication error:", err);

            const messages = {
                "auth/invalid-email":
                    "Please enter a valid email address.",

                "auth/user-not-found":
                    "No account found with this email.",

                "auth/wrong-password":
                    "Incorrect password.",

                "auth/invalid-credential":
                    "Incorrect email or password.",

                "auth/email-already-in-use":
                    "This email is already registered. Please log in instead.",

                "auth/weak-password":
                    "Password must contain at least 6 characters.",

                "auth/network-request-failed":
                    "Network error. Please try again.",

                "permission-denied":
                    "Permission denied. Please check your Firestore security rules.",
            };

            setError(
                messages[err.code] ||
                err.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsRegister((previous) => !previous);
        setForm({
            fullName: "",
            email: "",
            password: "",
            confirmPassword: "",
        });
        resetMessages();
    };

    return (
        <div className="admin-auth-page">
            <div className="admin-auth-card">

                <Link to="/" className="admin-auth-logo">
                    <span className="admin-auth-logo-icon">♻</span>
                    <span>WasteWise</span>
                </Link>

                <div className="admin-auth-heading">
                    <span className="admin-auth-label">
                        ADMINISTRATION PORTAL
                    </span>

                    <h1>
                        {isRegister
                            ? "Request Admin Access"
                            : "Admin Login"}
                    </h1>

                    <p>
                        {isRegister
                            ? "Create an account and submit your administrator access request."
                            : "Sign in using your approved administrator account."}
                    </p>
                </div>

                {error && (
                    <div className="admin-auth-message error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="admin-auth-message success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {isRegister && (
                        <div className="admin-auth-field">
                            <label>Full Name</label>

                            <input
                                type="text"
                                name="fullName"
                                placeholder="Enter your full name"
                                value={form.fullName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="admin-auth-field">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email address"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="admin-auth-field">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {isRegister && (
                        <div className="admin-auth-field">
                            <label>Confirm Password</label>

                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="admin-auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isRegister
                                ? "Submit Admin Request"
                                : "Sign In as Admin"}
                    </button>
                </form>

                <div className="admin-auth-switch">
                    {isRegister
                        ? "Already have an account?"
                        : "Need an administrator account?"}

                    <button
                        type="button"
                        onClick={toggleMode}
                    >
                        {isRegister ? "Login" : "Request Access"}
                    </button>
                </div>

                <Link
                    to="/login"
                    className="admin-auth-resident"
                >
                    Go to Resident Login
                </Link>

                <p className="admin-auth-security">
                    <span>🔒</span>
                    Protected administrator access
                </p>

            </div>
        </div>
    );
}

export default AdminAuth;
