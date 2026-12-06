# ResumeForge – Free Online Resume Builder

**Build professional, ATS-friendly resumes in minutes.**

ResumeForge is a free, browser-based resume builder that helps students, freshers, and professionals create polished resumes using customizable templates. It provides a live A4 preview, PDF export, resume customization, and automatic browser storage — without requiring an account or backend.

### 🌐 Live Demo

https://resume-forge-sand.vercel.app/

### 📸 Overview

Create, customize, preview, and export professional resumes directly from your browser.

### ✨ Features

- **8 Professional Templates** – Choose from Modern Professional, ATS Classic, Minimalist, Corporate Executive, Creative Professional, Fresher / Student, Technical Resume, and Elegant Professional.
- **Live Resume Preview** – See changes instantly in an A4 resume layout.
- **PDF Export** – Generate downloadable PDFs with selectable text.
- **ATS Readiness Checklist** – Review important resume elements before exporting.
- **Complete Resume Editor** – Manage personal details, education, experience, projects, skills, certifications, achievements, languages, and more.
- **Design Customization** – Adjust colors, fonts, spacing, margins, and section order.
- **Section Management** – Show, hide, and rearrange resume sections.
- **Automatic Saving** – Resume data is saved in browser localStorage.
- **Import / Export** – Back up and restore resume data using JSON.
- **Light & Dark Mode** – Switch between appearance modes.
- **No Account Required** – Start building immediately.
- **No Backend Required** – Resume data stays in the browser.

### 🛠️ Tech Stack

- React
- TypeScript / JavaScript
- Vite
- HTML5
- CSS3
- Browser Local Storage
- PDF generation libraries

### 🚀 Getting Started

Follow these steps to run ResumeForge locally.

**1. Clone the repository**

```bash
git clone https://github.com/Sankarkharada/ResumeForge.git
```

**2. Navigate to the project directory**

```bash
cd ResumeForge
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

### 🧪 Testing

Run the automated test suite:

```bash
npm test
```

**Current test results:**
- 6 test files passed
- 50 tests passed
- 0 failed

### 📦 Production Build

Generate an optimized production build:

```bash
npm run build
```

The production files are generated inside the `dist/` directory.

### 🌍 Deployment

ResumeForge is deployed using Vercel.

Live application: https://resume-forge-sand.vercel.app/

### 🔒 Data & Privacy

- Resume information is stored locally in the browser using localStorage.
- No backend database is required.
- No account registration is needed.
- Export your resume data as JSON to maintain a backup.
- Clearing browser site data may delete locally saved resumes.

### ⚠️ Current Limitations

- Resume layouts are currently single-column.
- Built-in PDF fonts support Western European characters; Telugu and Devanagari characters may not render correctly.
- The ATS readiness checklist is a guidance tool, not a guarantee of ATS compatibility or a real ATS score.

### 👨‍💻 Author

**Sankar Kharada**

- GitHub: https://github.com/Sankarkharada
- LinkedIn: https://www.linkedin.com/in/sankar-kharada-83895b2a8/

### ⭐ Support

If you find ResumeForge useful, consider giving the repository a star on GitHub!
