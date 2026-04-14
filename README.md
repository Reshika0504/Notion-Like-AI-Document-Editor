# Notion-like AI Document Editor

A polished frontend project that combines a block-based writing canvas with AI document actions.

## Features

- Block-based editor with paragraphs, headings, quotes, code, lists, and image blocks
- Native drag-and-drop block reordering
- Slash commands such as `/image`, `/code`, `/heading`
- AI actions for summarize, rewrite, and idea generation
- Auto-save and offline persistence via Zustand + localStorage

## Live Demo

- You can test my Notion-Like-AI Document Editor here!!
- https://notion-like-ai-document-editor.vercel.app/

## Stack

- React
- TypeScript
- Zustand
- Vite

## Run locally

```bash
npm install
npm run dev
```

Create a `.env` file from `.env.example` if you want live OpenAI responses.

## Production note

The AI integration is configured for a Vercel serverless function at `/api/ai`.

- Vercel environment variable: `OPENAI_API_KEY`
- Frontend never receives the OpenAI secret
- For local server-side testing, prefer `vercel dev`
