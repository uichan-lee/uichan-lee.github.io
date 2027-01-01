---
title: "Statistical Inference, Estimands & Randomized Experiments"
summary: "Parameters, estimands, estimators, confidence intervals, hypothesis testing, sampling distributions, and randomized controlled trials."
date: "2026-02-26"
category: "econometrics"
legacySlug: "econ-inference-estimands-rcts"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
sources:
  - course: "ENVECON C118"
    term: "Spring 2026"
    chapters:
      - "1/29: Parameters, Estimands & Estimators"
      - "2/3: Statistical Inference"
      - "2/19: Confidence Intervals & t-Tests"
      - "2/24: RCTs & Sampling Distributions"
      - "2/26: Inference & p-Values"
lang: "en"
---
## Parameters, Estimands, and Estimators

![[image-58.png]]

![[image-59.png]]

In econometrics we often separate the process of learning about the *estimand* from the *estimator* (statistical inference) from the process of learning about the *parameter* from the *estimand* (identification).
- **Inference**: Learn about what you don't observe (parameters) from what you do observe (data)
	- Can we reliably estimate the population difference in means from our sample?
- **Identification**: How much can we learn about parameters from an infinite amount of data?
	- Does that population difference in means actually tell us about the causal effect we care about? 

### Human Capital Example
![[image-60.png]]

![[image-61.png]]

![[image-62.png]]

![[image-63.png]]

![[image-64.png]]

![[image-65.png]]

## Experiments
### Identification through Randomization
![[image-66.png]]

---

> [!example] Worked Examples
> ![[image-67.png]]
> 
> ---
> Answer: **3**
> Identification is the ability to uniquely determine the parameters of a model, such as <u>causal effects</u>, from observed data and assumptions. Randomization is key for identification.

### Parameter, Estimator, Estimand, Estimate
![[image-68.png]]

> [!example] Terms in Practice
> ![[image-69.png]]
> 
> ---
> Answer:
> A. Parameter: 2 
> B. Estimand: 3
> C. Estimator: 4
> D. Estimate: 1

### Inference vs. Identification
- **Identification**: What could we learn about the *parameters* we care about if we had observable data for the *entire population*?
	- requires assumptions about how observed outcomes relate to potential outcomes under different treatments
	- does our estimand equal our parameter?
- **Statistical Inference**: What can we learn about the *population* from the finite *sample* we observe?
	- requires understanding how our sample was generated from the population
	- does our estimator approximate our estimand?

![[IMG_1126.webp|The two-step process example: estimate, estimand and parameter for the returns to attending college]]


### Potential Outcomes Framework
For each individual $i$ we imagine two potential outcomes:
- $Y_i(1)$ = outcome if treated (e.g., earnings if attended college)
- $Y_i(0)$ = outcome if not treated (e.g., earnings if didn't attend)

**The fundamental problem of causal inference**: We only observe one!
$$
Y_i = D_i \cdot Y_i(1) + (1 - D_i) \cdot Y_i (0)
$$

**Target Parameter**: Average Treatment Effect
$$
ATE = E[Y_i(1) - Y_i(0)]
$$

![[image-70.png]]
![[image-71.png]]

![[image-72.png]]

> [!EXAMPLE] Vouchers for Private Schooling in Columbia: Evidence from a Randomized Natural Experiment
> ![[image-73.png]]
> 
> ---
> 1. What is the **parameter** of interest? Define $D_i, Y_i(1), \text{and } Y_i(0)$
> $D_i = 1$: won lottery
> $D_i = 0$: did not win
> $Y_i(1)$: finish 8th grade / test score / repeat grade / married as teen


## Statistical Inference


#### Sample
- Baseline case: we observe an *independent and identically distributed (i.i.d.)* and *representative* sample of size $N$: e.g. $Y_1, Y_2, ..., Y_N$
	- **independent**: $Y_i$ is independent of $Y_j$ for all $i \neq j$
	- **identically distributed**: $Y_i$ and $Y_j$ have the same distribution for all $i, j$
	- **representative**: the distribution of $Y_i$ is the same as the distribution from the population we care about


> [!NOTE] iid in Practice
> - *iid* and *representative data* is a useful baseline that's relatively easy to analyze
> - **BUT** it's important to realize it might not hold in practice
> 	- if we sample people in the same household, not independent!
> 	- if we stratify sampling by state, not identical

Suppose we are interested in learning the population mean $\mu = E[Y_i]$ from an iid representative sample $Y$ of size $N$
- a natural estimator of the **population mean** is the **sample mean**
  $$
  \hat{\mu} = \frac{1}{N}\sum_i{Y_i}
  $$
- $\hat{\mu}$ is a function of the random data $Y$
- it is therefore a **random variable** with a distribution

![[image-74.png]]

## Regression
The idea of **regression** is to formalize the process of estimating the *conditional expectation function* (CEF) by extrapolating across units using a particular functional form (e.g. linear, quadratic, etc.)

### The "Least Squares" Problem

Suppose $X_i$ is a scalar and the CEF is linear:
$$
E[Y_i|X_i = x] = \alpha + x\beta
$$

A useful fact: when the CEF is linear, $\alpha$ and $\beta$ solve the "least squares" problem:
$$
(\alpha, \beta) = \min \limits_{a, b} E[(Y_i - (a+bX_i))^2]
$$


#### Starting with a Simpler Problem
To show that $(\alpha, \beta)$ solve a "least-squares" problem let's first consider a simpler, related problem.

Suppose we want to find a <u>constant</u> $u$ to minimize the mean squared error:
$$
\min\limits_{u}E[(Y_i-u)^2]
$$

What constant $u$ should we choose? The population mean: $\mu = E[Y_i]$

$$
\beta = \frac{Cov(X_i,Y_i)}{Var(X_i)}
$$
$$
\alpha = E[Y_i] - \beta E[X_i]
$$

#### Slightly Harder Problem

Now suppose we want to choose the function $u(x)$ to minimize:
$$
\min \limits_{u(\cdot)}E[(Y_i - u(X_i))^2]
$$

For function $u(x)$, we should choose the *conditional expectation function* $\mu(x) = E[Y_i|X_i = x]$

If $E[Y_i|X_i = x] = \alpha + \beta x$ then:
$u(x) = \alpha + \beta x$ minimizes sum of squared errors

#### Least Squares Solutions

$$
\hat{\beta} = \frac{\frac{1}{N}\sum_i(X_i-\bar{X})(Y_i-\bar{Y})}{\frac{1}{N}\sum_i(X_i-\bar{X})^2}=\frac{\hat{Cov}(X_i, Y_i)}{\hat{Var}(X_i)}
$$
$$
\hat{\alpha} = \bar{Y} - \hat{\beta}\bar{X}
$$

We want to estimate the **Conditional Average Treatment Effect (CATE)**: $E[Y(1) - Y(0) | X=x]$

---

> [!NOTE] Final Thoughts on Omitted Variable Bias
> Omitting variables can lead to biased estimates of $\beta$
> - This is a very common problem
> - We almost never have enough data to control for everything important
> - How could we ever hope to measure (without bias) things like ability, commitment, family connections? 

If we can't solve OVB in most cases, why do we even do regression? 

### Why Regression? – Bounds

Sometimes we can sign the bias and give the lower/upper bounds, and that's enough.
- If we know direction of bias may have a useful **bound** on the true effect
- Example: `Returns` to `education`, omitting `ability`
$$
\tilde\beta_1 = \beta_1 + \underbrace{(+)\times (+)}_{\text{positive bias}}
$$
- We know $\tilde\beta_1$ *overstates* the return to education.
- So the true return is *at most* $\tilde\beta_1$ we have an *upper bound*

You don't always need the exact causal effect to make a good policy argument.

An *upper bound* can be useful when you want to argue a policy isn't too <u>costly</u> (worth doing)

> [!EXAMPLE] Example: Immigration and Wages
> We think OVB is <u>positive</u>: immigrants move to booming cities where wages are already rising.
> If we still find only a *small negative effect* on native wages:
> - Even this overstates the wage decline
> - The true effect on immigration on wages is at most this small

> [!EXAMPLE] Example: Early Childhood Education
> We think OVB is <u>negative</u>
> - Kids in Head Start come from more disadvantaged backgrounds
> - OVB makes the program look less effective
> 
> If we still find <u>positive effects</u> on outcomes
> - The true benefit is at least this big
> - The program likely works even better than our estimates suggest

The bounds fail when the *bias* and the *estimate* point in the same direction.
- **Example**: We estimate the pollution **lowers** `birth weight` by 0.03kg
	- `income` has positive correlation with `birth weight`, and negative correlation with `pollution`
	- bias is negative and our estimate is negative
	- how much of that is really pollution vs. the fact that polluted areas are also poorer? 
	- We can't rule out that pollution has no effect! 

## Confidence Intervals

**Sample Standard Deviation ($\hat\sigma$)**
$$
\hat{\sigma} = \sqrt{\frac{\sum_{i=1}^{n} (x_i - \bar{x})^2}{n-1}}
$$

**Standard Error**
$$
SE = \frac{\hat{\sigma}}{\sqrt{n}}
$$

By CLT, $\hat\mu$ is approximately normally distributed for large $n$:
- $\hat\mu \sim N(\mu, \sigma^2/n)$

We can rescale so that $\frac{\hat\mu - \mu}{\sigma / \sqrt n} \sim N(0,1)$

The 95% confidence interval for $\mu$:
"Probability that the random confidence interval includes the true value of $\mu$ is 95%"

Building the 95% CI:
- $P(|\frac{\hat\mu - \mu}{\sigma / \sqrt n}| < c) = 0.95$
- just so happens for standard normal **c = 1.96**

![[image-109.png]]

![[image-110.png]]

Recall we defined our 95% CI in terms of **population** standard deviation ($\sigma$).
But we don't know $\sigma$! We only have the **sample** standard deviation $\hat\sigma$.

## The t-distribution
When we replace $\sigma$ with $\hat\sigma$:
$$
\frac{\hat\mu - \mu}{\hat\sigma / \sqrt n} \sim t_{n-1}
$$
The **t-distribution** is like the normal but with **heavier tails** (more probability in the extremes)

![[image-111.png]]


### Confidence Intervals with the t-Distribution

Fortunately the t-distribution is easy to work with
$$
\frac{\hat\mu - \mu}{\hat\sigma / \sqrt n} \sim t_{n-1}
$$

The $n-1$ is called the "degrees of freedom" — this affects how wide the t-distribution is (fewer observations $\rightarrow$ more uncertainty $\rightarrow$ wider distribution)

The critical value $t^*$ such that $P(-t^* \leq t_{n-1} \leq t^*) = 0.95$ <u>NOT</u> 1.96. It is always **greater** than 1.96 for finite $n$, and depends on **degrees of freedom** (n - 1).

> When $n$ is large, the t-distribution is **practically** indistinguishable from the normal distribution (roughly $n$ > 200)
> ![[image-112.png]]



#### Constructing Confidence Intervals

1. Determine the confidence level - standard is 95%, but 99% and 90% are also used
2. Compute $\hat\mu$ and $\hat\sigma^2$
3. Find the critical value $c$ from the **t-table**. $c$ will depend on sample size and confidence level.

*t-table*
![[image-113.png]]


> [!IMPORTANT] Why $\alpha / 2$?
> Useful for one-sided hypothesis testing
> ![[image-114.png]]

4. Plug everything into the confidence interval formula:
$$
[\hat\mu - c \times \frac{\hat\sigma}{\sqrt n}, \hat\mu + c \times \frac{\hat\sigma}{\sqrt n}]
$$
- Remember c is found by looking at the *t-table* for n-1 degrees of freedom for the desired confidence level (n - 1 = 40, for 95% CI $\alpha = 0.05$ so look up $\alpha / 2 = 0.025$)
5. Interpret: there is a 95% probability that this interval covers our true value

> It is not that there is a 95% probability that the true mean is in our confidence interval. 


**Key Insight**: A 95% CI collects all null hypotheses you *can't reject* at $\alpha = 0.05$.
- If $\mu_0$ is inside the CI $\rightarrow$ fail to reject $H_0$
- If $\mu_0$ is outside the CI $\rightarrow$ reject $H_0$

**Example**: Our CI for average rent is \[\$2,610, \$2,989]
- $H_0:\mu = 2800 \rightarrow$ inside CI $\rightarrow$ don't reject
- $H_0:\mu = 3000 \rightarrow$ outside CI $\rightarrow$ reject


## One-Sided vs Two-Sided Hypothesis Tests

In **two-sided** hypotheses:
$H_0:\mu = \mu_0$ vs $H_1: \mu \neq \mu_0$ 

We reject when $\hat\mu$ is too far from $\mu_0$ in **either** direction
But sometimes theory tells us the effect can only go **one way**

![[image-115.png]]

![[image-116.png]]


When to Use Which?
- **Two-sided** (default in most empirical work):
	- Does this policy have any effect?
	- Is this coefficient different from zero? 
- **One-sided** (only when theory is clear)
	- Does this drug improve outcomes? 
	- Does pollution reduce health? 

**In Practice**: Most published research in economics uses two-sided tests

### Testing Equality of Means of Two Populations

A very common question: **Do two groups have the same mean?**
- Do treated patients recover faster than control patients?
- Do students in small classes score higher than students in larger classes? 

We have two populations:
- Population 1 (e.g., treatment): mean $\mu_1$, observed $\hat\mu_1$ from $n_1$ observations
- Population 2 (e.g., control): mean $\mu_2$, observed $\hat\mu_2$ from $n_2$ observations

**Null hypothesis**: $H_0: \mu_1 = \mu_2$ or equivalently $H_0: \mu_1 - \mu_2 = 0$

Our estimate of the difference: $\hat\mu_1 - \hat\mu_2$

Standardize it: $\hat{t} = \frac{(\hat\mu_1 - \hat\mu_2)-0}{SE(\hat\mu_1-\hat\mu_2)}$

where: $SE(\hat\mu_1 - \hat\mu_2) = \sqrt{\frac{\hat\sigma_1^2}{n_1} + \frac{\hat\sigma_2^2}{n_2}}$

> [!EXAMPLE] Does Health Insurance Improve Mental Health? 
> ![[image-117.png]]
> ![[image-118.png]]
> ![[image-119.png]]

---

## RCT 

## Why does an RCT solve the OVB problem? 

Recall our potential outcomes framework:
- For each individual $i$, define two **potential outcomes**:
	- $Y_i(1)$ = outcome if individual $i$ receives treatment
	- $Y_i(0)$ = outcome if individual $i$ does *not* receive treatment
	- *individual treatment effect*: $Y_i(1) - Y_i(0)$
- Fundamental problem - only ever observe **one** outcome
	- can estimate *ATE* = $E[Y_i(1) - Y_i(0)] = E[Y_i(1)] - E[Y_i(0)]$
	- with random assignment: $\hat{ATE} = \bar{Y}_{treatment} - \bar{Y}_{control}$

We want the **average treatment effect**: $ATE = E[Y_i(1)] - E[Y_i(0)]$
- Write regression, where $D_i = 1$ if treated:
$$
Y_i = \beta_0 + \beta_1 D_i + u_i
$$
- $\beta_0 = E[Y_i|D_i=0] = E[Y_i(0)]$
- $\beta_1 = E[Y_i|D_i = 1] - E[Y_i|D_i=0]$
- $\beta_1$ equals the ATE only if $E[u_i|D_i] = 0$

> [!note] With vs. Without Randomization (OVB)
> ![[image-120.png]]
> 
> ![[image-121.png]]


## A subtlety: Compliance

In practice, not everyone follows their **assignment** (treatment/control)
- Example: Oregon Health Insurance Experiment
	- most who won the lottery (treatment) did *not* enroll in Medicaid
	- people who didn't win the lottery found other health insurance
	- what does this mean for the authors' estimates? 

Assignment ≠ Treatment! 

### ITT: Intent-to-Treat

The ITT compares outcomes by **assignment** regardless of whether people actually took the treatment.
- ITT (Oregon Health Insurance Experiment): $\bar{Y}_{\text{won lottery}} - \bar{Y}_{\text{didn't win lottery}}$
- Easy to compute. No selection bias (groups still random)
- Estimates understate the effect due to "non-compliers"
	- If only 30% enroll in Medicaid, the ITT understates the effect of health insurance
	- 70% effect 0 + 30% effect X $\rightarrow ITT \neq ATE$

## ATT and LATE

**Average Treatment Effect on the Treated (ATT)**
- effect on those who actually **take** the treatment
- but might be *different* in systematic ways correlated with outcomes
- how could this bias the results of the Oregon Health Insurance Experiment? 

**Local Average Treatment Effect (LATE)**
- Effect on **compliers** (those who take treatment if and only if assigned)
- ITT too small because of non-compliers: LATE = ITT / share who comply
- But how to estimate compliance? 

> [!Question] Who Are the Compliers? 
> The LATE tells us the effect on **compliers**... but who are they? 
> 
> We can't identify individual compliers — we only see what each person did under their *actual* assignment.
> 
> - Example: a student was offered tutoring and went
> 	- are they a complier (would skip if not offered)
> 	- or an always-taker (would find tutoring no matter what)?
> 
> We can't tell! The LATE is the effect on a group we *can characterize but can't identify*.


> [!INFO] When Does This All Simplify? If Everyone Complies
> $$
> ITT = ATT = LATE = ATE
> $$
> *When does this happen?* When treatment is applied without choice by the subject
> - Examples:
> 	- Audit studies: Researcher puts name/characteristics on resume employer can't opt out of seeing it
> 	- Ad pricing experiments: platform randomly shows different prices
> 	- Double-blind drug trials: Neither patient nor doctor knows which pill was given can't choose to switch 



---
## Sample Means

![[image-122.png]]

## Sample Means: Binary Variables

![[image-123.png]]
## Comparing Two Groups
![[image-124.png]]
![[image-125.png]]
## Z-Distribution and t-Distribution

Under the CLT, for large n (z-distribution):
$$ 
\frac{\bar{Y} - \mu}{\sigma / \sqrt n} \sim N(0, 1)
$$

But we don't know $\sigma$! When we plug in $\hat\sigma$:
$$
\hat t = \frac{\bar{Y}-\mu_0}{\hat{SE}(\bar Y)} \sim t_{n-1}
$$

- t-distribution has *heavier tails* than the standard normal distribution
- Accounts for extra uncertainty for estimating $\sigma$
- For large $n$ (say $n > 200$) nearly identical, so using $z^* = 1.96$ is fine


## Hypothesis Testing

## 5 Steps

![[image-126.png]]
![[image-127.png]]
![[image-128.png|578x283]]

## Sampling Distributions of $\hat\beta$

Hypothesis tests and confidence intervals apply to *sample means* and *differences in means*, as well as regression coefficients.
In practice often want to test hypotheses about **regression coefficients** $\beta_j$

Good news: the same machinery applies!
- already know mean and variance of $\hat\beta$
- just need to know the *sampling distribution* of $\hat\beta$

![[image-129.png]]

Assumptions 1-4 guarantee that $E[\hat\beta_j] = \beta_j$ for all $j$
OLS is **unbiased**: on average, across repeated samples, our estimate equals the truth

But unbiased doesn't mean precise! 
- also want to know how much does $\hat\beta_j$ vary from sample to sample
- how to improve precision of estimates

## Variance of $\hat\beta$

Under assumptions 1-4 plus:
5. **Homoskedasticity**: $Var(u|x_1, x_2, \dots , x_k) = \sigma^2$

We get:
$$
Var(\hat\beta_j) = \frac{\sigma_u^2}{SST_j(1-R_j^2)}
$$
- $\sigma_u^2$ = variance of the error term (SSR)
- $SST_j$ = total variation in $x_j$, $\sum(x_{j, i} - \bar{x_j})$
- $R_j^2 = R^2$ from regressing $x_j$ on all other $x$'s

## Distribution of $\hat\beta$

To do hypothesis testing, we need to know its **distribution**

Two options:
- **Large sample**: By the CLT, $\hat\beta_j$ is approximately normal (just like $\hat\mu$)
- **Any sample size**: Add a normality assumption on the errors

6. **Normality**: $u \sim N(0, \sigma ^2)$ conditional on $x_1, \dots , x_k$
$$
u|x \sim Normal(\beta_0 + \beta_1x_1 + \dots + \beta_kx_k, \sigma^2)
$$
Strong assumption: unobserved factors affecting $y$ are normally distributed. 


### Distribution of $\hat\beta$ is normal

Under assumptions 1-6 (or 1-5 with large n):
$$
\hat\beta_j \sim N(\beta_j, \frac{\sigma^2}{SST_j(1-R_j^2)})
$$

Standardizing:
$$
\frac{\hat\beta_j-\beta_j}{SD(\hat\beta_j)}\sim N(0,1)
$$

And since we estimate $\sigma$ with $\hat\sigma$:
$$
\frac{\hat\beta_j-\beta_j}{SE(\hat\beta_j)} \sim t_{n-k-1}
$$
where $k$ is the number of regressors 

![[image-130.png]]

## Economic vs. Statistical Significance
- **Statistical Significance** tells us: is there effect different from zero? 
- **Economic Significance** tells us: is the effect *large enough to matter?*

- A study with 1 million observations might find a statistically significant effect of 0.001 percentage points
	- but who cares?
- A study with 50 observations might find a large effect that isn't significant 
	- we just can't tell



## Testing a Single Linear Combination

![[image-131.png]]

![[image-132.png]]


## Testing Multiple Linear Restrictions: The F Test

![[image-133.png]]

### The F-Statistic
![[image-134.png]]
![[image-135.png]]
**The F-Distribution**
![[image-136.png]]

#### F-Test Using $R^2$
![[image-137.png]]

![[image-138.png]]

---

## Inference

An estimate by itself doesn't tell us much.
**Statistical inference** is the process of using *sample* data to draw conclusions about *population parameters*

Tools: *t-statistics*, *p-values*, and *confidence intervals*

> [!question] Why Do We Need Inference?
> - We can never observe the whole population only have a *sample*
> - A different sample would give a different $\hat\beta$
> - How do we know if our particular estimate reflects something real or is just due to sampling variation?
> - Inference gives us a framework to answer: **"Could this result have arisen by chance alone?"**

- Most of our tools for inference start from *one formula*
$$
\hat t = \frac{\hat\beta_j - \beta_{j, 0}}{SE(\hat\beta_j)}
$$

## z- and t- Statistics

![[image-139.png]]

- We almost never know $\sigma$, so in practice we use the *t-statistic*
- The t-distribution has <u>heavier tails</u> than $N(0,1)$
	- accounts for extra uncertainty from estimating $\sigma$
- But for large $n$, $\hat\sigma \approx \sigma$ and the two are nearly identical

> <u>Exception</u>: You can use *z-test* for **binary variables**, because the variance of the binary variable solely depends on the mean (proportion, $p$)

### t-Statistic

![[image-140.png]]

$$ 
\hat t = \frac{\text{what we measured - what we hypothesized}}{\text{how uncertain we are}}
$$
- What does a **large** t-statistic mean?
	- big difference between what we measured and what we hypothesized, relative to how uncertain we are
	- our estimate is far from the null we hypothesized
	- evidence against $H_0$

You can think of the t-statistic as the <u>number of standard errors away from the null</u>



---

## p-Value

The p-value answers: **if** $H_0$ is true, what fraction of time would we get a $|\hat t|$ this large or larger?

![[image-141.png]]

- Shaded area is *tiny* (p < 0.001)
	- would almost never happen by chance
- So we reject $H_0$ at 95%, 99%, ... significance level
	- very low probability we see $\hat t$ this *extreme* given $H_0$
- p-value and $\hat t$
	- $\hat t$ - measure of distance in units of SE
	- p - measure of probability 
		- what is the probability we observe a test statistic (t-value, $\hat t$) as extreme or more extreme than the one calculated from our sample data assuming the null hypothesis is true


> [!NOTE] Interpreting the p-value
> - **Key:** The p-value is *not* the probability that $H_0$ is true!
> 	- it's the probability of <u>getting data this extreme</u> if $H_0$ were true
> 	- those are VERY different things
> - We reject $H_0$ when $p < \alpha$ (typically $\alpha$ = 0.05)


## Confidence Interval

The confidence interval asks: *what range of values for $\beta_j$* are consistent with our data?

$$
\hat \beta_j \pm t^*_{n-k-1} \times SE(\hat \beta_j)
$$
- If a value is *inside* the CI, we can't reject it as a null hypothesis
- If a value is *outside* the CI, we reject it
- The CI collects *all values of* $\beta_{j, 0}$ that we would fail to reject at the $\alpha$ level


## Common Mistakes

- **We accept** $H_0$
	- No! We only *fail to reject*
	- $p = 0.06$, so there is no effect
	- a p-value just above 0.05 not meaningfully different from one just below
- **Ignoring magnitude**
	- $\hat\beta$ significant doesn't mean $\hat\beta$ is large
	- always ask: is this economically meaningful?
- **The p-value is the probability** $H_0$ is true
	- No! it's $P(\text{data this extreme} | H_0)$, not $P(H_0|data)$
