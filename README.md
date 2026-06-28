# 🎬 Cinemix v2 - Hybrid Movie Recommendation Engine

Cinemix v2 is a high-fidelity, interactive **Hybrid Movie Recommendation Engine** built using Django, Machine Learning, and the TMDB (The Movie Database) API. It combines **Content-Based Filtering (TF-IDF Cosine Similarity)** and **Collaborative Filtering** to calculate highly accurate, weighted similarity scores.

The interface is styled with a premium, responsive UI featuring floating ambient Aurora backdrops, custom slider controls, search autocompletes, and live metadata caching.

---

## 🚀 Key Features

*   **Hybrid Recommendation Algorithm**: Integrates content features (genres, overview, keywords, cast/crew) with collaborative filtering (user correlation matrices) using adjustable weights.
*   **Live TMDB API Integration**: Dynamically fetches movie posters, synopsis overviews, runtimes, and user ratings.
*   **Trending Movies Showcase**: Replaces standard blank homepages with a live grid of daily trending movies from TMDB on launch.
*   **Widescreen Best Match Spotlight**: Highlights the single highest-matching recommendation with full synopses, dynamic star ratings, and animated match percentage bars.
*   **Dynamic Search Chains**: Click any trending or recommended movie card to instantly trigger a new recommendation query for that film.
*   **Engine Tuning Drawer**: Sidebar panel allowing users to customize recommendation outputs, adjust content weights ($w_c$ vs $w_{col}$), filter by minimum score, and increase recommendation counts.
*   **Responsive Layouts**: Fully optimized for mobile, tablet, laptop, and 4K desktop viewports.

---

## 🛠️ Technology Stack

*   **Backend**: Python, Django
*   **Data Science / Machine Learning**: Pandas, NumPy, Scikit-Learn (TF-IDF Vectorizer & Cosine Similarity)
*   **Frontend**: Javascript (ES6), CSS3 Variables & Keyframe Animations, HTML5 Semantic Layouts
*   **APIs**: TMDB (The Movie Database)

---

## ⚙️ How the Recommendation Algorithm Works

The engine combines two ML approaches using a weighted correlation formula:

$$S_{hybrid} = w_{content} \cdot S_{content} + (1 - w_{content}) \cdot S_{collaborative}$$

1.  **Content-Based Filtering ($S_{content}$)**:
    *   Constructs tag strings using movie overviews, genres, cast, crew, and keywords.
    *   Converts text tags into numerical feature vectors using `TfidfVectorizer` (removing English stop words).
    *   Calculates the **Cosine Similarity** matrix across the vectors.
2.  **Collaborative Filtering ($S_{collaborative}$)**:
    *   Constructs a user-movie rating pivot table.
    *   Calculates correlation vectors using Pearson correlation for user reviews.
3.  **Weighted Combination**:
    *   Combines both similarity matrices using the adjustable slider parameter `w_content` to serve the final recommendation list.

---

## 📥 Installation and Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/movie-hybrid.git
cd movie-hybrid
```

### 2. Install Dependencies
Make sure you have Python 3.10+ installed:
```bash
pip install -r requirements.txt
```

### 3. Add Your TMDB API Key
Create a `.env` file or export your TMDB API Key:
```bash
# On Windows PowerShell
$env:TMDB_API_KEY="your_tmdb_api_key_here"

# On Linux/macOS
export TMDB_API_KEY="your_tmdb_api_key_here"
```

### 4. Run the Server
```bash
python manage.py runserver
```
Visit **[http://127.0.0.1:8000/](http://127.0.0.1:8000/)** in your browser!

---

## 📄 Resume Bullet Points (Copy & Paste)

If you are putting this project on your resume, here are high-impact bullet points you can use:

*   **Designed and implemented** a high-performance Hybrid Movie Recommendation System using Django, Pandas, and Scikit-Learn, combining Content-Based Filtering (TF-IDF & Cosine Similarity) and Collaborative Filtering.
*   **Integrated external TMDB REST APIs** to cache and serve live movie metadata, including synopsis details, runtimes, and user ratings, reducing API roundtrip latency.
*   **Engineered an adaptive, responsive front-end dashboard** featuring custom slider controls for weights ($w_c$ vs $w_{col}$), dynamic search history chains, and custom accordion sidebar drawers.
*   **Optimized model memory footprint** by capping inactive layout overflows and resolving grid responsiveness across laptop, tablet, and mobile breakpoints.
