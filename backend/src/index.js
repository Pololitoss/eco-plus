const express = require('express');
const cors = require('cors');
require('dotenv').config();

const articlesRoutes = require('./routes/articles/articles');
const adminRoutes = require('./routes/admin/admin');
const notFound = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration CORS pour permettre les requêtes depuis le frontend
app.use(cors({
	origin: true,
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-password'],
	credentials: true
}));

app.use(express.json());

app.get('/', (req, res) => {
	res.json({ message: 'API Décisions Mairies Locales' });
});

app.use('/api/articles', articlesRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
	if (!process.env.ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD absent : administration désactivée');
});
