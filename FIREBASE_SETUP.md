# Configuration Firebase

## ⚠️ SÉCURITÉ CRITIQUE

Le fichier `google-services.json` contient des clés API sensibles et **ne doit JAMAIS être commité** dans le repository.

## Setup

### 1. Récupérer le fichier depuis Firebase Console

1. Accédez à [Firebase Console](https://console.firebase.google.com/)
2. Sélectionnez votre projet
3. Allez dans **Paramètres du projet** → **Paramètres généraux**
4. Téléchargez le fichier `google-services.json`

### 2. Placer le fichier localement

```bash
# Copier le fichier téléchargé dans le dossier Android
cp google-services.json android/app/google-services.json
```

### 3. Vérifier que le fichier est ignoré

Le fichier `google-services.json` est automatiquement ignoré par `.gitignore`. 
Vous pouvez vérifier :

```bash
git status android/app/google-services.json
# Devrait afficher "On branch ... nothing to commit"
```

## 🔒 Si votre clé a été exposée

### Révoquer la clé exposée

1. Allez à [Firebase Console](https://console.firebase.google.com/)
2. **Paramètres du projet** → **API et services** → **Clés d'API**
3. Trouvez et **supprimez** la clé exposée
4. **Créez une nouvelle clé**
5. Téléchargez le nouveau `google-services.json`
6. Remplacez le fichier local
7. Déployez la mise à jour sur tous les appareils

## Variables d'environnement (Alternatives)

Pour plus de sécurité, vous pouvez stocker les clés dans des variables d'environnement :

```bash
# Dans votre fichier .env.local
EXPO_PUBLIC_FIREBASE_API_KEY=YOUR_KEY_HERE
EXPO_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
```

Puis charger depuis le code :

```typescript
import firebase from 'firebase/app';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  // ...
};
```

## Checklist de déploiement

- [ ] Clé Firebase révoquée et nouvelle générée
- [ ] `google-services.json` téléchargé depuis Firebase Console
- [ ] Fichier placé dans `android/app/google-services.json`
- [ ] `git status` confirme que le fichier est ignoré
- [ ] Build Android réussi avec la nouvelle clé
- [ ] Application testée en production
