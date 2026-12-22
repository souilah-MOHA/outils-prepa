/**
 * tous_chapitres_concours.js
 * Kay-dوز 3la ga3 les chapitres f Desktop\pc, kay-ktb kol chapitre,
 * w kay-gol lik chno mn concours kayn f kol fichier/chapitre.
 *
 * Lancement:
 *   node tous_chapitres_concours.js
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');

const CHAPITRES = [
  'Electronique',
  'Electromagnetisme',
  'Thermodynamique',
  'Mecanique Solide',
  'Mecanique des Fluides',
  'Optique Ondulatoire',
  'Acoustique',
  'Physique Quantique Atomique',
  'Chimie Organique',
  'Solutions Electrochimie',
];

function trouverBureau() {
  if (process.platform === 'win32') {
    try {
      const out = execSync(
        'reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders" /v Desktop',
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
      );
      const m = out.match(/Desktop\s+REG_\w+\s+(.+)/);
      if (m) {
        const p = m[1].trim().replace(/%([^%]+)%/g, (_, v) => process.env[v] || '');
        if (fs.existsSync(p)) return p;
      }
    } catch {}
  }
  const home = os.homedir();
  for (const p of [path.join(home, 'Desktop'), path.join(home, 'OneDrive', 'Desktop'), path.join(home, 'Bureau')]) {
    if (fs.existsSync(p)) return p;
  }
  return path.join(home, 'Desktop');
}

function detecterConcours(texte) {
  const t = String(texte || '');
  const trouves = [];
  const regles = [
    ['CNC', /\bCNC\b|concours\s+national\s+commun/i],
    ['CCINP', /\bCCINP\b|\bCCP\b/i],
    ['Centrale-Supélec', /centrale|sup[ée]lec/i],
    ['Mines-Ponts', /\bmines\b|ponts/i],
    ['E3A', /\bE3A\b/i],
    ['X-ENS', /\bX\b|polytechnique|\bENS\b|ulm|lyon|saclay/i],
    ['Banque PT', /banque\s+pt|\bPT\b/i],
  ];
  for (const [nom, re] of regles) {
    if (re.test(t)) trouves.push(nom);
  }
  return trouves.length ? trouves : ['Concours غير محدد'];
}

async function extraitTextePdfSiPossible(cheminComplet) {
  try {
    const pdfParse = require('pdf-parse');
    const buf = fs.readFileSync(cheminComplet);
    const data = await pdfParse(buf);
    return (data.text || '').slice(0, 1200);
  } catch {
    return '';
  }
}

async function main() {
  const basePc = process.env.BOT_DOSSIER || path.join(trouverBureau(), 'pc');

  if (!fs.existsSync(basePc)) {
    console.error(`[!] Dossier PC ma-kaynch: ${basePc}`);
    process.exit(1);
  }

  const dossiersExistants = fs.readdirSync(basePc, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('_'))
    .map(d => d.name);

  const listeChapitres = [...new Set([...CHAPITRES, ...dossiersExistants])];

  console.log(`\nDossier PC: ${basePc}\n`);

  for (const chap of listeChapitres) {
    const dirChap = path.join(basePc, chap);
    console.log(`==================================================`);
    console.log(`Chapitre: ${chap}`);

    if (!fs.existsSync(dirChap)) {
      console.log(`  (dossier ma-kaynch — 0 fichiers)\n`);
      continue;
    }

    const fichiers = fs.readdirSync(dirChap, { withFileTypes: true })
      .filter(e => e.isFile())
      .map(e => e.name)
      .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));

    console.log(`  3adad l-fichiers: ${fichiers.length}`);
    if (!fichiers.length) {
      console.log(`  (khawya daba)\n`);
      continue;
    }

    const resumeConcoursChapitre = new Map();

    for (let i = 0; i < fichiers.length; i++) {
      const f = fichiers[i];
      const full = path.join(dirChap, f);
      let textePourAnalyse = f;

      if (/\.pdf$/i.test(f)) {
        const extra = await extraitTextePdfSiPossible(full);
        if (extra) textePourAnalyse += ' ' + extra;
      } else if (/\.(txt|md|json|js|csv|log)$/i.test(f) && fs.statSync(full).size < 200000) {
        textePourAnalyse += ' ' + fs.readFileSync(full, 'utf8').slice(0, 1200);
      }

      const concoursFichier = detecterConcours(textePourAnalyse);
      console.log(`  ${i + 1}. ${f}  →  Concours: ${concoursFichier.join(', ')}`);

      for (const c of concoursFichier) {
        resumeConcoursChapitre.set(c, (resumeConcoursChapitre.get(c) || 0) + 1);
      }
    }

    const recap = [...resumeConcoursChapitre.entries()]
      .map(([c, nb]) => `${c} (${nb})`)
      .join(' | ');
    console.log(`  => Résumé concours f ${chap}: ${recap}\n`);
  }
}

main().catch(err => {
  console.error('[ERREUR]', err.message);
  process.exit(1);
});