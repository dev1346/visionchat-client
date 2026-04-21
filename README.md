# VisionChat - Ollama Edition (Python Backend)

Dieses Projekt nutzt ein Python-Backend, um mit einem lokalen Ollama-Server zu kommunizieren.

## 1. Voraussetzungen

- **Python 3.10+**
- **Ollama** (installiert und laufend auf `localhost:11434`)
- Das Modell **`gemma4:e4b`** (oder ein anderes Vision-fähiges Modell wie `llava`) muss in Ollama geladen sein:
  ```bash
  ollama pull gemma2 # Oder dein spezifisches Modell
  ```

## 2. Installation (Lokal)

1. **Abhängigkeiten installieren:**
   Wir empfehlen **uv**:
   ```bash
   uv pip install -r pyproject.toml
   # ODER klassisch via pip:
   pip install fastapi uvicorn httpx python-multipart
   ```

2. **Backend starten:**
   ```bash
   python main.py
   ```

3. **Frontend öffnen:**
   Die App ist nun unter [http://localhost:3000](http://localhost:3000) erreichbar.

## 3. Architektur

- **Backend:** FastAPI (Python) – fungiert als Proxy für den Ollama-Server.
- **Frontend:** Vanilla HTML5, CSS3 und JavaScript.
- **AI:** Lokales Modell via Ollama.

### Hinweis zu Vision-Modellen
Stelle sicher, dass das gewählte Modell in Ollama Bilddaten verarbeiten kann. Standard-Gemma Modelle sind oft textbasiert. `llava` ist eine gute Alternative für Bildanalyse.
