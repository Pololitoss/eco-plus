// API configuration pour la page d'ajout
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Crée un nouvel article via l'API
 * @param {Object} articleData - Données de l'article
 * @returns {Promise<Object>} Réponse de l'API
 */
async function createArticleInAPI(articleData) {
	try {
		console.log('Tentative de création d\'article:', articleData);
		console.log('URL de l\'API:', `${API_BASE_URL}/articles`);
		
		const response = await fetch(`${API_BASE_URL}/articles`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(articleData)
		});

		console.log('Réponse reçue:', response);

		if (!response.ok) {
			const errorData = await response.json();
			throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
		}

		return await response.json();
	} catch (error) {
		console.error('Erreur lors de la création de l\'article:', error);
		throw error;
	}
}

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

// Gestion du formulaire
document.addEventListener('DOMContentLoaded', function() {
	// UI Elements
	const elements = {
		burger: document.getElementById('burger'),
		sidePanel: document.getElementById('side-panel'),
		closePanel: document.getElementById('close-panel'),
		overlay: document.getElementById('overlay'),
	};
	
	const form = document.getElementById('reform-form');
	
	// Sidebar events
	elements.burger?.addEventListener('click', () => toggleSidebar(undefined, elements));
	elements.closePanel?.addEventListener('click', () => toggleSidebar(false, elements));
	elements.overlay?.addEventListener('click', () => toggleSidebar(false, elements));
	
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && elements.sidePanel.classList.contains('open')) {
			toggleSidebar(false, elements);
		}
	});
	
	if (form) {
		form.addEventListener('submit', async function(event) {
			event.preventDefault();
			
			// Récupère les données du formulaire
			const formData = new FormData(form);
			
			// Récupère les tags sélectionnés
			const tags = Array.from(formData.getAll('tags')).join(',');
			
			// Prépare les données pour l'API
			const articleData = {
				titre: formData.get('title'),
				ville: formData.get('city'),
				description: formData.get('description'),
				impacte_ecologique: formData.get('ecological_impact'),
				impacte_economique: formData.get('economic_impact'),
				tags: tags,
				date: formData.get('date'),
				score: parseInt(formData.get('eco_score'))
			};
			
			const submitButton = form.querySelector('button[type="submit"]');
			const originalButtonText = submitButton.innerHTML;
			
			try {
				// Désactive le bouton de soumission
				submitButton.disabled = true;
				submitButton.innerHTML = '<span>Enregistrement...</span>';
				
				// Envoie les données à l'API
				const result = await createArticleInAPI(articleData);
				
				// Affiche un message de succès
				alert('Réforme créée avec succès !');
				
				// Réinitialise le formulaire
				form.reset();
				
				// Redirige vers la page principale après 1 seconde
				setTimeout(() => {
					window.location.href = '../main/main.html';
				}, 1000);
				
			} catch (error) {
				// Affiche un message d'erreur
				alert('Erreur lors de la création : ' + error.message);
				
				// Réactive le bouton
				submitButton.disabled = false;
				submitButton.innerHTML = originalButtonText;
			}
		});
	}
});
