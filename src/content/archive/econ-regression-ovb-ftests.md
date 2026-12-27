---
title: "Linear & Multiple Regression, Omitted Variable Bias & F-Tests"
summary: "Simple and multiple linear regression, functional transformations, omitted variable bias, hedonic regression, adjusted R-squared, and F-tests."
date: "2026-03-10"
category: "econometrics"
legacySlug: "econ-regression-ovb-ftests"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
sources:
  - course: "ENVECON C118"
    term: "Spring 2026"
    chapters:
      - "2/5: Simple Linear Regression"
      - "2/10: Regression Recap & Transformations"
      - "2/12: Multiple Regression"
      - "2/17: Omitted Variable Bias"
      - "3/10: F-Test & Hedonic Regression"
lang: "en"
---
## Regression Model

Much of applied econometric analysis starts from the following premise:
- $y$ and $x$ are two variables
- how does $y$ vary with changes in $x$?
- e.g. $y$ = crop yield, $x$ = fertilizer intensity

## Simple Linear Regression Model

The **linear** regression model is
$$
y = \beta_0 + \beta_1 x + u
$$
where:
- $y$ is the **dependent** variable
- $x$ is the **independent** variable
- $\beta_0$ is the **intercept**
- $\beta_1$ is the **slope**
- $u$ is the **error term**

> *Linearity Assumption*
> - a one-unit change in $x$ has the same effect on $y$

> [!NOTE] Assumptions about $u$
> 1. As long as we include intercept $\beta_0$ we can assume without loss of generality $E[u] = 0$.
> 	- lose nothing by normalizing the unobserved factors
> 	- redefine $\tilde{u} = u - E[u]$ and $\tilde{\beta_0} = \beta_0 + E[u]$
> 	- Nothing about relationship between $u$ and $x$
> 2. Need to assume that $u$ is mean independent of $x$.
> 	- in math: $E[u|x] = E[u] = 0$
> 	- in English: knowing $x$ doesn't give us any information about $u$
> 	- stronger than just $Cov(x, u) = 0$ (mean independence implies zero covariance, but not vice versa)

> [!EXAMPLE] Crop Yields and Fertilizer
 > Suppose crop yield is determined by the model
> - $yield = \beta_0 + \beta_1 \cdot fertilizer + u$
> 
> What term captures the effect of fertilizer on yield? (holding all other factors fixed)
> - coefficient $\beta_1$ measures the effect of fertilizer on yield
> - key assumption is ceteris paribus (all else equal)
> 
> What term contains these other factors? (e.g. land quality, rainfall, etc.)
> - error term $u$ contains other factors such as land quality, etc.

![[image-75.png]]

Solving parameters:
![[image-76.png]]

![[image-77.png]]

### **Resulting Parameters:**
![[image-78.png]]
OLS chooses $\hat{\beta_0}$ and $\hat{\beta_1}$ to minimize the **sum of squared residuals**
$$
\min_{\beta_0, \beta_1}\sum_{i=1}^N{(y_i-\beta_0-\beta_1x_i)^2}
$$
The **residual** is the difference between the actual $y_i$ and the fitted value $\hat{y_i}$:
$$
\hat{u_i} = y_i - \hat{y_i}=y_i-\hat{\beta_0}-\hat{\beta_1}x_i
$$


### Goodness of fit: $R^2$
![[image-80.png]]

![[image-79.png]]

![[image-81.png]]

---

> [!example]
> **Worked Example 1**
> ![[image-82.png]]
> Answer: 2
>
> ---
> **Worked Example 2**
> ![[image-83.png]]
> Answer: 3
> 
> $R^2$ (Coefficient of Determination) is a measure used in regression analysis to determine how well the statistical model predicts an outcome. 
> **Mathematical Meaning**: It represents the <u>proportion of the variance</u> for a dependent variable (test scores) that's explained by an independent variable (class size) in a regression model.

## Regression Interpretation
![[image-84.png]]
($\hat\sigma_x$ on the denominator)

![[image-85.png]]

### Goodness of fit: $R^2$
![[image-86.png]]
![[image-87.png]]
> [!EXAMPLE] Real Estate Example
> ![[image-88.png]]
>
> **Interpreting the Slope**
> ![[image-89.png]]
> $\hat\beta_0 = 200$ means that a house with - square feet would have a predicted price of \$200,000. 


![[image-90.png]]
## Transformations
![[image-91.png]]

### Log-Linear Model
$$
\log{Y_i} = \beta_0 + \beta_1 X_i + \epsilon_i
$$
![[image-92.png]]
### Linear-Log Model

![[image-93.png]]
> [!NOTE] Summary
> ![[image-94.png]]


## Assumptions of Linear Regression
![[image-95.png]]

---

> [!example] Worked Examples
> ![[image-96.png]]
> **Answer: 2. It becomes 8.0**
> Original equation was saying that if height increases by *1cm*, weight increases by *0.08kg*. Since the unit of the dependent variable becomes 100 times larger, $\hat\beta_1$ must also become 100 times larger = *8.0kg*.
>
> ---
> ![[image-97.png]]
> **Answer: 2. One more year of education increases wages by approximately 9%**
> The interpretation of *Log-Level* model is: 
> $$
> \%\Delta y = (100\beta_1)\Delta x
> $$


## The Limits of Simple Linear Regression

We know how to use simple regression analysis to explain a dependent variable $y$ as a function of a single independent variable $x$.
$$
y = \beta_0 + \beta_1x + u
$$
- Very difficult to draw *ceteris paribus*[^1] conclusions about how $x$ affects $y$. 
- Assumption that all other factors affecting $y$ are uncorrelated with $x$ is often unrealistic.
	- Key assumption for OLS simple linear regression $E[u|x]=0$

## Why Multiple Regression?

- Multiple regression analysis allows us to explicitly control for many other factors that simultaneously affect the dependent variable. 
$$
y = \beta_0 + \beta_1x_1 + \beta_2x_2 + \dots + \beta_kx_k + u
$$

This approach will let us:
- better infer causality
- build better models for predicting $y$
- explain more of the variation in the data
- get closer to the ceteris paribus[^1] (all else equal) effect that we want

---
## Multiple Regression

> [!EXAMPLE] Example: Air Pollution and Infant Health
> ![[image-98.png]]
> Key concept: **dose response function**
> Why infants? Because they are more fragile; easy to observe the effects. Possibility of longitudinal research. California has rich data at birth (not so much after birth).
> 
> Janet Currie and Matthew Niedell studied this using California birth records and individual level data. 
> - **Outcome ($Y$)**: Infant mortality, birth weight
> - **Key Variable of Interest ($X_1$)**: Air pollution (CO, PM10)
> 
> But what else affects infant health? Could it be correlated with air pollution? 
> A lot! (Mother's smoking behavior, access to prenatal care, wealth, neighbor, etc.)
> $\Rightarrow E[u|x]\neq 0$ 
> 
> The Solution: Multiple Regression
> - Allows us to include the **confounding variable** explicitly.
> $$
> \text{infant\_health} = \beta_0 + \beta_1 \cdot \text{pollution} + \beta_2 \cdot \text{income} + u
> $$
> - $\beta_1$ measures the effect of pollution **holding income fixed**
> - $\beta_2$ measures the effect of income **holding pollution fixed**
> - $u$ contains factors **other than** pollution and income

![[image-99.png]]

The researchers estimated models like:
$$
\text{birth\_weight}_{izt} = \beta_0 + \beta_1 \cdot CO_{zt} + \beta_2 \cdot X_i + \gamma_z + \delta_t + u_{izt}
$$
where:
- $i$ = individual infant, $z$ = zip code, $t$ = time
- $CO_{zt}$ = carbon monoxide in zip code $z$ at time $t$
- $X_i$ = maternal characteristics (age, education, smoking, prenatal care)
- $\gamma _z$ = zip code fixed effects (control for all fixed characteristics of areas)
- $\delta_t$ = time fixed effects

> [!LIST] Currie & Neidell (2005)
> - "Our framework allows us to control for a wide array of potential **confounders** in an effort to identify causal effects".
> - "In our richest specification, the effects of pollution are identified using only variation within cells defined at the zip code, month, and year level."

The data they had:
- Daily data on air pollution from EPA air monitoring stations
	- pollution levels correlated with weather
	- weather could also have indep. effects on infant health so also include
- Data on births from State of California records
	- rich detail on mothers including age, race, ethnicity, education, marital status, zip code, 
	- info on prenatal care, medicaid

What other data would you want them to have to rule out important **confounders**?

**What They Found**
- Reductions in CO in California during the 1990s saved roughly 1,000-2,000 infant lives
- High levels of postnatal exposure to CO have a significant effect on infant mortality
- Very relevant to policy debate at the time EPA regulation around cleaner diesel fuels
	- Q: what would increasing pollution from low-baseline do? 
	- towards cost-benefit analysis

---
## Interpreting Coefficients: Ceteris Paribus

$$
\text{birth\_weight} = \beta_0 + \beta_1 \cdot \text{pollution} + \beta_2 \cdot \text{income} + u
$$
- $\beta_1$: Holding $income$ constant, a one-unit increase in pollution is associated with $\beta_1$ change in birth weight.
- $\beta_2$: Holding $pollution$ constant, a one-unit increase in income is associated with a $\beta_2$ change in birth weight. 

> [!EXAMPLE] Offsetting effects?
> ![[image-100.png]]
>
> ---
> Answer: 
> A: $3.0 - 0.02 \times 30 + 0.01 \times 50 = 3.0 - 0.6 + 0.5 = 2.9 kg$
> B: $3.0 - 0.02 \times 50 + 0.01 \times 90 = 3.0 - 1.0 + 0.9 = 2.9 kg$
> They have the <u>same predicted birth weight</u>. The effects exactly offset.
> 
> True

---
## Simple vs Multiple Regression
**Simple regression** puts all other factors in $u$:
$$
y = \beta_0 + \beta_1 x_1 + u
$$
- If those factors are correlated with $x_1$, we have bias.

**Multiple regression** takes some factors out of $u$ and includes them explicitly:
$$
y = \beta_0 + \beta_1x_1 + \beta_2x_2 +u
$$
- Only need the **remaining** factors in $u$ to be uncorrelated with $x_1$ and $x_2$.

---
## Multiple Linear Regression: Interpretation

How do we think about $\beta_j$ now that there are multiple $x$? 
$$
y = \beta_0 + \beta_1x_1 + \beta_2x_2 + \dots + \beta_kx_k + u
$$

If we assume $E[u|x_1, x_2, \dots, x_k] = 0$ , we can write the conditional expectation function:
$$
E[y|x_1, x_2, \dots, x_k] = \beta_0 + \beta_1x_1 + \beta_2x_2 + \dots + \beta_kx_k
$$

Now $\beta_1$ measures the partial effect of increasing $x_1$ on $E[y]$, holding $x_2, x_3, \dots, x_k$ constant (i.e. we are controlling for $x_2, \dots x_k$)

> Ex. "holding experience and industry fixed, a one year increase in education leads to a 11.7% increase in income"

*OLS estimator* chooses estimates to minimize
$$
\sum(y_i - \hat\beta_0 - \hat\beta_1x_1 -\hat\beta_2x_2 - \dots - \hat\beta_kx_k)^2
$$

---
## Assumptions for Multiple Linear Regression

1. **Linear in Parameters**
   The population model relationship is:
   $$
   y = \beta_0 + \beta_1x_1 + \dots + \beta_k x_k + u
   $$

2. **Random Sampling**
   We observe a random sample of size $N$ from the population.

3. **No Perfect Collinearity**
   There is no *perfect collinearity* among observed variables and no $x_j$ is constant:
   $$
   Var(x_j) \neq 0
   $$

4. **Zero Conditional Mean**
   The error term has an expected value of zero given any values of the independent variables:
   $$
   E[u|x_1, \dots, x_k] = 0
   $$

5. **Homoskedasticity**
   The error term has the same variance given any values of the explanatory variables:
   $$
   Var(u|x_1, \dots, x_k) = \sigma^2
   $$

With these assumptions, we can prove $E[\hat\beta_j]=\beta_j$ 

Adding assumption 5 can also show $Var(\hat\beta_j) = \frac{\sigma_u^2}{SST_j(1-R_j^2)}$
- $SST = \sum(x_{i, j} - \bar{x_j})$ is the total sample variation in $x_j$
- $R_j^2$ from regressing $x_j$ on all other independent variables[^2]
- $\hat\sigma_u^2 = \sum \frac{\hat{u_i^2}}{N-k-1} = \frac{SSR}{N - k - 1}$ 
- where $N - k - 1 =$ *degrees of freedom* for the OLS problem with $N$ observations and $k$ independent variables.


> [!NOTE] Assumption 3: Multicollinearity
> - **Definition**: Two variables are said to be perfectly multicollinear if one variable is a linear combination of the other variable (e.g. $x_2 = ax_1 + b$)
> - **Intuition**: Think about including two mutually exclusive indicators in a regression (participated in a program and did not participate in that program) and remember in the multiple linear regression framework we want to "hold all else constant".
> - **Note**: some correlation between $X$ variables is normal
> 	- only a problem when there is a perfect or near perfect (very high) correlation between $X$ variables
> 	- with near multicollinearity, variance of our estimator $\hat\beta$ blows up
> 	  
> - If we have perfect multicollinearity, OLS algorithm fails
> 	- under the hood with multiple variables doing things in matrices
> 	- $\hat\beta = (X'X)^{-1}X'Y$
> 	- multicollinearity $\rightarrow X'X$ doesn't have full rank $\rightarrow$ not invertible


---
## How to reduce $Var(\hat\beta_j)$?

1. Add more explanatory variables that explain variation in $y$
	- $\sigma_u^2 \downarrow$ more explained variation $\rightarrow$ smaller error variance
	- also changes $N - k - 1$
2. Avoid multicollinearity
	- $R^2_j \downarrow$ less overlap between $X_j$ and other $X$'s $\rightarrow (1-R_j^2) \uparrow$
3. Increase sample size
	- $SST_j \uparrow$  more observations $\rightarrow \sum(X_{ji} -\bar{X_j})^2$ has more terms
	- $\sigma_u^2 \downarrow$, changes $N - k - 1$
4. Consider $x$ with a larger variance
	- $SST_j \uparrow$ More spread in $X_j \rightarrow$ each $(X_{ji} - \bar{X_j})^2$ is larger

---
## Choosing what goes into the regression

- How do we decide which variables to include?
- There are three cases to consider:

1. Adding/omitting an irrelevant variable


[^1]: "with other conditions remaining the same"

[^2]: This is NOT the $R^2$ from the regression line $\hat y$

---

## Adding Variables to Regression

There can be three cases of adding a new variable. 
1. Irrelevant variable
2. $Cor(y,x_2)$ not any $Cor(x_i, x_2)$
3. $Cor(y,x_2)$ and $Cor(x_1,x_2)$

ex 1 ) $\text{birth\_w}_i = \beta_0 + \beta_1 \text{pollution} + \beta_2 \text{shoesize} + u$ 
$\beta_2$ should be 0, because shoe size($x_2$) is (1) irrelevant to birth weight ($y$). 
The estimator $\hat\beta_2 \approx 0$ .
$E[\hat\beta_2]=\beta_2$ (unbiased estimator)

$Var(\hat\beta_1)=\frac{\sigma_u^2}{SST_1(1-R_1^2)}$

ex 2) $\text{birth\_w}_i = \beta_0 + \beta_1 \text{pollution} + \beta_2 \text{income} + u$ 
$\text{birth\_w}_i = \tilde\beta_0 + \tilde\beta_1 \text{pollution} + u$ 
$\beta_2 > 0$ 
Income *does affect* birth weight and *is correlated* with pollution. 
**Omitted Variable Bias**!


Recall that our assumption that $E[u|x_1, x_2, \dots, x_k] = 0$ is necessary to obtain an unbiased estimate of $\beta$ ($E[\hat\beta_1] = \beta_1$)
As we have seen this assumption can fail in many ways
- one way it can fail is if we fail to include a relevant variable (i.e. that explains $y$) that is also correlated with the included $x$.
- consequence is biased estimates of regression coefficients $E[\hat\beta_1] \neq \beta_1$
- referred to as **omitted variable bias**

## Omitted Variable Bias
The bias can go either direction.
- If omitted variable has same-sign effects on $Y$ and correlation with $X_1$, bias away from zero
- If opposite signs, bias towards zero (or wrong sign)

**Always include** variables that are correlated with $X_1$ and affect $Y$

![[image-101.png]]

### Omitted Variable Bias: Summary
![[image-102.png]]


## Hypothesis Testing

When $N$ gets large, 
- the sample mean gets close to the population mean
- OLS estimators get close to population coefficients

If the sample mean of income in our data is \$50,000 is it reasonable to think that the population mean could be \$55,000? What about \$75,000? \$10 million? 

**Hypothesis testing** formulates the notion of "close"
- It tells us: how likely it is to see a sample mean of \$50,000 if the truth is \$55,000? 

### Overview of Hypothesis Testing

1. Specify a **null hypothesis** about the **population** that we want to test.
2. Calculate how likely it would be to observe data this extreme if $H_0$ were true. This is called a **p-value**.
3. **Reject** the null hypothesis if the p-value is small.
4. Form a **confidence interval** - all values of $\mu_0$ that we can't reject. 

> We never "prove" $H_0$ true, only fail to reject it ("not guilty")

> [!NOTE] The Central Limit Theorem (CLT)
> **The CLT says**: No matter what distribution $Y_i$ comes from, the sample mean $\hat\mu$ is approximately normal for large $n$
> $$ 
> \hat\mu \approx N(\mu, \frac{\sigma^2}{n})
> $$
> 
> Why this is amazing:
> - We don't need to know the distribution of $Y_i$
> - Works for any population with finite variance
> - Subtract population mean and divide population variance then $~N(0,1)$
> - Lets us do hypothesis tests even when errors aren't normal
> 
> ![[image-103.png]]


### The Test Statistic

Key insight from CLT: If $H_0$ is true, we know the distribution of $\hat\mu$ 
$$ 
\hat\mu \sim N(\mu_0, \frac{\sigma^2}{n})
$$
"How likely is our observed $\hat\mu$ under this distribution?"

To make things simple, we **standardize**:
$$
\hat{t} = \frac{\hat\mu - \mu_0}{\hat\sigma / \sqrt n}
$$
Under the null hypothesis: $\hat{t} \sim N(0, 1)$
Why standardize?
- Now $\hat{t}$ doesn't depend on the scale of the data
- We can use the same values for any problem
- It measures "how many standard errors away from $\mu_0$"

![[image-104.png]]

> [!NOTE] Why Absolute Value $|\hat{t}|$
> - We care about being far from the null in <u>either direction</u>
> - Example: Testing $H_0 : \mu = 55,000$ (average income)
> 	- We observe $\hat\mu = 45,000 \rightarrow \hat{t} = -2 \rightarrow$ evidence against $H_0$
> 	- We observe $\hat\mu = 65,000 \rightarrow \hat{t} = +2 \rightarrow$ evidence against $H_0$
> 	- Both are "2 standard errors away" – both are equally surprising under the null.
> 
> ![[image-105.png]]

### The P-Value

*If the null were true, how often would I see results this extreme?*

![[image-106.png]]
Some intuition
- p = 0.50, happens all the time, no evidence against $H_0$
- p = 0.10, somewhat unusual, weak evidence against $H_0$
- p = 0.01, very rare, stronger evidence against $H_0$

> Small p-value = surprising data = evidence against null


### When do we Reject the Null?

- **P-value** = probability of observing a test statistic at least as extreme as ours, if the null is true
![[image-107.png]]

![[image-108.png]]

The **significance** level of a test is a pre-specified probability of incorrectly rejecting the null when it is true (type-I error rate)
- e.g. a 5% level test rejects when p < 0.05

The **power** of a test is the probability of correctly rejecting the null when it is false (type-II error rate)
- the power is a function of the alternative hypothesis is the probability that we reject $H_0 : \mu = \mu_0$ when in fact $\mu = \mu_A$

---

## F-Test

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

## Hedonic Regression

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
- where TSP = total suspended particulates $(\mu\text{g}/\text{m}^3)$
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


## Adjusted $R^2$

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
