// TMDb API Configuration
// IMPORTANT: Please get your own API key at https://www.themoviedb.org/documentation/api
const API_KEY = 'YOUR_TMDB_API_KEY_HERE'; // Add your TMDb API key here
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const IMG_BACKDROP_URL = 'https://image.tmdb.org/t/p/original';

// Global State
let currentQuery = '';

// DOM Elements
const movieGrid = document.getElementById('movieGrid');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const resultsInfo = document.getElementById('resultsInfo');
const movieModal = document.getElementById('movieModal');
const closeModal = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');

// Initialize the app
init();

async function init() {
    displayLoading();
    // Fetch initial popular movies if no search
    if (!currentQuery) {
        await fetchPopularMovies();
    }
}

async function fetchMovies(url) {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
        displayMessage('Error: Missing API Key', 'Please add your TMDb API key to script.js to start searching for movies.', 'https://www.themoviedb.org/settings/api');
        return [];
    }
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.results) {
            return data.results;
        } else {
            console.error('API Error:', data.status_message);
            return [];
        }
    } catch (error) {
        console.error('Fetch Error:', error);
        return [];
    }
}

async function fetchPopularMovies() {
    const url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`;
    const movies = await fetchMovies(url);
    renderMovies(movies, 'Popular Movies');
}

async function searchMovies(query) {
    if (!query) return;
    displayLoading();
    currentQuery = query;
    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1&include_adult=false`;
    const movies = await fetchMovies(url);
    renderMovies(movies, `Search Results for "${query}"`);
}

function renderMovies(movies, title) {
    resultsInfo.innerHTML = `<h2>${title}</h2>`;
    movieGrid.innerHTML = '';
    
    if (movies.length === 0) {
        displayEmpty();
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        
        const posterPath = movie.poster_path 
            ? `${IMG_BASE_URL}${movie.poster_path}` 
            : 'https://via.placeholder.com/500x750?text=No+Poster+Available';
        
        movieCard.innerHTML = `
            <div class="poster-container">
                <img src="${posterPath}" alt="${movie.title}" loading="lazy">
                <div class="rating-badge">${movie.vote_average.toFixed(1)}</div>
            </div>
            <div class="movie-details">
                <h3>${movie.title}</h3>
                <p>${movie.overview || 'No overview available for this movie.'}</p>
            </div>
        `;
        
        movieCard.addEventListener('click', () => showMovieDetails(movie.id));
        
        movieGrid.appendChild(movieCard);
    });
}

async function showMovieDetails(movieId) {
    const url = `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=en-US`;
    
    try {
        const response = await fetch(url);
        const movie = await response.json();
        
        const backdropPath = movie.backdrop_path 
            ? `${IMG_BACKDROP_URL}${movie.backdrop_path}` 
            : 'https://via.placeholder.com/1920x1080?text=No+Backdrop+Available';
            
        const posterPath = movie.poster_path 
            ? `${IMG_BASE_URL}${movie.poster_path}` 
            : 'https://via.placeholder.com/500x750?text=No+Poster+Available';

        modalBody.innerHTML = `
            <div class="modal-header">
                <img src="${backdropPath}" class="modal-backdrop" alt="${movie.title}">
                <div class="modal-header-info">
                    <h2>${movie.title}</h2>
                    <div class="modal-meta">
                        <div class="meta-item"><i data-lucide="calendar"></i> ${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</div>
                        <div class="meta-item"><i data-lucide="clock"></i> ${movie.runtime} min</div>
                        <div class="meta-item"><i data-lucide="star" style="color: #ff9d00;"></i> ${movie.vote_average.toFixed(1)}</div>
                    </div>
                </div>
            </div>
            <div class="modal-details-grid">
                <img src="${posterPath}" class="modal-poster" alt="${movie.title}">
                <div class="modal-info-right">
                    <h3>Overview</h3>
                    <p>${movie.overview || 'Deep analysis pending...'}</p>
                    
                    <h3>Genres</h3>
                    <div class="genres-container">
                        ${movie.genres.map(g => `<span class="genre-tag">${g.name}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
        
        // Re-initialize Lucide for new modal content
        lucide.createIcons();
        
        movieModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling background
    } catch (error) {
        console.error('Error fetching details:', error);
    }
}

function closeMovieModal() {
    movieModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function displayLoading() {
    movieGrid.innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>Scanning the multiverse for incredible films...</p>
        </div>
    `;
}

function displayEmpty() {
    movieGrid.innerHTML = `
        <div class="empty-state">
            <p style="font-size: 3rem;">🎬</p>
            <h3>No movies found</h3>
            <p>Maybe try a different timeline or search term?</p>
        </div>
    `;
}

function displayMessage(title, message, link) {
    movieGrid.innerHTML = `
        <div class="empty-state">
            <h3 style="color: #ff4d4d; margin-bottom: 1rem;">${title}</h3>
            <p style="max-width: 400px; margin-bottom: 2rem;">${message}</p>
            ${link ? `<a href="${link}" target="_blank" style="color: var(--primary); text-decoration: underline;">Get Your API Key Here</a>` : ''}
        </div>
    `;
}

// Event Listeners
searchButton.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) searchMovies(query);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) searchMovies(query);
    }
});

closeModal.addEventListener('click', closeMovieModal);

// Close on outside click
movieModal.addEventListener('click', (e) => {
    if (e.target === movieModal) closeMovieModal();
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && movieModal.classList.contains('active')) {
        closeMovieModal();
    }
});

// Real-time search update (optional debouncing could be added)
// searchInput.addEventListener('input', (e) => {
//     const query = e.target.value.trim();
//     if (query.length > 2) searchMovies(query);
// });
