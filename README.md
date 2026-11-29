# 🎓 LearnMate – AI-Powered Personal Tutor

> **HOMINGO HACK DAYS Hackathon Project**  
> An intelligent, multi-level personal AI tutoring system designed to make complex academic concepts simple, engaging, and accessible for students at every stage of learning.

---

## 👥 Team & Responsibilities

| Member | Role | Assigned Module | Key Files |
| :--- | :--- | :--- | :--- |
| **Shrimathi** | **Team Lead** | LLM & Gemini API Integration | `tutor.py`, `test_tutor.py` |
| **Zeba** | Member | React & Tailwind Frontend (Midnight Theme) | `index.html`, `package.json`, `src/` |
| **Selvarani** | Member | AI Quiz Generation, Evaluation & Quiz UI | `quiz.py`, `quiz_ui.py`, `test_quiz.py`, `QUIZ_README.md` |
| **Deepshika** | Member | SQLite Database & Progress Tracking | `database.py`, `test_database.py` |

---

## 📂 Project Structure

```text
LearnMate/
├── tutor.py                 # Core AI Tutor logic & Gemini API integration (Shrimathi)
├── test_tutor.py            # Offline unit tests for tutor.py
├── quiz.py                  # AI quiz generation & conceptual evaluation (Selvarani)
├── quiz_ui.py               # Standalone interactive Streamlit Quiz UI (Selvarani)
├── test_quiz.py             # Offline unit tests for quiz.py
├── QUIZ_README.md           # Detailed Quiz module documentation
├── database.py              # SQLite student accounts, history, scores & progress (Deepshika)
├── test_database.py         # Offline unit tests for database.py
├── requirements.txt         # Python dependencies
├── .env.example             # Environment variable template
├── .gitignore               # Ignores Python, Node, env, cache, and local DB files
├── index.html               # React app HTML entry (Learnmate.com)
├── package.json             # Frontend dependencies & scripts (Zeba)
├── package-lock.json        # Locked npm dependency tree
├── tailwind.config.js       # Tailwind CSS Midnight theme config
├── postcss.config.js        # PostCSS configuration
├── vite.config.js           # Vite bundler configuration
├── src/                     # React frontend source (Midnight Theme)
│   ├── components/
│   │   ├── common/UIPrimitives.jsx
│   │   ├── Layout.jsx
│   │   └── Sidebar.jsx
│   ├── context/LearningContext.jsx
│   ├── data/
│   │   ├── curriculumData.js
│   │   └── questionBank.js
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── BeginnerPage.jsx
│   │   ├── PracticePage.jsx
│   │   ├── TestPage.jsx
│   │   └── ProfilePage.jsx
│   ├── services/aiTutorService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
└── README.md                # Project documentation
```

---

## 🚀 Module Overview

### 1. AI Tutor & Gemini Integration (`tutor.py` – Shrimathi)
Connects Python with Google's Gemini models via the official `google-genai` SDK:
- **Three Adaptive Learning Modes**: `Beginner`, `Intermediate`, and `Advanced` pedagogical prompts.
- **Context-Aware Follow-Up Chat**: Multi-turn conversation history support (`ask_tutor`).
- **"Explain Differently" Engine**: Generates fresh analogies and alternative mental models (`explain_differently`).
- **Shared Client Helper**: `get_gemini_client()` reused by other backend modules.

### 2. AI Quiz Generation & Evaluation (`quiz.py`, `quiz_ui.py` – Selvarani)
- **Customizable Quiz Generation (`generate_quiz`)**: Supports `Beginner`/`Intermediate`/`Advanced` difficulties and `MCQ`/`Short Answer`/`Mixed` formats.
- **Smart Answer Evaluation (`evaluate_quiz`)**: Deterministic MCQ grading plus Gemini-powered conceptual grading with partial marks for short answers.
- **Interactive Streamlit UI (`quiz_ui.py`)**: Can be run standalone with `streamlit run quiz_ui.py` (includes offline **"Load Sample Quiz"** mode).

### 3. SQLite Database & Progress Tracking (`database.py` – Deepshika)
- Manages `students`, `learning_history`, `quiz_scores`, and `completed_topics` tables using Python's built-in `sqlite3`.
- Secures student passwords with salted PBKDF2-HMAC-SHA256 hashing (`hashlib`, `secrets`, `hmac`).

### 4. React + Tailwind Frontend (`src/` – Zeba)
Responsive EdTech web application with a cohesive Midnight Theme (`#080D1A`, `#10182A`, `#151F33`, `#648CFF`, `#9B87FF`):
- **Home Dashboard (`/`)**, **Beginner Mode (`/beginner`)**, **Practice Mode (`/practice`)**, **Test Mode (`/test`)**, and **Profile & Settings (`/profile`)**.
- Currently powered by curated local sample curriculum/question data in `src/data/` through `src/services/aiTutorService.js` and ready to connect to a backend API endpoint.

---

## 🛠️ Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/shrimathi808-shri/LearnMate.git
cd LearnMate
```

### 2. Python Backend & Modules Setup

#### Create and Activate a Virtual Environment
```powershell
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

#### Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Configure Your Gemini API Key
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and add your Gemini API key from [Google AI Studio](https://aistudio.google.com/):
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

#### Run Python Unit Tests (Offline)
```bash
python -m pytest -v
```

#### Launch Standalone Quiz UI (Optional)
```bash
streamlit run quiz_ui.py
```

### 3. React Frontend Setup

> Requires **Node.js (v18+ LTS)** and **npm**.

```bash
npm install
npm run dev
```

To build the frontend for production:
```bash
npm run build
```

---

## 📄 License
Created for HOMINGO HACK DAYS.
