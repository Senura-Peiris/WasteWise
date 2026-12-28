
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    onAuthStateChanged,
    deleteUser,
} from "firebase/auth";

import {
    doc,
    getDoc,
    setDoc,
    deleteDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase";

import {
    UserRound,
    Mail,
    MapPin,
    Building2,
    ArrowLeft,
    Leaf,
    LoaderCircle,
    CalendarDays,
    ShieldCheck,
    Camera,
    Save,
    Pencil,
    X,
    Trash2,
    AlertTriangle,
    LockKeyhole,
    CheckCircle2,
} from "lucide-react";

import "../styles/Dashboard.css";

function Profile() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState("");

    const [formData, setFormData] = useState({
        fullName: "",
        city: "",
        district: "",
        province: "",
    });

    // Load authenticated user and Firestore profile
    useEffect(() => {
        let isMounted = true;

        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (!currentUser) {
                navigate("/login", { replace: true });
                return;
            }

            try {
                const userRef = doc(db, "users", currentUser.uid);
                const snapshot = await getDoc(userRef);

                if (!isMounted) return;

                const userData = snapshot.exists()
                    ? snapshot.data()
                    : {};

                setUser(currentUser);
                setProfile(userData);

                const location = userData.location || {};

                const name =
                    userData.fullName ||
                    currentUser.displayName ||
                    currentUser.email?.split("@")[0] ||
                    "";

                setFormData({
                    fullName: name,
                    city: location.city || "",
                    district: location.district || "",
                    province: location.province || "",
                });

                setPreviewImage(userData.profileImage || "");
            } catch (err) {
                console.error("Profile loading error:", err);

                if (isMounted) {
                    setError("Unable to load your profile.");
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        });

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, [navigate]);

    // Update form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Select profile picture
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setMessage("");

        if (previewImage.startsWith("blob:")) {
            URL.revokeObjectURL(previewImage);
        }

        setSelectedImage(file);
        setEditing(true);
        setPreviewImage(URL.createObjectURL(file));
    };

    // Save profile information
    const handleSave = async (e) => {
        e.preventDefault();

        if (!user) return;

        if (!formData.fullName.trim()) {
            setError("Please enter your full name.");
            return;
        }

        setSaving(true);
        setError("");
        setMessage("");

        try {
            let profileImage = profile?.profileImage || "";
            let profileImagePublicId =
                profile?.profileImagePublicId || "";

            // Upload image to Cloudinary
            if (selectedImage) {
                const cloudName =
                    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

                const uploadPreset =
                    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

                if (!cloudName || !uploadPreset) {
                    throw new Error(
                        "Cloudinary configuration is missing. Check your .env file."
                    );
                }

                const uploadData = new FormData();

                uploadData.append("file", selectedImage);
                uploadData.append("upload_preset", uploadPreset);
                uploadData.append("folder", "wastewise/profiles");

                const response = await fetch(
                    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
                    {
                        method: "POST",
                        body: uploadData,
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.error?.message ||
                        "Cloudinary image upload failed."
                    );
                }

                profileImage = result.secure_url;
                profileImagePublicId = result.public_id;
            }

            const updatedData = {
                fullName: formData.fullName.trim(),
                email: user.email || "",

                location: {
                    ...(profile?.location || {}),
                    city: formData.city.trim(),
                    district: formData.district.trim(),
                    province: formData.province.trim(),
                },

                profileImage,
                profileImagePublicId,
                updatedAt: new Date().toISOString(),
            };

            await setDoc(
                doc(db, "users", user.uid),
                updatedData,
                { merge: true }
            );

            setProfile((previous) => ({
                ...previous,
                ...updatedData,
            }));

            if (previewImage.startsWith("blob:")) {
                URL.revokeObjectURL(previewImage);
            }

            setSelectedImage(null);
            setEditing(false);
            setPreviewImage(profileImage);
            setMessage("Your profile has been updated successfully!");

        } catch (err) {
            console.error("Profile saving error:", err);
            setError(err.message || "Unable to save your profile.");
        } finally {
            setSaving(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        if (previewImage.startsWith("blob:")) {
            URL.revokeObjectURL(previewImage);
        }

        const location = profile?.location || {};

        setFormData({
            fullName:
                profile?.fullName ||
                user?.displayName ||
                user?.email?.split("@")[0] ||
                "",
            city: location.city || "",
            district: location.district || "",
            province: location.province || "",
        });

        setPreviewImage(profile?.profileImage || "");
        setSelectedImage(null);
        setEditing(false);
        setError("");
        setMessage("");
    };

    // Delete Firebase account

    const handleDeleteAccount = async () => {
        if (!user || deleteConfirmation !== "DELETE") return;

        setDeleting(true);
        setError("");

        try {
            // Delete the Firestore profile while the user is
            // still authenticated.
            await deleteDoc(doc(db, "users", user.uid));

            // Then delete the Firebase Authentication account.
            await deleteUser(user);

            if (previewImage.startsWith("blob:")) {
                URL.revokeObjectURL(previewImage);
            }

            setUser(null);
            navigate("/login", { replace: true });

        } catch (err) {
            console.error("Account deletion error:", err);

            if (err.code === "auth/requires-recent-login") {
                setError(
                    "Please sign out and sign in again before deleting your account."
                );
            } else {
                setError(
                    err.message || "Unable to delete your account."
                );
            }

            setDeleteModalOpen(false);
            setDeleteConfirmation("");

        } finally {
            setDeleting(false);
        }
    };


    if (loading) {
        return (
            <div className="dashboard-loading">
                <LoaderCircle
                    size={35}
                    className="dashboard-loading-icon"
                />
                <p>Loading your profile...</p>
            </div>
        );
    }

    const location = profile?.location || {};

    const fullName =
        profile?.fullName ||
        user?.displayName ||
        user?.email?.split("@")[0] ||
        "Community Member";

    const email = profile?.email || user?.email || "";
    const avatarLetter = fullName.charAt(0).toUpperCase();

    return (
        <div className="profile-page">

            {/* Page header */}
            <div className="profile-page-header">
                <div>
                    <span className="profile-eyebrow">
                        <Leaf size={15} />
                        WASTEWISE ACCOUNT
                    </span>

                    <h1>Account Settings</h1>

                    <p>
                        Manage your profile, personal information
                        and account preferences.
                    </p>
                </div>

                <Link to="/dashboard" className="profile-back-button">
                    <ArrowLeft size={17} />
                    Dashboard
                </Link>
            </div>

            {/* Main profile card */}
            <div className="profile-main-card">

                {/* Profile cover */}
                <div className="profile-cover">
                    <div className="profile-cover-decoration">
                        <Leaf size={130} />
                    </div>

                    <div className="profile-avatar-wrapper">
                        <div className="profile-avatar-large">
                            {previewImage ? (
                                <img src={previewImage} alt="Profile" />
                            ) : (
                                <span>{avatarLetter || <UserRound />}</span>
                            )}
                        </div>

                        <label
                            className="profile-camera-button"
                            title="Change profile picture"
                        >
                            <Camera size={18} />

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                hidden
                            />
                        </label>
                    </div>
                </div>

                {/* Identity */}
                <div className="profile-identity">
                    <h2>{fullName}</h2>
                    <p>{email}</p>

                    <span className="profile-member-badge">
                        <ShieldCheck size={14} />
                        Verified account
                    </span>
                </div>

                {/* Feedback */}
                {message && (
                    <div className="profile-message profile-success">
                        <CheckCircle2 size={18} />
                        {message}
                    </div>
                )}

                {error && (
                    <div className="profile-message profile-error">
                        <AlertTriangle size={18} />
                        {error}
                    </div>
                )}

                {/* Personal information */}
                <div className="profile-information">

                    <div className="profile-section-heading">
                        <div>
                            <span className="profile-section-label">
                                YOUR DETAILS
                            </span>
                            <h3>Personal Information</h3>
                            <p>
                                Keep your personal details up to date.
                            </p>
                        </div>

                        {!editing && (
                            <button
                                type="button"
                                className="profile-edit-button"
                                onClick={() => {
                                    setEditing(true);
                                    setMessage("");
                                    setError("");
                                }}
                            >
                                <Pencil size={16} />
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form
                            className="profile-edit-form"
                            onSubmit={handleSave}
                        >
                            <div className="profile-form-grid">

                                <div className="profile-form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>

                                <div className="profile-form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        disabled
                                    />
                                    <small>Email cannot be changed here.</small>
                                </div>

                                <div className="profile-form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder="Enter your city"
                                    />
                                </div>

                                <div className="profile-form-group">
                                    <label>District</label>
                                    <input
                                        type="text"
                                        name="district"
                                        value={formData.district}
                                        onChange={handleChange}
                                        placeholder="Enter your district"
                                    />
                                </div>

                                <div className="profile-form-group">
                                    <label>Province</label>
                                    <input
                                        type="text"
                                        name="province"
                                        value={formData.province}
                                        onChange={handleChange}
                                        placeholder="Enter your province"
                                    />
                                </div>

                            </div>

                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    className="profile-cancel-button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    <X size={17} />
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="profile-save-button"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <LoaderCircle className="spin" size={17} />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={17} />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="profile-information-grid">

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <UserRound size={20} />
                                </div>
                                <div>
                                    <small>Full Name</small>
                                    <strong>{fullName}</strong>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <Mail size={20} />
                                </div>
                                <div>
                                    <small>Email Address</small>
                                    <strong>{email || "Not available"}</strong>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <MapPin size={20} />
                                </div>
                                <div>
                                    <small>City</small>
                                    <strong>{location.city || "Not available"}</strong>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <Building2 size={20} />
                                </div>
                                <div>
                                    <small>District</small>
                                    <strong>{location.district || "Not available"}</strong>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <MapPin size={20} />
                                </div>
                                <div>
                                    <small>Province</small>
                                    <strong>{location.province || "Not available"}</strong>
                                </div>
                            </div>

                            <div className="profile-info-item">
                                <div className="profile-info-icon">
                                    <CalendarDays size={20} />
                                </div>
                                <div>
                                    <small>Account Created</small>
                                    <strong>
                                        {user?.metadata?.creationTime
                                            ? new Date(
                                                user.metadata.creationTime
                                            ).toLocaleDateString()
                                            : "Not available"}
                                    </strong>
                                </div>
                            </div>

                        </div>
                    )}
                </div>

                {/* Security note */}
                <div className="profile-footer-note">
                    <ShieldCheck size={19} />
                    Your account information is protected by WasteWise.
                </div>
            </div>

            {/* Danger zone */}
            <div className="profile-danger-card">
                <div className="profile-danger-icon">
                    <Trash2 size={23} />
                </div>

                <div className="profile-danger-content">
                    <span className="profile-section-label">
                        ACCOUNT MANAGEMENT
                    </span>

                    <h3>Delete Account</h3>

                    <p>
                        Permanently delete your WasteWise account.
                        You will no longer be able to sign in using
                        this account.
                    </p>
                </div>

                <button
                    type="button"
                    className="profile-delete-button"
                    onClick={() => {
                        setDeleteConfirmation("");
                        setDeleteModalOpen(true);
                        setError("");
                    }}
                >
                    <Trash2 size={17} />
                    Delete Account
                </button>
            </div>

            {/* Delete confirmation modal */}
            {deleteModalOpen && (
                <div
                    className="profile-modal-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !deleting) {
                            setDeleteModalOpen(false);
                            setDeleteConfirmation("");
                        }
                    }}
                >
                    <div
                        className="profile-delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-account-title"
                    >
                        <div className="profile-delete-modal-icon">
                            <AlertTriangle size={30} />
                        </div>

                        <h2 id="delete-account-title">
                            Delete your account?
                        </h2>

                        <p>
                            This action permanently deletes your Firebase
                            Authentication account. You will lose access
                            to WasteWise with this account.
                        </p>

                        <div className="profile-delete-warning">
                            <LockKeyhole size={18} />
                            <span>
                                This action cannot easily be undone.
                            </span>
                        </div>

                        <label className="profile-delete-confirm-label">
                            Type <strong>DELETE</strong> to confirm.
                        </label>

                        <input
                            type="text"
                            value={deleteConfirmation}
                            onChange={(e) =>
                                setDeleteConfirmation(e.target.value)
                            }
                            placeholder="Type DELETE here"
                            autoComplete="off"
                            disabled={deleting}
                        />

                        <div className="profile-delete-modal-actions">
                            <button
                                type="button"
                                className="profile-modal-cancel"
                                onClick={() => {
                                    setDeleteModalOpen(false);
                                    setDeleteConfirmation("");
                                }}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="profile-modal-confirm"
                                onClick={handleDeleteAccount}
                                disabled={
                                    deleting ||
                                    deleteConfirmation !== "DELETE"
                                }
                            >
                                {deleting ? (
                                    <>
                                        <LoaderCircle className="spin" size={17} />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 size={17} />
                                        Permanently Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Profile;
