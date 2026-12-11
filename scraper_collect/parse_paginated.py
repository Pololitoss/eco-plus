import requests
from bs4 import BeautifulSoup
import json
import time

BASE_URL = "https://www.adaptation-changement-climatique.gouv.fr/actualites/blog"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; StaticScraper/1.0)"
}

def text_or_none(article, selector):
    tag = article.select_one(selector)
    return tag.get_text(strip=True) if tag else None

def extract_tags(article, selector):
    return [t.get_text(strip=True) for t in article.select(selector)]

all_articles = []
page = 0  # commence à 0 pour la page principale

while True:
    url = f"{BASE_URL}?page={page}"
    print(f"Scraping {url} ...")
    response = requests.get(url, headers=HEADERS, timeout=10)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, "lxml")

    articles = soup.select("article.node--type-article")
    print(f"  {len(articles)} articles trouvés")

    if not articles:
        print("Aucun article trouvé, fin de la pagination.")
        break

    for article in articles:
        title = text_or_none(article, "h2.title span.field--name-title")
        date = text_or_none(article, "div.meta.submitted")
        description = text_or_none(article, "div.body")

        link_tag = article.select_one("h2.title a")
        link = "https://www.adaptation-changement-climatique.gouv.fr" + link_tag["href"] if link_tag else None

        image = None
        image_div = article.select_one("div.image")
        if image_div and image_div.has_attr("style"):
            style = image_div["style"]
            if "url(" in style:
                image = style.split("url(")[1].split(")")[0]

        all_articles.append({
            "title": title,
            "date": date,
            "description": description,
            "link": link,
            "image": image,
            "type": extract_tags(article, ".field--name-field-vocabulary-f .field__item"),
            "themes": extract_tags(article, ".field--name-field-vocabulary-c .field__item"),
            "impacts": extract_tags(article, ".field--name-field-vocabulary-o .field__item")
        })

    page += 1
    time.sleep(1)  # Respect du serveur

# Sauvegarder tout
with open("all_articles.json", "w", encoding="utf-8") as f:
    json.dump(all_articles, f, ensure_ascii=False, indent=2)

print(f"Scraping terminé ! {len(all_articles)} articles extraits.")
