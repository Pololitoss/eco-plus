// ECO+ Main Application JavaScript
// Apple-inspired minimalist interactions

const elements = {
	list: document.getElementById("articles-list"),
	search: document.getElementById("global-search"),
	burger: document.getElementById("burger"),
	sidePanel: document.getElementById("side-panel"),
	closePanel: document.getElementById("close-panel"),
	overlay: document.getElementById("overlay"),
	filterCity: document.getElementById("filter-city"),
	filterSort: document.getElementById("filter-sort"),
	filterCategory: document.getElementById("filter-category"),
	resultsCount: document.getElementById("results-count"),
	loadingState: document.getElementById("loading-state"),
	emptyState: document.getElementById("empty-state"),
};

let articles = [];
let allArticles = [];
let cities = new Set();

// Load articles from API
async function loadArticles() {
	try {
		showLoading(true);
		articles = await fetchArticlesFromAPI();
		allArticles = [...articles];
		
		// Extract unique cities for filter
		cities = new Set(articles.map(a => a.city));
		populateCityFilter();
		
		renderArticles(articles);
		updateResultsCount(articles.length);
		showLoading(false);
	} catch (error) {
		console.error('Error loading articles:', error);
		showEmptyState(true, 'Erreur de connexion. Vérifiez que le serveur est actif.');
		showLoading(false);
	}
}

// Populate city filter dropdown
function populateCityFilter() {
	const sortedCities = [...cities].sort();
	sortedCities.forEach(city => {
		const option = document.createElement('option');
		option.value = city;
		option.textContent = city;
		elements.filterCity.appendChild(option);
	});
}

// Get score class based on value
function getScoreClass(score) {
	if (score === null || score === undefined) return 'unknown';
	if (score > 0) return 'positive';
	if (score < 0) return 'negative';
	return 'neutral';
}

// Get score display value
function getScoreDisplay(score) {
	if (score === null || score === undefined) return '?';
	return score > 0 ? `+${score}` : score;
}

// Create article card with new design
function createArticleCard(article) {
	const card = document.createElement("article");
	card.className = "article-card";
	
	const scoreClass = getScoreClass(article.score);
	const scoreDisplay = getScoreDisplay(article.score);
	
	card.innerHTML = `
		<div class="card-header">
			<span class="city-name">${article.city}</span>
			<div class="score-circle ${scoreClass}">${scoreDisplay}</div>
		</div>
		<h3 class="article-title">${article.title}</h3>
		<p class="article-description">${article.description}</p>
		<p class="article-meta">${formatDate(article.date)}</p>
		<div class="tag-list">
			${article.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
		</div>
	`;
	
	return card;
}

// Format date nicely
function formatDate(dateString) {
	if (!dateString) return '';
	const date = new Date(dateString);
	return date.toLocaleDateString('fr-FR', { 
		day: 'numeric', 
		month: 'long', 
		year: 'numeric' 
	});
}

// Render articles list
function renderArticles(list) {
	elements.list.innerHTML = "";
	
	if (list.length === 0) {
		showEmptyState(true);
		return;
	}
	
	showEmptyState(false);
	list.forEach(article => {
		elements.list.appendChild(createArticleCard(article));
	});
}

// Update results count
function updateResultsCount(count) {
	if (elements.resultsCount) {
		elements.resultsCount.textContent = count;
	}
}

// Show/hide loading state
function showLoading(show) {
	if (elements.loadingState) {
		elements.loadingState.style.display = show ? 'flex' : 'none';
	}
	if (elements.list) {
		elements.list.style.display = show ? 'none' : 'grid';
	}
}

// Show/hide empty state
function showEmptyState(show, message = null) {
	if (elements.emptyState) {
		elements.emptyState.style.display = show ? 'flex' : 'none';
		if (message) {
			const msgElement = elements.emptyState.querySelector('p');
			if (msgElement) msgElement.textContent = message;
		}
	}
}

// Filter and sort articles
function applyFilters() {
	let filtered = [...allArticles];
	
	// City filter
	const cityValue = elements.filterCity?.value;
	if (cityValue) {
		filtered = filtered.filter(a => a.city === cityValue);
	}
	
	// Category filter
	const categoryValue = elements.filterCategory?.value;
	if (categoryValue) {
		filtered = filtered.filter(a => 
			a.tags.some(tag => tag.toLowerCase().includes(categoryValue.toLowerCase()))
		);
	}
	
	// Search filter
	const searchValue = elements.search?.value.trim().toLowerCase();
	if (searchValue) {
		filtered = filtered.filter(article => {
			const searchText = [
				article.title,
				article.city,
				article.description,
				article.tags.join(' ')
			].join(' ').toLowerCase();
			return searchText.includes(searchValue);
		});
	}
	
	// Sort
	const sortValue = elements.filterSort?.value;
	filtered = sortArticles(filtered, sortValue);
	
	renderArticles(filtered);
	updateResultsCount(filtered.length);
}

// Sort articles
function sortArticles(articles, sortBy) {
	const sorted = [...articles];
	
	switch (sortBy) {
		case 'recent':
			return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
		case 'oldest':
			return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
		case 'score-high':
			return sorted.sort((a, b) => (b.score || 0) - (a.score || 0));
		case 'score-low':
			return sorted.sort((a, b) => (a.score || 0) - (b.score || 0));
		case 'city-az':
			return sorted.sort((a, b) => a.city.localeCompare(b.city));
		default:
			return sorted;
	}
}

// Toggle sidebar
function toggleSidebar(isOpen) {
	const open = typeof isOpen === "boolean" ? isOpen : !elements.sidePanel.classList.contains("open");
	elements.sidePanel.classList.toggle("open", open);
	elements.overlay.classList.toggle("visible", open);
	elements.burger.classList.toggle("active", open);
	elements.sidePanel.setAttribute("aria-hidden", String(!open));
	elements.burger.setAttribute("aria-expanded", String(open));
	
	// Prevent body scroll when sidebar is open
	document.body.style.overflow = open ? 'hidden' : '';
}

// Debounce function for search
function debounce(func, wait) {
	let timeout;
	return function executedFunction(...args) {
		const later = () => {
			clearTimeout(timeout);
			func(...args);
		};
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
	};
}

// Initialize the application
async function init() {
	await loadArticles();
	
	// Search with debounce
	elements.search?.addEventListener("input", debounce(applyFilters, 300));
	
	// Filter changes
	elements.filterCity?.addEventListener("change", applyFilters);
	elements.filterSort?.addEventListener("change", applyFilters);
	elements.filterCategory?.addEventListener("change", applyFilters);
	
	// Burger menu
	elements.burger?.addEventListener("click", () => toggleSidebar());
	elements.closePanel?.addEventListener("click", () => toggleSidebar(false));
	elements.overlay?.addEventListener("click", () => toggleSidebar(false));
	
	// Close sidebar on escape key
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && elements.sidePanel.classList.contains('open')) {
			toggleSidebar(false);
		}
	});
}

init();
