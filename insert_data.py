import json
import sys

# Force UTF-8 pour stdout
sys.stdout.reconfigure(encoding='utf-8')

# Liste de villes françaises pour données factices
villes = [
    "Langlade", "Montpellier", "Lyon", "Paris", "Toulouse", "Bordeaux", 
    "Marseille", "Nantes", "Strasbourg", "Lille", "Rennes", "Nice",
    "Saint-Jean-de-Luz", "Libourne", "Romorantin-Lanthenay", "Grenoble",
    "Dijon", "Angers", "Nîmes", "Clermont-Ferrand", "Chartreuse"
]

# Convertir date DD/MM/YYYY vers YYYY-MM-DD
def convert_date(date_str):
    if not date_str:
        return "2025-01-01"
    try:
        parts = date_str.split("/")
        if len(parts) == 3:
            return f"{parts[2]}-{parts[1].zfill(2)}-{parts[0].zfill(2)}"
    except:
        pass
    return "2025-01-01"

# Générer un score basé sur les thèmes/impacts
def generate_score(themes, impacts):
    positive_keywords = ["adaptation", "biodiversité", "renouvelable", "nature", "renaturation"]
    negative_keywords = ["pollution", "risque", "érosion", "inondation"]
    
    all_text = " ".join(themes + impacts).lower()
    
    score = 60
    for word in positive_keywords:
        if word in all_text:
            score += 10
    for word in negative_keywords:
        if word in all_text:
            score -= 5
    
    return max(20, min(95, score))

# Échapper les apostrophes pour SQL
def escape_sql(text):
    if not text:
        return ""
    return text.replace("'", "''").replace("\\", "\\\\")

# Charger les articles
with open("/docker-entrypoint-initdb.d/all_articles.json", encoding="utf-8") as f:
    articles = json.load(f)

sys.stderr.write(f"Génération SQL pour {len(articles)} articles...\n")

ville_index = 0

# Générer les INSERT SQL
for i, article in enumerate(articles):
    titre = escape_sql(article.get("title") or f"Article sur l'adaptation climatique n°{i+1}")
    ville = villes[ville_index % len(villes)]
    ville_index += 1
    description = escape_sql(article.get("description") or "Article sur les décisions environnementales locales.")
    
    themes = article.get("themes", [])
    impacts = article.get("impacts", [])
    if impacts:
        impacte_eco = f"Impact environnemental: {', '.join(impacts)}. "
    else:
        impacte_eco = "Mesure d'adaptation au changement climatique. "
    
    if themes:
        impacte_eco += f"Thématiques: {', '.join(themes)}."
    else:
        impacte_eco += "Projet de transition écologique locale."
    
    impacte_eco = escape_sql(impacte_eco)
    impacte_eco_value = escape_sql("Investissement estimé entre 100k€ et 2M€. Retombées économiques locales positives.")
    
    all_tags = article.get("type", []) + themes + impacts
    tags = escape_sql(",".join(all_tags[:5]))
    
    date = convert_date(article.get("date"))
    score = generate_score(themes, impacts)
    
    print(f"INSERT INTO articles (titre, ville, description, impacte_ecologique, impacte_economique, tags, date, score, status) VALUES ('{titre}', '{ville}', '{description}', '{impacte_eco}', '{impacte_eco_value}', '{tags}', '{date}', {score}, 'approved');")

sys.stderr.write(f"SQL généré avec succès\n")
