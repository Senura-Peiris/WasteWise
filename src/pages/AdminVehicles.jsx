
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    updateDoc
} from "firebase/firestore";

import {
    Truck,
    Plus,
    Pencil,
    Trash2,
    X,
    MapPin,
    Clock,
    Phone,
    RefreshCw,
    Save,
    AlertCircle,
    ArrowLeft
} from "lucide-react";

import { db } from "../firebase";
import "../styles/AdminVehicles.css";

const emptyForm = {
    vehicleNumber: "",
    driverName: "",
    phone: "",
    wasteType: "General Waste",
    status: "Scheduled",
    routeName: "",
    routeAreas: "",
    currentArea: "",
    nextStop: "",
    startTime: "",
    endTime: "",
    latitude: "",
    longitude: "",
    routePoints: ""
};

function AdminVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const vehiclesRef = collection(db, "collectionVehicles");

        const unsubscribe = onSnapshot(
            vehiclesRef,
            (snapshot) => {
                const items = snapshot.docs.map((item) => ({
                    id: item.id,
                    ...item.data()
                }));

                items.sort((a, b) =>
                    (a.vehicleNumber || "").localeCompare(
                        b.vehicleNumber || ""
                    )
                );

                setVehicles(items);
                setLoading(false);
            },
            (err) => {
                console.error("Vehicle loading error:", err);
                setError("Unable to load vehicles. Check your access permissions.");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const openEditForm = (vehicle) => {
        const location = vehicle.currentLocation || {};

        setEditingId(vehicle.id);

        setForm({
            vehicleNumber: vehicle.vehicleNumber || "",
            driverName: vehicle.driverName || "",
            phone: vehicle.phone || "",
            wasteType: vehicle.wasteType || "General Waste",
            status: vehicle.status || "Scheduled",
            routeName: vehicle.routeName || "",
            routeAreas: Array.isArray(vehicle.routeAreas)
                ? vehicle.routeAreas.join("\n")
                : "",
            currentArea: vehicle.currentArea || "",
            nextStop: vehicle.nextStop || "",
            startTime: vehicle.startTime || "",
            endTime: vehicle.endTime || "",
            latitude: location.lat ?? "",
            longitude: location.lng ?? "",
            routePoints: JSON.stringify(
                vehicle.routePoints || [],
                null,
                2
            )
        });

        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const vehicleNumber = form.vehicleNumber.trim();
        const phone = form.phone.trim();

        if (!vehicleNumber || !form.routeName.trim()) {
            setError("Vehicle number and route name are required.");
            return;
        }

        const hasLatitude = form.latitude.trim() !== "";
        const hasLongitude = form.longitude.trim() !== "";

        if (hasLatitude !== hasLongitude) {
            setError("Enter both GPS latitude and longitude, or leave both empty.");
            return;
        }

        let currentLocation = null;

        if (hasLatitude && hasLongitude) {
            const lat = Number(form.latitude);
            const lng = Number(form.longitude);

            if (
                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                lat < -90 ||
                lat > 90 ||
                lng < -180 ||
                lng > 180
            ) {
                setError("Enter valid GPS coordinates.");
                return;
            }

            currentLocation = { lat, lng };
        }

        let routePoints = [];

        if (form.routePoints.trim()) {
            try {
                routePoints = JSON.parse(form.routePoints);

                if (
                    !Array.isArray(routePoints) ||
                    routePoints.some((point) => {
                        const lat = Number(point?.lat);
                        const lng = Number(point?.lng);

                        return (
                            !Number.isFinite(lat) ||
                            !Number.isFinite(lng) ||
                            lat < -90 ||
                            lat > 90 ||
                            lng < -180 ||
                            lng > 180
                        );
                    })
                ) {
                    throw new Error("Invalid route coordinates.");
                }

                routePoints = routePoints.map((point) => ({
                    lat: Number(point.lat),
                    lng: Number(point.lng)
                }));
            } catch {
                setError(
                    'Route points must be valid JSON, for example: [{"lat":7.2088,"lng":79.8358}]'
                );
                return;
            }
        }

        const routeAreas = form.routeAreas
            .split("\n")
            .map((area) => area.trim())
            .filter(Boolean);

        const vehicleData = {
            vehicleNumber,
            driverName: form.driverName.trim(),
            phone,
            wasteType: form.wasteType,
            status: form.status,
            routeName: form.routeName.trim(),
            routeAreas,
            currentArea: form.currentArea.trim(),
            nextStop: form.nextStop.trim(),
            startTime: form.startTime,
            endTime: form.endTime,
            currentLocation,
            routePoints,
            updatedAt: serverTimestamp()
        };

        setSaving(true);

        try {
            if (editingId) {
                await updateDoc(
                    doc(db, "collectionVehicles", editingId),
                    vehicleData
                );

                setSuccess("Vehicle details updated successfully.");
            } else {
                await addDoc(
                    collection(db, "collectionVehicles"),
                    {
                        ...vehicleData,
                        createdAt: serverTimestamp()
                    }
                );

                setSuccess("New collection vehicle added successfully.");
            }

            setFormOpen(false);
            setEditingId(null);
            setForm(emptyForm);
        } catch (err) {
            console.error("Saving vehicle error:", err);
            setError(
                err.code === "permission-denied"
                    ? "You do not have permission to manage collection vehicles. Check your admin role and Firestore rules."
                    : "Unable to save vehicle details. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (vehicle) => {
        const confirmed = window.confirm(
            `Delete vehicle ${vehicle.vehicleNumber || ""}? This cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deleteDoc(
                doc(db, "collectionVehicles", vehicle.id)
            );

            setSuccess("Vehicle deleted successfully.");
        } catch (err) {
            console.error("Vehicle deletion error:", err);
            setError("Unable to delete this vehicle. Check your permissions.");
        }
    };

    return (
        <div className="admin-vehicles-page">

            <div className="av-header">
                <div>
                    <span className="av-eyebrow">WASTEWISE ADMINISTRATION</span>

                    <h1>
                        <Truck size={30} />
                        Collection Vehicles
                    </h1>

                    <p>
                        Manage collection trucks, drivers, routes and schedules
                        for your community.
                    </p>
                </div>

                <div className="av-header-actions">
                    <Link to="/admin" className="av-dashboard-button">
                        <ArrowLeft size={18} />
                        Go to Dashboard
                    </Link>

                    <button
                        type="button"
                        className="av-add-button"
                        onClick={openAddForm}
                    >
                        <Plus size={19} />
                        Add vehicle
                    </button>
                </div>
            </div>

            <div className="av-summary">
                <div>
                    <Truck size={23} />
                    <span>Registered vehicles</span>
                    <strong>{vehicles.length}</strong>
                </div>

                <div>
                    <RefreshCw size={23} />
                    <span>Active collections</span>
                    <strong>
                        {vehicles.filter((vehicle) =>
                            ["on the way", "collecting", "delayed"].includes(
                                (vehicle.status || "").toLowerCase()
                            )
                        ).length}
                    </strong>
                </div>

                <div>
                    <MapPin size={23} />
                    <span>Vehicles with GPS</span>
                    <strong>
                        {vehicles.filter(
                            (vehicle) =>
                                Number.isFinite(Number(vehicle.currentLocation?.lat)) &&
                                Number.isFinite(Number(vehicle.currentLocation?.lng)) &&
                                vehicle.currentLocation?.lat !== undefined &&
                                vehicle.currentLocation?.lng !== undefined
                        ).length}
                    </strong>
                </div>
            </div>

            {error && (
                <div className="av-message error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="av-message success">
                    {success}
                </div>
            )}

            {formOpen && (
                <section className="av-form-card">

                    <div className="av-form-heading">
                        <div>
                            <span className="av-eyebrow">
                                {editingId ? "UPDATE VEHICLE" : "NEW VEHICLE"}
                            </span>

                            <h2>
                                {editingId
                                    ? "Edit vehicle details"
                                    : "Register a collection vehicle"}
                            </h2>
                        </div>

                        <button
                            type="button"
                            className="av-close-button"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            <X size={21} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="av-form-grid">

                            <label>
                                Vehicle registration number *
                                <input
                                    name="vehicleNumber"
                                    value={form.vehicleNumber}
                                    onChange={handleChange}
                                    placeholder="e.g. WP ABC-1234"
                                    required
                                />
                            </label>

                            <label>
                                Driver name
                                <input
                                    name="driverName"
                                    value={form.driverName}
                                    onChange={handleChange}
                                    placeholder="Enter driver name"
                                />
                            </label>

                            <label>
                                Driver contact number
                                <input
                                    name="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="+94771234567"
                                />
                            </label>

                            <label>
                                Waste type
                                <select
                                    name="wasteType"
                                    value={form.wasteType}
                                    onChange={handleChange}
                                >
                                    <option>Organic Waste</option>
                                    <option>Recyclable Waste</option>
                                    <option>Hazardous Waste</option>
                                    <option>General Waste</option>
                                    <option>Mixed Waste</option>
                                </select>
                            </label>

                            <label>
                                Collection route name *
                                <input
                                    name="routeName"
                                    value={form.routeName}
                                    onChange={handleChange}
                                    placeholder="e.g. Negombo Town Route"
                                    required
                                />
                            </label>

                            <label>
                                Vehicle status
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option>Scheduled</option>
                                    <option>On the way</option>
                                    <option>Collecting</option>
                                    <option>Delayed</option>
                                    <option>Completed</option>
                                </select>
                            </label>

                            <label>
                                Collection start time
                                <input
                                    type="time"
                                    name="startTime"
                                    value={form.startTime}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Expected end time
                                <input
                                    type="time"
                                    name="endTime"
                                    value={form.endTime}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Current area
                                <input
                                    name="currentArea"
                                    value={form.currentArea}
                                    onChange={handleChange}
                                    placeholder="Current collection area"
                                />
                            </label>

                            <label>
                                Next collection stop
                                <input
                                    name="nextStop"
                                    value={form.nextStop}
                                    onChange={handleChange}
                                    placeholder="Next area or street"
                                />
                            </label>

                            <label>
                                Current GPS latitude
                                <input
                                    type="number"
                                    step="any"
                                    name="latitude"
                                    value={form.latitude}
                                    onChange={handleChange}
                                    placeholder="e.g. 7.2088"
                                />
                            </label>

                            <label>
                                Current GPS longitude
                                <input
                                    type="number"
                                    step="any"
                                    name="longitude"
                                    value={form.longitude}
                                    onChange={handleChange}
                                    placeholder="e.g. 79.8358"
                                />
                            </label>

                            <label className="av-full-width">
                                Collection areas / streets
                                <textarea
                                    name="routeAreas"
                                    value={form.routeAreas}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder={"Enter one area per line:\nNegombo Town\nKochchikade\nDalupotha"}
                                />
                                <small>Enter one area or street per line.</small>
                            </label>

                            <label className="av-full-width">
                                Route GPS coordinates (JSON)
                                <textarea
                                    name="routePoints"
                                    value={form.routePoints}
                                    onChange={handleChange}
                                    rows={5}
                                    placeholder={'[\n  {"lat": 7.2088, "lng": 79.8358},\n  {"lat": 7.2150, "lng": 79.8400}\n]'}
                                />
                                <small>
                                    Add actual GPS coordinates in route order.
                                    Leave empty if the route is not mapped yet.
                                </small>
                            </label>

                        </div>

                        <div className="av-form-actions">
                            <button
                                type="button"
                                className="av-cancel-button"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="av-save-button"
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Save changes"
                                        : "Register vehicle"}
                            </button>
                        </div>

                    </form>
                </section>
            )}

            <section className="av-list-section">

                <div className="av-list-heading">
                    <div>
                        <span className="av-eyebrow">FLEET MANAGEMENT</span>
                        <h2>Registered vehicles</h2>
                    </div>

                    <span>{vehicles.length} vehicles</span>
                </div>

                {loading ? (
                    <div className="av-empty">
                        <RefreshCw className="av-spin" size={27} />
                        <p>Loading vehicles...</p>
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="av-empty">
                        <Truck size={42} />
                        <h3>No vehicles registered</h3>
                        <p>Add your first collection vehicle to get started.</p>

                        <button
                            type="button"
                            className="av-add-button"
                            onClick={openAddForm}
                        >
                            <Plus size={17} />
                            Add first vehicle
                        </button>
                    </div>
                ) : (
                    <div className="av-table-wrapper">
                        <table className="av-table">
                            <thead>
                                <tr>
                                    <th>Vehicle</th>
                                    <th>Driver</th>
                                    <th>Route</th>
                                    <th>Collection time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {vehicles.map((vehicle) => (
                                    <tr key={vehicle.id}>
                                        <td>
                                            <div className="av-vehicle-name">
                                                <span><Truck size={19} /></span>
                                                <strong>{vehicle.vehicleNumber}</strong>
                                            </div>
                                            <small>{vehicle.wasteType}</small>
                                        </td>

                                        <td>
                                            <strong>{vehicle.driverName || "Not assigned"}</strong>
                                            <small>
                                                <Phone size={12} />
                                                {vehicle.phone || "No contact"}
                                            </small>
                                        </td>

                                        <td>
                                            <strong>{vehicle.routeName}</strong>
                                            <small>
                                                <MapPin size={12} />
                                                {vehicle.routeAreas?.length || 0} areas
                                            </small>
                                        </td>

                                        <td>
                                            <strong>
                                                {vehicle.startTime || "--:--"} – {vehicle.endTime || "--:--"}
                                            </strong>
                                            <small>
                                                <Clock size={12} />
                                                Collection window
                                            </small>
                                        </td>

                                        <td>
                                            <span className={`av-status ${String(vehicle.status || "Scheduled").toLowerCase().replace(/\s+/g, "-")}`}>
                                                {vehicle.status || "Scheduled"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="av-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(vehicle)}
                                                    aria-label="Edit vehicle"
                                                    title="Edit vehicle"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete"
                                                    onClick={() => handleDelete(vehicle)}
                                                    aria-label="Delete vehicle"
                                                    title="Delete vehicle"
                                                >
                                                    <Trash2 size={16} />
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
        </div>
    );
}

export default AdminVehicles;
