# Postman Lite

A hackathon-friendly Postman-style API client built with a React + Vite frontend and a Node/Express backend proxy. The app focuses on fast request composition, clear response inspection, and a simple architecture that can support custom HTTP methods such as `QUERY`.

## Project Overview

Postman Lite is a lightweight API testing tool. The frontend handles request composition and response rendering, while the backend performs the actual outbound HTTP request so the browser is not blocked by CORS and can still send non-standard methods reliably.

## Features

- Three-panel Postman-style layout with a sidebar, request builder, and response viewer.
- Request method selector supporting `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, and `QUERY`.
- URL input with query parameter editing.
- Reusable key/value editor component for Params, Headers, and body fields.
- Body editor with tabs for JSON, raw text, form data, and x-www-form-urlencoded.
- JSON formatting button for request bodies.
- Saved collections with expandable request trees.
- Environment variable editing with `{{VARIABLE}}` substitution.
- Auth editor with No Auth, Bearer Token, Basic Auth, and API Key support.
- Express backend proxy that forwards requests using axios.
- Structured response viewer with:
  - status code color coding
  - response time
  - response size
  - collapsible headers list
  - pretty-printed JSON body rendering when possible
- Live GET request support against public APIs through the backend proxy.
- Request history for the last 20 requests.
- Copy as cURL export.
- Dark mode toggle.
- Keyboard shortcut support: `Ctrl+Enter` / `Cmd+Enter` sends the request.

Bonus features implemented: request history, cURL export, dark mode, and keyboard shortcut support.

## Screenshots

Add screenshots here before submission.

## Technologies Used

- React
- Vite
- Node.js
- Express
- axios
- cors
- dotenv

## Folder Structure

```text
postman-lite/
├── backend/
│   ├── package.json
│   ├── server.js
│   └── routes/
│       └── proxy.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── api.js
│       ├── index.css
│       ├── main.jsx
│       ├── storage.js
│       └── components/
│           ├── AuthEditor.jsx
│           ├── CollectionsPanel.jsx
│           ├── EnvironmentPanel.jsx
│           ├── HistoryPanel.jsx
│           ├── KeyValueEditor.jsx
│           ├── RequestBuilder.jsx
│           ├── ResponseViewer.jsx
│           └── Sidebar.jsx
└── README.md
```

## Installation & Running Instructions

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

The backend runs on `http://localhost:5000` by default.

### 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite app typically runs on `http://localhost:5173`.

### Important note

The backend must be running first for any request to work. The frontend sends requests to `http://localhost:5000/api/proxy`, and that endpoint forwards the real outbound call to the target API.

## Application Workflow

The frontend collects the method, URL, headers, params, and body. When you click Send, it sends that request data to the Express proxy at `/api/proxy`. The backend uses axios to make the real outbound request to the target API and returns a structured response with status, timing, size, headers, and body. The proxy exists because browsers can hit CORS restrictions and because `QUERY` is not a standard browser-friendly request method, while axios can forward arbitrary methods server-side.
