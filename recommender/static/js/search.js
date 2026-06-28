// Handles search queries, button text transitions, and home logo redirects
document.addEventListener('DOMContentLoaded', () => {
    const btnGenerate = document.getElementById('btn_generate');
    const inputTitle = document.getElementById('movie_title_input');
    const logoBtn = document.getElementById('logoBtn');

    if (btnGenerate && inputTitle) {
        btnGenerate.addEventListener('click', () => triggerSearch());
        inputTitle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                triggerSearch();
            }
        });
    }

    // Logo click returns to homepage
    if (logoBtn) {
        logoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Clear input
            if (inputTitle) inputTitle.value = '';
            
            // Reset grid and spotlight
            const grid = document.getElementById('movie_grid');
            const featured = document.getElementById('featured');
            const gridTitle = document.getElementById('grid_title');
            if (grid) grid.innerHTML = '';
            if (featured) featured.innerHTML = '';
            if (gridTitle) gridTitle.style.display = 'none';

            // Show trending grid
            const trendingShowcase = document.getElementById('trending_showcase');
            if (trendingShowcase) {
                trendingShowcase.style.display = 'block';
            }
            
            // Scroll smoothly to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Make trending showcase cards clickable to search directly
    const trendingCards = document.querySelectorAll('.trending-card');
    trendingCards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            if (title && inputTitle) {
                inputTitle.value = title;
                triggerSearch(title);
            }
        });
    });

    // Make triggerSearch globally accessible so cards can call it
    window.triggerSearch = triggerSearch;

    function triggerSearch(customTitle) {
        const title = customTitle || (inputTitle ? inputTitle.value.trim() : '');
        if (!title) {
            alert('Please enter or select a movie title to search!');
            return;
        }

        // Close sidebar if open on mobile for better visibility
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('open') && window.innerWidth <= 768) {
            sidebar.classList.remove('open');
        }

        // Hide trending showcase during search
        const trendingShowcase = document.getElementById('trending_showcase');
        if (trendingShowcase) {
            trendingShowcase.style.display = 'none';
        }

        const wContent = document.getElementById('w_content').value;
        const topN = document.getElementById('top_n').value;
        const minScore = document.getElementById('min_score').value;

        showLoading();

        // Animate search button text sequence
        animateButtonText(() => {
            // Retrieve CSRF token
            const csrfTokenEl = document.querySelector('[name=csrfmiddlewaretoken]');
            const csrfToken = csrfTokenEl ? csrfTokenEl.value : '';

            // Prepare POST request body as URL-encoded form data
            const bodyParams = new URLSearchParams();
            bodyParams.append('movie_title', title);
            bodyParams.append('w_content', wContent);
            bodyParams.append('top_n', topN);
            bodyParams.append('min_score', minScore);

            fetch('/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'X-CSRFToken': csrfToken
                },
                body: bodyParams.toString()
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                if (window.renderRecommendations) {
                    window.renderRecommendations(data.recommendations);
                }
            })
            .catch(error => {
                console.error('Error fetching recommendations:', error);
                if (window.renderErrorState) {
                    window.renderErrorState();
                }
            });
        });
    }

    function animateButtonText(callback) {
        if (!btnGenerate) {
            callback();
            return;
        }

        const steps = [
            "Finding Similar Movies...",
            "Matching Genres...",
            "Calculating Scores..."
        ];

        let index = 0;
        btnGenerate.innerText = steps[0];

        const timer = setInterval(() => {
            index++;
            if (index < steps.length) {
                btnGenerate.innerText = steps[index];
            } else {
                clearInterval(timer);
                btnGenerate.innerText = "Done";
                setTimeout(() => {
                    btnGenerate.innerText = "Recommend Movies";
                    btnGenerate.disabled = false;
                    callback();
                }, 300);
            }
        }, 450); // total sequence takes ~1.3 seconds
    }

    function showLoading() {
        const grid = document.getElementById('movie_grid');
        const featured = document.getElementById('featured');
        const gridTitle = document.getElementById('grid_title');
        
        if (gridTitle) gridTitle.style.display = 'none';
        if (featured) featured.innerHTML = '';
        
        if (grid) {
            let skeletons = '';
            const cardCount = parseInt(document.getElementById('top_n').value) || 10;
            for (let i = 0; i < cardCount - 1; i++) { // offset by 1 for spotlight
                skeletons += `
                <div class="movie-card">
                    <div class="card-poster-wrapper skeleton"></div>
                    <div class="card-info">
                        <div class="card-title skeleton" style="height: 1.2rem; width: 85%; margin-bottom: 0.5rem; border-radius: 4px;"></div>
                        <div class="card-title skeleton" style="height: 1.2rem; width: 60%; margin-bottom: 1rem; border-radius: 4px;"></div>
                        <div class="card-score-container">
                            <div class="skeleton" style="height: 4px; width: 100%; border-radius: 2px; margin-top: 0.25rem;"></div>
                        </div>
                    </div>
                </div>`;
            }
            grid.innerHTML = skeletons;
        }

        // Disable button during load
        if (btnGenerate) {
            btnGenerate.disabled = true;
        }
    }
});
