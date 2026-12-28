
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const OWNER_EMAIL = "mstechverse43@gmail.com";

export default function OwnerAuth() {
    const navigate = useNavigate();
    const [email, setEmail] = useState(OWNER_EMAIL);
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const normalizedEmail = email.trim().toLowerCase();

            if (normalizedEmail !== OWNER_EMAIL) {
                throw new Error("Only the registered WasteWise owner can sign in here.");
            }

            const credential = await signInWithEmailAndPassword(
                auth,
                normalizedEmail,
                password
            );

            const userSnapshot = await getDoc(
                doc(db, "users", credential.user.uid)
            );

            if (
                !userSnapshot.exists() ||
                userSnapshot.data().role !== "owner"
            ) {
                await signOut(auth);
                throw new Error(
                    "This account is not configured as the WasteWise owner. Check its Firestore owner profile."
                );
            }

            navigate("/owner", { replace: true });
        } catch (err) {
            console.error("Owner login error:", err);
            setError(err.message || "Unable to sign in.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="owner-login-page">
            <form className="owner-login-card" onSubmit={handleSubmit}>
                <div className="owner-login-icon">♻</div>
                <span className="owner-eyebrow">WASTEWISE CONTROL CENTER</span>
                <h1>Owner Login</h1>
                <p>Sign in to manage administrators and application analytics.</p>

                {error && <div className="owner-error">{error}</div>}

                <label>Email address</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter owner password"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Signing in..." : "Sign in as Owner"}
                </button>
            </form>
        </main>
    );
}
