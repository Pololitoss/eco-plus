#!/bin/bash
set -e

echo "Attente du démarrage de MySQL..."

# Attendre que MySQL soit vraiment prêt
max_attempts=30
attempt=0
until mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" -e "SELECT 1" &> /dev/null; do
    attempt=$((attempt+1))
    if [ $attempt -ge $max_attempts ]; then
        echo "MySQL n'a pas démarré après $max_attempts tentatives"
        exit 1
    fi
    echo "Tentative $attempt/$max_attempts..."
    sleep 2
done

echo "MySQL est prêt, création de la structure..."

# Créer la base et la table
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" --default-character-set=utf8mb4 <<-EOSQL
    CREATE DATABASE IF NOT EXISTS mairies_decisions CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    USE mairies_decisions;
    
    CREATE TABLE IF NOT EXISTS articles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        titre VARCHAR(512) NOT NULL,
        ville VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        impacte_ecologique TEXT,
        impacte_economique TEXT,
        tags VARCHAR(512),
        date DATE NOT NULL,
        score INT NOT NULL,
        status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
EOSQL

echo "Structure créée, insertion des données..."

# Générer le SQL d'insertion avec Python et l'exécuter via mysql avec UTF-8
python3 /docker-entrypoint-initdb.d/insert_data.py | mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" --default-character-set=utf8mb4 mairies_decisions

echo "Base de données initialisée avec succès"
