// =============================================
// FALLBACK DATA
// Used only when the backend server is unreachable.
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
// Public view — read-only, no Edit/Delete buttons.
// Management actions live exclusively in admin.html.
// =============================================
const renderDestinationCards = (destinations) => {
  const grid = document.getElementById("services-grid");
  grid.innerHTML = "";

  destinations.forEach((destination, index) => {
    const col = document.createElement("div");
    col.classList.add("col-lg-4", "col-md-6", "card-reveal", delayClasses[index % 6]);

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
        </div>
      </div>
    `;

    grid.appendChild(col);
  });
};


// =============================================
// LOAD DESTINATIONS FROM MONGODB (GET)
// Calls: GET /api/destinations
// =============================================
const loadDestinations = async () => {
  const loadingEl = document.getElementById("services-loading");
  const errorDiv  = document.getElementById("services-error");
  const errorText = document.getElementById("services-error-text");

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

loadDestinations();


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

  if (!name || !email || !message) {
    showFormMessage("alert-warning", "Please fill in all fields before submitting.");
    return;
  }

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

  submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
  submitBtn.disabled  = false;
});


// =============================================
// HELPER
// =============================================
function showFormMessage(bsClass, text) {
  formMessage.className = `alert ${bsClass}`;
  formMessage.textContent = text;
}
