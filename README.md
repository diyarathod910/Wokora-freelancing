# Workora – Freelancing Marketplace

**Workora** is a freelancing marketplace platform that connects clients with skilled freelancers. Clients can post projects, explore freelancer profiles, review proposals, and collaborate with freelancers. Freelancers can discover projects, submit proposals, manage their work, and communicate with clients.

🌐 **Live Website:** [https://wokora.vercel.app/](https://wokora.vercel.app/)

---

## Table of Contents

1. [About the Project](#about-the-project)
2. [Features](#features)
3. [User Roles](#user-roles)
4. [Technology Stack](#technology-stack)
5. [Project Structure](#project-structure)
6. [Getting Started](#getting-started)
7. [Environment Variables](#environment-variables)
8. [Application Workflow](#application-workflow)
9. [Future Enhancements](#future-enhancements)

---

## About the Project

Workora is designed to make freelancing and project collaboration easier by providing a single platform for clients and freelancers.

The platform supports role-based access, allowing users to register and log in as clients or freelancers. Clients can publish projects and hire freelancers, while freelancers can browse available opportunities and submit proposals.

Workora also provides project management, real-time communication, profile management, and project progress tracking.

## Features

### Authentication and Authorization
- User registration and login.
- Google authentication using Firebase.
- JWT-based authentication.
- Role-based access for clients, freelancers, and administrators.

### Client Features
- Create and manage a freelancer profile.
- Post new projects with descriptions, budgets, and deadlines.
- View and manage posted projects.
- Receive and review freelancer proposals.
- Accept or reject proposals.
- Track project progress.
- Communicate with freelancers through chat.

### Freelancer Features
- Create and update freelancer profiles.
- Add and manage skills.
- Explore available projects.
- Submit project proposals.
- Track submitted proposals.
- View accepted projects.
- Update project progress.
- Communicate with clients through chat.

### General Features
- Responsive user interface.
- Freelancer profile display.
- Project and proposal management.
- Real-time messaging using Socket.IO.
- MongoDB database integration.

## User Roles

| Role | Responsibilities |
|---|---|
| Client | Posts projects, reviews proposals, hires freelancers, and tracks projects. |
| Freelancer | Explores projects, submits proposals, and manages assigned work. |
| Admin | Reserved for administrative and platform-management functionality. |

## Technology Stack

### Frontend
- **Next.js** – React framework.
- **React.js** – User interface development.
- **Tailwind CSS** – Styling and responsive layouts.
- **JavaScript** – Application logic.
- **Lucide React** – Icons.

### Backend
- **Node.js** – JavaScript runtime.
- **Express.js** – Backend API development.
- **MongoDB** – Database.
- **Mongoose** – Database modeling.
- **JWT** – Authentication.
- **Socket.IO** – Real-time communication.
- **Firebase Authentication** – Google sign-in integration.

### Deployment
- **Vercel** – Frontend hosting.
- Backend and database deployment depend on the configured hosting and database services.

## Project Structure

The project is organized into separate frontend and backend directories.

```text
workora/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       ├── lib/
│   │       ├── dashboard/
│   │       ├── messages/
│   │       ├── project/
│   │       ├── profile/
│   │       └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── package.json
│
└── README.md
```

*Note: The structure above is a simplified overview. Actual folders and files may vary depending on the current implementation.*

## Getting Started

Follow these steps to run Workora locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or a MongoDB Atlas account
- Git
- A Firebase project for Google authentication

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

### 2. Open the Project

```bash
cd workora
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create the required `.env` files in the frontend and backend directories. Refer to the environment-variable section below.

### 6. Start the Backend

From the backend directory:

```bash
npm run dev
```

### 7. Start the Frontend

From the frontend directory:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

*The commands above assume your package scripts use `dev` for development.*

## Environment Variables

The application requires environment variables for database connectivity, authentication, and API communication.

### Backend `.env`

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Add any Firebase Admin SDK credentials required by your backend authentication configuration.

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Add your Firebase client configuration variables if required by your frontend Firebase setup.

**Important:** Never commit secret keys, database credentials, or private Firebase credentials to GitHub. Add `.env` and `.env.local` to `.gitignore`.

## Application Workflow

1. A user visits the Workora platform.
2. The user registers or logs in.
3. The application identifies the user's role.
4. Clients can post projects and receive freelancer proposals.
5. Freelancers can explore projects and submit proposals.
6. Clients can accept suitable proposals.
7. Clients and freelancers can communicate through the messaging system.
8. Freelancers can update project progress.
9. Clients can monitor the project's progress through their dashboard.

## Future Enhancements

Potential improvements for the platform include:

- Integrated online payment gateway.
- Advanced freelancer search and filtering.
- Ratings and reviews.
- Email and push notifications.
- Admin dashboard and platform analytics.
- Enhanced project dispute management.
- More detailed freelancer portfolios.

---

## Live Application

Explore the deployed Workora platform:

**[Visit Workora – https://wokora.vercel.app/](https://wokora.vercel.app/)**

---

**Developed as a freelancing marketplace project – Workora.**
