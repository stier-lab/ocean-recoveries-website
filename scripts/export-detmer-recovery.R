# Re-run the archived demographic function, never an invented browser approximation.
suppressPackageStartupMessages({ library(jsonlite); library(knitr) })
input <- "output/recent-paper-sources/detmer/model_simulations.Rmd"
script <- tempfile(fileext = ".R")
knitr::purl(input, output = script, documentation = 0, quiet = TRUE)
expressions <- parse(script)
model <- new.env(parent = globalenv())
defaults <- FALSE
for (expr in expressions) {
  if (!is.call(expr) || !identical(expr[[1]], as.name("<-"))) next
  name <- as.character(expr[[2]])
  if (length(name) != 1) next
  if (name == "dsim1") break
  rhs <- expr[[3]]
  if (name == "Amax") defaults <- TRUE
  if (defaults || (is.call(rhs) && as.character(rhs[[1]]) %in% c("function", "Vectorize"))) eval(expr, model)
}
stopifnot(exists("mod_fun3", model), exists("G_pars", model))
run <- function(phi, P, H, growth, mortality, fecundity) model$mod_fun3(
  1000, P, H, model$rP, model$nP, model$mP_pars, model$eP, mortality,
  model$mH_pars, growth, fecundity, model$eH, model$Apatch, model$z, phi)
growth <- model$G_pars; growth$exp_g <- 1
mortality <- model$nH_pars; mortality$exp_cn <- 0
initial <- run(.9, rep(10, 3), rep(10, 3), growth, mortality, model$F_pars)
stopifnot(max(abs((initial$H[, 1001] - initial$H[, 991]) / initial$H[, 1001])) < .001)
P0 <- initial$P[, 1001] * .01; H0 <- initial$H[, 1001] * .01
rows <- list()
for (environment in c("unchanged", "growth", "fecundity", "mortality")) {
  g <- growth; m <- mortality; f <- model$F_pars
  if (environment == "growth") g$g0 <- g$g0 * .7
  if (environment == "fecundity") f$Fconst <- f$Fconst * .7
  if (environment == "mortality") m$c_n0 <- m$c_n0 * 1.3
  for (phi in c(.17, .9)) {
    result <- run(phi, P0, H0, g, m, f)
    cover <- colSums(result$H * model$A_mids) / model$Apatch * 100
    partners <- colSums(result$P)
    stopifnot(all(is.finite(cover)), all(is.finite(partners)), all(cover >= 0), all(partners >= 0))
    take <- seq(1, 1001, by = 5)
    stopifnot(identical(range(result$t[take]), c(0, 1000)))
    rows[[length(rows) + 1]] <- data.frame(environment, phi, month = result$t[take],
      coral_cover_percent = cover[take], partners = partners[take])
  }
}
points <- do.call(rbind, rows)
write_json(list(points = points, source_sha256 = digest::digest(file = input, algo = "sha256"),
  note = "Website re-run of original mod_fun3 and default parameters from archive v1.0.1. Nutritional mutualism strength1, 99% removal of every host and partner stage. Same initial state at phi0.90 for all runs. Rounded reported preferences0.17 and0.90, not an independent re-estimation of optimum or ESS. Host growth/fecundity reduced30%, or baseline asymptotic mortality increased30%, as in archived disturbance examples. Every fifth monthly state plus endpoint exported; deterministic, no CI."),
  "src/data/study-results/detmer-recovery.json", digits = 12, auto_unbox = TRUE)
unlink(script)
cat("Exported", nrow(points), "model states.\n")
