# DocuMind

DocuMind is a local-first document organizer built with React and Vite. It helps you organize personal files by category and find documents by name or text.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; check the code with `npm run lint`.

## Features

- Upload PDF, DOCX, and TXT files; drag and drop files into the app.
- Save files and metadata in this browser's IndexedDB.
- Search filenames, categories, and extracted plain text from TXT files.
- Automatically suggest categories using filename and TXT keyword matching.
- Browse categories, inspect document details, download files, and delete them.
- Save the display name and compact-list preference in localStorage.

Files remain in this browser on this device. This MVP does not provide cloud storage, accounts, AI processing, or PDF/DOCX text extraction. TXT content is searchable; PDF and DOCX files can be organized by filename and downloaded.
