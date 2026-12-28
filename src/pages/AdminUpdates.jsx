
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp
} from "firebase/firestore";

import {
    ArrowLeft,
    Megaphone,
    Bell,
    Plus,
    Trash2,
    X,
    Send
} from "lucide-react";

import { db } from "../firebase";
import "../styles/Admin.css";

function AdminUpdates() {
    const [activeTab, setActiveTab] = useState("updates");
    const [updates, setUpdates] = useState([]);
    const [notifications, setNotifications] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        title: "",
        message: "",
        category: "General",
        isSpecialAnnouncement: false
    });

    useEffect(() => {
        const unsubscribeUpdates = onSnapshot(
            collection(db, "updates"),
            (snapshot) => {
                setUpdates(
                    snapshot.docs.map((item) => ({
                        id: item.id,
                        ...item.data()
                    }))
                );
            },
            (err) => {
                console.error("Updates loading error:", err);
                setError("Unable to load updates.");
            }
        );

        const unsubscribeNotifications = onSnapshot(
            collection(db, "notifications"),
            (snapshot) => {
                setNotifications(
                    snapshot.docs.map((item) => ({
                        id: item.id,
                        ...item.data()
                    }))
                );
            },
            (err) => {
                console.error("Notifications loading error:", err);
                setError("Unable to load notifications.");
            }
        );

        return () => {
            unsubscribeUpdates();
            unsubscribeNotifications();
        };
    }, []);

    const currentItems =
        activeTab === "updates" ? updates : notifications;

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            const targetCollection =
                activeTab === "updates" ? "updates" : "notifications";

            await addDoc(collection(db, targetCollection), {
                title: form.title.trim(),
                message: form.message.trim(),
                category: form.category,
                audience: "all",

                // Only announcements can be special announcements.
                isSpecialAnnouncement:
                    activeTab === "updates" && form.isSpecialAnnouncement,

                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            setForm({
                title: "",
                message: "",
                category: "General",
                isSpecialAnnouncement: false
            });

            setShowForm(false);

            setMessage(
                activeTab === "updates"
                    ? "Announcement published successfully."
                    : "Notification published successfully."
            );
        } catch (err) {
            console.error("Publishing error:", err);
            setError("Unable to publish. Check your Firebase permissions.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this item?"
        );

        if (!confirmed) return;

        try {
            const targetCollection =
                activeTab === "updates" ? "updates" : "notifications";

            await deleteDoc(doc(db, targetCollection, id));
            setMessage("Item deleted successfully.");
            setError("");
        } catch (err) {
            console.error("Delete error:", err);
            setError("Unable to delete this item.");
        }
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <Link to="/admin" className="admin-brand">
                    <span className="admin-brand-icon">
                        <Megaphone size={24} />
                    </span>
                    <span>WasteWise <small>ADMIN PANEL</small></span>
                </Link>

                <div className="admin-nav-label">MANAGEMENT</div>

                <Link to="/admin" className="admin-nav-link">
                    Dashboard
                </Link>

                <Link to="/admin/schedules" className="admin-nav-link">
                    Collection Schedules
                </Link>

                <Link
                    to="/admin/updates"
                    className="admin-nav-link active"
                >
                    <Megaphone size={19} />
                    Updates & Notifications
                </Link>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <Link to="/admin" className="admin-back-link">
                            <ArrowLeft size={16} /> Admin Dashboard
                        </Link>
                        <h1>Updates & Notifications</h1>
                        <p>Keep residents informed about important news.</p>
                    </div>

                    <button
                        className="admin-primary-button"
                        onClick={() => {
                            setForm({
                                title: "",
                                message: "",
                                category: "General",
                                isSpecialAnnouncement: false
                            });
                            setShowForm(true);
                            setError("");
                        }}
                    >
                        <Plus size={18} />
                        Create New
                    </button>
                </header>

                {message && (
                    <div className="admin-success-message">{message}</div>
                )}

                {error && (
                    <div className="admin-error-message">{error}</div>
                )}

                <div className="admin-tabs">
                    <button
                        className={activeTab === "updates" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("updates");
                            setMessage("");
                            setError("");
                            setShowForm(false);
                        }}
                    >
                        <Megaphone size={17} />
                        Announcements ({updates.length})
                    </button>

                    <button
                        className={activeTab === "notifications" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("notifications");
                            setMessage("");
                            setError("");
                            setShowForm(false);
                        }}
                    >
                        <Bell size={17} />
                        Notifications ({notifications.length})
                    </button>
                </div>

                {showForm && (
                    <section className="admin-form-card">
                        <div className="admin-form-heading">
                            <div>
                                <h2>
                                    {activeTab === "updates"
                                        ? "Publish Announcement"
                                        : "Create Notification"}
                                </h2>
                                <p>This item will be available to all residents.</p>
                            </div>

                            <button
                                className="admin-icon-button"
                                onClick={() => setShowForm(false)}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="admin-field">
                                <label>Title</label>
                                <input
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            title: e.target.value
                                        })
                                    }
                                    placeholder="Enter a title"
                                    maxLength={120}
                                    required
                                />
                            </div>
                            {activeTab === "updates" && (
                                <div className="admin-special-announcement-option">
                                    <label className="admin-special-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={form.isSpecialAnnouncement}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    isSpecialAnnouncement: e.target.checked
                                                })
                                            }
                                        />

                                        <span>
                                            <strong>Feature as a special announcement</strong>
                                            <small>
                                                Display this announcement prominently at the top
                                                of the resident dashboard on its publication day.
                                            </small>
                                        </span>
                                    </label>
                                </div>
                            )}

                            <div className="admin-field">
                                <label>Category</label>
                                <select
                                    value={form.category}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            category: e.target.value
                                        })
                                    }
                                >
                                    <option>General</option>
                                    <option>Collection Changes</option>
                                    <option>Important Notice</option>
                                    <option>Recycling</option>
                                    <option>Environmental Awareness</option>
                                    <option>Emergency</option>
                                </select>
                            </div>

                            <div className="admin-field">
                                <label>Message</label>
                                <textarea
                                    value={form.message}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            message: e.target.value
                                        })
                                    }
                                    placeholder="Write the information residents need to know..."
                                    rows="5"
                                    maxLength={3000}
                                    required
                                />
                            </div>

                            <div className="admin-form-actions">
                                <button
                                    type="button"
                                    className="admin-secondary-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-primary-button"
                                    disabled={saving}
                                >
                                    <Send size={17} />
                                    {saving ? "Publishing..." : "Publish"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="admin-content-card">
                    <div className="admin-section-heading">
                        <div>
                            <h2>
                                {activeTab === "updates"
                                    ? "Published Announcements"
                                    : "Published Notifications"}
                            </h2>
                            <p>
                                {currentItems.length} published items
                            </p>
                        </div>
                    </div>

                    {currentItems.length === 0 ? (
                        <div className="admin-empty">
                            {activeTab === "updates" ? (
                                <Megaphone size={38} />
                            ) : (
                                <Bell size={38} />
                            )}

                            <h3>Nothing published yet</h3>
                            <p>Create your first item to inform residents.</p>
                        </div>
                    ) : (
                        <div className="admin-update-list">
                            {currentItems.map((item) => (
                                <article
                                    className="admin-update-card"
                                    key={item.id}
                                >
                                    <div className="admin-update-icon">
                                        {activeTab === "updates"
                                            ? <Megaphone size={22} />
                                            : <Bell size={22} />}
                                    </div>

                                    <div className="admin-update-info">
                                        <span className="admin-category">
                                            {item.category || "General"}
                                        </span>
                                        {item.isSpecialAnnouncement && (
                                            <span className="admin-special-announcement-label">
                                                <Megaphone size={13} />
                                                Special Announcement
                                            </span>
                                        )}

                                        <h3>{item.title}</h3>
                                        <p>{item.message}</p>
                                        <small>Audience: All residents</small>
                                    </div>

                                    <button
                                        className="admin-delete-button"
                                        title="Delete"
                                        onClick={() => handleDelete(item.id)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminUpdates;
