
import React, { useEffect, useState } from "react";
import {
    collection,
    onSnapshot,
    doc,
    writeBatch,
    serverTimestamp,
    query,
    orderBy,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";

import {
    CheckCircle,
    XCircle,
    Clock,
    RefreshCw,
    ShieldCheck,
} from "lucide-react";

import "../styles/AdminRequests.css";

const OWNER_EMAIL = "mstechverse43@gmail.com";

function AdminRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [ownerVerified, setOwnerVerified] = useState(false);

    useEffect(() => {
        let unsubscribeRequests = null;

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user || user.email !== OWNER_EMAIL) {
                setOwnerVerified(false);
                setError("Only the project owner can manage admin requests.");
                setLoading(false);

                if (unsubscribeRequests) {
                    unsubscribeRequests();
                    unsubscribeRequests = null;
                }
                return;
            }

            setOwnerVerified(true);
            setError("");

            const requestsQuery = query(
                collection(db, "adminRequests"),
                orderBy("createdAt", "desc")
            );

            unsubscribeRequests = onSnapshot(
                requestsQuery,
                (snapshot) => {
                    setRequests(
                        snapshot.docs.map((item) => ({
                            id: item.id,
                            ...item.data(),
                        }))
                    );
                    setLoading(false);
                },
                (err) => {
                    console.error("Request loading error:", err);
                    setError("Unable to load requests: " + err.message);
                    setLoading(false);
                }
            );
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeRequests) unsubscribeRequests();
        };
    }, []);

    const handleDecision = async (request, decision) => {
        const user = auth.currentUser;

        if (!user || user.email !== OWNER_EMAIL) {
            setError("Only the project owner can approve or deny requests.");
            return;
        }

        if (!request.uid) {
            setError("This request does not contain a valid user ID.");
            return;
        }

        const approved = decision === "verified";

        const confirmed = window.confirm(
            `Are you sure you want to ${approved ? "approve" : "deny"} access for ${request.email}?`
        );

        if (!confirmed) return;

        setProcessingId(request.id);
        setMessage("");
        setError("");

        try {
            const batch = writeBatch(db);

            const requestRef = doc(db, "adminRequests", request.uid);
            const userRef = doc(db, "users", request.uid);

            batch.update(requestRef, {
                status: approved ? "verified" : "denied",
                reviewedAt: serverTimestamp(),
                reviewedBy: user.email,
            });

            batch.update(userRef, {
                role: approved ? "admin" : "resident",
                adminAccessStatus: approved ? "verified" : "denied",
                adminAccessRequested: true,
                reviewedAt: serverTimestamp(),
            });

            await batch.commit();

            setMessage(
                approved
                    ? `Access granted successfully to ${request.email}.`
                    : `Access denied for ${request.email}.`
            );
        } catch (err) {
            console.error("Approval error:", err);
            setError(
                "Could not update this request. Check your Firestore Security Rules. " +
                err.message
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (!ownerVerified) {
        return (
            <div className="admin-requests-page">
                <div className="admin-requests-message error">
                    <ShieldCheck size={24} />
                    <h2>Owner access required</h2>
                    <p>Sign in using {OWNER_EMAIL} to manage admin requests.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-requests-page">
            <div className="admin-requests-header">
                <div>
                    <span className="admin-requests-eyebrow">
                        ADMINISTRATION
                    </span>
                    <h1>Admin Access Requests</h1>
                    <p>Review and manage requests to become a WasteWise administrator.</p>
                </div>

                <div className="admin-requests-count">
                    <ShieldCheck size={22} />
                    <span>{requests.filter((r) => r.status === "pending").length} Pending</span>
                </div>
            </div>

            {message && (
                <div className="admin-requests-message success">
                    <CheckCircle size={20} />
                    {message}
                </div>
            )}

            {error && (
                <div className="admin-requests-message error">
                    <XCircle size={20} />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="admin-requests-empty">
                    <RefreshCw className="requests-spinner" size={28} />
                    <p>Loading access requests...</p>
                </div>
            ) : requests.length === 0 ? (
                <div className="admin-requests-empty">
                    <ShieldCheck size={42} />
                    <h3>No access requests yet</h3>
                    <p>New administrator applications will appear here.</p>
                </div>
            ) : (
                <div className="admin-requests-list">
                    {requests.map((request) => (
                        <article className="admin-request-card" key={request.id}>
                            <div className="admin-request-info">
                                <div className="admin-request-avatar">
                                    {(request.fullName || request.email || "A")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div className="admin-request-details">
                                    <h3>{request.fullName || "Unnamed applicant"}</h3>
                                    <p>{request.email}</p>
                                    <small>User ID: {request.uid}</small>
                                </div>
                            </div>

                            <div className="admin-request-actions">
                                <span className={`request-status ${request.status}`}>
                                    <Clock size={14} />
                                    {request.status || "pending"}
                                </span>

                                {request.status === "pending" && (
                                    <div className="request-buttons">
                                        <button
                                            className="request-approve"
                                            disabled={processingId === request.id}
                                            onClick={() =>
                                                handleDecision(request, "verified")
                                            }
                                        >
                                            <CheckCircle size={16} />
                                            {processingId === request.id
                                                ? "Processing..."
                                                : "Approve"}
                                        </button>

                                        <button
                                            className="request-deny"
                                            disabled={processingId === request.id}
                                            onClick={() =>
                                                handleDecision(request, "denied")
                                            }
                                        >
                                            <XCircle size={16} />
                                            Deny
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AdminRequests;
