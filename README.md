<div align="center">

# CIRRUS-GWP

---

### Relational in-context completion with certified acceptance for cradle-to-gate global warming potential in ready-mix concrete environmental product declarations

![Paper](https://img.shields.io/badge/PAPER-UNDER%20REVIEW-red?style=for-the-badge)
[![Data](https://img.shields.io/badge/DATA-PUBLIC-brightgreen?style=for-the-badge)](#data)

*Under Review*

</div>

## Overview

A ready-mix concrete environmental product declaration (EPD) without a usable cradle-to-gate
global warming potential (GWP) is excluded from automated comparison, although the declared
strength, the applications, and the other impact indicators are available. CIRRUS-GWP is a
relational in-context completion method with certified acceptance, implemented with TabPFN as
the backbone. In the relational context path, the backbone is conditioned on the supporting
declarations of the query plant. In the residual correction path, the residual of a global
prediction is predicted from the same declarations. The two completions are combined through
inverse-variance weighting, and an uncertainty score from the two interval widths is compared
with a certified acceptance threshold. When the uncertainty score does not exceed this
threshold, the completion is accepted with a prediction interval. Otherwise, the declaration is
referred for verification.

<div align="center">
<img src="docs/assets/architecture.jpg" width="820" alt="Architecture of CIRRUS-GWP">
</div>

Among 5,145 test queries under declaration masking in a database of 47,413 declarations, 96.1% were accepted with a mean
absolute error (MAE) of 0.592 kg CO<sub>2</sub>-eq/m<sup>3</sup>, 45.1% lower than that of
TabPFN. At a certified 5% risk of errors above 2.0 kg CO<sub>2</sub>-eq/m<sup>3</sup>, 96.2% of
accepted completions were within tolerance. The MAE reductions were significant relative to all
baseline models and remained significant relative to the global baseline models for supporting
declarations from previous years or an external database. A validated knowledge graph links each completion to its supporting
declarations.

## Method

| Component | Description |
|---|---|
| Supporting declarations | The declarations of the query plant with an available GWP value, where a query is eligible with at least five of them |
| Global model | A TabPFN model fitted on the training plants predicts the query and every supporting declaration, with every GWP field excluded from the model inputs |
| Relational context path | The backbone is conditioned on the training declarations with the supporting declarations, without retraining |
| Residual correction path | A separate TabPFN model, conditioned on the supporting declarations of the query plant alone, predicts the residual of the global prediction |
| Inverse-variance weighting | The two completions are combined with weights inversely proportional to the squared interval widths |
| Uncertainty score | The larger of the two interval width percentiles among the calibration queries, available before any verification |
| Certified acceptance | The learn-then-test framework certifies the acceptance threshold on calibration plants for a stated tolerance and risk level of the exceedance rate |
| Knowledge graph | SHACL constraints and SPARQL queries validate the links from every completion to its supporting declarations |

## Results

Comparison with the global baseline models on the 4,943 accepted test completions under
declaration masking, where the value is missing for single declarations. No plant appears in
two of the training, calibration, and test datasets. MAE and RMSE are in kg
CO<sub>2</sub>-eq/m<sup>3</sup>, and the error reduction of CIRRUS-GWP is given relative to
each baseline model.

| Model | MAE | RMSE | MdRE (%) | Within tolerance (%) | Identical after rounding (%) | Error reduction (%) |
|---|---|---|---|---|---|---|
| CIRRUS-GWP (proposed) | 0.592 | 0.971 | 0.128 | 96.2 | 58.3 | – |
| TabPFN | 1.079 | 2.366 | 0.206 | 88.1 | 38.6 | 45.1 |
| RF | 4.137 | 7.403 | 0.702 | 46.5 | 13.7 | 85.7 |
| LightGBM | 4.162 | 6.787 | 0.840 | 38.8 | 10.6 | 85.8 |
| XGBoost | 4.754 | 7.435 | 0.958 | 34.0 | 8.9 | 87.5 |
| FT-Transformer | 7.920 | 11.150 | 1.778 | 17.4 | 4.3 | 92.5 |
| Linear regression | 14.268 | 20.645 | 2.818 | 12.2 | 3.0 | 95.8 |
| SVR | 23.564 | 35.283 | 4.824 | 7.9 | 1.8 | 97.5 |

Under document masking, the value is missing for every declaration of the plant document of the
query. On the 3,074 accepted completions under this masking scheme, the MAE was 0.579 kg
CO<sub>2</sub>-eq/m<sup>3</sup>, 31.4% lower than the MAE of TabPFN. CIRRUS-GWP was
significantly more accurate than all seven global baseline models under both masking schemes,
with the Holm adjustment over the family of all 95 comparisons.

## Figures

<div align="center">
<img src="docs/assets/baselines.jpg" width="820" alt="MAE of the baseline models at three levels of plant information">
</div>

MAE over all eligible test queries for the baseline models at the three levels of plant information,
where the vertical line marks the MAE of CIRRUS-GWP, showing (a) declaration masking and (b) document
masking.

<div align="center">
<img src="docs/assets/selective.jpg" width="820" alt="Risk-coverage curves and exceedance rates">
</div>

Acceptance step under the two masking schemes, showing (a) the MAE on the accepted test completions
against the coverage, (b) the calibration exceedance rate with the plant-level upper bound against the
uncertainty score threshold, and (c) the test exceedance rate against the uncertainty score threshold.

<div align="center">
<img src="docs/assets/external.jpg" width="820" alt="Results on the external database">
</div>

Results on the external database, showing (a) the completed against the declared total GWP for the
accepted test completions and (b) the MAE of CIRRUS-GWP compared with TabPFN on the base-10 logarithmic
scale over all eligible test queries for eleven impact indicators.

## Data

| Source | Use |
|---|---|
| [Ready-mix concrete EPD database, Broyles et al.](https://doi.org/10.17632/r4jgxk2mhn.4) | Primary database, 47,413 declarations from 662 plants |
| [EPD Norway public process registry](https://epdnorway.lca-data.com/resource/datastocks/91413340-7bf0-4f88-a952-0f91cba685df) | External database, 6,533 declarations from 294 owners |

The analysis code and the result files will be made available through the project
page upon acceptance of the paper.
