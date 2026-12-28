User Management & Auth API

A full-stack user management application built with Node.js, Express 5, and MongoDB. It provides JWT-based authentication, role-based access control (User & Admin), profile management, and a minimal frontend interface focused on backend logic.

Features
Authentication: Secure registration and login with JWT (passport-jwt) and password hashing (bcryptjs).
User Actions: View profile, update personal details, and delete own account.
Admin Panel: List all users and delete accounts (restricted to Admin role).
Security: Whitelisted profile updates (prevents mass assignment/privilege escalation), database verification on every request, generic login errors, hidden X-Powered-By header, and centralized error handling.

Tech Stack
Backend: Node.js, Express 5, Passport (passport-jwt), jwt-simple, bcryptjs, dotenv
Database: MongoDB, Mongoose
Frontend: HTML, CSS, Vanilla JavaScript

API Endpoints
Protected routes require the header: Authorization: Bearer

POST /api/users/register - Register a new user (Public)
POST /api/users/auth - Login & get JWT token (Public)
GET /api/users/me - Get own profile info (User)
POST /api/users/update - Update own profile (User)
POST /api/users/delete - Delete own account (User)
GET /api/admin/users - List all users (Admin)
POST /api/admin/delete - Delete a user by _id (Admin)

Getting Started

Clone & install:
git clone https://github.com/memokoc1/fullstackproject.git
cd fullstackproject
npm install

Environment variables:
Create a .env file in the root directory:
PORT=3000
CONNECTION_STRING=mongodb://127.0.0.1:27017/myproje
JWT_SECRET=your_random_secret
ADMIN_EMAIL=admin@email.com

(Registering with ADMIN_EMAIL automatically assigns the Admin role.)

Run the server:
npm run dev   (development with nodemon)
npm start     (production)

Open http://localhost:3000 in your browser.
