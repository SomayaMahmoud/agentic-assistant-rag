# Agentic Personal Assistant (RAG with Weaviate Cloud & Groq)

An interactive Retrieval-Augmented Generation (**RAG**) personal assistant application that enables users to upload PDF documents, index their text chunks into a vector knowledge base on **Weaviate Cloud**, and query them through a conversational interface powered by **Groq LLM**.

> **Note:** This repository extends a starter template licensed under the **MIT License**, customized for **Weaviate Cloud** vector indexing, local deterministic 384-dimensional embeddings (`TempHashEmbeddings`), and **Groq** language model inference.

---

## Key Features

* **PDF Ingestion & Chunking:** Extracts text from uploaded PDF documents and splits content into overlapping/manageable chunks for semantic retrieval.
* **Weaviate Cloud Vector Store:** Persists document chunks and embeddings in a `DocumentChunk` collection configured with an HNSW vector index via `weaviate-client` and `@langchain/weaviate`.
* **Local Deterministic Embeddings (`384-dim`):** Generates 384-dimensional vectors locally via `TempHashEmbeddings` (`server/weaviateStore.js`) to keep indexing reliable without external embedding quota bottlenecks.
* **Fast Grounded Responses via Groq:** Retrieves relevant document context and generates answers anchored in the uploaded PDFs using **Groq** (`@langchain/groq`).
* **Interactive Web Interface:** Provides a straightforward UI to upload PDFs, monitor ingestion status, and chat with your knowledge base.

---

## Tech Stack

* **Backend:** Node.js, Express, LangChain (`@langchain/weaviate`, `@langchain/groq`)
* **Vector Database:** Weaviate Cloud (`weaviate-client`)
* **LLM Inference:** Groq API
* **Frontend:** Web client interface (`client/`)

---

## Project Structure

```text
agentic-personal-assistant/
├── client/                  # Frontend UI for PDF upload and chat
├── server/                  # Express server, ingestion & RAG agent logic
│   ├── agent.js             # Agent orchestration and RAG query handling
│   ├── ingest.js            # PDF parsing, chunking, and batch ingestion
│   ├── weaviateStore.js     # Weaviate Cloud client, collection setup & TempHashEmbeddings
│   ├── tools.js             # Assistant tool definitions
│   └── index.js             # API server entry point
├── .gitignore
├── LICENSE
└── README.md
