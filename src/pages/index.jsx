import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    Leaf,
    Recycle,
    Menu,
    X,
    Clock3,
    Truck,
    CalendarDays,
    MapPin,
    ShieldCheck,
    Sprout,
    Users,
    TrendingUp,
    CheckCircle2,
    AlertTriangle,
    Lightbulb,
    Globe2,
    Heart,
    ChevronRight,
    Trash2,
    Droplets,
    Package,
    Mail,
    BellRing,
    MessageCircle,
    Smartphone,
} from "lucide-react";

import "../styles/index.css";
import wasteWiseImage from "../assets/wastewise-mobile-management.png";

const collectionDays = [
    {
        day: "Monday",
        short: "MON",
        type: "Organic Waste",
        description: "Food scraps, fruit peels and garden waste.",
        time: "7:00 AM – 10:00 AM",
        color: "green",
        icon: Leaf,
    },
    {
        day: "Tuesday",
        short: "TUE",
        type: "Recyclable Waste",
        description: "Paper, cardboard, plastic and glass.",
        time: "7:00 AM – 10:00 AM",
        color: "blue",
        icon: Recycle,
    },
    {
        day: "Wednesday",
        short: "WED",
        type: "General Waste",
        description: "Non-recyclable household waste.",
        time: "7:00 AM – 10:00 AM",
        color: "orange",
        icon: Trash2,
    },
    {
        day: "Thursday",
        short: "THU",
        type: "Organic Waste",
        description: "Food scraps and biodegradable materials.",
        time: "7:00 AM – 10:00 AM",
        color: "green",
        icon: Leaf,
    },
    {
        day: "Friday",
        short: "FRI",
        type: "Recyclable Waste",
        description: "Clean and separated recyclable materials.",
        time: "7:00 AM – 10:00 AM",
        color: "blue",
        icon: Recycle,
    },
    {
        day: "Saturday",
        short: "SAT",
        type: "General Waste",
        description: "General household waste collection.",
        time: "7:00 AM – 10:00 AM",
        color: "orange",
        icon: Trash2,
    },
];

const weekDays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
];

const features = [
    {
        icon: CalendarDays,
        title: "Daily Collection Updates",
        description:
            "Stay informed about which types of waste your municipality collects each day.",
    },
    {
        icon: Clock3,
        title: "Collection Arrival Times",
        description:
            "Know scheduled collection windows and receive updates about delays and arrivals.",
    },
    {
        icon: Truck,
        title: "Municipality Transparency",
        description:
            "Understand how your local municipality manages, collects and processes waste.",
    },
    {
        icon: Leaf,
        title: "Smart Waste Guidance",
        description:
            "Learn how to separate, recycle and dispose of different types of household waste.",
    },
    {
        icon: ShieldCheck,
        title: "Environmental Awareness",
        description:
            "Discover the real consequences of improper waste disposal and how to prevent them.",
    },
    {
        icon: Users,
        title: "Community Participation",
        description:
            "Encourage residents to work together towards cleaner neighbourhoods.",
    },
];

const wasteTypes = [
    {
        icon: Leaf,
        title: "Organic Waste",
        description: "Food leftovers, fruit peels, leaves and garden waste.",
        color: "organic",
        example: "Turn vegetable scraps into compost instead of mixing them with plastic.",
    },
    {
        icon: Recycle,
        title: "Recyclable Waste",
        description: "Clean paper, cardboard, glass bottles and accepted plastics.",
        color: "recyclable",
        example: "Rinse plastic bottles and keep recyclable materials dry and separate.",
    },
    {
        icon: Package,
        title: "General Waste",
        description: "Materials that cannot be composted or recycled through local services.",
        color: "general",
        example: "Place non-recyclable household waste in the correct collection container.",
    },
    {
        icon: AlertTriangle,
        title: "Hazardous Waste",
        description: "Batteries, chemicals, paint and electronic waste.",
        color: "hazardous",
        example: "Never throw batteries into ordinary household bins. Use an approved collection point.",
    },
];

const awarenessItems = [
    {
        number: "01",
        title: "Throwing plastic into drains",
        problem:
            "Plastic bags and packaging can block drainage systems and contribute to flooding.",
        solution:
            "Keep plastic separate and take accepted materials to a proper recycling collection point.",
        icon: Droplets,
    },
    {
        number: "02",
        title: "Burning household waste",
        problem:
            "Burning mixed waste releases harmful smoke and pollutes the surrounding air.",
        solution:
            "Separate recyclable materials and use approved municipal disposal services.",
        icon: AlertTriangle,
    },
    {
        number: "03",
        title: "Mixing food with recyclables",
        problem:
            "Food residue can contaminate paper and other recyclable materials.",
        solution:
            "Empty and rinse containers before placing them with recyclable waste.",
        icon: Recycle,
    },
];

const heroSlides = [
    {
        eyebrow: "SMARTER MUNICIPAL WASTE MANAGEMENT",
        title: "A cleaner Sri Lanka",
        highlight: "starts with us.",
        description:
            "Stay informed about municipal waste collection, learn responsible disposal practices and help create cleaner neighbourhoods across Sri Lanka.",
        image: "/images/Sri Lankan Eco Street Scene.png",
        button: "Get Started",
    },
    {
        eyebrow: "REDUCE. REUSE. RECYCLE.",
        title: "Separate your waste.",
        highlight: "Protect our future.",
        description:
            "Discover how to separate organic, recyclable and general waste correctly. Small daily actions can make a big difference to our environment.",
        image: "/images/sri-lanka-waste-segregation.jpg",
        button: "Learn Waste Management",
    },
    {
        eyebrow: "STRONGER COMMUNITIES. CLEANER NEIGHBOURHOODS.",
        title: "Together we can build",
        highlight: "a greener tomorrow.",
        description:
            "Connect with your local municipality, stay updated with collection schedules and work together to maintain cleaner and healthier communities.",
        image: "/images/sri-lanka-community-cleanup.jpg",
        button: "Join Our Community",
    },
];

function Logo({ light = false }) {
    return (
        <a href="#home" className={`brand ${light ? "brand-light" : ""}`}>
            <span className="brand-icon">
                <Recycle size={25} strokeWidth={2.4} />
                <span className="brand-leaf">
                    <Leaf size={13} />
                </span>
            </span>
            <span className="brand-name">
                Waste<span>Wise</span>
                <small>SMARTER WASTE. GREENER FUTURE.</small>
            </span>
        </a>
    );
}

function SectionHeading({ eyebrow, title, description, center = false }) {
    return (
        <div className={`section-heading ${center ? "text-center" : ""}`}>
            <span className="eyebrow">
                <Leaf size={14} />
                {eyebrow}
            </span>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    );
}
function Index() {
    const [activeDay, setActiveDay] = useState("Monday");
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        const sliderInterval = setInterval(() => {
            setActiveSlide((previous) =>
                (previous + 1) % heroSlides.length
            );
        }, 5500);

        return () => clearInterval(sliderInterval);
    }, []);

    const [todayIndex, setTodayIndex] = useState(() => {
        // JavaScript: Sunday = 0, Monday = 1
        // Convert to Monday = 0, Sunday = 6
        return (new Date().getDay() + 6) % 7;
    });

    useEffect(() => {
        const updateToday = () => {
            setTodayIndex((new Date().getDay() + 6) % 7);
        };

        // Update immediately
        updateToday();

        // Check for a new day every minute
        const interval = setInterval(updateToday, 60000);

        return () => clearInterval(interval);
    }, []);

    // Find the selected collection
    const activeCollection =
        collectionDays.find((item) => item.day === activeDay) ||
        collectionDays[0];

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveDay((previousDay) =>
                (previousDay + 1) % weekDays.length
            );
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const navLinks = [
        ["Home", "#home"],
        ["Features", "#features"],
        ["Collection", "#collection"],
        ["Waste Guide", "#guide"],
        ["Awareness", "#awareness"],
    ];

    return (
        <div className="app">
            {/* NAVIGATION */}
            <div className="app">
                {/* NAVIGATION */}
                <header className="navbar">
                    <div className="container nav-container">
                        <Logo />

                        <Link to="/register" className="nav-cta desktop-cta">
                            Explore WasteWise <ArrowUpRight size={17} />
                        </Link>
                    </div>
                </header>
            </div>
            <main>

                {/* WASTEWISE HERO SLIDER */}

                <section className="ww-hero" id="home">

                    {/* BACKGROUND IMAGES */}
                    {heroSlides.map((slide, index) => (
                        <div
                            key={index}
                            className={`ww-hero-slide ${activeSlide === index ? "active" : ""
                                }`}
                            style={{
                                backgroundImage: `url("${slide.image}")`
                            }}
                        />
                    ))}

                    {/* DARK OVERLAY */}
                    <div className="ww-hero-overlay" />

                    {/* HERO CONTENT */}
                    <div className="container ww-hero-container">

                        <div
                            className="ww-hero-content"
                            key={activeSlide}
                        >

                            <span className="ww-hero-eyebrow">
                                <span className="pulse-dot" />
                                {heroSlides[activeSlide].eyebrow}
                            </span>

                            <h1>
                                {heroSlides[activeSlide].title}
                                <br />
                                <span>
                                    {heroSlides[activeSlide].highlight}
                                </span>
                            </h1>

                            <p className="ww-hero-description">
                                {heroSlides[activeSlide].description}
                            </p>

                            <div className="ww-hero-actions">

                                <Link
                                    to="/register"
                                    className="ww-hero-button"
                                >
                                    {heroSlides[activeSlide].button}
                                    <ArrowRight size={19} />
                                </Link>

                                <Link
                                    to="/login"
                                    className="ww-hero-login"
                                >
                                    Already a member? Sign in
                                </Link>

                            </div>

                            <div className="ww-hero-trust">
                                <Globe2 size={19} />
                                <span>
                                    Connecting Sri Lankan communities
                                    for a cleaner tomorrow.
                                </span>
                            </div>

                        </div>

                    </div>

                    {/* SLIDER NAVIGATION */}
                    <div className="ww-slider-controls">

                        <span className="ww-slider-count">
                            0{activeSlide + 1}
                            <span> / 0{heroSlides.length}</span>
                        </span>

                        <div className="ww-slider-dots">

                            {heroSlides.map((_, index) => (
                                <button
                                    key={index}
                                    className={
                                        activeSlide === index ? "active" : ""
                                    }
                                    onClick={() => setActiveSlide(index)}
                                    aria-label={`Go to slide ${index + 1}`}
                                />
                            ))}

                        </div>

                        <button
                            className="ww-slider-next"
                            onClick={() =>
                                setActiveSlide(
                                    (activeSlide + 1) % heroSlides.length
                                )
                            }
                            aria-label="Next slide"
                        >
                            <ArrowRight size={20} />
                        </button>

                    </div>

                </section>
                {/* INTRODUCTION */}
                <section className="intro-section">
                    <div className="container intro-grid">
                        <div>
                            <span className="eyebrow">
                                <Sprout size={15} /> WHAT IS WASTEWISE?
                            </span>
                            <h2>
                                Waste management
                                <br />
                                should never be a
                                <span> guessing game.</span>
                            </h2>
                        </div>
                        <p>
                            WasteWise brings residents and local municipalities closer
                            together. We make waste collection information easier to
                            understand, provide practical disposal guidance and help
                            communities make environmentally responsible decisions.
                        </p>
                    </div>
                </section>


                {/* ==========================================
    WASTEWISE FEATURES & COLLECTION SECTION
========================================== */}

                <section className="ww-features-section" id="collection">

                    <div className="ww-features-container">

                        {/* SECTION HEADER */}

                        <div className="ww-features-heading">

                            <span className="ww-section-label">
                                <Leaf size={16} />
                                THE WASTEWISE EXPERIENCE
                            </span>

                            <h2>
                                Everything you need for a
                                <span> cleaner community.</span>
                            </h2>

                            <p>
                                Manage your household waste smarter, stay connected
                                with your municipality and become part of a cleaner
                                and greener Sri Lanka.
                            </p>

                        </div>

                        {/* MAIN CONTENT */}

                        <div className="ww-features-grid">

                            {/* LEFT IMAGE SECTION */}

                            <div className="ww-feature-visual">

                                <img
                                    src={wasteWiseImage}
                                    alt="Resident using WasteWise to manage household waste"
                                    className="ww-feature-main-image"
                                />

                                <div className="ww-image-overlay" />

                                <div className="ww-image-caption">

                                    <span>
                                        <Smartphone size={16} />
                                        YOUR WASTEWISE COMPANION
                                    </span>

                                    <h3>
                                        Better waste habits.
                                        <br />
                                        Cleaner neighbourhoods.
                                    </h3>

                                    <p>
                                        Stay informed and take responsibility
                                        for a cleaner tomorrow.
                                    </p>

                                </div>

                                {/* FLOATING CALENDAR */}

                                <div className="ww-floating-calendar">

                                    <div className="ww-calendar-top">

                                        <div>
                                            <span>COLLECTION CALENDAR</span>
                                            <h4>Weekly overview</h4>
                                        </div>

                                        <div className="ww-calendar-icon">
                                            <CalendarDays size={21} />
                                        </div>

                                    </div>

                                    <div className="ww-calendar-days">

                                        {weekDays.map((day, index) => (

                                            <div
                                                key={day}
                                                className={`ww-calendar-day ${todayIndex === index ? "active" : ""
                                                    }`}
                                            >

                                                {day.substring(0, 3)}

                                                {todayIndex === index && (
                                                    <span className="ww-day-indicator" />
                                                )}

                                            </div>

                                        ))}

                                    </div>
                                    <div className="ww-calendar-footer">

                                        <span className="ww-calendar-status-dot" />

                                        <span>
                                            {weekDays[activeDay]} highlighted
                                        </span>

                                    </div>

                                </div>

                            </div>

                            {/* RIGHT FEATURES LIST */}

                            <div className="ww-feature-information">

                                <div className="ww-feature-list-header">

                                    <span>
                                        BUILT FOR SRI LANKAN COMMUNITIES
                                    </span>

                                    <h3>
                                        Everything works together
                                        for better waste management.
                                    </h3>

                                    <p>
                                        WasteWise brings residents and municipalities
                                        together through useful information,
                                        communication and environmental education.
                                    </p>

                                </div>

                                {/* FEATURES */}

                                <div className="ww-feature-list">

                                    {features.map((feature, index) => {

                                        const Icon = feature.icon;

                                        return (

                                            <div
                                                className="ww-feature-item"
                                                key={feature.title}
                                                style={{
                                                    animationDelay: `${index * 0.1}s`
                                                }}
                                            >

                                                <div className="ww-feature-icon">
                                                    <Icon size={22} />
                                                </div>

                                                <div className="ww-feature-text">

                                                    <h4>{feature.title}</h4>

                                                    <p>{feature.description}</p>

                                                </div>

                                                <CheckCircle2
                                                    className="ww-feature-check"
                                                    size={18}
                                                />

                                            </div>

                                        );

                                    })}

                                </div>

                                {/* BOTTOM MESSAGE */}

                                <div className="ww-feature-bottom">

                                    <div className="ww-feature-bottom-icon">
                                        <Leaf size={21} />
                                    </div>

                                    <div>

                                        <strong>
                                            Small actions. Big environmental impact.
                                        </strong>

                                        <p>
                                            Let's make Sri Lanka a cleaner place
                                            for everyone.
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* FEATURES */}
                <section className="features-section section-padding" id="features">
                    <div className="container">
                        <SectionHeading
                            eyebrow="WHAT WE OFFER"
                            title="Everything you need for a cleaner community."
                            description="From collection schedules to environmental education, WasteWise helps you make better everyday decisions."
                            center
                        />

                        <div className="features-grid">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;

                                return (
                                    <article className="feature-card" key={feature.title}>
                                        <div className="feature-icon">
                                            <Icon size={25} />
                                        </div>
                                        <span className="feature-number">
                                            0{index + 1}
                                        </span>
                                        <h3>{feature.title}</h3>
                                        <p>{feature.description}</p>
                                        <a href="#collection" className="feature-link">
                                            Discover more <ArrowUpRight size={16} />
                                        </a>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* COLLECTION SCHEDULE */}
                <section className="collection-section section-padding" id="collection">
                    <div className="container">
                        <div className="collection-heading">
                            <SectionHeading
                                eyebrow="DAILY COLLECTION SCHEDULE"
                                title="Know what goes out. Know when it arrives."
                                description="Check the daily waste collection information for your neighbourhood."
                            />

                            <div className="schedule-label">
                                <CalendarDays size={17} />
                                WEEKLY SCHEDULE
                            </div>
                        </div>

                        <div className="schedule-layout">
                            <div className="schedule-calendar">
                                <div className="schedule-calendar-header">
                                    <div>
                                        <h3>Collection calendar</h3>
                                        <p>Select a day to view its collection details.</p>
                                    </div>
                                    <CalendarDays size={23} />
                                </div>

                                <div className="day-grid">
                                    {collectionDays.map((item) => (
                                        <button
                                            key={item.day}
                                            className={`day-button ${activeDay === item.day ? "active" : ""
                                                }`}
                                            onClick={() => setActiveDay(item.day)}
                                        >
                                            <span>{item.short}</span>
                                            <strong>{item.day.slice(0, 3)}</strong>
                                            <i />
                                        </button>
                                    ))}
                                </div>

                                <div className="schedule-note">
                                    <Lightbulb size={17} />
                                    <span>
                                        Separate your waste before collection to make the
                                        process easier and more efficient.
                                    </span>
                                </div>
                            </div>

                            <div className="collection-detail">
                                <div className="detail-top">
                                    <span>SELECTED COLLECTION DAY</span>
                                    <span className="live-label">
                                        <span className="pulse-dot" /> SCHEDULE EXAMPLE
                                    </span>
                                </div>

                                <h3>{activeCollection.day}</h3>

                                <div
                                    className={`waste-type-icon ${activeCollection.color}`}
                                >
                                    {React.createElement(activeCollection.icon, {
                                        size: 31,
                                    })}
                                </div>

                                <h4>{activeCollection.type}</h4>
                                <p>{activeCollection.description}</p>

                                <div className="detail-info">
                                    <div>
                                        <Clock3 size={19} />
                                        <div>
                                            <span>Scheduled collection window</span>
                                            <strong>{activeCollection.time}</strong>
                                        </div>
                                    </div>
                                    <div>
                                        <MapPin size={19} />
                                        <div>
                                            <span>Collection area</span>
                                            <strong>Your assigned neighbourhood</strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="detail-disclaimer">
                                    <AlertTriangle size={16} />
                                    <span>
                                        Demonstration schedule only. Actual waste types,
                                        collection days and arrival times must come from
                                        municipality data.
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* MUNICIPALITY */}
                <section className="municipality-section section-padding">
                    <div className="container municipality-grid">
                        <div className="municipality-content">
                            <span className="eyebrow eyebrow-light">
                                <Truck size={15} /> CONNECTED COMMUNITIES
                            </span>

                            <h2>
                                Bringing your
                                <br />
                                municipality
                                <br />
                                <span>closer to you.</span>
                            </h2>

                            <p>
                                WasteWise helps residents understand how their local
                                authorities manage waste collection, communicate updates
                                and keep communities informed.
                            </p>

                            <div className="municipality-points">
                                <div>
                                    <CheckCircle2 size={19} />
                                    Collection schedule announcements
                                </div>
                                <div>
                                    <CheckCircle2 size={19} />
                                    Delayed or changed collection updates
                                </div>
                                <div>
                                    <CheckCircle2 size={19} />
                                    Waste management information
                                </div>
                                <div>
                                    <CheckCircle2 size={19} />
                                    Better communication with residents
                                </div>
                            </div>

                            <a href="#awareness" className="btn btn-white">
                                Discover how it works <ArrowRight size={18} />
                            </a>
                        </div>

                        <div className="municipality-visual">
                            <img
                                src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1100&q=85"
                                alt="Modern sustainable city buildings surrounded by greenery"
                            />

                            <div className="municipality-overlay">
                                <div className="overlay-icon">
                                    <Globe2 size={23} />
                                </div>
                                <div>
                                    <strong>One connected community.</strong>
                                    <span>Better information. Better decisions.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* WASTE GUIDE */}
                <section className="guide-section section-padding" id="guide">
                    <div className="container">
                        <SectionHeading
                            eyebrow="LEARN BEFORE YOU THROW"
                            title="Not all waste belongs in the same bin."
                            description="Understand different waste categories and discover how to dispose of them responsibly."
                            center
                        />

                        <div className="waste-grid">
                            {wasteTypes.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <article
                                        className={`waste-card ${item.color}`}
                                        key={item.title}
                                    >
                                        <div className="waste-card-top">
                                            <div className="waste-card-icon">
                                                <Icon size={27} />
                                            </div>
                                            <ArrowUpRight size={19} />
                                        </div>
                                        <h3>{item.title}</h3>
                                        <p>{item.description}</p>
                                        <div className="waste-example">
                                            <Lightbulb size={17} />
                                            <span>{item.example}</span>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* AWARENESS */}
                <section className="awareness-section section-padding" id="awareness">
                    <div className="container">
                        <div className="awareness-heading">
                            <SectionHeading
                                eyebrow="REAL-WORLD ENVIRONMENTAL AWARENESS"
                                title="Small mistakes. Big environmental consequences."
                                description="Learn from everyday waste disposal mistakes and discover simple ways to prevent environmental damage."
                            />
                            <div className="awareness-stamp">
                                <Leaf size={24} />
                                <span>MAKE A DIFFERENCE EVERY DAY</span>
                            </div>
                        </div>

                        <div className="awareness-grid">
                            {awarenessItems.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <article className="awareness-card" key={item.number}>
                                        <div className="awareness-card-top">
                                            <span>{item.number}</span>
                                            <Icon size={25} />
                                        </div>

                                        <h3>{item.title}</h3>

                                        <div className="problem-box">
                                            <span>THE PROBLEM</span>
                                            <p>{item.problem}</p>
                                        </div>

                                        <div className="solution-box">
                                            <CheckCircle2 size={18} />
                                            <div>
                                                <span>A BETTER WAY</span>
                                                <p>{item.solution}</p>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="cta-section">
                    <div className="container">
                        <div className="cta-card">
                            <div className="cta-decoration">
                                <Leaf size={150} />
                            </div>
                            <div className="cta-content">
                                <span>OUR PLANET. OUR RESPONSIBILITY.</span>
                                <h2>
                                    A cleaner world
                                    <br />
                                    begins with <em>you.</em>
                                </h2>
                                <p>
                                    Make informed choices, follow collection updates and
                                    become part of a community that cares about its environment.
                                </p>
                                <a href="#home" className="btn btn-primary">
                                    Start making a difference <ArrowRight size={18} />
                                </a>
                            </div>
                            <div className="cta-leaf">
                                <Sprout size={115} strokeWidth={1.1} />
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* FOOTER */}
            <footer className="footer">
                <div className="container">
                    <div className="footer-main">
                        <div className="footer-brand">
                            <Logo light />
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
        </div>
    );
}

export default Index;
