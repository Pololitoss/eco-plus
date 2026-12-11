const API_URL = 'http://localhost:3000/api';
let adminPassword = sessionStorage.getItem('adminPassword');

// Vérification de l'authentification
function checkAuth() {
	const loginModal = document.getElementById('login-modal');
	const adminContent = document.getElementById('admin-content');
	
	if (adminPassword) {
		loginModal.style.display = 'none';
		adminContent.style.display = 'block';
		loadPendingArticles();
	} else {
		loginModal.style.display = 'flex';
		adminContent.style.display = 'none';
	}
}

// Gestion du formulaire de login
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
	e.preventDefault();
	const password = document.getElementById('admin-password').value;
	const loginError = document.getElementById('login-error');
	
	// Test de connexion avec le mot de passe
	try {
		const response = await fetch(`${API_URL}/admin/pending`, {
			headers: {
				'x-admin-password': password
			}
		});
		
		if (response.ok) {
			adminPassword = password;
			sessionStorage.setItem('adminPassword', password);
			checkAuth();
		} else {
			loginError.textContent = 'Mot de passe incorrect';
			loginError.style.display = 'block';
		}
	} catch (error) {
		loginError.textContent = 'Erreur de connexion';
		loginError.style.display = 'block';
	}
});

// Toggle sidebar
function toggleSidebar(isOpen, elements) {
	const open = typeof isOpen === 'boolean' ? isOpen : !elements.sidePanel.classList.contains('open');
	elements.sidePanel.classList.toggle('open', open);
	elements.overlay.classList.toggle('visible', open);
	elements.burger.classList.toggle('active', open);
	elements.sidePanel.setAttribute('aria-hidden', String(!open));
	elements.burger.setAttribute('aria-expanded', String(open));
	elements.overlay.setAttribute('aria-hidden', String(!open));
	document.body.style.overflow = open ? 'hidden' : '';
}

// Init
document.addEventListener('DOMContentLoaded', () => {
	// UI Elements
	const elements = {
		burger: document.getElementById('burger'),
		sidePanel: document.getElementById('side-panel'),
		closePanel: document.getElementById('close-panel'),
		overlay: document.getElementById('overlay'),
	};
	
	// Sidebar events
	elements.burger?.addEventListener('click', () => toggleSidebar(undefined, elements));
	elements.closePanel?.addEventListener('click', () => toggleSidebar(false, elements));
	elements.overlay?.addEventListener('click', () => toggleSidebar(false, elements));
	
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && elements.sidePanel.classList.contains('open')) {
			toggleSidebar(false, elements);
		}
	});
	
	// Vérifier l'authentification
	checkAuth();
});


// Récupère les articles en attente
async function loadPendingArticles() {
	try {
		const response = await fetch(`${API_URL}/admin/pending`, {
			headers: {
				'x-admin-password': adminPassword
			}
		});
		if (!response.ok) {
			throw new Error('Erreur lors du chargement des articles');
		}
		const articles = await response.json();
		displayPendingArticles(articles);
	} catch (error) {
		console.error('Erreur:', error);
		document.getElementById('pending-list').innerHTML = `
			<div class="empty-state" style="grid-column: 1 / -1;">
				<h2>Erreur de chargement</h2>
				<p>Impossible de charger les articles en attente.</p>
			</div>
		`;
	}
}

// Affiche les articles en attente
function displayPendingArticles(articles) {
	const pendingList = document.getElementById('pending-list');
	const pendingCount = document.getElementById('pending-count');
	
	if (articles.length === 0) {
		pendingCount.innerHTML = 'Aucun article en attente';
		pendingCount.style.display = 'block';
		pendingCount.style.textAlign = 'center';
		pendingList.innerHTML = `
			<div class="empty-state" style="grid-column: 1 / -1;">
				<h2>Tout est à jour</h2>
				<p>Il n'y a aucun article en attente de validation.</p>
			</div>
		`;
		return;
	}
	
	pendingCount.innerHTML = `${articles.length} article${articles.length > 1 ? 's' : ''} en attente`;
	pendingCount.style.display = 'block';
	pendingCount.style.textAlign = 'center';
	
	pendingList.innerHTML = articles.map(article => {
		const scoreColor = getScoreColor(article.score);
		const tags = article.tags ? article.tags.split(',').map(t => t.trim()) : [];
		
		return `
			<article class="article-card" data-id="${article.id}">
				<div class="article-header">
					<h2 class="article-title">${article.titre}</h2>
					<div class="article-score" style="background: ${scoreColor}; color: white;">
						${article.score}
					</div>
				</div>
				<div class="article-ville">${article.ville}</div>
				<p class="article-description">${article.description}</p>
				${article.impacte_ecologique ? `<p class="article-description"><strong>Impact écologique:</strong> ${article.impacte_ecologique}</p>` : ''}
				${article.impacte_economique ? `<p class="article-description"><strong>Impact économique:</strong> ${article.impacte_economique}</p>` : ''}
				${tags.length > 0 ? `
					<div class="article-tags">
						${tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
					</div>
				` : ''}
				<div class="article-date">Créé le ${formatDate(article.created_at)}</div>
				<div class="article-actions">
					<button class="btn-approve" onclick="approveArticle(${article.id})">Approuver</button>
					<button class="btn-reject" onclick="rejectArticle(${article.id})">Rejeter</button>
				</div>
			</article>
		`;
	}).join('');
}

// Détermine la couleur du score
function getScoreColor(score) {
	if (score >= 75) return '#52b788';
	if (score >= 50) return '#7eb89f';
	if (score >= 25) return '#a98467';
	return '#c53030';
}

// Formate la date
function formatDate(dateString) {
	const options = { year: 'numeric', month: 'long', day: 'numeric' };
	return new Date(dateString).toLocaleDateString('fr-FR', options);
}

// Approuve un article
async function approveArticle(id) {
	if (!confirm('Voulez-vous vraiment approuver cet article ?')) {
		return;
	}
	
	try {
		const response = await fetch(`${API_URL}/admin/approve/${id}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'x-admin-password': adminPassword
			}
		});
		
		if (!response.ok) {
			throw new Error('Erreur lors de l\'approbation');
		}
		
		loadPendingArticles();
	} catch (error) {
		console.error('Erreur:', error);
		alert('Erreur lors de l\'approbation de l\'article');
	}
}

// Rejette un article
async function rejectArticle(id) {
	if (!confirm('Voulez-vous vraiment rejeter cet article ?')) {
		return;
	}
	
	try {
		const response = await fetch(`${API_URL}/admin/reject/${id}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'x-admin-password': adminPassword
			}
		});
		
		if (!response.ok) {
			throw new Error('Erreur lors du rejet');
		}
		
		loadPendingArticles();
	} catch (error) {
		console.error('Erreur:', error);
		alert('Erreur lors du rejet de l\'article');
	}
}

// Charge les articles au chargement de la page
document.addEventListener('DOMContentLoaded', loadPendingArticles);
