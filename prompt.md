# Postman Lite — Hackathon Build Plan & Copilot Prompt Sequence

**Deadline: 15 July, 11:59 PM.** Stack: **React (Vite) frontend + Node/Express backend**, no database, `localStorage` for persistence.

Use these prompts **in order**, one at a time, in GitHub Copilot Chat. Finish and test each phase before moving to the next — don't skip ahead even if you're tempted, since each phase builds on files the previous one created. After each phase: read the code, ask Copilot "explain this line by line" for anything unclear, and tweak a few names/comments yourself so you can defend it live.

---

## 0. Rules Compliance Check

| Rule | How this plan satisfies it |
|---|---|
| No database (Mongo/Postgres/MySQL/SQLite/Firebase/Supabase/Redis-as-storage) | All persistence (collections, environments, history) via browser **`localStorage`** — client-side key/value storage, not a database engine. |
| JS frontend + Node/Express backend | React is JavaScript (JSX compiles to JS) — nothing in the rules restricts it to vanilla JS. Backend is Express. |
| Must be able to explain your code | Prompts are split into small phases specifically so you build understanding as you go, not one mega-generation. |
| Support `QUERY` HTTP method | Real outbound requests happen server-side via axios (Node), not browser `fetch` — explained in Phase 1. |

---

## 1. Architecture (why it's built this way — know this cold for judging)

```
Frontend (React)  →  POST /api/proxy  →  Backend (Express + axios)  →  Target API
                                                                              ↓
Frontend  ←──────────────  formatted response (status, time, size, headers, body)
```

**Why a backend proxy for a frontend tool?**
1. **CORS.** A browser calling arbitrary third-party APIs directly gets blocked by CORS constantly. The Express server makes the real request server-to-server, where CORS doesn't apply, then returns the result to the frontend.
2. **The `QUERY` method.** It's a newer, non-standard HTTP method. Browser `fetch()` support for arbitrary/custom methods is inconsistent. Node's `axios`, using its generic request config (`{ method, url, headers, data }` instead of `axios.get`/`axios.post` shortcuts), accepts *any* method string — so `QUERY` only works reliably because the request happens server-side.

This is a genuine architecture decision, not just "we were told to use Express" — say this explicitly when presenting.

---

## 2. Folder Structure

```
postman-lite/
├── backend/
│   ├── server.js
│   ├── routes/proxy.js
│   ├── package.json
│   └── .env
│
├── frontend/                  (Vite + React)
│   ├── index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css / index.css
│   │   ├── api.js             # calls backend proxy
│   │   ├── storage.js         # localStorage helpers
│   │   └── components/
│   │       ├── Sidebar.jsx
│   │       ├── RequestBuilder.jsx
│   │       ├── KeyValueEditor.jsx   # reused by Params/Headers/FormData
│   │       ├── ResponseViewer.jsx
│   │       ├── AuthEditor.jsx
│   │       ├── CollectionsPanel.jsx
│   │       └── EnvironmentPanel.jsx
│   └── package.json
│
└── README.md
```

---

## 3. Feature Priority (given your 1.5-day window)

**MVP — do this first, get it fully working end-to-end:** Phases 0–3 (scaffold → proxy → request builder → send/view response with a real GET request).

**Should-have — do next:** Phases 4–6 (collections, environment variables, auth).

**Bonus — only if ahead of schedule:** Phase 7 (history, cURL export, dark mode, keyboard shortcut).

**Always do, no matter how much time is left:** Phase 8 (README). Documentation and code comments are explicit bonus-marks categories — a working MVP with a great README beats an unfinished feature list with none.

---

## 4. Copilot Prompt Sequence

### Phase 0 — Project scaffolding
```
Set up a project called "postman-lite" with two folders: backend and frontend.

Backend: Node.js + Express project.
- package.json with express, cors, axios, dotenv as dependencies, nodemon as devDependency
- server.js that starts an Express server on process.env.PORT || 5000
- enable CORS for all origins
- a placeholder route GET /health that returns { status: "ok" }

Frontend: React app created with Vite (npm create vite@latest frontend -- --template react).
- Set up this component structure inside src/:
  - App.jsx (top-level layout: three-panel layout — left sidebar for collections,
    center area with RequestBuilder on top and ResponseViewer below, top bar with app title)
  - components/Sidebar.jsx (placeholder for now, just render "Collections" heading)
  - components/RequestBuilder.jsx (placeholder, just render "Request Builder" heading)
  - components/ResponseViewer.jsx (placeholder, just render "Response Viewer" heading)
  - api.js (empty file for now, will hold functions that call the backend)
  - storage.js (empty file for now, will hold localStorage helpers)
- A clean, modern global stylesheet (index.css or App.css): light background, one accent color,
  system font stack, the three-panel layout using CSS Grid or Flexbox
- Use functional components with hooks only (no class components)

After generating, explain the folder structure, why each placeholder component exists, and how
the three-panel layout is achieved in CSS.
```

### Phase 1 — Backend proxy (core of the whole app)
```
In backend/routes/proxy.js, create an Express router with a single POST /api/proxy endpoint.

It should accept a JSON body shaped like:
{
  "method": "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "QUERY",
  "url": "string",
  "headers": { "key": "value" },
  "body": "string or JSON, optional"
}

Using axios, forward the request to the given url with the given method, headers, and body.
IMPORTANT: axios must support arbitrary/custom HTTP methods like "QUERY" — use axios's generic
request config ({ method, url, headers, data }) rather than axios.get/axios.post shortcuts, since
QUERY is not a built-in axios helper method.

Measure the request duration in milliseconds (Date.now() before and after the axios call).

Respond to the frontend with:
{
  "status": number,
  "statusText": string,
  "headers": object,
  "data": whatever the target API returned,
  "timeMs": number,
  "sizeBytes": number (size of the response body)
}

Handle errors gracefully: if axios throws (e.g. target server unreachable, or returns 4xx/5xx),
still return a structured response with the status code and error info instead of crashing,
using axios's error.response when available.

Then wire this router into server.js under /api/proxy.

After generating, explain why we're using axios's generic request config instead of axios.get/post,
specifically in relation to supporting the QUERY method.
```

### Phase 2 — Request builder UI (React)
```
Build out components/RequestBuilder.jsx as a React functional component using hooks.

State to manage (useState):
- method: string, one of GET/POST/PUT/PATCH/DELETE/QUERY
- url: string
- params: array of { key, value } objects
- headers: array of { key, value } objects
- bodyType: "json" | "raw" | "form-data" | "x-www-form-urlencoded"
- jsonBody / rawBody: string
- formDataBody / urlEncodedBody: array of { key, value } objects

UI:
- A method <select> dropdown
- A URL text input
- A tabbed section (Params / Headers / Body / Auth — Auth tab can be a placeholder for now)
- Params tab and Headers tab: render a shared component components/KeyValueEditor.jsx (create this
  as a reusable component taking props: rows, onChange — with add-row and remove-row buttons).
  Use this same KeyValueEditor for the Params, Headers, and Form Data tabs so the UI logic isn't
  duplicated three times.
- Body tab: sub-tabs for JSON (textarea + a "Format JSON" button that pretty-prints via JSON.parse
  + JSON.stringify), Raw Text (textarea), Form Data (KeyValueEditor), x-www-form-urlencoded
  (KeyValueEditor)
- A "Send" button (onClick handler can just console.log the current request state for now —
  we'll wire it to the actual API call in the next phase)

Also write a helper function buildRequestConfig() inside this component (or in a separate util)
that assembles all this state into one clean object: { method, url, params, headers, bodyType, body }

Explain how the reusable KeyValueEditor component receives and updates its rows via props, and why
this avoids prop-drilling issues here.
```

### Phase 3 — Sending requests + response viewer (React)
```
In frontend/src/api.js, write an async function sendRequest(requestConfig) that:
- builds the final URL by appending requestConfig.params as a query string to requestConfig.url
- converts requestConfig.headers array into a plain { key: value } object
- POSTs to http://localhost:5000/api/proxy with { method, url, headers, body } matching what the
  Phase 1 backend route expects (body depends on bodyType: JSON.stringify for "json", raw string
  for "raw", etc.)
- returns the parsed JSON response from the backend
- throws a clear error if the fetch itself fails (e.g. backend not running)

In components/ResponseViewer.jsx, build a React component that takes props: response, loading, error.
It should render:
- a loading spinner/message while loading is true
- an error message if error is set (e.g. "Could not reach backend — is it running?")
- once response exists: status code with color coding (green 2xx, orange 3xx/4xx, red 5xx),
  response time in ms, response size in KB, a collapsible headers list, and the response body —
  pretty-printed with indentation if it's JSON, otherwise as plain text

In App.jsx, hold the response/loading/error state (useState), pass a handleSend function down to
RequestBuilder (replacing the console.log Send handler from Phase 2) that calls buildRequestConfig(),
then sendRequest(), and updates response/loading/error — then pass response/loading/error down to
ResponseViewer.

Explain how loading/error/response state flows from App.jsx down through props to make this work,
and why the state lives in App.jsx rather than inside RequestBuilder or ResponseViewer themselves.
```

### Phase 4 — Collections (save/organize/reuse requests)
```
In frontend/src/storage.js, add:
- saveCollections(collections) and loadCollections() using localStorage, key "pl_collections",
  defaulting to an empty array if nothing is stored yet

In components/CollectionsPanel.jsx (rendered inside Sidebar.jsx), build a React component that:
- holds collections state: array of { id, name, requests: [] }, each request being
  { id, name, method, url, params, headers, bodyType, body }, loaded from storage.js on mount
  (useEffect) and saved to storage.js whenever it changes
- renders a collapsible tree: each collection name, clicking expands to show its saved requests
- has an "Add Collection" button (prompt for a name, or a small inline form)
- each request row is clickable — clicking should call an onLoadRequest(requestConfig) prop passed
  down from App.jsx, which sets RequestBuilder's state to that saved request (you'll need to lift
  RequestBuilder's state up to App.jsx if it isn't already, or pass a ref/callback to reset it)
- has delete buttons for both collections and individual requests

Also add a "Save Request" button inside RequestBuilder.jsx that takes the current buildRequestConfig()
output, asks (via a simple prompt or small modal) which collection to save into and what to name the
request, and calls an onSaveRequest(collectionId, requestConfig, name) prop passed down from App.jsx
that updates CollectionsPanel's state.

Explain the approach you used to let RequestBuilder and CollectionsPanel communicate through App.jsx
(lifting state up), since they're sibling components.
```

### Phase 5 — Environment variables
```
In frontend/src/storage.js, add saveEnvironments(environments) and loadEnvironments() using
localStorage key "pl_environments".

In components/EnvironmentPanel.jsx, build a React component that:
- holds environments state: array of { id, name, variables: { KEY: "value" }, active: boolean }
- has a dropdown/select to pick which environment is "active" (only one at a time)
- has a small editable table to add/edit/remove KEY=value pairs for the active environment
- persists to storage.js on every change

In frontend/src/api.js, add a function substituteVariables(text, activeEnvironment) that replaces
all {{KEY}} occurrences in a string with the matching value from activeEnvironment.variables,
leaving {{KEY}} untouched if no match exists (don't throw).

Modify sendRequest() so it runs substituteVariables() on the URL, every header value, and the body
before sending to the backend. Pass the active environment down from App.jsx as needed.

Explain what happens if a request uses {{TOKEN}} but no environment is active, or the variable
isn't defined in the active one — make sure this fails safely (no crash), and confirm this in your explanation.
```

### Phase 6 — Authentication
```
In components/AuthEditor.jsx, build a React component (used inside the Auth tab of RequestBuilder)
with:
- a dropdown: No Auth, Bearer Token, Basic Auth, API Key
- Bearer Token: single input for the token
- Basic Auth: username + password inputs
- API Key: key name input + value input + a toggle for "Add to Header" vs "Add to Query Params"
- lift this auth state up to RequestBuilder (or App.jsx) the same way other RequestBuilder state is managed

Write a function applyAuth(requestConfig, authConfig) (in a util file or api.js) that returns a new
requestConfig with auth applied:
- Bearer Token -> adds Authorization: Bearer <token> header
- Basic Auth -> adds Authorization: Basic <base64(username:password)> header (use btoa() for encoding)
- API Key -> adds either a header or a query param, per the toggle

Call applyAuth() inside buildRequestConfig() (or right before sendRequest is called) so auth is
always included when a request is sent.

Explain how btoa() is being used for Basic Auth encoding and any limitation worth knowing about it
(e.g. it doesn't handle non-Latin1 characters well).
```

### Phase 7 — Polish (only if ahead of schedule — pick and choose)
```
Add these enhancements to postman-lite, one at a time, explaining each after it's generated:

1. Request history: keep the last 20 sent requests in localStorage (key "pl_history"), shown in a
   collapsible panel in the sidebar, clickable to reload into RequestBuilder — same pattern as
   Collections in Phase 4.

2. "Copy as cURL": a button in RequestBuilder that builds a valid curl command string from the
   current requestConfig (method, url with params, headers, body) and copies it to the clipboard
   using navigator.clipboard.writeText.

3. Dark mode: a toggle in the top bar that switches a CSS class on the root element (e.g. via a
   className on a wrapping div driven by useState) and remembers the choice in localStorage.

4. Keyboard shortcut: Ctrl+Enter (Cmd+Enter on Mac) triggers Send while focused anywhere inside
   RequestBuilder, using a keydown event listener.
```

### Phase 8 — Documentation (always do this, no matter how much time is left)
```
Write a README.md for this project with these sections: Project Overview, Features (list every
implemented feature, mark which ones are bonus), Screenshots (placeholder note: "add screenshots
here before submission"), Technologies Used, Folder Structure (as a tree), Installation & Running
Instructions (separate clear steps for backend and frontend, note that the backend must be running
first for any request to work, include the exact commands), and Application Workflow (a short
paragraph explaining request → backend proxy → target API → response, explicitly mentioning why
the proxy exists — CORS and QUERY method support).

Keep it well-formatted with proper Markdown headers, concise, and readable by someone who's never seen the project.
```

---

## 5. Judge Talking Points (memorize these three)

1. **Why a backend proxy for a "frontend tool":** CORS + the `QUERY` method isn't reliably supported by browser `fetch`, so real requests happen server-side via axios's generic request config.
2. **Why no database, and how persistence still works:** `localStorage` on the client — collections, environments, and history all survive a refresh with zero backend state.
3. **Where you made real design choices, not just followed instructions:** the reusable `KeyValueEditor` component (shared across Params/Headers/Form Data), the environment variable substitution engine, and lifting state up to `App.jsx` so sibling components (RequestBuilder ↔ CollectionsPanel/EnvironmentPanel) can communicate.

---

## 6. Order of Operations Reminder

Do not start Phase 4 (Collections) until Phase 3 is fully working — you should be able to send a real GET request to a public API (e.g. `https://jsonplaceholder.typicode.com/users`) and see a correctly formatted response before adding anything else. A working core beats a half-built feature list every time.