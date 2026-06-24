<div align="center">
  <h1>ReviewScope AI </h1>
  <p><strong>AI-powered SaaS for analyzing Google Play Store reviews, featuring automated sentiment classification and topic extraction using IndoBERT.</strong></p>
</div>

<hr />

## 🌟 Overview

ReviewScope AI is a full-stack, production-ready platform designed to empower developers and product managers. It automatically scrapes reviews from any Google Play Store application and uses deep learning (IndoBERT) to classify sentiments, extract top complaints, and identify what users appreciate the most.

## ✨ Key Features

- 🔍 **Google Play Store Scraping**: Automatically fetch up to 1000 latest reviews from any Play Store app URL in seconds.
- 🧠 **Sentiment Analysis**: Uses **IndoBERT** to classify reviews into Positive, Neutral, or Negative, independent of the user's star rating.
- 📊 **Topic Extraction**: Instantly discover the most frequently mentioned complaints and appreciations using AI keyword grouping.
- 🤬 **Profanity Detection**: Filters and ranks reviews containing inappropriate language.
- 🤖 **AI Insight Generator**: Automatically generates an executive summary based on statistical data.
- 📑 **Export Data**: Download the full analysis report to Excel (`.xlsx`) or PDF format for deeper analytics and sharing.
- 🎨 **Premium UI/UX**: Built with a sleek, modern, "Glassmorphism" design using Next.js and Tailwind CSS.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, Tailwind CSS, shadcn/ui, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.12, SQLAlchemy, Google Play Scraper.
- **NLP Models**: Transformers (IndoBERT for Sentiment), KeyBERT (for Topic Extraction).
- **Database**: PostgreSQL 15 / SQLite (fallback).
- **Deployment**: Docker, Docker Compose.

---

## 🚀 Installation & Deployment

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/) installed on your machine.
- Git.

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dffanzm/ReviewScope-AI.git
   cd ReviewScope-AI
   ```

2. **Configure Environment Variables:**
   Copy the example environment files and adjust them if necessary.
   ```bash
   cp .env.example .env
   ```

3. **Build and Run with Docker Compose:**
   ```bash
   docker-compose up -d --build
   ```
   *Note: The first build might take a few minutes as it downloads the NLP models (IndoBERT).*

4. **Access the Application:**
   - **Frontend UI**: [http://localhost:3000](http://localhost:3000)
   - **Backend API (Swagger Docs)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 📖 How to Use (Tata Cara Penggunaan)

1. **Open the Dashboard**
   Navigate to [http://localhost:3000/dashboard](http://localhost:3000/dashboard) in your browser.
   
2. **Find an App on Google Play**
   Go to the [Google Play Store](https://play.google.com/store/apps) and find the app you want to analyze. Copy the URL from your browser's address bar.
   *(Example: `https://play.google.com/store/apps/details?id=com.whatsapp`)*

3. **Start Analysis**
   Paste the URL into the search bar on the ReviewScope AI Dashboard and click **"Analyze Now"**.
   - The AI will begin scraping the latest reviews.
   - You can monitor the real-time process in the **Developer Logs Terminal** below the search bar.
   - *Please wait 1-2 minutes for the NLP models to process the data.*

4. **View the Results**
   Once finished, you will be redirected to the Analysis Detail page. Here you can explore:
   - **Overview Tab:** See the sentiment distribution (Pie Chart) and rating distribution (Bar Chart).
   - **Topics & Complaints Tab:** View progress bars of the most frequent positive and negative keywords.
   - **Raw Reviews Tab:** Read through individual user reviews, complete with their AI-assigned sentiment tags.

5. **Export the Report**
   Click the **Export PDF** or **Export Excel** buttons at the top right of the Analysis page to download a copy of the insights for your team or stakeholders.

6. **History**
   You can view all your previously analyzed apps by navigating to the **"Analysis History"** menu in the left sidebar. From there, you can re-open past analyses or delete them.

---

## 📁 Folder Structure

- `frontend/`: Contains the Next.js web application, React components, and UI styling.
- `backend/`: Contains the FastAPI application, NLP processing logic, scraping scripts, and database models.

## 📝 License

This project is licensed under the [MIT License](LICENSE).
