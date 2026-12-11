from bs4 import BeautifulSoup
import json

# 1 Charger le HTML local
with open("page.html", encoding="utf-8") as f:
    html = f.read()

soup = BeautifulSoup(html, "lxml")

# 2 Sélectionner tous les articles
articles = soup.select("article.node--type-article")
print(f"{len(articles)} articles trouvés")

BASE_URL = "https://www.adaptation-changement-climatique.gouv.fr"

# 3 Fonction utilitaire pour extraire le texte propre
def text_or_none(article, selector):
    tag = article.select_one(selector)
    return tag.get_text(strip=True) if tag else None

# 4 Fonction utilitaire pour extraire des listes de tags
def extract_tags(article, selector):
    return [t.get_text(strip=True) for t in article.select(selector)]

# 5 Parcourir tous les articles et récupérer les champs
data = []

for article in articles:
    title = text_or_none(article, "h2.title span.field--name-title")
    date = text_or_none(article, "div.meta.submitted")
    description = text_or_none(article, "div.body")

    # Lien complet
    link_tag = article.select_one("h2.title a")
    link = BASE_URL + link_tag["href"] if link_tag else None

    # Image (background-image)
    image = None
    image_div = article.select_one("div.image")
    if image_div and image_div.has_attr("style"):
        style = image_div["style"]
        if "url(" in style:
            image = style.split("url(")[1].split(")")[0]

    # Tags
    type_tags = extract_tags(article, ".field--name-field-vocabulary-f .field__item")
    themes = extract_tags(article, ".field--name-field-vocabulary-c .field__item")
    impacts = extract_tags(article, ".field--name-field-vocabulary-o .field__item")

    data.append({
        "title": title,
        "date": date,
        "description": description,
        "link": link,
        "image": image,
        "type": type_tags,
        "themes": themes,
        "impacts": impacts
    })

# 6 Sauvegarder dans un fichier JSON
with open("articles.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Extraction terminée → articles.json")
