
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { onAuthStateChanged } from "firebase/auth";

import {
    collection,
    onSnapshot,
} from "firebase/firestore";

import { auth, db } from "../firebase";

import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Leaf,
    Recycle,
    Trash2,
    LoaderCircle,
    AlertCircle,
    MapPin,
} from "lucide-react";

import "../styles/Dashboard.css";

function Schedule() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Authenticate user
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (!currentUser) {
                navigate("/login", { replace: true });
                return;
            }

            setUser(currentUser);
        });

        return () => unsubscribe();
    }, [navigate]);

    // Load schedules from Firestore
    useEffect(() => {
        if (!user) return;

        const unsubscribe = onSnapshot(
            collection(db, "schedules"),
            (snapshot) => {
                const scheduleData = snapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data(),
                }));

                scheduleData.sort((a, b) =>
                    String(a.date || "").localeCompare(String(b.date || ""))
                );

                setSchedules(scheduleData);
                setError("");
                setLoading(false);
            },
            (err) => {
                console.error("Schedule error:", err);
                setError("Unable to load collection schedules.");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user]);

    const getWasteIcon = (type = "") => {
        const value = type.toLowerCase();

        if (value.includes("organic")) {
            return Leaf;
        }

        if (value.includes("recycl")) {
            return Recycle;
        }

        return Trash2;
    };

    const getWasteColor = (type = "") => {
        const value = type.toLowerCase();

        if (value.includes("organic")) return "organic";
        if (value.includes("recycl")) return "recyclable";

        return "general";
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <LoaderCircle
                    size={35}
                    className="dashboard-loading-icon"
                />
                <p>Loading collection schedules...</p>
            </div>
        );
    }

    return (
        <div className="profile-page">

            <div className="profile-page-header">
                <div>
                    <span className="profile-eyebrow">
                        <CalendarDays size={15} />
                        WASTEWISE SERVICES
                    </span>

                    <h1>Collection Schedule</h1>

                    <p>
                        Check the waste collection schedules
                        published by your WasteWise administrator.
                    </p>
                </div>

                <Link
                    to="/dashboard"
                    className="profile-back-button"
                >
                    <ArrowLeft size={17} />
                    Dashboard
                </Link>
            </div>

            {error && (
                <div className="profile-message profile-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {!error && schedules.length === 0 && (
                <div className="profile-main-card" style={{ padding: 35 }}>
                    <CalendarDays size={38} />

                    <h2>No schedules available</h2>

                    <p>
                        Your administrator has not published
                        any collection schedules yet.
                    </p>
                </div>
            )}

            <div className="schedule-page-list">
                {schedules.map((item) => {
                    const wasteType =
                        item.type || item.wasteType || "General Waste";

                    const Icon = getWasteIcon(wasteType);
                    const color = getWasteColor(wasteType);

                    const time =
                        item.time ||
                        [item.startTime, item.endTime]
                            .filter(Boolean)
                            .join(" – ") ||
                        "Time not specified";

                    const location = [
                        item.city,
                        item.district,
                        item.province,
                    ].filter(Boolean).join(", ");

                    return (
                        <article
                            className="dashboard-panel schedule-page-card"
                            key={item.id}
                        >
                            <div className={`collection-item-icon ${color}`}>
                                <Icon size={25} />
                            </div>

                            <div className="schedule-page-details">
                                <span className="dashboard-panel-eyebrow">
                                    {item.day || "Collection"}
                                </span>

                                <h3>{wasteType}</h3>

                                {item.date && (
                                    <p>
                                        <CalendarDays size={15} />
                                        {item.date}
                                    </p>
                                )}

                                <p>
                                    <Clock3 size={15} />
                                    {time}
                                </p>

                                {location && (
                                    <p>
                                        <MapPin size={15} />
                                        {location}
                                    </p>
                                )}

                                {item.description && (
                                    <p>{item.description}</p>
                                )}
                            </div>

                            <span className="collection-scheduled">
                                Scheduled
                            </span>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}

export default Schedule;
