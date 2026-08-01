# Full-Stack RAG Chatbot

A high-performance Retrieval-Augmented Generation (RAG) system built with **NestJS**, **LangChain**, **Ollama**, and **React (Vite + Tailwind CSS)**. This application allows users to ingest PDF documents and text notes into a vector store, enabling AI-powered document intelligence and contextual question-answering with exact source attribution.

---

## 🏗️ Architecture Overview

```
                      ┌─────────────────────────────────────────┐
                      │          React Frontend (Vite)          │
                      │  - Tailwind CSS Light Theme UI          │
                      │  - Knowledge Manager & PDF Drag/Drop    │
                      │  - Interactive Chat with Source Badges  │
                      └────────────────────┬────────────────────┘
                                           │  HTTP / REST API
                                           ▼
                      ┌─────────────────────────────────────────┐
                      │             NestJS Backend              │
                      │  - REST API & Swagger Documentation     │
                      │  - File Upload Handling (Multer)        │
                      └────────────────────┬────────────────────┘
                                           │
                        ┌──────────────────┴──────────────────┐
                        ▼                                     ▼
      ┌───────────────────────────────────┐ ┌───────────────────────────────────┐
      │        LangChain RAG Chain        │ │         Ollama Embeddings         │
      │  - RecursiveTextSplitter          │ │  - Local Embedding Model          │
      │  - MemoryVectorStore              │ │    (mxbai-embed-large)            │
      │  - OpenRouter DeepSeek LLM        │ └───────────────────────────────────┘
      └───────────────────────────────────┘
```

### Core Architecture Components

1. **Frontend (Client)**: React 19 SPA powered by Vite, styled with Tailwind CSS v4 and Lucide Icons. Communicates with backend endpoints via API proxy.
2. **Backend (Server)**: NestJS modular backend providing REST API routes (`/api/chat/ingest`, `/api/chat/upload`, `/api/chat/query`, `/api`), input validation pipes, and automated Swagger OpenAPI documentation (`/api/docs`).
3. **Embeddings & Vector Store**: Document text splitting using LangChain `RecursiveCharacterTextSplitter`, local vector embeddings via Ollama (`mxbai-embed-large`), and fast in-memory document retrieval via `MemoryVectorStore`.
4. **Language Model Reasoning**: LangChain RAG retrieval chain (`createStuffDocumentsChain` & `createRetrievalChain`) invoking OpenRouter API.

---

## ✨ Features

- 📄 **PDF Document Upload**: Drag and drop single or multiple `.pdf` files to extract, chunk, and index text in vector memory.
- 📝 **Raw Text Ingestion**: Ingest custom text notes, code snippets, or inline documentation with optional metadata source tags.
- 💬 **Context-Aware Question Answering**: Query your indexed knowledge base to get answers based strictly on provided document context.
- 🔍 **Source Attribution & Evidence**: Every answer displays expandable retrieved context chunks alongside document metadata tags.
- 📖 **Interactive Swagger UI**: Explore and test all backend endpoints interactively at `http://localhost:3000/api/docs`.
- ⚡ **Single-Command Launch**: Run both backend and frontend concurrently with a single command (`npm run dev`).

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: React 19 + TypeScript (Vite)
- **Styling**: Tailwind CSS v4, Glassmorphism design system
- **Icons**: Lucide React
- **Markdown Rendering**: `react-markdown`

### Backend

- **Framework**: NestJS v11 + TypeScript
- **RAG & AI Orchestration**: LangChain (`@langchain/classic`, `@langchain/core`, `@langchain/openai`, `@langchain/ollama`)
- **API Documentation**: NestJS Swagger (`@nestjs/swagger`)
- **File Processing**: Multer + `pdf-parse`

---

## 📋 Prerequisites

Before running the application, ensure you have the following installed:

1. **Node.js**: `v18.x` or higher
2. **npm**: `v9.x` or higher
3. **Ollama**: Running locally with the `mxbai-embed-large` embedding model.
   ```bash
   ollama pull mxbai-embed-large
   ```

---

## 🚀 Getting Started

### 1. Repository Setup

Clone the repository and install root dependencies:

```bash
# Install root concurrently dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

---

### 2. Environment Configuration

The application requires environment configuration files for both the backend and frontend.

#### Backend `.env` (`backend/.env`)

Create a `.env` file in the `backend/` directory based on `backend/.env.example`:

```env
PORT=3000
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

#### Frontend `.env` (`frontend/.env`)

Create a `.env` file in the `frontend/` directory based on `frontend/.env.example`:

```env
VITE_BACKEND_URL=http://localhost:3000
VITE_API_BASE_URL=http://localhost:3000/api
```

---

### 3. Run the Application

Run both the backend and frontend simultaneously from the project root using a single prompt:

```bash
npm run dev
```

- **Frontend Application**: `http://localhost:5173`
- **Backend API**: `http://localhost:3000/api`
- **Swagger Documentation**: `http://localhost:3000/api/docs`

---

## 📡 API Endpoints Summary

| Method | Endpoint           | Description                                                            |
| :----- | :----------------- | :--------------------------------------------------------------------- |
| `GET`  | `/api`             | System health check                                                    |
| `POST` | `/api/chat/ingest` | Ingest raw text documents with optional metadata                       |
| `POST` | `/api/chat/upload` | Upload PDF files (`multipart/form-data`) and process into vector store |
| `POST` | `/api/chat/query`  | Query vector store with RAG chain and retrieve answer + sources        |
| `POST` | `/api/chat`        | Query RAG chatbot endpoint                                             |

Visit `http://localhost:3000/api/docs` for full interactive OpenAPI schema documentation.

---

## 📂 Project Structure

```
.
├── backend/                  # NestJS API Backend
│   ├── src/
│   │   ├── chat/             # Chat module, controllers, services & DTOs
│   │   ├── app.controller.ts # Health check controller
│   │   └── main.ts           # Bootstrap, Swagger & CORS config
│   ├── .env.example          # Environment variable template
│   └── package.json
├── frontend/                 # React (Vite) Single Page Application
│   ├── src/
│   │   ├── components/       # Navbar, IngestPanel, ChatMessage, ChatInput
│   │   ├── config/           # Environment configuration (env.ts)
│   │   ├── types/            # TypeScript interfaces
│   │   └── App.tsx           # Main dashboard UI layout
│   ├── .env.example          # Environment variable template
│   └── package.json
├── package.json              # Root concurrently launch script
└── README.md                 # Project documentation
```
