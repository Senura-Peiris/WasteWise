
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    signOut,
    onAuthStateChanged,
} from "firebase/auth";

import {
    collection,
    doc,
    getDocs,
    getDoc,
    writeBatch,
    serverTimestamp,
    deleteDoc,
} from "firebase/firestore";

import {
    Users,
    ShieldCheck,
    Clock,
    MapPin,
    CheckCircle,
    XCircle,
    RefreshCw,
    LogOut,
    BarChart3,
    UserCheck,
    UserX,
} from "lucide-react";

import { auth, db } from "../firebase";
import "../styles/OwnerDashboard.css";

const OWNER_EMAIL = "mstechverse43@gmail.com";

export default function OwnerDashboard() {
    const navigate = useNavigate();

    const [owner, setOwner] = useState(null);
    const [users, setUsers] = useState([]);
    const [requests, setRequests] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [usersSnapshot, requestsSnapshot, adminsSnapshot] =
                await Promise.all([
                    getDocs(collection(db, "users")),
                    getDocs(collection(db, "adminRequests")),
                    getDocs(collection(db, "admins")),
                ]);

            setUsers(
                usersSnapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data(),
                }))
            );

            setRequests(
                requestsSnapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data(),
                }))
            );

            setAdmins(
                adminsSnapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data(),
                }))
            );
        } catch (err) {
            console.error("Owner dashboard loading error:", err);
            setError("Could not load dashboard data: " + err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                if (active) navigate("/owner-login", { replace: true });
                return;
            }

            try {
                const snapshot = await getDoc(doc(db, "users", user.uid));

                if (!active) return;

                if (
                    user.email?.toLowerCase() !== OWNER_EMAIL ||
                    !snapshot.exists() ||
                    snapshot.data().role !== "owner"
                ) {
                    await signOut(auth);
                    if (active) navigate("/owner-login", { replace: true });
                    return;
                }

                setOwner({
                    uid: user.uid,
                    email: user.email,
                    ...snapshot.data(),
                });

                await loadData();
            } catch (err) {
                console.error("Owner authentication error:", err);
                if (active) setError(err.message);
            }
        });

        return () => {
            active = false;
            unsubscribe();
        };
    }, [navigate, loadData]);

    const handleDecision = async (request, decision) => {
        const currentUser = auth.currentUser;

        if (
            !currentUser ||
            currentUser.email?.toLowerCase() !== OWNER_EMAIL ||
            !owner
        ) {
            setError("Only the owner can manage administrator access.");
            return;
        }

        if (!request.uid || !request.email) {
            setError("This request is missing its user ID or email.");
            return;
        }

        if (!["approved", "denied"].includes(decision)) return;

        const approved = decision === "approved";

        if (
            !window.confirm(
                `${approved ? "Grant" : "Deny"} administrator access to ${request.email}?`
            )
        ) {
            return;
        }

        setProcessing(request.uid);
        setMessage("");
        setError("");

        try {
            const batch = writeBatch(db);

            const userRef = doc(db, "users", request.uid);
            const requestRef = doc(db, "adminRequests", request.uid);
            const adminRef = doc(db, "admins", request.uid);

            const userSnapshot = await getDoc(userRef);

            if (!userSnapshot.exists()) {
                throw new Error("The applicant's user profile no longer exists.");
            }

            const userData = userSnapshot.data();

            batch.update(requestRef, {
                status: decision,
                reviewedAt: serverTimestamp(),
                reviewedBy: currentUser.uid,
                reviewedByEmail: currentUser.email,
            });

            batch.update(userRef, {
                role: approved ? "admin" : "resident",
                adminAccessStatus: decision,
                adminAccessRequested: true,
                reviewedAt: serverTimestamp(),
            });

            if (approved) {
                batch.set(adminRef, {
                    uid: request.uid,
                    fullName: userData.fullName || request.fullName || "",
                    email: userData.email || request.email,
                    role: "admin",
                    status: "active",
                    approvedAt: serverTimestamp(),
                    approvedBy: currentUser.uid,
                    approvedByEmail: currentUser.email,
                    createdAt: userData.createdAt || serverTimestamp(),
                    district: userData.district || "",
                    city: userData.city || "",
                });
            } else {
                batch.delete(adminRef);
            }

            await batch.commit();

            setMessage(
                approved
                    ? `Access granted to ${request.email}. An admins record has been created.`
                    : `Access denied for ${request.email}.`
            );

            await loadData();
        } catch (err) {
            console.error("Admin decision error:", err);
            setError(
                "Could not update access. Check your Firestore rules. " +
                err.message
            );
        } finally {
            setProcessing("");
        }
    };

    const handleRevoke = async (admin) => {
        if (!owner || !auth.currentUser) return;

        if (!window.confirm(`Revoke administrator access for ${admin.email}?`)) {
            return;
        }

        setProcessing(admin.uid);
        setError("");
        setMessage("");

        try {
            const batch = writeBatch(db);

            batch.update(doc(db, "users", admin.uid), {
                role: "resident",
                adminAccessStatus: "revoked",
                adminAccessRequested: false,
                revokedAt: serverTimestamp(),
            });

            batch.delete(doc(db, "admins", admin.uid));

            await batch.commit();

            setMessage(`Administrator access revoked for ${admin.email}.`);
            await loadData();
        } catch (err) {
            console.error("Revoke error:", err);
            setError("Could not revoke access: " + err.message);
        } finally {
            setProcessing("");
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        navigate("/owner-login", { replace: true });
    };

    const pendingRequests = requests.filter(
        (item) => item.status === "pending"
    );

    const activeUsers = users.filter(
        (item) => item.role !== "owner"
    );

    // Uses voluntarily supplied city/district fields.
    // No precise GPS location is collected.
    const places = activeUsers.reduce((result, user) => {
        const place = [
            user.district,
            user.city,
        ].filter(Boolean).join(", ") || "Location not provided";

        result[place] = (result[place] || 0) + 1;
        return result;
    }, {});

    const placeStats = Object.entries(places)
        .sort((a, b) => b[1] - a[1]);

    const maxPlaceCount = Math.max(
        1,
        ...placeStats.map((item) => item[1])
    );

    const residentCount = users.filter(
        (item) => item.role === "resident"
    ).length;

    if (!owner) {
        return (
            <div className="owner-loading">
                <RefreshCw className="owner-spinner" />
                <p>Verifying owner account...</p>
                {error && <p>{error}</p>}
            </div>
        );
    }

    return (
        <div className="owner-dashboard">
            <aside className="owner-sidebar">
                <div className="owner-brand">
                    <span>♻</span>
                    <div>
                        <strong>WasteWise</strong>
                        <small>Owner Console</small>
                    </div>
                </div>

                <div className="owner-nav-label">CONTROL CENTER</div>

                <a href="#overview" className="owner-nav active">
                    <BarChart3 size={18} /> Overview
                </a>

                <a href="#requests" className="owner-nav">
                    <Clock size={18} /> Admin Requests
                    <span>{pendingRequests.length}</span>
                </a>

                <a href="#admins" className="owner-nav">
                    <ShieldCheck size={18} /> Administrators
                </a>

                <a href="#analytics" className="owner-nav">
                    <MapPin size={18} /> User Analytics
                </a>

                <div className="owner-sidebar-bottom">
                    <small>Signed in as</small>
                    <strong>{owner.email}</strong>
                    <button onClick={handleLogout}>
                        <LogOut size={17} /> Sign Out
                    </button>
                </div>
            </aside>

            <main className="owner-main">
                <header className="owner-topbar">
                    <div>
                        <span>WASTEWISE / OWNER</span>
                        <h1>Owner Dashboard</h1>
                        <p>Manage access, administrators and application activity.</p>
                    </div>

                    <button
                        className="owner-refresh"
                        onClick={loadData}
                        disabled={loading}
                    >
                        <RefreshCw size={17} /> Refresh
                    </button>
                </header>

                {message && (
                    <div className="owner-alert success">
                        <CheckCircle size={19} /> {message}
                    </div>
                )}

                {error && (
                    <div className="owner-alert error">
                        <XCircle size={19} /> {error}
                    </div>
                )}

                <section id="overview" className="owner-stats">
                    <article className="owner-stat-card">
                        <div className="owner-stat-icon green">
                            <Users />
                        </div>
                        <span>Total Application Users</span>
                        <strong>{activeUsers.length}</strong>
                        <small>Excludes the owner account</small>
                    </article>

                    <article className="owner-stat-card">
                        <div className="owner-stat-icon orange">
                            <Clock />
                        </div>
                        <span>Pending Requests</span>
                        <strong>{pendingRequests.length}</strong>
                        <small>Waiting for owner review</small>
                    </article>

                    <article className="owner-stat-card">
                        <div className="owner-stat-icon blue">
                            <ShieldCheck />
                        </div>
                        <span>Active Administrators</span>
                        <strong>{admins.length}</strong>
                        <small>Accounts in admins collection</small>
                    </article>

                    <article className="owner-stat-card">
                        <div className="owner-stat-icon purple">
                            <UserCheck />
                        </div>
                        <span>Resident Accounts</span>
                        <strong>{residentCount}</strong>
                        <small>Registered residents</small>
                    </article>
                </section>

                <section id="requests" className="owner-panel">
                    <div className="owner-section-heading">
                        <div>
                            <span>ACCESS CONTROL</span>
                            <h2>Administrator Requests</h2>
                            <p>Approve or deny new administrator applications.</p>
                        </div>
                        <span className="owner-count">{pendingRequests.length} pending</span>
                    </div>

                    {loading ? (
                        <p className="owner-empty">Loading requests...</p>
                    ) : pendingRequests.length === 0 ? (
                        <p className="owner-empty">There are no pending requests.</p>
                    ) : (
                        <div className="owner-table-wrap">
                            <table className="owner-table">
                                <thead>
                                    <tr>
                                        <th>Applicant</th>
                                        <th>Email</th>
                                        <th>Request status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingRequests.map((request) => (
                                        <tr key={request.id}>
                                            <td>{request.fullName || "Applicant"}</td>
                                            <td>{request.email}</td>
                                            <td>
                                                <span className="owner-pending">
                                                    <Clock size={14} /> Pending
                                                </span>
                                            </td>
                                            <td>
                                                <div className="owner-actions">
                                                    <button
                                                        className="grant-button"
                                                        disabled={processing === request.uid}
                                                        onClick={() => handleDecision(request, "approved")}
                                                    >
                                                        <CheckCircle size={15} />
                                                        {processing === request.uid ? "Working..." : "Grant Access"}
                                                    </button>

                                                    <button
                                                        className="deny-button"
                                                        disabled={processing === request.uid}
                                                        onClick={() => handleDecision(request, "denied")}
                                                    >
                                                        <XCircle size={15} /> Deny
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section id="admins" className="owner-panel">
                    <div className="owner-section-heading">
                        <div>
                            <span>ADMIN MANAGEMENT</span>
                            <h2>Active Administrators</h2>
                            <p>Manage accounts that have been granted access.</p>
                        </div>
                        <span className="owner-count">{admins.length} admins</span>
                    </div>

                    {admins.length === 0 ? (
                        <p className="owner-empty">No administrators have been approved yet.</p>
                    ) : (
                        <div className="owner-table-wrap">
                            <table className="owner-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Location</th>
                                        <th>Access</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admins.map((admin) => (
                                        <tr key={admin.uid}>
                                            <td>{admin.fullName}</td>
                                            <td>{admin.email}</td>
                                            <td>
                                                {[admin.district, admin.city]
                                                    .filter(Boolean).join(", ") || "Not provided"}
                                            </td>
                                            <td>
                                                <button
                                                    className="deny-button"
                                                    disabled={processing === admin.uid}
                                                    onClick={() => handleRevoke(admin)}
                                                >
                                                    <UserX size={15} /> Revoke
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section id="analytics" className="owner-panel">
                    <div className="owner-section-heading">
                        <div>
                            <span>APPLICATION INSIGHTS</span>
                            <h2>User Location Analytics</h2>
                            <p>Places with the most registered application users.</p>
                        </div>
                        <MapPin size={24} />
                    </div>

                    {placeStats.length === 0 ? (
                        <p className="owner-empty">No user location data is available.</p>
                    ) : (
                        <div className="owner-place-list">
                            {placeStats.map(([place, count]) => (
                                <div className="owner-place-row" key={place}>
                                    <div className="owner-place-label">
                                        <span><MapPin size={15} /> {place}</span>
                                        <strong>{count} users</strong>
                                    </div>

                                    <div className="owner-progress">
                                        <div
                                            style={{
                                                width: `${(count / maxPlaceCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <footer className="owner-footer">
                    WasteWise Owner Control Center · Application management
                </footer>
            </main>
        </div>
    );
}
