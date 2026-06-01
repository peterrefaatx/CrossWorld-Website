# CrossWorld Spain Services 🇪🇸

> Professional immigration and residency services platform for Spain

[![Live Site](https://img.shields.io/badge/Live-www.crossworldspain.com-blue)](https://www.crossworldspain.com)
[![Backend](https://img.shields.io/badge/Backend-Render-green)](https://crossworld-backend.onrender.com)
[![License](https://img.shields.io/badge/License-Private-red)]()

A modern, bilingual (Arabic/English) full-stack web application providing comprehensive immigration and visa services for Spain, including Digital Nomad visas, Non-Lucrativa residency, and Arraigo programs.

---

## ✨ Features

### 🌐 Frontend
- **Bilingual Support**: Full Arabic (RTL) and English support with i18next
- **Modern UI**: Built with React 18, TailwindCSS, and Shadcn/ui components
- **Smooth Animations**: Framer Motion for engaging user experience
- **Responsive Design**: Mobile-first approach, optimized for all devices
- **SEO Optimized**: Meta tags, sitemap, structured data
- **Dark Mode**: Theme switching support

### 📰 Content Management
- **Dynamic News Feed**: Aggregates from multiple sources
  - Own articles (managed via admin panel)
  - Spain in Arabic RSS feed
  - Parainmigrantes RSS feed (with automatic Spanish→Arabic translation)
- **Static CDN Delivery**: All feeds cached on Cloudinary CDN for fast loading
- **Auto Translation**: Parainmigrantes articles automatically translated to Arabic using MyMemory API

### 🔐 Admin Dashboard
- **Secure Authentication**: JWT-based auth system
- **Article Management**: Create, edit, publish articles with rich text editor
- **Image Upload**: Cloudinary integration with automatic WebP conversion and optimization
- **Testimonials Management**: Add and manage client testimonials
- **Submission Tracking**: View and manage contact form submissions

### 🚀 Performance
- **Image Optimization**: Automatic WebP conversion, resizing, and compression
- **CDN Integration**: Cloudinary for images and static JSON files
- **Code Splitting**: Optimized bundle sizes with Vite
- **Lazy Loading**: Images and components loaded on demand

---

## 🏗️ Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router v6
- **Styling**: TailwindCSS + Shadcn/ui
- **Animations**: Framer Motion
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form + Zod validation
- **i18n**: i18next + react-i18next
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js + Express
- **Database**: MongoDB (via Mongoose)
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer + Cloudinary
- **Image Processing**: Sharp
- **RSS Parsing**: rss-parser
- **Translation**: MyMemory Translation API
- **Logging**: Winston

### DevOps & Deployment
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Render
- **CDN**: Cloudinary
- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions (via Vercel/Render auto-deploy)

---

## 📁 Project Structure

```
crossworld-website/
├── backend/                    # Backend API server
│   ├── config/                # Configuration files
│   │   ├── cloudinary.js      # Cloudinary setup
│   │   ├── database.js        # MongoDB connection
│   │   └── logger.js          # Winston logger
│   ├── db/                    # Database layer
│   │   ├── database.js        # Database operations
│   │   └── memoryDb.js        # In-memory fallback
│   ├── middleware/            # Express middleware
│   │   └── auth.js            # JWT authentication
│   ├── models/                # Mongoose models
│   │   ├── Article.js
│   │   ├── Testimonial.js
│   │   ├── Submission.js
│   │   └── User.js
│   ├── routes/                # API routes
│   │   ├── articles.js        # Article CRUD
│   │   ├── auth.js            # Authentication
│   │   ├── rss.js             # RSS feeds
│   │   ├── testimonials.js    # Testimonials
│   │   ├── submissions.js     # Contact forms
│   │   └── upload.js          # Image upload
│   ├── scripts/               # Utility scripts
│   │   ├── createAdmin.js     # Create admin user
│   │   └── backup-db.js       # Database backup
│   ├── utils/                 # Utilities
│   │   └── publishStatic.js   # CDN publishing
│   ├── uploads/               # Local file storage
│   │   ├── articles.json      # Static articles
│   │   ├── testimonials.json  # Static testimonials
│   │   ├── spain-in-arabic.json
│   │   └── parainmigrantes.json
│   ├── .env.example           # Environment template
│   ├── package.json
│   └── server.js              # Main server file
│
├── src/                       # Frontend source
│   ├── api/                   # API client
│   │   └── apiClient.js       # Axios instance
│   ├── components/            # React components
│   │   ├── admin/             # Admin dashboard
│   │   ├── home/              # Homepage sections
│   │   ├── layout/            # Layout components
│   │   └── ui/                # Shadcn/ui components
│   ├── config/                # Frontend config
│   ├── data/                  # Static data
│   ├── hooks/                 # Custom React hooks
│   ├── i18n/                  # Internationalization
│   │   └── locales/           # Translation files
│   │       ├── ar.json        # Arabic
│   │       └── en.json        # English
│   ├── lib/                   # Utilities
│   ├── pages/                 # Page components
│   │   ├── Home.jsx
│   │   ├── ArticlesList.jsx
│   │   ├── Contact.jsx
│   │   └── admin/             # Admin pages
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
│
├── public/                    # Static assets
│   ├── images/                # Images
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
│
├── .env.example               # Environment template
├── .gitignore
├── package.json
├── vite.config.js             # Vite configuration
├── tailwind.config.js         # Tailwind configuration
└── README.md                  # This file
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for image hosting)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/peterrefaatx/CrossWorld-Website.git
cd CrossWorld-Website
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install backend dependencies**
```bash
cd backend
npm install
cd ..
```

4. **Configure environment variables**

Create `.env` in root:
```env
VITE_API_URL=http://localhost:5000/api
VITE_ARTICLES_JSON_URL=https://res.cloudinary.com/duh0e0obh/raw/upload/crossworld/articles.json
VITE_SPAIN_IN_ARABIC_JSON_URL=https://res.cloudinary.com/duh0e0obh/raw/upload/crossworld/spain-in-arabic.json
VITE_TESTIMONIALS_JSON_URL=https://res.cloudinary.com/duh0e0obh/raw/upload/crossworld/testimonials.json
VITE_PARA_INMIGRANTES_JSON_URL=https://res.cloudinary.com/duh0e0obh/raw/upload/crossworld/parainmigrantes.json
```

Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key_change_this
FRONTEND_URL=http://localhost:5173

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

5. **Create admin user**
```bash
cd backend
node scripts/createAdmin.js
cd ..
```

### Running Locally

**Option 1: Run both servers separately**

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
npm run dev
```

**Option 2: Use convenience scripts**

Windows:
```bash
run-localhost.bat
```

Linux/Mac:
```bash
./run-localhost.sh
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Admin Panel**: http://localhost:5173/admin/login

**Default Admin Credentials:**
- Email: `admin@crossworld.com`
- Password: `admin123` (change after first login)

---

## 🌍 Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables:
   - `VITE_API_URL`
   - `VITE_ARTICLES_JSON_URL`
   - `VITE_SPAIN_IN_ARABIC_JSON_URL`
   - `VITE_TESTIMONIALS_JSON_URL`
   - `VITE_PARA_INMIGRANTES_JSON_URL`
4. Deploy

### Backend (Render)

1. Create new Web Service in Render
2. Connect GitHub repository
3. Set build command: `cd backend && npm install`
4. Set start command: `cd backend && npm start`
5. Add environment variables (all from `backend/.env.example`)
6. Deploy

---

## 📚 Services Offered

### 1. Digital Nomad Visa (تأشيرة الرحل الرقميين)
For remote workers and freelancers - legal residency in Spain while working for clients outside Spain.

### 2. Non-Lucrativa Visa (تأشيرة الإقامة غير الربحية)
For residents with stable income from outside Spain without needing to work inside Spain.

### 3. Arraigo Sociolaboral (إقامة Arraigo Sociolaboral)
For residents in Spain - regularize legal status through employment contract and social integration.

### 4. Arraigo Socioformativo (إقامة Arraigo Socioformativo)
Legal residency through official training - opportunity to study and work part-time in Spain.

### 5. Arraigo Segunda Oportunidad
Second chance for those who lost previous residency - multiple paths to obtain new residency.

### 6. Regularización Excepcional
Limited opportunity to regularize status - simplified conditions and fast processing.

---

## 🔧 Key Features Explained

### Automatic Translation System
Parainmigrantes RSS feed articles are automatically translated from Spanish to Arabic:
- **API**: MyMemory Translation API (free, no API key required)
- **Process**: Fetches RSS → Translates title & description → Caches in CDN
- **Frequency**: Updates every 30 minutes
- **Fallback**: Original Spanish text if translation fails

### Static CDN Architecture
All dynamic content is pre-generated and cached on Cloudinary CDN:
- **Articles**: Own articles from database
- **RSS Feeds**: Spain in Arabic, Parainmigrantes
- **Testimonials**: Client testimonials
- **Benefits**: Fast loading, reduced backend load, works even if backend sleeps

### Image Optimization Pipeline
All uploaded images are automatically optimized:
1. Convert to WebP format
2. Resize to max 1920x1920px
3. Compress with quality 80
4. Upload to Cloudinary CDN
5. Result: 60-70% file size reduction

---

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Environment variable protection
- Secure HTTP headers
- Rate limiting (planned)

---

## 📊 API Endpoints

### Public Endpoints
- `GET /api/v1/articles` - Get published articles
- `GET /api/v1/rss/spain-in-arabic` - Spain in Arabic feed
- `GET /api/v1/rss/parainmigrantes` - Parainmigrantes feed
- `GET /api/v1/testimonials` - Get testimonials
- `POST /api/v1/submissions` - Submit contact form

### Protected Endpoints (Require JWT)
- `POST /api/v1/articles` - Create article
- `PUT /api/v1/articles/:id` - Update article
- `DELETE /api/v1/articles/:id` - Delete article
- `POST /api/v1/upload` - Upload image
- `GET /api/v1/submissions` - Get all submissions

### Authentication
- `POST /api/v1/auth/login` - Admin login
- `POST /api/v1/auth/register` - Register admin (disabled in production)

---

## 🧪 Testing

```bash
# Frontend tests (if configured)
npm test

# Backend tests (if configured)
cd backend
npm test
```

---

## 📝 Environment Variables

### Frontend (.env)
```env
VITE_API_URL                    # Backend API URL
VITE_ARTICLES_JSON_URL          # Cloudinary articles URL
VITE_SPAIN_IN_ARABIC_JSON_URL   # Cloudinary Spain feed URL
VITE_TESTIMONIALS_JSON_URL      # Cloudinary testimonials URL
VITE_PARA_INMIGRANTES_JSON_URL  # Cloudinary Para feed URL
```

### Backend (backend/.env)
```env
PORT                    # Server port (default: 5000)
NODE_ENV                # Environment (development/production)
MONGODB_URI             # MongoDB connection string
JWT_SECRET              # JWT signing secret
FRONTEND_URL            # Frontend URL for CORS
CLOUDINARY_CLOUD_NAME   # Cloudinary cloud name
CLOUDINARY_API_KEY      # Cloudinary API key
CLOUDINARY_API_SECRET   # Cloudinary API secret
```

---

## 🤝 Contributing

This is a private project. For inquiries, contact the development team.

---

## 📞 Contact Information

- **Website**: [www.crossworldspain.com](https://www.crossworldspain.com)
- **WhatsApp**: +34 604 811 874
- **Email**: info@crossworldspain.com
- **Location**: Madrid, España
- **Facebook Page**: [CrossWorld Spain Services](https://www.facebook.com/crossworldspain/)
- **Facebook Group**: [الإقامة في إسبانيا](https://www.facebook.com/groups/808772868210091)

---

## 📄 License

© 2026 CrossWorld Spain Services. All rights reserved.

---

## 🙏 Acknowledgments

- React team for the amazing framework
- Vercel for seamless frontend hosting
- Render for reliable backend hosting
- Cloudinary for powerful media management
- MyMemory for free translation API
- All open-source contributors

---

**Built with ❤️ for helping people achieve their dreams in Spain**
