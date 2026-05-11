# 🧠 Synapse: The Agentic Browser Playground

Synapse is an interactive, real-time playground for autonomous browser agents. Built on top of `browser-use`, it provides a unified "Playground" experience where you can monitor, interact with, and orchestrate AI agents as they navigate the web.

![Synapse UI](https://github.com/placeholder-for-screenshot.png)

## 🚀 Key Features

- **Unified Viewport**: See exactly what the agent sees in a high-performance, real-time browser stream.
- **Human-in-the-Loop**: Click and interact with the browser session while the agent is running.
- **Smart Reasoning**: Translated, human-readable action logs (No more Pydantic gibberish!).
- **Master Strategy**: Forced planning phase before task execution.
- **Multi-Model Support**: Seamlessly switch between local Ollama models (Qwen, Llama) and cloud models (Gemini).
- **Session Archiving**: Automatically saves successful agent runs for demo replay.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, Socket.io
- **Backend**: FastAPI, Python 3.10+, Browser-use 0.12.6
- **Models**: Optimized for Ollama (Qwen2.5) and Google Gemini.

## 📦 Installation

### 1. Clone the Repo
```bash
git clone https://github.com/YOUR_USERNAME/synapse-playground.git
cd synapse-playground
```

### 2. Setup Environment
```bash
# Run the automated setup script
chmod +x setup.sh
./setup.sh
```

### 3. Configure API Keys (Optional)
Create a `.env` file in the root directory:
```env
GOOGLE_API_KEY=your_key_here
```

## 🏃 Running the Project

Launch both the backend and frontend with a single command:
```bash
./run.sh
```
Access the dashboard at `http://localhost:5173`.

## 🤝 Contributing

We welcome contributions! Whether it's fixing bugs, adding new model support, or improving the UI aesthetics:

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ by the Synapse Community.
