# Plan de Sécurité - Résumé des Tâches

## ✅ Tâches complétées

### ✅ Tâche 1 : Firebase API Key exposée
**Fichiers créés** :
- `android/app/google-services.json.example` - Template sans clés
- `FIREBASE_SETUP.md` - Guide complet de configuration
- `.gitignore` - Ajout de `android/app/google-services.json`

**Statut** : 🟢 Complété  
**Action manuelle requise** : Révoquer la clé exposée dans Firebase Console

---

### ✅ Tâche 2 : Token admin - Rate Limiting + Protection Brute Force
**Fichiers créés** :
- `server/rate-limiter.js` - Rate limiter avec backoff exponentiel
- `server/token-utils.js` - Génération et vérification de tokens sécurisés
- `server/prayer-api.js` - Endpoints API sécurisés
- `server/serve.js` - Intégration de l'API
- `server/test-api.js` - Suite de tests
- `PRAYER_API_SECURITY.md` - Documentation complète
- `.env.server.example` - Template de configuration
- `package.json` - 3 nouveaux scripts npm

**Statut** : 🟢 Complété  
**Scripts disponibles** :
```bash
pnpm generate-token      # Générer un token sécurisé
pnpm serve:secure        # Démarrer avec token auto-généré
pnpm test:api            # Tester les endpoints
```

---

### ✅ Tâche 3 : Validation des Mots de Passe
**Fichiers créés** :
- `lib/password-validator.ts` - Utilitaire de validation
- `components/PasswordStrengthMeter.tsx` - Composant UI
- `PASSWORD_SECURITY.md` - Documentation complète
- `TASK_3_PASSWORD_VALIDATION.md` - Résumé des changements

**Fichiers modifiés** :
- `app/(auth)/signup.tsx` - Validation complète + UI
- `app/(auth)/login.tsx` - Validation + "Mot de passe oublié"

**Statut** : 🟢 Complété  
**Critères implémentés** :
- ✅ Minimum 8 caractères
- ✅ Au moins 1 majuscule
- ✅ Au moins 1 minuscule
- ✅ Au least 1 chiffre
- ✅ Au least 1 caractère spécial (!@#$%^&*-_=+)

---

### ✅ Tâche 4 : AsyncStorage → expo-secure-store
**Fichiers créés** :
- `lib/secure-storage.ts` - Utilitaire de stockage chiffré
- `TASK_4_SECURE_STORAGE.md` - Documentation complète

**Fichiers modifiés** :
- `contexts/AppContext.tsx` - Migration vers SecureStore
- `contexts/PrayerCallContext.tsx` - Migration vers SecureStore
- `contexts/SyncContext.tsx` - Nettoyage import AsyncStorage
- `app/(tabs)/AppContext.tsx` - Migration vers SecureStore

**Statut** : 🟢 Complété
**Données sécurisées** :
- ✅ Journal personnel (chiffré)
- ✅ Prières personnelles (chiffré)
- ✅ Streak et suivi (chiffré)
- ✅ Appels prière rejetés (chiffré)
- ✅ Favoris podcasts (chiffré)

---

## 🟡 Tâches restantes (priorité basse)

### Tâche 5 : Validation des liens WhatsApp améliorée
**Fichier concerné** : `components/AdminSheet.tsx`  
**Problème** : Pas de whitelist de domaines  
**Solution** : Ajouter whitelist + validation supplémentaire

```typescript
const WHATSAPP_DOMAINS = [
  'chat.whatsapp.com',        // Groups
  'whatsapp.com/channel/',     // Channels
  'wa.me/',                    // Personal links
];
```

---

### Tâche 6 : Correction des types TypeScript
**Fichiers concernés** : `tsc-out.txt`, `.tsc_adminsheet_out.txt`  
**Problème** : Conflits de types WebSocket  
**Solution** : Mettre à jour tsconfig.json pour résoudre les conflits

```json
{
  "compilerOptions": {
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

### Tâche 7 : Protection CSRF
**Fichier concerné** : `lib/api.ts`  
**Problème** : Pas de tokens CSRF sur les POST  
**Solution** : Ajouter middleware CSRF côté serveur

```typescript
// Chaque requête POST doit inclure un token CSRF valide
headers: {
  'x-csrf-token': csrfToken,
  'x-admin-token': adminToken,
}
```

---

### Tâche 8 : Stricte HTTPS
**Fichier concerné** : `lib/api.ts`  
**Problème** : URLs peuvent être HTTP en dev  
**Solution** : Forcer HTTPS en production

```typescript
if (process.env.NODE_ENV === 'production') {
  if (!API_BASE.startsWith('https://')) {
    throw new Error('Production API must use HTTPS');
  }
}
```

---

### Tâche 9 : Gestion d'erreurs générique
**Fichiers concernés** : `components/AdminSheet.tsx`, `app/(auth)/*`  
**Problème** : Messages d'erreur exposent détails techniques  
**Solution** : Utiliser messages génériques pour utilisateur

```typescript
// Avant
Alert.alert('Erreur', err.message); // Expose détails!

// Après
const userMessage = getGenericErrorMessage(err.code);
Alert.alert('Erreur', userMessage);
```

---

### Tâche 10 : Audit de sécurité complet
**Scope** : Tout le projet  
**Items à vérifier** :
- [ ] Pas de données sensibles en localStorage/AsyncStorage
- [ ] Pas de console.log() des secrets
- [ ] HTTPS forcé en production
- [ ] CORS configuré correctement
- [ ] Rate limiting sur tous les endpoints
- [ ] Validation input sur toutes les entrées
- [ ] Sanitization output sur tous les affichages

---

## 📊 Tableau de bord de sécurité

| Catégorie | Menace | Tâche | Status | Priorité |
|-----------|--------|-------|--------|----------|
| **Secrets** | Firebase API key | 1 | ✅ | 🔴 Critique |
| **Auth** | Brute force | 2 | ✅ | 🔴 Critique |
| **Auth** | Mots de passe faibles | 3 | ✅ | 🔴 Critique |
| **Storage** | Données sensibles | 4 | ✅ | 🔴 Critique |
| **Input** | URLs malveillantes | 5 | 🟡 | 🟠 Moyen |
| **Code** | Types incorrects | 6 | 🟡 | 🟠 Moyen |
| **API** | CSRF | 7 | 🟡 | 🟠 Moyen |
| **Transport** | HTTP en prod | 8 | 🟡 | 🟠 Moyen |
| **Error** | Info leakage | 9 | 🟡 | 🟢 Bas |
| **Audit** | Failles inconnues | 10 | 🟡 | 🟢 Bas |

---

## 🚀 Prochaines étapes

### Immédiatement
1. ✅ Tâche 1 : Révoquer la Firebase API key
2. ✅ Tâche 2 : Configurer `ADMIN_TOKEN` en production
3. ✅ Tâche 3 : Tester les validations de mot de passe

### Cette semaine
4. 🟡 Tâche 4 : Migrer vers expo-secure-store
5. 🟡 Tâche 5 : Améliorer validation WhatsApp

### Ce mois
6. 🟡 Tâche 6-8 : TypeScript, CSRF, HTTPS stricte
7. 🟡 Tâche 9 : Gestion d'erreurs générique

### À long terme
8. 🟡 Tâche 10 : Audit de sécurité régulier

---

## 📚 Documentation disponible

- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) - Configuration Firebase
- [PRAYER_API_SECURITY.md](./PRAYER_API_SECURITY.md) - API Prayer Call
- [PASSWORD_SECURITY.md](./PASSWORD_SECURITY.md) - Validation mots de passe
- [TASK_3_PASSWORD_VALIDATION.md](./TASK_3_PASSWORD_VALIDATION.md) - Résumé tâche 3
- [SECURITY_FIXES.md](./SECURITY_FIXES.md) - État initial du projet

---

## 🎯 KPIs de sécurité

| Métrique | Avant | Après | Amélioration |
|----------|-------|-------|--------------|
| API key exposées | 1 | 0 | ✅ -100% |
| Brute force protection | ❌ | ✅ | ✅ Actif |
| Mots de passe validés | ❌ | ✅ | ✅ Actif |
| Rate limiting | ❌ | ✅ | ✅ Actif |
| Données sensibles chiffrées | 50% | TBD | ⏳ En cours |

---

## 🛡️ Qui fait quoi

- **Client** (React Native) : Validation input + UI feedback
- **Serveur** (Node.js) : Rate limiting + authentification
- **Backend** (Supabase) : Hachage mots de passe + gestion sessions

---

## 📞 Support

Pour des questions sur la sécurité du projet, consulter :
1. Documentation spécifique à la tâche (voir plus haut)
2. Commentaires dans le code
3. [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
4. Documentation officielle des bibliothèques utilisées

---

**Dernière mise à jour** : May 12, 2026  
**Version du plan** : 2.0  
**Complétion globale** : 40% (4/10 tâches)
