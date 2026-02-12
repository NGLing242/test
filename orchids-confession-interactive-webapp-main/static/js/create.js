// ── Create page logic ──────────────────────────────────────────

let messageCount = 1;
const MAX_MESSAGES = 5;

function addMessage() {
    if (messageCount >= MAX_MESSAGES) return;
    messageCount++;
    const container = document.getElementById('messagesContainer');
    const row = document.createElement('div');
    row.className = 'message-input-row';
    row.innerHTML = `
        <input type="text" name="messages[]" placeholder="Message ${messageCount}…">
        <button type="button" class="btn-remove-msg" onclick="removeMessage(this)" title="Supprimer">×</button>
    `;
    container.appendChild(row);
    row.querySelector('input').focus();
    if (messageCount >= MAX_MESSAGES) {
        document.getElementById('addMessageBtn').style.display = 'none';
    }
}

function removeMessage(btn) {
    const row = btn.parentElement;
    row.remove();
    messageCount--;
    document.getElementById('addMessageBtn').style.display = '';
    // Renumber placeholders
    document.querySelectorAll('#messagesContainer .message-input-row input').forEach((inp, i) => {
        inp.placeholder = `Message ${i + 1}…`;
    });
}

// Image upload
const imageInput = document.getElementById('imageInput');
const uploadArea = document.getElementById('uploadArea');
const previewGrid = document.getElementById('previewGrid');
let selectedFiles = [];

if (uploadArea) {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });
}

if (imageInput) {
    imageInput.addEventListener('change', () => {
        handleFiles(imageInput.files);
    });
}

function handleFiles(files) {
    for (const file of files) {
        if (file.type.startsWith('image/') && selectedFiles.length < 6) {
            selectedFiles.push(file);
            addPreview(file);
        }
    }
    updateFileInput();
}

function addPreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const div = document.createElement('div');
        div.className = 'preview-item';
        const idx = selectedFiles.indexOf(file);
        div.innerHTML = `
            <img src="${e.target.result}" alt="">
            <button type="button" class="preview-remove" onclick="removeImage(${idx})">×</button>
        `;
        previewGrid.appendChild(div);
    };
    reader.readAsDataURL(file);
}

function removeImage(idx) {
    selectedFiles.splice(idx, 1);
    renderPreviews();
    updateFileInput();
}

function renderPreviews() {
    previewGrid.innerHTML = '';
    selectedFiles.forEach((file, i) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const div = document.createElement('div');
            div.className = 'preview-item';
            div.innerHTML = `
                <img src="${e.target.result}" alt="">
                <button type="button" class="preview-remove" onclick="removeImage(${i})">×</button>
            `;
            previewGrid.appendChild(div);
        };
        reader.readAsDataURL(file);
    });
}

function updateFileInput() {
    const dt = new DataTransfer();
    selectedFiles.forEach(f => dt.items.add(f));
    imageInput.files = dt.files;
}

// Form submission
document.getElementById('confessionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span>Création en cours…</span>';
    btn.disabled = true;

    const formData = new FormData(form);

    try {
        const res = await fetch('/api/confessions', { method: 'POST', body: formData });
        const data = await res.json();

        if (data.success) {
            const link = window.location.origin + data.url;
            document.getElementById('confessionLink').value = link;
            document.getElementById('viewConfessionBtn').href = data.url;
            document.getElementById('dashboardBtn').href = `/dashboard/${data.id}`;
            document.getElementById('successModal').classList.add('active');
        } else {
            alert('Une erreur est survenue. Réessaie !');
        }
    } catch (err) {
        alert('Erreur de connexion. Réessaie !');
    }

    btn.innerHTML = originalText;
    btn.disabled = false;
});

function copyLink() {
    const input = document.getElementById('confessionLink');
    navigator.clipboard.writeText(input.value).then(() => {
        const btn = document.getElementById('copyBtn');
        btn.textContent = 'Copié !';
        setTimeout(() => btn.textContent = 'Copier', 2000);
    });
}
