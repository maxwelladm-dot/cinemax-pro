const API_KEY = '0ce866ac555f8f86f5fa167f15276bec'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_PATH = 'https://image.tmdb.org/t/p/w500';

const API_URL = `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&language=pt-BR`;
const SEARCH_API = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=pt-BR&query=`;

const movieGrid = document.getElementById('movie-grid');
const form = document.getElementById('form');
const search = document.getElementById('search');
const loadMoreBtn = document.getElementById('load-more');
const modal = document.getElementById('trayler-modal');
const trailerContainer = document.getElementById('trailer-container');
const logo = document.getElementById('logo');

let currentPage = 1;
let currentUrl = API_URL;

getMovies(API_URL);

/**
 * Fetch movies from TMDB API
 * @param {string} url - API Endpoint
 * @param {boolean} append - If true, appends results to grid
 */
async function getMovies(url, append = false) {
    try {
        const res = await fetch(`${url}&page=${currentPage}`);
        const data = await res.json();

        if (!append) movieGrid.innerHTML = '';

        if (data.results.length === 0 && !append) {
            movieGrid.innerHTML = `<h2 style="color: white; text-align: center; width: 100%;">Nenhum filme encontrado.</h2>`;
            loadMoreBtn.style.display = 'none';
            return;
        }

        renderMovies(data.results);
        
        loadMoreBtn.style.display = (data.total_pages > currentPage) ? 'inline-block' : 'none';

    } catch (error) {
        console.error("Critical: Failed to fetch movies", error);
    }
}

/**
 * Render movie cards in the DOM
 * @param {Array} movies - Movie results array
 */
function renderMovies(movies) {
    movies.forEach((movie) => {
        const { title, poster_path, vote_average, overview, id } = movie;
        const movieEl = document.createElement('div');
        movieEl.classList.add('movie-card');

        const imageSource = poster_path ? IMG_PATH + poster_path : 'https://via.placeholder.com/500x750?text=Sem+Imagem';

        movieEl.innerHTML = `
            <img src="${imageSource}" alt="${title}" loading="lazy">
            <div class="movie-info">
                <h3>${title}</h3>
                <span>⭐ ${vote_average.toFixed(1)}</span>
            </div>
            <div class="overview">
                <h4>Sinopse (Clique p/ Trailer)</h4>
                <p>${overview || "Sinopse não disponível."}</p>
            </div>
        `;

        movieEl.addEventListener('click', () => fetchAndOpenTrailer(id));
        movieGrid.appendChild(movieEl);
    });
}

/**
 * Fetch YouTube trailer and open modal
 * @param {number} id - Movie ID
 */
async function fetchAndOpenTrailer(id) {
    trailerContainer.innerHTML = '<h3 style="color:white; text-align:center; padding-top:20%;">Buscando Trailer...</h3>';
    modal.style.display = 'block';

    try {
        const res = await fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}&language=pt-BR`);
        const data = await res.json();
        
        let trailer = data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

        if (!trailer) {
            const resEn = await fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}&language=en-US`);
            const dataEn = await resEn.json();
            trailer = dataEn.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        }

        if (trailer) {
            const origin = window.location.origin;
            trailerContainer.innerHTML = `
                <iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&origin=${origin}&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
            `;
        } else {
            trailerContainer.innerHTML = '<h3 style="color:white; text-align:center; padding-top:20%;">Trailer não disponível.</h3>';
        }
    } catch (error) {
        console.error("Critical: Failed to fetch trailer", error);
    }
}

// Modal closing logic
document.querySelector('.close-modal').onclick = () => {
    modal.style.display = 'none';
    trailerContainer.innerHTML = '';
}

window.onclick = (e) => {
    if (e.target == modal) {
        modal.style.display = 'none';
        trailerContainer.innerHTML = '';
    }
}

// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (search.value && search.value !== '') {
        currentPage = 1;
        currentUrl = SEARCH_API + search.value;
        getMovies(currentUrl);
        search.value = '';
    }
});

logo.addEventListener('click', () => location.reload());

loadMoreBtn.onclick = () => {
    currentPage++;
    getMovies(currentUrl, true);
};

// Filter logic
const setActiveBtn = (id) => {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

document.getElementById('filter-pop').onclick = () => {
    setActiveBtn('filter-pop');
    currentPage = 1; currentUrl = API_URL; getMovies(API_URL);
};

document.getElementById('filter-top').onclick = () => {
    setActiveBtn('filter-top');
    currentPage = 1; currentUrl = `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=pt-BR`; getMovies(currentUrl);
};

document.getElementById('filter-now').onclick = () => {
    setActiveBtn('filter-now');
    currentPage = 1; currentUrl = `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=pt-BR`; getMovies(currentUrl);
};