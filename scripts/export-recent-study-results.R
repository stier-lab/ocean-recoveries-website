# Read-only research inputs; exports belong only to the website.
suppressPackageStartupMessages({ library(dplyr); library(tidyr); library(jsonlite) })
cache <- "output/recent-paper-sources"
out <- "src/data/study-results"
dir.create(out, recursive = TRUE, showWarnings = FALSE)
sources <- list()
record <- function(path, origin, expected_md5 = NULL) {
  stopifnot(file.exists(path))
  md5 <- unname(tools::md5sum(path))
  if (!is.null(expected_md5)) stopifnot(identical(md5, expected_md5))
  sources[[length(sources) + 1]] <<- list(origin = origin, md5 = md5,
    sha256 = digest::digest(file = path, algo = "sha256"))
}
save <- function(x, name) write_json(x, file.path(out, paste0(name, ".json")),
  auto_unbox = TRUE, digits = 12, na = "null", pretty = FALSE)

# The raw local CSV matches the publication's Zenodo file byte for byte.
white_repo <- Sys.getenv("WHITE_REPO", "/Users/adrianstier/code/collaborators/MarineCNDStability_2026")
record(file.path(white_repo, "tier2/harmonized_consumer_excretion_CLEAN.csv"),
  "https://zenodo.org/records/22049683", "4e6014ed866aa0310e029f5b968adaa1")
record(file.path(cache, "white/published-analysis.R"), "https://zenodo.org/records/22049683",
  "1e8f71a5c077317318b578f607aa4cb7")
local_summary <- file.path(white_repo, "local_data/model-data-all.csv")
record(local_summary, "Derived local site summaries, checked against published model data")
w <- read.csv(local_summary)
annual_file <- file.path(white_repo, "local_data/annual-dt-for-summary.csv")
record(annual_file, "Derived local annual summaries, checked against validated site stability")
annual <- read.csv(annual_file)
check <- annual %>% group_by(project, site) %>% summarise(stability = mean(comm_n) / sd(comm_n), .groups = "drop")
stopifnot(nrow(w) == 146, !anyDuplicated(w[c("project", "site")]),
  max(abs(left_join(w, check, by = c("project", "site"))$stability - w$comm_n_stability)) < 1e-10)
summary_y <- c(mean = mean(w$comm_n_stability), sd = sd(w$comm_n_stability))
white_curves <- list()
for (metric in c("richness", "synchrony")) {
  predictor <- if (metric == "richness") "s_rich_mean" else "spp_synchrony"
  model_file <- file.path(cache, "white", paste0("published-", metric, ".rds"))
  record(model_file, "https://zenodo.org/records/22049683",
    if (metric == "richness") "b40665fad01bc29ec4884463229059b3" else "1ac89caa57ea0b4f5dfd2e8025ea5834")
  model <- readRDS(model_file)
  scaled <- w %>% group_by(project) %>% mutate(z = as.numeric(scale(.data[[predictor]]))) %>% ungroup()
  # Matching all ordered program labels, predictors and responses guards against stale summaries.
  stopifnot(identical(as.character(model$data$program), w$project),
    max(abs(model$data[[predictor]] - scaled$z)) < 1e-10,
    max(abs(model$data$comm_n_stability - as.numeric(scale(w$comm_n_stability)))) < 1e-10)
  for (program in unique(w$project)) {
    raw_x <- w[[predictor]][w$project == program]
    grid <- seq(min(raw_x), max(raw_x), length.out = 32)
    newdata <- data.frame(program = program, z = (grid - mean(raw_x)) / sd(raw_x))
    names(newdata)[2] <- predictor
    prediction <- brms::posterior_epred(model, newdata = newdata, re_formula = NULL)
    q <- apply(prediction, 2, quantile, probs = c(.025, .5, .975)) * summary_y["sd"] + summary_y["mean"]
    white_curves[[length(white_curves) + 1]] <- data.frame(program, metric, x = grid, y = q[2, ], low = q[1, ], high = q[3, ])
  }
}
white_points <- w %>% transmute(id = paste(project, site, sep = ":"), program = project, site,
  richness = s_rich_mean, synchrony = spp_synchrony, stability = comm_n_stability)
white_annual <- annual %>% group_by(project, site) %>% mutate(relative = comm_n / mean(comm_n)) %>%
  ungroup() %>% transmute(id = paste(project, site, sep = ":"), year, relative)
stopifnot(!anyNA(white_points), all(is.finite(unlist(bind_rows(white_curves)[c("x", "y", "low", "high")]))))
save(list(points = white_points, curves = bind_rows(white_curves), annual = white_annual), "white")

# The survey is observational; no fitted causal preference is inferred here.
detmer_file <- file.path(cache, "detmer/fish_coral_data.csv")
record(detmer_file, "https://github.com/raine-detmer/mutualism-eco-evo/tree/v1.0.1")
record(file.path(cache, "detmer/fish_coral_data.Rmd"), "Archived Figure 4 analysis, v1.0.1")
d <- read.csv(detmer_file)
stopifnot(!anyDuplicated(d$X), all(d$coral_area.cm2 > 0),
  all(vapply(d[c("Df_tot", "Da_tot", "Cv_tot")], function(v) all(is.na(v) | v >= 0), logical(1))))
dp <- d %>% transmute(id = as.character(X), area = coral_area.cm2, height = coral_height.cm,
  flavicaudus = Df_tot, aruanus = Da_tot, viridis = Cv_tot)
# Same log-area histogram boundaries as the archived Figure 4. Wilson intervals are a website summary.
breaks <- hist(log(dp$area), plot = FALSE)$breaks
bins <- list()
for (species in c("all", "flavicaudus", "aruanus", "viridis")) {
  known <- if (species == "all") complete.cases(dp[c("flavicaudus", "aruanus", "viridis")]) else !is.na(dp[[species]])
  counts <- if (species == "all") rowSums(dp[c("flavicaudus", "aruanus", "viridis")], na.rm = FALSE) else dp[[species]]
  bin <- cut(log(dp$area), breaks = breaks, include.lowest = TRUE, labels = FALSE)
  for (i in seq_len(length(breaks) - 1)) {
    take <- known & bin == i
    n <- sum(take); k <- sum(counts[take] > 0)
    if (!n) next
    p <- k / n; z <- qnorm(.975); centre <- (p + z^2 / (2 * n)) / (1 + z^2 / n)
    half <- z * sqrt(p * (1 - p) / n + z^2 / (4 * n^2)) / (1 + z^2 / n)
    bins[[length(bins) + 1]] <- data.frame(species, x = exp(mean(breaks[c(i, i + 1)])),
      min = exp(breaks[i]), max = exp(breaks[i + 1]), n, occupied = k, y = p * 100,
      low = (centre - half) * 100, high = (centre + half) * 100)
  }
}
save(list(points = dp, bins = bind_rows(bins)), "detmer")

# Figure 2's filters and baseline comparison, applied to archived outputs, not a new simulation.
sf <- file.path(cache, "samhouri/simulation output/ABCDsens_update_df.csv")
record(sf, "https://github.com/jameals/course-corrections-pub/tree/v1.0")
record(file.path(cache, "samhouri/01_make_maintext_figures.Rmd"), "Archived Figure 2 preparation, v1.0")
sim <- read.csv(sf) %>% filter(period == "pre", strategy != "ACA", change_type == "grad", B_cons == 1.2,
  per_change %in% c(-75, 300), change_par %in% c("K", "r"), metric %in% c("Bmn", "Hcm")) %>%
  pivot_wider(names_from = metric, values_from = value) %>%
  group_by(change_par, direction) %>%
  mutate(biomass_change = 100 * (Bmn / Bmn[strategy == "SQ"] - 1),
    harvest_change = 100 * (Hcm / Hcm[strategy == "SQ"] - 1)) %>% ungroup()
stopifnot(nrow(sim) == 16, !anyDuplicated(sim[c("strategy", "change_par", "direction")]),
  all(is.finite(sim$biomass_change)), all(is.finite(sim$harvest_change)))
sp <- sim %>% transmute(id = paste(change_par, direction, strategy, sep = ":"),
  parameter = change_par, direction, strategy, parameter_change = per_change,
  mean_biomass = Bmn, cumulative_harvest = Hcm, biomass_change, harvest_change)
af <- file.path(cache, "samhouri/assessment/data/assessment_data_AB.csv")
record(af, "Archived groundfish assessment example, v1.0")
assessment <- read.csv(af, fileEncoding = "UTF-8-BOM")
stopifnot(all(assessment$lower95 <= assessment$median), all(assessment$upper95 >= assessment$median))
save(list(points = sp, assessment = assessment), "samhouri")
save(list(sources = sources, R = R.version.string, notes = c(
  "White: checksum-verified published raw CSV and original published RDS, never local refits. All 146 standardized responses, within-program predictors and program labels match the local raw-unit summaries at tolerance 1e-10. Curves: posterior conditional means and equal-tail 95% credible intervals, not new fits or prediction intervals. Annual values are normalized within each community; monitoring units differ across programs.",
  "Detmer: all source rows and missing counts retained. Unknown species counts are not zero. Occupancy denominators exclude unknown counts for that selection. Wilson intervals are descriptive website calculations, not intervals published by the model. Survey does not prove active host choice.",
  "Samhouri: exact Figure 2 filter (period pre, gradual change, B_cons1.2, -75/+300 percent changes). Deterministic outputs carry no sampling CI. Assessment intervals are separate observations, not validation of adaptive management. Known incorrect ABts_df time series noted in archived source are not used."
)), "recent-provenance")
cat("Exported White", nrow(white_points), "communities; Detmer", nrow(dp), "colonies; Samhouri", nrow(sp), "scenarios.\n")
