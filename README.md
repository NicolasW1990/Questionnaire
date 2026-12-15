# Quiz : le gestionnaire de mots de passe

Quiz en ligne (HTML / CSS / JavaScript) : accueil avec prénom, 24 questions, une page de conséquence par réponse, puis un résultat avec correction détaillée. Les résultats sont envoyés automatiquement par notification [ntfy.sh](https://ntfy.sh) à l'affichage du résultat final (c'est le seul moyen de transmission).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page unique qui contient le quiz |
| `style.css` | Le design (à personnaliser) |
| `questions.js` | Les 24 questions, réponses et conséquences |
| `questions.txt` | Les mêmes questions en texte brut, pour relire (✅ = bonne réponse) |
| `explications.js` | L'explication affichée dans la correction, pour chaque réponse |
| `accueil.html` | Menu principal : « Questionnaire » ou « Auto-test » |
| `autotest.html`, `autotest.js`, `autotest.css` | L'auto-test : simulation d'un faux bureau, sans score |
| `script.js` | La logique : pages, score, notification ntfy |
| `images/` | Les illustrations (voir ci-dessous) |

## Notification ntfy

Le serveur et le topic se règlent en haut de `script.js` (`NTFY_URL` et `NTFY_TOPIC`).

## Images (format paysage 16:9, 1280 × 720 px, WebP ou JPG, moins de 150 Ko)

Elles sont optionnelles et désactivées par défaut (réglage `AFFICHER_IMAGES_QUESTIONS`, voir plus bas).

- `q01.webp` … `q24.webp` : une par question
- `q01-a.webp`, `q01-b.webp`, `q01-c.webp` … : une par réponse (conséquence)

Tant qu'une image n'existe pas, un cadre gris « Image à venir » s'affiche à sa place. Si tu utilises du JPG, change `.webp` en `.jpg` dans la fonction `creerImage` de `script.js`.

## Réglages (en haut de `script.js`)

- `MELANGER_REPONSES` : mélange l'ordre A/B/C
- `MONTRER_VERDICT_DE_SUITE` : affiche ❌ / 😊 dès la page de conséquence
- `AFFICHER_IMAGES_QUESTIONS` : `false` = pas d'image sur les pages de question et de conséquence (carte centrée)

## Publier sur GitHub Pages

Dépôt GitHub > *Settings* > *Pages* > branche `main`, dossier `/ (root)` > *Save*.
