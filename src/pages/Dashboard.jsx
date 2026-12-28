
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { onAuthStateChanged, signOut } from "firebase/auth";
import {
    doc,
    getDoc,
    collection,
    onSnapshot
} from "firebase/firestore";
import { auth, db } from "../firebase";
import "../styles/index.css";
import {
    Recycle,
    Leaf,
    LayoutDashboard,
    CalendarDays,
    Truck,
    BookOpen,
    MapPin,
    Bell,
    Settings,
    LogOut,
    Menu,
    X,
    Clock3,
    ArrowUpRight,
    CheckCircle2,
    Trash2,
    Sprout,
    ChevronRight,
    UserRound,
    Users,
    Search,
    ArrowRight,
    LoaderCircle,
    Building2,
    Mail,
    ShieldCheck,
    Megaphone,
    Heart
} from "lucide-react";

import "../styles/Dashboard.css";


function WasteWiseLogo() {
    return (
        <Link to="/dashboard" className="dashboard-brand">
            <span className="dashboard-brand-icon">
                <Recycle size={25} strokeWidth={2.4} />
                <span className="dashboard-brand-leaf">
                    <Leaf size={13} />
                </span>
            </span>

            <span className="dashboard-brand-name">
                Waste<span>Wise</span>
                <small>SMARTER WASTE. GREENER FUTURE.</small>
            </span>
        </Link>
    );
}


const navigation = [
    {
        label: "Overview",
        icon: LayoutDashboard,
        path: "/dashboard",
    },
    {
        label: "Collection Schedule",
        icon: CalendarDays,
        path: "/dashboard/schedule",
    },
    {
        label: "Collection Updates",
        icon: Truck,
        path: "/dashboard/updates",
    },
    {
        label: "Waste Guide",
        icon: BookOpen,
        path: "/dashboard/guide",
    },
    {
        label: "My Municipality",
        icon: MapPin,
        path: "/dashboard/municipality",
    },
    {
        label: "My Profile",
        icon: UserRound,
        path: "/dashboard/profile",
    },
];


const collectionItems = [
    {
        day: "Monday",
        date: "MON",
        type: "Organic Waste",
        time: "7:00 AM – 10:00 AM",
        icon: Leaf,
        color: "organic",
    },
    {
        day: "Tuesday",
        date: "TUE",
        type: "Recyclable Waste",
        time: "7:00 AM – 10:00 AM",
        icon: Recycle,
        color: "recyclable",
    },
    {
        day: "Wednesday",
        date: "WED",
        type: "General Waste",
        time: "7:00 AM – 10:00 AM",
        icon: Trash2,
        color: "general",
    },
];


function Dashboard() {
    const navigate = useNavigate();
    const routerLocation = useLocation();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [profileError, setProfileError] = useState("");

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [collectionItems, setCollectionItems] = useState([]);
    const [scheduleLoading, setScheduleLoading] = useState(true);

    const [notifications, setNotifications] = useState([]);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationLoading, setNotificationLoading] = useState(true);

    const [readNotificationIds, setReadNotificationIds] = useState([]);

    const [announcements, setAnnouncements] = useState([]);
    const [announcementLoading, setAnnouncementLoading] = useState(true);

    const [expandedAnnouncementId, setExpandedAnnouncementId] = useState(null);

    const [dismissedAnnouncementIds, setDismissedAnnouncementIds] = useState([]);
    // --------------------------------------------------
    // AUTHENTICATION AND FIRESTORE PROFILE
    // --------------------------------------------------

    useEffect(() => {
        let isMounted = true;

        const unsubscribe = onAuthStateChanged(
            auth,
            async (currentUser) => {
                if (!isMounted) return;

                if (!currentUser) {
                    navigate("/login", { replace: true });
                    return;
                }

                setUser(currentUser);

                try {
                    const userRef = doc(db, "users", currentUser.uid);

                    const userSnapshot = await getDoc(userRef);

                    if (!isMounted) return;

                    if (userSnapshot.exists()) {
                        setUserProfile(userSnapshot.data());
                        setProfileError("");
                    } else {
                        setUserProfile(null);
                        setProfileError(
                            "Your account exists, but your profile has not been saved yet."
                        );
                    }
                } catch (error) {
                    console.error("Profile loading error:", error);

                    if (isMounted) {
                        setProfileError(
                            "Unable to load your profile. Please check your Firestore permissions."
                        );
                    }
                } finally {
                    if (isMounted) {
                        setLoading(false);
                    }
                }
            }
        );

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, [navigate]);

    useEffect(() => {
        if (!user) return;

        const schedulesRef = collection(db, "schedules");

        const unsubscribe = onSnapshot(
            schedulesRef,
            (snapshot) => {
                const schedules = snapshot.docs.map((document) => {
                    const data = document.data();

                    const wasteType = data.type || data.wasteType || "General Waste";

                    let icon = Trash2;
                    let color = "general";

                    if (wasteType.toLowerCase().includes("organic")) {
                        icon = Leaf;
                        color = "organic";
                    } else if (
                        wasteType.toLowerCase().includes("recycl")
                    ) {
                        icon = Recycle;
                        color = "recyclable";
                    }

                    const time =
                        data.time ||
                        [data.startTime, data.endTime]
                            .filter(Boolean)
                            .join(" – ") ||
                        "Time not specified";

                    return {
                        id: document.id,
                        day: data.day || "Collection day",
                        date: data.dateLabel || data.day || "DATE",
                        type: wasteType,
                        time,
                        icon,
                        color,
                        dateValue: data.date || "",
                    };
                });

                setCollectionItems(schedules);
                setScheduleLoading(false);
            },
            (error) => {
                console.error("Schedule loading error:", error);
                setScheduleLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user]);

    useEffect(() => {
        if (!user) return;

        const notificationsRef = collection(db, "notifications");

        const unsubscribe = onSnapshot(
            notificationsRef,
            (snapshot) => {
                const items = snapshot.docs.map((document) => ({
                    id: document.id,
                    ...document.data()
                }));

                // Show notifications for all residents.
                // Also support location-targeted notifications later.
                const visibleItems = items.filter((item) => {
                    if (item.audience === "all") return true;

                    const profileLocation = userProfile?.location || {};

                    return (
                        item.city?.toLowerCase() === profileLocation.city?.toLowerCase() &&
                        item.district?.toLowerCase() === profileLocation.district?.toLowerCase()
                    );
                });

                visibleItems.sort((a, b) => {
                    const aTime = a.createdAt?.toMillis?.() || 0;
                    const bTime = b.createdAt?.toMillis?.() || 0;
                    return bTime - aTime;
                });

                setNotifications(visibleItems);
                setNotificationLoading(false);
            },
            (error) => {
                console.error("Notification loading error:", error);
                setNotificationLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user, userProfile]);

    // --------------------------------------------------
    // ANNOUNCEMENTS
    // --------------------------------------------------

    useEffect(() => {
        if (!user) return;

        const updatesRef = collection(db, "updates");

        const unsubscribe = onSnapshot(
            updatesRef,
            (snapshot) => {
                const items = snapshot.docs.map((document) => ({
                    id: document.id,
                    ...document.data()
                }));

                // Show announcements for all residents.
                // Location-targeted announcements are also supported.
                const visibleAnnouncements = items.filter((item) => {
                    if (item.audience === "all") return true;

                    const profileLocation = userProfile?.location || {};

                    return (
                        item.city?.toLowerCase() ===
                        profileLocation.city?.toLowerCase() &&
                        item.district?.toLowerCase() ===
                        profileLocation.district?.toLowerCase()
                    );
                });

                visibleAnnouncements.sort((a, b) => {
                    const aTime = a.createdAt?.toMillis?.() || 0;
                    const bTime = b.createdAt?.toMillis?.() || 0;

                    return bTime - aTime;
                });

                setAnnouncements(visibleAnnouncements);
                setAnnouncementLoading(false);
            },
            (error) => {
                console.error("Announcement loading error:", error);
                setAnnouncementLoading(false);
            }
        );

        return () => unsubscribe();
    }, [user, userProfile]);

    // Load dismissed announcements for the logged-in resident
    useEffect(() => {
        if (!user) return;

        try {
            const saved = localStorage.getItem(
                `wastewise-dismissed-announcements-${user.uid}`
            );

            setDismissedAnnouncementIds(
                saved ? JSON.parse(saved) : []
            );
        } catch (error) {
            console.error("Dismissed announcements loading error:", error);
            setDismissedAnnouncementIds([]);
        }
    }, [user]);



    // --------------------------------------------------
    // LOGOUT
    // --------------------------------------------------

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout error:", error);
            alert("Unable to log out. Please try again.");
        }
    };


    // --------------------------------------------------
    // USER DISPLAY INFORMATION
    // --------------------------------------------------

    const displayName =
        userProfile?.fullName ||
        user?.displayName ||
        user?.email?.split("@")[0] ||
        "Community Member";
    const userEmail = userProfile?.email || user?.email || "";

    const userLocation = userProfile?.location || {};

    const province = userLocation?.province || "";
    const district = userLocation?.district || "";
    const city = userLocation?.city || "";

    const locationText = [city, district, province]
        .filter(Boolean)
        .join(", ");

    const currentPath = routerLocation?.pathname || "/dashboard";
    // --------------------------------------------------
    // LOADING SCREEN
    // --------------------------------------------------

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="dashboard-loading-content">
                    <Recycle size={42} />
                    <h2>WasteWise</h2>
                    <p>Preparing your dashboard...</p>
                    <LoaderCircle className="dashboard-loading-icon" size={25} />
                </div>
            </div>
        );
    }

    const unreadNotificationCount = notifications.filter(
        (item) => !readNotificationIds.includes(item.id)
    ).length;

    // --------------------------------------------------
    // TODAY'S SPECIAL ANNOUNCEMENTS
    // --------------------------------------------------

    const isPublishedToday = (timestamp) => {
        if (!timestamp) return false;

        const publishedDate = timestamp.toDate
            ? timestamp.toDate()
            : new Date(timestamp);

        if (Number.isNaN(publishedDate.getTime())) return false;

        const today = new Date();

        return (
            publishedDate.getFullYear() === today.getFullYear() &&
            publishedDate.getMonth() === today.getMonth() &&
            publishedDate.getDate() === today.getDate()
        );
    };

    const todaySpecialAnnouncements = announcements.filter((item) => {
        return (
            item.isSpecialAnnouncement === true &&
            isPublishedToday(item.createdAt) &&
            !dismissedAnnouncementIds.includes(item.id)
        );
    });

    const dismissAnnouncement = (announcementId) => {
        setDismissedAnnouncementIds((previous) => {
            const updated = previous.includes(announcementId)
                ? previous
                : [...previous, announcementId];

            try {
                localStorage.setItem(
                    `wastewise-dismissed-announcements-${user.uid}`,
                    JSON.stringify(updated)
                );
            } catch (error) {
                console.error("Unable to save announcement dismissal:", error);
            }

            return updated;
        });
    };


    // --------------------------------------------------
    // DASHBOARD
    // --------------------------------------------------

    return (
        <div className="dashboard-app">

            {sidebarOpen && (
                <button
                    className="dashboard-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation"
                />
            )}


            {/* LEFT SIDEBAR */}

            <aside
                className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""
                    }`}
            >

                <div className="dashboard-sidebar-brand">
                    <WasteWiseLogo />

                    <button
                        className="dashboard-close-sidebar"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>


                <div className="sidebar-section-label">
                    WORKSPACE
                </div>


                <nav className="dashboard-navigation">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        const active =
                            currentPath === item.path ||
                            (item.path !== "/dashboard" &&
                                currentPath.startsWith(item.path + "/"));

                        return (
                            <Link
                                key={item.label}
                                to={item.path}
                                className={`dashboard-nav-link ${active ? "active" : ""
                                    }`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <Icon size={19} />

                                <span>{item.label}</span>

                                {active && (
                                    <span className="nav-active-indicator" />
                                )}
                            </Link>

                        );
                    })}
                </nav>

                {/* SIDEBAR ANNOUNCEMENTS */}

                <div className="sidebar-announcements">

                    <div className="sidebar-announcements-heading">
                        <Megaphone size={17} />
                        <span>ANNOUNCEMENTS</span>
                    </div>

                    {announcementLoading ? (
                        <p className="sidebar-announcement-empty">
                            Loading announcements...
                        </p>
                    ) : announcements.length === 0 ? (
                        <p className="sidebar-announcement-empty">
                            No announcements published yet.
                        </p>
                    ) : (
                        <div className="sidebar-announcement-list">

                            {announcements.map((announcement) => {
                                const expanded =
                                    expandedAnnouncementId === announcement.id;

                                return (
                                    <div
                                        className={`sidebar-announcement-item ${expanded ? "expanded" : ""
                                            }`}
                                        key={announcement.id}
                                    >

                                        <button
                                            type="button"
                                            className="sidebar-announcement-trigger"
                                            onClick={() =>
                                                setExpandedAnnouncementId(
                                                    expanded ? null : announcement.id
                                                )
                                            }
                                        >
                                            <span className="sidebar-announcement-icon">
                                                <Megaphone size={15} />
                                            </span>

                                            <span className="sidebar-announcement-title">
                                                {announcement.title}
                                            </span>

                                            <ChevronRight
                                                size={15}
                                                className="sidebar-announcement-chevron"
                                            />
                                        </button>

                                        {expanded && (
                                            <div className="sidebar-announcement-details">

                                                <span className="sidebar-announcement-category">
                                                    {announcement.category || "General"}
                                                </span>

                                                <p>{announcement.message}</p>

                                                {announcement.createdAt?.toDate && (
                                                    <small>
                                                        {announcement.createdAt
                                                            .toDate()
                                                            .toLocaleDateString()}
                                                    </small>
                                                )}

                                            </div>
                                        )}

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </div>


                {/* HELP CARD */}

                <div className="sidebar-help-card">
                    <div className="sidebar-help-icon">
                        <Sprout size={22} />
                    </div>

                    <h4>Keep it green!</h4>

                    <p>
                        Small responsible actions create a cleaner community.
                    </p>

                    <Link to="/dashboard/guide">
                        Explore waste guide
                        <ArrowUpRight size={15} />
                    </Link>
                </div>


                {/* SIDEBAR BOTTOM */}

                <div className="dashboard-sidebar-bottom">

                    <Link
                        to="/dashboard/settings"
                        className="dashboard-nav-link"
                    >
                        <Settings size={19} />
                        <span>Settings</span>
                    </Link>

                    <button
                        className="dashboard-nav-link logout-link"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        <span>Log out</span>
                    </button>

                    <div className="sidebar-version">
                        <span className="sidebar-version-dot" />
                        WasteWise Community Platform
                    </div>

                </div>

            </aside>


            {/* MAIN APPLICATION */}

            <div className="dashboard-main">


                {/* TOP BAR */}

                <header className="dashboard-topbar">

                    <div className="dashboard-topbar-left">

                        <button
                            className="dashboard-menu-button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation"
                        >
                            <Menu size={22} />
                        </button>

                        <div className="dashboard-breadcrumb">
                            <span>Workspace</span>
                            <ChevronRight size={15} />
                            <strong>Overview</strong>
                        </div>

                    </div>


                    <div className="dashboard-topbar-right">

                        <button
                            className="dashboard-search-button"
                            aria-label="Search"
                        >
                            <Search size={19} />
                        </button>

                        <div className="dashboard-notification-wrapper">
                            <button
                                className="dashboard-notification"
                                aria-label="Notifications"
                                aria-expanded={notificationOpen}
                                onClick={() => setNotificationOpen((previous) => !previous)}
                            >
                                <Bell size={19} />

                                {unreadNotificationCount > 0 && (
                                    <span className="notification-count">
                                        {unreadNotificationCount > 99
                                            ? "99+"
                                            : unreadNotificationCount}
                                    </span>
                                )}
                            </button>

                            {notificationOpen && (
                                <div className="dashboard-notification-panel">
                                    <div className="notification-panel-heading">
                                        <div>
                                            <h3>Notifications</h3>
                                            <p>{notifications.length} notifications</p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setNotificationOpen(false)}
                                            aria-label="Close notifications"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    <div className="notification-panel-list">
                                        {notificationLoading ? (
                                            <p className="notification-empty">
                                                Loading notifications...
                                            </p>
                                        ) : notifications.length === 0 ? (
                                            <p className="notification-empty">
                                                No notifications yet.
                                            </p>
                                        ) : (
                                            notifications.map((item) => (
                                                <button
                                                    type="button"
                                                    className="dashboard-notification-item"
                                                    key={item.id}
                                                    disabled={!item.scheduleId}
                                                    onClick={() => {
                                                        if (!item.scheduleId) return;

                                                        // Mark notification as read
                                                        setReadNotificationIds((previous) =>
                                                            previous.includes(item.id)
                                                                ? previous
                                                                : [...previous, item.id]
                                                        );

                                                        // Close notification panel
                                                        setNotificationOpen(false);

                                                        // Navigate to the selected schedule
                                                        navigate("/dashboard/schedule", {
                                                            state: {
                                                                scheduleId: item.scheduleId,
                                                            },
                                                        });
                                                    }}
                                                >
                                                    <div className="notification-item-icon">
                                                        <CalendarDays size={19} />
                                                    </div>

                                                    <div className="notification-item-content">
                                                        <strong>{item.title}</strong>

                                                        <p>{item.message}</p>

                                                        {item.createdAt?.toDate && (
                                                            <small>
                                                                {item.createdAt.toDate().toLocaleString()}
                                                            </small>
                                                        )}

                                                        {item.scheduleId && (
                                                            <span className="notification-view-schedule">
                                                                View schedule <ArrowRight size={13} />
                                                            </span>
                                                        )}
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="dashboard-user-wrapper">

                            <button
                                className="dashboard-user-trigger"
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                aria-expanded={profileMenuOpen}
                                aria-label="Open user menu"
                            >
                                <div className="dashboard-avatar">
                                    {userProfile?.profileImage ? (
                                        <img
                                            src={userProfile.profileImage}
                                            alt="Profile"
                                            className="dashboard-avatar-image"
                                        />
                                    ) : (
                                        <UserRound size={19} />
                                    )}
                                </div>

                                <div className="dashboard-user-info">
                                    <strong>Welcome, {displayName}</strong>
                                    <span>Community Member</span>
                                </div>
                            </button>

                            {profileMenuOpen && (
                                <>
                                    <button
                                        className="profile-dropdown-overlay"
                                        aria-label="Close user menu"
                                        onClick={() => setProfileMenuOpen(false)}
                                    />

                                    <div className="profile-dropdown">

                                        <div className="profile-dropdown-header">
                                            <div className="dashboard-avatar">
                                                {userProfile?.profileImage ? (
                                                    <img
                                                        src={userProfile.profileImage}
                                                        alt="Profile"
                                                        className="dashboard-avatar-image"
                                                    />
                                                ) : (
                                                    <UserRound size={19} />
                                                )}
                                            </div>

                                            <div>
                                                <strong>{displayName}</strong>
                                                <span>{userEmail}</span>
                                            </div>
                                        </div>

                                        <div className="profile-dropdown-divider" />

                                        <Link
                                            to="/dashboard/profile"
                                            className="profile-dropdown-item"
                                            onClick={() => setProfileMenuOpen(false)}
                                        >
                                            <UserRound size={18} />
                                            <span>My Profile</span>
                                        </Link>

                                        <button
                                            className="profile-dropdown-item profile-dropdown-logout"
                                            onClick={() => {
                                                setProfileMenuOpen(false);
                                                handleLogout();
                                            }}
                                        >
                                            <LogOut size={18} />
                                            <span>Log out</span>
                                        </button>

                                    </div>
                                </>
                            )}

                        </div>
                    </div>

                </header>


                {/* DASHBOARD CONTENT */}

                <main className="dashboard-content">


                    {/* SPECIAL ANNOUNCEMENTS */}

                    {todaySpecialAnnouncements.length > 0 && (
                        <section className="dashboard-special-announcements">

                            {todaySpecialAnnouncements.map((announcement) => (
                                <article
                                    className="dashboard-special-announcement"
                                    key={announcement.id}
                                >
                                    <div className="special-announcement-icon">
                                        <Megaphone size={25} />
                                    </div>

                                    <div className="special-announcement-content">

                                        <div className="special-announcement-label">
                                            <span className="special-announcement-dot" />
                                            SPECIAL ANNOUNCEMENT
                                        </div>

                                        <h2>{announcement.title}</h2>

                                        <p>{announcement.message}</p>

                                        <div className="special-announcement-meta">
                                            <span>
                                                {announcement.category || "General"}
                                            </span>

                                            {announcement.createdAt?.toDate && (
                                                <span>
                                                    Published{" "}
                                                    {announcement.createdAt
                                                        .toDate()
                                                        .toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        })}
                                                </span>
                                            )}
                                        </div>

                                    </div>

                                    <button
                                        type="button"
                                        className="special-announcement-close"
                                        aria-label="Dismiss announcement"
                                        title="Close announcement"
                                        onClick={() =>
                                            dismissAnnouncement(announcement.id)
                                        }
                                    >
                                        <X size={20} />
                                    </button>

                                </article>
                            ))}

                        </section>
                    )}


                    {/* WELCOME SECTION */}
                    <section className="dashboard-welcome">

                        <div className="welcome-content">

                            <div className="dashboard-features-badge">
                                <Leaf size={18} />
                                <span>Make a difference every day</span>
                            </div>

                            <p className="welcome-eyebrow">
                                WasteWise User Dashboard
                            </p>

                            <h1>
                                Welcome back, <span>{displayName}!</span>
                            </h1>

                            <p className="welcome-description">
                                Stay informed, manage your waste responsibly, and help
                                build a cleaner, greener community. Every small action
                                makes a big difference.
                            </p>

                        </div>

                        <div className="welcome-visual">
                            <div className="welcome-visual-circle">
                                <Leaf size={75} />
                            </div>

                            <div className="welcome-floating-card">
                                <Recycle size={21} />
                                <div>
                                    <strong>Keep it green!</strong>
                                    <span>Recycle. Reuse. Reduce.</span>
                                </div>
                            </div>
                        </div>

                    </section>

                    {/* USER LOCATION */}

                    <section className="dashboard-profile-location">

                        <div className="dashboard-profile-location-icon">
                            <MapPin size={21} />
                        </div>

                        <div>
                            <span>YOUR REGISTERED LOCATION</span>

                            <strong>
                                {locationText || "Location not available"}
                            </strong>
                        </div>


                    </section>

                    {/* WHAT WASTEWISE CAN DO */}
                    <section className="dashboard-features-section">

                        <div className="dashboard-features-heading">

                            <div>
                                <span className="dashboard-panel-eyebrow">
                                    YOUR COMMUNITY. YOUR ENVIRONMENT.
                                </span>

                                <h2>
                                    Discover what you can do with WasteWise.
                                </h2>

                                <p>
                                    Your platform for smarter waste management,
                                    better communication and cleaner communities
                                    across Sri Lanka.
                                </p>
                            </div>



                        </div>

                        <div className="dashboard-features-grid">

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <CalendarDays size={25} />
                                </div>

                                <h3>Waste Collection Schedules</h3>

                                <p>
                                    Check the collection schedules published
                                    by your municipality and prepare your waste
                                    before collection.
                                </p>

                                <Link to="/dashboard/schedule">
                                    View schedules <ArrowUpRight size={16} />
                                </Link>
                            </article>

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <Truck size={25} />
                                </div>

                                <h3>Collection Updates</h3>

                                <p>
                                    Stay informed about collection delays,
                                    changes, vehicle arrivals and important
                                    municipality announcements.
                                </p>

                                <Link to="/dashboard/updates">
                                    View updates <ArrowUpRight size={16} />
                                </Link>
                            </article>

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <Recycle size={25} />
                                </div>

                                <h3>Smart Waste Segregation</h3>

                                <p>
                                    Learn how to separate organic, recyclable,
                                    general and hazardous waste correctly.
                                </p>

                                <Link to="/dashboard/guide">
                                    Explore waste guide <ArrowUpRight size={16} />
                                </Link>
                            </article>

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <Building2 size={25} />
                                </div>

                                <h3>Municipality Connection</h3>

                                <p>
                                    Find information about your local municipality
                                    and stay connected with local waste management
                                    services.
                                </p>

                                <Link to="/dashboard/municipality">
                                    Explore municipality <ArrowUpRight size={16} />
                                </Link>
                            </article>

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <ShieldCheck size={25} />
                                </div>

                                <h3>Environmental Awareness</h3>

                                <p>
                                    Understand how improper disposal affects
                                    the environment and discover responsible
                                    waste management practices.
                                </p>

                                <Link to="/dashboard/guide">
                                    Start learning <ArrowUpRight size={16} />
                                </Link>
                            </article>

                            <article className="dashboard-feature-card">
                                <div className="dashboard-feature-icon">
                                    <Users size={25} />
                                </div>

                                <h3>Community Participation</h3>

                                <p>
                                    Become part of a community that supports
                                    cleaner neighbourhoods, responsible disposal
                                    and environmental protection.
                                </p>

                                <Link to="/dashboard/municipality">
                                    Get involved <ArrowUpRight size={16} />
                                </Link>
                            </article>

                        </div>

                    </section>



                    {/* PROFILE ERROR */}

                    {profileError && (
                        <div className="dashboard-profile-warning">
                            <p>{profileError}</p>
                        </div>
                    )}



                    {/* SUMMARY CARDS */}

                    <section className="dashboard-stats">


                        <article className="dashboard-stat-card">

                            <div className="dashboard-stat-top">
                                <span>Collection schedule</span>

                                <div className="stat-icon green-stat">
                                    <CalendarDays size={21} />
                                </div>
                            </div>

                            <h2>
                                6 <small>days</small>
                            </h2>

                            <p>Weekly schedule overview</p>

                            <Link to="/dashboard/schedule">
                                View schedule
                                <ArrowUpRight size={15} />
                            </Link>

                        </article>


                        <Link
                            to="/dashboard/categories"
                            className="dashboard-stat-card"
                        >
                            <div className="dashboard-stat-top">
                                <span>Waste categories</span>

                                <div className="stat-icon blue-stat">
                                    <Recycle size={21} />
                                </div>
                            </div>

                            <h2>
                                4 <small>types</small>
                            </h2>

                            <p>Learn how to separate waste</p>

                            <span className="dashboard-stat-link">
                                Explore categories
                                <ArrowUpRight size={15} />
                            </span>
                        </Link>


                        <article className="dashboard-stat-card">

                            <div className="dashboard-stat-top">
                                <span>Community</span>

                                <div className="stat-icon orange-stat">
                                    <MapPin size={21} />
                                </div>
                            </div>

                            <h2>
                                Local <small>area</small>
                            </h2>

                            <p>Municipality information</p>

                            <Link to="/dashboard/municipality">
                                View municipality
                                <ArrowUpRight size={15} />
                            </Link>

                        </article>


                        <article className="dashboard-stat-card">

                            <div className="dashboard-stat-top">
                                <span>Environmental guide</span>

                                <div className="stat-icon purple-stat">
                                    <BookOpen size={21} />
                                </div>
                            </div>

                            <h2>Learn</h2>

                            <p>Build better waste habits</p>

                            <Link to="/dashboard/guide">
                                Start learning
                                <ArrowUpRight size={15} />
                            </Link>

                        </article>

                    </section>


                    {/* MAIN DASHBOARD GRID */}

                    <section className="dashboard-main-grid">


                        {/* COLLECTION SCHEDULE */}

                        <div className="dashboard-panel schedule-panel">

                            <div className="dashboard-panel-heading">

                                <div>
                                    <span className="dashboard-panel-eyebrow">
                                        THIS WEEK
                                    </span>

                                    <h3>Collection schedule</h3>

                                    <p>
                                        Know what type of waste is collected.
                                    </p>
                                </div>

                                <Link
                                    to="/dashboard/schedule"
                                    className="panel-view-link"
                                >
                                    View all
                                    <ArrowUpRight size={15} />
                                </Link>

                            </div>
                            <div className="dashboard-collection-list">

                                {scheduleLoading ? (
                                    <p>Loading collection schedules...</p>
                                ) : collectionItems.length === 0 ? (
                                    <p>
                                        No collection schedules have been published yet.
                                    </p>
                                ) : (
                                    collectionItems.slice(0, 5).map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <div
                                                className="dashboard-collection-item"
                                                key={item.id}
                                            >
                                                <div className="collection-day">
                                                    <strong>{item.date}</strong>
                                                    <span>{item.day}</span>
                                                </div>

                                                <div
                                                    className={`collection-item-icon ${item.color}`}
                                                >
                                                    <Icon size={21} />
                                                </div>

                                                <div className="collection-item-details">
                                                    <strong>{item.type}</strong>

                                                    <span>
                                                        <Clock3 size={13} />
                                                        {item.time}
                                                    </span>
                                                </div>

                                                <span className="collection-scheduled">
                                                    Scheduled
                                                </span>
                                            </div>
                                        );
                                    })
                                )}

                            </div>

                        </div>


                        {/* QUICK ACTIONS */}

                        <div className="dashboard-panel quick-actions-panel">

                            <div className="dashboard-panel-heading">

                                <div>
                                    <span className="dashboard-panel-eyebrow">
                                        GET STARTED
                                    </span>

                                    <h3>Quick actions</h3>

                                    <p>
                                        Everything you need in one place.
                                    </p>
                                </div>

                            </div>


                            <div className="dashboard-quick-actions">

                                <Link to="/dashboard/schedule">

                                    <span className="quick-action-icon green-stat">
                                        <CalendarDays size={20} />
                                    </span>

                                    <span>
                                        <strong>Collection schedule</strong>
                                        <small>
                                            Check collection days and times
                                        </small>
                                    </span>

                                    <ChevronRight size={18} />

                                </Link>


                                <Link to="/dashboard/guide">

                                    <span className="quick-action-icon blue-stat">
                                        <Recycle size={20} />
                                    </span>

                                    <span>
                                        <strong>Waste disposal guide</strong>
                                        <small>
                                            Learn how to separate waste
                                        </small>
                                    </span>

                                    <ChevronRight size={18} />

                                </Link>


                                <Link to="/dashboard/updates">

                                    <span className="quick-action-icon orange-stat">
                                        <Truck size={20} />
                                    </span>

                                    <span>
                                        <strong>Collection updates</strong>
                                        <small>
                                            View announcements and updates
                                        </small>
                                    </span>

                                    <ChevronRight size={18} />

                                </Link>


                                <Link to="/dashboard/municipality">

                                    <span className="quick-action-icon purple-stat">
                                        <MapPin size={20} />
                                    </span>

                                    <span>
                                        <strong>My municipality</strong>
                                        <small>
                                            Explore local waste services
                                        </small>
                                    </span>

                                    <ChevronRight size={18} />

                                </Link>

                            </div>

                        </div>

                    </section>


                    {/* USER PROFILE CARD */}

                    <section className="dashboard-panel dashboard-account-panel">

                        <div className="dashboard-panel-heading">
                            <div>
                                <span className="dashboard-panel-eyebrow">
                                    YOUR ACCOUNT
                                </span>

                                <h3>Profile information</h3>

                                <p>Your registered WasteWise account details.</p>
                            </div>
                        </div>

                        <div className="dashboard-account-details">

                            <div>
                                <UserRound size={19} />
                                <span>
                                    <small>Full name</small>
                                    <strong>{displayName}</strong>
                                </span>
                            </div>

                            <div>
                                <Mail size={19} />
                                <span>
                                    <small>Email address</small>
                                    <strong>{userEmail || "Not available"}</strong>
                                </span>
                            </div>

                            <div>
                                <Building2 size={19} />
                                <span>
                                    <small>District</small>
                                    <strong>{district || "Not available"}</strong>
                                </span>
                            </div>

                        </div>

                    </section>


                    {/* BOTTOM BANNER */}

                    <section className="dashboard-green-banner">

                        <div className="dashboard-banner-icon">
                            <Sprout size={30} />
                        </div>

                        <div>
                            <span>MAKE EVERY ACTION COUNT</span>

                            <h3>
                                A cleaner environment starts with you.
                            </h3>

                            <p>
                                Learn simple ways to reduce waste and protect
                                your community.
                            </p>
                        </div>

                        <Link to="/dashboard/guide">
                            Explore waste guide
                            <ArrowRight size={17} />
                        </Link>

                    </section>
                    {/* FOOTER */}
                    <footer className="footer">
                        <div className="container">
                            <div className="footer-main">
                                <div className="footer-brand">
                                    <WasteWiseLogo />

                                    <p>
                                        Making waste management smarter, communities cleaner
                                        and the future greener.
                                    </p>
                                    <div className="social-links">
                                        <a
                                            href="mailto:hello@wastewise.example"
                                            aria-label="Email"
                                        >
                                            <Mail size={18} />
                                        </a>
                                    </div>
                                </div>

                                <div className="footer-links">
                                    <h4>Explore</h4>
                                    <a href="#home">Home</a>
                                    <a href="#features">Features</a>
                                    <a href="#collection">Collection schedule</a>
                                    <a href="#guide">Waste guide</a>
                                </div>

                                <div className="footer-links">
                                    <h4>Learn</h4>
                                    <a href="#awareness">Environmental awareness</a>
                                    <a href="#guide">Waste categories</a>
                                    <a href="#collection">Collection updates</a>
                                </div>

                                <div className="footer-message">
                                    <div className="footer-message-icon">
                                        <Heart size={23} />
                                    </div>
                                    <h4>Love your environment.</h4>
                                    <p>Every responsible action makes a difference.</p>
                                </div>
                            </div>

                            <div className="footer-bottom">

                                <span>
                                    © {new Date().getFullYear()} WasteWise.
                                    All rights reserved.
                                </span>

                                <a
                                    href="#"
                                    className="footer-company-link"
                                    onClick={(e) => {
                                        // Replace # with the actual company URL later.
                                        if (e.currentTarget.getAttribute("href") === "#") {
                                            e.preventDefault();
                                        }
                                    }}
                                >
                                    M&S TechVerse Pvt (Ltd)
                                </a>

                                <span>
                                    Designed for a greener tomorrow <Leaf size={14} />
                                </span>

                            </div>
                        </div>
                    </footer>

                </main>

            </div>

        </div>
    );
}

export default Dashboard;
