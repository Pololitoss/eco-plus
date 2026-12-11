const db = require('../../config/db');

// Récupère tous les articles approuvés
const getAllArticles = async () => {
	const [rows] = await db.query(
		'SELECT * FROM articles WHERE status = "approved" ORDER BY date DESC'
	);
	return rows;
};

// Récupère un article par son ID
const getArticleById = async (id) => {
	const [rows] = await db.query(
		'SELECT * FROM articles WHERE id = ?',
		[id]
	);
	return rows[0];
};

// Crée un nouvel article avec statut pending
const createArticle = async (titre, ville, description, impacte_ecologique, impacte_economique, tags, date, score) => {
	const [result] = await db.query(
		'INSERT INTO articles (titre, ville, description, impacte_ecologique, impacte_economique, tags, date, score, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, "pending")',
		[titre, ville, description, impacte_ecologique, impacte_economique, tags, date, score]
	);
	return result.insertId;
};

// Recherche d'articles approuvés par mot-clé
const searchArticles = async (keyword) => {
	const searchTerm = `%${keyword}%`;
	const [rows] = await db.query(
		'SELECT * FROM articles WHERE status = "approved" AND (titre LIKE ? OR ville LIKE ? OR tags LIKE ?) ORDER BY date DESC',
		[searchTerm, searchTerm, searchTerm]
	);
	return rows;
};

// Récupère tous les articles en attente de validation
const getPendingArticles = async () => {
	const [rows] = await db.query(
		'SELECT * FROM articles WHERE status = "pending" ORDER BY created_at DESC'
	);
	return rows;
};

// Approuve un article
const approveArticle = async (id) => {
	const [result] = await db.query(
		'UPDATE articles SET status = "approved" WHERE id = ?',
		[id]
	);
	return result.affectedRows > 0;
};

// Rejette un article
const rejectArticle = async (id) => {
	const [result] = await db.query(
		'UPDATE articles SET status = "rejected" WHERE id = ?',
		[id]
	);
	return result.affectedRows > 0;
};

module.exports = {
	getAllArticles,
	getArticleById,
	createArticle,
	searchArticles,
	getPendingArticles,
	approveArticle,
	rejectArticle
};
