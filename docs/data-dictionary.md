# Data Dictionary — Verified Datasets

This data dictionary documents the **actual observed columns** in the verified downloaded dataset: `datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab` (`19,934` rows × `78` columns).

---

## 1. Identifiers & Geography
| Column | Type | Missing | Description / Observed Values |
|---|---|---:|---|
| `studentid` | `int64` | 0 (0.0%) | Unique student identifier (`19,934` unique values) |
| `schid` | `int64` | 0 (0.0%) | School identifier (`252` unique schools) |
| `gansu` | `float64` | 0 (0.0%) | Province indicator (`1.0` = Gansu: 10,309; `0.0` = Shaanxi: 9,625) |
| `province`, `prefecture`, `county`, `town`, `schname` | `str` | 0 (0.0%) | Administrative/school names (garbled encoding in raw `.tab` export) |

---

## 2. Demographics & Socioeconomic Variables
| Column | Type | Missing | Observed Range / Distribution |
|---|---|---:|---|
| `grade` | `int64` | 0 (0.0%) | `4` (9,842), `5` (10,092) |
| `age` | `float64` | 18 (0.09%) | `7.0`–`18.0` (mean `10.56`, median `10.0`; 93.6% aged `9–12`) |
| `male` | `int64` | 0 (0.0%) | `1` = Male (10,386), `0` = Female (9,548) |
| `bboarding` | `float64` | 32 (0.16%) | Boarding student indicator (`0.0`: 16,242; `1.0`: 3,660) |
| `dadedu` | `float64` | 72 (0.36%) | Paternal education level (`1.0`, `2.0`, `3.0`) |
| `momedu` | `float64` | 127 (0.64%) | Maternal education level (`1.0`, `2.0`, `3.0`) |
| `pamigrant` | `float64` | 187 (0.94%) | Parental migration indicator (`0.0`: 17,273; `1.0`: 2,474) |
| `wealth` | `float64` | 924 (4.64%) | Continuous household wealth score (`0.0`–`156,462.0`, median `12,843.0`) |
| `wealthgroup` | `float64` | 924 (4.64%) | Categorized wealth tercile (`0.0`: 5,573; `1.0`: 7,024; `2.0`: 6,413) |
| `est7` | `float64` | 852 (4.27%) | Categorical variable (`1.0`–`5.0`) |

---

## 3. Near-Work & Screen-Time Variables
| Column Group | Type | Missing | Values & Meaning |
|---|---|---:|---|
| `computerD`, `phoneD`, `tvD`, `studyD` | `float64` | 0 (0.0%) | Binary indicator (`0.0`/`1.0`) of any daily use |
| `computer`, `phone`, `tv`, `study` | `float64` | 0 (0.0%) | Binary indicator (`0.0`/`1.0`) of intensive/higher use |
| `computerA`, `phoneA`, `tvA`, `studyA` | `float64` | 0 (0.0%) | 3-level ordinal exposure (`0.0`, `1.0`, `2.0`) |
| `computer_m`, `computer_i` | `float64` | 15 (0.08%) | Moderate (`_m`) and intensive (`_i`) computer use (`0.0`/`1.0`) |
| `phone_m`, `phone_i` | `float64` | 11 (0.06%) | Moderate (`_m`) and intensive (`_i`) smartphone use (`0.0`/`1.0`) |
| `tv_m`, `tv_i` | `float64` | 5 (0.03%) | Moderate (`_m`) and intensive (`_i`) TV use (`0.0`/`1.0`) |
| `study_m`, `study_i` | `float64` | 5 (0.03%) | Moderate (`_m`) and intensive (`_i`) after-school study (`0.0`/`1.0`) |

---

## 4. Outdoor Activity Variables
| Column | Type | Missing | Values & Meaning |
|---|---|---:|---|
| `outdoorD`, `outdoor`, `outdoorA` | `float64` | 0 (0.0%) | Any (`D`), higher (`outdoor`), and 3-level (`A`: `0/1/2`) outdoor time |
| `b_outdoor`, `b_outdoor_m`, `b_outdoor_i` | `float64` | 0 (0.0%) | Before-school outdoor activity (`0/1/2`, moderate `_m`, intensive `_i`) |
| `n_outdoor`, `n_outdoor_m`, `n_outdoor_i` | `float64` | 855 (4.29%) | Noon/midday outdoor activity (`0/1/2`, moderate `_m`, intensive `_i`) |
| `a_outdoor`, `a_outdoor_m`, `a_outdoor_i` | `float64` | 860 (4.31%) | After-school outdoor activity (`0/1/2`, moderate `_m`, intensive `_i`) |

---

## 5. Visual Acuity & Refractive Error Outcomes
| Column | Type | Missing | Stats / Distribution |
|---|---|---:|---|
| `logmar1`, `logmar2`, `logmarL`, `logmarR`, `logmarM` | `float64` | 0 (0.0%) | Uncorrected visual acuity in LogMAR (`logmarM` mean `0.1722`, range `-0.199` to `1.6021`) |
| `vaL`, `vaR`, `vaM`, `nlogmar` | `float64` | 0 (0.0%) | Negated LogMAR visual acuity (`vaM` mean `-0.1722`) |
| `ruva` | `float64` | 0 (0.0%) | Reduced uncorrected VA (`0.0`: 14,995 [75.22%]; `1.0`: 4,939 [24.78%]) |
| `failscreening` | `float64` | 0 (0.0%) | Vision screening failure (`0.0`: 14,995; `1.0`: 4,939) |
| `ruva_se` | `float64` | 0 (0.0%) | Reduced VA + refractive error (`0.0`: 16,327 [81.91%]; `1.0`: 3,607 [18.09%]) |
| `SE1`, `SE2` | `float64` | 15,275 (76.63%) | Spherical Equivalent refraction (`n=4,659`; `SE1` has `99.875` outlier) |
| `elogmar*`, `eva*`, `cva*` | `float64` | 16,863 (84.59%) | Corrected / post-exam visual acuity subset (`n=3,071`) |
| `missingse`, `notmissingse` | `float64` | 4,659 / 15,275 | Missingness indicator flags for `SE` |
