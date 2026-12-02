import white from './study-results/white.json';
import detmer from './study-results/detmer.json';
import detmerRecovery from './study-results/detmer-recovery.json';
import samhouri from './study-results/samhouri.json';

export type RecentStudy = 'white' | 'detmer' | 'samhouri';
export const recentStudyData = { white, detmer, detmerRecovery, samhouri };
export const recentStudyIds: Record<string, RecentStudy> = {
  'white-2026-pnas-cnd': 'white',
  'detmer-2026-ecolmodel': 'detmer',
  'samhouri-2025-plosclim': 'samhouri',
};
export const programNames: Record<string, string> = {
  FCE: 'Florida Coastal Everglades', MCR: 'Moorea Coral Reef',
  PCCC: 'Central California kelp', PCCS: 'Southern California kelp',
  SBC: 'Santa Barbara Coastal', VCR: 'Virginia Coast Reserve',
};
export const recentStudyTables = {
  white: {
    observations: white.points.map(p => ({ community_id: p.id, program: p.program, site: p.site,
      mean_species_richness: p.richness, biomass_synchrony: p.synchrony, nitrogen_stability_mean_over_sd: p.stability })),
    estimates: white.curves.map(p => ({ program: p.program, predictor: p.metric, predictor_value: p.x,
      posterior_median_stability: p.y, credible95_lower: p.low, credible95_upper: p.high })),
    annual: white.annual.map(p => ({ community_id: p.id, year: p.year, nitrogen_supply_relative_to_community_mean: p.relative })),
  },
  detmer: {
    recovery: detmerRecovery.points,
    observations: detmer.points.map(p => ({ colony_id: p.id, coral_area_cm2: p.area, coral_height_cm: p.height,
      dascyllus_flavicaudus_count: p.flavicaudus, dascyllus_aruanus_count: p.aruanus, chromis_viridis_count: p.viridis })),
    estimates: detmer.bins.map(p => ({ species: p.species, area_bin_min_cm2: p.min, area_bin_max_cm2: p.max,
      known_colonies: p.n, occupied_colonies: p.occupied, occupied_percent: p.y,
      wilson95_lower_percent: p.low, wilson95_upper_percent: p.high })),
  },
  samhouri: {
    observations: samhouri.assessment.map(p => ({ species: p.species, assessment_year: p.year,
      unfished_spawning_biomass_central_tonnes: p.median, lower95_tonnes: p.lower95, upper95_tonnes: p.upper95,
      interval_type: p.species === 'hake' ? 'Posterior median and 95% credible interval' : 'Mean and 95% asymptotic confidence interval' })),
    estimates: samhouri.points.map(p => ({ scenario: p.id, changing_parameter: p.parameter, direction: p.direction,
      parameter_change_percent: p.parameter_change, strategy: p.strategy, mean_biomass_model_units: p.mean_biomass,
      cumulative_harvest_model_units: p.cumulative_harvest, biomass_change_from_fixed_percent: p.biomass_change,
      harvest_change_from_fixed_percent: p.harvest_change })),
  },
};
