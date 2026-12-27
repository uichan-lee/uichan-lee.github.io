---
title: "Reinforcement Learning for LLMs"
summary: "Post-training language models beyond imitation learning: RL objectives and verifier loops, RLHF and Bradley-Terry preference modeling, DPO, MDPs, full derivation of REINFORCE, causality and reward-to-go, baselines and variance reduction, Actor-Critic, PPO clipping, and GRPO."
date: "2026-11-12"
category: "ml-ds"
legacySlug: "cs-189-rl-for-llms"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 12 — Post-Training, Preferences & DPO"
      - "MDPs, Policy Gradients & REINFORCE"
      - "Baselines, Actor-Critic, PPO & GRPO"
lang: "en"
---

Pre-training learns next-token prediction at scale — capturing grammar, facts, code, and math — but only learns to *continue text*, not to follow instructions or hold a conversation. To turn a base model into a chat assistant, there are **two ways to post-train a model**:

1. **Demonstration (Imitation Learning / SFT)**: show *high-quality* example answers that steer the model's pre-trained knowledge to be helpful and human-aligned.
2. **Reinforcement Learning (RL)**: let the model attempt tasks on its own and reward successful attempts. *(Preference methods — RLHF and DPO — combine both by learning from comparisons.)*

> [!NOTE] Where Does SFT Data Come From?
> SFT datasets draw from four sources — **human-written** (contractors still write high-quality demonstrations today, e.g., InstructGPT ~13K), **distillation** (e.g., Vicuna 70K), **synthetic data augmentation** (using an LLM + prompts to enrich original data and fine-tune `LLM'`), and **rejection sampling** (filtering sampled responses through a verifier).
>
> Most open models mix all four. *Quality and diversity matter more than size.* Teaching domain knowledge happens mostly in *pre-training*, though models can also acquire or refine knowledge during *post-training* (including SFT).

---

## Reinforcement Learning: Learning from Reward

*Let the model try things* and **reward** it when it does what we want — just as you do not explain *"roll over"* to a dog; you reward it when it rolls over.

> [!IMPORTANT] Why Reinforcement Learning?
> Some goals are easy to *check* but hard to *demonstrate*:
> - A **math question**: check the final answer (e.g., `"17 × 3 = 51"` $\to$ checker returns $r = 1$).
> - A **code change**: run the unit tests.
>
> **Imitation Learning / SFT** requires *examples* of good behavior, while **RL** requires only a way to *score* behavior — letting the model discover **novel solutions** beyond human demonstrations (like AlphaGo defeating Lee Sedol).
>
> **The catch**: the model optimizes whatever actually earns the treat, so we must hope our reward truly reflects what we want.

### The RL Objective & Verifiable Reasoning

Given a prompt distribution $\mathcal{D}$, an LLM policy $\pi_{\mathbf{W}}$, prompt $\mathbf{x}$, response $\mathbf{y}$, and reward function $r(\mathbf{x}, \mathbf{y})$, we maximize expected reward (equivalently minimizing $L(\mathbf{W}) = -J(\mathbf{W})$):

$$
J(\mathbf{W}) = \mathbb{E}_{\mathbf{x}\sim\mathcal{D}}\,\mathbb{E}_{\mathbf{y}\sim\pi_{\mathbf{W}}(\cdot\mid\mathbf{x})}\!\left[r(\mathbf{x}, \mathbf{y})\right],
\qquad
\arg\min_{\mathbf{W}} \; -\mathbb{E}_{\mathbf{x}\sim\mathcal{D}}\,\mathbb{E}_{\mathbf{y}\sim\pi_{\mathbf{W}}(\cdot\mid\mathbf{x})}\!\left[r(\mathbf{x}, \mathbf{y})\right]
$$

With prompts $\mathbf{x}^{(b)} \sim \mathcal{D}$ and responses sampled from the policy $\mathbf{y}^{(b)} \sim \pi_{\mathbf{W}}(\cdot \mid \mathbf{x}^{(b)})$, the gradient over a batch of $B$ prompts is estimated by:

$$
\nabla_{\mathbf{W}} J(\mathbf{W}) \approx \frac{1}{B}\sum_{b=1}^{B} r\!\left(\mathbf{x}^{(b)}, \mathbf{y}^{(b)}\right) \sum_{t=1}^{T^{(b)}} \nabla_{\mathbf{W}} \ln \pi_{\mathbf{W}}\!\left(y_t^{(b)} \mid \mathbf{x}^{(b)}, \mathbf{y}_{<t}^{(b)}\right)
$$

This allows reusing the exact same optimization machinery (**SGD + Adam**) for RL.

With purely **rule-based rewards** (correct final answer + proper format), RL induces emergent chain-of-thought reasoning — **DeepSeek-R1-Zero** dramatically increased both AIME accuracy (surpassing human participants' ~38% baseline to ~77% `pass@1` and ~87% `cons@16`) and average response length (~500 to ~14,000+ tokens) simultaneously over 10,000 steps:

![[w12-deepseek-r1-zero-rl.webp|DeepSeek-R1-Zero AIME accuracy (pass@1 and cons@16 versus human baseline) and average response length growing together over 10,000 RL steps]]

---

### Learning from Preferences: RLHF & DPO

People find it easier to *compare* two answers (`Chat A > Chat B`) than to write the optimal one. In the **Bradley-Terry model**, a reward model $r_\phi(\mathbf{x}, \mathbf{y})$ scores candidate answers so that:

$$
p(\mathbf{y}_w \succ \mathbf{y}_l \mid \mathbf{x}) = \sigma\!\left(r_\phi(\mathbf{x}, \mathbf{y}_w) - r_\phi(\mathbf{x}, \mathbf{y}_l)\right)
$$

- Example prompt: *"Explain overfitting to a 10-year-old."* Preferred $\mathbf{y}_w$: *"Like memorizing last year's test answers..."*; dispreferred $\mathbf{y}_l$: *"High variance and low bias resulting in poor test set loss."*
- $r_\phi$ is trained via **maximum likelihood** (logistic regression on reward differences). Today, preference labels increasingly come from **LLM judges using rubrics** instead of human annotators.

**RLHF (Reinforcement Learning from Human Feedback)** trains a reward model $r_\phi$ on preference labels after SFT, then optimizes the LLM against $r_\phi$ using RL:

![[w12-rlhf-pipeline.webp|RLHF alignment pipeline: human preference labels feed SFT and a learned Reward Model, which scores outputs inside an RL optimization loop]]

RLHF improves robustness and safety behavior, though online RL with a learned reward model can be **unstable and difficult to train**.

**Direct Preference Optimization (DPO)** eliminates the separate reward model and online RL loop by recasting preference learning directly as MLE using an **implicit reward** regularized against a frozen reference policy $\pi_{\text{ref}}$:

$$
\hat{r}_\theta(x, y) = \beta \ln \frac{\pi_\theta(y \mid x)}{\pi_{\text{ref}}(y \mid x)},
\qquad
\mathcal{L}_{\text{DPO}} = -\mathbb{E}_{(x, y_w, y_l) \sim \mathcal{D}}\!\left[\ln \sigma\!\left(\hat{r}_\theta(x, y_w) - \hat{r}_\theta(x, y_l)\right)\right]
$$

![[w12-dpo-pipeline.webp|Direct Preference Optimization (DPO) pipeline bypassing an explicit reward model using implicit reward regularization against pi_ref]]

#### Summary: Three Post-Training Signals

Pre-training creates the *prior* encoding knowledge; post-training *elicits and shapes behavior*.

| Dimension | Demonstrations | Rewards | Preferences |
| --- | --- | --- | --- |
| **Signal** | A good answer to imitate | A score from a verifier | Which of two answers is better |
| **Method** | SFT (and LoRA) | RL (REINFORCE, PPO, GRPO) | RLHF (learned reward), DPO |
| **Learns** | Format and style of an assistant | Behaviors no one demonstrated | What people prefer |

---

### The Reinforcement Learning Problem & MDPs

Unlike imitation learning, RL operates under three distinct challenges:

1. **No labels, only scores**: we are never shown the right action(s), only how well things went.
2. **Delayed reward (credit assignment)**: a single score arrives after many token decisions (e.g., `"What is 7 + 16?"` $\to$ `2`, `3`, `<eos>` $\to$ checker $r = 1$).
3. **Data from the policy (exploration)**: the agent's interactions determine the data it observes.

![[w12-rl-loop.webp|The reinforcement learning agent-environment loop showing actions a_t, transitions to next state s_{t+1} or observation o_{t+1}, and rewards r_t]]

| Concept | LLM Answering a Question | Robot in a Grid World |
| --- | --- | --- |
| **State** | Prompt and tokens generated so far | Grid cell $(i, j)$ |
| **Action** | Next token (~100K choices) | `up`, `right`, `down`, `left` |
| **Transition** | Append chosen token (deterministic) | Slippery move (stochastic, e.g., $0.8$ intended, $0.1$ left/right) |
| **Reward** | Checker score at the end (sparse) | Step costs ($-0.04$, $-0.3$ mud), $+1$ goal / $-1$ pit |

#### Markov Decision Processes (MDPs)

An **MDP** separates what the *world* controls from what *we* control:

- **The world decides**: states $s \in \mathcal{S}$, actions $a \in \mathcal{A}$, initial distribution $p(s_0)$, transition dynamics $p(s_{t+1} \mid s_t, a_t)$, and reward $r_t = r(s_t, a_t)$ (often **sparse**: $0$ until terminal state $s_T$).
  - We assume the world follows $p(s_0)$ and $p(s_{t+1} \mid s_t, a_t)$, though we generally do **not** have access to them.
  - In real life, an agent often receives an *observation* $o_{t+1}$ rather than the full state (e.g., an LLM coding agent sees only stdout/test output).
- **We decide**: the **policy** $\pi_\theta(a \mid s)$, e.g., a tabular softmax policy $\pi_\theta(a \mid s) = \frac{\exp(\theta_{s,a})}{\sum_{a'}\exp(\theta_{s,a'})}$.
- **Markovian property**: the next state depends *only* on the current state and action, not on history.

Example tabular softmax policy from Grid World:

| State $(i, j)$ | Logits $(L, R, U, D)$ | Probabilities $\pi_\theta(a \mid s)$ $(L, R, U, D)$ |
| --- | :---: | :---: |
| $(3, 0)$ start | $(+0.30, -1.24, +1.94, -1.00)$ | $(0.15, 0.03, \mathbf{0.78}, 0.04)$ |
| $(2, 0)$ | $(-0.09, -1.72, +3.05, -1.24)$ | $(0.04, 0.01, \mathbf{0.94}, 0.01)$ |
| $(0, 0)$ | $(-0.47, +1.85, -0.44, -0.94)$ | $(0.08, \mathbf{0.79}, 0.08, 0.05)$ |
| $(2, 1)$ mud | $(+1.96, -0.52, -0.95, -0.49)$ | $(\mathbf{0.82}, 0.07, 0.04, 0.07)$ |

#### Trajectories, Returns & Objective

A **trajectory (rollout)** is $\tau = (s_0, a_0, r_0, s_1, a_1, r_1, \dots, s_T)$, with total return $R(\tau) = \sum_{t=0}^{T-1} r_t$ (or **discounted return** $R(\tau) = \sum_{t=0}^{\infty} \gamma^t r_t$ with $0 \le \gamma < 1$ for continuing tasks, guaranteeing $|R(\tau)| \le c/(1-\gamma)$; for terminating Grid World and LLM episodes we set $\gamma = 1$). Example Grid World rollouts: clean path $R(\tau) = +0.76$ (7 steps), mud path $+0.24$ (7 steps), pit path $-1.46$ (6 steps).

By the product rule, the trajectory probability separates policy from environment:

$$
p_\theta(\tau) = \underbrace{p(s_0)}_{\text{env}} \prod_{t=0}^{T-1} \underbrace{\pi_\theta(a_t \mid s_t)}_{\text{policy (depends on }\theta\text{)}} \underbrace{p(s_{t+1} \mid s_t, a_t)}_{\text{env}}
$$

Our objective is to maximize expected return:

$$
J(\theta) = \mathbb{E}_{\tau \sim p_\theta(\tau)}[R(\tau)] = \sum_{\tau \in \mathcal{T}} p_\theta(\tau) R(\tau) \approx \frac{1}{N}\sum_{i=1}^{N} R(\tau_i)
$$

*(Grid World: $J(\theta) \approx -2.6$ under uniform policy $\to \approx +0.45$ after 200 REINFORCE updates.)*

Two obstacles block naive gradient ascent on $J(\theta)$ for LLMs:
1. **The expectation depends on $\pi_\theta$ itself** ($\theta$ changes which responses get sampled).
2. **The reward is a black box** (we cannot differentiate through a unit-test runner or checker).

---

### REINFORCE (Policy Gradient)

Differentiating directly yields $\nabla_\theta J(\theta) = \sum_{\tau \in \mathcal{T}} R(\tau)\,\nabla_\theta p_\theta(\tau)$. This sum over all trajectories is intractable to compute, and we **cannot** naively approximate it by sampling $\tau_n \sim p_\theta$:

> [!IMPORTANT] Key Insight — Why We Need the Log-Derivative Trick
> Since trajectories are already sampled according to $p_\theta(\tau)$, their sampling frequencies implicitly account for the probability weights:
>
> $$
> \frac{1}{N}\sum_{n=1}^{N} f(\tau_n) \approx \mathbb{E}_{\tau \sim p_\theta}[f(\tau)] = \sum_\tau p_\theta(\tau) f(\tau)
> $$
>
> Directly averaging $R(\tau)\,\nabla_\theta p_\theta(\tau)$ therefore introduces an extra factor of $p_\theta(\tau)$. We apply the **log-derivative trick** to obtain a valid Monte Carlo estimator of the policy gradient.

#### Log-Derivative Trick & Environment Cancellation

From $\nabla_\theta \ln p_\theta(\tau) = \frac{1}{p_\theta(\tau)}\nabla_\theta p_\theta(\tau)$, we rewrite:

$$
\nabla_\theta p_\theta(\tau) = p_\theta(\tau)\,\nabla_\theta \ln p_\theta(\tau)
$$

Substituting into $\nabla_\theta J(\theta)$ restores an expectation over $p_\theta$:

$$
\nabla_\theta J(\theta) = \sum_{\tau \in \mathcal{T}} R(\tau)\,p_\theta(\tau)\,\nabla_\theta \ln p_\theta(\tau)
= \mathbb{E}_{\tau \sim p_\theta}\!\left[R(\tau)\,\nabla_\theta \ln p_\theta(\tau)\right]
\approx \frac{1}{N}\sum_{n=1}^{N} R(\tau_n)\,\nabla_\theta \ln p_\theta(\tau_n)
$$

Taking the log of $p_\theta(\tau)$ turns the product into a sum, and **all environment terms vanish** upon taking $\nabla_\theta$:

$$
\ln p_\theta(\tau) = \ln p(s_0) + \sum_{t=0}^{T-1} \ln \pi_\theta(a_t \mid s_t) + \sum_{t=0}^{T-1} \ln p(s_{t+1} \mid s_t, a_t)
\implies
\nabla_\theta \ln p_\theta(\tau) = \sum_{t=0}^{T-1} \nabla_\theta \ln \pi_\theta(a_t \mid s_t)
$$

We never need to know or model $p(s_0)$ or $p(s_{t+1} \mid s_t, a_t)$.

#### The REINFORCE Algorithm (Williams, 1992)

$$
\nabla_\theta J(\theta) = \mathbb{E}_{\tau \sim p_\theta}\!\left[R(\tau)\sum_{t=0}^{T-1} \nabla_\theta \ln \pi_\theta(a_t \mid s_t)\right]
\approx \widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N} R(\tau_n)\sum_{t=0}^{T-1} \nabla_\theta \ln \pi_\theta(a_{n,t} \mid s_{n,t})
$$

1. **Sample** $N$ trajectories by running $\pi_\theta$.
2. **Estimate** the gradient $\widehat{\nabla_\theta J(\theta)}$.
3. **Update** $\theta \leftarrow \theta + \alpha\,\widehat{\nabla_\theta J(\theta)}$, and repeat.

High-return trajectories become *more likely*; low-return trajectories become *less likely*.

#### Connection to SFT (0/1 Rewards)

For an LLM with binary verifier rewards ($K$ right answers with $r_n = 1$, remaining $r_n = 0$):

$$
\widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N} r_n\,\nabla_\theta \ln \pi_\theta(\mathbf{y}_n \mid \mathbf{x}_n)
= \frac{K}{N} \cdot \frac{1}{K}\sum_{n:\, r_n = 1} \nabla_\theta \ln \pi_\theta(\mathbf{y}_n \mid \mathbf{x}_n)
$$

Each 0/1 REINFORCE step equals an **SFT gradient step on the batch's successes**, scaled by batch accuracy $K/N$. Two critical differences remain:

- **On-policy**: successes are *re-sampled from the current model* every step (SFT takes multiple steps over a fixed dataset).
- **Wrong answers get weight $0$**: nothing pushes failed trajectories down directly until we introduce baselines.

```python
# x: prompt tokens (B x P), y: sampled responses (B x L), reward: (B,)
logits = model(torch.cat([x, y], 1)).logits[:, x.shape[1]-1:-1]  # predicts y
logp = logits.log_softmax(-1).gather(-1, y[..., None]).sum((1, 2))  # ln pi(y|x)
loss = -(reward * logp).mean()  # minimizing -obj = gradient ascent on J
loss.backward()
optimizer.step()
optimizer.zero_grad()
```

---

### Credit Assignment, Causality & Reward-to-Go

REINFORCE multiplies **every** action in a trajectory by the entire return $R(\tau)$:

![[w12-credit-assignment.webp|Grid World credit assignment issue: the identical final step into the goal at t=5 receives weight +0.76 on the clean path versus +0.24 on the mud path]]

Splitting the trajectory at step $t$ into past $\tau_{<t}$ and future $\tau_{\ge t}$ gives $R(\tau) = R(\tau_{<t}) + R(\tau_{\ge t})$. By **causality**, action $a_t$ cannot alter past rewards $R(\tau_{<t})$ — and mathematically, the past term has **zero expectation**:

1. **Zero-mean score lemma**:
   $$
   \mathbb{E}_{a \sim \pi_\theta(\cdot \mid s)}\!\left[\nabla_\theta \ln \pi_\theta(a \mid s)\right]
   = \sum_a \pi_\theta(a \mid s)\frac{\nabla_\theta \pi_\theta(a \mid s)}{\pi_\theta(a \mid s)}
   = \nabla_\theta \sum_a \pi_\theta(a \mid s) = \nabla_\theta 1 = 0
   $$
2. **Law of iterated expectations**:
   $$
   \mathbb{E}_{\tau \sim p_\theta}\!\left[R(\tau_{<t})\,\nabla_\theta \ln \pi_\theta(a_t \mid s_t)\right]
   = \mathbb{E}_{\tau_{<t}, s_t}\!\left[R(\tau_{<t})\,\underbrace{\mathbb{E}_{a_t \sim \pi_\theta(\cdot \mid s_t)}\!\left[\nabla_\theta \ln \pi_\theta(a_t \mid s_t)\right]}_{=\,0}\right] = 0
   $$

Dropping the past terms yields **REINFORCE with Reward-to-Go** (same expectation, lower variance):

$$
\widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N}\sum_{t=0}^{T-1} R(\tau_{n,\ge t})\,\nabla_\theta \ln \pi_\theta(a_{n,t} \mid s_{n,t}),
\qquad
R(\tau_{n,\ge t}) = \sum_{t'=t}^{T-1} r_{n,t'}
$$

Example along the mud path (now step $t = 5$ into the goal receives $+0.96$ just like on the clean path):

| Step $t$ | $0$ | $1$ | $2$ (mud) | $3$ (mud) | $4$ | $5$ (to goal) | $6$ (exit) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Reward $r_t$ | $-0.04$ | $-0.04$ | $-0.30$ | $-0.30$ | $-0.04$ | $-0.04$ | $+1.00$ |
| Reward-to-go $R(\tau_{\ge t})$ | $+0.24$ | **$+0.28$** | $+0.32$ | $+0.62$ | $+0.92$ | **$+0.96$** | $+1.00$ |

Each action now has its own weight — yet stepping *into* the mud ($t = 1$) still gets positive weight $+0.28$!

---

### Baselines, Value Functions & Advantages

Write $g(\tau) = \nabla_\theta \ln p_\theta(\tau)$. REINFORCE is **unbiased**:

$$
\mathbb{E}\!\left[\widehat{\nabla_\theta J(\theta)}\right]
= \frac{1}{N}\sum_{n=1}^{N} \mathbb{E}_{\tau_n \sim p_\theta}[R(\tau_n) g(\tau_n)]
= \mathbb{E}_{\tau \sim p_\theta}[R(\tau) g(\tau)] = \nabla_\theta J(\theta)
$$

However, for a scalar parameter $\theta$, the estimator's **variance** is:

$$
\operatorname{Var}\!\left[\widehat{\nabla_\theta J(\theta)}\right]
= \frac{1}{N}\left(\mathbb{E}_{\tau \sim p_\theta}\!\left[R(\tau)^2 g(\tau)^2\right] - \left(\nabla_\theta J(\theta)\right)^2\right)
$$

Shifting every return by a constant $c$ leaves the mean unchanged (since $\mathbb{E}[g(\tau)] = 0$), but inflates the variance as $c^2$. Conversely, subtracting a constant **baseline** $b$ (independent of $\tau$) keeps the estimator unbiased while cutting variance:

$$
\widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N} (R(\tau_n) - b)\,g(\tau_n)
$$

Setting $\frac{\partial}{\partial b}\operatorname{Var}[\widehat{\nabla_\theta J(\theta)}] = 0$ gives the variance-minimizing baseline:

$$
b^\star = \frac{\mathbb{E}_{\tau \sim p_\theta}\!\left[R(\tau)\,g(\tau)^2\right]}{\mathbb{E}_{\tau \sim p_\theta}\!\left[g(\tau)^2\right]}
$$

In practice, the **average return** is easy to estimate and removes dependence on the raw magnitude of rewards.

#### Two-Answer Variance Example

One prompt with two equally likely answers ($p = 0.5$ each), score $g(\tau) = +0.5$ (right) or $-0.5$ (wrong), so $g(\tau)^2 = 0.25$ and $\operatorname{Var} = 0.25\,\mathbb{E}[(R(\tau) - b)^2] - 0.25^2$:

| Rewards & Baseline | Right: $(R - b)\cdot 0.5$ | Wrong: $(R - b)\cdot(-0.5)$ | Mean | Variance |
| --- | :---: | :---: | :---: | :---: |
| Rewards $1$ and $0$, $b = 0$ | $+0.50$ | $0$ | $0.25$ | $0.06$ |
| Rewards $6$ and $5$, $b = 0$ | $+3.00$ | $-2.50$ | $0.25$ | $7.56$ |
| Rewards $6$ and $5$, $b = 5.5$ | $+0.25$ | $+0.25$ | $0.25$ | **$0$** |

#### State-Dependent Baselines, $V^\pi$, $Q^\pi$, and Advantage $A^\pi$

With reward-to-go, the baseline $b(s_t)$ may depend on state $s_t$ (just not on action $a_t$) and remains unbiased. The natural choice is the **value function** — the expected reward-to-go from state $s_t$ under policy $\pi$:

$$
V^\pi(s_t) = \mathbb{E}_\pi\!\left[R(\tau_{\ge t}) \mid s_t\right]
$$

![[w12-variance-reduction.webp|Bar chart showing policy gradient estimator variance dropping from 21.1 (whole return) to 11.7 (reward-to-go) to 9.8 (reward-to-go minus value baseline) on Grid World]]

Exact $V^\pi(s)$ values for the partly trained Grid World policy (30 updates):

| Row $\backslash$ Col | $0$ | $1$ | $2$ | $3$ |
| --- | :---: | :---: | :---: | :---: |
| **0 (top)** | $+0.30$ | $+0.49$ | $+0.64$ | $+1.00$ (goal) |
| **1** | $+0.18$ | *wall* | $-0.22$ | $-1.00$ (pit) |
| **2** | $-0.04$ | $-0.69$ (mud) | $-0.93$ (mud) | $-1.04$ |
| **3 (bottom)** | $-0.32$ (start) | $-0.53$ | $-0.85$ | $-1.03$ |

The weight $R(\tau_{\ge t}) - V^\pi(s_t)$ is positive when the trajectory performed better than expected from $s_t$, and negative when worse. Defining the **Q-function** and **advantage function**:

$$
Q^\pi(s_t, a_t) = \mathbb{E}_\pi\!\left[R(\tau_{\ge t}) \mid s_t, a_t\right],
\qquad
A^\pi(s_t, a_t) = Q^\pi(s_t, a_t) - V^\pi(s_t)
$$

$R(\tau_{\ge t}) - V^\pi(s_t)$ is a one-sample estimate of $A^\pi(s_t, a_t)$. Returning to the mud example: stepping into the mud had positive reward-to-go ($+0.28$), so reward-to-go pushed it *up*; its true advantage is **$-0.56$**, so subtracting the baseline correctly pushes it *down*.

---

### Actor-Critic

The one-sample advantage estimate $R(\tau_{\ge t}) - V^\pi(s_t)$ still has high variance because $R(\tau_{\ge t})$ sums randomness from every future step. Rewriting $Q^\pi(s_t, a_t) = \mathbb{E}[r_t + V^\pi(s_{t+1}) \mid s_t, a_t]$ and learning a **critic** value network $V_\phi(s)$ alongside the **actor** policy $\pi_\theta(a \mid s)$ yields the temporal-difference advantage estimate:

$$
\hat{A}_t = r_t + V_\phi(s_{t+1}) - V_\phi(s_t)
$$

- **Trade-off**: lower variance, but introduces bias when the critic $V_\phi$ is inaccurate.
- **Critic loss** (fit by regression to observed reward-to-go on sampled trajectories):

$$
\mathcal{L}(\phi) = \frac{1}{2}\sum_{n,t} \left(V_\phi(s_{n,t}) - R(\tau_{n,\ge t})\right)^2
$$

- $V^\pi$ is a **moving target** that shifts every policy update, so $V_\phi$ must be updated on every batch alongside $\pi_\theta$. The critic is typically comparable in size to the policy (and may share backbone layers).

#### The Actor-Critic Algorithm

1. **Sample** a batch of $N$ trajectories from $\pi_\theta$.
2. **Update the critic**: take a gradient step on $\mathcal{L}(\phi)$.
3. **Estimate** advantages $\hat{A}_{n,t} = r_{n,t} + V_\phi(s_{n,t+1}) - V_\phi(s_{n,t})$ and policy gradient $\widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N}\sum_{t=0}^{T-1} \hat{A}_{n,t}\,\nabla_\theta \ln \pi_\theta(a_{n,t} \mid s_{n,t})$.
4. **Update the policy**: $\theta \leftarrow \theta + \alpha\,\widehat{\nabla_\theta J(\theta)}$, discard the batch, and repeat.

#### Two Problems with Actor-Critic for LLMs

1. **Sampling is expensive**: each full LLM rollout is used for a single gradient step and then discarded. $\to$ Solved by **PPO** (sample reuse + clipping).
2. **The critic is expensive**: maintaining a second network as large as the LLM doubles memory and training cost. $\to$ Solved by **GRPO** (group-average baseline).

---

### Proximal Policy Optimization (PPO)

To take $K$ gradient steps (commonly 3 to 15 passes) per sampled batch, we correct for the mismatch between the sampling policy $\pi_{\text{old}}$ and the updated policy $\pi_\theta$ using **importance sampling**:

$$
\mathbb{E}_{a \sim \pi_\theta}[f(a)] = \sum_a \pi_{\text{old}}(a)\,\frac{\pi_\theta(a)}{\pi_{\text{old}}(a)}\,f(a) = \mathbb{E}_{a \sim \pi_{\text{old}}}[\rho(a) f(a)],
\qquad
\rho_{n,t} = \frac{\pi_\theta(a_{n,t} \mid s_{n,t})}{\pi_{\text{old}}(a_{n,t} \mid s_{n,t})}
$$

At step 1, $\rho_{n,t} = 1$; subsequent steps are slightly **off-policy**, using:

$$
\widehat{\nabla_\theta J(\theta)} = \frac{1}{N}\sum_{n=1}^{N}\sum_{t=0}^{T-1} \rho_{n,t}\,\hat{A}_{n,t}\,\nabla_\theta \ln \pi_\theta(a_{n,t} \mid s_{n,t})
$$

Far from $\pi_{\text{old}}$, ratios grow large and gradient variance spikes. **PPO** keeps $\pi_\theta$ close to $\pi_{\text{old}}$ by **clipping the probability ratio** outside $[1 - \epsilon, 1 + \epsilon]$ (typically $\epsilon = 0.2$):

- A **good action** ($\hat{A}_t > 0$) is pushed up only until $\rho_t > 1 + \epsilon$ (zero gradient beyond).
- A **bad action** ($\hat{A}_t < 0$) is pushed down only until $\rho_t < 1 - \epsilon$ (zero gradient below).

![[w12-ppo-clipping.webp|PPO clipped surrogate objective plotted against importance ratio rho for positive advantage (capped at 1 + epsilon) and negative advantage (floored at 1 - epsilon)]]

In short: **PPO = Actor-Critic + sample reuse + ratio clipping.**

---

### Group Relative Policy Optimization (GRPO)

**GRPO** eliminates the critic network entirely by sampling a *group* of $G$ responses to the **same prompt** and standardizing each response's reward against its group:

$$
A_i = \frac{r_i - \operatorname{mean}(r_1, \dots, r_G)}{\operatorname{std}(r_1, \dots, r_G)}
$$

- The **group mean** estimates the value of the prompt under the current policy.
- Dividing by the **group standard deviation** puts all prompts on the same gradient scale *(making the advantage estimator biased, though practical)*.
- GRPO then combines this group-relative advantage with **PPO's sample reuse and clipping**.

#### When the Group Agrees (Zero-Gradient Prompts)

If all $G$ sampled answers for a prompt are right or all are wrong, every advantage is $0$ and the prompt contributes **no learning signal**. If a model solves a prompt with probability $p$, this happens with probability:

$$
P(\text{all right or all wrong}) = p^G + (1 - p)^G
$$

![[w12-grpo-zero-gradient.webp|Probability of zero learning signal p^G + (1-p)^G versus prompt accuracy p for group sizes G=4, 8, and 16]]

For $G = 8$, a prompt with accuracy $p = 5\%$ yields zero gradient $66\%$ of the time ($p = 20\% \to 17\%$; $p = 50\% \to 1\%$; $p = 90\% \to 43\%$). Prompts that are too easy or too hard teach nothing, so practical GRPO systems **filter prompts by difficulty** and progressively advance to harder prompts as the model improves.
