# 🚀 Postman Lite

A lightweight browser-based API testing platform inspired by Postman, built using **React + Vite** and **Node.js + Express**.

Postman Lite enables developers to build, send, and inspect HTTP requests directly from the browser without installing desktop software. It supports request collections, authentication, environment variables, formatted responses, request history, and more.

---

## 📌 Problem Statement

Developers frequently need to test REST APIs during backend development. Existing tools are powerful but often require installation and include many advanced features that can be overwhelming for beginners.

Postman Lite provides a simple, lightweight, browser-based alternative while supporting the most commonly used API testing features.

---

# ✨ Features

### 🔹 HTTP Request Builder

Supports the following HTTP methods:

- GET
- POST
- PUT
- PATCH
- DELETE
- QUERY

Users can configure:

- Request URL
- Query Parameters
- Headers
- Authentication
- Request Body

---

### 🔹 Query Parameters

Easily add multiple query parameters.

Example:

```http
GET /users?page=2&limit=10
```

---

### 🔹 Header Management

Supports custom headers including:

- Content-Type
- Authorization
- Accept
- User-Agent
- Custom Headers

---

### 🔹 Request Body Support

Supports multiple body formats:

- JSON
- Raw Text
- Form Data
- x-www-form-urlencoded

Example JSON:

```json
{
  "name": "John",
  "email": "john@example.com"
}
```

---

### 🔹 Authentication

Supports:

- No Authentication
- Bearer Token
- Basic Authentication
- API Key

---

### 🔹 Response Viewer

Displays:

- Status Code
- Response Body
- Response Headers
- Response Time
- Response Size

JSON responses are automatically formatted for better readability.

---

### 🔹 Collections

Save and organize API requests.

Example:

```
User APIs
 ├── Login
 ├── Register
 ├── Profile
 └── Logout

Product APIs
 ├── Create Product
 ├── Get Products
 └── Delete Product
```

---

### 🔹 Environment Variables

Create reusable variables.

Example:

```text
BASE_URL=http://localhost:5000

TOKEN=xxxxxxxx
```

Usage:

```text
{{BASE_URL}}/users
```

---

### 🔹 Request History

Stores the latest 20 requests for quick reuse.

---

### 🔹 Copy as cURL

Convert any request into a cURL command with one click.

---

### 🔹 Dark Mode

Switch between Light and Dark themes.

---

### 🔹 Keyboard Shortcut

Press

```
Ctrl + Enter
```

or

```
Cmd + Enter
```

to send requests instantly.

---

# 🏗️ Project Architecture

```
                 React Frontend
                        │
                        │
              HTTP Request Config
                        │
                        ▼
             Express Proxy Backend
                        │
                  Axios Request
                        │
                        ▼
              External REST API
                        │
                        ▼
             Structured Response
                        │
                        ▼
             Response Viewer UI
```

---

# ⚙️ Why an Express Proxy?

Browsers enforce **CORS (Cross-Origin Resource Sharing)** restrictions, preventing direct requests to many APIs.

Additionally, browsers don't reliably support custom HTTP methods such as **QUERY**.

The Express backend acts as a proxy:

```
Frontend
     │
     ▼
Express Proxy
     │
 Axios
     ▼
Target API
     │
     ▼
Frontend
```

This allows Postman Lite to:

- Bypass browser CORS limitations
- Support custom HTTP methods
- Keep request handling centralized

---

# 💻 Technologies Used

## Frontend

- React
- Vite
- JavaScript
- CSS

## Backend

- Node.js
- Express.js
- Axios
- CORS
- dotenv

---

# 📂 Folder Structure

```text
postman-lite/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── routes/
│       └── proxy.js
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── api.js
│       ├── storage.js
│       ├── index.css
│       ├── main.jsx
│       └── components/
│           ├── Sidebar.jsx
│           ├── RequestBuilder.jsx
│           ├── ResponseViewer.jsx
│           ├── CollectionsPanel.jsx
│           ├── EnvironmentPanel.jsx
│           ├── HistoryPanel.jsx
│           ├── AuthEditor.jsx
│           └── KeyValueEditor.jsx
│
└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone <repository-url>
```

---

## Backend Setup

```bash
cd backend

npm install

npm start
```

Backend runs on:

```
http://localhost:5000
```

---

## Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

# ▶️ How It Works

1. User selects HTTP Method.
2. User enters Request URL.
3. Adds Headers, Parameters, Body, or Authentication.
4. Clicks **Send**.
5. Frontend sends request details to the Express Proxy.
6. Backend forwards the request using Axios.
7. Target API returns a response.
8. Backend sends a structured response back.
9. Frontend displays:

- Status
- Headers
- Response Body
- Response Time
- Response Size

---

# 💾 Data Persistence

This project intentionally **does not use any database**, following the hackathon rules.

The following data is stored locally using **Browser Local Storage**:

- Collections
- Request History
- Environment Variables
- Theme Preference

---

# 🎁 Bonus Features

- ✅ Request History
- ✅ Dark Mode
- ✅ Copy as cURL
- ✅ Keyboard Shortcut (Ctrl + Enter)
- ✅ Environment Variables
- ✅ JSON Formatter
- ✅ Response Metrics
- ✅ Pretty JSON Response Viewer

---
# 📸 Screenshots

## ☀️ Light Mode

![Light Mode](screenshots/normal.png)

## 🌙 Dark Mode

![Dark Mode](screenshots/darkmode.png)

Possible future enhancements include:

- GraphQL Support
- OAuth 2.0 Authentication
- Request Import / Export
- Team Collaboration
- API Documentation Generator
- WebSocket Testing
- Automated API Testing

---

# 👨‍💻 Author

Developed as a hackathon project using:

- React
- Node.js
- Express
- Axios

---

## ⭐ If you found this project useful, consider giving it a star!