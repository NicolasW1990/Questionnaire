// =====================================================
//  Quiz : accueil -> question -> conséquence -> ... -> résultat
//  Les questions sont dans questions.js (variable QUESTIONS)
// =====================================================

// ---------- RÉGLAGES (tu peux les modifier) ----------

// true  = on mélange l'ordre des réponses A/B/C à chaque question
// false = on garde l'ordre du fichier questions.js
const MELANGER_REPONSES = false;

// true  = on affiche ❌ / 😊 dès la page de conséquence
// false = on les cache jusqu'à la page de résultat final
const MONTRER_VERDICT_DE_SUITE = false;

// true  = on affiche les images sur les pages de question et de conséquence
// false = pas d'image sur ces pages, et le contenu est centré
const AFFICHER_IMAGES_QUESTIONS = false;

// ---------- RÉGLAGES DE LA NOTIFICATION ntfy.sh ----------
// ntfy.sh est un service gratuit qui envoie une notification sur un téléphone ou un ordinateur
// abonné au « topic » (le nom du canal) ci-dessous.
const NTFY_URL = "https://ntfy.sh";
const NTFY_TOPIC = "esig-mdp-resultats-k7Qx9vR2tLm4";

// ---------- ÉTAT DU QUIZ ----------
const app = document.getElementById("app");
let prenom = "";         // le prénom saisi à l'accueil
let numero = 0;          // numéro de la question en cours (0 = première)
let choix = [];          // choix[i] = la réponse choisie à la question i
let ordre = [];          // ordre[i] = les réponses de la question i, dans l'ordre affiché
let ntfyEnvoye = false;  // pour ne pas envoyer la notification ntfy deux fois

// ---------- PETITES FONCTIONS UTILES ----------

// Crée un élément HTML : el("p", "ma-classe", "Mon texte")
// On utilise textContent (et pas innerHTML) : plus sûr si quelqu'un tape du HTML dans son nom.
function el(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

// Crée la zone d'image paysage. Si le fichier n'existe pas, un texte « Image à venir » s'affiche.
function creerImage(nomFichier, texteAlt) {
  const cadre = el("div", "image-cadre");
  const img = document.createElement("img");
  img.src = "images/" + nomFichier + ".webp";
  img.alt = texteAlt;
  img.addEventListener("load", function () {
    cadre.classList.add("image-chargee");   // le cadre prend la forme réelle de l'image
  });
  img.addEventListener("error", function () {
    cadre.textContent = "";
    cadre.appendChild(el("span", "image-vide", "Image à venir : images/" + nomFichier + ".webp (1280 × 720 px)"));
  });
  cadre.appendChild(img);
  return cadre;
}

// Mélange un tableau (algorithme de Fisher-Yates)
function melanger(tableau) {
  const copie = tableau.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Vide la page et remonte en haut.
// sansImage = true : ajoute la classe "carte-sans-image" (carte étroite et centrée).
// Sinon la classe est retirée (résultat, et questions si les images sont affichées).
function nouvellePage(sansImage) {
  app.textContent = "";
  app.classList.toggle("carte-sans-image", sansImage === true);
  window.scrollTo(0, 0);
}

function calculerScore() {
  let score = 0;
  for (let i = 0; i < QUESTIONS.length; i++) {
    if (choix[i] && choix[i].correcte) score++;
  }
  return score;
}

// ---------- PAGE 1 : ACCUEIL ----------
function pageAccueil() {
  nouvellePage(true);   // pas d'image : carte étroite et centrée
  app.appendChild(el("h1", "", "Quiz : le gestionnaire de mots de passe"));
  app.appendChild(el("p", "", QUESTIONS.length + " situations, 3 réponses possibles à chaque fois. Inscris ton prénom pour commencer : il sera envoyé avec tes résultats à la fin."));

  const label = el("label", "", "Ton prénom *");
  label.setAttribute("for", "champ-prenom");
  const champ = document.createElement("input");
  champ.type = "text";
  champ.id = "champ-prenom";
  champ.autocomplete = "given-name";
  const erreur = el("p", "erreur-champ");

  const bouton = el("button", "bouton", "Commencer");
  bouton.type = "button";

  function demarrer() {
    if (champ.value.trim() === "") {
      erreur.textContent = "Merci d'écrire ton prénom pour continuer.";
      champ.focus();
      return;
    }
    prenom = champ.value.trim();
    numero = 0;
    choix = [];
    ordre = QUESTIONS.map(function (q) {
      return MELANGER_REPONSES ? melanger(q.reponses) : q.reponses.slice();
    });
    ntfyEnvoye = false;   // nouveau passage : une nouvelle notification pourra partir
    pageQuestion();
  }

  bouton.addEventListener("click", demarrer);
  champ.addEventListener("keydown", function (e) { if (e.key === "Enter") demarrer(); });

  app.append(label, champ, erreur, bouton);
  champ.focus();
}

// ---------- PAGES 2 : UNE QUESTION ----------
function pageQuestion() {
  nouvellePage(!AFFICHER_IMAGES_QUESTIONS);
  const q = QUESTIONS[numero];

  if (AFFICHER_IMAGES_QUESTIONS) {
    app.appendChild(creerImage(q.id, "Illustration de la question " + (numero + 1)));
  }
  app.appendChild(el("p", "progression", "Question " + (numero + 1) + " sur " + QUESTIONS.length));
  app.appendChild(el("h2", "", q.texte));

  const liste = el("div", "reponses");
  const lettres = ["A", "B", "C"];
  ordre[numero].forEach(function (reponse, position) {
    const bouton = el("button", "reponse", lettres[position] + ". " + reponse.texte);
    bouton.type = "button";
    bouton.addEventListener("click", function () {
      choix[numero] = reponse;   // on mémorise le choix
      pageConsequence();
    });
    liste.appendChild(bouton);
  });
  app.appendChild(liste);
}

// ---------- PAGES 3 : LA CONSÉQUENCE DE LA RÉPONSE CHOISIE ----------
function pageConsequence() {
  nouvellePage(!AFFICHER_IMAGES_QUESTIONS);
  const q = QUESTIONS[numero];
  const reponse = choix[numero];

  // Image propre à la réponse choisie : q01-a, q01-b ou q01-c
  if (AFFICHER_IMAGES_QUESTIONS) {
    app.appendChild(creerImage(q.id + "-" + reponse.id, "Illustration de la conséquence"));
  }
  app.appendChild(el("p", "progression", "Question " + (numero + 1) + " sur " + QUESTIONS.length));
  app.appendChild(el("p", "rappel", "Ta réponse : " + reponse.texte));

  let texte = reponse.consequence;
  if (MONTRER_VERDICT_DE_SUITE) {
    texte = (reponse.correcte ? "😊 " : "❌ ") + texte;
  }
  app.appendChild(el("p", "consequence", texte));

  const dernier = numero === QUESTIONS.length - 1;
  const bouton = el("button", "bouton", dernier ? "Voir mon résultat" : "Continuer");
  bouton.type = "button";
  bouton.addEventListener("click", function () {
    if (dernier) {
      pageResultat();
    } else {
      numero++;
      pageQuestion();
    }
  });
  app.appendChild(bouton);
}

// Message d'encouragement affiché sous le score, selon le nombre de bonnes réponses
function messageSelonScore(score) {
  if (score <= 5) {
    return "Ne te décourage pas, chaque erreur est une occasion d'apprendre !";
  }
  if (score <= 10) {
    return "C'est un début, mais il reste du travail pour progresser. Concentre-toi sur les points que tu as manqués.";
  }
  if (score < QUESTIONS.length) {   // il manque au moins une bonne réponse
    return "Quelques révisions sur les derniers détails et tu seras au top.";
  }
  return "Félicitations, tu as toutes les bonnes réponses ! Tu maîtrises parfaitement le sujet.";
}

// ---------- PAGE FINALE : SCORE + CORRECTION + NOTIFICATION ntfy ----------
function pageResultat() {
  nouvellePage();
  const score = calculerScore();

  app.appendChild(el("h1", "", messageSelonScore(score)));
  app.appendChild(el("p", "score", score + " / " + QUESTIONS.length));

  // Correction détaillée : pour chaque question, seulement la réponse choisie + son explication
  const bilan = el("div", "bilan");
  bilan.appendChild(el("h2", "", "La correction"));

  QUESTIONS.forEach(function (q, i) {
    const reponse = choix[i];   // la réponse que la personne a choisie
    bilan.appendChild(el("h3", "", (i + 1) + ". " + q.texte));

    const bloc = el("div", "bilan-reponse " + (reponse.correcte ? "bonne" : "mauvaise"));
    // D'abord le verdict, puis le texte de la réponse choisie
    bloc.appendChild(el("strong", "", reponse.correcte ? "✅ Juste" : "❌ Faux"));
    bloc.appendChild(el("p", "", reponse.texte));
    // Puis l'explication (clé du type "q03-b" dans explications.js)
    bloc.appendChild(el("small", "", EXPLICATIONS[q.id + "-" + reponse.id]));
    bilan.appendChild(bloc);
  });
  app.appendChild(bilan);

  // Bouton pour quitter : retour à l'accueil, prêt pour la personne suivante
  const boutonQuitter = el("button", "bouton", "Quitter");
  boutonQuitter.type = "button";
  boutonQuitter.addEventListener("click", quitter);
  app.appendChild(boutonQuitter);

  // Notification ntfy automatique : une seule fois par passage du test
  if (!ntfyEnvoye) {
    ntfyEnvoye = true;   // on le note tout de suite, pour ne jamais envoyer en double
    envoyerResultatsNtfy(prenom, reponsesCorrectes());
  }
}

// ---------- QUITTER ----------
function quitter() {
  // On remet tout à zéro
  prenom = "";
  numero = 0;
  choix = [];
  ordre = [];
  ntfyEnvoye = false;
  pageAccueil();   // la page est reconstruite, donc le champ du prénom est vide
}

// ---------- NOTIFICATION ntfy.sh ----------

// Envoie une notification à ntfy.sh.
// fetch = fonction du navigateur qui envoie une requête internet (ici un POST, c'est-à-dire « envoyer des données »).
function envoyerNtfy(titre, message, tag) {
  fetch(NTFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      topic: NTFY_TOPIC,
      title: titre,
      message: message,
      tags: [tag]
    })
  }).then(function (reponse) {
    // Le serveur a répondu, mais avec une erreur (ex. 429) : on le note seulement dans la console
    if (!reponse.ok) console.log("Notification non envoyée : réponse " + reponse.status);
  }).catch(function (erreur) {
    // Pas de connexion, etc. : rien n'est affiché à l'utilisateur, le test continue normalement
    console.log("Notification non envoyée :", erreur);
  });
}

// Tableau de true/false, un élément par question.
// Une question sans réponse (choix[i] vide) compte comme fausse.
function reponsesCorrectes() {
  return QUESTIONS.map(function (q, i) {
    return Boolean(choix[i] && choix[i].correcte);
  });
}

// Construit le message (texte saisi, score, puis « bonne / mauvaise réponse » par question)
// et l'envoie. On n'y met NI la réponse donnée NI la bonne réponse.
// identite = texte saisi tel quel dans le champ d'identification (ici le prénom)
function envoyerResultatsNtfy(identite, tableauCorrectes) {
  const score = tableauCorrectes.filter(function (ok) { return ok; }).length;
  let detail = "";

  tableauCorrectes.forEach(function (ok, i) {
    detail += "Question " + (i + 1) + " : " + (ok ? "bonne réponse" : "mauvaise réponse") + "\n";
  });

  // Champ vide : on écrit « Anonyme »
  const texte = (identite && identite.trim()) ? identite.trim() : "Anonyme";
  const message = texte + " : " + score + "/" + tableauCorrectes.length + "\n\n" + detail;
  envoyerNtfy("Résultat autocontrôle", message, "white_check_mark");
}

// ---------- DÉMARRAGE ----------
pageAccueil();
