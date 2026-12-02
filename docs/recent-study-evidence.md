# Recent-paper evidence exports

Implemented December 1, 2026; Adrian approved publication December 2, 2026. Research repositories and Drive inputs are read-only.

## Rebuild

Run from the website root:

```sh
node scripts/fetch-recent-study-sources.mjs
Rscript scripts/export-recent-study-results.R
Rscript scripts/export-detmer-recovery.R
npm run build
```

The first command caches original sources under `output/recent-paper-sources/`. Detmer and Samhouri use immutable Git commits linked by their paper archives. White's original published models and analysis script are checked against Zenodo MD5 values. `WHITE_REPO` can point to another existing local White review checkout containing `tier2/harmonized_consumer_excretion_CLEAN.csv` and the `local_data` summaries; default `~/code/collaborators/MarineCNDStability_2026`. Never use local refit RDS files. Export dependencies include dplyr, tidyr, jsonlite, digest, brms and knitr. JSON outputs are build inputs; site builds do not rerun research models.

## Checks and meaning

- White: local 951MB raw CSV is MD5-identical to Zenodo22049683. All146 raw-unit summaries reproduce both original published RDS response vectors, within-program predictor vectors and ordered program labels to1e-10. Annual summaries reproduce each community's temporal stability. Bands are conditional-mean equal-tail95% posterior credible intervals from original draws, not prediction intervals or a refit. Six monitoring programs have different flux sampling units; annual panels show each community relative to its own mean.
- Detmer:294 colonies; one unrecorded D.aruanus count remains missing. Counts/occupancy exclude that record only for selections requiring it, never silently zero-fill. Wilson95% intervals are descriptive website calculations using archived log-area histogram bins. This observational pattern is distinct from active-choice or recovery predictions.
- Detmer recovery: original `mod_fun3`, helper functions including their original Vectorize wrappers, and default parameter block are loaded through R syntax-tree inspection after knitr extraction. No arbitrary source pipeline or 2.5-hour sensitivity sweep is executed. Nutritional strength1;99% loss in all stages; a common initial state at the strong preference equilibrium; rounded reported preferences0.17/0.90; four archived environmental examples. Both curves are genuine re-runs, not exact digitizations of published Figure5. Original monthly time begins at0; every fifth state through1000 is exported. The chart shows0–375. No CI is invented for deterministic runs.
- Samhouri: exact archived Figure2 filters produce16 parameter/direction/management combinations. Relative changes use the matching fixed-management scenario. Deterministic outputs have no sampling intervals. The known incorrect `ABts_df` time series noted in the archived plotting code is not used. Assessment data contain30 estimates of unfished spawning biomass: posterior medians/credible intervals for hake; means/asymptotic confidence intervals for petrale sole/sablefish. They are not observed stock size or evidence of adaptive management success. The archive's “pre” summary is before the parameter-change endpoint, during the transition, not before climate change begins.

`src/data/study-results/recent-provenance.json` records source hashes; `detmer-recovery.json` separately records the model-source hash and scenario definition. CSVs use the existing `/data/study-results/[study]/[table].csv` endpoint. Source tables are also present in HTML for non-JavaScript access. Graph filters never refit a model. Existing three result stories are unchanged.

Artwork inputs and species/credit limitations: `assets/artwork-studies/recent-study-artwork-2026-12.md`.
