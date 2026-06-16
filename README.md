# Explore Travel — Full Stack Portfolio Project

A production-styled travel website built as part of a full-stack development internship at DecodeLabs. Demonstrates a complete CRUD application using Node.js, Express, MongoDB, and a Bootstrap 5 frontend — no frontend framework required.

---

## Live Features

- **Public website** (`client/index.html`) — responsive Bootstrap 5 site with a hero section, dynamically rendered destination cards from MongoDB, inline Edit/Delete per card, a contact form that saves to MongoDB, and a photo gallery footer.
- **Admin panel** (`client/admin.html`) — internal dashboard with an Add Destination form, a paginated table of all destinations, and Edit/Delete actions — all wired to the REST API. Uses Bootstrap Modals instead of `confirm()` and Bootstrap Toasts instead of `alert()`.
- **REST API** (`server/`) — fully documented endpoints with proper HTTP status codes, Mongoose validation, and error handling.
- **Fallback UX** — if the backend is unreachable, the public site shows demo cards with a visible warning banner so the page never looks broken.

---

## Tech Stack

| Layer      | Technology                                |
|------------|-------------------------------------------|
| Frontend   | HTML5, Bootstrap 5.3, Bootstrap Icons, Vanilla JS (Fetch API) |
| Backend    | Node.js, Express.js (MVC architecture)   |
| Database   | MongoDB with Mongoose ODM                 |
| Fonts      | Poppins via Google Fonts (CDN)           |

---

## Folder Structure

```
project-1/
├── client/                   # Frontend (open in browser)
│   ├── index.html            # Public travel website
│   ├── index.css             # Custom Bootstrap overrides + hero/gallery bg
│   ├── index.js              # Fetch API calls, card rendering, modals
│   ├── admin.html            # Admin dashboard (CRUD UI)
│   ├── admin.css             # Admin-specific Bootstrap overrides
│   ├── admin.js              # Admin fetch calls, toast/modal logic
│   └── *.jpg                 # Image assets (div-1, hiking, tent, tower, img1-3)
│
└── server/                   # Backend (Node.js + Express)
    ├── config/
    │   └── db.js             # Mongoose connection
    ├── models/
    │   ├── Destination.js    # Schema: name, description, image, category
    │   └── Message.js        # Schema: name, email, message
    ├── controllers/
    │   ├── destinationController.js  # getAllDestinations, create, update, delete
    │   └── contactController.js      # submitMessage, getAllMessages
    ├── routes/
    │   ├── destinationRoutes.js      # GET /, POST /, PUT /:id, DELETE /:id
    │   └── contactRoutes.js          # POST /, GET /messages
    ├── seed.js               # Seeds 3 starter destinations into MongoDB
    ├── server.js             # Express entry point
    ├── .env                  # Environment variables (not committed)
    └── package.json
```

---

## API Endpoints

### Destinations — `/api/destinations`

| Method | Route              | Description                        | Success |
|--------|--------------------|------------------------------------|---------|
| GET    | `/`                | Fetch all destinations             | 200     |
| POST   | `/`                | Create a new destination           | 201     |
| PUT    | `/:id`             | Update a destination by MongoDB ID | 200     |
| DELETE | `/:id`             | Delete a destination by MongoDB ID | 200     |

### Contact — `/api/contact`

| Method | Route       | Description                  | Success |
|--------|-------------|------------------------------|---------|
| POST   | `/`         | Save a contact form message  | 201     |
| GET    | `/messages` | Retrieve all messages        | 200     |

All responses follow the shape: `{ success: true/false, data/message/error: ... }`

---

## Setup & Run

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port 27017

### 1. Install dependencies

```bash
cd server
npm install
```

### 2. Create the environment file

Create `server/.env`:

```
PORT=3000
MONGO_URI=mongodb://localhost:27017/travelDB
```

### 3. Seed the database (first run only)

```bash
node seed.js
```

### 4. Start the backend server

```bash
node server.js
# Server running at PORT 3000
```

### 5. Open the frontend

Open `client/index.html` directly in your browser (double-click or use the Live Server VS Code extension). No build step required.

To access the admin panel, open `client/admin.html` or click the **Admin** link in the navbar.

---

## Key Implementation Details

- **No frontend framework** — Bootstrap 5 via CDN only. All interactivity is vanilla JS using the Fetch API.
- **MVC backend** — controllers handle business logic, routes define endpoints, models enforce schema validation via Mongoose.
- **Bootstrap Offcanvas** replaces the hand-rolled mobile sidebar.
- **Bootstrap Modals** replace `window.confirm()` for delete confirmation on both pages.
- **Bootstrap Toasts** replace `window.alert()` for success/error feedback in the admin panel.
- **Event delegation** on the table body (`admin.js`) ensures Edit/Delete buttons survive table re-renders without re-attaching listeners.
- **Fallback UX** — the public site detects API failure and renders demo cards with a warning banner, keeping the page presentable offline.

---

## Color Theme

| Role           | Color     |
|----------------|-----------|
| Primary / Nav  | `#059669` (Emerald green) |
| CTA / Accent   | `#ef4444` (Coral red)     |
| Background     | `#f8fafc` / `#f1f5f9`    |

Bootstrap's `--bs-primary` is overridden via CSS variables to use the project's green throughout all components (buttons, badges, spinners, focus rings).

---

*Built by [salmanhatesCoding](https://github.com/salmanhatesCoding) — DecodeLabs Full Stack Internship, 2026*
