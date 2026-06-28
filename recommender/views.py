import os
import requests
import numpy as np
from django.shortcuts import render
from django.http import JsonResponse
from recommender.apps import RecommenderConfig

# Helper to normalize titles
def normalize_title(title):
    t = str(title).strip().lower()
    for article in [', the', ', a', ', an']:
        if t.endswith(article):
            t = article[2:] + ' ' + t[:-len(article)]
            break
    return t.strip()

# Global in-memory cache to prevent redundant TMDB API requests and connection resets
MOVIE_DATA_CACHE = {}
MOVIE_DETAILS_CACHE = {}
TRENDING_CACHE = []

# TMDB Genre ID Mapping
TMDB_GENRES = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
    27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
    10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
}

# Helper to fetch movie metadata and details from TMDB
def get_movie_data(movie_title, get_full_details=False):
    normalized = normalize_title(movie_title)
    
    # Check cache first
    if normalized in MOVIE_DATA_CACHE:
        data = MOVIE_DATA_CACHE[normalized]
        if not get_full_details or data.get('has_full_details'):
            return data
    else:
        data = {
            "title": movie_title,
            "poster": "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=300&auto=format&fit=crop",
            "year": "N/A",
            "rating": 0.0,
            "genres": "Unknown",
            "overview": "No description available.",
            "runtime": "N/A",
            "has_full_details": False,
            "id": None
        }

    api_key = os.getenv("TMDB_API_KEY", "")
    if not api_key or api_key == "your_api_key_here":
        return data

    try:
        # Step 1: Search movie if ID is not known
        if not data.get('id'):
            url = f"https://api.themoviedb.org/3/search/movie?api_key={api_key}&query={movie_title}"
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                results = response.json().get('results', [])
                if results:
                    best_match = results[0]
                    data['id'] = best_match.get('id')
                    if best_match.get('poster_path'):
                        data['poster'] = f"https://image.tmdb.org/t/p/w500{best_match['poster_path']}"
                    data['year'] = best_match.get('release_date', '')[:4] if best_match.get('release_date') else "N/A"
                    data['rating'] = round(best_match.get('vote_average', 0.0), 1)
                    data['overview'] = best_match.get('overview', "No description available.")
                    
                    # Map genres
                    genre_ids = best_match.get('genre_ids', [])
                    genre_names = [TMDB_GENRES[gid] for gid in genre_ids if gid in TMDB_GENRES]
                    data['genres'] = " • ".join(genre_names[:2]) if genre_names else "Unknown"

        # Step 2: Fetch detailed runtime if full details requested and not already fetched
        if get_full_details and data.get('id') and not data.get('has_full_details'):
            movie_id = data['id']
            if movie_id in MOVIE_DETAILS_CACHE:
                details = MOVIE_DETAILS_CACHE[movie_id]
            else:
                detail_url = f"https://api.themoviedb.org/3/movie/{movie_id}?api_key={api_key}"
                detail_res = requests.get(detail_url, timeout=5)
                if detail_res.status_code == 200:
                    details = detail_res.json()
                    MOVIE_DETAILS_CACHE[movie_id] = details
                else:
                    details = {}
            
            if details:
                data['runtime'] = f"{details.get('runtime')} min" if details.get('runtime') else "N/A"
                if details.get('genres'):
                    data['genres'] = " • ".join([g['name'] for g in details['genres']])
                data['has_full_details'] = True

        # Cache data
        MOVIE_DATA_CACHE[normalized] = data
        return data
    except Exception:
        pass

    return data

# Fetch trending movies to showcase on homepage load
def get_trending_movies():
    global TRENDING_CACHE
    if TRENDING_CACHE:
        return TRENDING_CACHE

    api_key = os.getenv("TMDB_API_KEY", "")
    
    # Fallback to popular movies in our dataset if no TMDB API key is provided
    fallback_movies = [
        "Interstellar", "The Dark Knight", "Inception", "Avatar", 
        "The Matrix", "Iron Man", "Titanic", "Fight Club",
        "Forrest Gump", "Pulp Fiction", "The Shawshank Redemption", "Gladiator"
    ]
    
    if not api_key or api_key == "your_api_key_here":
        results = []
        for title in fallback_movies[:12]:
            data = get_movie_data(title)
            results.append({
                "title": data["title"],
                "poster": data["poster"],
                "year": data["year"],
                "rating": data["rating"],
                "genres": data["genres"]
            })
        TRENDING_CACHE = results
        return TRENDING_CACHE

    try:
        url = f"https://api.themoviedb.org/3/trending/movie/day?api_key={api_key}"
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            trending_list = response.json().get('results', [])
            results = []
            for item in trending_list[:12]:
                genre_ids = item.get('genre_ids', [])
                genre_names = [TMDB_GENRES[gid] for gid in genre_ids if gid in TMDB_GENRES]
                results.append({
                    "title": item.get('title'),
                    "poster": f"https://image.tmdb.org/t/p/w500{item.get('poster_path')}" if item.get('poster_path') else "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=300&auto=format&fit=crop",
                    "year": item.get('release_date', '')[:4] if item.get('release_date') else "N/A",
                    "rating": round(item.get('vote_average', 0.0), 1),
                    "genres": " • ".join(genre_names[:2]) if genre_names else "Unknown"
                })
            TRENDING_CACHE = results
            return TRENDING_CACHE
    except Exception:
        pass

    # Fallback in case of exceptions
    results = []
    for title in fallback_movies[:12]:
        data = get_movie_data(title)
        results.append({
            "title": data["title"],
            "poster": data["poster"],
            "year": data["year"],
            "rating": data["rating"],
            "genres": data["genres"]
        })
    TRENDING_CACHE = results
    return TRENDING_CACHE

# Hybrid Recommendation Engine
def get_recommendations(movie_name, w_c=0.6, top_n=10, min_score=0.0):
    new_df = RecommenderConfig.new_df
    similarity = RecommenderConfig.similarity
    pt = RecommenderConfig.pt
    similarity_scores = RecommenderConfig.similarity_scores

    if new_df is None or similarity is None:
        return []

    clean_input = normalize_title(movie_name)
    w_col = 1.0 - w_c

    # 1. Content Recommendations
    matching_indices = np.where(new_df['normalized_title'] == clean_input)[0]
    content_recs = {}
    if len(matching_indices) > 0:
        movie_index = matching_indices[0]
        distances = similarity[movie_index]
        sorted_movies = sorted(list(enumerate(distances)), key=lambda x: x[1], reverse=True)[1:31]
        for idx, score in sorted_movies:
            name = new_df.iloc[idx].title
            content_recs[normalize_title(name)] = float(score)

    # 2. Collaborative Recommendations
    collab_recs = {}
    if pt is not None and similarity_scores is not None:
        cleaned_titles_array = np.array(pt.index)
        matching_collab = np.where(cleaned_titles_array == clean_input)[0]
        if len(matching_collab) > 0:
            collab_idx = matching_collab[0]
            distances = similarity_scores[collab_idx]
            movie_list = sorted(list(enumerate(distances)), reverse=True, key=lambda x: x[1])[1:31]
            for idx, score in movie_list:
                collab_recs[pt.index[idx]] = float(score)

    if not content_recs and not collab_recs:
        return []

    # Normalize scores
    max_c = max(content_recs.values()) if content_recs else 1.0
    max_col = max(collab_recs.values()) if collab_recs else 1.0

    all_movies = set(content_recs.keys()) | set(collab_recs.keys())

    hybrid_scores = {}
    for movie in all_movies:
        c_score = content_recs.get(movie, 0.0) / max_c
        col_score = collab_recs.get(movie, 0.0) / max_col
        h_score = w_c * c_score + w_col * col_score
        
        if h_score >= min_score:
            hybrid_scores[movie] = h_score

    sorted_hybrid = sorted(hybrid_scores.items(), key=lambda x: x[1], reverse=True)[:top_n]

    results = []
    for i, (movie_clean, score) in enumerate(sorted_hybrid):
        matching = new_df[new_df['normalized_title'] == movie_clean]
        if not matching.empty:
            orig_title = matching.iloc[0].title
        else:
            orig_title = movie_clean.title()
        
        # Load full runtime and descriptions for the Best Match (top recommendation)
        get_full = (i == 0)
        metadata = get_movie_data(orig_title, get_full_details=get_full)
        
        results.append({
            "title": orig_title,
            "score": round(score, 2),
            "poster": metadata["poster"],
            "year": metadata["year"],
            "rating": metadata["rating"],
            "genres": metadata["genres"],
            "overview": metadata["overview"],
            "runtime": metadata["runtime"]
        })

    return results

def index(request):
    if request.method == "POST":
        movie_title = request.POST.get("movie_title", "")
        w_content = float(request.POST.get("w_content", 0.6))
        top_n = int(request.POST.get("top_n", 10))
        min_score = float(request.POST.get("min_score", 0.0))
        
        recs = get_recommendations(movie_title, w_content, top_n, min_score)
        return JsonResponse({"recommendations": recs})
        
    # GET request: load index page with list of movies and trending showcase
    movie_list = []
    if RecommenderConfig.new_df is not None:
        movie_list = list(RecommenderConfig.new_df['title'].values)
        
    trending = get_trending_movies()
    return render(request, "recommender/index.html", {
        "movie_list": movie_list,
        "trending_movies": trending
    })

