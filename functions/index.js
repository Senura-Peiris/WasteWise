
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

const { Resend } = require("resend");

initializeApp();

const db = getFirestore();
const resendKey = defineSecret("RESEND_API_KEY");

const APPROVAL_EMAIL = "mstechverse43@gmail.com";

// Replace with your verified Resend sender address.
const SENDER_EMAIL = "WasteWise <notifications@YOUR_VERIFIED_DOMAIN>";

// Replace with your deployed website URL before production.
const APP_URL = "http://localhost:5174";

exports.sendAdminRequestEmail = onDocumentCreated(
    {
        document: "adminRequests/{uid}",
        secrets: [resendKey],
    },
    async (event) => {
        const data = event.data.data();

        const reviewUrl =
            `${APP_URL}/admin/review?requestId=${event.params.uid}`;

        const resend = new Resend(resendKey.value());

        const result = await resend.emails.send({
            from: SENDER_EMAIL,
            to: [APPROVAL_EMAIL],
            subject: "WasteWise - Administrator Access Request",
            html: `
                <h2>New Administrator Access Request</h2>
                <p>Name: ${data.fullName}</p>
                <p>Email: ${data.email}</p>
                <p>Status: Pending</p>
                <a href="${reviewUrl}">
                    Review Administrator Request
                </a>
            `,
        });

        console.log("Approval email result:", result);
    }
);

exports.reviewAdminRequest = onCall(
    { secrets: [resendKey] },
    async (request) => {
        if (!request.auth) {
            throw new HttpsError("unauthenticated", "Please sign in.");
        }

        const email = (request.auth.token.email || "").toLowerCase();

        if (
            email !== APPROVAL_EMAIL ||
            request.auth.token.email_verified !== true
        ) {
            throw new HttpsError(
                "permission-denied",
                "Only the verified reviewer can approve requests."
            );
        }

        const { uid, decision } = request.data || {};

        if (
            typeof uid !== "string" ||
            !["approved", "rejected"].includes(decision)
        ) {
            throw new HttpsError("invalid-argument", "Invalid request.");
        }

        const requestRef = db.collection("adminRequests").doc(uid);
        const requestSnap = await requestRef.get();

        if (!requestSnap.exists) {
            throw new HttpsError("not-found", "Request not found.");
        }

        const applicant = requestSnap.data();

        if (applicant.status !== "pending") {
            throw new HttpsError(
                "failed-precondition",
                "This request has already been reviewed."
            );
        }

        const userRef = db.collection("users").doc(uid);

        if (decision === "approved") {
            const user = await getAuth().getUser(uid);

            await getAuth().setCustomUserClaims(uid, {
                ...(user.customClaims || {}),
                admin: true,
            });

            await userRef.update({
                role: "admin",
                adminAccessStatus: "approved",
            });
        } else {
            await userRef.update({
                role: "resident",
                adminAccessStatus: "rejected",
            });
        }

        await requestRef.update({
            status: decision,
            reviewedBy: email,
            reviewedAt: new Date(),
        });

        const resend = new Resend(resendKey.value());

        await resend.emails.send({
            from: SENDER_EMAIL,
            to: [applicant.email],
            subject: decision === "approved"
                ? "WasteWise - Access Granted"
                : "WasteWise - Access Denied",
            html: `
                <h2>
                    ${decision === "approved"
                        ? "Access Granted"
                        : "Access Denied"}
                </h2>
                <p>Hello ${applicant.fullName},</p>
                <p>Your administrator access request has been ${
                    decision === "approved" ? "approved" : "rejected"
                }.</p>
                <a href="${APP_URL}/admin-login">Open WasteWise</a>
            `,
        });

        return {
            success: true,
            status: decision,
        };
    }
);
