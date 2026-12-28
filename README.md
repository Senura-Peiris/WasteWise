# 🌱 WasteWise – Smart Waste Management System

**WasteWise** is a modern, web-based Smart Waste Management System designed to improve the efficiency, transparency, and sustainability of waste collection services. The platform connects residents, waste management administrators, and system owners through a centralized digital solution that simplifies waste collection management, provides real-time service updates, and encourages responsible waste disposal practices.

The system aims to bridge the communication gap between local communities and waste management authorities by providing an accessible platform where residents can view collection schedules, receive important announcements, identify different waste categories, and stay informed about collection activities.

Administrators can manage collection schedules, publish announcements, send notifications, and maintain collection vehicle information, while the system owner has centralized control over administrator access and platform management.

<img src="https://github.com/Senura-Peiris/WasteWise/blob/master/wastewise%20index%20page.jpeg" width="100%">

---

## 🎯 Project Objectives

- Digitize and simplify traditional waste collection management.
- Improve communication between residents and waste management authorities.
- Provide accessible information about waste collection schedules and service updates.
- Encourage proper waste segregation and environmentally responsible disposal.
- Enable administrators to efficiently manage collection vehicles, routes, and drivers.
- Provide centralized role-based access control and secure data management.
- Improve transparency and coordination within local waste management services.

---

## ✨ Key Features

### 👥 1. Resident Portal

The Resident Portal provides users with a personalized dashboard to access waste management services and community information.
Here is the user website link : https://wastewise-user.netlify.app/ 

**Features include:**
- User registration and secure login.
- Personalized resident dashboard.
- User profile management.
- View waste collection schedules.
- Receive important notifications and announcements.
- Access waste category information and disposal guidance.
- View collection updates and available vehicle information.
- Access relevant waste management information through a centralized interface.


<img
  src="https://raw.githubusercontent.com/Senura-Peiris/WasteWise/master/user-dashboard.png"
  alt="WasteWise User Dashboard"
  width="700"
/>


### 🛡️ 2. Administrator Portal

The Administrator Portal allows authorized administrators to manage and coordinate waste collection activities.Here is the Link for Admin Webpage: https://wastewise-adminsite.netlify.app/admin-login

**Features include:**
- Secure administrator login.
- Administrative dashboard with system statistics.
- Create, update, and delete waste collection schedules.
- Publish announcements and service updates.
- Send notifications to residents.
- Manage collection vehicle information.
- Register collection vehicles and their registration numbers.
- Maintain driver names and contact details.
- Assign waste types and collection routes.
- Define collection areas and planned collection times.
- Update vehicle collection statuses.
- Maintain current vehicle location coordinates and route information.

<img src="https://github.com/Senura-Peiris/WasteWise/blob/master/admin-dashboard.png" alt="admin dashboard imae" height="500px" width="700px">

### 👑 3. System Owner Portal

The System Owner Portal provides centralized administrative control over the WasteWise platform. This is the Link to Owner Website: https://wastewise-owner.netlify.app/owner-login

**Features include:**
- Secure owner authentication.
- View registered users and administrators.
- Review administrator access requests.
- Approve or reject administrator applications.
- Grant administrator permissions.
- Revoke administrator access when necessary.
- Monitor platform administration and user records.

Only authorized administrators can access administrative management features, while administrator privileges are controlled by the system owner.

<img src="https://github.com/Senura-Peiris/WasteWise/blob/master/owner-dashboard.png" alt="owner dashboard image" width="700px" height="500px">

### 🚛 4. Collection Vehicle Management

WasteWise includes a vehicle management module that helps administrators maintain collection fleet information.

**Features include:**
- Register and manage collection vehicles.
- Store vehicle registration numbers.
- Manage driver contact information.
- Assign collection routes and service areas.
- Set collection start and expected end times.
- Update collection statuses, including Scheduled, On the Way, Collecting, Delayed, and Completed.
- Store current GPS coordinates.
- Maintain route coordinates for map-based tracking.

The system provides the data foundation for vehicle location monitoring. Automatic live GPS tracking requires an additional GPS-enabled driver application or tracking device that continuously sends location updates to Firebase.

### ♻️ 5. Waste Category Information

The WasteWise platform helps residents understand different types of waste and encourages proper segregation.

The main waste categories include:

- **Organic Waste:** Biodegradable materials such as food scraps, vegetable peels, and garden waste.
- **Recyclable Waste:** Materials such as paper, cardboard, plastic, glass, and metals that can be processed and reused.
- **Hazardous Waste:** Waste that requires special handling and disposal, including certain chemicals, batteries, and electronic waste.
- **General Waste:** Non-recyclable waste that cannot be recovered through ordinary recycling processes.

This feature promotes environmental awareness and encourages responsible waste disposal habits.

### 🔔 6. Notifications and Announcements

WasteWise provides a centralized communication system to keep residents informed about waste collection activities.

Administrators can publish updates and notifications regarding:

- Changes to collection schedules.
- Collection delays and service interruptions.
- Important municipal announcements.
- Waste collection campaigns.
- Community awareness programs.
- Other waste management updates.

Residents can access published information through their dashboard.

---

## 🏗️ System Architecture

WasteWise follows a role-based web application architecture with Firebase providing authentication and cloud-based data storage.

The platform consists of three main interfaces:

| User Role | Main Responsibilities |
|---|---|
| Resident | View schedules, notifications, updates, and waste information. |
| Administrator | Manage schedules, announcements, notifications, and collection vehicles. |
| System Owner | Manage administrator permissions and oversee platform access. |

### Application Workflow

1. Residents create accounts and access their personalized dashboards.
2. Administrators request administrative access.
3. The system owner reviews and approves or rejects administrator requests.
4. Approved administrators manage collection schedules, vehicles, routes, and announcements.
5. Information is stored in Firebase Firestore.
6. Residents access the published information through their dashboards.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development and reusable UI components. |
| JavaScript (ES6+) | Application logic and interactivity. |
| HTML5 | Web application structure. |
| CSS3 | Responsive styling and interface design. |
| Firebase Authentication | User authentication and account management. |
| Firebase Firestore | Cloud-based database and real-time data synchronization. |
| React Router | Client-side navigation and routing. |
| Lucide React | Icons and visual interface elements. |
| Vite | Frontend development environment and build tool. |
| Git & GitHub | Version control and project collaboration. |

---

## 🔐 Security and Access Control

WasteWise uses Firebase Authentication and Firestore Security Rules to protect application data and restrict access based on user roles.

Security features include:

- Authenticated user access.
- Role-based authorization.
- Separate resident, administrator, and owner permissions.
- Owner-controlled administrator approval.
- Restricted access to administrative operations.
- Firestore security rules for protecting sensitive application data.

The application distinguishes between authentication (verifying a user's identity) and authorization (determining what that user is permitted to access).

---

## 📱 User Interface and Experience

WasteWise is designed with a clean, modern, and user-friendly interface.

The application focuses on:

- Intuitive navigation.
- Responsive dashboard layouts.
- Organized information presentation.
- Consistent visual design.
- Clear status indicators.
- Accessible management interfaces.
- User-friendly forms and interactive components.

The goal is to make waste management information easy to understand and accessible to both residents and administrators.

---

## 🌍 Environmental Impact

WasteWise aims to support cleaner and more sustainable communities by improving access to waste management information and encouraging responsible disposal practices.

The platform supports environmental sustainability through:

- Promoting waste segregation.
- Encouraging recycling and reuse.
- Improving awareness of hazardous waste disposal.
- Supporting more organized collection services.
- Reducing communication gaps between residents and waste management authorities.
- Helping communities stay informed about waste collection activities.

---

## 🚀 Future Enhancements

Potential future improvements include:

- Live GPS tracking of collection vehicles.
- Interactive maps displaying vehicle locations and collection routes.
- Google Maps or OpenStreetMap integration.
- Automated notifications based on collection schedules.
- Driver-specific mobile application.
- Resident waste collection request submission.
- Waste collection history and reporting.
- Administrative analytics and performance dashboards.
- Municipality-specific management and reporting.
- AI-assisted waste classification.
- Image-based waste identification.
- Enhanced environmental awareness campaigns.

---

## 📌 Project Vision

The vision of WasteWise is to create a smarter, more connected, and environmentally responsible waste management ecosystem.

By bringing residents, administrators, and waste management authorities together through a centralized digital platform, WasteWise aims to transform traditional waste collection processes into a more organized, transparent, and efficient service.

**WasteWise – Building Cleaner Communities Through Smarter Waste Management.** 🌱

---

## 👨‍💻 Development

WasteWise is developed as a web-based application using React.js and Firebase. The project is designed with a modular structure to support future enhancements, additional management features, and integration with external services.

## Hosting
Use Netlify to host the frontend. I use build seperately for each user( residence, admin and owner). 
Portal	                  Build command	               Publish directory
<b>Resident:</b>	   npm run build:resident	             dist-resident
<b>Admin:</b>	       npm run build:admin	               dist-admin
<b>Owner:</b>	        npm run build:owner	               dist-owner

So i have three seperate links for one system for three users.I have added them in the above contents. 
