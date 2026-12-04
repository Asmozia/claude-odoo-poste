# Journal des versions

## 1.1.1

- Le mode plan est posé par défaut à l'installation ; `-SansModePlan` pour ne pas y toucher.

## 1.1.0

- Moins de questions : un seul accord pour tout le plan de modifications, puis tout
  s'applique à la suite. Claude Code ne redemande plus la permission à chaque application
  (la règle « ask » de la 1.0.0 est retirée à la mise à jour).
- `setup.ps1 -ModePlan` : Claude Code démarre en mode plan sur le poste.
- Jeton de préparation valable 30 minutes.

## 1.0.0

- Connecteur MCP `odoo` : connexion, modèles, champs, boutons, recherche, lecture, regroupement,
  écriture en deux temps (préparer puis appliquer) : créer, modifier, action, supprimer,
  dans les droits du compte Odoo.
- Skill `odoo-production-qualite` : méthode, modèles et recettes production et qualité.
- `setup.ps1` : installation, diagnostic, essai à blanc, saisie de la clé API dans une
  fenêtre masquée ; `CLAUDE.md` pour une installation entièrement pilotée par Claude.
- Connu : le connecteur parle à Odoo par `/jsonrpc`, annoncé obsolète à partir d'Odoo 20.
