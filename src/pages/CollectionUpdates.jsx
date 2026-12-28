
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    collection,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore";

import {
    MapContainer,
    TileLayer,
    Marker,
    Polyline,
    Popup,
    useMap
} from "react-leaflet";

import L from "leaflet";
import {
    Truck,
    MapPin,
    Clock,
    Phone,
    MessageCircle,
    Navigation,
    CalendarDays,
    RefreshCw,
    ArrowLeft,
    Route,
    CheckCircle2,
    AlertCircle,
    LocateFixed,
    Radio,
    Leaf
} from "lucide-react";

import { db } from "../firebase";
import "leaflet/dist/leaflet.css";
import "../styles/CollectionUpdates.css";

// Custom truck marker
const truckIcon = L.divIcon({
    className: "ww-truck-marker",
    html: `<div class="ww-truck-marker-inner">🚛</div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 21]
});

const stopIcon = L.divIcon({
    className: "ww-stop-marker",
    html: `<div class="ww-stop-marker-inner"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
});

const formatTime = (value) => {
    if (!value) return "Not specified";

    if (typeof value === "string") return value;

    if (value?.toDate) {
        return value.toDate().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    return "Not specified";
};

const getStatusClass = (status = "") => {
    const value = status.toLowerCase();

    if (value.includes("completed") || value.includes("finished")) {
        return "completed";
    }

    if (value.includes("delay")) return "delayed";

    if (value.includes("collect")) return "collecting";

    if (value.includes("way") || value.includes("progress")) {
        return "on-the-way";
    }

    return "scheduled";
};

const getCoordinates = (location) => {
    if (!location) return null;

    const lat = Number(location.lat);
    const lng = Number(location.lng);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return null;
    }

    return [lat, lng];
};

// Automatically adjusts the map to show the selected route
function FitRoute({ positions }) {
    const map = useMap();

    useEffect(() => {
        if (positions.length === 1) {
            map.setView(positions[0], 14);
        } else if (positions.length > 1) {
            map.fitBounds(positions, { padding: [40, 40] });
        }
    }, [map, positions]);

    return null;
}

function CollectionUpdates() {
    const [vehicles, setVehicles] = useState([]);
    const [selectedVehicleId, setSelectedVehicleId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const vehiclesRef = collection(db, "collectionVehicles");

        const vehiclesQuery = query(
            vehiclesRef,
            orderBy("updatedAt", "desc")
        );

        const unsubscribe = onSnapshot(
            vehiclesQuery,
            (snapshot) => {
                const items = snapshot.docs.map((document) => ({
                    id: document.id,
                    ...document.data()
                }));

                setVehicles(items);
                setError("");
                setLoading(false);

                setSelectedVehicleId((current) => {
                    if (current && items.some((item) => item.id === current)) {
                        return current;
                    }

                    return items[0]?.id || null;
                });
            },
            (firebaseError) => {
                console.error("Vehicle updates error:", firebaseError);
                setError(
                    "Unable to load collection vehicles. Check your Firestore permissions."
                );
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const selectedVehicle = vehicles.find(
        (vehicle) => vehicle.id === selectedVehicleId
    );

    const routePositions = useMemo(() => {
        if (!selectedVehicle) return [];

        const route = Array.isArray(selectedVehicle.routePoints)
            ? selectedVehicle.routePoints
                .map(getCoordinates)
                .filter(Boolean)
            : [];

        const currentLocation = getCoordinates(
            selectedVehicle.currentLocation
        );

        // Add the truck's latest location to the displayed route.
        if (currentLocation) {
            return [
                ...route.filter(
                    (point) =>
                        point[0] !== currentLocation[0] ||
                        point[1] !== currentLocation[1]
                ),
                currentLocation
            ];
        }

        return route;
    }, [selectedVehicle]);

    const currentLocation = getCoordinates(
        selectedVehicle?.currentLocation
    );

    const activeVehicles = vehicles.filter((vehicle) => {
        const status = (vehicle.status || "").toLowerCase();

        return (
            !status.includes("completed") &&
            !status.includes("finished")
        );
    }).length;

    const completedVehicles = vehicles.length - activeVehicles;

    const missedCollectionPhone = selectedVehicle?.phone || "";

    const whatsappNumber = missedCollectionPhone.replace(/\D/g, "");

    const whatsappMessage = encodeURIComponent(
        `Hello, I would like to ask about the waste collection service for ${selectedVehicle?.vehicleNumber || "your vehicle"}. My collection may have been missed.`
    );

    return (
        <div className="collection-updates-page">

            {/* PAGE HEADER */}
            <header className="cu-header">

                <div className="cu-header-left">
                    <Link to="/dashboard" className="cu-back-button">
                        <ArrowLeft size={18} />
                        Dashboard
                    </Link>

                    <div className="cu-heading">
                        <div className="cu-heading-icon">
                            <Truck size={25} />
                        </div>

                        <div>
                            <span className="cu-eyebrow">
                                WASTEWISE COMMUNITY SERVICES
                            </span>

                            <h1>Collection Updates</h1>

                            <p>
                                Track collection vehicles, follow their routes
                                and stay informed about your waste collection.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="cu-live-indicator">
                    <span />
                    Live Firestore updates
                </div>

            </header>

            {/* SUMMARY */}
            <section className="cu-summary">

                <article className="cu-summary-card">
                    <div className="cu-summary-icon blue">
                        <Truck size={22} />
                    </div>

                    <div>
                        <span>Registered vehicles</span>
                        <strong>{vehicles.length}</strong>
                    </div>
                </article>

                <article className="cu-summary-card">
                    <div className="cu-summary-icon green">
                        <Navigation size={22} />
                    </div>

                    <div>
                        <span>Active collections</span>
                        <strong>{activeVehicles}</strong>
                    </div>
                </article>

                <article className="cu-summary-card">
                    <div className="cu-summary-icon purple">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Completed</span>
                        <strong>{completedVehicles}</strong>
                    </div>
                </article>

                <article className="cu-summary-card">
                    <div className="cu-summary-icon orange">
                        <Radio size={22} />
                    </div>

                    <div>
                        <span>Tracking status</span>
                        <strong className="cu-summary-live">
                            {loading ? "Loading" : error ? "Unavailable" : "Connected"}
                        </strong>
                    </div>
                </article>

            </section>

            {error && (
                <div className="cu-error">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {/* MAIN CONTENT */}
            <section className="cu-main-grid">

                {/* MAP */}
                <div className="cu-map-panel">

                    <div className="cu-panel-heading">
                        <div>
                            <span className="cu-eyebrow">VEHICLE TRACKING</span>
                            <h2>Collection route map</h2>
                            <p>
                                Select a vehicle to view its recorded position
                                and planned route.
                            </p>
                        </div>

                        <span className="cu-map-live">
                            <span />
                            Live
                        </span>
                    </div>

                    <div className="cu-map-container">

                        {selectedVehicle && routePositions.length > 0 ? (
                            <MapContainer
                                center={routePositions[0]}
                                zoom={13}
                                scrollWheelZoom={true}
                                className="cu-leaflet-map"
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />

                                <FitRoute positions={routePositions} />

                                {routePositions.length > 1 && (
                                    <Polyline
                                        positions={routePositions}
                                        pathOptions={{
                                            color: "#239653",
                                            weight: 5,
                                            opacity: 0.8
                                        }}
                                    />
                                )}

                                {selectedVehicle.routePoints?.map(
                                    (point, index) => {
                                        const position = getCoordinates(point);

                                        if (!position) return null;

                                        return (
                                            <Marker
                                                key={`stop-${index}`}
                                                position={position}
                                                icon={stopIcon}
                                            >
                                                <Popup>
                                                    Route stop {index + 1}
                                                </Popup>
                                            </Marker>
                                        );
                                    }
                                )}

                                {currentLocation && (
                                    <Marker
                                        position={currentLocation}
                                        icon={truckIcon}
                                    >
                                        <Popup>
                                            <strong>
                                                {selectedVehicle.vehicleNumber || "Collection truck"}
                                            </strong>
                                            <br />
                                            {selectedVehicle.status || "Status unavailable"}
                                        </Popup>
                                    </Marker>
                                )}
                            </MapContainer>
                        ) : (
                            <div className="cu-map-empty">
                                <div>
                                    <MapPin size={40} />
                                    <h3>
                                        {loading
                                            ? "Loading vehicle locations..."
                                            : "No GPS location available"}
                                    </h3>
                                    <p>
                                        A vehicle's map appears when its GPS
                                        coordinates and route have been added
                                        to the system.
                                    </p>
                                </div>
                            </div>
                        )}

                    </div>

                    <div className="cu-map-legend">
                        <span>
                            <i className="legend-truck">🚛</i>
                            Current truck location
                        </span>

                        <span>
                            <i className="legend-route" />
                            Planned route
                        </span>

                        <span>
                            <i className="legend-stop" />
                            Collection stops
                        </span>
                    </div>

                    {selectedVehicle && (
                        <div className="cu-map-location">
                            <LocateFixed size={17} />

                            <span>
                                {currentLocation
                                    ? `GPS: ${currentLocation[0].toFixed(5)}, ${currentLocation[1].toFixed(5)}`
                                    : "Current GPS coordinates have not been provided."}
                            </span>
                        </div>
                    )}

                </div>

                {/* VEHICLE DETAILS */}
                <aside className="cu-vehicle-panel">

                    <div className="cu-panel-heading">
                        <div>
                            <span className="cu-eyebrow">COLLECTION FLEET</span>
                            <h2>Available vehicles</h2>
                        </div>

                        <Truck size={22} />
                    </div>

                    {loading ? (
                        <div className="cu-empty">
                            <RefreshCw size={24} className="cu-spinner" />
                            <p>Loading collection vehicles...</p>
                        </div>
                    ) : vehicles.length === 0 ? (
                        <div className="cu-empty">
                            <Truck size={35} />
                            <h3>No vehicles published yet</h3>
                            <p>
                                Collection vehicles will appear here when
                                the WasteWise administration adds them.
                            </p>
                        </div>
                    ) : (
                        <div className="cu-vehicle-list">

                            {vehicles.map((vehicle) => {
                                const selected =
                                    selectedVehicleId === vehicle.id;

                                const statusClass = getStatusClass(
                                    vehicle.status
                                );

                                return (
                                    <button
                                        type="button"
                                        key={vehicle.id}
                                        className={`cu-vehicle-item ${selected ? "selected" : ""}`}
                                        onClick={() =>
                                            setSelectedVehicleId(vehicle.id)
                                        }
                                    >
                                        <div className="cu-vehicle-icon">
                                            <Truck size={22} />
                                        </div>

                                        <div className="cu-vehicle-item-content">
                                            <strong>
                                                {vehicle.vehicleNumber || "Collection vehicle"}
                                            </strong>

                                            <span>
                                                {vehicle.routeName || "Route not specified"}
                                            </span>

                                            <small className={`cu-status ${statusClass}`}>
                                                {vehicle.status || "Scheduled"}
                                            </small>
                                        </div>

                                        <Navigation size={17} />
                                    </button>
                                );
                            })}

                        </div>
                    )}

                </aside>

            </section>

            {/* SELECTED VEHICLE DETAILS */}
            {selectedVehicle && (
                <section className="cu-details-section">

                    <div className="cu-details-heading">
                        <div>
                            <span className="cu-eyebrow">
                                SELECTED COLLECTION VEHICLE
                            </span>

                            <h2>
                                {selectedVehicle.vehicleNumber || "Vehicle details"}
                            </h2>

                            <p>
                                {selectedVehicle.routeName || "Collection route details"}
                            </p>
                        </div>

                        <span className={`cu-status ${getStatusClass(selectedVehicle.status)}`}>
                            {selectedVehicle.status || "Scheduled"}
                        </span>
                    </div>

                    <div className="cu-details-grid">

                        <article className="cu-detail-card">
                            <Clock size={21} />
                            <span>Collection starts</span>
                            <strong>
                                {formatTime(selectedVehicle.startTime)}
                            </strong>
                        </article>

                        <article className="cu-detail-card">
                            <CalendarDays size={21} />
                            <span>Expected completion</span>
                            <strong>
                                {formatTime(selectedVehicle.endTime)}
                            </strong>
                        </article>

                        <article className="cu-detail-card">
                            <MapPin size={21} />
                            <span>Current area / next stop</span>
                            <strong>
                                {selectedVehicle.currentArea ||
                                    selectedVehicle.nextStop ||
                                    "Not updated"}
                            </strong>
                        </article>

                        <article className="cu-detail-card">
                            <Leaf size={21} />
                            <span>Waste collected</span>
                            <strong>
                                {selectedVehicle.wasteType || "General waste"}
                            </strong>
                        </article>

                    </div>

                    {/* ROUTE INFORMATION */}
                    <div className="cu-route-card">
                        <div className="cu-route-heading">
                            <Route size={21} />

                            <div>
                                <h3>Vehicle route and collection areas</h3>
                                <p>
                                    Areas and stops provided by the collection
                                    administration.
                                </p>
                            </div>
                        </div>

                        {Array.isArray(selectedVehicle.routeAreas) &&
                        selectedVehicle.routeAreas.length > 0 ? (
                            <div className="cu-route-stops">
                                {selectedVehicle.routeAreas.map((area, index) => (
                                    <div className="cu-route-stop" key={`${area}-${index}`}>
                                        <span className="cu-route-stop-number">
                                            {index + 1}
                                        </span>
                                        <strong>{area}</strong>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="cu-no-route">
                                Detailed collection areas have not been added yet.
                            </p>
                        )}
                    </div>

                    {/* CONTACT DRIVER */}
                    <div className="cu-contact-card">

                        <div className="cu-contact-icon">
                            <MessageCircle size={25} />
                        </div>

                        <div className="cu-contact-content">
                            <span className="cu-eyebrow">NEED HELP WITH COLLECTION?</span>

                            <h3>Missed collection? Contact the driver.</h3>

                            <p>
                                Contact the collection team to ask about delays,
                                missed pickups or the next collection visit.
                            </p>

                            <div className="cu-driver-info">
                                <strong>
                                    {selectedVehicle.driverName || "Driver details not provided"}
                                </strong>

                                <span>
                                    {missedCollectionPhone || "Phone number not provided"}
                                </span>
                            </div>

                            <div className="cu-contact-actions">

                                {missedCollectionPhone && (
                                    <>
                                        <a
                                            href={`tel:${missedCollectionPhone}`}
                                            className="cu-contact-button call"
                                        >
                                            <Phone size={17} />
                                            Call driver
                                        </a>

                                        <a
                                            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="cu-contact-button whatsapp"
                                        >
                                            <MessageCircle size={17} />
                                            WhatsApp
                                        </a>
                                    </>
                                )}

                                {!missedCollectionPhone && (
                                    <span className="cu-no-contact">
                                        Driver contact details have not been published.
                                    </span>
                                )}

                            </div>
                        </div>

                    </div>

                    <div className="cu-last-updated">
                        <RefreshCw size={15} />

                        Last updated:{" "}
                        {selectedVehicle.updatedAt?.toDate
                            ? selectedVehicle.updatedAt.toDate().toLocaleString()
                            : "Not available"}
                    </div>

                </section>
            )}

            {/* FOOTER */}
            <footer className="cu-footer">
                <div>
                    <Recycle size={19} />
                    <strong>WasteWise</strong>
                </div>

                <span>
                    Smarter waste. Greener future.
                </span>

                <Link to="/dashboard">
                    Back to dashboard <ArrowLeft size={15} />
                </Link>
            </footer>

        </div>
    );
}

export default CollectionUpdates;
