// =============================================
// SIDEBAR & NAVBAR TOGGLE
// =============================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const closeBtn = document.getElementById("closeBtn");
const overlay = document.getElementById("overlay");

menuBtn.addEventListener("click", () => {
  sidebar.classList.add("active");
  overlay.classList.add("active");
});

closeBtn.addEventListener("click", () => {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
});

overlay.addEventListener("click", () => {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
});

// Close sidebar when any sidebar link is clicked
sidebar.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
  });
});


// =============================================
// LOAD DESTINATIONS FROM MONGODB (GET Request)
//
// This function fetches destination data from your
// backend API and builds the service cards dynamically.
// If the API is unreachable (e.g. server not running),
// it falls back to showing hardcoded placeholder cards
// so the website never looks completely broken.
// =============================================

// Fallback data — used ONLY if the server is not running
const fallbackDestinations = [
  {
    name: "Adventure",
    description: "Exciting outdoor activities that will thrill and inspire you.",
    image: "tent.jpg"
  },
  {
    name: "Hiking",
    description: "Explore nature trails and breathtaking mountain experiences.",
    image: "hiking.jpg"
  },
  {
    name: "Sightseeing",
    description: "Discover iconic locations and unforgettable destinations.",
    image: "tower.jpg"
  }
];

// This function takes an array of destinations and builds the cards on the page
const renderDestinationCards = (destinations) => {
  const grid = document.getElementById("services-grid");
  grid.innerHTML = ""; // clear any existing cards first

  destinations.forEach(destination => {
    const card = document.createElement("div");
    card.classList.add("destination-card");
    card.innerHTML = `
      <div
        class="card-image"
        style="background-image: url('${destination.image}')"
      ></div>
      <button class="button2">${destination.name}</button>
      <p>${destination.description}</p>
    `;
    grid.appendChild(card);
  });
};

const loadDestinations = async () => {
  const loadingText = document.getElementById("services-loading");
  const errorText = document.getElementById("services-error");

  try {
    // Send GET request to backend API
    const response = await fetch("http://localhost:3000/api/destinations");
    const result = await response.json();

    // Log to console so you can verify in DevTools (F12)
    console.log("✅ API Response:", result);

    // Hide loading text
    loadingText.classList.add("hidden");

    if (result.success && result.data && result.data.length > 0) {
      // SUCCESS — render cards from MongoDB data
      renderDestinationCards(result.data);
    } else {
      // API worked but no data in database — run seed.js
      console.warn("⚠️ API returned empty data. Run: node seed.js");
      errorText.classList.remove("hidden");
      errorText.textContent = "No destinations in database. Please run: node seed.js in your server folder.";

      // Still show fallback cards so page doesn't look empty
      renderDestinationCards(fallbackDestinations);
    }

  } catch (error) {
    // API unreachable — server is not running or wrong port
    console.error("❌ Could not connect to backend:", error);

    loadingText.classList.add("hidden");
    errorText.classList.remove("hidden");
    errorText.textContent = "⚠️ Backend server not running. Showing demo data. Start server with: node server.js";

    // Show fallback cards so the page still looks good
    renderDestinationCards(fallbackDestinations);
  }
};

// Run when page loads
loadDestinations();


// =============================================
// CONTACT FORM — SEND DATA TO MONGODB (POST Request)
//
// Collects form values, sends them to your backend,
// and shows a success or error message to the user.
// =============================================

const submitBtn = document.getElementById("submitContact");
const formMessage = document.getElementById("form-message");

submitBtn.addEventListener("click", async () => {

  // Collect values from the form
  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const message = document.getElementById("contactMessage").value.trim();

  // Frontend validation — quick check before hitting the server
  if (!name || !email || !message) {
    showFormMessage("error", "Please fill in all fields before submitting.");
    return;
  }

  // Show loading state
  submitBtn.textContent = "Sending...";
  submitBtn.disabled = true;
  formMessage.classList.add("hidden");

  try {
    // Send POST request to backend with form data as JSON
    const response = await fetch("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, message })
    });

    const result = await response.json();
    console.log("Contact form response:", result);

    if (result.success) {
      // MongoDB saved the message — show green success box
      showFormMessage("success", result.message);

      // Clear all form fields
      document.getElementById("contactName").value = "";
      document.getElementById("contactEmail").value = "";
      document.getElementById("contactMessage").value = "";

    } else {
      // Validation failed on the server side — show red error box
      const errorMsg = Array.isArray(result.error)
        ? result.error.join(", ")
        : result.error;
      showFormMessage("error", errorMsg);
    }

  } catch (error) {
    // Server not reachable
    showFormMessage("error", "Could not connect to server. Make sure your backend is running with: node server.js");
    console.error("Contact form error:", error);
  }

  // Restore button
  submitBtn.textContent = "Send Message";
  submitBtn.disabled = false;
});


// Helper: shows the feedback box with correct color
function showFormMessage(type, text) {
  formMessage.classList.remove("hidden", "success", "error");
  formMessage.classList.add(type);
  formMessage.textContent = text;
}