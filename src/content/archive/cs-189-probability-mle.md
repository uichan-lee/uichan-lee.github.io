---
title: "Probability, MLE & Density Estimation"
summary: "Foundations of discrete and continuous probability for machine learning—joint, marginal, and conditional distributions, product rule, Bayes' theorem, independence, IID data, wake-word precision vs. base rate, expectations, variance, covariance, Bernoulli distribution, and density estimation."
date: "2026-09-15"
category: "ml-ds"
legacySlug: "cs-189-probability-mle"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 3: Probability and Density Estimation"
lang: "en"
---

## Motivating Example: Wake Word Detection

A **wake word** is a verbal cue that triggers voice assistants to start actively listening.
Example: *"<u>Siri</u>, set an alarm for 6:00 AM"*

Most voice assistants **continuously** run a wake word detector model on every sound they hear. Once it hears the *wake word*, it streams the recorded audio to the cloud for processing.

![[w3-wake-word-waveform.webp|Audio waveform showing wake word trigger before streaming to the cloud]]

> [!QUESTION] What kind of learning problem is wake word detection?
> - **Is this a learning problem?** Yes — difficult to describe, easy to demonstrate.
> - **What kind of learning problem?** Supervised (collect labeled examples), binary classification (is this sound a wake word? Yes/No).
> - **What kind of model?** Many possible solutions — typically a small neural network.

For every segment of sound (e.g., 1 second):

- We observe a sound vector $\mathbf{X} \in \mathbb{R}^D$ (feature vector).
- Our model $f_w(\mathbf{X})$ (e.g., a neural network) predicts:
  - `1`: if a wake word was said
  - `0`: otherwise

For every segment of sound there are **three random variables**:

- $Z \in \{0, 1\}$: a person actually says a wake word (`0`: no, `1`: yes)
- $\mathbf{X} \in \mathbb{R}^D$: sound collected from the microphone
- $Y \in \{0, 1\}$: a wake word is detected (`0`: no, `1`: yes)

---

## Basics of Probability

### The Joint Probability Distribution

Let $X$ and $Y$ be **discrete random variables** that take values:

$$X \in \{x_1, \dots, x_L\} \quad \text{and} \quad Y \in \{y_1, \dots, y_M\}$$

The **joint probability function** $p(X = x_i, Y = y_j)$ is the probability of the event $X = x_i$ and $Y = y_j$, satisfying:

1. **Non-negativity**: $\forall x_i, y_j: \; p(X = x_i, Y = y_j) \ge 0$
2. **Normalization**: $\sum_{i=1}^{L} \sum_{j=1}^{M} p(X = x_i, Y = y_j) = 1$

| $p(X = x_i, Y = y_j)$ | $Y = 0$ | $Y = 1$ | $p(X = x_i)$ |
| --- | ---: | ---: | ---: |
| **$X = 0$** | 0.20 | 0.10 | **0.30** |
| **$X = 1$** | 0.25 | 0.45 | **0.70** |
| **$p(Y = y_j)$** | **0.45** | **0.55** | **1.00** |

The **Sum Rule (Marginalization)** defines the distribution over a subset of the random variables:

$$p(X = x_i) = \sum_{j=1}^{M} p(X = x_i, Y = y_j)$$

> [!IMPORTANT] Conditional Probability
> We define the **conditional probability** as the chance of observing $Y = y_j$ given **we observed $X = x_i$**:
> $$p(Y = y_j \mid X = x_i) = \frac{p(X = x_i, Y = y_j)}{p(X = x_i)}$$
>
> **Example** (from the joint table above): given $X = x_2$ (row `1`, marginal $0.70$):
> $$p(Y = y_1 \mid X = x_2) = \frac{0.25}{0.70} \approx 0.36, \qquad p(Y = y_2 \mid X = x_2) = \frac{0.45}{0.70} \approx 0.64$$

> [!IMPORTANT] Product Rule: Chain Rule of Probability
> Multiplying both sides of the conditional definition by $p(X = x_i)$ gives the **product rule**:
> $$p(X = x_i, Y = y_j) = p(Y = y_j \mid X = x_i)\,p(X = x_i)$$
>
> More generally, it factorizes joint distributions into a chain of conditionals:
> $$p(X, Y, Z) = p(Z \mid X, Y)\,p(X \mid Y)\,p(Y)$$

> [!IMPORTANT] Bayes' Theorem
> Derived from the product rule $p(A, B) = p(A \mid B)p(B) = p(B \mid A)p(A)$:
> $$p(A \mid B) = \frac{p(B \mid A)\,p(A)}{p(B)} = \frac{p(B \mid A)\,p(A)}{\sum_{A'} p(B \mid A')\,p(A')}$$
>
> - $p(A)$ is the **prior belief** about $A$.
> - $p(B \mid A)$ is the **likelihood** of an observation $B$ given those beliefs.
> - $p(A \mid B)$ is the **posterior belief** about $A$ given our observation $B$.

> [!IMPORTANT] Independent Random Variables
> Two variables $X$ and $Y$ are independent if the joint probability factorizes:
> $$X \perp Y \implies p(X, Y) = p(X)\,p(Y)$$
> Equivalently, conditioning changes nothing:
> $$p(Y \mid X) = \frac{p(Y, X)}{p(X)} = \frac{p(Y)\,p(X)}{p(X)} = p(Y)$$
>
> **Independent and Identically Distributed (IID)** data $\{(X_n, Y_n)\}_{n=1}^{N}$ satisfies:
> $$p(X_1, Y_1, \dots, X_N, Y_N) = \prod_{n=1}^{N} p(X_n, Y_n)$$
> - We will often assume IID data (though it is often not true in practice).

## Summary of Core Rules

- **Sum Rule (marginalization)**: collapse a variable by summing it out.
  - $p(X = x_i) = \sum_{j=1}^{M} p(X = x_i, Y = y_j)$
- **Product Rule (chain rule)**: factor a joint into a chain of conditionals.
  - $p(X = x_i, Y = y_j) = p(Y = y_j \mid X = x_i)\,p(X = x_i)$
- **Bayes' Theorem**: reverse the direction of a conditional.
  - $p(A \mid B) = \dfrac{p(B \mid A)\,p(A)}{p(B)} = \dfrac{p(B \mid A)\,p(A)}{\sum_{A'} p(B \mid A')\,p(A')}$
- **Independence**: the special case where conditioning changes nothing.
  - $X \perp Y \implies p(X, Y) = p(X)\,p(Y)$

---

## Analyzing the Wake Word Detector

![[w3-wake-word-rv-model.webp|Wake word random variable chain Z to X to Y with prior and likelihood]]

- Our wake word detector is characterized by:
  - **Detection rate (True Positive Rate / Recall)**: $p(Y = 1 \mid Z = 1)$ — if a wake word is said, do we detect it?
  - **False alarm rate (False Positive Rate)**: $p(Y = 1 \mid Z = 0)$ — if a wake word is not said, do we say that it was?
  - **Precision** (what we really want to know): $p(Z = 1 \mid Y = 1)$ — depends on both the **detector** and the **rarity of wake words** $p(Z = 1)$.

> Ultimately we want high *precision* and *recall*.

Let's assume wake words are rare and occur in about **0.01%** of segments:

- $p(Z = 1) = 0.0001$ and $p(Z = 0) = 1 - p(Z = 1) = 0.9999$

Suppose the wake word model *detects 99% of the wake words*:

$$p(Y = 1 \mid Z = 1) = 0.99$$

And *falsely detects (false positive)* a wake word just 0.1% of the time:

$$p(Y = 1 \mid Z = 0) = 0.001$$

If the *detector is positive*, what is the chance that *it was a wake word*?

$$p(Z = 1 \mid Y = 1) = \frac{p(Y = 1 \mid Z = 1)\,p(Z = 1)}{p(Y = 1 \mid Z = 1)\,p(Z = 1) + p(Y = 1 \mid Z = 0)\,p(Z = 0)}$$

$$p(Z = 1 \mid Y = 1) = \frac{0.99 \times 0.0001}{0.99 \times 0.0001 + 0.001 \times 0.9999} \approx 0.09 = 9\%$$

**Bayesian Updating**

- **Prior**: we assumed rare wake words $p(Z = 1) = 0.0001$.
- **Posterior**: after observing the test $Y = 1$, we *updated our belief* using Bayes' Rule to obtain $p(Z = 1 \mid Y = 1) = 0.09$.
- **Bayesian updating**: starting from a *prior belief* and using *observations* to compute the *posterior distribution* is central to **Bayesian machine learning**.

> [!NOTE] Why Is Precision Only 9%? (Natural Frequencies)
> Imagine **1,000,000 one-second segments**:
> - Wake words occur in $0.01\%$: **100 segments** contain a wake word; **999,900** do not.
> - The detector catches $99\%$ of real ones: **99 true detections**.
> - The detector fires on $0.1\%$ of silent ones: **999 false alarms**.
>
> Out of $99 + 999 = \mathbf{1{,}098}$ total triggers, only **99** are real ($99 / 1{,}098 \approx \mathbf{9\%}$).
> **The base rate dominates**: there are 10,000 times more silent segments than wake-word segments, so even a small error rate on a huge population becomes a real challenge.

---

**What Is 9% Precision Costing Us?**

Every time the detector fires, the device *invokes the full speech model*. Invoking the full speech model can be expensive:

- Energy: to evaluate the full model or send the data to the cloud.
- Model: to evaluate the model in a datacenter.

Let $C$ be the cost (e.g., \$ or Joules) of invoking the full speech model. What is the expected cost per day for false alarms, keeping in mind that each segment of sound *is not independent*?

To answer this, we compute an **expectation**.

### Expectations

The **expectation of a random variable** $X$ is the weighted average with respect to a probability distribution $p(x)$:

$$\mathbb{E}[X] = \sum_x x\,p(x)$$

While expectation maps a random variable to a number, a conditional expectation is a function of the variable being conditioned on.

The **conditional expectation** of a random variable is a **weighted average** with respect to the **conditional distribution**:

$$\mathbb{E}[X \mid y] = \sum_x x\,p(x \mid y)$$

A function of a random variable is also a random variable: $Y = f(X)$.

The **expectation of a function** $f(X)$ is the weighted average with respect to $p(x)$:

$$\mathbb{E}[f] = \mathbb{E}[f(X)] = \sum_x f(x)\,p(x)$$

The expectation of a function of multiple variables is defined over the joint distribution:

$$\mathbb{E}[f(X, Y)] = \sum_{x, y} f(x, y)\,p(x, y)$$

> [!IMPORTANT] Linearity of Expectation
> For <u>any</u> two random variables $X$ and $Y$ (with **no assumptions** on $p(X, Y)$ — independence is not required!):
> $$\mathbb{E}[aX + bY + c] = a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] + c$$
>
> **Proof**:
> $$
> \begin{aligned}
> \mathbb{E}[aX + bY + c] &= \sum_x \sum_y (ax + by + c)\,p(x, y) \\
> &= a \sum_x x \sum_y p(x, y) + b \sum_y y \sum_x p(x, y) + c \sum_x \sum_y p(x, y) \\
> &= a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] + c
> \end{aligned}
> $$

### Variance

The **variance** of a random variable defines its **spread**:

$$\operatorname{Var}[X] = \mathbb{E}\big[(X - \mathbb{E}[X])^2\big]$$

Using linearity of expectation, we can rewrite the variance as:

$$\operatorname{Var}[X] = \mathbb{E}[X^2] - \mathbb{E}[X]^2$$

For an affine transformation $aX + b$:

$$
\begin{aligned}
\operatorname{Var}[aX + b] &= \mathbb{E}[(aX + b)^2] - \mathbb{E}[aX + b]^2 \\
&= \big(a^2 \mathbb{E}[X^2] + 2ab\,\mathbb{E}[X] + b^2\big) - \big(a^2 \mathbb{E}[X]^2 + 2ab\,\mathbb{E}[X] + b^2\big) \\
&= a^2\big(\mathbb{E}[X^2] - \mathbb{E}[X]^2\big) = a^2 \operatorname{Var}[X]
\end{aligned}
$$

**Covariance** defines the degree to which two random variables vary together:

$$\operatorname{Cov}[X, Y] = \mathbb{E}\big[(X - \mathbb{E}[X])(Y - \mathbb{E}[Y])\big] = \mathbb{E}[XY] - \mathbb{E}[X]\,\mathbb{E}[Y]$$

> [!QUESTION] What Is 9% Precision Costing Us?
> Let $C$ be the cost (e.g., \$ or Joules) of invoking the full speech model. What is the expected cost per day for false alarms?
> - Note: each segment of sound **is not independent** — linearity of expectation still applies!
>
> If each segment of sound is **1 second long**, there are $24 \times 60 \times 60 = 86{,}400$ segments in a day.
> Let $I_t$ be the indicator variable that segment $t$ is a **false alarm** ($Z = 0, Y = 1$).
>
> $$p(Z = 0, Y = 1) = p(Y = 1 \mid Z = 0)\,p(Z = 0) = 0.001 \times 0.9999 \approx 0.001$$
>
> $$\mathbb{E}[\text{Total Cost}] = \mathbb{E}\!\left[\sum_{t=1}^{86{,}400} C\,I_t\right] = C \sum_{t=1}^{86{,}400} \mathbb{E}[I_t] = C \sum_{t=1}^{86{,}400} p(Z = 0, Y = 1) \approx 86.4\,C$$

---

## Modeling Distributions

Many machine learning models attempt to model the (joint) **probability distribution** of the **data**.

- Instead of modeling *"Does this sound contain a wake word?"*, they model *"The probability that this sound is a wake word."*

There are <u>many ways</u> to model a (joint) probability distribution:

- Tabular representations
- Classic probability models
- Nonparametric models (histograms, KDE)
- Neural networks

> [!NOTE] Tabular Representations
> We already saw a **tabular representation** of a **joint distribution**:
>
> | $p_w(X = x_i, Y = y_j)$ | $y_1$ | $y_2$ |
> | --- | ---: | ---: |
> | **$x_1$** | $w_{1,1}$ (0.20) | $w_{1,2}$ (0.10) |
> | **$x_2$** | $w_{2,1}$ (0.10) | $w_{2,2}$ (0.10) |
> | **$x_3$** | $w_{3,1}$ (0.15) | $w_{3,2}$ (0.35) |
>
> Here $p_w$ is a **parametric probability model** and $w \in \mathbb{R}^{3 \times 2}$ satisfies:
> - **Non-negativity**: $\forall x_i, y_j: \; w_{i,j} \ge 0$
> - **Normalization**: $\sum_{i=1}^{L} \sum_{j=1}^{M} w_{i,j} = 1$
>
> For **discrete distributions**, the tabular representation is **complete** (can express any discrete joint distribution), but it is often **not efficient** (exponential in the number of variables).

> [!IMPORTANT] Continuous Random Variables
> For a **continuous random variable** $X$, we use a **probability density** $p(x)$:
> $$P(a \le X \le b) = \int_a^b p(x)\,dx$$
>
> Standard properties:
> - **Normalization**: $\int p(x)\,dx = 1$
> - **Non-negativity**: $p(x) \ge 0$
>
> A density **is not a probability**: $p(x)$ can be larger than $1$, and $P(X = x) = 0$ for any single point $x$.
>
> Previous rules transfer with sums replaced by integrals:
> - **Sum Rule**: $p(x) = \int p(x, y)\,dy$
> - **Product Rule**: $p(x, y) = p(y \mid x)\,p(x)$
> - **Expectation of a Function**: $\mathbb{E}[f(X)] = \int f(x)\,p(x)\,dx$

### Bernoulli Distribution

The distribution of a binary random variable $X \in \{0, 1\}$ defined by:

$$X \sim \operatorname{Bern}(\mu) \implies p(x \mid \mu) = \mu^x (1 - \mu)^{1 - x}$$

where the parameter satisfies $0 \le \mu \le 1$:

- $\mathbb{E}[X] = 0(1 - \mu) + 1\cdot\mu = \mu$
- $\operatorname{Var}[X] = \mathbb{E}[X^2] - \mathbb{E}[X]^2 = \mu - \mu^2 = \mu(1 - \mu)$

## Density Estimation and MLE

Density estimation is the process of trying to **infer the probability distribution $p(X)$** given observations (data) $\mathcal{D} = \{x_1, \dots, x_N\}$.

There are *infinitely many* density functions from which our data could have been sampled:

- It could be any function that assigns **non-zero probability** to the data.
- The choice of function family is a **modeling decision (inductive bias!)**.

Density estimation is a fundamental technique in machine learning and is part of most modern methods.

*(Follow-up section on Gaussian density estimation and full MLE derivations was originally recorded in handwritten GoodNotes and omitted from the Markdown export.)*
