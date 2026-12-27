---
title: "Clustering, Decision Trees & Ensemble Methods"
summary: "K-Means and silhouette scoring, decision tree impurity and overfitting, and bagging, Random Forests, boosting, and ensemble regression."
date: "2026-10-15"
category: "ml-ds"
legacySlug: "data-144-trees-clustering-ensembles"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
sources:
  - course: "DATA 144"
    term: "Fall 2026"
    chapters:
      - "Week 3: K-Means & Silhouette Scores"
      - "Week 4: Decision Trees"
      - "Week 7: Bagging, Random Forests & Boosting"
  - course: "Self-Study ML"
    chapters:
      - "Types of Ensemble Regression"
lang: "en"
---
## K-Means, Clustering Quality, and Silhouette Scores

## Clustering

![[Pasted image 20260909154736.png|575]]

The hypothesis behind clustering is: *"there is a set $(K)$ of generating distributions from which the data were created"*


> [!important]- Clustering Demo (Python, `sklearn`)
> Import libraries:
> ```python
> import numpy as np
> from sklearn.cluster import KMeans
> from matplotlib import pyplot as plt
> np.random.seed(118)
> ```
>
> Set the parameters of two *Gaussian Distribution*, $\mu$ and $\sigma$:
> ```python
> dist1_x_mu=1
> dist1_x_sig=0.2
> dist1_y_mu=0.3
> dist1_y_sig=0.2
>
> dist2_x_mu=0.5
> dist2_x_sig=0.25
> dist2_y_mu=1
> dist2_y_sig=0.25
> ```
> - $X_1 \sim \mathcal{N}(1, 0.2^2)$
> - $Y_1 \sim \mathcal{N}(0.3, 0.2^2)$
> - $\boldsymbol{\mu}_1 = (1, 0.3)$
>
> - $X_2 \sim \mathcal{N}(0.5, 0.25^2)$
> - $Y_2 \sim \mathcal{N}(1, 0.25^2)$
> - $\boldsymbol{\mu}_2 = (0.5, 1)$
>
> ```python
> # Generate 50 random datapoints from the distribution
> d1x = np.random.normal(dist1_x_mu, dist1_x_sig, 50)
> d1y = np.random.normal(dist1_y_mu, dist1_y_sig, 50)
> d2x = np.random.normal(dist2_x_mu, dist2_x_sig, 50)
> d2y = np.random.normal(dist2_y_mu, dist2_y_sig, 50)
>
> # d1xy and d2xy are (2, 50) array
> d1xy = np.array([d1x, d1y])
> d2xy = np.array([d2x, d2y])
>
> # np.stack stacks d1xy and d2xy horizontally
> #  dxy.shape = (2, 100)
> ## dxy = d1xy
> ##       d2xy
> dxy = np.hstack((d1xy, d2xy))
>
> # run KMeans imported from `sklearn.cluster`
> #  fitted using `dxy.T` because KMeans require (instance, feature) format
> #  since dxy is in (feature, instance) format, we transpose before fitting.
> kmeans = KMeans(n_clusters=2, random_state=0).fit(dxy.T)
>
> # save data (labels, center of clusters)
> labels = kmeans.labels_
> centers = kmeans.cluster_centers_
> ```
>
> Plot <u>Distribution 1</u>
> ```python
> fig = plt.figure(figsize=(14, 12))
> ax = fig.add_subplot(111)
> ax.set_xlim(min(dxy[0]) - .1, max(dxy[0]) + .1)
> ax.set_ylim(min(dxy[1]) - .1, max(dxy[1]) + .1)
> ax.tick_params(axis='both', which='major', labelsize=16)
> # Normal Distribution 1
> print('Distribution 1')
> ax.scatter(dist1_x_mu, dist1_y_mu, s=3000, facecolors='none', edgecolors='b')
> ax.scatter(d1xy[0], d1xy[1], c='b');
> ```
> ![[Pasted image 20260910152305.png|466]]
>
> Plot <u>Distribution 2</u> together
> ```python
> fig = plt.figure(figsize=(14, 12))
> ax = fig.add_subplot(111)
> ax.set_xlim(min(dxy[0]) - .1, max(dxy[0]) + .1)
> ax.set_ylim(min(dxy[1]) - .1, max(dxy[1]) + .1)
> ax.tick_params(axis='both', which='major', labelsize=16)
> # Normal Distribution 1
> ax.scatter(dist1_x_mu, dist1_y_mu, s=3000, facecolors='none', edgecolors='b')
> ax.scatter(d1xy[0], d1xy[1], c='b')
> # Normal Distribution 2
> print('Distribution 2')
> ax.scatter(dist2_x_mu, dist2_y_mu, s=3000, facecolors='none', edgecolors='r')
> ax.scatter(d2xy[0], d2xy[1], c='r');
> ```
> ![[Pasted image 20260910152513.png|582]]
>
> KMeans centers
> ```python
> fig = plt.figure(figsize=(14, 12))
> ax = fig.add_subplot(111)
> ax.set_xlim(min(dxy[0]) - .1, max(dxy[0]) + .1)
> ax.set_ylim(min(dxy[1]) - .1, max(dxy[1]) + .1)
> ax.tick_params(axis='both', which='major', labelsize=16)
> # Normal Distribution 1
> ax.scatter(dist1_x_mu, dist1_y_mu, s=3000, facecolors='none', edgecolors='b')
> ax.scatter(d1xy[0], d1xy[1], c='b')
> # Normal Distribution 2
> ax.scatter(dist2_x_mu, dist2_y_mu, s=3000, facecolors='none', edgecolors='r')
> ax.scatter(d2xy[0], d2xy[1], c='r')
> # KMeans Centers
> print('Kmeans centers')
> ax.scatter(centers[0][0], centers[0][1], s=500, c='r')
> ax.scatter(centers[1][0], centers[1][1], s=500, c='b');
> ```
> ![[Pasted image 20260910152554.png|589]]
>
> with KMeans Results:
> ```python
> fig = plt.figure(figsize=(14, 12))
> ax = fig.add_subplot(111)
> ax.set_xlim(min(dxy[0]) - .1, max(dxy[0]) + .1)
> ax.set_ylim(min(dxy[1]) - .1, max(dxy[1]) + .1)
> ax.tick_params(axis='both', which='major', labelsize=16)
> # Normal Distribution 1
> ax.scatter(dist1_x_mu, dist1_y_mu, s=3000, facecolors='none', edgecolors='b')
> ax.scatter(d1xy[0], d1xy[1], c='b')
> # Normal Distribution 2
> ax.scatter(dist2_x_mu, dist2_y_mu, s=3000, facecolors='none', edgecolors='r')
> ax.scatter(d2xy[0], d2xy[1], c='r')
> # KMeans Centers
> ax.scatter(centers[0][0], centers[0][1], s=500, c='r')
> ax.scatter(centers[1][0], centers[1][1], s=500, c='b')
> # KMeans results
> print('Kmeans results')
> label_colors = ['b' if label == 0  else 'r' for label in labels]
> ax.scatter(dxy[0], dxy[1], s=150, facecolors='none', edgecolors=label_colors);
> ```
> ![[Pasted image 20260910152631.png|592]]
>

- Classification:
	- grouping data points with respect to a <u>target</u> (labels are fixed)
	- transformations of the data points are searched for
- Clustering
	- ideally, captures generating distributions (i.e., Labels)
	- practically, is an exploration of the structure of your dataset
	- data points are fixed
	- cluster centers are searched for

The cluster labels may be:
1. An existing feature including in the clustering
	- when some specific features can strongly explain the clustering rule
2. An existing feature not included in the clustering (i.e. target)
	- Iris species matching clustering. `species` feature is available, but withheld from clustering and used afterward for evaluation.
3. A latent attribute you don't have direct access to
	- clothes size clustering. No "answer" exists for clothe sizes.


---
### Types of Clustering Methods

- **Partitioning**
	- ![[Pasted image 20260910153913.png|574]]
	- K-Means is partitioning
- **Density-based clustering**
	- ![[Pasted image 20260910154008.png|576]]
	- cluster based on the generating distribution
	- also used in Computer Vision, to cluster an element in an image based on density.
- **Hierarchical**
	- ![[Pasted image 20260910154315.png|195]]
	- clustering when a cluster belongs to a higher order clusters.

> [!NOTE] Formal Definition of Clustering
> $D$ is a dataset containing $n$ data points which can be represented in euclidean space.
>
> Partitioning distributes data points in $D$ into $K$ clusters. $C_1, \dots, C_k$
> such that $C_i \subset D$ and $C_i \cap C_j = \emptyset$ for $1 \le j \le K, j \ne i$

- Assume your dataset $D$ is fixed
- Degrees of freedom are
	- choosing how many clusters there will be
	- choosing which data point belongs to which cluster

---

### Intrinsic Measures of the Goodness of a Clustering

![[Pasted image 20260910154737.png]]

Belief: Better cluster has <u>lower SSE </u>
→ "Then try every possible clustering, and take the lowest SSE!"
→ How many possible clustering are there?
→ $K^n$ (for $n$ observations and $K$ labeled clusters) → *expensive*

When $K$ reaches $|D|$, each cluster can contain a single data point. Then the centroid and the single data point in each and every cluster will have a distance of 0, resulting in <u>SSE of 0</u>.

> [!IMPORTANT] Clustering: K-Means Algorithm
> ![[Pasted image 20260910155813.png]]
>
> ![[Pasted image 20260910155533.png]]
>

- Q1: What can **SSE** be used for in this scenario? (K-Means)
	- Yes, to evaluate the goodness of clustering with the same $k$. We start the algorithm by *randomly choosing* $k$ data points. Same number of $k$ can result in different fit due to the randomization.
	- You can run several number of times with the same $k$, and take the cluster with the lowest SSE.
- Q2: Will **SSE** always decrease as K increases?
	- The minimum possible SSE is nonincreasing with $K$, reaching zero at $K=|D|$. Separate K-means fits may find different local optima.
- Q3: Can **SSE** be used to choose (an optimal) K?

![[Pasted image 20260910160141.png]]
- we are looking for the "greatest drop"
- the biggest drop could also happen elsewhere, not in the first few number of clusters

#### The Silhouette Score

![[Pasted image 20260910160359.png|587]]
- $\mathbf{a(0)}$: the average distance between the data point and all of the members of its cluster
	- within-cluster average distance
- $\mathbf{b(0)}$: the minimum average distance between the data point and members of the other clusters
	- average distance to the closest other cluster
- $\mathbf{s(o)} = (b(o)-a(o))/\max(a(o),b(o)) \in [-1,1]$
	- $\mathbf{s(0)} \to 1$ when $\mathbf{b(0)} \nrightarrow 0$ $\mathbf{a(0)} \to 0$, $\mathbf{s(0)} \to \frac{\mathbf{b(0)}}{\mathbf{b(0)}} = 1$
	- When the instance $\mathbf{o}$'s cluster is very tight $(a \to 0)$ and the average distance to the closest other cluster is far $(b \nrightarrow 0)$, the Silhouette Score approaches 1.
	- $\mathbf{s(0)} \to -1$ when $\mathbf{b(0)} \to 0$ $\mathbf{a(0)} \nrightarrow 0$, $\mathbf{s(0)} \to \frac{-\mathbf{a(0)}}{\mathbf{a(0)}} = -1$
	- When the instance $\mathbf{o}$'s cluster is not tight $(a \nrightarrow 0)$ and the average distance to the closest other cluster is close $(b \to 0)$, the Silhouette Score approaches -1.

Can be used to choose which <u>clustering method</u> (spectral? K-Means?) to use for the same $k$. Expensive computation.

#### Clustering Tips

- **Silhouette Coefficient**
	- Does not try to achieve equal cluster sizes
- **Sum of Squared Errors**
	- Error goes to zero as $K$ approaches the number of data points
	- Can be used to compare quality of different clustering of the <u>same</u> $K$
	- The *elbow method* is one heuristic for choosing $K$
- **Clustering** (in general)
	- Sensitive to the *scale* of each feature. If one feature has a range of 0 - 100 (e.g., age) and the others are between 0 and 1, the distance calculations will be dominated by the distance between age.

Before clustering, ask whether there is reason to believe the data were generated by distinct underlying groups/distributions. If not, consider whether imposing a cluster structure is still meaningful for the task.

> Algorithm can produce cluster $\neq$ meaningful clusters actually exist

---

## Decision Trees: Impurity, Splits, and Overfitting

## Decision Trees

Terminology:
- Impurity, uncertainty, entropy, information
- purity, homogeneity
- tuples, instances, rows
- class, label, target

![[Pasted image 20260917202156.png|664]]

![[Pasted image 20260917202613.png]]
- **Supervised learning** (like *classification*) is about transformation of the feature space so that more data points cluster around their intended label, maximizing the goodness function.

Decision Trees:
- Given enough rules, could you always get 100% accuracy?
	- Yes, *if it's guaranteed that there is no duplicate data points with different labels*.
- How many rules are too many? (overfit?)

![[Pasted image 20260917211803.png]]

### Measures of Impurity

![[Pasted image 20260917211829.png]]

- Ex) $p_{\text{glass = True}} = 0.4$, $p_{\text{glass = False}} = 0.6$
	- $Info(D) = -0.4\log_2(0.4) - 0.6\log_2(0.6) = 0.97095$
	- $Gini(D) = 1 - (0.4^2 + 0.6^2) = 0.48$

![[Pasted image 20260917212630.png]]
- Both have very similar values

![[Pasted image 20260917212746.png]]

![[Pasted image 20260917213237.png]]

![[Pasted image 20260917214211.png]]

![[Pasted image 20260917214342.png]]



### Algorithm

![[Pasted image 20260917214911.png]]
- You can reuse attributes in CART.

![[Pasted image 20260917214946.png]]
- (8) and (9) are when multiway splits are allowed
	- If multiway splits are allowed the partitioned data will be homogenous on the attribute, so we don't need to partition on the same attribute again.

![[Pasted image 20260917220253.png]]

![[Pasted image 20260917220326.png]]

![[Pasted image 20260917220548.png]]

---

## Ensemble Learning: Bagging, Random Forests, and Boosting

> [!EXAMPLE] Model Selection
>  You need to make a prediction for the target given your situation. Which *machine learning algorithm* would you use, if you had to pick only one? :
>
> A. Decision Tree
> B. Linear Regression
> C. Neural Network
>
>  ### 1
> - **Features**: credit score & income
> - **Target**: if a user will be approved for a credit card
>
> Answer: **Decision Tree** or Neural Network. A lot of credit decisions are made based on specific attributes being greater than some threshold, so decision tree would be a good idea. Linear Regression doesn't work.
>
> ---
> ### 2
> - **Features**: Today's temperature, last year's temperature, the temperature two years ago
> - **Target**: predicting tomorrow's temperature
>
> Answer: **Linear Regression**. Continuous prediction.
>
> ---
> ### 3
> - **Features**: Restaurant location, text of menu, pictures taken by patrons
> - **Target**: Restaurant's average rating
>
> Answer: **Neural Network**! High dimensional rich, complex data (text, image) that we don't have a strong hypothesis how the data relates to average rating.

---
## Ensemble Methods

- <u>Intuition</u>: Combining multiple models (**ensembling**) is often best.

![[Pasted image 20261010141647.png]]

Primary ensemble methods include *simple combination*, *bagging*, *boosting*

### Combining Noisy Data

![[Pasted image 20261010142607.png]]
30% noise each bit, so 70% of the bits are correct.

Now suppose we have one original signal with two transmissions:
![[Pasted image 20261010142702.png]]
- For two transmissions, the probability of two bits being correct is $p= 0.70 * 0.70 = 0.49$.

Okay, now add another transmission to have three.
![[Pasted image 20261010142758.png]]
- Then for all three transmissions, the probability of three bits being correct is $0.70^3 = 0.3429$.
- What about two transmissions being correct among three? It's $3 * 0.30 * 0.70^2 = 0.441$
- The majority (among 3, so $\ge 2$) of transmissions will be correct with **78.39%** chance (0.3429 + 0.441)

![[Pasted image 20261010142959.png]]
- this works when:
	- the transmission error is under random chance (< 50%)
	- there is variance in the error among predictions (diverse)


In most cases, ensemble methods are performing quite well. But you shouldn't blindly apply ensemble methods to every problems.

> For credit score, there are often laws and regulations that states if a person is denied for credit related process (card making, loan, etc.) they should know the reason of denial. If you use Neural Network, you can't explain it well.

> [!QUESTION]
> What if a model *A* outperforms other models in test error metric (even better than ensemble model)? Should we choose the best performing model or ensemble model?
>
> Choose between models using validation data; an ensemble is not guaranteed to generalize better. Reserve the test set for final evaluation.

---

![[Pasted image 20261010143353.png]]

Ensembles achieve higher accuracies by:
- Incorporating information from diverse but good predictors/classifiers
- This often creates a combined classifier that better generalizes

![[Pasted image 20261010143410.png]]

Let's check out some primary methods of ensemble.

### Primary Ensemble Methods

#### Simple Combination

**Simple combination** is a method combining predictions through *simple averaging* or other *non-trainable combiner* (e.g., mean, min, max)

Three steps:
1. Train N different models using a training set, $D_{train}$
2. Each model makes a prediction of the label for $D_{test}$
3. Blend each model's prediction on $D_{test}$ using a combiner

![[Pasted image 20261010143540.png]]

#### Bagging

**Bagging** method diversifies a model by *bootstrapping the training set* and *aggregating the predictions* (aka bootstrapped aggregation).

Using same ML model with same hyperparameters (exact same model). Diversity comes from training, using the bootstrapped sample.

![[Pasted image 20261010143836.png]]

![[Pasted image 20261010144302.png]]

> Is *bagging* a simple combination? YES!

---
##### Random Forests

We introduce random forests as an example of Bagging ensemble model.

**Random forest** is:
- An ensemble of *decision trees*
- Each decision tree is trained on a <u>bootstrapped sample</u> of the data
- At each split, each tree considers a <u>random subset of candidate features</u>
- Accuracy depends on the strength of independent classifiers and diversity in error among them
- It's fast: each tree can be trained and used for testing in parallel
- Can operate in regression (continuous value prediction) or classification mode
- Predictions of the trained trees are averaged (regression) or majority vote is used (classification)

> Invented by *Leo Breiman*, the same inventor of CART decision trees (classification commonly uses Gini impurity)

---
#### Boosting

**AdaBoost** is a boosting method that increases the relative weight of misclassified observations. The procedure below describes AdaBoost, rather than boosting in general.

- Tuples (data) are "weighted"
- Each classifier is iteratively learned and the tuples that were misclassified by the previous model are favored for re-sampling in the next iteration.
- Final classification is based on the weighted combined vote of all models where weight is based on its accuracy on the training set.

![[Pasted image 20261010145535.png]]

- Why are we multiplying $error(M_i) / (1-error(M_i))$?
	- we want to make the weight for the tuple with smaller error to be smaller (lower weight for correct classification)

![[Pasted image 20261010150520.png]]

---

**Core Idea**: 
"Combine multiple models to make better predictions than any single model alone."

Just like classification ensembles use majority voting, regression ensembles us *averaging* or *weighted averaging*

---
## Types of Ensemble Regression

### Bagging Regression (Random Forest Regressor)

Average the predictions of multiple trees:
```
Tree 1 prediction: $100k
Tree 2 prediction: $120k
Tree 3 prediction: $110k
→ Final: (100 + 120 + 110) / 3 = $110k
```
It reduces *variance* – each tree sees different data, averaging smooths out noise.

### Boosting Regression (Gradient Boosting, XGBoost)

Each tree learns the *residual* of the previous. Final prediction is the **sum**.
```
Tree 1 prediction: $100k  (residual: $10k)
Tree 2 prediction: $7k    (residual: $3k)
Tree 3 prediction: $2k    (residual: $1k)
→ Final: 100 + 7 + 2 = $109k
```
It reduces *bias* - sequentially corrects mistakes.

### Stacking Regression

Use predictions of multiple models as <u>input to a meta model</u>.
```
Linear Regression → $105k  ┐
Random Forest     → $112k  ├→ Meta model → Final prediction
XGBoost           → $108k  ┘
```
The meta model learns the optimal weights to combine base model predictions.

### Voting Regression

Simple or weighted average of multiple model predictions. 
```python
from sklearn.ensemble import VotingRegressor

voting = VotingRegressor([
    ('lr', LinearRegression()),
    ('rf', RandomForestRegressor()),
    ('xgb', XGBRegressor())
])
```


## Classification vs Regression Ensemble

|              | Classification               | Regression                   |
| ------------ | ---------------------------- | ---------------------------- |
| Bagging      | Majority vote                | Average                      |
| Boosting     | Residual learning (log loss) | Residual learning (MSE loss) |
| Final output | Class label                  | Continuous value             |
