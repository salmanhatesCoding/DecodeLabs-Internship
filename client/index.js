// =============================================
// FALLBACK DATA
// Used only when the backend server is unreachable.
// Falls back gracefully — no _id means no Edit/Delete shown.
// =============================================
const fallbackDestinations = [
  {
    name: "Adventure",
    description: "Exciting outdoor activities that will thrill and inspire you.",
    image: "tent.jpg",
    category: "adventure"
  },
  {
    name: "Hiking",
    description: "Explore nature trails and breathtaking mountain experiences.",
    image: "hiking.jpg",
    category: "hiking"
  },
  {
    name: "Sightseeing",
    description: "Discover iconic locations and unforgettable destinations.",
    image: "tower.jpg",
    category: "sightseeing"
  }
];

// Stagger delay classes — applied in order so cards animate in sequence
const delayClasses = ["delay-1","delay-2","delay-3","delay-4","delay-5","delay-6"];


// =============================================
// RENDER DESTINATION CARDS (Bootstrap cards)
// =============================================
const renderDestinationCards = (destinations) => {
  const grid = document.getElementById("services-grid");
  grid.innerHTML = "";

  destinations.forEach((destination, index) => {
    const col = document.createElement("div");
    col.classList.add("col-lg-4", "col-md-6", "card-reveal", delayClasses[index % 6]);

    // Build card HTML using Bootstrap card component
    col.innerHTML = `
      <div class="card h-100 border-0 shadow-sm destination-card">
        <div class="card-img-div"
             style="background-image: url('${destination.image}')"></div>
        <div class="card-body text-center p-4 d-flex flex-column">
          <span class="badge bg-primary text-uppercase mb-2 px-3 py-1 align-self-center">
            ${destination.category || "travel"}
          </span>
          <h5 class="card-title fw-bold mt-1">${destination.name}</h5>
          <p class="card-text text-muted small flex-grow-1">${destination.description}</p>
          ${destination._id ? `
          <div class="d-flex gap-2 justify-content-center mt-3">
            <button class="btn btn-outline-primary btn-sm fw-medium btn-edit-card">
              <i class="bi bi-pencil me-1"></i>Edit
            </button>
            <button class="btn btn-outline-danger btn-sm fw-medium btn-delete-card">
              <i class="bi bi-trash3 me-1"></i>Delete
            </button>
          </div>` : ""}
        </div>
      </div>
    `;

    // Attach event listeners directly (avoids inline-onclick escaping issues)
    if (destination._id) {
      col.querySelector(".btn-edit-card").addEventListener("click", () => {
        openEditModal(
          destination._id,
          destination.name,
          destination.description,
          destination.image,
          destination.category
        );
      });
      col.querySelector(".btn-delete-card").addEventListener("click", () => {
        openDeleteModal(destination._id, destination.name);
      });
    }

    grid.appendChild(col);
  });
};


// =============================================
// LOAD DESTINATIONS FROM MONGODB (GET)
// Calls: GET /api/destinations
// =============================================
const loadDestinations = async () => {
  const loadingEl  = document.getElementById("services-loading");
  const errorDiv   = document.getElementById("services-error");
  const errorText  = document.getElementById("services-error-text");

  // Reset state
  loadingEl.classList.remove("d-none");
  errorDiv.classList.add("d-none");

  try {
    const response = await fetch("http://localhost:3000/api/destinations");
    const result   = await response.json();
    console.log("✅ API Response:", result);

    loadingEl.classList.add("d-none");

    if (result.success && result.data && result.data.length > 0) {
      renderDestinationCards(result.data);
    } else {
      console.warn("⚠️ API returned empty data. Run: node seed.js");
      errorDiv.classList.remove("d-none");
      errorText.textContent =
        "No destinations in database. Run: node seed.js in your server folder.";
      renderDestinationCards(fallbackDestinations);
    }

  } catch (error) {
    console.error("❌ Could not connect to backend:", error);
    loadingEl.classList.add("d-none");
    errorDiv.classList.remove("d-none");
    errorText.textContent =
      "Backend server not running. Showing demo data. Start with: node server.js";
    renderDestinationCards(fallbackDestinations);
  }
};

// Run on page load
loadDestinations();


// =============================================
// EDIT DESTINATION — Open Modal
// =============================================
const openEditModal = (id, name, description, image, category) => {
  document.getElementById("editId").value          = id;
  document.getElementById("editName").value        = name;
  document.getElementById("editDescription").value = description;
  document.getElementById("editImage").value       = image;
  document.getElementById("editCategory").value    = category;

  // Reset any previous alert inside the modal
  const alertEl = document.getElementById("editAlert");
  alertEl.className = "d-none";
  alertEl.textContent = "";

  bootstrap.Modal.getOrCreateInstance(document.getElementById("editModal")).show();
};

// Save button inside edit modal
document.getElementById("saveEditBtn").addEventListener("click", async () => {
  const id          = document.getElementById("editId").value;
  const name        = document.getElementById("editName").value.trim();
  const description = document.getElementById("editDescription").value.trim();
  const image       = document.getElementById("editImage").value.trim();
  const category    = document.getElementById("editCategory").value;

  if (!name || !description || !image) {
    showModalAlert("editAlert", "danger", "All fields are required.");
    return;
  }

  try {
    const res    = await fetch(`http://localhost:3000/api/destinations/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ name, description, image, category })
    });
    const result = await res.json();

    if (result.success) {
      showModalAlert("editAlert", "success", "✅ Destination updated successfully!");
      setTimeout(() => {
        bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
        loadDestinations();
      }, 900);
    } else {
      const msg = Array.isArray(result.error) ? result.error.join(", ") : result.error;
      showModalAlert("editAlert", "danger", msg);
    }

  } catch (err) {
    showModalAlert("editAlert", "danger", "Could not connect to server.");
    console.error("Edit error:", err);
  }
});


// =============================================
// DELETE DESTINATION — Bootstrap Modal replaces confirm()
// =============================================
let _pendingDeleteId   = null;
let _pendingDeleteName = null;

const openDeleteModal = (id, name) => {
  _pendingDeleteId   = id;
  _pendingDeleteName = name;
  document.getElementById("deleteConfirmText").textContent =
    `Are you sure you want to delete "${name}"? This cannot be undone.`;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("deleteModal")).show();
};

document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
  if (!_pendingDeleteId) return;

  bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();

  try {
    const res    = await fetch(`http://localhost:3000/api/destinations/${_pendingDeleteId}`, {
      method: "DELETE"
    });
    const result = await res.json();

    if (result.success) {
      loadDestinations(); // refresh grid
    } else {
      console.error("Delete failed:", result.error);
    }

  } catch (err) {
    console.error("Delete error:", err);
  }

  _pendingDeleteId = _pendingDeleteName = null;
});


// =============================================
// CONTACT FORM — POST to MongoDB
// Calls: POST /api/contact
// =============================================
const submitBtn   = document.getElementById("submitContact");
const formMessage = document.getElementById("form-message");

submitBtn.addEventListener("click", async () => {
  const name    = document.getElementById("contactName").value.trim();
  const email   = document.getElementById("contactEmail").value.trim();
  const message = document.getElementById("contactMessage").value.trim();

  // Basic frontend validation
  if (!name || !email || !message) {
    showFormMessage("alert-warning", "Please fill in all fields before submitting.");
    return;
  }

  // Loading state
  submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
  submitBtn.disabled  = true;
  formMessage.classList.add("d-none");

  try {
    const response = await fetch("http://localhost:3000/api/contact", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ name, email, message })
    });
    const result = await response.json();
    console.log("Contact form response:", result);

    if (result.success) {
      showFormMessage("alert-success", result.message);
      document.getElementById("contactName").value    = "";
      document.getElementById("contactEmail").value   = "";
      document.getElementById("contactMessage").value = "";
    } else {
      const errorMsg = Array.isArray(result.error)
        ? result.error.join(", ")
        : result.error;
      showFormMessage("alert-danger", errorMsg);
    }

  } catch (error) {
    showFormMessage(
      "alert-danger",
      "Could not connect to server. Make sure your backend is running with: node server.js"
    );
    console.error("Contact form error:", error);
  }

  // Restore button
  submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
  submitBtn.disabled  = false;
});


// =============================================
// HELPERS
// =============================================

// Inline alert inside a Bootstrap modal
function showModalAlert(elementId, type, text) {
  const el = document.getElementById(elementId);
  el.className = `alert alert-${type} py-2 small mt-2`;
  el.textContent = text;
}

// Contact form feedback banner
function showFormMessage(bsClass, text) {
  formMessage.className = `alert ${bsClass}`;
  formMessage.textContent = text;
}
