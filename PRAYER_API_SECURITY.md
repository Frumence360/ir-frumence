# Serveur API Prayer Call avec Protection Brute Force

## 🔒 Sécurité implémentée

### 1. **Rate Limiting avec Backoff Progressif**
- Limite générale : 100 requêtes par minute par IP
- Limite d'authentification : 5 tentatives par 15 minutes
- Backoff exponentiel après échec : 1min → 2min → 4min → 8min → ... → 24h max
- Réinitialisation sur succès

### 2. **Tokens Admin Sécurisés**
- **Génération** : 32 bytes de données cryptographiquement aléatoires (64 caractères hex)
- **Stockage** : Hachage SHA-256 uniquement (jamais en clair)
- **Vérification** : Comparaison timing-safe pour prévenir les timing attacks

### 3. **Endpoints protégés**

```
GET  /api/prayer-call/active    (public)
POST /api/prayer-call/start     (authentifié)
POST /api/prayer-call/stop      (authentifié)
```

## 🚀 Configuration

### Environnement de production

**Variables d'environnement requises** :

```bash
# Token admin sécurisé (généré une fois)
ADMIN_TOKEN=<votre_token_long_et_aléatoire>

# Port du serveur
PORT=3000

# Chemin de base (optionnel)
BASE_PATH=/
```

### Générer un token admin

```bash
node -e "
const { generateSecureToken } = require('./server/token-utils');
const token = generateSecureToken(32);
console.log('ADMIN_TOKEN=' + token);
"
```

Copier ce token et le sauvegarder en variable d'environnement.

### Démarrer le serveur

```bash
# Développement (génère un token temporaire)
node server/serve.js

# Production (utilise le token d'environnement)
ADMIN_TOKEN=<votre_token> PORT=3000 node server/serve.js
```

## 📡 Utilisation de l'API

### Récupérer l'appel actif (public)

```bash
curl http://localhost:3000/api/prayer-call/active
```

Réponse :
```json
{
  "call": {
    "id": "call_1234567890_abc123",
    "startedAt": 1234567890000,
    "expiresAt": 1234568490000,
    "link": "https://chat.whatsapp.com/xyz",
    "message": "Rejoignez la prière"
  }
}
```

### Lancer un appel de prière (authentifié)

```bash
curl -X POST http://localhost:3000/api/prayer-call/start \
  -H "Content-Type: application/json" \
  -H "x-admin-token: <ADMIN_TOKEN>" \
  -d '{
    "link": "https://chat.whatsapp.com/xyz",
    "message": "Rejoignez la prière",
    "durationMinutes": 15
  }'
```

Réponse succès (200) :
```json
{
  "call": {
    "id": "call_1234567890_abc123",
    "startedAt": 1234567890000,
    "expiresAt": 1234568490000,
    "link": "https://chat.whatsapp.com/xyz",
    "message": "Rejoignez la prière"
  }
}
```

### Arrêter l'appel (authentifié)

```bash
curl -X POST http://localhost:3000/api/prayer-call/stop \
  -H "x-admin-token: <ADMIN_TOKEN>"
```

Réponse succès (200) :
```json
{
  "success": true
}
```

## 🛡️ Codes d'erreur

| Code | Signification | Action |
|------|---------------|--------|
| **200** | Succès | - |
| **400** | Requête invalide | Vérifier les paramètres |
| **401** | Authentification échouée | Vérifier le token admin |
| **404** | Endpoint non trouvé | Vérifier l'URL |
| **429** | Rate limit dépassé | Attendre avant de réessayer (voir `Retry-After`) |

### Réponse 429 avec backoff

```
HTTP/1.1 429 Too Many Requests
Retry-After: 60
Content-Type: application/json

{
  "error": "Invalid token. Please try again in 60s."
}
```

## 🔍 Exemple de brute force prevention

```
Tentative 1 : Rejetée (motif : token invalide)
             → Bloqué 1 minute

Tentative 2 (après 30s) : Rejetée (motif : rate limited)
                          → Retry-After: 30s
                          
Tentative 3 (après 1min) : Rejetée (motif : token invalide)
                           → Bloqué 2 minutes

Tentative 4 (après 2min) : Rejetée (motif : rate limited)
                           → Retry-After: 120s
                           
Tentative 5 (après 2min) : Rejetée (motif : token invalide)
                           → Bloqué 4 minutes

...

Après 5+ échecs : Bloqué jusqu'à 24h
```

## 📋 Déploiement checklist

- [ ] Générer un `ADMIN_TOKEN` sécurisé (32+ bytes aléatoires)
- [ ] Configurer `ADMIN_TOKEN` en variable d'environnement
- [ ] Ne pas commiter le token en clair dans le code
- [ ] Tester les endpoints en développement
- [ ] Configurer HTTPS en production (reverse proxy)
- [ ] Monitorer les logs pour détecter les tentatives brute force
- [ ] Monitorer l'utilisation du rate limiter (croissance mémoire)

## 🧹 Maintenance

### Nettoyage automatique
- Le rate limiter nettoie automatiquement les entrées anciennes toutes les 5 minutes
- Aucune configuration requise

### Monitoring
- Imprimer les stats du rate limiter (optionnel) :

```javascript
console.log('Auth attempts:', prayerAPI.authLimiter.attempts.size);
console.log('API attempts:', prayerAPI.apiLimiter.attempts.size);
```

## 🐛 Debugging

### Voir le token temporaire généré
```bash
node server/serve.js
# Output:
# ⚠️  ADMIN_TOKEN not set. Generated new token for this session:
#     a1b2c3d4e5f6...
```

### Tester avec le token
```bash
TOKEN=a1b2c3d4e5f6...
curl -X POST http://localhost:3000/api/prayer-call/start \
  -H "Content-Type: application/json" \
  -H "x-admin-token: $TOKEN" \
  -d '{"link":"https://chat.whatsapp.com/xyz"}'
```

### Simuler une tentative échouée
```bash
curl -X POST http://localhost:3000/api/prayer-call/start \
  -H "Content-Type: application/json" \
  -H "x-admin-token: invalid_token" \
  -d '{"link":"https://chat.whatsapp.com/xyz"}'
# Réponse : 401 Invalid admin token
```

## 📚 Documentation du code

Voir les commentaires dans :
- `server/rate-limiter.js` - Logique de rate limiting
- `server/token-utils.js` - Utilitaires de token
- `server/prayer-api.js` - Endpoints API
- `server/serve.js` - Serveur principal
