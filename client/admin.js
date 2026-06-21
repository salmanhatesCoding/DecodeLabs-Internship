const API = 'http://localhost:3000/api/destinations';

// =============================================
// TOAST HELPER — replaces alert()
// Shows a bottom-right Bootstrap Toast for 3.5s
// =============================================
const showToast = (type, message) => {
  const toastEl   = document.getElementById('liveToast');
  const toastBody = document.getElementById('toastBody');

  toastEl.classList.remove('toast-success', 'toast-error');
  toastEl.classList.add(type === 'success' ? 'toast-success' : 'toast-error');
  toastBody.textContent = message;

  bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 }).show();
};


// =============================================
// INLINE ALERT HELPER — form-level feedback
// Shows a Bootstrap alert inside the form card or modal
// =============================================
const showAlert = (elementId, type, message) => {
  const el = document.getElementById(elementId);
  el.className = `alert alert-${type === 'success' ? 'success' : 'danger'} py-2 small`;
  el.textContent = message;
};


// =============================================
// READ — Load all destinations into the table
// Calls: GET /api/destinations
// =============================================
const loadDestinations = async () => {
  const loadingEl    = document.getElementById('tableLoading');
  const tableWrapper = document.getElementById('tableWrapper');
  const tbody        = document.getElementById('tableBody');

  // Reset to loading state
  loadingEl.innerHTML = `
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
    <p class="mt-2 text-muted small">Loading destinations from MongoDB...</p>
  `;
  loadingEl.classList.remove('d-none');
  tableWrapper.classList.add('d-none');

  try {
    const res    = await fetch(API);
    const result = await res.json();

    loadingEl.classList.add('d-none');

    if (result.success && result.data.length > 0) {
      tableWrapper.classList.remove('d-none');
      tbody.innerHTML = '';

      result.data.forEach((dest, index) => {
        const row = document.createElement('tr');

        // Store all data in dataset — used by event delegation below
        row.dataset.id          = dest._id;
        row.dataset.name        = dest.name;
        row.dataset.description = dest.description;
        row.dataset.image       = dest.image;
        row.dataset.category    = dest.category;

        row.innerHTML = `
          <td class="text-muted">${index + 1}</td>
          <td><strong>${dest.name}</strong></td>
          <td>
            <span class="badge bg-primary text-uppercase">
              ${dest.category}
            </span>
          </td>
          <td class="text-muted">${dest.description.substring(0, 55)}…</td>
          <td><code class="small text-muted">${dest.image}</code></td>
          <td>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-primary btn-sm fw-medium"
                      data-action="edit">
                <i class="bi bi-pencil me-1"></i>Edit
              </button>
              <button class="btn btn-outline-danger btn-sm fw-medium"
                      data-action="delete">
                <i class="bi bi-trash3 me-1"></i>Delete
              </button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });

    } else {
      loadingEl.classList.remove('d-none');
      loadingEl.innerHTML =
        '<p class="text-muted text-center py-3">No destinations found. Add one using the form above.</p>';
    }

  } catch (err) {
    loadingEl.classList.remove('d-none');
    loadingEl.innerHTML = `
      <div class="alert alert-danger small">
        <i class="bi bi-exclamation-triangle me-2"></i>
        Could not connect to server. Make sure the backend is running:
        <code>node server.js</code>
      </div>
    `;
    console.error('Load error:', err);
  }
};


// =============================================
// EVENT DELEGATION — table Edit / Delete buttons
// Set up once; survives table re-renders.
// =============================================
document.getElementById('tableBody').addEventListener('click', (e) => {
  const editBtn   = e.target.closest('[data-action="edit"]');
  const deleteBtn = e.target.closest('[data-action="delete"]');
  const row       = e.target.closest('tr[data-id]');

  if (!row) return;

  if (editBtn) {
    openEditModal(
      row.dataset.id,
      row.dataset.name,
      row.dataset.description,
      row.dataset.image,
      row.dataset.category
    );
  }

  if (deleteBtn) {
    openDeleteModal(row.dataset.id, row.dataset.name);
  }
});


// =============================================
// CREATE — Add a new destination
// Calls: POST /api/destinations
// =============================================
document.getElementById('addBtn').addEventListener('click', async () => {
  const name        = document.getElementById('addName').value.trim();
  const description = document.getElementById('addDescription').value.trim();
  const image       = document.getElementById('addImage').value.trim();
  const category    = document.getElementById('addCategory').value;
  const alertEl     = document.getElementById('addAlert');

  if (!name || !description || !image) {
    showAlert('addAlert', 'error', 'Please fill in all fields.');
    return;
  }

  try {
    const res    = await fetch(API, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, description, image, category })
    });
    const result = await res.json();

    if (result.success) {
      alertEl.classList.add('d-none');
      showToast('success', '✅ ' + result.message);
      document.getElementById('addName').value        = '';
      document.getElementById('addDescription').value = '';
      document.getElementById('addImage').value       = '';
      loadDestinations();
    } else {
      const msg = Array.isArray(result.error) ? result.error.join(', ') : result.error;
      showAlert('addAlert', 'error', msg);
    }

  } catch (err) {
    showAlert('addAlert', 'error', 'Could not connect to server.');
    console.error('Add error:', err);
  }
});


// =============================================
// DELETE — Bootstrap Modal replaces confirm()
// Calls: DELETE /api/destinations/:id
// =============================================
let _deleteId   = null;
let _deleteName = null;

const openDeleteModal = (id, name) => {
  _deleteId   = id;
  _deleteName = name;
  document.getElementById('deleteConfirmText').textContent =
    `Are you sure you want to delete "${name}"? This cannot be undone.`;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteModal')).show();
};

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
  if (!_deleteId) return;

  bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();

  try {
    const res    = await fetch(`${API}/${_deleteId}`, { method: 'DELETE' });
    const result = await res.json();

    if (result.success) {
      showToast('success', '✅ ' + result.message);
      loadDestinations();
    } else {
      showToast('error', '❌ ' + result.error);
    }

  } catch (err) {
    showToast('error', 'Could not connect to server.');
    console.error('Delete error:', err);
  }

  _deleteId = _deleteName = null;
});


// =============================================
// UPDATE — Open edit modal with current values
// =============================================
const openEditModal = (id, name, description, image, category) => {
  document.getElementById('editId').value          = id;
  document.getElementById('editName').value        = name;
  document.getElementById('editDescription').value = description;
  document.getElementById('editImage').value       = image;
  document.getElementById('editCategory').value    = category;

  // Reset any previous alert inside the modal
  const alertEl = document.getElementById('editAlert');
  alertEl.className   = 'd-none';
  alertEl.textContent = '';

  bootstrap.Modal.getOrCreateInstance(document.getElementById('editModal')).show();
};


// =============================================
// UPDATE — Save edited destination
// Calls: PUT /api/destinations/:id
// =============================================
document.getElementById('saveEditBtn').addEventListener('click', async () => {
  const id          = document.getElementById('editId').value;
  const name        = document.getElementById('editName').value.trim();
  const description = document.getElementById('editDescription').value.trim();
  const image       = document.getElementById('editImage').value.trim();
  const category    = document.getElementById('editCategory').value;

  if (!name || !description || !image) {
    showAlert('editAlert', 'error', 'All fields are required.');
    return;
  }

  try {
    const res    = await fetch(`${API}/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, description, image, category })
    });
    const result = await res.json();

    if (result.success) {
      showAlert('editAlert', 'success', '✅ ' + result.message);
      setTimeout(() => {
        bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
        loadDestinations();
      }, 900);
    } else {
      const msg = Array.isArray(result.error) ? result.error.join(', ') : result.error;
      showAlert('editAlert', 'error', msg);
    }

  } catch (err) {
    showAlert('editAlert', 'error', 'Could not connect to server.');
    console.error('Update error:', err);
  }
});


// =============================================
// READ MESSAGES — Load all contact submissions
// Calls: GET /api/contact/messages
// Read-only view — no backend DELETE exists for messages.
// =============================================
const loadMessages = async () => {
  const loadingEl      = document.getElementById('messagesLoading');
  const messagesWrapper = document.getElementById('messagesWrapper');
  const tbody          = document.getElementById('messagesBody');

  // Reset to loading state
  loadingEl.innerHTML = `
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
    <p class="mt-2 text-muted small">Loading messages from MongoDB...</p>
  `;
  loadingEl.classList.remove('d-none');
  messagesWrapper.classList.add('d-none');

  try {
    const res    = await fetch('http://localhost:3000/api/contact/messages');
    const result = await res.json();

    loadingEl.classList.add('d-none');

    if (result.success && result.data.length > 0) {
      messagesWrapper.classList.remove('d-none');
      tbody.innerHTML = '';

      result.data.forEach((msg, index) => {
        const submitted = new Date(msg.createdAt).toLocaleString('en-US', {
          year:   'numeric',
          month:  'short',
          day:    'numeric',
          hour:   '2-digit',
          minute: '2-digit'
        });

        const row = document.createElement('tr');
        row.innerHTML = `
          <td class="text-muted">${index + 1}</td>
          <td><strong>${msg.name}</strong></td>
          <td><a href="mailto:${msg.email}" class="text-primary">${msg.email}</a></td>
          <td class="text-muted" style="max-width:320px;white-space:pre-wrap">${msg.message}</td>
          <td class="text-muted small text-nowrap">${submitted}</td>
        `;
        tbody.appendChild(row);
      });

    } else {
      loadingEl.classList.remove('d-none');
      loadingEl.innerHTML =
        '<p class="text-muted text-center py-3">No messages yet. Submissions from the contact form will appear here.</p>';
    }

  } catch (err) {
    loadingEl.classList.remove('d-none');
    loadingEl.innerHTML = `
      <div class="alert alert-danger small">
        <i class="bi bi-exclamation-triangle me-2"></i>
        Could not load messages. Make sure the backend is running:
        <code>node server.js</code>
      </div>
    `;
    console.error('Messages load error:', err);
  }
};


// Load both tables on page open
loadDestinations();
loadMessages();
