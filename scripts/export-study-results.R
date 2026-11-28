# Website-only exports. Research repositories are read-only inputs.
suppressPackageStartupMessages({library(dplyr); library(tidyr); library(jsonlite)})
root <- normalizePath(".")
out <- file.path(root, "src/data/study-results")
dir.create(out, recursive = TRUE, showWarnings = FALSE)
sources <- list()
remote_csv <- function(repo, ref, path) {
  url <- paste0("https://raw.githubusercontent.com/", repo, "/", ref, "/", URLencode(path))
  tmp <- tempfile()
  download.file(url, tmp, quiet = TRUE, mode = "wb")
  sources[[length(sources) + 1]] <<- list(url = url, sha256 = digest::digest(file = tmp, algo = "sha256"))
  read.csv(tmp, check.names = TRUE)
}
save_json <- function(value, name) write_json(value, file.path(out, paste0(name, ".json")), auto_unbox = TRUE, digits = 12, pretty = FALSE, na = "null")

vega <- remote_csv("haydenvega/damselfish_coral_healing_public", "b28ebc1953ab6764fd175f265215f8afa2d4f769", "data/final_wound_size_dascyllus_project - Sheet1.csv")
stopifnot(nrow(vega) == 48, !anyDuplicated(vega$coral_id), !anyNA(vega$healing_rate))
v <- vega %>% filter(percent.healed >= 0) %>% transmute(id = as.character(coral_id), x = ifelse(wound == 1, 0, 1), y = healing_rate, group = ifelse(fish == 1, "Fish present", "Fish absent"), tank = as.character(tank), initial = initial_wound_size_cm, final = wound_size_final)
vs <- v %>% group_by(x, group) %>% summarise(n = n(), ci = qt(.975, n - 1) * sd(y) / sqrt(n), mean_rate = mean(y), .groups = "drop") %>% mutate(low = mean_rate - ci, high = mean_rate + ci) %>% rename(y = mean_rate) %>% select(-ci)
stopifnot(nrow(v) == 47, setequal(vega$coral_id[vega$percent.healed < 0], 95))
stopifnot(!anyNA(vs), all(vs$high > vs$low))
save_json(list(points = v, summaries = vs), "vega")

repo <- Sys.getenv("RENNICK_REPO", "/Users/adrianstier/kelp-lobster-urchin-repos/sbc-2019-rennick-urchin-grazing-detritus")
stopifnot(identical(system2("git", c("-C", shQuote(repo), "rev-parse", "HEAD"), stdout = TRUE), "84ceae28ea26e44df33f2167b28e7e9252335410"))
stopifnot(length(system2("git", c("-C", shQuote(repo), "status", "--porcelain"), stdout = TRUE)) == 0)
local_csv <- function(path) {
  file <- file.path(repo, path)
  sources[[length(sources) + 1]] <<- list(repository = "stier-lab/sbc-2019-rennick-urchin-grazing-detritus", commit = "84ceae28ea26e44df33f2167b28e7e9252335410", path = path, sha256 = digest::digest(file = file, algo = "sha256"))
  read.csv(file, na.strings = "-99999")
}
df <- local_csv("data/density_experiment/mesocosm_density_data.csv") %>%
  select(kelp_in, kelp_out, urchin_density, tank, date, trial_number, p_r, trial_id, total_time, urchin_mass, mortality) %>%
  mutate(kelp_consumed = kelp_in - kelp_out, herbivory_rate = kelp_consumed / total_time * 24, abundance = urchin_density) %>%
  group_by(date, p_r, trial_number, trial_id, tank, total_time, kelp_in, kelp_out, mortality, kelp_consumed, abundance, herbivory_rate) %>%
  summarise(biomass = sum(urchin_mass) / 1.587, .groups = "drop")
betap <- coef(lm(herbivory_rate ~ 0 + biomass, filter(df, p_r == "p")))[1]
betar <- coef(lm(herbivory_rate ~ 0 + biomass, filter(df, p_r == "r")))[1]
lt <- local_csv("data/survey_data/Annual_All_Species_Biomass_at_transect_20210108.csv") %>%
  select(YEAR, MONTH, SITE, TRANSECT, SP_CODE, WM_GM2) %>%
  filter(SP_CODE %in% c("MAPY", "SFL", "SPL"), !SITE %in% c("SCTW", "SCDI"))
stopifnot(!anyDuplicated(lt[c("YEAR", "MONTH", "SITE", "TRANSECT", "SP_CODE")]))
lt <- lt %>% pivot_wider(names_from = SP_CODE, values_from = WM_GM2)
npp <- local_csv("data/survey_data/NPP_ALL_YEARS_seasonal_with_MC_stderr.csv") %>% filter(season == "3-Summer")
av <- mean(npp$f + npp$b, na.rm = TRUE)
lt <- lt %>% drop_na(MAPY) %>% mutate(supply = av * MAPY, consumption = betap * SPL + betar * SFL, x = SPL + SFL, y = MAPY,
  group = ifelse(supply >= consumption, "Supply meets consumption", "Consumption exceeds supply")) %>% filter(x > 0)
stopifnot(nrow(lt) == 595, !anyNA(lt[c("x", "y", "group")]))
# Reconstruct the archived log-biomass Gamma model, without running the source pipeline.
lt$dummy <- factor(ifelse(lt$supply >= lt$consumption, "Detritus >= Consumption", "Detritus < Consumption"))
lt$urc.biomass <- lt$x; lt$urc.biomass.log <- log(lt$x); lt$MAPY1 <- lt$y + 1
lt$site <- lt$SITE; lt$year <- lt$YEAR
m2 <- glmmTMB::glmmTMB(MAPY1 ~ scale(urc.biomass.log) * dummy + (1|site) + (1|year), family = Gamma(link = "log"), data = lt)
coefficients <- exp(glmmTMB::fixef(m2)$cond)
stopifnot(max(abs(coefficients - c(22.58, 3.89, 171.61, .28))) < .01, m2$sdr$pdHess)
curves <- as.data.frame(ggeffects::ggpredict(m2, terms = c("urc.biomass.log", "dummy"))) %>%
  transmute(x = exp(x), y = predicted, low = conf.low, high = conf.high, group = ifelse(group == "Detritus >= Consumption", "Supply meets consumption", "Consumption exceeds supply"))
save_json(list(points = lt %>% transmute(id = paste(SITE, YEAR, MONTH, TRANSECT, sep = "-"), x, y, group, site = SITE, year = as.character(YEAR), transect = TRANSECT, supply, consumption), curves = curves), "rennick")

s <- remote_csv("stier-lab/stier-osenberg-2025-density-dependence", "d69d721343048c8fe119d427380d33ee8497f955", "output/merged-covariates-2024-10-21.csv")
stopifnot(nrow(s) == 147, !anyDuplicated(s$substudy_num), !anyNA(s$beta_hat), !anyNA(s$beta_variance_nls2), all(s$beta_variance_nls2 > 0))
s <- s %>% mutate(value = beta_hat * 1e4, variance = beta_variance_nls2 * 1e8)
fit <- metafor::rma.mv(yi = asinh(value), V = variance / (1 + value^2), random = list(~1|study_num/substudy_num), data = s, method = "REML", test = "t")
pooled <- c(y = sinh(as.numeric(coef(fit))), low = sinh(fit$ci.lb), high = sinh(fit$ci.ub))
print(pooled)
stopifnot(max(abs(pooled - c(10.26, 5.55, 18.86))) < .01)
save_json(list(points = s %>% transmute(id = as.character(substudy_num), y = value, precision = 1 / sqrt(beta_variance_nls2), group = predators, species = gsub("_", " ", g_sp), study, doi = DOI), pooled = as.list(pooled)), "stier")
save_json(list(sources = sources, r_version = R.version.string, packages = lapply(c("glmmTMB", "ggeffects", "metafor"), function(p) list(package = p, version = as.character(packageVersion(p)))), notes = c("Vega: coral 95 excluded for negative healing, following archived code. Treatment mean CIs use Student t, not mixed-model predictions.", "Rennick: 595 source records; archived log-biomass Gamma mixed model reconstructed. Exponentiated coefficients match 22.58, 3.89, 171.61, 0.28 at two decimals. ggpredict outputs retained on response scale (MAPY + 1), as in source figure code. Filters never refit curves.", "Stier: archived merged table; beta multiplied by 10000, original scale values retained. Pooled REML result 10.256 (5.555, 18.861) agrees with published rounded values. Never recalculated in the browser.")), "provenance")
