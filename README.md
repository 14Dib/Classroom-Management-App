# Classroom Management App

This is a full-stack classroom management application built with React,
Node.js (Express), and Firebase. It allows instructors to manage
students, assign lessons, and communicate in real-time.

## Features

### Front-end (React)

-   **User Authentication:** Users log in using their phone number or
    email, receiving a one-time access code via SMS or email for
    verification.
-   **Role-Based Dashboards:** The application displays different
    interfaces tailored to the user's role (instructor or student).
-   **Instructor Dashboard:** Instructors can add, edit, or delete
student profiles, assign new lessons with titles and descriptions,
    and view a list of all students.
-   **Student Dashboard:** Students can view their assigned lessons,
    mark them as complete, and edit their personal profiles.
-   **Real-Time Chat:** The application features a real-time, one-on-one
    chat system between students and instructors powered by Socket.io.

### Back-end (Node.js/Express)

-   **Authentication Routes:** APIs to generate and validate access
    codes for both SMS and email-based login.
-   **Student Management:** A complete set of APIs to add, edit, delete,
    and retrieve student data.
-   **Lesson Management:** APIs to assign lessons to students and update
    their completion status.
-   **Real-Time Communication:** A Socket.io server handles live chat
    functionality.

## Project Structure

The project is divided into two main parts: - `client/`: Contains the
front-end React application. - `server/`: Contains the back-end Node.js
and Express application.

## Prerequisites

Make sure you have the following installed on your machine: -
**Node.js** (v16.x or higher) - **npm** (v8.x or higher) or **Yarn**

## Installation

### 1. Backend Setup

Navigate to the `server/` directory:

``` bash
cd server
```

Install the backend dependencies:

``` bash
npm install
```

**Required Dependencies:**\
- express: The web framework for the API.\
- cors: For handling cross-origin requests.\
- dotenv: To manage environment variables.\
- firebase-admin: The SDK to interact with Firebase.\
- socket.io: For real-time communication.\
- bcrypt: For secure password hashing.\
- nodemailer: To send automated emails.\
- jsonwebtoken: For token-based authentication (JWT).\
- twilio or sms.to: For sending SMS messages.

**Configure Environment Variables:** 1. Create a file named `.env` in
the `server/` directory.\
2. Open the provided `.env.example` file and copy its contents.\
3. Paste the contents into your new `.env` file and fill in your
credentials.

> Important: Ensure the `FIREBASE_PRIVATE_KEY` is on a single line. The
> `\n` characters are part of the key and should be preserved.

Create instructors in firebase

 ``` bash
node src/seedInstructor.js
```

Start the backend server:

``` bash
npm run dev
```

The backend will run on <http://localhost:5000>.

### 2. Frontend Setup

Open a new terminal and navigate to the `client/` directory:

``` bash
cd client
```

Install the frontend dependencies:

``` bash
npm install
```

**Required Dependencies:**\
- react-router-dom: For client-side routing.\
- axios: For making HTTP requests to the backend.\
- socket.io-client: To connect to the Socket.io server.\
- flowbite-react: For UI components.\
- react-icons: For various icons used in the application.

Start the React development server:

``` bash
npm run dev
```

The front-end application will open in your browser at
<http://localhost:5173> (or another port if 3000 is in use).
