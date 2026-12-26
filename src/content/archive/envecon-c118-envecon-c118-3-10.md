---
title: "F-Test | Hedonic Regression | Adjusted R^2"
summary: "F-tests check whether a group of variables jointly affects the outcome. We also cover hedonic regression and why adjusted R² is preferred for comparing models."
date: "2026-03-10"
category: "econometrics"
legacySlug: "envecon-c118-envecon-c118-3-10"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
lang: "en"
---
# F-Test

A **t-statistic** tests a restriction on a single OLS coefficient.
- Useful for testing whether the unkown parameter in the population is equal to any given constant (often 0)
- We can also test hypotheses about a single *linear combination* of the $\beta_j$ by rearranging the equation and using a t-test. 

> What if we want to test a hypothesis about **multiple** parameters at once? 

We already know how to test whether a *particular* variable has no partial effect on the dependent variable.
Now, we want to test whether a **group** of variables has no effect on the dependent variable. 

- More precisely, the *null hypothesis* is that a set of variables has no effect on $y$ once another set of variables has been controlled for
	- $H_0: \beta_{educ}=0, \beta_{exp}=0$

> [!EXAMPLE] WNBA Salary Model
> Full Model:
> $$
> log(salary) = \beta_0 + \beta_1 years + \beta_2 gamesyr + \beta_3 ppg + \beta_4 rpg + \beta_5 apg + u
> $$
> - Suppose we want to test: *once seniority and games per year have been controlled, do performance statistics have any effect on salary?*
> 
> - What is the null hypothesis in terms of model parameters?
>   $$
>   H_0: \beta_{ppg} = 0, \ \beta_{rpg}=0, \ \beta_{apg}=0
>   $$
> 
> What would it mean *economically* if $H_0$ were true?
> - If $H_0$ is true, then ppg, rpg, and apg have no partial effect on $log(salary)$ once we control for years and gamesyr
> - Would mean CBA's seniority-based fully explains salary variation
> - Performance adds nothing beyond what experience already captures
>   
>   $$
>   H_1: H_0 \text{ is false}
>   $$
> 
> Restricted Model:
> $$
> log(salary) = \beta_0 + \beta_1 years + \beta_2 gamesyr + u
> $$
> 
> $R^2$ dropped from 0.6278 to 0.5971, performance stats were adding explanatory power. 
> 
> Is this drop *large enough* to reject $H_0$ or just due to sample variability? 

> [!CAUTION] Why Not Just Use Three t-Tests? 
> ![[image-143.png]]
> <u>None</u> of `ppg`, `rpg`, or `apg` is individually significant at the 5% level.
> Based on the three t-statistics looks like we cannot reject $H_0$
> 
> Rejecting $H_0$ turns out to be <u>wrong</u> in this example. There are several problems with using separate t-tests:
> 1. t-test on $\beta_{ppg}$ tests whether `ppg` matters holding all other variables fixed but $H_0$ restricts all three simultaneously
> 2. what constitutes rejection at 5%? all three statistically significant? one? 
> 3. running three tests at 5% each *inflates the overall Type I error rate* probability of at least one false rejection is higher than 5%
> 4. performance variables are *correlated* with each other; multicollinearity inflates individual standard errors, making each t-test weak even when variables *jointly* have substantial explanatory power

## Key Insight: Compare Model Fit

OLS estimates are chosen to minimize the sum of squared residuals (SSR)
- The SSR *always increases* when we drop variables
- Does the SSR increase *more than we'd expect from chance alone* when we drop the performance variables?

The F-statistic measures the *relative increase in SSR* when we move from the unrestricted to the restricted model, scaled by degrees of freedom.
$$
F = \frac{(SSR_r - SSR_{ur})/q}{SSR_{ur}/(n-k-1)}
$$
- $SSR_r$: SSR from the *reduced* model (restricted model)
- $SSR_{ur}$: SSR from the *full* model (unrestricted model)
- $q$: number of restrictions (variables dropped)
- $n-k-1$: degrees of freedom in the full model
- F is *always non-negative* (since $SSR_r \ge SSR_{ur}$)

The *numerator* measures how much explanatory power we *lose* by dropping the performance variables, scaled by the number of restrictions.
The *denominator* is the unexplained variance per degree of freedom in the unrestricted model. 

If the null is true, dropping variables shouldn't increase $SSR_r$ by much so F-stat is small.
If at least one dropped variable matters, $SSR_r$ should increase substantially so F stat is large.
<br>
- We **reject** $H_0$ when $F > c$, the critical value from the $F_{q,\ n-k-1}$ distribution

> [!EXAMPLE] Example Model
> 
> *Unrestricted model*:
> $$
> score = \beta_0 + \beta_1 classize + \beta_2 expend + \beta_3 tchcomp + \beta_4 enroll + \beta_5 faminc + \beta_6 motheduc + \beta_7 fatheduc + \beta_8 siblings + u
> $$
> *Restriced Model*: 
> $score = \beta_0 + \beta_1 classize + \beta_2 expend + \beta_3 tchcomp + \beta_4 enroll$
> 
> $H_0: \beta_5, \beta_6, \beta_7, \beta_8 = 0$
> $q = 4, k = 8$
> 

<br>

**F-stat $R^2$ form**:
$$
F = \frac{(R^2_{ur}-R^2_r)/q}{(1-R_{ur}^2)/(n-k-1)}
$$
- Often more convenient because $R^2$ is always between 0 and 1 (whereas SSR can be very large depending on units)
- Both formulas give identical results
	- *Numerator*: How much $R^2$ improves when we add the performance variables, per restriction
	- *Denominator*: How much variation is still unexplained in the full model, per degree of freedom



Under $H_0$, the F-statistic follows an **F-distribution**

## F-Distribution

$$
F \sim F_{q, n-k-1}
$$
The F distribution has *two* degree-of-freedom parameters:
- Numerator df = q (number of restrictions)
- Denominator df = n - k - 1 (df in the full model)

We **reject** $H_0$ when $F > c$, where $c$ is the critical value from the $F_{q, n-k-1}$ distribution at our chosen significance level. 
![[image-144.png]]

- More restrictions ➡️ distribution shifts right, tightens ➡️ easier to reject
- More data ➡️ distribution tightens ➡️ easier to reject

### Rejecting the Null

The rejection rule is simple, we reject if $F > c$.
- If rejected, we say that $x_{k-q+1}, \dots, x_k$ are <u>jointly statistically significant</u>.
- If $H_0$ not rejected say that the variables are *jointly insignificant* which often justifies dropping them for the model.


With a 5% significance level, q = 3 and n - k - 1 = 60, the critical value is c = 2.76. We would reject $H_0$ at 5% level if the computed value of the F statistic exceeds 2.76. 

![[image-142.png]]

### p-Values for the F-Test

Just as with t-tests, we can compute **p-values** for F-tests:
$$
\text{p-value} = P(\mathscr{F} > F)
$$
- where $\mathscr{F} \sim F_{q,\ n-k-1}$ and $F$ is our computed test statistic
- p-value = probability of seeing an F-statistic *at least as large as ours* if $H_0$ were true
- Small p-value ➡️ strong evidence against $H_0$
- With $F$ = 3.8 and $F_{3,138}$ p-value $\approx .012$

### Interpreting the Result

Rejecting $H_0$ tells us that performance stats *jointly add explanatory power* beyond years and games alone.

If anything, the true relationship between performance and salary may be *stronger* than what OLS estimates. 


> [!NOTE] Overall Significance of a Regression
> A special but very common case: test whether **any** of the independent variables help explain $y$:
> $$
> H_0: \beta_1 = 0, \beta_2 = 0, \dots, \beta_k = 0
> $$
> 
> Here $q = k$ (we're dropping all $k$ variables), and the reduced model is just $y = \beta_0 + u$, which has $R^2=0$ by definition.
> 
> The F-statistic simplifies to:
> $$
> F = \frac{R^2/k}{(1-R^2)/(n-k-1)}
> $$
> 
> This is the <u>F-statistic for overall significance</u> what R reports by default.
> It tests whether the model as a whole explains anything at all.

> Jointly Significant $\neq$ Individually Significant
> The t-test is always the *best* test for a <u>single coefficient</u>
> The F-test is designed for testing multiple restrictions simultaneously

# Hedonic Regression

- **Key Idea**: When you buy a house, you're really buying a bundle of attributes.
	- *physical house*: square footage, bedrooms, bathrooms, pool
	- *neighborhood*: school quality, crime rate, distance to downtown
	- *environment*: air quality, noise, proximity to parks...
- The price reflects what buyers are willing to pay for *each* attribute
- We can use <u>regression</u> to attempt to "unbundle" these values

$$
Price_i = \beta_0 +\beta_1 \cdot Sqft_i + \beta_2 \cdot Bedrooms_i + \beta_3 \cdot Pollution_i + \dots + u_i
$$

- Each $\hat\beta_j$ estimates the *marginal willingness to pay* for one more unit of that attribute, holding else equal.
- $\hat\beta_1 = 150$ means buyers pay $150 more per additional square foot, all else equal
- $\hat\beta_3 < 0$ buyers pay *less* for homes in more polluted areas tells us the *cost of pollution* as revealed by market behavior

![[image-145.png]]

## The Identification Challenge

A simple regression of house prices on pollution has a problem: *pollution is not randomly assigned*
- Polluted areas may also be poorer, have worse schools, or less investment all of which lower house prices independently
- A naive OLS estimate of the pollution effect would be **biased**

Their solution: **Clean Air Act of 1970** as a natural experiment
- The Act set a federal ceiling for total suspended particulates (TSP)
- Counties *above* the ceiling were designated "nonattainment" and faced strict regulations
- Counties *just below* the ceiling faced no new regulations
- This created sharp, *quasi-random* variation in pollution changes across otherwise similar counties. 

They estimate a *hedonic regression* at the county level:
$$
ln(HousePrice)_c = \beta_0 +\beta_1 \cdot TSP_c + X'_c\gamma + u_c
$$
- where TSP = total suspended particulates $(\micro g / m^3)$
- $X_c$ includes county-level controls (income, population, taxes, etc.)
- $\beta_1$ is the key parameter: the elasticity of house prices with respect to pollution
- They use the nonattainment designation as an instrument for changes in TSP (*instrumental variable*) - so the variation in pollution they're using is driven by the regulation, not by other confounders. 

> **The Core Strategy (2SLS + Quasi-Random)**
> 
> The authors want to know: _does cleaner air raise house prices?_
> 
> The problem is that polluted counties are also poorer, more industrial, and different in many other ways — so we can't just compare them directly.
> 
> **Here's how they solve it:**
> 
> **Step 1 (2SLS):** Instead of using actual TSP levels, they first predict TSP using only the regulation status (nonattainment designation) as the driver. This predicted TSP captures _only the pollution variation caused by regulation_ — stripping out all the confounders like poverty or industrial composition.
> 
> **Step 2 (Quasi-Random):** Why is this valid? Because counties just above and just below the regulatory threshold were essentially identical before the law. The only reason one got regulated and the other didn't was an arbitrary cutoff — almost like a coin flip. This makes it as close to a randomized experiment as you can get in the real world.
> 
> **Together:** The 2SLS removes the bias mathematically, and the near-threshold comparison makes that removal credible. Any difference in house prices between these nearly-identical counties must be coming from the pollution change driven by regulation — nothing else.

> **핵심 전략 (2SLS + 준실험)**
> 
> 저자들의 질문: _공기가 깨끗해지면 집값이 오르나?_
> 
> 문제는 오염된 카운티는 더 가난하고 공장도 많아서, 단순 비교로는 오염의 순수한 효과를 알 수 없다는 것.
> 
> **해결 방법:**
> 
> **1단계 (2SLS):** 실제 TSP 대신, 규제 여부만을 이용해 TSP를 예측한다. 이 예측값 TSP은 _규제로 인해 발생한 오염 변동만_ 담고 있어, 빈곤·산업구조 같은 교란 요인이 제거된다.
> 
> **2단계 (준실험):** 왜 이게 유효한가? 규제 기준선 바로 위아래 카운티들은 사실상 동일한 조건에서 출발했기 때문이다. 규제를 받게 된 건 오직 임의적인 기준선 때문 — 사실상 동전 던지기나 다름없다. 이것이 현실에서 가능한 가장 무작위 실험에 가까운 상황이다.
> 
> **종합:** 2SLS는 수학적으로 편향을 제거하고, 기준선 근처 비교는 그 제거가 실제로 유효함을 보장한다. 사실상 동일한 두 카운티 사이의 집값 차이는 오직 규제로 인한 오염 변화에서 비롯된 것이다 — 다른 요인이 아니라.


# Adjusted $R^2$

$$
\bar{R^2}=1-\frac{SSR/(n-k-1)}{SST/(n-1)}=1-(1-R^2)\frac{n-1}{n-k-1}
$$
- $SSR = \sum_{i=1}^n \hat u_i^2$: sum of squared residuals (the unexplained variation in $y$)
- $SST = \sum_{i=1}^n (y_i - \bar y)^2$: total sum of squares (the total variation in $y$)
- $n$: number of observations
- $k$: number of regressors (not counting the intercept)
- $R^2 = 1 - SSR/SST$: the ordinary (unadjusted) R-squared

> [!Question] What is Adjusted $R^2$?
> - The adjusted $R^2$ **penalizes** you for adding more regressors
> 	- the factor $\frac{n-1}{n-k-1} > 1$ shrinks $R^2$ downward
> 	- the penalty grows as $k$ increases
> - $\bar R^2$ *can decrease* when you add a variable that doesn't improve the fit enough to justify the lost degree of freedom
> - **Rule of thumb**: if adding a variable raises $\bar R^2$, it's contributing meaningful explanatory power; if $\bar R^2$ falls, the variable probably isn't helping



