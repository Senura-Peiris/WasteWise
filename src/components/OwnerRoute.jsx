
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const OWNER_EMAIL = "mstechverse43@gmail.com";

export default function OwnerRoute({ children }) {
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let active = true;

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                if (active) setStatus("unauthenticated");
                return;
            }

            try {
                const snapshot = await getDoc(doc(db, "users", user.uid));

                if (!active) return;

                if (
                    user.email?.toLowerCase() === OWNER_EMAIL &&
                    snapshot.exists() &&
                    snapshot.data().role === "owner"
                ) {
                    setStatus("owner");
                } else {
                    setStatus("unauthorized");
                }
            } catch (error) {
                console.error("Owner verification failed:", error);
                if (active) setStatus("error");
            }
        });

        return () => {
            active = false;
            unsubscribe();
        };
    }, []);

    if (status === "loading") {
        return <div style={{ padding: 40 }}>Verifying owner access...</div>;
    }

    if (status === "unauthenticated" || status === "unauthorized") {
        return <Navigate to="/owner-login" replace />;
    }

    if (status === "error") {
        return <div style={{ padding: 40 }}>Unable to verify owner access. Please try again.</div>;
    }

    return children;
}
