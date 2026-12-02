import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const root = 'output/recent-paper-sources';
const sources = [
  ['white/published-analysis.R', 'https://zenodo.org/api/records/22049683/files/White_etal_MarineCNDStability.R/content', '1e8f71a5c077317318b578f607aa4cb7'],
  ['white/published-richness.rds', 'https://zenodo.org/api/records/22049683/files/rds-single-richness.rds/content', 'b40665fad01bc29ec4884463229059b3'],
  ['white/published-synchrony.rds', 'https://zenodo.org/api/records/22049683/files/rds-single-synchrony.rds/content', '1ac89caa57ea0b4f5dfd2e8025ea5834'],
  ...['fish_coral_data.csv', 'fish_coral_data.Rmd', 'model_simulations.Rmd'].map(file =>
    [`detmer/${file}`, `https://raw.githubusercontent.com/raine-detmer/mutualism-eco-evo/711579d8a81f027a59f6821c2223b7607465f920/${file}`]),
  ...['simulation output/ABCDsens_update_df.csv', '01_make_maintext_figures.Rmd', 'assessment/data/assessment_data_AB.csv'].map(file =>
    [`samhouri/${file}`, `https://raw.githubusercontent.com/jameals/course-corrections-pub/43160bd84d5e4d58b201ff2910ac2372a95a0473/${file.split('/').map(encodeURIComponent).join('/')}`]),
];

for (const [file, url, md5] of sources) {
  const destination = path.join(root, file);
  let bytes;
  try { bytes = await readFile(destination); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status}: ${url}`);
    bytes = Buffer.from(await response.arrayBuffer());
    if (md5 && createHash('md5').update(bytes).digest('hex') !== md5) throw new Error(`Checksum failed: ${file}`);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, bytes, { flag: 'wx' });
  }
  if (md5 && createHash('md5').update(bytes).digest('hex') !== md5) throw new Error(`Cached checksum failed: ${file}`);
  console.log(`${file}: ${createHash('sha256').update(bytes).digest('hex')}`);
}
