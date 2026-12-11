const express = require('express');
const {
	getPendingArticles,
	approveArticle,
	rejectArticle
} = require('../articles/articles.query');
const router = express.Router();

// Middleware d'authentification simple
const authMiddleware = (req, res, next) => {
	const adminPassword = req.headers['x-admin-password'];
	
	const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
	
	if (!ADMIN_PASSWORD || adminPassword !== ADMIN_PASSWORD) {
		return res.status(401).json({ error: 'Non autorisé' });
	}
	
	next();
};

// Applique le middleware à toutes les routes admin
router.use(authMiddleware);

// Récupère tous les articles en attente de validation
router.get('/pending', async (req, res) => {
	try {
		const articles = await getPendingArticles();
		res.json(articles);
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

// Approuve un article
router.put('/approve/:id', async (req, res) => {
	try {
		const success = await approveArticle(req.params.id);
		if (!success) {
			return res.status(404).json({ error: 'Article non trouvé' });
		}
		res.json({ message: 'Article approuvé' });
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

// Rejette un article
router.put('/reject/:id', async (req, res) => {
	try {
		const success = await rejectArticle(req.params.id);
		if (!success) {
			return res.status(404).json({ error: 'Article non trouvé' });
		}
		res.json({ message: 'Article rejeté' });
	} catch (error) {
		res.status(500).json({ error: 'Erreur serveur' });
	}
});

module.exports = router;
