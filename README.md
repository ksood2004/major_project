# 🧠 Polyglot Pro: AI Programming Tutor

This is a Next.js application for **Polyglot Pro**, an AI-powered multilingual programming tutor.

## 🚀 Features

*   **🗣️ Multilingual TTS Explanation**: Converts code snippets and explanations into natural-sounding speech.
*   **🧠 RAG-Enhanced Documentation**: Fetches relevant documentation and code examples based on user-provided code.
*   **🎓 AI Quiz Generation**: Generates context-aware quiz questions to test user knowledge.
*   **🤖 LLM-Powered Evaluation**: Evaluates user answers using an LLM and provides constructive feedback and a score.
*   **💻 Interactive Interface**: A clean, modern user interface for a seamless learning experience.

## 🛠️ Tech Stack

*   **Framework**: Next.js (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS with shadcn/ui
*   **AI/Generative**: Google Gemini via Genkit flows

## ⚙️ Getting Started

### 1. Install Dependencies

First, install the npm packages:

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root of the project and add your Google AI API key:

```
GOOGLE_API_KEY=your_api_key_here
```

### 3. Run the Development Server

You can run the application in development mode with:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## 🗂️ Project Structure

*   `src/app/page.tsx`: The main entry point and user interface of the application.
*   `src/app/actions.ts`: Server Actions that connect the frontend to the backend Genkit AI flows.
*   `src/ai/flows/`: Contains all the pre-built Genkit flows for generating explanations, quizzes, and evaluations.
*   `src/components/`: Reusable React components used throughout the application.
*   `src/app/globals.css`: Global styles and theme configuration for shadcn/ui.
