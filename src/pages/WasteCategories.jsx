
import React from "react";
import { Link } from "react-router-dom";
import {
    Leaf,
    Recycle,
    AlertTriangle,
    Trash2,
    CheckCircle2,
    ArrowLeft,
    LayoutDashboard,
} from "lucide-react";

import "../styles/WasteCategories.css";

const wasteCategories = [
    {
        id: 1,
        name: "Organic Waste",
        type: "Biodegradable",
        description:
            "Organic waste comes from plants and animals. It naturally decomposes and can be turned into compost for gardens and agriculture.",
        examples: [
            "Fruit and vegetable peels",
            "Leftover food",
            "Leaves and grass",
            "Eggshells",
            "Tea leaves and coffee grounds",
        ],
        instruction:
            "Collect organic waste separately. Avoid mixing it with plastic, glass, metal or chemicals. Use suitable food scraps for composting.",
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900",
        icon: Leaf,
        color: "green",
    },
    {
        id: 2,
        name: "Recyclable Waste",
        type: "Reusable Materials",
        description:
            "Recyclable waste consists of materials that can be collected, processed and converted into new products instead of being thrown away.",
        examples: [
            "Plastic bottles and containers",
            "Paper and newspapers",
            "Cardboard boxes",
            "Glass bottles and jars",
            "Aluminium and metal cans",
        ],
        instruction:
            "Separate recyclable materials by type. Empty and rinse containers, keep paper dry, and follow your local recycling collection guidelines.",
        image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=900",
        icon: Recycle,
        color: "blue",
    },
    {
        id: 3,
        name: "Hazardous Waste",
        type: "Special Handling",
        description:
            "Hazardous waste contains materials that may harm people, animals or the environment if they are not handled and disposed of safely.",
        examples: [
            "Paint and chemical products",
            "Pesticides and cleaning chemicals",
            "Certain batteries",
            "Fluorescent bulbs",
            "Electronic waste and devices",
        ],
        instruction:
            "Never mix hazardous waste with ordinary household waste. Keep it safely contained and take it to an authorized collection or disposal facility.",
        image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=900",
        icon: AlertTriangle,
        color: "red",
    },
    {
        id: 4,
        name: "General Waste",
        type: "Non-recyclable",
        description:
            "General waste includes materials that cannot currently be composted or recycled through the available local waste management facilities.",
        examples: [
            "Dirty tissues and napkins",
            "Dust and sweepings",
            "Contaminated packaging",
            "Some mixed-material products",
            "Non-recyclable household waste",
        ],
        instruction:
            "Before placing waste in the general waste bin, check whether it can be reused, recycled or composted. Follow your local collection schedule.",
        image: "https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=900",
        icon: Trash2,
        color: "gray",
    },
];

function WasteCategories() {
    return (
        <div className="waste-categories-page">

            {/* TOP NAVIGATION */}
            <div className="waste-categories-topbar">
                <Link
                    to="/dashboard"
                    className="waste-dashboard-button"
                >
                    <ArrowLeft size={18} />
                    <LayoutDashboard size={18} />
                    <span>Back to Dashboard</span>
                </Link>

                <span className="waste-topbar-label">
                    WASTEWISE / WASTE CATEGORIES
                </span>
            </div>

            {/* HERO SECTION */}
            <section className="waste-categories-hero">
                <div className="waste-categories-hero-content">
                    <span className="waste-categories-eyebrow">
                        <Recycle size={17} />
                        WASTEWISE EDUCATIONAL GUIDE
                    </span>

                    <h1>Know Your Waste</h1>

                    <p>
                        Understand the four main waste categories, identify
                        everyday waste materials, and learn how to separate
                        and dispose of them responsibly.
                    </p>

                    <div className="waste-hero-stats">
                        <div>
                            <strong>04</strong>
                            <span>Main Categories</span>
                        </div>

                        <div>
                            <strong>01</strong>
                            <span>Cleaner Community</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* CATEGORY SECTION */}
            <section className="waste-categories-section">

                <div className="waste-section-heading">
                    <div>
                        <span>WASTE CLASSIFICATION</span>
                        <h2>The 4 Main Waste Categories</h2>
                        <p>
                            Learn what belongs in each category and how to
                            handle it correctly.
                        </p>
                    </div>
                </div>

                <div className="waste-category-grid">

                    {wasteCategories.map((category) => {
                        const Icon = category.icon;

                        return (
                            <article
                                className="waste-category-card"
                                key={category.id}
                            >
                                {/* CATEGORY IMAGE */}
                                <div className="waste-category-image">
                                    <img
                                        src={category.image}
                                        alt={`${category.name} examples`}
                                        loading="lazy"
                                    />

                                    <span
                                        className={`waste-category-type ${category.color}`}
                                    >
                                        {category.type}
                                    </span>
                                </div>

                                {/* CATEGORY DETAILS */}
                                <div className="waste-category-content">

                                    <div
                                        className={`waste-category-icon ${category.color}`}
                                    >
                                        <Icon size={23} />
                                    </div>

                                    <h3>{category.name}</h3>

                                    <p className="waste-category-description">
                                        {category.description}
                                    </p>

                                    {/* EXAMPLES */}
                                    <div className="waste-category-examples">
                                        <h4>What belongs here?</h4>

                                        <ul>
                                            {category.examples.map((example) => (
                                                <li key={example}>
                                                    <CheckCircle2 size={16} />
                                                    <span>{example}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* DISPOSAL INSTRUCTION */}
                                    <div className="waste-category-tip">
                                        <strong>Disposal Guide</strong>

                                        <p>{category.instruction}</p>
                                    </div>

                                </div>
                            </article>
                        );
                    })}

                </div>
            </section>

            {/* REMINDER */}
            <section className="waste-categories-reminder">
                <div className="waste-reminder-icon">
                    <Leaf size={27} />
                </div>

                <div>
                    <h3>Small Actions, Cleaner Communities</h3>

                    <p>
                        Separate your waste at home, reuse what you can,
                        recycle suitable materials and dispose of hazardous
                        waste safely. Together, we can build a cleaner
                        community.
                    </p>
                </div>
            </section>

            {/* BOTTOM DASHBOARD LINK */}
            <div className="waste-bottom-navigation">
                <Link to="/dashboard" className="waste-bottom-dashboard">
                    <ArrowLeft size={17} />
                    Return to Dashboard
                </Link>
            </div>

        </div>
    );
}

export default WasteCategories;
