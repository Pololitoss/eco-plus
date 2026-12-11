// ECO+ Tags Page JavaScript
const API_BASE_URL = 'http://localhost:3000/api';

const elements = {
	burger: document.getElementById('burger'),
	sidePanel: document.getElementById('side-panel'),
	closePanel: document.getElementById('close-panel'),
	overlay: document.getElementById('overlay'),
	searchInput: document.getElementById('tag-search'),
	categoriesGrid: document.getElementById('categories-grid'),
	recentGrid: document.getElementById('recent-reforms'),
};

const categories = ['transport', 'energie', 'urbanisme', 'dechets', 'biodiversite', 'eau'];

// Fetch articles from API
async function fetchArticles() {
	try {
		const response = await fetch(`${API_BASE_URL}/articles`);
		if (!response.ok) throw new Error('API error');
		return await response.json();
	} catch (error) {
		console.error('Error fetching articles:', error);
		return [];
	}
}

// Count articles per category
function countByCategory(articles) {
	const counts = {};
	categories.forEach(cat => counts[cat] = 0);
	
	articles.forEach(article => {
		const tags = article.tags ? article.tags.split(',').map(t => t.trim().toLowerCase()) : [];
		categories.forEach(cat => {
			if (tags.includes(cat)) counts[cat]++;
		});
	});
	
	return counts;
}

// Update category counts in UI
function updateCounts(counts) {
	categories.forEach(cat => {
		const countEl = document.getElementById(`count-${cat}`);
		if (countEl) countEl.textContent = counts[cat];
	});
}

// Get recent articles
function getRecentArticles(articles, limit = 6) {
	return [...articles]
		.sort((a, b) => new Date(b.date) - new Date(a.date))
		.slice(0, limit);
}

// Render recent articles
function renderRecentArticles(articles) {
	if (!elements.recentGrid) return;
	
	elements.recentGrid.innerHTML = articles.map(article => {
		const tags = article.tags ? article.tags.split(',').map(t => t.trim()) : [];
		const firstTag = tags[0] || 'autre';
		const date = new Date(article.date).toLocaleDateString('fr-FR', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
		
		return `
			<article class="reform-mini-card">
				<span class="tag">${firstTag}</span>
				<h3>${article.titre}</h3>
				<p class="meta">${article.ville} · ${date}</p>
			</article>
		`;
	}).join('');
}

// Filter categories by search
function filterCategories(query) {
	const cards = document.querySelectorAll('.category-card');
	const lowerQuery = query.toLowerCase();
	
	cards.forEach(card => {
		const name = card.querySelector('.category-name').textContent.toLowerCase();
		const desc = card.querySelector('.category-description').textContent.toLowerCase();
		const matches = name.includes(lowerQuery) || desc.includes(lowerQuery);
		card.classList.toggle('hidden', !matches);
	});
}

// Toggle sidebar
function toggleSidebar(isOpen) {
	const open = typeof isOpen === 'boolean' ? isOpen : !elements.sidePanel.classList.contains('open');
	elements.sidePanel.classList.toggle('open', open);
	elements.overlay.classList.toggle('visible', open);
	elements.burger.classList.toggle('active', open);
	document.body.style.overflow = open ? 'hidden' : '';
}

// Initialize
async function init() {
	// Load data
	const articles = await fetchArticles();
	const counts = countByCategory(articles);
	updateCounts(counts);
	
	const recent = getRecentArticles(articles);
	renderRecentArticles(recent);
	
	// Event listeners
	elements.burger?.addEventListener('click', () => toggleSidebar());
	elements.closePanel?.addEventListener('click', () => toggleSidebar(false));
	elements.overlay?.addEventListener('click', () => toggleSidebar(false));
	
	elements.searchInput?.addEventListener('input', (e) => {
		filterCategories(e.target.value);
	});
	
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && elements.sidePanel.classList.contains('open')) {
			toggleSidebar(false);
		}
	});
}

init();
