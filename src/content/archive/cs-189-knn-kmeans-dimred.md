---
title: "Non-Parametric ML: KNN, K-Means & Dimensionality Reduction"
summary: "Hands-on introduction to data exploration with Palmer Penguins, K-Nearest Neighbors for classification and regression, parametric vs. non-parametric models, hyperparameters, K-Means clustering via Lloyd's algorithm, the curse of dimensionality, matrix rank, and Principal Component Analysis (PCA)."
date: "2026-09-08"
category: "ml-ds"
legacySlug: "cs-189-knn-kmeans-dimred"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 2: KNN, ML Vocabulary, and K-Means"
      - "Week 2: Dimensionality Reduction & PCA"
lang: "en"
---

## Data Tools Overview

- Look at the data first:
  - How much data do you have? ($N = ?$)
  - What are the **features**?
    - How many dimensions? ($D = ?$)
    - What is the distribution?
    - Are they all numeric?
    - Are there missing values?
  - What are the **labels** (are there labels)?
    - Are they discrete?
    - What is the distribution?
    - Are there missing labels or errors?

---

### Example: The Palmer Penguins Dataset

Measurements of 344 penguins from three islands in the Palmer Archipelago, Antarctica. Each row is one penguin.

#### Loading the data

```python
penguins = pd.read_csv("data/penguins.csv")
penguins.head()
```

| | species | island | bill_length_mm | bill_depth_mm | flipper_length_mm | body_mass_g | sex |
| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| 0 | Adelie | Torgersen | 39.1 | 18.7 | 181.0 | 3750.0 | MALE |
| 1 | Adelie | Torgersen | 39.5 | 17.4 | 186.0 | 3800.0 | FEMALE |
| 2 | Adelie | Torgersen | 40.3 | 18.0 | 195.0 | 3250.0 | FEMALE |
| 3 | Adelie | Torgersen | NaN | NaN | NaN | NaN | NaN |
| 4 | Adelie | Torgersen | 36.7 | 19.3 | 193.0 | 3450.0 | FEMALE |

- Columns contain features and the target label (`species`).

#### Useful methods/properties

`.info()` summarizes row count, non-null counts, and column dtypes:

```python
penguins.info()
```

```text
RangeIndex: 344 entries, 0 to 343
Data columns (total 7 columns):
 #   Column             Non-Null Count  Dtype
---  ------             --------------  -----
 0   species            344 non-null    object
 1   island             344 non-null    object
 2   bill_length_mm     342 non-null    float64
 3   bill_depth_mm      342 non-null    float64
 4   flipper_length_mm  342 non-null    float64
 5   body_mass_g        342 non-null    float64
 6   sex                333 non-null    object
dtypes: float64(4), object(3)
memory usage: 18.9+ KB
```

- `.describe()` gives a numerical summary across numeric columns.
- `.shape` gives `(rows, cols)` $\to$ `(344, 7)`.
- `.value_counts()` counts unique occurrences (`Adelie: 152`, `Gentoo: 124`, `Chinstrap: 68`).

```python
penguins.describe()
print("shape:", penguins.shape)
penguins["species"].value_counts()
```

| stat | bill_length_mm | bill_depth_mm | flipper_length_mm | body_mass_g |
| --- | ---: | ---: | ---: | ---: |
| count | 342.00 | 342.00 | 342.00 | 342.00 |
| mean | 43.92 | 17.15 | 200.92 | 4201.75 |
| std | 5.46 | 1.97 | 14.06 | 801.95 |
| min | 32.10 | 13.10 | 172.00 | 2700.00 |
| 25% | 39.23 | 15.60 | 190.00 | 3550.00 |
| 50% | 44.45 | 17.30 | 197.00 | 4050.00 |
| 75% | 48.50 | 18.70 | 213.00 | 4750.00 |
| max | 59.60 | 21.50 | 231.00 | 6300.00 |

#### Selecting Data: `loc` and `iloc`

- `iloc[]` selects by **integer position**, like indexing a NumPy array. The end of a slice is *excluded*.
- `loc[]` selects by **label** (index value and column name). The end of a slice is *included*.

```python
# iloc: by position. Rows 0-4, first three columns.
penguins.iloc[0:5, 0:3]

# loc: by label. Rows 0-4 (inclusive!), named columns.
penguins.loc[0:4, ["species", "island", "bill_length_mm"]]

# A single column is a Series; a list of columns is a DataFrame.
print(type(penguins["bill_length_mm"]))    # <class 'pandas.core.series.Series'>
print(type(penguins[["bill_length_mm"]]))  # <class 'pandas.core.frame.DataFrame'>
```

> `loc` is right inclusive, `iloc` is right exclusive!

#### Filtering and Missing Values

Real data has missing information. `.isna()` finds them and `.dropna()` removes rows with missing (`NaN`) values.

```python
penguins.isna().sum()
# species: 0, island: 0, bill_length_mm: 2, bill_depth_mm: 2,
# flipper_length_mm: 2, body_mass_g: 2, sex: 11

# Boolean filtering: penguins that are both heavy and long-flippered
mask = (penguins["body_mass_g"] > 5000) & (penguins["flipper_length_mm"] > 220)
penguins[mask].head()

df = penguins.dropna()
print(len(penguins), "rows ->", len(df), "rows after dropping missing values")
# 344 rows -> 333 rows after dropping missing values
```

#### Grouping and Summarizing

`.groupby()` splits the data into groups, applies a function to each, and combines the results.

```python
df.groupby("species")[["bill_length_mm", "flipper_length_mm", "body_mass_g"]].mean().round(1)
```

| species | bill_length_mm | flipper_length_mm | body_mass_g |
| --- | ---: | ---: | ---: |
| Adelie | 38.8 | 190.1 | 3706.2 |
| Chinstrap | 48.8 | 195.8 | 3733.1 |
| Gentoo | 47.6 | 217.2 | 5092.4 |

#### `numpy`: the Array Underneath

`pandas` is built on `numpy`. Models in `scikit-learn` expect NumPy arrays, so this is how we hand our data over:

```python
FEATURES = ["bill_length_mm", "flipper_length_mm"]
X = df[FEATURES].to_numpy()   # feature matrix, shape (n_samples, n_features)
y = df["species"].to_numpy()  # labels, shape (n_samples,)

print("X shape:", X.shape, "| y shape:", y.shape)  # (333, 2) | (333,)
print("X dtype:", X.dtype)                         # float64
print("column means:", X.mean(axis=0).round(2))    # [43.99, 200.97]
print("column stds: ", X.std(axis=0).round(2))     # [5.46, 13.99]
```

#### Visualizing

If the species separate visually in two dimensions (`bill_length_mm` vs. `flipper_length_mm`), then a model has a chance.

```python
fig = px.scatter(
    df, x="bill_length_mm", y="flipper_length_mm", color="species",
    title="Palmer Penguins: bill length vs flipper length",
    labels={
        "bill_length_mm": "Bill length (mm)",
        "flipper_length_mm": "Flipper length (mm)",
        "species": "Species",
    },
    height=520,
)
fig.show()
```

---

The simplest model:

- We want to predict a penguin's species from two numbers.
- Similar penguins should have similar species.
- $\to$ To label a new penguin, <u>find the most similar penguin we have seen, and copy its label</u>.

## K-Nearest Neighbors (KNN)

Given a new point, find the **nearest** point in the training data (using Euclidean distance in feature space) and copy its label.

```python
from sklearn.neighbors import KNeighborsClassifier

knn = KNeighborsClassifier(n_neighbors=1)
knn.fit(X_train, y_train)
```

---

## Vocabulary

### Training vs Inference

- **Training** is the process of building the model from data (optimizing mutable weights $W \to W^*$ using labeled data $\{X, Y\}$ and a loss $L(Y, \hat{Y})$).
- **Inference** is the process of using the locked model ($W^*$, no gradient updates) to make a prediction $\hat{Y}$ on new data $X$.
- For KNN, training does almost nothing: it stores the data. All the work happens at inference, when we compute distances to every stored point.

### Parametric vs Non-Parametric

**Parametric model families** have a <u>fixed number of parameters</u> that does not depend on the size of the training data.

- Example: linear regression model:
  $$g_w(\mathbf{x}) = w_0 + \sum_{d=1}^{D} w_d x_d$$

**Non-parametric model families** have "parameters" that <u>grow with the training data</u>.

- Example: 1-Nearest Neighbor model, where the "parameters" are **all the training data**:
  $$g_{\mathcal{D}=\{(x_n, y_n)\}_{n=1}^{N}}(\mathbf{x}) = y_{i(\mathbf{x})}, \qquad i(\mathbf{x}) = \arg\min_n \|\mathbf{x}_n - \mathbf{x}\|$$

![[w2-knn-voronoi.webp|Nearest neighbor Voronoi tessellation showing query point assignment]]

### Generalization

Generalization in machine learning is the ability of a model to **perform well on new, unseen data** sampled from the **same distribution** as its training data.

> [!QUESTION] How will we evaluate the model?
> We are about to **train** a model <u>using data</u>.
> How will we know if the **model has "learned"** from our data?
> - Could we measure how well our model fits the data?
> - Why is **memorizing the data** not good?

### Train / Validation / Test

The **train-test split** is the standard technique for evaluating generalization:

1. Shuffle the data.
2. Split into a larger **Training part (~80%)** to develop and train the model, and a smaller **Test part (~20%)** to evaluate generalization performance.

> [!WARNING] Never Tune on the Test Set
> You should only use the test dataset **once**, *after* developing and training the model. If you use the test data to tune the model, it no longer measures generalization.

To evaluate generalization *during* model development, carve out a **validation split** from the training data. By analogy to an exam:

- **Train**: practice question-and-answer pairs you study from.
- **Validation**: practice exam to check whether your studying process is working.
- **Test**: the final exam evaluating whether you pass the class.

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"Training set: {X_train.shape[0]} penguins")  # 266 penguins
print(f"Test set:     {X_test.shape[0]} penguins")   # 67 penguins

knn1 = KNeighborsClassifier(n_neighbors=1).fit(X_train, y_train)
print(f"Training accuracy: {knn1.score(X_train, y_train):.1%}")  # 100.0%
print(f"Test accuracy:     {knn1.score(X_test, y_test):.1%}")    # 95.5%
```

Training accuracy is always 100% for $k = 1$, because every training point is its own nearest neighbor. The test accuracy is the honest number, and the gap between those two numbers is what we spend the rest of the semester managing.

#### Finding a Good `k`

We cannot use the test set to pick `k`. The moment we tune anything against the test set, it stops measuring generalization and becomes just another training set. So we split again: a **validation set**, carved out of the training data.

```python
X_tr, X_val, y_tr, y_val = train_test_split(
    X_train, y_train, test_size=0.25, random_state=42, stratify=y_train
)
# train 199 | validation 67 | test 67

ks = list(range(1, 101))
train_acc, val_acc = [], []
for k in ks:
    m = KNeighborsClassifier(n_neighbors=k).fit(X_tr, y_tr)
    train_acc.append(m.score(X_tr, y_tr))
    val_acc.append(m.score(X_val, y_val))

best_k = ks[int(np.argmax(val_acc))]
print(f"Best k on the validation set: {best_k} (validation accuracy {max(val_acc):.1%})")
# Best k on the validation set: 3 (validation accuracy 95.5%)
```

![[w2-knn-val-curve.webp|Training and validation accuracy curve as k increases from 1 to 100]]

Read this plot carefully, because its shape recurs all semester:

- On the **left** (small `k`), training accuracy is perfect and validation accuracy is lower — **overfitting**.
- On the **right** (large `k`), both accuracies fall together — **underfitting**.
- The sweet spot is where validation accuracy peaks (here $k = 3$, giving 97% final test accuracy).

`k` is a **hyperparameter**: a value we choose before training, as opposed to a parameter, which is learned from the data during training. KNN is unusual in having no parameters at all, only this one hyperparameter. That makes it a clean place to see the distinction.

#### Overfitting vs Underfitting

Let the $k$ nearest neighbors vote, instead of just one:

- **Small `k`**: the boundary tries to capture every training point, including unusual ones (**overfitting**).
- **Large `k`**: the boundary smooths until the model barely responds to the data at all (**underfitting**).

![[w2-knn-decision-boundaries.webp|KNN decision boundaries on Palmer Penguins for k=1, k=15, and k=100]]

#### Hyperparameters

The **hyperparameters** are the parameters that are constant during the optimization (training) algorithm, such as $\lambda$ in regularized empirical risk minimization:

$$\widehat{w} = \arg\min_{w \in \Theta} \; \mathbf{Error}\big[h_w; \mathfrak{D}_{\text{training}}\big] + \lambda\,\mathbf{Reg}[w]$$

Hyperparameters are chosen to <u>improve generalization</u> performance as measured on the <u>validation dataset</u>, often selected using a **grid search**:

```python
for hp1 in [0.1, 1, 10]:
    for hp2 in [0.1, 1, 10]:
        model = MyModel(hp1=hp1, hp2=hp2)
        model.fit(X_train, y_train)
        error[hp1, hp2] = error(y_val, model.predict(X_val))

hp1_best, hp2_best = arg_min(error)
```

| `hp1 \ hp2` | 0.1 | 1 | 10 |
| --- | ---: | ---: | ---: |
| **0.1** | 0.8 | 0.7 | 0.7 |
| **1** | 0.4 | **0.2** | 0.3 |
| **10** | 0.5 | 0.6 | 0.6 |

> [!IMPORTANT] Parameters vs Hyperparameters
> A **parameter** is learned from the data during training.
> A **hyperparameter** is chosen by us, before training.
> - `k` in `KNN` is a hyperparameter.
> - `KNN` has <u>no parameters at all</u>, which is unusual.

#### Feature Engineering: Standardization

**Feature engineering** is the process of preparing your data and its features for effective modeling.

KNN is built entirely on distance, so it inherits whatever the units happen to be:

- Flipper length spans roughly $172$ to $231\text{ mm}$.
- Bill length spans roughly $32$ to $60\text{ mm}$.
- **Flipper length therefore dominates the distance**, purely because its numbers are bigger.

**Standardization** rescales every feature to mean $0$ and standard deviation $1$, so features contribute on equal terms.

---

## KNN for Regression

So far we predicted a **category**: which species. That is **classification**.
What if we want to predict a **number**, like body mass in grams? That is **regression**.

Does our algorithm still work?

- **KNN Regression**
  - Find the `k` nearest neighbors, then **average** their values instead of taking a majority vote.
    - `k = 1`: a jagged step function chasing every point
    - `k = 200`: nearly a flat line
    - We see the same overfitting and underfitting issues.

![[w2-knn-regression.webp|KNN regression predicting body mass from flipper length for k=1, k=25, and k=200]]

---

## K-Means Clustering

> [!QUESTION] What If There Were No Labels?
> Everything so far was **supervised**: every penguin arrived with its species attached.
>
> Now suppose the researcher hands you the same measurements with no labels at all, and asks: *are there natural groups in here?*
> This is **unsupervised learning**, and specifically **clustering**.

- **Input**: a collection of data points $\mathcal{D} = \{x_1, \dots, x_N\}$ where $x_n \in \mathbb{R}^D$.
- **Output**: $K$ cluster centers $\mu_k \in \mathbb{R}^D$ and an **assignment** $z_n \in \{1, \dots, K\}$ of each data point to one of the cluster centers.
  - The means $\mu_k$ are **model parameters** fit to the data ($z_n$ can be computed from $\mu$).
  - $K$ is a **hyperparameter** that we need to select.
- **Objective**: minimize squared Euclidean distance from each point to its assigned center:
  $$\arg\min_{\mu, z} \sum_{n=1}^{N} \|x_n - \mu_{z_n}\|_2^2, \qquad \|a\|_2^2 = \sum_{d=1}^{D} a_d^2$$

### Lloyd's Algorithm

1. **Initialization**: choose $K$ points at random to be the initial cluster centers $\mu$.
2. **Iterate until convergence**:
   - **Update Assignments**: assign each point to its nearest cluster center:
     $$z = \arg\min_z \sum_{n=1}^{N} \|x_n - \mu_{z_n}\|_2^2$$
   - **Update Centers**: recompute each center by averaging its assigned points:
     $$\mu = \arg\min_\mu \sum_{n=1}^{N} \|x_n - \mu_{z_n}\|_2^2$$

> [!NOTE] Convergence of K-Means
> Lloyd's algorithm always converges, but only to a **local** optimum.
> - Each step can only decrease the objective, and there are finitely many assignments.
> - Different random initializations can give <u>different final clusterings</u>.
> - This is why `scikit-learn` runs it several times and keeps the best: `n_init=10`.

### Demo: Clustering Penguins & the Elbow Method

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

Xs = StandardScaler().fit_transform(X)  # distance-based again, so standardize

kmeans = KMeans(n_clusters=3, n_init=10, random_state=42)
cluster = kmeans.fit_predict(Xs)
```

Because there are no labels, there is no validation accuracy to choose $K$. A common heuristic is the **elbow method**: plot the within-cluster sum of squares (`inertia_`) against $K$ and look for the bend (around $K = 3$ here, dropping sharply from $\approx 665$ at $K = 1$ to $\approx 245$ at $K = 2$, $\approx 157$ at $K = 3$, then flattening out).

```python
Ks = range(1, 11)
inertia = [KMeans(n_clusters=k, n_init=10, random_state=42).fit(Xs).inertia_ for k in Ks]
```

> [!IMPORTANT] Clusters Are Not Labels
> **K-means rediscovered the species without ever seeing a label.**
> But it found penguins that sit close together in bill and flipper measurements. In this dataset those groups happen to line up with species.
> - Change the features and the clusters change.

![[w2-kmeans-vs-true-species.webp|Comparison of true penguin species versus unsupervised K-means clusters]]

**Interpreting the Clusters**

We used k-means to compute a **cluster assignment** for each penguin.

- Which species is each cluster?
  - We don't know. We would have to ask for some labels.
- Does each cluster represent a species?
  - Maybe.
- Use caution when interpreting clusters.

---

## Dimensionality Reduction

**Principal Component Analysis (PCA)**

- **Dimensionality reduction**: project high-dimensional data into a descriptive low-dimensional space.
- **Parametric method**: there is a fixed set of parameters.

### Case Study: Congressional Vote Records

Using House of Representatives roll-call votes from *September 2019* (`17,828` rows $\times$ `5` columns: `Yes: 10,373`, `No: 6,845`, `Not Voting: 567`, `Speaker: 41`, `Present: 2`):

```python
votes = pd.read_csv('data/votes.csv').astype({"roll call": str})

def was_yes(s):
    return 1 if s.iloc[0] == "Yes" else 0

vote_pivot = votes.pivot_table(
    index='member', columns='roll call', values='vote',
    aggfunc=was_yes, fill_value=0
)
vote_pivot.shape  # (441, 41)
```

- Each legislator is now a point in <u>41-dimensional space</u> (`1` for Yes, `0` otherwise).

```python
from sklearn.decomposition import PCA

model = PCA(n_components=2)
Z = model.fit_transform(vote_pivot)  # shape: (441, 2)
```

Two clusters appear, although nothing in the input indicated that clusters should exist. Bringing in the party identity of each legislator (and adding Gaussian jitter `rng.normal(0, 0.1, ...)` to reveal overplotting):

![[w2-pca-house-votes.webp|PCA 2D projection of 2019 House roll-call votes colored by party affiliation]]

- **Input Data**: 441 legislators and 41 roll calls (all 0/1s).
- **Transformed Data**: 441 points reduced to 2 dimensions (choosing 2 dimensions is a **hyperparameter** decision).
- **Interesting Observations**:
  - The sign of the first coordinate agrees with party affiliation for 98% of the House.
  - No party label was supplied to the algorithm — only votes.
  - The fitted model consists of two vectors of 41 numbers (the **parameters**).

The attribute `explained_variance_ratio_` reports the fraction of the spread in the data accounted for by each new coordinate:

```python
model.explained_variance_ratio_        # array([0.80299948, 0.05260076])
model.explained_variance_ratio_.sum()  # 0.8556002417105795 (~85.6%)
```

The first component alone accounts for roughly **80%** of the total spread, and the first two together explain **85.6%**.

---

### The Curse of Dimensionality

![[w2-pca-curse-of-dimensionality.webp|Curse of dimensionality: exponential cell growth, non-local neighborhoods, and vanishing distance contrast]]

- Volume grows exponentially with $d$ (splitting each axis once in 41 dimensions gives $2^{41} \approx 2$ trillion cells for just 441 legislators).
- **Neighborhoods stop being local**: in 10 dimensions, a hypercube holding 1% of the data must span ~63% of every feature's range.
- **Distances stop discriminating**: the ratio of nearest to farthest distance approaches $1.0$ (climbing from $0.02$ in low dimensions to $0.72$ at $d = 100$).

Often high-dimensional data can be **compressed into a lower-dimensional space** with minimal loss of information, preserving as much variance/structure as possible.

### Matrix Rank vs. Intrinsic Dimension

The **rank** of a matrix $X \in \mathbb{R}^{n \times d}$ is:

- The dimension of the **space spanned by the columns**.
- The **maximum number of linearly independent columns**.
- Bounded by $\operatorname{rank}(X) \le \min(n, d)$; attaining this bound means the matrix has **full rank**.

![[w2-pca-rank-geometry.webp|Geometric interpretation of rank 1 (line), rank 2 (plane), and rank 3 (volume in R^3)]]

**Example: Random Rectangles**

| width | height | perimeter | area | diagonal |
| ---: | ---: | ---: | ---: | ---: |
| 7 | 6 | 26 | 42 | 9.22 |
| 4 | 6 | 20 | 24 | 7.21 |
| 5 | 2 | 14 | 10 | 5.39 |
| 7 | 4 | 22 | 28 | 8.06 |
| 3 | 5 | 16 | 15 | 5.83 |

- $\text{perimeter} = 2w + 2h$ (a **linear** combination of width and height $\implies$ redundant).
- $\text{area} = w \times h$ (nonlinear $\implies$ linearly independent).
- $\text{diagonal} = \sqrt{w^2 + h^2}$ (nonlinear $\implies$ linearly independent).
- **5 columns, rank 4** — not full rank because perimeter is redundant.
- **Intrinsic dimension is 2** — unlike rank, intrinsic dimension allows **nonlinear relationships** between variables, and every column is determined by $(w, h)$ alone.

> Real data is rarely *exactly* low rank.
> Measure the perimeter with a tape measure instead of computing it, and the exact relationship is destroyed $\to$ the rank returns to 5.
> - Small amounts of noise can make data full rank.
> - Typically, datasets are nearly **full rank** but are accurately approximated by a **lower-dimensional subspace** (close to the *intrinsic dimension*).

---

### Deriving PCA

For $n$ datapoints and $d$ features: $X \in \mathbb{R}^{n \times d}$.
The $i$-th row is a **single datapoint**, written as a **row vector** with $d$ entries: $X_i \in \mathbb{R}^{1 \times d}$.

#### Dimensionality Reduction as Matrix Factorization

**Goal**: construct $Z \in \mathbb{R}^{n \times k}$ (rows are the **low-dimensional coordinates**) and $W \in \mathbb{R}^{k \times d}$ (rows are the **latent basis**) whose product reproduces $X$ as closely as possible:

$$X \approx ZW$$

#### Objective Function

Assuming $X$ is **centered** (each column mean subtracted), the product $Z_i W$ reconstructs datapoint $X_i$. We minimize the average squared reconstruction error:

$$\mathbf{Loss}(Z, W) = \frac{1}{n} \sum_{i=1}^{n} \|X_i - Z_i W\|_2^2, \qquad \|a\|_2^2 = \sum_{j=1}^{d} a_j^2$$

#### The Basic Stationary Point Method

When the objective is smooth and solvable in closed form:

1. **Differentiate** with respect to each parameter.
2. **Set the derivatives to zero** and solve:
   $$\frac{\partial}{\partial w}\,\mathbf{Loss}(w) = 0$$
3. *(Optional)* Verify that the second derivative is positive.
