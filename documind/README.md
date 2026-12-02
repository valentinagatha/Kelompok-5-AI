# DocuMind
### AI-Powered Cloud File Organizer

**Your documents, organized intelligently.**

DocuMind is a web-based document management platform designed to help users organize, manage, and find their digital documents more efficiently. It addresses the common problem of disorganized digital files through document management, categorization, and search functionality in a centralized interface.

**Live Website:** [DocuMind](https://kelompok-5-2b4eyatft-pastibisa1.vercel.app/)

---

## 1. Problem Identification

Before developing the product concept, four problems related to cloud storage and document management were identified:

| No. | Problem | Description |
|---|---|---|
| 1 | Difficulty Finding Documents | Users struggle to find specific files because too many documents are stored without clear organization. |
| 2 | Unclear Storage Usage | Users have difficulty identifying which files consume the most cloud storage space. |
| 3 | Mixed Personal and Work Documents | Personal and work-related documents are stored together, making them difficult to manage. |
| 4 | Difficult File Recovery | Users may struggle to recover important documents after accidentally deleting them. |

---

## 2. Problem Assessment

The four identified problems were evaluated using seven criteria to determine their potential for product development.

### Assessment Criteria

1. **Urgency:** How important it is to solve the problem.
2. **Target Market Breadth:** How many potential users experience the problem.
3. **Frequency:** How often users encounter the problem.
4. **Solution Potential:** How effectively the problem can be addressed through a digital product.
5. **Differentiation Opportunity:** The opportunity to provide unique value.
6. **Revenue Potential:** The potential to generate revenue through a business model.
7. **Technical MVP Feasibility:** How realistic it is to develop an initial product.

Each criterion was scored from 1 to 5, where 1 represents the lowest score and 5 represents the highest score.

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

## 3. Final Problem Selection

Based on the assessment results, the selected problem is:

**Users often have difficulty finding specific files because too many documents are stored without clear organization.**

This problem was selected because:

- It frequently occurs in everyday document management.
- It affects various user groups, including students, employees, and freelancers.
- It creates a clear need for better document organization.
- It has potential for digital solutions involving automated categorization and document search.
- It provides opportunities for future AI-based features and SaaS development.

Although the other problems also have potential, document organization was considered the most suitable starting point for the initial product.

---

## 4. Product Concept

### What is DocuMind?

DocuMind is an **AI-Powered Cloud File Organizer** designed to help users organize, manage, and find digital documents through a centralized document management platform.

The product focuses on simplifying document management through file uploads, category suggestions, search functionality, and document administration.

**Product Tagline:**

"Your documents, organized intelligently."

### Target Users

- Students managing academic documents and assignments.
- Employees managing work-related files.
- Freelancers managing client documents and project files.
- General users who store and manage large numbers of digital documents.

### Proposed Solution

DocuMind aims to provide:

- Document categorization and organization.
- Document tagging and management.
- Smart document search.
- Document information and details.
- Centralized document management.
- Separate interfaces for users and administrators.

---

## 5. Main Features

The current MVP includes document management functionality and separate interfaces for users and administrators.

| Feature | Description |
|---|---|
| User Dashboard | Provides an overview of the user's documents and document management activities. |
| Admin Dashboard | Provides an administrative interface for managing and monitoring the platform. |
| Upload Documents | Allows users to upload supported document formats, including PDF, DOCX, and TXT. |
| My Documents | Displays uploaded files in an organized list. |
| Automatic Category Suggestions | Suggests document categories based on filenames and available text keywords. |
| Smart Search | Helps users find documents using filenames, categories, and available text content. |
| Category Filtering | Allows users to browse documents based on their categories. |
| Document Details | Displays information about selected documents. |
| Download & Delete | Allows users to download or delete their documents. |
| Settings | Provides basic account and interface preferences. |

---
## 6. Technology Stack

DocuMind is developed using the following technologies:

- **React 19** — Frontend user interface.
- **Vite** — Development server and build tool.
- **JavaScript** — Application functionality.
- **CSS** — Interface styling.
- **IndexedDB** — Browser-based storage for uploaded files and document metadata.
- **localStorage** — Stores basic interface preferences.
- **Supabase** — Backend service integration and configuration for further authentication and data management development.
- **Vercel** — Website deployment and hosting.

---

## 7. Current MVP Scope & Limitations

The current version focuses on demonstrating the main document management workflow through its user and administrator interfaces.

### Available Features

- User and Admin Dashboard interfaces.
- Upload PDF, DOCX, and TXT documents.
- Display and manage uploaded documents.
- Suggest document categories using filenames and available text keywords.
- Search filenames, categories, and available document text.
- Browse documents by category.
- View document details.
- Download and delete documents.
- Basic interface and account settings.

### Current Limitations

- AI-based categorization and summarization are not yet fully integrated with an AI model.
- PDF and DOCX content extraction has limitations.
- Content-based search depends on the availability of extracted text.
- Full cloud-based file synchronization and persistent cross-device storage require further backend integration.
- Some administrative and account management capabilities may require further backend development for production use.

These limitations define the current MVP scope and provide direction for future development.

---

## 8. Future Development

Potential improvements for future versions include:

- AI-powered document classification.
- Automatic document summarization.
- Advanced content-based document search.
- Full cloud storage integration.
- Secure user authentication and account synchronization.
- Improved document tagging and organization.
- Enhanced administrative management.
- Subscription and storage quota management.

---

## 9. Installation & Setup

### Prerequisites

- Node.js and npm.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/salsabilaivo-netizen/Kelompok-5-AI.git
```
### 2. Open the DocuMind Directory

Open the terminal and navigate to the DocuMind project directory:

    cd Kelompok-5-AI/documind

### 3. Install Dependencies

Install all required project dependencies by running:

    npm install

### 4. Configure Environment Variables

If using the Supabase integration, create a `.env` file inside the `documind` directory and configure the following variables:

    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key

Do not commit the `.env` file or expose secret service-role keys in frontend code.

### 5. Run the Development Server

Start the local development server using:

    npm run dev

### 6. Open the Application

Open the local URL provided by Vite in your browser. The default URL is usually:

    http://localhost:5173

## 10. Project Information

| Category | Details |
|---|---|
| Product Name | DocuMind |
| Product Type | Web-Based Document Organizer |
| Category | AI & Digital Productivity |
| Development Stage | Minimum Viable Product (MVP) |
| Target Users | Students, employees, freelancers, and general users |
| Frontend Framework | React |
| Build Tool | Vite |
| Deployment Platform | Vercel |

---

**DocuMind — Your documents, organized intelligently.**
