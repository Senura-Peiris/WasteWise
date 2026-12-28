
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
    Leaf,
    Mail,
    Lock,
    User,
    Eye,
    EyeOff,
    ArrowRight,
    Recycle,
    ShieldCheck,
    CheckCircle2,
    MapPin,
    Map,
    Building2,
    LoaderCircle,
} from "lucide-react";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
} from "firebase/auth";

import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase";
import "../styles/LoginRegister.css";

// Public Sri Lankan location datasets.
const LOCATION_URLS = {
    provinces:
        "https://raw.githubusercontent.com/yasithsfonseka/SriLankaCitiesDatabase/main/provinces.json",
    districts:
        "https://raw.githubusercontent.com/yasithsfonseka/SriLankaCitiesDatabase/main/districts.json",
    cities:
        "https://raw.githubusercontent.com/yasithsfonseka/SriLankaCitiesDatabase/main/cities.json",
};

// Fetch and validate JSON.
async function fetchLocationData(url, signal) {
    const response = await fetch(url, {
        signal,
        headers: {
            Accept: "application/json",
        },
    });

    if (!response.ok) {
        throw new Error(`Location data request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("Invalid location data received.");
    }

    return data;
}

function WasteWiseLogo() {
    return (
        <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">
                <Recycle size={25} strokeWidth={2.4} />
                <span className="auth-brand-leaf">
                    <Leaf size={13} />
                </span>
            </span>

            <span className="auth-brand-name">
                Waste<span>Wise</span>
                <small>SMARTER WASTE. GREENER FUTURE.</small>
            </span>
        </Link>
    );
}

function getFirebaseError(error) {
    switch (error.code) {
        case "auth/email-already-in-use":
            return "This email is already registered. Please sign in instead.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Your password is too weak. Use at least 8 characters.";

        case "auth/user-not-found":
        case "auth/invalid-credential":
        case "auth/wrong-password":
            return "Incorrect email or password. Please try again.";

        case "auth/too-many-requests":
            return "Too many attempts. Please wait and try again.";

        case "auth/network-request-failed":
            return "Network error. Check your internet connection.";

        case "permission-denied":
        case "firestore/permission-denied":
            return "Your account was created, but your profile could not be saved. Please check your Firestore rules.";

        default:
            return error.message || "Something went wrong. Please try again.";
    }
}

export default function LoginRegister() {
    const navigate = useNavigate();
    const location = useLocation();

    // Authentication state
    const [isRegister, setIsRegister] = useState(
        location.pathname === "/register"
    );

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        rememberMe: true,
        province: "",
        district: "",
        city: "",
    });

    // Location dataset state
    const [provinceOptions, setProvinceOptions] = useState([]);
    const [allDistricts, setAllDistricts] = useState([]);
    const [allCities, setAllCities] = useState([]);

    const [locationLoading, setLocationLoading] = useState(true);
    const [locationError, setLocationError] = useState("");

    // Keep the URL and form mode synchronized.
    useEffect(() => {
        setIsRegister(location.pathname === "/register");
        setError("");
        setMessage("");
    }, [location.pathname]);

    // Load all three datasets once.
    useEffect(() => {
        const controller = new AbortController();

        async function loadLocationData() {
            setLocationLoading(true);
            setLocationError("");

            try {
                const [provinces, districts, cities] = await Promise.all([
                    fetchLocationData(
                        LOCATION_URLS.provinces,
                        controller.signal
                    ),
                    fetchLocationData(
                        LOCATION_URLS.districts,
                        controller.signal
                    ),
                    fetchLocationData(
                        LOCATION_URLS.cities,
                        controller.signal
                    ),
                ]);

                if (controller.signal.aborted) return;

                setProvinceOptions(provinces);
                setAllDistricts(districts);
                setAllCities(cities);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error("Location data error:", err);

                    setLocationError(
                        "Unable to load location data. Please check your internet connection and refresh the page."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLocationLoading(false);
                }
            }
        }

        loadLocationData();

        return () => controller.abort();
    }, []);

    // Find selected province.
    const selectedProvince = useMemo(() => {
        return provinceOptions.find(
            (item) => item.name_en === formData.province
        );
    }, [provinceOptions, formData.province]);

    // Filter districts by selected province.
    const districtOptions = useMemo(() => {
        if (!selectedProvince) return [];

        return allDistricts
            .filter(
                (district) =>
                    String(district.province_id) ===
                    String(selectedProvince.id)
            )
            .sort((a, b) => a.name_en.localeCompare(b.name_en));
    }, [allDistricts, selectedProvince]);

    // Find selected district.
    const selectedDistrict = useMemo(() => {
        return districtOptions.find(
            (item) => item.name_en === formData.district
        );
    }, [districtOptions, formData.district]);

    // Filter cities by selected district.
    const cityOptions = useMemo(() => {
        if (!selectedDistrict) return [];

        return allCities
            .filter(
                (city) =>
                    String(city.district_id) ===
                    String(selectedDistrict.id)
            )
            .sort((a, b) => a.name_en.localeCompare(b.name_en));
    }, [allCities, selectedDistrict]);

    // Find selected city.
    const selectedCity = useMemo(() => {
        return cityOptions.find(
            (item) => item.name_en === formData.city
        );
    }, [cityOptions, formData.city]);

    // Handle form changes.
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => {
            const updated = {
                ...prev,
                [name]: type === "checkbox" ? checked : value,
            };

            // Changing province resets district and city.
            if (name === "province") {
                updated.district = "";
                updated.city = "";
            }

            // Changing district resets city.
            if (name === "district") {
                updated.city = "";
            }

            return updated;
        });

        setError("");
        setMessage("");
    };

    // Switch between login and registration.
    const switchMode = (registerMode) => {
        if (loading) return;

        setError("");
        setMessage("");
        setShowPassword(false);
        setShowConfirmPassword(false);

        setFormData({
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            rememberMe: true,
            province: "",
            district: "",
            city: "",
        });

        navigate(registerMode ? "/register" : "/login");
    };

    // Submit form.
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (loading) return;

        if (isRegister) {
            if (!formData.name.trim()) {
                setError("Please enter your full name.");
                return;
            }

            if (formData.password.length < 8) {
                setError("Your password must contain at least 8 characters.");
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                setError("Your passwords do not match.");
                return;
            }

            if (
                !selectedProvince ||
                !selectedDistrict ||
                !selectedCity
            ) {
                setError("Please select a valid province, district and city.");
                return;
            }
        }

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            if (isRegister) {
                // Create Firebase Authentication account.
                const userCredential =
                    await createUserWithEmailAndPassword(
                        auth,
                        formData.email.trim(),
                        formData.password
                    );

                const user = userCredential.user;

                // Set user's display name.
                await updateProfile(user, {
                    displayName: formData.name.trim(),
                });

                // Save profile in Firestore.
                await setDoc(doc(db, "users", user.uid), {
                    uid: user.uid,
                    fullName: formData.name.trim(),
                    email: user.email,

                    location: {
                        country: "Sri Lanka",

                        province: selectedProvince.name_en,
                        provinceId: String(selectedProvince.id),

                        district: selectedDistrict.name_en,
                        districtId: String(selectedDistrict.id),

                        city: selectedCity.name_en,
                        cityId: String(selectedCity.id),

                        subCity:
                            selectedCity.sub_name_en &&
                            selectedCity.sub_name_en !== "NULL"
                                ? selectedCity.sub_name_en
                                : "",

                    },

                    cityDetails: {
                        postalCode: selectedCity.postcode || "",
                        latitude: selectedCity.latitude || "",
                        longitude: selectedCity.longitude || "",
                    },

                    // City data does not establish the responsible
                    // municipal or local authority.
                    municipality: null,

                    role: "resident",
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });

                navigate("/dashboard", { replace: true });

            } else {
                // Login persistence.
                await setPersistence(
                    auth,
                    formData.rememberMe
                        ? browserLocalPersistence
                        : browserSessionPersistence
                );

                const userCredential =
                    await signInWithEmailAndPassword(
                        auth,
                        formData.email.trim(),
                        formData.password
                    );

                const user = userCredential.user;

                const userSnapshot = await getDoc(
                    doc(db, "users", user.uid)
                );

                if (!userSnapshot.exists()) {
                    setMessage(
                        "You are signed in, but your profile needs to be completed."
                    );
                }

                navigate("/dashboard", { replace: true });
            }
        } catch (err) {
            console.error("Authentication error:", err);
            setError(getFirebaseError(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-background-shape shape-one" />
            <div className="auth-background-shape shape-two" />

            <header className="auth-header">
                <WasteWiseLogo />

                <Link to="/" className="auth-back-link">
                    Back to Home
                </Link>
            </header>

            <main className="auth-main">
                {/* LEFT VISUAL SECTION */}
                <section className="auth-visual">
                    <div className="auth-visual-content">
                        <span className="auth-eyebrow">
                            <Recycle size={16} />
                            BUILD A GREENER TOMORROW
                        </span>

                        <h1>
                            Small Actions.
                            <br />
                            <span>Cleaner Communities.</span>
                        </h1>

                        <p>
                            Join WasteWise and be part of a smarter approach
                            to waste management. Together, we can make our
                            communities cleaner, healthier, and greener.
                        </p>

                        <div className="auth-benefits">
                            <div>
                                <CheckCircle2 size={19} />
                                <span>Stay informed about waste collection</span>
                            </div>

                            <div>
                                <CheckCircle2 size={19} />
                                <span>Learn responsible waste disposal</span>
                            </div>

                            <div>
                                <CheckCircle2 size={19} />
                                <span>Help build a cleaner environment</span>
                            </div>
                        </div>

                        <div className="auth-visual-footer">
                            <div className="auth-footer-icon">
                                <Leaf size={22} />
                            </div>

                            <div>
                                <strong>Every action matters.</strong>
                                <span>
                                    Let's make waste management smarter.
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* RIGHT FORM SECTION */}
                <section className="auth-form-section">
                    <div className="auth-card">
                        <div className="auth-mobile-logo">
                            <WasteWiseLogo />
                        </div>

                        <div className="auth-heading">
                            <span className="auth-small-label">
                                {isRegister
                                    ? "JOIN THE MOVEMENT"
                                    : "WELCOME BACK"}
                            </span>

                            <h2>
                                {isRegister
                                    ? "Create your account"
                                    : "Welcome back!"}
                            </h2>

                            <p>
                                {isRegister
                                    ? "Create an account and start making a difference."
                                    : "Sign in to continue your journey towards a greener future."}
                            </p>
                        </div>

                        <div className="auth-tabs">
                            <button
                                type="button"
                                className={!isRegister ? "active" : ""}
                                onClick={() => switchMode(false)}
                                disabled={loading}
                            >
                                Login
                            </button>

                            <button
                                type="button"
                                className={isRegister ? "active" : ""}
                                onClick={() => switchMode(true)}
                                disabled={loading}
                            >
                                Register
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            {isRegister && (
                                <>
                                    {/* FULL NAME */}
                                    <div className="auth-field">
                                        <label htmlFor="name">Full name</label>

                                        <div className="auth-input-wrapper">
                                            <User size={19} />

                                            <input
                                                id="name"
                                                type="text"
                                                name="name"
                                                placeholder="Enter your full name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                autoComplete="name"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* LOCATION HEADING */}
                                    <div className="auth-location-heading">
                                        <MapPin size={17} />
                                        <span>YOUR LOCATION</span>
                                    </div>

                                    {/* LOCATION ERROR */}
                                    {locationError && (
                                        <div
                                            className="auth-message auth-error"
                                            role="alert"
                                        >
                                            {locationError}
                                        </div>
                                    )}

                                    {/* PROVINCE */}
                                    <div className="auth-field">
                                        <label htmlFor="province">Province</label>

                                        <div className="auth-input-wrapper auth-select-wrapper">
                                            <Map size={19} />

                                            <select
                                                id="province"
                                                name="province"
                                                value={formData.province}
                                                onChange={handleChange}
                                                disabled={locationLoading}
                                                required
                                            >
                                                <option value="">
                                                    {locationLoading
                                                        ? "Loading provinces..."
                                                        : "Select your province"}
                                                </option>

                                                {provinceOptions.map((province) => (
                                                    <option
                                                        key={province.id}
                                                        value={province.name_en}
                                                    >
                                                        {province.name_en} Province
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* DISTRICT */}
                                    <div className="auth-field">
                                        <label htmlFor="district">District</label>

                                        <div className="auth-input-wrapper auth-select-wrapper">
                                            <MapPin size={19} />

                                            <select
                                                id="district"
                                                name="district"
                                                value={formData.district}
                                                onChange={handleChange}
                                                disabled={
                                                    !selectedProvince ||
                                                    districtOptions.length === 0
                                                }
                                                required
                                            >
                                                <option value="">
                                                    {!selectedProvince
                                                        ? "Select a province first"
                                                        : "Select your district"}
                                                </option>

                                                {districtOptions.map((district) => (
                                                    <option
                                                        key={district.id}
                                                        value={district.name_en}
                                                    >
                                                        {district.name_en}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* CITY */}
                                    <div className="auth-field">
                                        <label htmlFor="city">City / Town</label>

                                        <div className="auth-input-wrapper auth-select-wrapper">
                                            <Building2 size={19} />

                                            <select
                                                id="city"
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                                disabled={
                                                    !selectedDistrict ||
                                                    cityOptions.length === 0
                                                }
                                                required
                                            >
                                                <option value="">
                                                    {!selectedDistrict
                                                        ? "Select a district first"
                                                        : cityOptions.length === 0
                                                            ? "No cities available"
                                                            : "Select your city"}
                                                </option>

                                                {cityOptions.map((city) => (
                                                    <option
                                                        key={city.id}
                                                        value={city.name_en}
                                                    >
                                                        {city.sub_name_en &&
                                                        city.sub_name_en !== "NULL"
                                                            ? `${city.name_en} - ${city.sub_name_en}`
                                                            : city.name_en}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {selectedDistrict && cityOptions.length === 0 && (
                                            <span className="auth-field-hint">
                                                No cities were found for this district.
                                            </span>
                                        )}
                                    </div>

                                    {/* SELECTED CITY DETAILS */}
                                    {selectedCity && (
                                        <div className="auth-municipality-result">
                                            <div className="auth-municipality-icon">
                                                <Building2 size={20} />
                                            </div>

                                            <div>
                                                <span>SELECTED LOCATION</span>

                                                <strong>
                                                    {selectedCity.name_en}
                                                </strong>

                                                {selectedCity.postcode && (
                                                    <small>
                                                        Postal code: {selectedCity.postcode}
                                                    </small>
                                                )}
                                            </div>

                                            <CheckCircle2 size={19} />
                                        </div>
                                    )}
                                </>
                            )}

                            {/* EMAIL */}
                            <div className="auth-field">
                                <label htmlFor="email">Email address</label>

                                <div className="auth-input-wrapper">
                                    <Mail size={19} />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            {/* PASSWORD */}
                            <div className="auth-field">
                                <label htmlFor="password">Password</label>

                                <div className="auth-input-wrapper">
                                    <Lock size={19} />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete={
                                            isRegister
                                                ? "new-password"
                                                : "current-password"
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword
                                            ? <EyeOff size={19} />
                                            : <Eye size={19} />}
                                    </button>
                                </div>

                                {isRegister && (
                                    <span className="auth-field-hint">
                                        Use at least 8 characters.
                                    </span>
                                )}
                            </div>

                            {/* CONFIRM PASSWORD */}
                            {isRegister && (
                                <div className="auth-field">
                                    <label htmlFor="confirmPassword">
                                        Confirm password
                                    </label>

                                    <div className="auth-input-wrapper">
                                        <Lock size={19} />

                                        <input
                                            id="confirmPassword"
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="confirmPassword"
                                            placeholder="Re-enter your password"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="auth-password-toggle"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    (prev) => !prev
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Hide confirm password"
                                                    : "Show confirm password"
                                            }
                                        >
                                            {showConfirmPassword
                                                ? <EyeOff size={19} />
                                                : <Eye size={19} />}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* REMEMBER ME */}
                            {!isRegister && (
                                <div className="auth-options">
                                    <label className="auth-remember">
                                        <input
                                            type="checkbox"
                                            name="rememberMe"
                                            checked={formData.rememberMe}
                                            onChange={handleChange}
                                        />
                                        <span>Remember me</span>
                                    </label>

                                    <Link
                                        to="/forgot-password"
                                        className="auth-forgot"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                            )}

                            {/* ERROR */}
                            {error && (
                                <div
                                    className="auth-message auth-error"
                                    role="alert"
                                >
                                    {error}
                                </div>
                            )}

                            {/* MESSAGE */}
                            {message && (
                                <div
                                    className="auth-message auth-success"
                                    role="status"
                                >
                                    {message}
                                </div>
                            )}

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={
                                    loading ||
                                    (isRegister &&
                                        (locationLoading || !!locationError))
                                }
                            >
                                {loading ? (
                                    <>
                                        <LoaderCircle
                                            className="auth-loading-icon"
                                            size={19}
                                        />
                                        Please wait...
                                    </>
                                ) : (
                                    <>
                                        {isRegister
                                            ? "Create Account"
                                            : "Sign In"}
                                        <ArrowRight size={19} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="auth-divider">
                            <span>YOUR JOURNEY STARTS HERE</span>
                        </div>

                        <div className="auth-security">
                            <ShieldCheck size={19} />
                            <span>
                                Your information should always stay secure.
                            </span>
                        </div>

                        <p className="auth-switch-text">
                            {isRegister
                                ? "Already have an account?"
                                : "New to WasteWise?"}

                            <button
                                type="button"
                                onClick={() => switchMode(!isRegister)}
                                disabled={loading}
                            >
                                {isRegister
                                    ? "Sign in"
                                    : "Create an account"}
                            </button>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}
