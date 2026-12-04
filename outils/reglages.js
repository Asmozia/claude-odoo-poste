#!/usr/bin/env node
'use strict';
// Pose dans les réglages Claude Code de l'utilisateur les permissions du connecteur Odoo :
//   outils du connecteur autorisés sans question (l'accord sur une modification se donne une
//   fois, dans la conversation, sur le plan présenté), lecture du fichier de configuration
//   (clé API) refusée. Avec --mode-plan (ce que fait setup.ps1 par défaut) : Claude Code
//   démarre en mode plan.
// Usage : node reglages.js --fichier <settings.json> [--verifier] [--mode-plan]
// Idempotent. Sauvegarde le fichier une fois avant la première modification.
// Code de sortie : 0 conforme (ou appliqué), 2 à faire (--verifier), 1 erreur.

const fs = require('node:fs');
const path = require('node:path');

const REGLES = {
  allow: ['connexion', 'modeles', 'champs', 'boutons', 'rechercher', 'lire', 'regrouper', 'preparer_modification', 'appliquer_modification']
    .map((o) => `mcp__odoo__odoo_${o}`),
  deny: ['Read(~/.config/claude-odoo/**)'],
};

const args = process.argv.slice(2);
if (args.includes('--help') || !args.includes('--fichier')) {
  console.log('Usage : node reglages.js --fichier <settings.json> [--verifier] [--mode-plan]');
  process.exit(args.includes('--help') ? 0 : 1);
}
const fichier = args[args.indexOf('--fichier') + 1];
const verifier = args.includes('--verifier');
const modePlan = args.includes('--mode-plan');

let reglages = {};
if (fs.existsSync(fichier)) {
  try {
    reglages = JSON.parse(fs.readFileSync(fichier, 'utf8').replace(/^﻿/, '') || '{}');
  } catch (e) {
    console.log(`erreur : ${fichier} n'est pas un JSON valide (${e.message}). Rien n'est modifié.`);
    process.exit(1);
  }
}

const perms = reglages.permissions && typeof reglages.permissions === 'object' ? reglages.permissions : {};
const manquantes = [];
for (const [liste, regles] of Object.entries(REGLES)) {
  const actuelles = Array.isArray(perms[liste]) ? perms[liste] : [];
  for (const r of regles) if (!actuelles.includes(r)) manquantes.push([liste, r]);
}
// La version 1.0.0 posait une règle « ask » sur l'application : elle redemandait à chaque fois.
const askActuel = Array.isArray(perms.ask) ? perms.ask : [];
const perimees = askActuel.filter((r) => r === 'mcp__odoo' || r.startsWith('mcp__odoo__'));
const planAFaire = modePlan && perms.defaultMode !== 'plan';

if (!manquantes.length && !perimees.length && !planAFaire) {
  console.log('conforme');
  process.exit(0);
}
if (verifier) {
  for (const [l, r] of manquantes) console.log(`manque ${l} : ${r}`);
  for (const r of perimees) console.log(`à retirer de ask : ${r}`);
  if (planAFaire) console.log('mode plan par défaut à poser');
  process.exit(2);
}

if (fs.existsSync(fichier)) {
  const sauvegarde = fichier + '.avant-claude-odoo';
  if (!fs.existsSync(sauvegarde)) fs.copyFileSync(fichier, sauvegarde);
} else {
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
}
for (const [l, r] of manquantes) {
  if (!Array.isArray(perms[l])) perms[l] = [];
  perms[l].push(r);
}
if (perimees.length) {
  perms.ask = askActuel.filter((r) => !perimees.includes(r));
  if (!perms.ask.length) delete perms.ask;
}
if (planAFaire) perms.defaultMode = 'plan';
reglages.permissions = perms;
fs.writeFileSync(fichier, JSON.stringify(reglages, null, 2) + '\n', 'utf8');
console.log(`appliqué : ${manquantes.length} règle(s) ajoutée(s)` + (perimees.length ? `, ${perimees.length} retirée(s)` : '') + (planAFaire ? ', mode plan par défaut' : ''));
