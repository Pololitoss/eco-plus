import requests

URL = "https://www.adaptation-changement-climatique.gouv.fr/actualites/blog"

headers = {
    "User-Agent": "Mozilla/5.0 (compatible; StaticScraper/1.0)"
}

response = requests.get(URL, headers=headers, timeout=10)
response.raise_for_status()

html = response.text

with open("page.html", "w", encoding="utf-8") as f:
    f.write(html)

print("HTML téléchargé → page.html")
