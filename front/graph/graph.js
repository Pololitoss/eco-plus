// API configuration pour les graphiques
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Récupère tous les articles depuis l'API pour les graphiques
 * @returns {Promise<Array>} Liste des articles formatés pour les graphiques
 */
async function fetchReformsFromAPI() {
	try {
		const response = await fetch(`${API_BASE_URL}/articles`);
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}
		const articles = await response.json();
		
		// Transforme les données de l'API pour correspondre au format attendu par graph.js
		return articles.map(article => ({
			id: article.id,
			title: article.titre,
			city: article.ville,
			description: article.description,
			ecological_impact: article.impacte_ecologique || 'Non spécifié',
			economic_impact: article.impacte_economique || 'Non spécifié',
			category: article.tags ? article.tags.split(',')[0].trim() : 'autre',
			tags: article.tags ? article.tags.split(',').map(tag => tag.trim()) : [],
			date: article.date,
			eco_score: article.score || 0
		}));
	} catch (error) {
		console.error('Erreur lors de la récupération des réformes:', error);
		throw error;
	}
}

/**
 * Récupère les statistiques depuis l'API
 * @returns {Promise<Object>} Statistiques des articles
 */
async function fetchStatsFromAPI() {
	try {
		const reforms = await fetchReformsFromAPI();
		
		return {
			total: reforms.length,
			cities: [...new Set(reforms.map(r => r.city))].length,
			positive: reforms.filter(r => r.eco_score > 0).length,
			negative: reforms.filter(r => r.eco_score < 0).length,
			categories: [...new Set(reforms.map(r => r.category))],
			reforms: reforms
		};
	} catch (error) {
		console.error('Erreur lors de la récupération des statistiques:', error);
		throw error;
	}
}
