import json
import os
import mysql.connector
from dotenv import load_dotenv

# 1 Charger les variables d'environnement
load_dotenv()

DB_HOST = os.getenv("DB_HOST")
DB_PORT = int(os.getenv("DB_PORT", 3306))
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_NAME = os.getenv("DB_NAME")

# 2 Charger les articles
with open("all_articles.json", encoding="utf-8") as f:
    articles = json.load(f)

print(f"{len(articles)} articles à insérer")

# 3 Connexion MySQL
conn = mysql.connector.connect(
    host=DB_HOST,
    port=DB_PORT,
    user=DB_USER,
    password=DB_PASSWORD,
    database=DB_NAME,
    charset="utf8mb4"
)

cursor = conn.cursor()

# 4 Requête d'insertion
insert_query = """
INSERT INTO articles (
    title,
    date,
    description,
    link,
    image,
    type,
    themes,
    impacts
) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
"""

# 5 Insertion
for article in articles:
    cursor.execute(insert_query, (
        article["title"],
        article["date"],
        article["description"],
        article["link"],
        article["image"],
        json.dumps(article["type"], ensure_ascii=False),
        json.dumps(article["themes"], ensure_ascii=False),
        json.dumps(article["impacts"], ensure_ascii=False),
    ))

conn.commit()

print("Insertion terminée avec succès")

cursor.close()
conn.close()
