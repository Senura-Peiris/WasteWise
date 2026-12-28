
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
    collection,
    onSnapshot
} from "firebase/firestore";

import {
    LayoutDashboard,
    CalendarDays,
    Bell,
    Megaphone,
    Users,
    LogOut,
    Leaf,
    ArrowRight,
    Truck
} from "lucide-react";

import { auth, db } from "../firebase";
import "../styles/Admin.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [counts, setCounts] = useState({
        schedules: 0,
        updates: 0,
        notifications: 0,
        users: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const collections = [
            { name: "schedules", key: "schedules" },
            { name: "updates", key: "updates" },
            { name: "notifications", key: "notifications" },
            { name: "users", key: "users" }
        ];

        const unsubscribers = collections.map(({ name, key }) =>
            onSnapshot(
                collection(db, name),
                (snapshot) => {
                    setCounts((previous) => ({
                        ...previous,
                        [key]: snapshot.size
                    }));
                    setLoading(false);
                },
                (error) => {
                    console.error(`Error loading ${name}:`, error);
                    setLoading(false);
                }
            )
        );

        return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <Link to="/admin" className="admin-brand">
                    <span className="admin-brand-icon">
                        <Leaf size={24} />
                    </span>
                    <span>WasteWise <small>ADMIN PANEL</small></span>
                </Link>

                <div className="admin-nav-label">MANAGEMENT</div>

                <Link to="/admin" className="admin-nav-link active">
                    <LayoutDashboard size={19} />
                    Dashboard
                </Link>

                <Link to="/admin/schedules" className="admin-nav-link">
                    <CalendarDays size={19} />
                    Collection Schedules
                </Link>

                <Link to="/admin/updates" className="admin-nav-link">
                    <Megaphone size={19} />
                    Updates & Notifications
                </Link>
                <Link to="/admin/vehicles" className="admin-nav-link">
                    <Truck size={19} />
                    Collection Vehicles
                </Link>

                <div className="admin-sidebar-bottom">
                    <button
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage your WasteWise platform.</p>
                    </div>

                    <span className="admin-status">
                        Administrator
                    </span>
                </header>

                <section className="admin-welcome">
                    <div>
                        <h2>Welcome to WasteWise Administration</h2>
                        <p>
                            Manage collection schedules, publish announcements
                            and keep residents informed.
                        </p>
                    </div>

                    <Leaf size={55} />
                </section>

                <section className="admin-stats-grid">
                    <StatCard
                        title="Collection Schedules"
                        count={counts.schedules}
                        icon={<CalendarDays />}
                        color="green"
                        loading={loading}
                    />

                    <StatCard
                        title="Published Updates"
                        count={counts.updates}
                        icon={<Megaphone />}
                        color="blue"
                        loading={loading}
                    />

                    <StatCard
                        title="Notifications"
                        count={counts.notifications}
                        icon={<Bell />}
                        color="orange"
                        loading={loading}
                    />

                    <StatCard
                        title="Registered Users"
                        count={counts.users}
                        icon={<Users />}
                        color="purple"
                        loading={loading}
                    />
                </section>

                <section className="admin-section">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Management Center</h2>
                            <p>Choose what you want to manage.</p>
                        </div>
                    </div>

                    <div className="admin-management-grid">
                        <ManagementCard
                            icon={<CalendarDays />}
                            title="Collection Schedules"
                            description="Create and manage waste collection schedules for residents."
                            link="/admin/schedules"
                            buttonText="Manage schedules"
                        />

                        <ManagementCard
                            icon={<Megaphone />}
                            title="Updates & Notifications"
                            description="Publish important announcements and notifications."
                            link="/admin/updates"
                            buttonText="Manage updates"
                        />

                        <ManagementCard
                            icon={<Truck />}
                            title="Collection Vehicles"
                            description="Register collection vehicles, manage driver details, update routes and track vehicle locations."
                            link="/admin/vehicles"
                            buttonText="Manage vehicles"
                        />
                    </div>
                </section>
            </main>
        </div>
    );
}

function StatCard({ title, count, icon, color, loading }) {
    return (
        <div className="admin-stat-card">
            <div className={`admin-stat-icon ${color}`}>
                {icon}
            </div>

            <div>
                <p>{title}</p>
                <h2>{loading ? "..." : count}</h2>
            </div>
        </div>
    );
}

function ManagementCard({
    icon,
    title,
    description,
    link,
    buttonText
}) {
    return (
        <div className="admin-management-card">
            <div className="admin-management-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{description}</p>

            <Link to={link}>
                {buttonText}
                <ArrowRight size={17} />
            </Link>
        </div>
    );
}

export default AdminDashboard;
