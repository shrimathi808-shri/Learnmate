# 🎓 LearnMate – LLM-Powered AI Learning Assistant

> **HOMINGO HACK DAYS Project**  
> A full-stack, Gemini-powered personal AI learning platform for college and engineering students, integrating all four teammates' contributions with a FastAPI backend, SQLite persistence, and a React + Tailwind frontend.

---

## 👥 Team & Integrated Modules

| Member | Role | Assigned Module | Preserved & Integrated Files |
| :--- | :--- | :--- | :--- |
| **Shrimathi** | **Team Lead** | LLM & Gemini API Integration | `tutor.py`, `test_tutor.py`, `.env.example` |
| **Zeba** | Member | React & Tailwind Frontend (Midnight + Light Modes) | `index.html`, `package.json`, `src/` |
| **Selvarani** | Member | AI Quiz Generation, Evaluation & Quiz UI | `quiz.py`, `quiz_ui.py`, `test_quiz.py`, `QUIZ_README.md` |
| **Deepshika** | Member | SQLite Database & Progress Tracking | `database.py`, `test_database.py` |
| **Integration** | Full-Stack | Modular LLM Engine, Companion Storage & FastAPI API | `llm_service.py`, `app_storage.py`, `api.py`, `test_llm_and_api.py` |

---

## 📂 Architecture & Project Structure

```text
LearnMate/
├── llm_service.py           # Modular LLM abstraction (BaseLLMProvider, GeminiLLMProvider)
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
├── requirements.txt         # Python dependencies
├── .env.example             # Environment variable template
├── .env                     # Local secrets (gitignored — put your GEMINI_API_KEY here)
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

## 🛠️ Setup & Running Locally

### 1. Configure Your Gemini API Key
1. Open the local `.env` file (created from `.env.example`, ignored by git).
2. Replace `your_api_key_here` with your key from [Google AI Studio](https://aistudio.google.com/):
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```

### 2. Install & Start the Python FastAPI Backend
```powershell
pip install -r requirements.txt
python -m uvicorn api:app --reload --host 127.0.0.1 --port 8000
```
API docs are available at `http://127.0.0.1:8000/docs`.

### 3. Install & Start the React Frontend
> Requires **Node.js (v18+ LTS)** and **npm**.

```powershell
npm install
npm run dev
```
Then open `http://localhost:5173` in Chrome.

To create a production build:
```powershell
npm run build
```

### 4. Run All Python Unit & API Tests (Offline)
```powershell
python -m pytest -v
```
*(Runs all 51 tests across `test_tutor.py`, `test_quiz.py`, `test_database.py`, and `test_llm_and_api.py`.)*

### 5. Optional: Standalone Streamlit Quiz UI
```powershell
python -m streamlit run quiz_ui.py
```

---

## 📄 License
Created for HOMINGO HACK DAYS.
