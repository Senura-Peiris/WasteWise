
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    updateDoc,
    writeBatch
} from "firebase/firestore";

import {
    ArrowLeft,
    Plus,
    CalendarDays,
    Clock,
    MapPin,
    Pencil,
    Trash2,
    X,
    Save
} from "lucide-react";

import { db } from "../firebase";
import "../styles/Admin.css";

const initialForm = {
    day: "",
    date: "",
    type: "Organic Waste",
    startTime: "07:00",
    endTime: "10:00",
    city: "",
    district: "",
    province: "",
    description: ""
};

function AdminSchedules() {
    const [schedules, setSchedules] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const unsubscribe = onSnapshot(
            collection(db, "schedules"),
            (snapshot) => {
                const items = snapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data()
                }));

                items.sort((a, b) =>
                    (a.date || "").localeCompare(b.date || "")
                );

                setSchedules(items);
                setLoading(false);
            },
            (err) => {
                console.error("Schedule loading error:", err);
                setError("Unable to load schedules. Check your permissions.");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const openAddForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const openEditForm = (schedule) => {
        setForm({
            day: schedule.day || "",
            date: schedule.date || "",
            type: schedule.type || "Organic Waste",
            startTime: schedule.startTime || "07:00",
            endTime: schedule.endTime || "10:00",
            city: schedule.city || "",
            district: schedule.district || "",
            province: schedule.province || "",
            description: schedule.description || ""
        });

        setEditingId(schedule.id);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const scheduleData = {
                ...form,
                dateLabel: form.date
                    ? new Date(`${form.date}T00:00:00`)
                        .toLocaleDateString("en-US", {
                            weekday: "short"
                        })
                        .toUpperCase()
                    : "",
                updatedAt: serverTimestamp()
            };

            if (editingId) {
                // Updating a schedule does not send a new notification.
                await updateDoc(
                    doc(db, "schedules", editingId),
                    scheduleData
                );

                setMessage("Schedule updated successfully.");
            } else {
                // Create schedule and notification together.
                const batch = writeBatch(db);

                const scheduleRef = doc(collection(db, "schedules"));
                const notificationRef = doc(collection(db, "notifications"));

                const notificationMessage =
                    `${form.type} collection is scheduled for ${form.day}, ` +
                    `${form.date}, from ${form.startTime} to ${form.endTime} ` +
                    `in ${form.city}, ${form.district}, ${form.province}.`;

                batch.set(scheduleRef, {
                    ...scheduleData,
                    createdAt: serverTimestamp()
                });

                batch.set(notificationRef, {
                    title: "New Waste Collection Schedule",
                    message: notificationMessage,
                    type: "schedule",
                    scheduleId: scheduleRef.id,

                    wasteType: form.type,
                    day: form.day,
                    date: form.date,
                    startTime: form.startTime,
                    endTime: form.endTime,

                    city: form.city.trim(),
                    district: form.district.trim(),
                    province: form.province.trim(),

                    audience: "all",
                    createdAt: serverTimestamp()
                });

                await batch.commit();

                setMessage(
                    "Schedule published successfully! Residents have been notified."
                );
            }

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

        } catch (err) {
            console.error("Saving schedule and notification failed:", {
                code: err.code,
                message: err.message
            });

            setError(
                `Unable to save schedule: ${err.code || ""} ${err.message || ""}`
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this collection schedule?"
        );

        if (!confirmed) return;

        try {
            await deleteDoc(doc(db, "schedules", id));
            setMessage("Schedule deleted successfully.");
            setError("");
        } catch (err) {
            console.error("Deleting schedule error:", err);
            setError("Unable to delete this schedule.");
        }
    };

    const formatTime = (time) => {
        if (!time) return "Not specified";

        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        });
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <Link to="/admin" className="admin-brand">
                    <span className="admin-brand-icon">
                        <CalendarDays size={24} />
                    </span>
                    <span>WasteWise <small>ADMIN PANEL</small></span>
                </Link>

                <div className="admin-nav-label">MANAGEMENT</div>

                <Link to="/admin" className="admin-nav-link">
                    Dashboard
                </Link>

                <Link
                    to="/admin/schedules"
                    className="admin-nav-link active"
                >
                    <CalendarDays size={19} />
                    Collection Schedules
                </Link>

                <Link to="/admin/updates" className="admin-nav-link">
                    Updates & Notifications
                </Link>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <Link to="/admin" className="admin-back-link">
                            <ArrowLeft size={16} /> Admin Dashboard
                        </Link>
                        <h1>Collection Schedules</h1>
                        <p>Create and manage resident collection schedules.</p>
                    </div>

                    <button
                        className="admin-primary-button"
                        onClick={openAddForm}
                    >
                        <Plus size={18} />
                        Add Schedule
                    </button>
                </header>

                {message && (
                    <div className="admin-success-message">{message}</div>
                )}

                {error && (
                    <div className="admin-error-message">{error}</div>
                )}

                {showForm && (
                    <section className="admin-form-card">
                        <div className="admin-form-heading">
                            <div>
                                <h2>
                                    {editingId ? "Edit Schedule" : "Create Schedule"}
                                </h2>
                                <p>Enter the collection information below.</p>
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
                            <div className="admin-form-grid">
                                <div className="admin-field">
                                    <label>Collection Day</label>
                                    <select
                                        name="day"
                                        value={form.day}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select day</option>
                                        {[
                                            "Monday",
                                            "Tuesday",
                                            "Wednesday",
                                            "Thursday",
                                            "Friday",
                                            "Saturday",
                                            "Sunday"
                                        ].map((day) => (
                                            <option key={day} value={day}>
                                                {day}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="admin-field">
                                    <label>Collection Date</label>
                                    <input
                                        type="date"
                                        name="date"
                                        value={form.date}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="admin-field">
                                    <label>Waste Type</label>
                                    <select
                                        name="type"
                                        value={form.type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option>Organic Waste</option>
                                        <option>Recyclable Waste</option>
                                        <option>General Waste</option>
                                        <option>Hazardous Waste</option>
                                        <option>E-Waste</option>
                                        <option>Bulky Waste</option>
                                    </select>
                                </div>

                                <div className="admin-field">
                                    <label>Start Time</label>
                                    <input
                                        type="time"
                                        name="startTime"
                                        value={form.startTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="admin-field">
                                    <label>End Time</label>
                                    <input
                                        type="time"
                                        name="endTime"
                                        value={form.endTime}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="admin-field">
                                    <label>City</label>
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        placeholder="e.g. Negombo"
                                        required
                                    />
                                </div>

                                <div className="admin-field">
                                    <label>District</label>
                                    <input
                                        name="district"
                                        value={form.district}
                                        onChange={handleChange}
                                        placeholder="e.g. Gampaha"
                                        required
                                    />
                                </div>

                                <div className="admin-field">
                                    <label>Province</label>
                                    <input
                                        name="province"
                                        value={form.province}
                                        onChange={handleChange}
                                        placeholder="e.g. Western Province"
                                        required
                                    />
                                </div>

                                <div className="admin-field full-width">
                                    <label>Additional Information</label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Enter any additional collection instructions..."
                                        rows="4"
                                    />
                                </div>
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
                                    <Save size={17} />
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Schedule"
                                            : "Publish Schedule"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="admin-content-card">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Published Schedules</h2>
                            <p>{schedules.length} schedules in the system</p>
                        </div>
                    </div>

                    {loading ? (
                        <p className="admin-empty">Loading schedules...</p>
                    ) : schedules.length === 0 ? (
                        <div className="admin-empty">
                            <CalendarDays size={38} />
                            <h3>No schedules yet</h3>
                            <p>Create a schedule to display it to residents.</p>
                        </div>
                    ) : (
                        <div className="admin-schedule-list">
                            {schedules.map((schedule) => (
                                <article
                                    className="admin-schedule-card"
                                    key={schedule.id}
                                >
                                    <div className="admin-schedule-icon">
                                        <CalendarDays size={23} />
                                    </div>

                                    <div className="admin-schedule-info">
                                        <h3>{schedule.type}</h3>

                                        <p>
                                            <CalendarDays size={15} />
                                            {schedule.day} · {schedule.date}
                                        </p>

                                        <p>
                                            <Clock size={15} />
                                            {formatTime(schedule.startTime)}
                                            {" – "}
                                            {formatTime(schedule.endTime)}
                                        </p>

                                        <p>
                                            <MapPin size={15} />
                                            {[
                                                schedule.city,
                                                schedule.district,
                                                schedule.province
                                            ].filter(Boolean).join(", ")}
                                        </p>

                                        {schedule.description && (
                                            <p>{schedule.description}</p>
                                        )}
                                    </div>

                                    <div className="admin-card-actions">
                                        <button
                                            title="Edit schedule"
                                            onClick={() => openEditForm(schedule)}
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            title="Delete schedule"
                                            className="delete"
                                            onClick={() => handleDelete(schedule.id)}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default AdminSchedules;
