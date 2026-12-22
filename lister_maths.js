/**
 * lister_maths.js — Kay-9ra dossier Maths kamel (Maths 1 w Maths 2) w kay-3ṭik smiyat ga3 les PDFs
 * Lancement:
 *   node lister_maths.js
 * wla b dossier spécifique:
 *   node lister_maths.js "C:\Users\HP\Desktop\Maths"
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');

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

function lirePdfsDossier(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.toLowerCase().endsWith('.pdf'))
    .map(e => e.name)
    .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
}

function main() {
  const dossierArg = process.argv[2] || process.env.BOT_DOSSIER || path.join(trouverBureau(), 'Maths');
  const dossierMaths = path.resolve(dossierArg);

  if (!fs.existsSync(dossierMaths)) {
    console.error(`[!] Dossier ma-kaynch: ${dossierMaths}`);
    process.exit(1);
  }

  const dirMaths1 = path.join(dossierMaths, 'Maths 1');
  const dirMaths2 = path.join(dossierMaths, 'Maths 2');

  const pdfsMaths1 = lirePdfsDossier(dirMaths1);
  const pdfsMaths2 = lirePdfsDossier(dirMaths2);
  const pdfsRacine = lirePdfsDossier(dossierMaths);

  console.log(`\nDossier principal: ${dossierMaths}\n`);

  console.log(`=== Maths 1 (${pdfsMaths1.length} PDF) ===`);
  if (pdfsMaths1.length === 0) {
    console.log('  (ma-kayn 7ta PDF)');
  } else {
    pdfsMaths1.forEach((nom, i) => console.log(`  ${i + 1}. ${nom}`));
  }

  console.log(`\n=== Maths 2 (${pdfsMaths2.length} PDF) ===`);
  if (pdfsMaths2.length === 0) {
    console.log('  (ma-kayn 7ta PDF)');
  } else {
    pdfsMaths2.forEach((nom, i) => console.log(`  ${i + 1}. ${nom}`));
  }

  if (pdfsRacine.length > 0) {
    console.log(`\n=== PDFs f racine dyal Maths (${pdfsRacine.length} PDF) ===`);
    pdfsRacine.forEach((nom, i) => console.log(`  ${i + 1}. ${nom}`));
  }

  const total = pdfsMaths1.length + pdfsMaths2.length + pdfsRacine.length;
  console.log(`\nTotal kamel: ${total} PDF (Maths 1: ${pdfsMaths1.length} | Maths 2: ${pdfsMaths2.length})`);
}

main();