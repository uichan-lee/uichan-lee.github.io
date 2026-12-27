---
title: "ML Foundations & Problem Lifecycle"
summary: "An introduction to machine learning as function approximation and optimization, covering supervised, unsupervised, and reinforcement learning settings, the ML lifecycle, feature and model selection, generalization, and train/validation/test splits."
date: "2026-09-01"
category: "ml-ds"
legacySlug: "cs-189-ml-foundations"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 1: ML Foundations & Problem Lifecycle"
lang: "en"
---

## What is Machine Learning (ML)?

> Software systems that improve (learn) through data.

<u>Classic Examples</u>: Spam mail classifier, face detection

- Use examples (data) to teach (fit) a model
- Use the model to make decisions

### What is Artificial Intelligence (AI)?

> Artificial Intelligence (AI) refers to the capability of computational systems to perform tasks typically associated with human intelligence, such as learning, reasoning, problem-solving, perception, and decision-making.
> — *Wikipedia (2025)*

- The primary technology behind modern AI is Machine Learning (ML).
- Artificial Intelligence Is the Goal. Machine Learning Is the Method.

![[w1-ml-optimization.webp|Machine Learning as an Optimization Problem diagram]]

Formally, ML frames function approximation as finding model parameters $w$ for a function $h_w: X \to Y$ that minimize expected loss:

$$\arg\min_w \; \mathbb{E}_X\big[\mathbf{Loss}(h_w(X))\big]$$

> [!NOTE] Learning Settings
> - Supervised (Demonstration): $\{(X, Y)\}$
> - Unsupervised: $\{X\}$
> - Reinforcement (Reward): $X, \text{reward}(\cdot)$

### Supervised Learning

Trying to learn a relationship between observed $\{(X, Y)\}$ pairs.

| Paradigm | Task Example | Input $X$ | Output $Y$ |
| --- | --- | --- | --- |
| Classification | Image Labeling (e.g., Hotdog / Not hotdog) | Image | $\{\text{Hot Dog}, \dots\}$ |
| Classification | ChatGPT / Language Modeling | Prompt | Next Word |
| Regression | Stock Prediction | History | Next Value |
| Regression | Image and Video Generation (Diffusion) | Prompt + Noise | Pixel Values |

### Unsupervised Learning

Trying to model the data in the absence of explicit labels. Used for **visualization** and as a step in **other ML tasks** (clustering, density estimation, and dimensionality reduction).

![[w1-unsupervised-examples.webp|Clustering and density estimation alongside dimensionality reduction]]

### Reinforcement Learning

Learning from *reward signals*, often with complex *multi-step* (discrete or continuous) **action** sequences.

| Application | Action | Reward |
| --- | --- | --- |
| AlphaGo (Google DeepMind) | Next move | Win / Lose |
| Robot Control (e.g., PR2 towel folding) | Change in joint angles | Fold quality |
| ChatGPT / LLM Post-Training | Next token | Answer quality |

---

## The ML Process (Lifecycle)

![[w1-ml-lifecycle.webp|The four stages of the ML Lifecycle]]

- **Learning Problem**
  - Framing the real-world question into something an ML model can answer.
    - What do I want to predict?
    - How would I evaluate success? What loss should I use?
    - What data do I have? Feature engineering? Training/Test split?
- **Model Design**
  - Choose and design an appropriate model.
    - Feature engineering
    - Model family / Architecture
    - Hypothesis space
    - Inductive biases / Assumptions[^1]
- **Optimization**
  - Adjusting the model's parameters to minimize error using optimization algorithms.
    - Define a loss
    - Choose an optimization method (gradient descent, etc.)
    - Manage regularization and overfitting
- **Predict & Evaluate**
  - Test how well the model performs.
  - Evaluate predictions based on evaluation metrics.

### Different Learning Problem Setups

- **Supervised Learning**: Trying to **learn a relationship** between **observed $\{(X, Y)\}$ pairs**.
  - e.g., Classification (image labeling, LLMs), Regression (stock prediction, image and video generation, etc.)
  - Viewing ML as **learned function approximation**, we learn the model parameters $w$ of $h_w(X) \approx Y$ from data or interaction with the world.
  - Viewing ML as an **optimization problem**, our goal is:
    $$\arg\min_w \; \mathbb{E}_X\big[\mathbf{Loss}(h_w(X))\big]$$
    - $\text{Loss}(h_w(X))$ is high when predictions are bad, low when predictions are good.
  - In **Linear Regression**, we approximate the relationship between $X$ and $Y$ as a linear function.
  - We obtain the parameters of our linear regression model by <u>minimizing our loss function</u>.
  - **Problem**: collecting labeled data is labor-intensive, making it challenging to scale + humans aren't very good / consistent when labeling data.
    - **Self-supervised learning** constructs labels from data <u>without requiring explicit labeling</u>.
      - $\to$ This enables more <u>scalable</u> + <u>robust</u> learning.

- **Unsupervised Learning**: Trying to **model the data** in the **absence** of **explicit labels**.
  - e.g., Clustering & Density Estimation, Dimensionality Reduction
- **Reinforcement Learning**: Learning from **reward signals**, often with complex **multi-step** (discrete or continuous) **action** sequences.
  - e.g., Google DeepMind (AlphaGo), Robot Control, LLMs

---

## Feature / Model Selection

- Which **features** do we use?
  - **Features** are the inputs provided to our model.
  - **Feature engineering** is computing new features from existing features.
  - In *classic ML*, features are manually designed. In *Deep Learning*, features are **learned from data**.
  - Using non-linear features such as $(x, x^2)$ lets a linear model capture nonlinear relationships!

![[w1-nonlinear-features.webp|Linear regression on (x) versus non-linear features (x, x squared)]]

  - More features = More expressive power
- Which **model** do we use?
  - A **model family** is the set of functions you allow (e.g., linear models, polynomial models, neural networks).

![[w1-model-families.webp|Comparison of a line (2 parameters), degree-4 polynomial (5 parameters), and small neural network (4,353 parameters)]]

  - Other model families: multi-layer perceptrons, convolutional neural networks, decision trees, etc.

---

## Optimization

> Goal: Find $w^*$ that minimizes training loss: $\arg\min_w \; \mathbb{E}_X\big[\mathbf{Loss}(h_w(X))\big]$.

> [!INFO] Closed-form Solution vs Iterative Optimization
> For **linear regression** with **Mean Squared Error** loss, we have a formula for the optimal solution:
> $$w^* = (X^T X)^{-1} X^T Y$$
>
> For most machine learning models, there is no formula to obtain the model parameters that minimize the loss. In these cases, we must use an algorithm that **iteratively improves** the model's parameters (e.g., Gradient Descent).

---

## Generalization

We want our model to generalize, meaning that it does as well on unseen data as it does on the data that it has been trained on.

**Generalization** is how well the fitted model does on data it has never seen.

![[w1-underfitting-overfitting.webp|Underfitting (K=1), appropriate model (K=2), and overfitting (K=10) from Torralba, Isola & Freeman (2024)]]

- **Underfitting** ($K = 1$): high error on train set, high error on test set — the model lacks the expressive power to capture the true relationship in the data.
- **Appropriate model** ($K = 2$): low error on train set, low error on test set.
- **Overfitting** ($K = 10$): *lowest* error on train set, high error on test set — the model has too much expressive power and fits to noise in the dataset.

### Train / Validation / Test Splits

To understand how well our model **generalizes** to unseen data, we split up our dataset into chunks that we don't train on.

| Split | Typical Share | Purpose |
| --- | --- | --- |
| **Train** | 60% | Used to fit our model. |
| **Validation** | 20% | Used to compare candidate models (and tune hyperparameters). |
| **Test** | 20% | Used once to evaluate our final model. |

[^1]: The set of assumptions an algorithm makes to predict outputs for new, unseen data based on limited training examples. Without it, a model cannot generalize because infinite logical rules or functions can fit the exact same training points.
