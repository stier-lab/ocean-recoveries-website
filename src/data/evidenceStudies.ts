import { publications } from './publications';
import { posts } from './posts';
import { enrichPublicationsWithImages } from '../utils/publicationImages';

const papers = enrichPublicationsWithImages(publications, posts);
const selections = [
  { id: 'white-2026-pnas-cnd', topic: 'Kelp forest nutrients', type: 'Field observations', finding: 'Fish diversity was associated with more stable nutrient cycling.', scope: 'Southern California reef communities; an association, not an experiment adding species.', image: 'white-2026-kelp-nutrients-pencil.jpg', alt: 'Colored-pencil drawing of California sheephead and senorita among giant kelp', anchor: 'white-study-evidence' },
  { id: 'vega-2026-biolett', topic: 'Coral repair', type: 'Experiment', finding: 'Corals with resident damselfishes closed wounds faster in this experiment.', scope: 'Fish presence and absence on wounded Pocillopora fragments; whole colonies illustrate the contrast.', image: 'vega-whole-colonies-photo-led-v5.jpg', alt: 'Two upright Pocillopora colonies: fish shelter in the healed colony, while the colony without fish has an open white wound', anchor: 'vega-2026-healing' },
  { id: 'detmer-2026-ecolmodel', topic: 'Coral residents', type: 'Model + field observations', finding: 'Choosing the best coral can carry a population-level cost for damselfish.', scope: 'Host-choice simulations alongside coral occupancy observations; occupancy alone does not establish preference.', image: 'detmer-2026-host-stages-pencil.jpg', alt: 'Colored-pencil study of coral hosts and resident damselfish', anchor: 'detmer-study-evidence' },
  { id: '12', topic: 'Kelp persistence', type: 'Observations + feeding experiments', finding: 'Kelp loss was linked to the balance between estimated grazing demand and kelp supply.', scope: 'Urchin feeding experiments and long-term Southern California records.', image: 'purple-sea-urchin-pencil.jpg', alt: 'Colored-pencil drawing of a purple sea urchin', anchor: 'rennick-2022-kelp' },
  { id: 'samhouri-2025-plosclim', topic: 'Fisheries decisions', type: 'Model scenarios', finding: 'Updating harvest targets does not improve every fishery outcome.', scope: 'Simulated climate and harvest scenarios, with stock-assessment reference points; not a forecast for one fishery.', image: 'samhouri-2025-hake-pencil.jpg', alt: 'Colored-pencil drawing of Pacific hake', anchor: 'samhouri-study-evidence' },
  { id: 'stier-osenberg-2025-ele', topic: 'Population regulation', type: 'Evidence synthesis', finding: 'Density-dependent mortality varied widely, even within fish species.', scope: 'Meta-analysis of 38 nearshore fish species across 56 studies.', image: 'how-we-work-evidence-synthesis-pencil-v2.jpg', alt: 'Conceptual pencil drawing of studies being combined in a meta-analysis, not this paper’s results', anchor: 'stier-osenberg-2025-density' },
];

export const evidenceStudies = selections.map(study => {
  const paper = papers.find(paper => paper.id === study.id);
  if (!paper?.doi || !paper.newsSlug) throw new Error(`Missing evidence study publication or story: ${study.id}`);
  const storyHref = `/news/${paper.newsSlug}`;
  const legacyGraph = ['12', 'vega-2026-biolett', 'stier-osenberg-2025-ele'].includes(study.id);
  return { ...study, paper, storyHref, evidenceHref: `${legacyGraph ? '/publications' : storyHref}#${study.anchor}` };
});

export const evidenceByPublicationId = new Map(evidenceStudies.map(study => [study.id, study]));
