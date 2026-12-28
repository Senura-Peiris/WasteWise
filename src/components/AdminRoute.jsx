
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../firebase";

function AdminRoute({ children }) {
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let isMounted = true;

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                if (isMounted) {
                    setStatus("unauthenticated");
                }
                return;
            }

            try {
                const userRef = doc(db, "users", user.uid);
                const userSnapshot = await getDoc(userRef);

                if (!isMounted) return;

                if (!userSnapshot.exists()) {
                    setStatus("unauthorized");
                    return;
                }

                const userData = userSnapshot.data();

                if (userData.role === "admin") {
                    setStatus("admin");
                } else {
                    setStatus("unauthorized");
                }
            } catch (error) {
                console.error("Admin verification error:", error);

                if (isMounted) {
                    setStatus("error");
                }
            }
        });

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, []);

    if (status === "loading") {
        return (
            <div className="admin-loading">
                <div className="admin-loading-spinner"></div>
                <p>Verifying administrator access...</p>
            </div>
        );
    }

    if (status === "unauthenticated") {
        return <Navigate to="/admin-login" replace />;
    }

    if (status === "unauthorized") {
        return <Navigate to="/admin-login" replace />;
    }

    if (status === "error") {
        return (
            <div className="admin-access-error">
                <h2>Access Verification Failed</h2>
                <p>
                    We couldn't verify your administrator permissions.
                    Please check your connection and sign in again.
                </p>
                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return children;
}

export default AdminRoute;
