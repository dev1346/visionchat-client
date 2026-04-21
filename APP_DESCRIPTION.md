# VisionChat - AI-Powered Image Analysis & Chat

VisionChat is a modern, responsive web application that allows users to upload images, get automated detailed descriptions using local AI (Ollama), and engage in a conversational chat about the image content. It features a clean, Apple-inspired UI with dark/light mode support.

## 🚀 Key Functionalities

### 1. Multi-Modal Image Input
- **Dedicated Drop Zone:** A clear, dashed area where users can drag and drop image files.
- **Direct Upload:** "From Computer" button to browse local files.
- **Camera Capture:** Integrated camera support for mobile and desktop, allowing users to take photos directly.
- **Image URL:** Option to fetch images from a public web link.

### 2. AI Analysis & Conversation
- **Instant Analysis:** Once an image is provided, the app automatically triggers a detailed visual analysis using a specified vision model.
- **Follow-up Chat:** A dedicated chat interface allows users to ask specific questions about the image (e.g., "What color is the car?", "Read the text on the sign").
- **Streaming-like Feedback:** Progress indicators and system messages keep the user informed during AI processing.

### 3. Dynamic Configuration
- **Server Settings:** Users can configure the Ollama Server URL, Model Name, and optional API keys through a built-in settings menu.
- **Persistence:** All settings and UI preferences (Theme) are saved in the browser's `localStorage`.

### 4. User Experience (UX) Features
- **Responsive Design:** Optimized for both desktop and mobile devices.
- **Theme Support:** Toggle between Light and Dark modes.
- **Markdown Support:** AI responses are rendered as formatted Markdown for better readability.
- **Message Copy:** Each chat bubble has a "Copy" icon to quickly copy text to the clipboard.
- **Session Management:** Options to clear the chat history or perform a hard reset (wipes all settings).

---

## 🎨 UI/UX Design & Visual Identity

### 1. General Aesthetic
- **Apple-Inspired Design:** The app uses a clean, minimal aesthetic with high-quality system typography, rounded corners (24px for cards, 18px for bubbles), and subtle shadows.
- **Color Palette:**
    - **Light Mode:** Soft whites (#ffffff) and light grays (#f5f5f7), with jet black (#000000) for primary text.
    - **Dark Mode:** Deep blacks (#000000) and charcoal grays (#1c1c1e), with white text.
    - **Accent Color:** A "true black/white" accent strategy that adapts to the current theme.

### 2. Layout & State Transitions
- **The Landing Page (Image Selection):**
    - A centered **Upload Card** with high visual priority.
    - **Iconography:** Uses Lucide Icons (styled with 24px-64px containers) to guide the eye.
    - **The Drop Zone:** A secondary visual area within the card with dashed borders (`2px dashed var(--border)`). It highlights with a subtle blue/gray glow on hover/drag.
    - **Action Buttons:** A vertical/grid stack of buttons with clear hierarchy: "Primary" for local upload, "Secondary" for Camera/URL.

- **The Chat Interface:**
    - **Two-Column/Split Layout:** On the left (or top on mobile), the permanent **Image Preview** remains visible as context. On the right (or bottom), the **Chat Window** flows vertically.
    - **Message Bubbles:**
        - **AI Messages:** Left-aligned, light gray/dark gray background, using standard font weight.
        - **User Messages:** Right-aligned, solid black (light mode) or solid white (dark mode) background with inverted text color.
    - **Interactive Elements:**
        - **Copy Button:** A small, transparent button in the top-right of every message bubble. It scales on hover and provides "checkmark" feedback upon click.

### 3. Feedback & Micro-interactions
- **Loading States:** Uses a "Thinking..." or "Analyzing..." message with a subtle pulsing/loading class to manage user expectations during API latency.
- **Error Toasts:** A red toast notification slide-ins from the bottom center for issues like connection failures or camera errors. It automatically disappears after 4 seconds.
- **Modals (Settings & Camera):** Full-screen overlays with a blur effect (`backdrop-filter: blur(10px)`) that focus the user's attention on the specific task.

---

## 📂 Project Structure

### Backend: `main.py`
- **Framework:** FastAPI (Python).
- **Functionality:**
    - Serves the frontend static files.
    - Path `/api/analyze`: Proxies requests to Ollama's `/api/generate` endpoint for initial vision analysis.
    - Path `/api/chat`: Proxies requests to Ollama's `/api/chat` endpoint, maintaining context and chat history.
    - Handles Base64 image data transmission.
    - Robust error handling for connection timeouts and Ollama-specific errors.
- **Tech Stack:** `fastapi`, `httpx`, `pydantic`, `uvicorn`.

### Frontend: `static/`
#### `index.html`
- Defines the application skeleton, modals, and container structures.
- Uses `lucide-icons` for a modern iconography set.
- Includes a dedicated `drop-area` for drag-and-drop interactions.

#### `style.css`
- Modern, CSS-variable-driven styling for consistent theming.
- **Key Sections:**
    - Root variables for Light/Dark mode.
    - Custom scrollbar styling.
    - Layout definitions for the chat interface and image selection cards.
    - Mobile-first media queries for responsive behavior.
    - High-quality transitions and hover effects.

#### `script.js`
- Core application logic in Vanilla JavaScript.
- **Key Modules:**
    - **State Management:** Handles `currentImageBase64`, `currentChatHistory`, and settings.
    - **Image Processing:** Converts file/camera/URL inputs into Base64 format for the backend.
    - **Camera Logic:** Robust implementation with fallbacks for different browsers and security contexts (e.g., iframe permissions).
    - **API Interactions:** Async/Await logic for communicating with the FastAPI backend.
    - **UI Rendering:** Dynamic message creation, Markdown parsing (via `marked.js`), and Lucide icon initialization.

---

## 🛠 Tech Stack & Deployment

- **Architecture:** Client-Only (Zero Backend). The application runs entirely in the user's browser.
- **Coding Languages:** 
    - HTML5
    - CSS3 (Vanilla)
    - JavaScript (ES6+ Vanilla)
- **Deployment:** Static file serving.
- **AI Inference:** [Ollama](https://ollama.com/) (Must be configured with `OLLAMA_ORIGINS="*"`).
- **Dependencies (via CDN):**
    - `marked.js` (Markdown parsing)
    - `lucide-icons` (Iconography)
- **Networking:**
    - Direct browser-to-Ollama communication.
    - Uses Browser `fetch` API.
    - Persistent settings stored in `localStorage`.

## 📝 Generation Instructions (for Agentic Coding Systems)
To recreate this app, focus on the **Base64 image transmission** between the client and server. The client should maintain the `history` as an array of objects `[{role: "user", content: "..."}, {role: "assistant", content: "..."}]` and always send the current image along with the prompt to the `/api/chat` endpoint to ensure the LLM has visual context for every turn. Verify camera permissions and use `navigator.mediaDevices.getUserMedia` with fallbacks for mobile environments.
