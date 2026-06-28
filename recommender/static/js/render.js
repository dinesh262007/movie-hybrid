// Handles dynamic rendering of results, star rating loops, best matches, and empty states
(function() {
    window.renderRecommendations = function(recs) {
        resetSearchButton();

        const grid = document.getElementById('movie_grid');
        const featured = document.getElementById('featured');
        const gridTitle = document.getElementById('grid_title');

        if (!grid) return;

        // Clear contents
        grid.innerHTML = '';
        if (featured) featured.innerHTML = '';

        if (!recs || recs.length === 0) {
            window.renderEmptyState();
            return;
        }

        // Show grid title
        if (gridTitle) gridTitle.style.display = 'block';

        // 1. BEST MATCH Spotlight Section
        const topMovie = recs[0];
        const topMatchPercent = Math.round(topMovie.score * 100);
        
        // Generate Star rating markup (rating out of 10 converted to 5 stars)
        const starsHtml = getStarsHtml(topMovie.rating);

        if (featured) {
            featured.innerHTML = `
            <div class="featured-card fade-in-up">
                <div class="featured-card-glow"></div>
                <div class="featured-content">
                    <div class="featured-poster">
                        <img src="${topMovie.poster}" alt="${topMovie.title}" onerror="this.src='https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=300&auto=format&fit=crop'">
                    </div>
                    <div class="featured-details">
                        <div class="spotlight-badge">
                            🏆 Best Match
                        </div>
                        <h2>${topMovie.title}</h2>
                        
                        <div class="stars-rating" title="TMDB Rating: ${topMovie.rating}/10">
                            ${starsHtml} <span style="font-size: 0.85rem; color: var(--text-muted); margin-left: 0.25rem;">(${topMovie.rating})</span>
                        </div>

                        <div class="featured-meta-row">
                            <span class="featured-meta-item">📅 Released: ${topMovie.year}</span>
                            <span class="featured-meta-item">⏱ Runtime: ${topMovie.runtime}</span>
                            <span style="color: var(--primary); font-weight: 500; margin-left: 0.5rem;">${topMovie.genres}</span>
                        </div>

                        <p class="featured-overview">
                            ${topMovie.overview}
                        </p>

                        <div class="featured-match-info">
                            <span class="featured-match-percent">${topMatchPercent}% Match</span>
                            <div class="featured-match-bar-wrapper">
                                <div class="card-score-bar-track">
                                    <div class="card-score-bar-fill" id="spotlight_fill" style="width: 0%"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;

            // Trigger progress bar animation
            setTimeout(() => {
                const fill = document.getElementById('spotlight_fill');
                if (fill) fill.style.width = `${topMatchPercent}%`;
            }, 50);
        }

        // 2. GRID Recommendations Section ("More Like This")
        const gridMovies = recs.slice(1);
        
        if (gridMovies.length === 0) {
            grid.innerHTML = `
            <div class="no-results" style="border: none; background: transparent;">
                <h3>End of matches</h3>
                <p>Increase your recommendations count in the Controls panel to see more.</p>
            </div>`;
            return;
        }

        let gridHtml = '';
        gridMovies.forEach((movie, index) => {
            const matchPercent = Math.round(movie.score * 100);
            
            // Badge color classification
            let badgeClass = 'badge-low';
            if (matchPercent >= 75) {
                badgeClass = 'badge-high';
            } else if (matchPercent >= 45) {
                badgeClass = 'badge-mid';
            }

            // Stagger delay class
            const delayClass = `delay-${(index % 8) + 1}`;

            gridHtml += `
            <div class="movie-card recommendation-card fade-in-up ${delayClass}" data-title="${movie.title}">
                <div class="card-poster-wrapper">
                    <span class="card-badge ${badgeClass}">⭐ ${matchPercent}%</span>
                    <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=300&auto=format&fit=crop'">
                </div>
                <div class="card-info">
                    <h3 class="card-title" title="${movie.title}">${movie.title}</h3>
                    <div class="card-meta">
                        <span class="card-meta-genre" title="${movie.genres}">${movie.genres}</span>
                        <span class="card-meta-year">${movie.year}</span>
                    </div>
                    <button class="card-btn">View Details →</button>
                </div>
            </div>`;
        });

        grid.innerHTML = gridHtml;

        // Make recommendation cards clickable to search again
        setTimeout(() => {
            const recCards = document.querySelectorAll('.recommendation-card');
            recCards.forEach(card => {
                card.addEventListener('click', () => {
                    const title = card.getAttribute('data-title');
                    if (title) {
                        const inputTitle = document.getElementById('movie_title_input');
                        if (inputTitle) inputTitle.value = title;
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        if (window.triggerSearch) {
                            window.triggerSearch(title);
                        }
                    }
                });
            });
        }, 150);
    };

    function getStarsHtml(rating) {
        if (!rating || rating === 'N/A') return '☆☆☆☆☆';
        // Map 0-10 rating to 0-5 stars
        const filledStars = Math.round(rating / 2);
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= filledStars) {
                stars += '★';
            } else {
                stars += '☆';
            }
        }
        return stars;
    }

    window.renderEmptyState = function() {
        resetSearchButton();
        const grid = document.getElementById('movie_grid');
        const featured = document.getElementById('featured');
        const gridTitle = document.getElementById('grid_title');

        if (gridTitle) gridTitle.style.display = 'none';
        if (featured) featured.innerHTML = '';

        if (grid) {
            grid.innerHTML = `
            <div class="no-results fade-in-up">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 16.318A4.486 4.486 0 0 0 12.016 15a4.486 4.486 0 0 0-3.198 1.318M9 10.5h.008v.008H9V10.5Zm6 0h.008v.008H15V10.5Zm1.254-1.314a9 9 0 1 1-12.508 0 9 9 0 0 1 12.508 0Z" />
                </svg>
                <h3>No Recommendations Found</h3>
                <p>We couldn't find matches under the current configurations. Try searching for a different movie title, increasing the Content Weight, or lowering the Minimum Score threshold in the controls panel.</p>
            </div>`;
        }
    };

    window.renderErrorState = function() {
        resetSearchButton();
        const grid = document.getElementById('movie_grid');
        const featured = document.getElementById('featured');
        const gridTitle = document.getElementById('grid_title');

        if (gridTitle) gridTitle.style.display = 'none';
        if (featured) featured.innerHTML = '';

        if (grid) {
            grid.innerHTML = `
            <div class="no-results fade-in-up" style="border-color: rgba(239, 68, 68, 0.2);">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="stroke: #ef4444;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 7.5h.008v.008H12v-.008Z" />
                </svg>
                <h3 style="color: #f87171;">Engine Connection Failed</h3>
                <p>There was a problem communicating with the recommendation engine server. Please make sure the Django server is running correctly and your network is online.</p>
            </div>`;
        }
    };

    function resetSearchButton() {
        const btnGenerate = document.getElementById('btn_generate');
        if (btnGenerate) {
            btnGenerate.disabled = false;
            btnGenerate.innerText = 'Recommend Movies';
        }
    }
})();
