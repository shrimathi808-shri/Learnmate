# 🎓 LearnMate – LLM-Powered AI Learning Assistant

> **HOMINGO HACK DAYS Project**  
> A full-stack, Gemini-powered personal AI learning platform for college and engineering students, integrating all four teammates' contributions with a FastAPI backend, SQLite persistence, and a React + Tailwind frontend.

---

## 🤖 AI Tools, Models & Architecture

- **AI Platform / Tool:** **Google Gemini API** via [Google AI Studio](https://aistudio.google.com/) using the official **`google-genai`** Python SDK inside a modular provider engine (`llm_service.py`, `tutor.py`, `quiz.py`).
- **LLM Models Used:**
  - **Primary Model:** `gemini-3.5-flash-lite` (configured via `GEMINI_MODEL` in `.env`) — fast, low-latency responses for tutoring, structured lessons, quiz generation, answer grading, and revision recommendations.
  - **Automatic Transient Fallback Models:** When Google returns a temporary high-demand (`503`) or rate-limit (`429`) error, `GeminiLLMProvider` in `llm_service.py` automatically falls back across:
    - `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.8-flash` → `gemini-3.6-flash`
- **AI Capabilities:**
  - Multi-turn **AI Tutor Chat** (`/tutor`) with beginner-friendly explanations, step-by-step derivations, engineering examples, and **"Explain Differently"** re-framing.
  - **Structured 3-Step Beginner Lessons** (`/beginner`) with on-demand simplification and worked examples.
  - **Dynamic AI Quiz Generator & Evaluator** (`/quiz`, `/test`) supporting MCQ, Short Answer, and Mixed quizzes with conceptual partial-credit grading.
  - **AI Revision Recommendations** (`/progress`) generated from real SQLite quiz scores and weak topics.

---

## 🧰 Libraries & Tech Stack

### Backend & AI (Python)
| Library / Module | Version / Spec | Purpose |
| :--- | :--- | :--- |
| `google-genai` | `>= 1.0.0` | Official Google Gemini LLM SDK |
| `fastapi` | `>= 0.115.0` | REST API connecting React frontend to Python modules (`api.py`) |
| `uvicorn` | `>= 0.30.0` | ASGI server hosting the FastAPI backend |
| `python-dotenv` | `>= 1.0.0` | Loads `GEMINI_API_KEY` and `GEMINI_MODEL` from `.env` |
| `sqlite3`, `hashlib`, `secrets`, `hmac` | Python stdlib | SQLite database (`learnmate.db`) & PBKDF2-HMAC-SHA256 password hashing |
| `streamlit` | `>= 1.32.0` | Standalone interactive Quiz UI (`quiz_ui.py`) |
| `pytest` & `httpx` | `>= 8.0.0` / `>= 0.27.0` | Offline unit & FastAPI ASGI integration testing |

### Frontend (React + Vite)
| Library | Version | Purpose |
| :--- | :--- | :--- |
| `react` & `react-dom` | `^18.3.1` | Component-based frontend UI |
| `react-router-dom` | `^6.28.1` | Client-side routing (`/`, `/tutor`, `/quiz`, `/progress`, `/beginner`, `/practice`, `/profile`) |
| `tailwindcss` | `^3.4.17` | Midnight Dark & Daylight Light responsive styling |
| `postcss` & `autoprefixer` | `^8.4.49` / `^10.4.20` | CSS processing for Tailwind |
| `lucide-react` | `^0.468.0` | Icons across navigation, cards, and interactive controls |
| `vite` & `@vitejs/plugin-react` | `^6.0.5` / `^4.3.4` | Dev server (with `/api` proxy to FastAPI) & production bundler |

---

## 👥 Team & Integrated Modules

| Member | Role | Assigned Module | Preserved & Integrated Files |
| :--- | :--- | :--- | :--- |
| **Shrimathi** | **Team Lead** | LLM & Gemini API Integration | `tutor.py`, `test_tutor.py`, `.env.example` |
| **Zeba** | Member | React & Tailwind Frontend (Midnight + Light Modes) | `index.html`, `package.json`, `src/` |
| **Selvarani** | Member | AI Quiz Generation, Evaluation & Quiz UI | `quiz.py`, `quiz_ui.py`, `test_quiz.py`, `QUIZ_README.md` |
| **Deepshika** | Member | SQLite Database & Progress Tracking | `database.py`, `test_database.py` |
| **Integration** | Full-Stack | Modular LLM Engine, Companion Storage & FastAPI API | `llm_service.py`, `app_storage.py`, `api.py`, `test_llm_and_api.py`, `start_learnmate.bat` |

---

## 📂 Project Structure

```text
LearnMate/
├── llm_service.py           # Modular LLM abstraction (BaseLLMProvider, GeminiLLMProvider + fallbacks)
├── app_storage.py           # Companion SQLite storage (chat sessions, preferences, analytics)
├── api.py                   # FastAPI server connecting React frontend to Python modules
├── tutor.py                 # Core AI Tutor & Explain Differently module (Shrimathi)
├── quiz.py                  # AI quiz generation & conceptual evaluation (Selvarani)
├── quiz_ui.py               # Standalone interactive Streamlit Quiz UI (Selvarani)
├── database.py              # SQLite student accounts, history, scores & completion (Deepshika)
├── test_tutor.py            # Offline unit tests for tutor.py (15 tests)
├── test_quiz.py             # Offline unit tests for quiz.py (21 tests)
├── test_database.py         # Offline unit tests for database.py (8 tests)
├── test_llm_and_api.py      # Offline unit & FastAPI integration tests (7 tests)
├── start_learnmate.bat      # 1-click Windows launcher for backend + frontend
├── requirements.txt         # Python dependencies
├── .env.example             # Environment variable template
├── .env                     # Local secrets (gitignored — never commit to GitHub)
├── index.html               # React app entry (Learnmate.com)
├── package.json             # Frontend dependencies & scripts
├── vite.config.js           # Vite dev server with /api proxy to FastAPI (port 8000)
└── src/
    ├── pages/
    │   ├── HomePage.jsx       # Dashboard (/)
    │   ├── TutorChatPage.jsx  # Multi-turn AI Tutor Chat (/tutor)
    │   ├── BeginnerPage.jsx   # Structured 3-Step AI Lessons (/beginner)
    │   ├── PracticePage.jsx   # Interactive Practice Drills (/practice)
    │   ├── TestPage.jsx       # Dynamic AI Quiz Generator & Evaluator (/quiz, /test)
    │   ├── ProgressPage.jsx   # SQLite Analytics & AI Revision Advice (/progress)
    │   └── ProfilePage.jsx    # Profile, Light/Dark Mode & Backend Status (/profile)
    ├── context/LearningContext.jsx
    ├── services/apiClient.js
    └── services/aiTutorService.js
```

---

## 🛠️ How to Install & Run

### Prerequisites
- **Python 3.10+**
- **Node.js 18+ LTS** (`node` and `npm`)
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/shrimathi808-shri/Learnmate.git
cd Learnmate
```

### 2. Install Dependencies
```powershell
# Python backend & AI packages
pip install -r requirements.txt

# React frontend packages
npm install
```

### 3. Configure `.env` (API Key & Model)
1. Copy `.env.example` to `.env`:
   ```powershell
   copy .env.example .env
   ```
2. Open `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

### 4. Run the Application

#### Option A — 1-Click Launcher (Windows)
Double-click **`start_learnmate.bat`** (or run `.\start_learnmate.bat`), then open:
- **App:** `http://localhost:5173/`
- **FastAPI Swagger Docs:** `http://127.0.0.1:8000/docs`

#### Option B — Manual Launch (Two Terminals)
```powershell
# Terminal 1: Start FastAPI backend
python -m uvicorn api:app --host 127.0.0.1 --port 8000

# Terminal 2: Start React Vite frontend
npm run dev
```
*(In Windows PowerShell, if `npm` script execution is restricted, run `npm.cmd run dev`.)*

#### Option C — Access from Another Laptop on the Same Wi-Fi
`start_learnmate.bat` runs Vite with `--host`. Devices on the same Wi-Fi network can open `http://<HOST-IPv4>:5173/` (allow Node.js through Windows Firewall if prompted).

---

## 🧪 Testing & Production Build

```powershell
# Run integration, quiz, and database tests
python -m pytest test_llm_and_api.py test_quiz.py test_database.py -v

# Run all 51 offline tests (when no live key is set in .env)
python -m pytest -v

# Build React frontend for production
npm run build

# Optional: Launch standalone Streamlit Quiz UI
python -m streamlit run quiz_ui.py
```

---

## 📄 License
Created for HOMINGO HACK DAYS.
