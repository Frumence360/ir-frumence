# Validation des Mots de Passe - Guide de Sécurité

## 🔐 Critères de sécurité

Tous les mots de passe doivent respecter ces critères OBLIGATOIRES :

| Critère | Exigence | Exemple |
|---------|----------|---------|
| **Longueur** | Minimum 8 caractères | `MyPassword123!` |
| **Majuscules** | Au moins 1 (A-Z) | `**M**yPassword123!` |
| **Minuscules** | Au moins 1 (a-z) | `My**password**123!` |
| **Chiffres** | Au moins 1 (0-9) | `MyPassword**123**!` |
| **Caractères spéciaux** | Au moins 1 (!@#$%^&*-_=+) | `MyPassword123**!**` |

### ✅ Exemples de mots de passe FORTS

```
MyPassword123!
SecureP@ssw0rd
Test#2024Secret
Login$Secure99
```

### ❌ Exemples de mots de passe FAIBLES

```
password        ← Pas de majuscules, chiffres, caractères spéciaux
Password        ← Pas de chiffres ni caractères spéciaux
Pass123         ← Pas de caractères spéciaux
Pass@           ← Pas de chiffres
P@ssw0rd        ← OK! ✓
```

## 🛠️ Implémentation

### Côté Client (React Native)

```typescript
import { isPasswordValid, getPasswordStrength } from '@/lib/password-validator';
import { PasswordStrengthMeter } from '@/components/PasswordStrengthMeter';

export default function SignupScreen() {
  const [password, setPassword] = useState('');

  const isStrong = isPasswordValid(password);
  const strength = getPasswordStrength(password); // 0-100

  return (
    <View>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      {/* Affiche les critères avec barre de progression */}
      <PasswordStrengthMeter password={password} />

      {/* Bouton désactivé jusqu'à ce que le mot de passe soit fort */}
      <TouchableOpacity disabled={!isStrong}>
        <Text>S'inscrire</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Utilitaires disponibles

```typescript
// Vérifier chaque critère individuellement
hasMinLength(password)          // true/false
hasUppercase(password)          // true/false
hasLowercase(password)          // true/false
hasDigit(password)              // true/false
hasSpecialChar(password)        // true/false

// Vérifier tous les critères
isPasswordValid(password)       // true si TOUS les critères sont respectés

// Obtenir la force
getPasswordStrength(password)   // 0-100 (pourcentage)
getPasswordStrengthLevel(password) // 'weak' | 'fair' | 'good' | 'strong'
getPasswordStrengthLabel(password) // 'Faible' | 'Passable' | 'Bon' | 'Fort'
getPasswordStrengthColor(password) // Couleur correspondante (#EF4444, etc)

// Obtenir tous les checks
getPasswordChecks(password)     // { minLength, uppercase, lowercase, digit, specialChar }
```

## 📊 Force du mot de passe

La force est calculée comme le pourcentage de critères respectés :

| Critères | Force | Niveau | Couleur |
|----------|-------|--------|--------|
| 0-1 | 0-20% | Faible | 🔴 Rouge |
| 1-2 | 20-40% | Faible | 🔴 Rouge |
| 2-3 | 40-60% | Passable | 🟠 Orange |
| 3-4 | 60-80% | Bon | 🟡 Ambre |
| 4-5 | 80-100% | Fort | 🟢 Vert |

## 🔒 Stockage serveur (Backend)

### ⚠️ NE JAMAIS

```typescript
// ❌ DANGEREUX - Stocker en clair
db.users.create({ email, password }); // NON!

// ❌ DANGEREUX - Hash simple
const hash = email + password;

// ❌ DANGEREUX - Hash faible
const hash = sha1(password);
```

### ✅ À FAIRE

Utilisez **bcrypt** avec salt :

```typescript
import bcrypt from 'bcrypt';

const hashedPassword = await bcrypt.hash(password, 10); // 10 rounds
db.users.create({ email, passwordHash: hashedPassword });

// Pour vérifier lors de la connexion
const isValid = await bcrypt.compare(userPassword, storedHash);
```

### Supabase PostgreSQL

Supabase gère automatiquement le hachage via `auth.users` :

```typescript
// Côté client - jamais voir le hash
const { data, error } = await supabase.auth.signUp({ 
  email, 
  password  // Supabase hash automatiquement
});

// Côté serveur - NEVER query passwords
// const user = await db.select('*').from('users').where({email}); // NON!
```

## 🚨 Erreurs courantes

### 1. Accepter les mots de passe faibles

❌ **Mauvais** :
```typescript
if (password.length >= 3) { // Trop faible!
  signUp(email, password);
}
```

✅ **Bon** :
```typescript
if (isPasswordValid(password)) {
  signUp(email, password);
}
```

### 2. Afficher le mot de passe en clair

❌ **Mauvais** :
```typescript
console.log('Password:', password); // JAMAIS!
```

✅ **Bon** :
```typescript
console.log('Password length:', password.length);
```

### 3. Transmettre sans HTTPS

❌ **Mauvais** :
```typescript
fetch('http://api.example.com/signup', { // HTTP, pas HTTPS!
  body: JSON.stringify({ email, password })
});
```

✅ **Bon** :
```typescript
fetch('https://api.example.com/signup', { // HTTPS!
  body: JSON.stringify({ email, password })
});
```

### 4. Stocker le mot de passe localement

❌ **Mauvais** :
```typescript
AsyncStorage.setItem('userPassword', password); // JAMAIS!
```

✅ **Bon** :
```typescript
// Utiliser le token de session depuis Supabase
const { data } = await supabase.auth.getSession();
const token = data.session.access_token; // Utiliser le token, pas le password!
```

## 🧪 Test

```bash
# Tester la validation
node -e "
const v = require('./lib/password-validator.js');

const tests = [
  'password',           // faible
  'Password',           // faible
  'Password123',        // faible
  'Password123!',       // fort ✓
];

tests.forEach(p => {
  console.log(p, '→', v.isPasswordValid(p) ? '✓' : '✗');
});
"
```

## 📝 Checklist déploiement

- [ ] Validation côté client : `isPasswordValid()`
- [ ] Affichage de la force : `PasswordStrengthMeter`
- [ ] Bouton d'inscription désactivé jusqu'à mot de passe fort
- [ ] Supabase stocke les hashs (pas les mots de passe en clair)
- [ ] HTTPS en production (Supabase par défaut)
- [ ] Pas de console.log() des mots de passe
- [ ] Pas de stockage local des mots de passe
- [ ] Rate limiting sur les tentatives de login
- [ ] Page de "mot de passe oublié" fonctionnelle

## 🔗 Ressources

- [OWASP Password Guidelines](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [bcrypt Documentation](https://www.npmjs.com/package/bcrypt)
- [Supabase Auth Security](https://supabase.com/docs/guides/auth/concepts/passwords)
