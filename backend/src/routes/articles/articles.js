const express = require('express');
const {
	getAllArticles,
	getArticleById,
	createArticle,
	searchArticles
} = require('./articles.query');
const router = express.Router();

// Récupère tous les articles
router.get('/', async (req, res) => {
	try {
		const articles = await getAllArticles();
		res.json(articles);
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

// Recherche d'articles
router.get('/search', async (req, res) => {
	try {
		const { q } = req.query;
		if (!q) {
			return res.status(400).json({ error: 'Paramètre de recherche manquant' });
		}
		const articles = await searchArticles(q);
		res.json(articles);
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

// Récupère un article par ID
router.get('/:id', async (req, res) => {
	try {
		const article = await getArticleById(req.params.id);
		if (!article) {
			return res.status(404).json({ error: 'Article non trouvé' });
		}
		res.json(article);
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

// Crée un nouvel article
router.post('/', async (req, res) => {
	try {
		const { titre, ville, description, impacte_ecologique, impacte_economique, tags, date, score } = req.body;
		
		if (!titre || !ville || !description) {
			return res.status(400).json({ error: 'Titre, ville et description sont requis' });
		}
		
		const articleId = await createArticle(
			titre, 
			ville, 
			description, 
			impacte_ecologique, 
			impacte_economique, 
			tags, 
			date, 
			score
		);
		
		res.status(201).json({ message: 'Article créé', articleId });
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

module.exports = router;
