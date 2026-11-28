# Interactive study results

Local implementation, November 28, 2026. These are source-data redraws, not digitizations of the published PNGs and not ecological simulations. Original published figures remain linked. No model runs in the browser. Filtering never rescales axes, changes point precision, recomputes treatment means, or refits a model.

## Rebuild

From the website root, run `Rscript scripts/export-study-results.R`. Requires dplyr, tidyr, jsonlite, digest, glmmTMB, ggeffects and metafor. The optional `RENNICK_REPO` environment variable locates the read-only Rennick archive. The script reads that repository without sourcing its pipeline or modifying any research files. Public GitHub inputs are commit-pinned. Website JSON and hashes are in `src/data/study-results/`; the generated provenance file records source paths, SHA-256 hashes and package versions. These exports are not a build dependency.

## Vega et al. (2026)

Public data/code: Hayden Vega, `haydenvega/damselfish_coral_healing_public`, commit `b28ebc1953ab6764fd175f265215f8afa2d4f769`. The repository carries Hayden Vega's MIT software license; article/figure CC BY 4.0 attribution remains in the page and figure README. This is a transformed data export, not redistributed software from that repository.

48 source fragments; coral 95 has negative percent healed and is excluded following `wound_closure_analysis.Rmd`, leaving 47. No fish/small n=11, other groups n=12. The published caption's n=8 conflicts with the archive; do not present that caption count as the exported sample size. Healing-rate means are 0.05704, 0.07848, 0.13123 and 0.20366 cm²/day (no fish/small, fish/small, no fish/large, fish/large). CIs use mean ± Student-t(0.975, n−1) × SD/sqrt(n), matching the source plotting code, not mixed-model marginal estimates. No browser refitting. Small deterministic offsets are display-only.

## Rennick et al. (2022)

Read-only source: `stier-lab/sbc-2019-rennick-urchin-grazing-detritus` at `84ceae28ea26e44df33f2167b28e7e9252335410`, using the three source CSVs hashed in provenance. Reconstructs the exact grouping, 1.587 wet-mass conversion, zero-intercept aquarium grazing slopes, summer mean frond-plus-blade loss, excluded island sites, nonmissing kelp and positive combined urchin biomass used in `2_density_analysis.R` and `3_spatio_temporal.R`. Output: 595 uniquely keyed site/year/month/transect records, no missing plot coordinates or balance classes.

Reconstructs the archived Gamma/log-link model of MAPY+1 on scaled log urchin biomass × balance class, with site and year random intercepts. Exponentiated fixed coefficients reproduce 22.58, 3.89, 171.61, 0.28 to two decimals. Curves and pointwise 95% CIs come from the same `ggeffects::ggpredict` terms used in the archived figure code. Retains that code's MAPY+1 response scale and default population-level fixed-effect predictions (no new Jensen/bias correction). Package warning about this estimand is not silently “fixed” into a different published result. Fitted curves remain full-data fits under site/year/group filtering. Source records are plotted at measured coordinates without the original random scatter jitter.

Detrital supply is estimated using attached kelp biomass, so the classes are not independent experimental treatments. This mathematical dependence and observational scope remain explicit on the page. Coauthor noncommercial reuse basis and article credits are recorded in README; no blanket third-party license is asserted for this data export.

## Stier and Osenberg (2025)

CC BY 4.0 Zenodo release `10.5281/zenodo.17371596`, v1.0.0, GitHub commit `d69d721343048c8fe119d427380d33ee8497f955`. Uses `output/merged-covariates-2024-10-21.csv` (the release loader actually writes this historical filename from its updated parameter inputs). 147 unique substudies; no missing estimates/variances, all variances positive. Multiplies beta by 10,000 to cm²/fish/day and transforms the display with arcsinh, matching the source analysis. Vertical domain remains −500 to 10,000. Horizontal offsets only separate marks; size is based on the full-data range of 1/SE, retaining precision ordering.

Reconstructs the release's nested study/substudy REML meta-analysis with delta-method arcsinh variances and t inference: back-transformed pooled beta 10.256065, 95% CI 5.554962–18.860625, agreeing with the published rounded values. Metafor reports a large sampling-variance ratio, as expected from the archival input; the export asserts agreement rather than hiding the warning. Browser filters never recompute this estimate. Individual CIs are not invented. Study labels, species and predator status come from the archived table.

## Presentation

Native select/checkbox controls, exact record readouts, keyboard arrow selection on the SVG, and reset. Fixed axes and stable chart dimensions across filters. Touch selection and native record picker do not require hover. With JavaScript disabled the original static figure replaces the island. Explanatory copy and keys remain in HTML, separate from graph axes and marks.
