# Personal Portfolio

A personal portfolio website showcasing my work, skills, projects, and journey as a developer.

🌐 **Live Website:** [View Portfolio](https://ishanshekharr.github.io/portfolio/)

## About

This is my personal portfolio website, built to present my profile, technical skills, projects, and ways to get in touch.

The website follows a minimal, editorial-inspired design with warm colours, clean typography, and a simple user experience.

## Features

- **Personal Introduction** – A section introducing me and my interests.
- **Skills & Technologies** – An overview of my technical skills.
- **Projects** – A place to showcase my development projects.
- **Contact Form** – Visitors can send messages directly through the website.
- **Email Notifications** – Contact form submissions trigger email notifications and visitor acknowledgements.
- **Database Storage** – Contact messages are stored in PostgreSQL.
- **Responsive Design** – Designed to work across different screen sizes.

## Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript (Vanilla JS)
- GitHub Pages

### Backend
- Node.js
- Express.js
- PostgreSQL
- Neon (Database Hosting)
- Gmail API (Email Integration)
- Render (Backend Hosting)

## Project Structure

```text
portfolio/
│
├── index.html
├── app.js
├── styles.css
├── sections.html
│
└── backend/
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   ├── routes/
    │   ├── services/
    │   └── utils/
    │
    ├── .env.example
    ├── .gitignore
    └── package.json
```

## Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/ishanshekharr/portfolio.git
cd portfolio
```

### 2. Run the frontend

You can use Python's local HTTP server:

```bash
python -m http.server 5500
```

Open `http://localhost:5500` in your browser.

### 3. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference and configure the required environment variables:

```env
PORT=3000
NODE_ENV=development
ALLOWED_ORIGIN=http://localhost:5500
DATABASE_URL=
GMAIL_CLIENT_ID=
GMAIL_CLIENT_SECRET=
GMAIL_REFRESH_TOKEN=
GMAIL_USER=
```

Never commit your `.env` file or expose credentials publicly.

### 4. Start the backend

```bash
npm start
```

The backend runs locally on `http://localhost:3000`.

## Deployment

| Component | Platform |
|---|---|
| Frontend | GitHub Pages |
| Backend | Render |
| Database | Neon PostgreSQL |
| Email Service | Gmail API |

## Contact

You can reach me through the contact form on my portfolio website.

- **GitHub:** [@ishanshekharr](https://github.com/ishanshekharr)
- **LinkedIn:** [Connect with me](https://linkedin.com/in/ishanshekhar1/)

---

*Built with curiosity, consistency, and a willingness to learn.*
