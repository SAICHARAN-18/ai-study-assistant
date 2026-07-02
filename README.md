# 📚 AI Study Assistant

An AI-powered study assistant that transforms lecture slides into concise summaries, interactive quizzes, Anki flashcards, and AI-generated podcasts. Built to help students learn faster and retain knowledge more effectively using Large Language Models (LLMs).

---

## 🚀 Features

- 📄 Upload lecture slides (PDF)
- 📝 AI-generated summaries
- 🎴 Automatic Anki flashcard generation
- ❓ Interactive quizzes with instant feedback
- 🎙️ AI-generated podcast/audio notes
- 📥 Download generated study materials
- ⚡ Fast and responsive user interface

---

## 🛠 Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- FastAPI
- Python

### AI & APIs
- Groq LLM API
- Text-to-Speech (TTS)

---

## 📂 Project Structure

```
ai-study-assistant/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── package.json
│
├── backend/
│   ├── routers/
│   ├── services/
│   ├── models/
│   ├── utils/
│   ├── requirements.txt
│   └── main.py
│
├── README.md
└── .gitignore
```

---

## ⚙ Installation

### Clone Repository

```bash
git clone https://github.com/SAICHARAN-18/ai-study-assistant.git
```

### Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

---

## 🎯 How It Works

1. Upload lecture slides in PDF format.
2. The backend extracts text from the uploaded file.
3. The AI model generates:
   - Summary
   - Quiz
   - Flashcards
   - Podcast Script
4. Users can download generated study materials.

---

## 📸 Screenshots

Add screenshots here after deployment.

Example:

- Home Page
- Upload Screen
- Summary Page
- Flashcards
- Quiz
- Podcast

---

## 🔮 Future Enhancements

- User Authentication
- Cloud Storage
- Study Progress Tracking
- Multi-language Support
- Mobile Application
- Voice Chat with AI Tutor

---

## 👨‍💻 Author

**Saicharan**

GitHub:
https://github.com/SAICHARAN-18

---

## ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.
