// API configuration and helper functions
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Récupère tous les articles depuis l'API
 * @returns {Promise<Array>} Liste des articles
 */
async function fetchArticlesFromAPI() {
	try {
		const response = await fetch(`${API_BASE_URL}/articles`);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		const articles = await response.json();
		
		// Transforme les données de l'API pour correspondre au format du frontend
		return articles.map(article => ({
			id: article.id,
			title: article.titre,
			city: article.ville,
			description: article.description,
			eco: parseFloat(article.impacte_ecologique) || 0,
			econ: parseFloat(article.impacte_economique) || 0,
			tags: article.tags ? article.tags.split(',').map(tag => tag.trim()) : [],
			date: article.date,
			score: article.score
		}));
	} catch (error) {
		console.error('Erreur lors de la récupération des articles:', error);
		throw error;
	}
}

/**
 * Recherche des articles par mot-clé
 * @param {string} query - Mot-clé de recherche
 * @returns {Promise<Array>} Articles correspondants
 */
async function searchArticlesInAPI(query) {
	try {
		const response = await fetch(`${API_BASE_URL}/articles/search?q=${encodeURIComponent(query)}`);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		const articles = await response.json();
		
		// Transforme les données de l'API pour correspondre au format du frontend
		return articles.map(article => ({
			id: article.id,
			title: article.titre,
			city: article.ville,
			description: article.description,
			eco: parseFloat(article.impacte_ecologique) || 0,
			econ: parseFloat(article.impacte_economique) || 0,
			tags: article.tags ? article.tags.split(',').map(tag => tag.trim()) : [],
			date: article.date,
			score: article.score
		}));
	} catch (error) {
		console.error('Erreur lors de la recherche d\'articles:', error);
		throw error;
	}
}

/**
 * Récupère un article par son ID
 * @param {number} id - ID de l'article
 * @returns {Promise<Object>} Article trouvé
 */
async function fetchArticleByIdFromAPI(id) {
	try {
		const response = await fetch(`${API_BASE_URL}/articles/${id}`);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		const article = await response.json();
		
		// Transforme les données de l'API pour correspondre au format du frontend
		return {
			id: article.id,
			title: article.titre,
			city: article.ville,
			description: article.description,
			eco: parseFloat(article.impacte_ecologique) || 0,
			econ: parseFloat(article.impacte_economique) || 0,
			tags: article.tags ? article.tags.split(',').map(tag => tag.trim()) : [],
			date: article.date,
			score: article.score
		};
	} catch (error) {
		console.error('Erreur lors de la récupération de l\'article:', error);
		throw error;
	}
}
