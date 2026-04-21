const uploadBtn = document.getElementById('upload-btn');
const fileInput = document.getElementById('file-input');
const cameraBtn = document.getElementById('camera-btn');
const urlToggleBtn = document.getElementById('url-toggle-btn');
const urlInputContainer = document.getElementById('url-input-container');
const urlForm = document.getElementById('url-form');
const imageUrlInput = document.getElementById('image-url');

const selectionContainer = document.getElementById('image-selection');
const chatInterface = document.getElementById('chat-interface');
const previewImg = document.getElementById('preview-img');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const newChatBtn = document.getElementById('new-chat-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const settingsBtn = document.getElementById('settings-btn');
const toast = document.getElementById('error-toast');

const settingsModal = document.getElementById('settings-modal');
const cameraModal = document.getElementById('camera-modal');
const closeModals = document.querySelectorAll('.close-modal');
const saveSettingsBtn = document.getElementById('save-settings');
const hardResetBtn = document.getElementById('hard-reset-btn');
const clearChatBtn = document.getElementById('clear-chat-btn');

const cameraVideo = document.getElementById('camera-video');
const cameraCanvas = document.getElementById('camera-canvas');
const captureBtn = document.getElementById('capture-btn');

let currentImageBase64 = null;
let currentChatHistory = [];
let cameraStream = null;

// Default Settings
const config = {
    ollamaUrl: localStorage.getItem('ollamaUrl') || 'http://localhost:11434',
    modelName: localStorage.getItem('modelName') || 'gemma4:e4b',
    apiKey: localStorage.getItem('apiKey') || '',
    theme: localStorage.getItem('theme') || 'light'
};

// Initialize Settings Inputs
document.getElementById('setting-ollama-url').value = config.ollamaUrl;
document.getElementById('setting-model-name').value = config.modelName;
document.getElementById('setting-api-key').value = config.apiKey;

// Initialize Lucide Icons
lucide.createIcons();

// Theme Initialization
if (config.theme === 'dark') {
    document.body.classList.add('dark');
}
updateThemeIcon();

// Theme Toggle
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    config.theme = isDark ? 'dark' : 'light';
    localStorage.setItem('theme', config.theme);
    updateThemeIcon();
});

function updateThemeIcon() {
    const isDark = document.body.classList.contains('dark');
    themeToggleBtn.innerHTML = isDark ? '<i data-lucide="moon"></i>' : '<i data-lucide="sun"></i>';
    lucide.createIcons();
}

// Settings Modal
settingsBtn.addEventListener('click', () => settingsModal.classList.remove('hidden'));
saveSettingsBtn.addEventListener('click', () => {
    config.ollamaUrl = document.getElementById('setting-ollama-url').value.trim() || 'http://localhost:11434';
    config.modelName = document.getElementById('setting-model-name').value.trim() || 'gemma4:e4b';
    config.apiKey = document.getElementById('setting-api-key').value.trim();
    
    // Normalize URL
    if (config.ollamaUrl.endsWith('/')) {
        config.ollamaUrl = config.ollamaUrl.slice(0, -1);
    }
    
    localStorage.setItem('ollamaUrl', config.ollamaUrl);
    localStorage.setItem('modelName', config.modelName);
    localStorage.setItem('apiKey', config.apiKey);
    
    settingsModal.classList.add('hidden');
});

// Clear Chat Action
clearChatBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete all messages in this session?')) {
        currentChatHistory = [];
        chatMessages.innerHTML = '';
        appendMessage('system', 'Chat history cleared.');
        setTimeout(removeLoadingMessages, 2000);
    }
});

// Hard Reset Action
hardResetBtn.addEventListener('click', () => {
    if (confirm('This will wipe ALL settings (Server URL, Key) and the current chat. Continue?')) {
        localStorage.clear();
        window.location.reload();
    }
});

// Close Modals
closeModals.forEach(btn => btn.addEventListener('click', closeAllModals));
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) closeAllModals();
});

function closeAllModals() {
    settingsModal.classList.add('hidden');
    cameraModal.classList.add('hidden');
    stopCamera();
}

// URL Toggle
urlToggleBtn.addEventListener('click', () => urlInputContainer.classList.toggle('hidden'));

// URL Form Submission
urlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = imageUrlInput.value.trim();
    if (!url) return;

    try {
        appendMessage('system', 'Loading image from URL...', true);
        const response = await fetch(url);
        const blob = await response.blob();
        if (!blob.type.startsWith('image/')) throw new Error('Not a valid image at this URL.');
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Data = event.target.result.split(',')[1];
            currentImageBase64 = base64Data;
            previewImg.src = event.target.result;
            selectionContainer.classList.add('hidden');
            chatInterface.classList.remove('hidden');
            removeLoadingMessages();
            startAnalysis(base64Data);
        };
        reader.readAsDataURL(blob);
    } catch (err) {
        removeLoadingMessages();
        showError('Error: ' + err.message);
    }
});

// Camera
cameraBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showError('Camera API not supported in this browser. Use HTTPS and a modern browser.');
        return;
    }

    cameraModal.classList.remove('hidden');
    
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });
    } catch (err) {
        console.warn('Environment camera failed, trying default:', err);
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (err2) {
            console.error('Camera Error:', err2);
            let msg = 'Camera access denied or unavailable.';
            if (err2.name === 'NotAllowedError') msg = 'Camera permission denied. Please enable it in browser settings.';
            if (err2.name === 'NotFoundError') msg = 'No camera found on this device.';
            if (window.self !== window.top) msg += ' (Try opening the app in a new tab if you are in a preview window)';
            
            showError(msg);
            cameraModal.classList.add('hidden');
            return;
        }
    }
    
    cameraVideo.srcObject = cameraStream;
});

captureBtn.addEventListener('click', () => {
    const context = cameraCanvas.getContext('2d');
    cameraCanvas.width = cameraVideo.videoWidth;
    cameraCanvas.height = cameraVideo.videoHeight;
    context.drawImage(cameraVideo, 0, 0, cameraCanvas.width, cameraCanvas.height);
    
    const base64 = cameraCanvas.toDataURL('image/jpeg').split(',')[1];
    currentImageBase64 = base64;
    previewImg.src = cameraCanvas.toDataURL('image/jpeg');
    selectionContainer.classList.add('hidden');
    chatInterface.classList.remove('hidden');
    closeAllModals();
    startAnalysis(base64);
});

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
}

const dropArea = document.getElementById('drop-area');

// Drag and Drop Handling
if (dropArea) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.classList.add('drag-over');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, () => {
            dropArea.classList.remove('drag-over');
        }, false);
    });

    dropArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files[0]) {
            handleFile(files[0]);
        }
    }, false);

    // Make the drop area clickable to upload
    dropArea.addEventListener('click', () => fileInput.click());
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

window.addEventListener('dragover', (e) => {
    e.preventDefault();
}, false);

if (uploadBtn) {
    uploadBtn.addEventListener('click', () => fileInput.click());
}

if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        handleFile(file);
    });
}

async function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
        showError('Please select a valid image file.');
        return;
    }
    const reader = new FileReader();
    reader.onload = async (event) => {
        const base64Data = event.target.result.split(',')[1];
        currentImageBase64 = base64Data;
        previewImg.src = event.target.result;
        selectionContainer.classList.add('hidden');
        chatInterface.classList.remove('hidden');
        await startAnalysis(base64Data);
    };
    reader.readAsDataURL(file);
}

// Client-Only logic for direct Ollama API calls

async function startAnalysis(base64) {
    appendMessage('ai', 'Analyzing image...', true);
    
    try {
        const headers = { 'Content-Type': 'application/json' };
        if (config.apiKey) headers['Authorization'] = `Bearer ${config.apiKey}`;

        const response = await fetch(`${config.ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
                model: config.modelName,
                prompt: 'Describe this image in detail.',
                stream: false,
                images: [base64]
            })
        });
        
        if (!response.ok) {
            const errData = await response.text();
            throw new Error(`Ollama Error: ${errData || response.statusText}`);
        }
        
        const data = await response.json();
        removeLoadingMessages();
        appendMessage('ai', data.response);
        currentChatHistory.push({ role: 'assistant', content: data.response });
    } catch (err) {
        removeLoadingMessages();
        showError('Direct API Error: ' + err.message + '. Ensure Ollama is configured with OLLAMA_ORIGINS="*"');
    }
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = chatInput.value.trim();
    if (!prompt || sendBtn.disabled) return;

    chatInput.value = '';
    appendMessage('user', prompt);
    appendMessage('ai', 'Thinking...', true);
    
    // Construct history for Ollama chat API
    const messages = currentChatHistory.map(h => ({ role: h.role, content: h.content }));
    const userMsg = { role: 'user', content: prompt };
    if (currentImageBase64) {
        userMsg.images = [currentImageBase64];
    }
    messages.push(userMsg);

    try {
        const headers = { 'Content-Type': 'application/json' };
        if (config.apiKey) headers['Authorization'] = `Bearer ${config.apiKey}`;

        const response = await fetch(`${config.ollamaUrl}/api/chat`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
                model: config.modelName,
                messages: messages,
                stream: false
            })
        });
        
        if (!response.ok) {
            const errData = await response.text();
            throw new Error(`Ollama Error: ${errData || response.statusText}`);
        }
        
        const data = await response.json();
        const content = data.message ? data.message.content : (data.response || '');
        
        removeLoadingMessages();
        appendMessage('ai', content);
        currentChatHistory.push({ role: 'user', content: prompt });
        currentChatHistory.push({ role: 'assistant', content: content });
    } catch (err) {
        removeLoadingMessages();
        showError('Direct API Error: ' + err.message);
    }
});

newChatBtn.addEventListener('click', () => {
    currentImageBase64 = null;
    currentChatHistory = [];
    chatMessages.innerHTML = '';
    selectionContainer.classList.remove('hidden');
    chatInterface.classList.add('hidden');
    fileInput.value = '';
    imageUrlInput.value = '';
});

function appendMessage(role, text, isLoading = false) {
    const div = document.createElement('div');
    div.className = `message ${role} ${isLoading ? 'loading' : ''}`;
    
    const textDiv = document.createElement('div');
    textDiv.className = 'text-content';
    if (role === 'ai' && !isLoading) {
        textDiv.innerHTML = marked.parse(text);
    } else {
        textDiv.textContent = text;
    }
    div.appendChild(textDiv);

    if (!isLoading && role !== 'system') {
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.title = 'Copy to clipboard';
        copyBtn.innerHTML = '<i data-lucide="copy"></i>';
        copyBtn.onclick = (e) => {
            e.stopPropagation();
            navigator.clipboard.writeText(text).then(() => {
                copyBtn.innerHTML = '<i data-lucide="check"></i>';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i data-lucide="copy"></i>';
                    lucide.createIcons();
                }, 2000);
                lucide.createIcons();
            }).catch(err => showError('Could not copy text'));
        };
        div.appendChild(copyBtn);
    }

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    lucide.createIcons();
}

function removeLoadingMessages() {
    document.querySelectorAll('.message.loading').forEach(l => l.remove());
    document.querySelectorAll('.message.system').forEach(l => l.remove());
}

function showError(msg) {
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 5000);
}
