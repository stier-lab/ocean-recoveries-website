import vega from './study-results/vega.json';
import rennick from './study-results/rennick.json';
import stier from './study-results/stier.json';
import { recentStudyTables } from './recentStudyData';

export const studyResultData = {
  'vega-2026-healing': {
    study: 'vega', publicationId: 'vega-2026-biolett', data: vega,
    archive: 'https://github.com/haydenvega/damselfish_coral_healing_public/tree/b28ebc1953ab6764fd175f265215f8afa2d4f769',
    exclusions: '47 wounded fragments. Coral 95 lost tissue and is excluded here, following the archived analysis. Small wounds without fish: 11 fragments; each other treatment: 12.',
    uncertainty: 'Bars are 95% confidence intervals around treatment means, calculated with the Student t distribution. They are not mixed-model predictions. Downloads include all plotted fragments and the four treatment summaries.',
  },
  'rennick-2022-kelp': {
    study: 'rennick', publicationId: '12', data: rennick,
    archive: 'https://github.com/stier-lab/sbc-2019-rennick-urchin-grazing-detritus/tree/84ceae28ea26e44df33f2167b28e7e9252335410',
    exclusions: '595 survey records with kelp measurements and positive combined urchin biomass. The source analysis excludes two island sites, SCTW and SCDI.',
    uncertainty: 'Lines and pointwise 95% confidence bands come from the archived Gamma mixed model, with site and year random intercepts. They use all 595 records, even when filtering. The model-estimate download retains the source response, kelp biomass + 1.',
  },
  'stier-osenberg-2025-density': {
    study: 'stier', publicationId: 'stier-osenberg-2025-ele', data: stier,
    archive: 'https://doi.org/10.5281/zenodo.17371596',
    exclusions: '147 substudies from the archived analysis table. The source archive documents eligibility and estimation methods. Horizontal offsets only separate overlapping points.',
    uncertainty: 'The pooled estimate accounts for substudies grouped within studies. Its 95% confidence interval stays fixed when filtering. Point sizes reflect precision; individual confidence intervals are not drawn. CSV beta values and standard errors use cm²/fish/day, not arcsinh coordinates.',
  },
} as const;

// Column names carry units; downloads always contain the full plotted dataset.
export const studyResultTables = {
  ...recentStudyTables,
  vega: {
    observations: vega.points.map(p => ({ coral_id: p.id, wound_size: p.x === 0 ? 'Small' : 'Large', fish_treatment: p.group, tank: p.tank, healing_rate_cm2_per_day: p.y, initial_wound_cm2: p.initial, final_wound_cm2: p.final })),
    estimates: vega.summaries.map(p => ({ wound_size: p.x === 0 ? 'Small' : 'Large', fish_treatment: p.group, n: p.n, mean_healing_rate_cm2_per_day: p.y, ci95_lower_cm2_per_day: p.low, ci95_upper_cm2_per_day: p.high })),
  },
  rennick: {
    observations: rennick.points.map(p => ({ observation_id: p.id, site: p.site, year: p.year, transect: p.transect, detrital_balance: p.group, combined_urchin_biomass_g_per_m2: p.x, attached_kelp_biomass_g_per_m2: p.y, estimated_supply_g_per_m2_per_day: p.supply, estimated_consumption_g_per_m2_per_day: p.consumption })),
    estimates: rennick.curves.map(p => ({ detrital_balance: p.group, combined_urchin_biomass_g_per_m2: p.x, predicted_kelp_plus_one_g_per_m2: p.y, ci95_lower_g_per_m2: p.low, ci95_upper_g_per_m2: p.high })),
  },
  stier: {
    observations: stier.points.map(p => ({ substudy_id: p.id, study: p.study, species: p.species, predators: p.group, beta_cm2_per_fish_per_day: p.y, beta_se_cm2_per_fish_per_day: 10000 / p.precision })),
    estimates: [{ estimate: 'Full-data pooled beta', beta_cm2_per_fish_per_day: stier.pooled.y, ci95_lower_cm2_per_fish_per_day: stier.pooled.low, ci95_upper_cm2_per_fish_per_day: stier.pooled.high }],
  },
};
