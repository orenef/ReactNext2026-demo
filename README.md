# 💰 The UI Heist // Control Room

A stunning, theme-inspired demonstration of **Self-Healing UI** and real-time telemetry triage powered by **Chrome's Native Built-in AI (Prompt API)**. Inspired by *"La Casa de Papel"* (Money Heist), this app acts as "The Professor's" command center, using on-device LLMs to intercept failures, bypass security blockades, and diagnose system crashes in real time.

For details on the underlying browser capabilities, see the [Chrome Prompt API Documentation](https://developer.chrome.com/docs/ai/prompt-api).

---

## 🚀 How to Run the Demo

To run the application locally, you will need to start both the **Frontend (Vite)** and the **Telemetry Server (Express)**.

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed. 

To use the Prompt API, you must run a compatible version of **Chrome (Version 127+)** with the following flags enabled:
1. Open `chrome://flags` in your browser.
2. Search for and enable **Prompt API for Gemini Nano**.
3. Search for and enable **Optimization Guide On-Device Model** (set it to `Enabled BypassPrefCheck` or similar).
4. Relaunch Chrome and wait for the model to download (you can check download progress under `chrome://components` - look for *Optimization Guide On-Device Model*).

### 2. Installation
Install the project dependencies:
```bash
npm install
```

### 3. Start the Backend Telemetry Server
The backend simulates vault status updates, telemetry logs, and CCTV network issues:
```bash
npm run server
```
*The server will run on `http://localhost:5000`.*

### 4. Start the Frontend Dev Server
In a separate terminal window, start the React application:
```bash
npm run dev
```
*Open `http://localhost:5173` (or the address printed in your terminal) to access the control room.*

---

## 🎭 What the Demo Presents

The Control Room showcases three interactive heist-themed scenarios where client-side local AI intervenes to heal and triage system failures:

### ⚙️ Scenario 1: Printing Sabotage & Self-Healing UI
*   **The Problem:** Triggering a simulated memory corruption payload (`auto-corrupt`) crashes the printing press component with a null rendering error.
*   **The AI Rescue:** A custom React **Resilient Error Boundary** intercepts the crash, notifies "The Professor", and uses the local Chrome Prompt API to display diagnostic status. Once the server's telemetry returns to optimal status, the boundary auto-recovers the component seamlessly.

### 🛡️ Scenario 2: Vault Network Blockade & Smart Cooldowns
*   **The Problem:** Triggering security barricades returns simulated HTTP `403 Forbidden`, `429 Too Many Requests`, or `503 Service Unavailable` on the vault access routes, blocking the CCTV surveillance feed.
*   **The AI Rescue:** When **Self-Healing Mode** is active, the app intercepts the connection errors. The Prompt API reads the error signature and dynamically determines a smart retry backoff cooldown (respecting the server's `retry-after` header), automatically successfully re-establishing the feed once the cooldown finishes.

### 📟 Scenario 3: Real-Time Telemetry Log Triage
*   **The Problem:** Stream live Server-Sent Events (SSE) from the Bank of Spain telecom router and trigger major exceptions like biometric hash mismatches or Gold Reserve database blockades.
*   **The AI Rescue:** Clicking triage freezes the live telemetry stream. The Prompt API processes the stack trace and log history to instantly synthesize a detailed **Intel Report** consisting of:
    1.  A concise **incident summary**.
    2.  The **technical root cause**.
    3.  An **ELI5 (Explain Like I'm 5) analogy** translating complex systems logs into simple terms.
    4.  An automatic translation of the summary into Spanish.
