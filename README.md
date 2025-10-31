# Documentation d'Installation - Projet Django-React

## 📋 Prérequis à Installer

### 1. Installer Git
**Windows** : Télécharger depuis https://git-scm.com/
**Mac** : `brew install git`
**Linux** : `sudo apt install git`

### 2. Installer Python 3.8+
**Windows** : Télécharger depuis https://www.python.org/downloads/
**Mac** : `brew install python`
**Linux** : `sudo apt install python3 python3-pip`

### 3. Installer Node.js 16+
**Tous systèmes** : Télécharger depuis https://nodejs.org/

### 4. Installer MySQL
**Windows** : Télécharger MySQL Installer
**Mac** : `brew install mysql`
**Linux** : `sudo apt install mysql-server`

## 🚀 Installation du Projet

### 1. Cloner le Repository
```bash
git clone https://github.com/Natou99/ONG.git
cd ONG
```

### 2. Configuration Backend

#### Créer et activer l'environnement virtuel
```bash
cd Backend
python -m venv venv

# Activer l'environnement
# Windows :
venv\Scripts\activate
# Mac/Linux :
source venv/bin/activate
```

#### Installer les dépendances Python
```bash
pip install -r requirements.txt
```

### 3. Configuration de la Base de Données MySQL

#### Se connecter à MySQL
```bash
mysql -u root -p
```

#### Créer la base de données et l'utilisateur
```sql
CREATE DATABASE ong_db;
CREATE USER 'ong_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON ong_db.* TO 'ong_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Configuration du Fichier .env

#### Créer le fichier .env dans le dossier Backend
```env
DJANGO_SECRET_KEY=votre_clé_secrète_ici
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=ong_db
DB_USER=ong_user
DB_PASSWORD=votre_mot_de_passe
DB_HOST=localhost
DB_PORT=3306
```

### 5. Effectuer les Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```





## 🎨 Configuration Frontend

### 1. Installer les dépendances Node.js
```bash
cd ../project
npm install
```

## 🚀 Lancer le Projet

### 1. Démarrer le Backend (Terminal 1)
```bash
cd Backend
python manage.py runserver
```

project/src/lib/api.ts
**URL** : http://localhost:8000

### 2. Démarrer le Frontend (Terminal 2)
```bash
cd project
npm run dev
```
**URL** : http://localhost:5173

## ✅ Vérification

- **Backend** : http://localhost:8000/admin (connexion avec superutilisateur)
- **Frontend** : http://localhost:5173
- **API** : http://localhost:8000/api

Le projet est maintenant opérationnel ! 🎉
