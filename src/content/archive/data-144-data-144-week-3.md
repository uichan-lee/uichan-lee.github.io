---
title: "K-Means, Clustering Quality, and Silhouette Scores"
date: "2026-09-09"
category: "ml-ds"
legacySlug: "data-144-data-144-week-3"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# K-Means, Clustering Quality, and Silhouette Scores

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

