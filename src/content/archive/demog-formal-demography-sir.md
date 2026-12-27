---
title: "Formal Demography: Mortality Measurement, Life Tables & SIR Modeling"
summary: "A quantitative synthesis of population balance equations, demographic and health transitions, period life-table mechanics, longevity frontiers, counterfactual excess mortality, deterministic SIR dynamics, and HMD Lexis surface analysis in R."
date: "2026-10-15"
category: "data-society"
legacySlug: "demog-formal-demography-sir"
attachmentDir: "demog-130"
sourceCourse: "DEMOG 130"
sources:
  - course: "DEMOG 130"
    term: "Fall 2026"
    chapters:
      - "Week 1: Population Balance"
      - "Week 2: Demographic Transition & Life Tables"
      - "Week 3: Life Expectancy & Disease Burden"
      - "Week 6: Mortality Attribution"
      - "Week 7: Infectious Disease & SIR Modeling"
      - "Lab 1: Life Table Computation in R"
lang: "en"
---

Demography analyzes population change through **mortality**, **fertility**, and **migration** across age- and sex-structured cohorts. This synthesis distills the formal toolkit of UC Berkeley's DEMOG 130: population balance accounting, demographic and health transitions, period life tables, longevity frontiers, excess-mortality attribution, compartmental epidemic modeling, and Human Mortality Database (HMD) Lexis-surface analysis in R.

## 1. Population Balance & Age–Sex Structure

Over any interval $[T_1, T_2]$, population size obeys the exact **Growth Balance Equation**:

$$
\text{Population}_{T_2} = \text{Population}_{T_1} + \underbrace{(B - D)}_{\text{Natural Increase}} + \underbrace{(I - O)}_{\text{Net Migration}}
$$

where $B$ denotes births, $D$ deaths, $I$ in-migrants, and $O$ out-migrants, estimated from censuses, vital registration, immigration records, administrative data, or indirect surveys when registration is incomplete.

Because mortality varies sharply with age, **crude rates confound risk with age structure**: a young, high-fertility population and an aging, low-fertility one can share an identical crude death rate (e.g., 10.4 deaths per 1,000) under very different survival schedules. Demographers therefore separate age-specific risk along three temporal axes: **age effects** (lifecycle changes such as childhood dependency and retirement), **period effects** (calendar-year shocks hitting all living ages, such as the 2004 Sumatra tsunami or 2020 COVID-19), and **cohort effects** (shared generational histories, such as Brazil's 2015–2016 prenatal Zika cohort). A **Lexis surface** maps rates over age ($y$-axis) and calendar year ($x$-axis), exposing vertical period bands, horizontal age profiles, and diagonal cohort lines ($c = t - x$).

## 2. The Demographic Transition & Mortality Decline

Before 1800, populations inhabited a **Malthusian equilibrium** of short lives, high fertility, and slow growth (~0.3%/year in Western Europe). Malthus (1798) identified **positive checks** (famine, disease, war when population growth depressed real wages) and **preventive checks** (delayed marriage around age 25, celibacy, prolonged breastfeeding, withdrawal), keeping pre-transitional total fertility rates (TFR) at 4–5 in Europe (6–7 in late-19th-century India) against a biological maximum of 15–17.

Around 1800, European mortality began falling (**Phase I**, Ronald Lee, 2003). Three major explanations compete:

- **McKeown's nutrition thesis (and critique)**: Crediting rising living standards and diet for England and Wales's falling tuberculosis deaths, McKeown minimized medicine and public health. Historians largely rejected the strong claim: early industrial cities worsened health, while sanitation, clean water, quarantine, antisepsis, germ-theory hygiene, and the smallpox vaccine drove major gains alongside market-integrated food supplies.
- **The Preston Curve**: Samuel Preston documented a strongly concave relation between GDP per capita and life expectancy at birth ($e_0$)—steep at low incomes, flattening at middle incomes—paired with a continuous **upward shift over time** as health technologies diffused independently of income.
- **Female autonomy (Caldwell)**: Girls' education and women's autonomy lower mortality beyond national wealth by enabling independent clinical care-seeking, equal child feeding and treatment, later marriage, and female health-workforce entry—anchoring the multi-level **Social Determinants of Health** framework.

![[preston-curve.webp|The Preston Curve showing the concave relationship between national income per head and life expectancy at birth across the 1900s, 1930s, and 1960s, shifting upward over time.]]
*Preston's scatter plot (1900s–1960s): $e_0$ climbs steeply with income at low development levels before flattening, while the entire curve shifts upward across decades.*

Mortality decline consistently precedes fertility decline (**Phase II**), explained by the **child survival hypothesis**, rising **female opportunity cost of time** (Galor & Weil, 1996), and Becker's **quality–quantity tradeoff**. East Asia compressed the drop to replacement (2.1) into 20–30 years; by 2026, over two-thirds of humanity lives under below-replacement fertility. When childbearing shifts later, rising mean age at first birth artificially depresses **period TFR** relative to cohort fertility—the **tempo effect** (Bongaarts, 2001), which deflated European period TFR by 10–40%.

Lagging fertility decline restructures the age pyramid (**Phase III**), exemplified by Lee's simulation of India (50-year mortality-to-fertility lag): (1) *youthful expansion* as improved child survival swells youth dependency; (2) the *demographic dividend* as the boom cohort enters ages 15–64 (adding ~22% to India's per capita income, +0.5%/year, across 1970–2015); and (3) *population aging* as low-fertility cohorts trail retiring boomers (2015–2060).

## 3. Period Life-Table Mechanics

Rather than waiting a century to observe a real **cohort life table**, a **period life table** (Preston, Heuveline & Guillot, 2001) subjects a **synthetic cohort** (arbitrary **radix** $l_0 = 100{,}000$) to one calendar year's mortality schedule. Period $e_0$ is a standardized summary of *current* mortality—not a prediction for today's newborns.

Converting observed age-specific death rates (${}_n M_x = {}_n D_x / {}_n N_x$, equated to life-table rates ${}_n m_x$) into probabilities of dying (${}_n q_x$) requires ${}_n a_x$, the average person-years lived inside $[x, x+n)$ by decedents in that interval. Under uniform deaths (${}_n a_x = n/2$), the conversion reduces to ${}_n q_x = \frac{2n\,{}_n m_x}{2 + n\,{}_n m_x}$. **Infancy is exceptional**: neonatal deaths cluster right after birth—increasingly so as prenatal/perinatal causes dominate at low mortality—so ${}_1 a_0 \ll 0.5$ and is estimated empirically (e.g., Coale–Demeny below age 5; Keyfitz–Flieger above).

> [!IMPORTANT] 9-Step Period Life-Table Sequence
> 1. **Mortality rate**: ${}_n m_x = {}_n M_x = {}_n D_x / {}_n N_x$
> 2. **Decedent interval years**: ${}_n a_x$ (specialized for infancy; typically $n/2$ for adults)
> 3. **Probability of dying**: ${}_n q_x = \dfrac{n \cdot {}_n m_x}{1 + (n - {}_n a_x)\,{}_n m_x}$; terminal open interval ${}_\infty q_\omega = 1$
> 4. **Survival probability**: ${}_n p_x = 1 - {}_n q_x$; terminal ${}_\infty p_\omega = 0$
> 5. **Survivors at exact age $x$**: $l_0 = 100{,}000$, then $l_{x+n} = l_x \cdot {}_n p_x$
> 6. **Deaths in interval**: ${}_n d_x = l_x - l_{x+n} = l_x \cdot {}_n q_x$; terminal ${}_\infty d_\omega = l_\omega$
> 7. **Person-years in $[x, x+n)$**: ${}_n L_x = n\,l_{x+n} + {}_n a_x\,{}_n d_x$; open-interval closure ${}_\infty L_\omega = \dfrac{l_\omega}{{}_\infty m_\omega}$
> 8. **Remaining person-years above $x$**: $T_x = \sum_{a \ge x} {}_n L_a$
> 9. **Life expectancy at age $x$**: $e_x^0 = \dfrac{T_x}{l_x}$, with $e_0^0 = \dfrac{T_0}{l_0}$

In modern low-mortality regimes, closing the table at $100+$ or $110+$ avoids excessive sensitivity to the open-ended $85+$ interval.

## 4. The Rise of Longevity & Late-Life Plateaus

Countering biological-limit arguments (Olshansky & Carnes, 2001), **best-practice female life expectancy**—the highest national female $e_0$ recorded each year—rose linearly from Sweden (45 yrs, 1840) to Japan (~87 yrs, 2017; Hong Kong leads in HMD since 2013) at **~2.4–2.5 years per decade** ($R^2 = 0.988$), largely unbent by world wars or pandemics.

![[best-practice-life-expectancy.webp|Best-practice female life expectancy at birth from 1840 to 2017 showing a linear slope of 0.24 years per year and R-squared of 0.988, contrasted with French and U.S. female trajectories.]]
*Best-practice female $e_0$ (1840–2017, HMD): the frontier advances linearly (~0.24 yrs/yr, $R^2 = 0.988$), while U.S. females diverge downward post-1980 due to midlife premature mortality.*

Vaupel et al. (2021) highlight four core findings: (1) **Postponement**: pre-1950 gains cut infant/child deaths, whereas post-1950 gains delay old-age mortality (by 2017, a 70-year-old French woman matched a 60-year-old in 1967; Swedish female death risk at 85 fell from 17% to 7%). (2) **Late-life plasticity**: East German elderly (65+) rapidly converged to West German survival after 1990 reunification. (3) **Lifespan equality**: cutting premature deaths compresses variance alongside rising $e_0$. (4) **Mortality plateau**: past Gompertz's exponential adult rise, annual death risk decelerates toward **~50%** after age 105 (Italy) and 110 (globally). Under extreme-value theory, Jeanne Calment's 122-year record (1997) reflects a long expected waiting time (~11.9 yrs; ~20% break chance in 1997–2017), not a rigid ceiling.

![[japan-age-mortality-plateau.webp|Log-scale annual probability of dying by single year of age for males and females in Japan (2020–2024), displaying high infancy risk, an exponential Gompertz rise across adulthood, and deceleration toward roughly 50 percent past age 105.]]
*Japan (2020–2024) annual death probability by age and sex (log scale): mortality drops sharply after infancy, climbs exponentially across adulthood, and decelerates toward ~50%/year at extreme ages.*

## 5. Health Transitions, DALYs & Reversals

Omran's (1971) **Epidemiologic Transition** described infectious epidemics giving way to chronic degenerative diseases as survival rose. Critiqued for linearity, it evolved into the **Health Transition**, which integrates social determinants and separates chronic-disease gains into the **Cardiovascular Revolution** (midlife CVD decline, ages 30–60) and **slowing aging** (65+/80+).

![[cumulative-cause-of-death.webp|Cumulative percent of all deaths by cause across England and Wales (1860–1960), Japan (1925–1964), Chile (1915–1965), and Ceylon (1940–1965), illustrating the displacement of infectious diseases by heart disease and cancer.]]
*Cumulative cause-of-death shares across four populations: infectious diseases and tuberculosis shrink while heart disease, cerebrovascular disease, and cancer expand with longevity.*

Disease burden is standardized via **Disability-Adjusted Life Years (DALYs)**:

$$
\text{DALY} = \sum_i \text{YLL}_i + \sum_i \text{YLD}_i
$$

combining **Years of Life Lost** ($\text{YLL}_i$) from premature death with **Years Lived with Disability** ($\text{YLD}_i$).

**Health reversals** occur when $e_0$ stalls or declines from (re)emerging pathogens (HIV/AIDS cut $e_0$ by 6.5–9.0 years in 35 sub-Saharan African nations), lost vaccination coverage, homicide surges (post-2005 Mexico), *"deaths of despair"* (U.S. opioids, suicide, liver disease), or systemic collapse (post-Soviet Russia male $e_0 \approx 60$). South Africa (Pillay-van Wyk et al., 2016) illustrates a **quadruple burden** (HIV/TB, other communicable/maternal/perinatal, NCDs, and injuries/violence): deaths peaked at 667,078 (2006) before falling sharply via ART expansion (47,500 in 2004 to >2M in 2012), PMTCT, and a 52.0% homicide drop after the Firearms Control Act of 2000.

## 6. Mortality Attribution & Counterfactuals

**Excess mortality** measures deaths that would not have occurred absent an exposure—capturing direct and indirect pathways without individual cause coding—while the **P-score** normalizes it as $(\text{Observed} - \text{Expected}) / \text{Expected}$. During COVID-19 (2020–2022), attribution proved difficult because the pandemic acted as a *bundled treatment* without an untreated control population.

Where vital registration fails, indirect methods bridge the gap. Reconstructing Cambodia (1970–1979) from the unpublished **1992 UNTAC electoral list** (4.7M registered voters 18+, ~96% eligible, by sex and single year of age), Heuveline (1998) projected the 1962 census forward to 1970 and UNTAC data backward to 1980, isolating excess deaths as the residual across bounds:

| Category | Min | Medium (Most Likely) | Max |
| :--- | :---: | :---: | :---: |
| **Total excess deaths (1970–1979)** | 1.17M | **2.52M** (1.52M M / 1.00M F) | 3.42M |
| **Direct violent deaths (1970–1979)** | 1.09M | **1.40M** (1.02M M / 0.38M F) | 2.16M |
| **Violent deaths, Khmer Rouge (1975–1978)** | 0.60M | **1.10M** | 2.00M |

Unlike J-shaped famine/disease curves, residual mortality spiked among **young males (15–25)** (combat) and **adults near 55** of both sexes (targeted executions). Direct violence (1.40M) exceeded indirect hardship (~1.12M) inside a plausible central total of 2.2M–2.8M excess deaths.

## 7. Infectious Disease & the SIR Model

Pathogen dynamics depend jointly on biology (etiology, vectors, environmental sources, control, infectiousness, severity) and demography (size, density, age structure, mobility, contact networks). The **deterministic SIR model** partitions a closed population $N = S(t) + I(t) + R(t)$ into **Susceptible**, **Infectious**, and **Removed/Recovered** compartments, governed by transmission parameter $\beta$ and recovery rate $\gamma$ (mean infectious duration $D = 1/\gamma$):

$$
\frac{dS}{dt} = -\beta \frac{S I}{N}, \qquad \frac{dI}{dt} = \beta \frac{S I}{N} - \gamma I, \qquad \frac{dR}{dt} = \gamma I
$$

(Mass-action notation $\beta SI$ absorbs $N$ into $\beta$.) Epidemic curves separate **incidence** ($\beta SI / N$, new cases per step) from **prevalence** ($I(t)$, active cases), simulated forward via discrete Euler updates with step $\Delta t$:

$$
S_{t+\Delta t} = S_t - \frac{\beta S_t I_t}{N}\,\Delta t, \qquad I_{t+\Delta t} = I_t + \left(\frac{\beta S_t I_t}{N} - \gamma I_t\right)\Delta t, \qquad R_{t+\Delta t} = R_t + \gamma I_t\,\Delta t
$$

![[sir-dynamics.webp|SIR compartment diagram, ordinary differential equations, and simulated susceptible, infectious, and recovered proportions over 100 days.]]
*Compartmental SIR flow, differential equations, and simulated trajectories peaking near day 20 before susceptible depletion drives prevalence toward zero.*

In a fully susceptible population ($S(0) \approx N$), the **basic reproduction number** is $R_0 = \beta/\gamma$ ($R_0 > 1$ triggers exponential growth; $R_0 < 1$ dies out). Stopping sustained spread sets the **herd immunity threshold** $P = 1 - 1/R_0$: **Measles** ($R_0 = 12$–$18$, $P = 92$–$94\%$), **Polio/Smallpox** ($5$–$7$, $80$–$86\%$), **COVID-19 wild type / 1918 Flu** ($2$–$3$, $50$–$67\%$), and **Ebola/H1N1** ($1.5$–$2$, $33$–$50\%$). Extensions add latent periods (**SEIR**), waning immunity (**SEIRS**), stochasticity, and agent-based contact networks.

## 8. Applied Lexis Analysis in R (Lab 1)

Lab 1 computes and audits the core life-table rate input (${}_1 m_x = D / L$) from HMD U.S. $1\times 1$ tables (1933–2023), verifies correlation $\approx 1.000$ against published HMD rates, and overlays a $5\times 5$ female–male log-rate regression vector field onto the Lexis surface:

```r
library(tidyverse); library(HMDHFDplus); library(scico)

pull_hmd <- function(item, prefix) {
  readHMDweb("USA", item = item,
             username = "your_email", password = "your_password", fixup = TRUE) |>
    filter(Year >= 1933, Year <= 2023) |>
    select(-OpenInterval) |>
    rename_with(~ paste0(prefix, "_", .x), c(Total, Female, Male))
}

usa <- pull_hmd("Mx_1x1", "Rate") |>
  left_join(pull_hmd("Deaths_1x1", "Deaths"), by = c("Year", "Age")) |>
  left_join(pull_hmd("Exposures_1x1", "Exposures"), by = c("Year", "Age"))

# Audit Preston Box 3.1 Step 1: nmx = nDx / nLx
cor(usa$Rate_Total, usa$Deaths_Total / usa$Exposures_Total)  # ~0.9999999993

usa_trunc <- usa |> filter(Age <= 100, Rate_Total > 0) |> mutate(LogRate = log(Rate_Total))

vectors <- usa_trunc |>
  filter(Rate_Female > 0, Rate_Male > 0) |>
  mutate(yr5 = floor(Year / 5) * 5, ag5 = floor(Age / 5) * 5) |>
  group_by(yr5, ag5) |>
  summarise(slope = coef(lm(log(Rate_Female) ~ log(Rate_Male)))[2], .groups = "drop") |>
  mutate(x = yr5 + 2.5, y = ag5 + 2.5,
         dx = 1 / sqrt(1 + slope^2), dy = slope / sqrt(1 + slope^2),
         xend = x + 1.8 * dx, yend = y + 1.8 * dy)

ggplot(usa_trunc, aes(Year, Age, fill = LogRate)) +
  geom_tile() +
  scico::scale_fill_scico(palette = "vik") +
  geom_segment(data = vectors, aes(x, y, xend = xend, yend = yend),
               inherit.aes = FALSE, color = "white", linewidth = 0.45,
               arrow = arrow(length = unit(0.09, "inches"))) +
  labs(title = "U.S. Mortality Rates by Age and Year with Female–Male Vector Field",
       x = "Calendar Year", y = "Age", fill = "ln(mortality rate)") +
  theme_minimal()
```

![[us-lexis-vector-field.webp|U.S. logged mortality Lexis surface from 1933 to 2023 overlaid with 5-by-5 white arrows showing the local regression slope of log female mortality on log male mortality.]]
*Lab 1 output (HMD USA, 1933–2023): darker low-mortality blues climb into higher ages over time, interrupted by the 2020 COVID-19 band. Tracing the 1945 cohort diagonally moves from $\ln({}_1 m_{10}) \approx -6.2$ ($\approx 0.2\%$) to $\ln({}_1 m_{50}) \approx -4.5$ ($\approx 1.1\%$) and $\ln({}_1 m_{78}) \approx -2.5$ ($\approx 8.2\%$). Flatter arrows at ages 15–30 reflect excess male young-adult mortality divergence; steeper ($<45^\circ$) older-age arrows show tighter co-movement. Full life-table closure follows Section 3.*
