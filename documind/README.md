
# DocuMind
### AI-Powered Cloud File Organizer

**Your documents, organized intelligently.**

DocuMind is a web-based document organizer designed to help users manage and find their digital files more easily. The project focuses on the common problem of disorganized documents, where users often struggle to locate specific files because they are stored without a clear structure.

DocuMind aims to simplify document management through automatic category suggestions, document organization, and search functionality.

---

## 1. Problem Background

As the number of digital documents continues to grow, users often store files without proper organization. This makes it difficult to find specific documents, especially when files have similar names or are saved in different locations.

Based on the identified problems, DocuMind focuses on the following issue:

**Users often have difficulty finding specific files because too many documents are stored without clear organization.**

This problem frequently affects students, employees, freelancers, and other users who manage multiple digital documents.

---

## 2. Product Solution

DocuMind provides a simple document management platform that helps users organize their files in one place.

The application allows users to upload documents, browse files by category, search for documents, and manage their stored files through a clean and easy-to-use dashboard.

The initial MVP focuses on demonstrating the core document organization workflow through browser-based storage.

---

## 3. Main Features

| Feature | Description |
|---|---|
| Dashboard | Displays an overview of uploaded documents and document categories. |
| Upload Documents | Allows users to upload PDF, DOCX, and TXT files through file selection or drag and drop. |
| My Documents | Displays uploaded documents in an organized list. |
| Automatic Category Suggestions | Suggests document categories based on filenames and available text keywords. |
| Smart Search | Helps users find documents by searching filenames, categories, and extracted text from TXT files. |
| Category Filtering | Allows users to browse documents based on their categories. |
| Document Details | Displays information about a selected document. |
| Download & Delete | Allows users to download or delete uploaded documents. |
| Settings | Provides basic preferences, such as display name and compact-list view. |

---

## 4. Technology Stack

The DocuMind MVP is built using:

- **React** — Frontend user interface.
- **Vite** — Development server and build tool.
- **JavaScript** — Application functionality.
- **CSS** — Interface styling and responsive layout.
- **IndexedDB** — Stores uploaded files and document metadata in the browser.
- **localStorage** — Stores basic user interface preferences.

---

## 5. Current MVP Scope & Limitations

The current version is an initial prototype that demonstrates the main document organization workflow.

**Available in the current MVP:**
- Upload PDF, DOCX, and TXT files.
- Store uploaded files in the browser using IndexedDB.
- Display and organize uploaded documents.
- Suggest categories based on filenames and TXT keywords.
- Search filenames, categories, and extracted TXT content.
- Download and delete documents.

**Current limitations:**
- Files are stored locally in the user's browser, not in cloud storage.
- There is no user authentication or account synchronization.
- PDF and DOCX text extraction is not yet implemented.
- Search within document content is currently supported for TXT files.
- Category suggestions use keyword matching and are not yet powered by an AI model.

These limitations define the current MVP scope and provide opportunities for future development.

---

## 6. Future Development

Future development may include:

- AI-powered document classification.
- Automatic document summarization.
- More advanced search based on document content.
- Cloud storage integration.
- User authentication and account synchronization.
- Improved document tagging and organization.

These improvements aim to develop DocuMind into a more intelligent and accessible document management platform.

---

## 7. Project Structure

```text
documind/
├── public/
├── src/
│   ├── components/
│   ├── ...
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

*Note: The structure above is a simplified overview of the project.*

---

## 8. Installation & Setup

To run DocuMind locally, follow these steps:

**1. Clone the repository**
```bash
git clone https://github.com/valentinagatha/Kelompok-5-AI.git
```

**2. Open the DocuMind directory**
```bash
cd Kelompok-5-AI/documind
```

**3. Install dependencies**
```bash
npm install
```

**4. Start the development server**
```bash
npm run dev
```

**5. Open the local application**

Open the local URL provided by Vite in your browser, usually:

```text
http://localhost:5173
```

---

## 9. Project Information

- **Product Name:** DocuMind
- **Product Type:** Web-Based Document Organizer
- **Category:** AI & Digital Productivity
- **Development Stage:** MVP (Minimum Viable Product)
- **Target Users:** Students, employees, freelancers, and general users.

---

**DocuMind — Your documents, organized intelligently.**

