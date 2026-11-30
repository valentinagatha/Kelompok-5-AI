
# DocuMind
### AI-Powered Cloud File Organizer

**Your documents, organized intelligently.**

DocuMind is a web-based document organizer designed to help users manage and find their digital files more easily. This project was developed based on the problem of disorganized digital documents, which makes it difficult for users to locate specific files.

**Live Website:** [DocuMind](https://kelompok-5-mii3jrv7f-pastibisa1.vercel.app/)
---

# 1. Problem Identification

Before deciding on the product concept, four problems related to cloud storage and document management were identified for further analysis.

The four selected problems are:

| No. | Problem | Description |
|---|---|---|
| 1 | Difficulty Finding Documents | Users often struggle to find specific files because too many documents are stored without clear organization. |
| 2 | Unclear Storage Usage | Users do not know which files consume the most cloud storage space. |
| 3 | Mixed Personal and Work Documents | Users find it difficult to separate personal and work-related documents in one cloud account. |
| 4 | Difficult File Recovery | Users take a long time to recover important files that have been accidentally deleted. |

---

# 2. Problem Assessment

The four problems were evaluated using seven criteria to determine which issue has the strongest potential for product development.

### Assessment Criteria

1. **Urgency:** How important it is to solve the problem.
2. **Target Market Breadth:** How many potential users experience the problem.
3. **Frequency:** How often users encounter the problem.
4. **Solution Potential:** How effectively the problem can be addressed through a digital product.
5. **Differentiation Opportunity:** The opportunity to offer a solution with unique value.
6. **Revenue Potential:** The potential to generate revenue through a business model.
7. **Technical MVP Feasibility:** How realistic it is to develop an initial prototype.

Each criterion uses a score from 1 to 5, where 1 represents the lowest score and 5 represents the highest score.

### Problem Scoring

| Assessment Criteria | Problem 1 | Problem 2 | Problem 3 | Problem 4 |
|---|---:|---:|---:|---:|
| Urgency | 5 | 4 | 3 | 5 |
| Target Market Breadth | 5 | 5 | 4 | 4 |
| Frequency | 5 | 4 | 4 | 2 |
| Solution Potential | 5 | 5 | 4 | 4 |
| Differentiation Opportunity | 3 | 3 | 3 | 3 |
| Revenue Potential | 4 | 3 | 3 | 3 |
| Technical MVP Feasibility | 4 | 5 | 4 | 2 |
| **Total Score** | **31** | **29** | **25** | **23** |
| **Rank** | **1** | **2** | **3** | **4** |

### Assessment Results

| Rank | Problem | Total Score |
|---|---|---:|
| 1 | Difficulty Finding Documents | 31 |
| 2 | Unclear Storage Usage | 29 |
| 3 | Mixed Personal and Work Documents | 25 |
| 4 | Difficult File Recovery | 23 |

Problem 1 received the highest score because it is frequently experienced by users, affects a broad target market, and has strong potential to be addressed through a digital solution.

---

# 3. Final Problem Selection

Based on the assessment results, the selected problem is:

**Users often have difficulty finding specific files because too many documents are stored without clear organization.**

This problem was selected because:
- It occurs frequently in everyday document management.
- It affects various user groups, including students, employees, and freelancers.
- It creates a clear need for better document organization.
- It has potential for digital solutions involving automated categorization and document search.
- It provides opportunities for future AI-based features and SaaS development.

Although the other problems also have potential, document organization was considered the most suitable starting point for the initial product.

---

# 4. Product Concept

## What is DocuMind?

DocuMind is an **AI-Powered Cloud File Organizer** concept designed to help users organize, manage, and find digital documents more easily.

The product aims to reduce the time users spend searching for files by providing document categorization, tagging, and search functionality.

**Product Tagline:**

"Your documents, organized intelligently."

### Target Users

- Students managing academic documents and assignments.
- Employees managing work-related files.
- Freelancers managing client documents and project files.
- General users who store many digital documents.

### Proposed Solution

DocuMind aims to provide:
- Automatic document categorization.
- Document tagging and organization.
- Smart document search.
- Document summaries and keyword identification.
- A centralized document management interface.

---

# 5. Main Features

The current MVP focuses on demonstrating the basic document organization workflow.

| Feature | Description |
|---|---|
| Dashboard | Displays an overview of uploaded documents and categories. |
| Upload Documents | Supports PDF, DOCX, and TXT uploads. |
| My Documents | Displays uploaded files in an organized list. |
| Automatic Category Suggestions | Suggests categories based on filenames and available TXT keywords. |
| Smart Search | Searches filenames, categories, and extracted TXT content. |
| Category Filtering | Allows users to browse documents by category. |
| Document Details | Displays information about selected documents. |
| Download & Delete | Allows users to download or delete uploaded files. |
| Settings | Stores basic interface preferences. |

---

# 6. Technology Stack

The DocuMind MVP is developed using:

- **React** — Frontend user interface.
- **Vite** — Development server and build tool.
- **JavaScript** — Application functionality.
- **CSS** — Interface styling.
- **IndexedDB** — Stores uploaded files and document metadata in the browser.
- **localStorage** — Stores basic user interface preferences.

---

# 7. Current MVP Scope & Limitations

The current version is an initial prototype demonstrating the basic document organization workflow.

### Available Features
- Upload PDF, DOCX, and TXT files.
- Store uploaded files in browser-based IndexedDB.
- Display and organize uploaded documents.
- Suggest categories using filename and TXT keyword matching.
- Search filenames, categories, and TXT content.
- Browse documents by category.
- Download and delete documents.

### Current Limitations
- Files are stored locally in the browser, not in cloud storage.
- User authentication and account synchronization are not available.
- PDF and DOCX text extraction is not yet implemented.
- Content-based search is currently available for TXT files.
- Category suggestions use keyword matching, not an integrated AI model.

These limitations define the current MVP scope and can be improved in future development.

---

# 8. Future Development

Potential future improvements include:

- AI-powered document classification.
- Automatic document summarization.
- Advanced content-based search.
- Cloud storage integration.
- User authentication and account synchronization.
- Improved document tagging and organization.

---

# 9. Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/valentinagatha/Kelompok-5-AI.git
```

### 2. Open the DocuMind directory

```bash
cd Kelompok-5-AI/documind
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run the development server

```bash
npm run dev
```

### 5. Open the application

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

---

# 10. Project Information

- **Product Name:** DocuMind
- **Product Type:** Web-Based Document Organizer
- **Category:** AI & Digital Productivity
- **Development Stage:** MVP (Minimum Viable Product)
- **Target Users:** Students, employees, freelancers, and general users.

---

**DocuMind — Your documents, organized intelligently.**

