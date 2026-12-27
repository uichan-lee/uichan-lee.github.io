---
title: "Logistic Regression, Clustering, PCA & SVD"
summary: "Logistic regression probabilities and cross-entropy loss, decision thresholds and ROC/PR evaluation, K-Means/hierarchical clustering, PCA, and SVD."
date: "2025-12-08"
category: "ml-ds"
legacySlug: "data-100-classification-unsupervised"
attachmentDir: "data-100"
sourceCourse: "DATA 100"
sources:
  - course: "DATA 100"
    term: "Fall 2025"
    chapters:
      - "Week 13: Logistic Regression & Cross-Entropy"
      - "Week 14: Decision Rules & Evaluation"
      - "Week 15: Clustering, PCA & SVD"
lang: "en"
---
> [!NOTE] Example: Bias in Course Evaluations
> Four large classes, two male + two female instructors with lots of experience. 
> Randomize students within each course:
> 1. Standard Evaluation
> OR
> 2. Standard Evaluation + **unconscious bias statement**[^1]
> 
> Result:
> ![[Pasted image 20251119142613.png]]
> ![[Pasted image 20251119142638.png]]
> 
> What do we learn from this experiment? 
> - **Unconscious biases** possibly had strong effects on evaluations.
> - Course evaluations are definitely **fickle**[^2]; we can easily swayed!
> 
> This is **concerning**, especially since evaluations often influence re-hiring and promotion. 
> 
> Implications for interpreting evaluations:
> - **Awareness** matters: hunger, sleep, weather, and other factors may influence judgments.
> - Individual ratings may reflect recent experiences rather than overall teaching quality.
> - Specific, constructive feedback can be more informative than a rating alone.

---
## Logistic Regression: Probabilities and Cross-Entropy


## Regression vs. Classification
**Linear regression** predicts numerical outcomes; classification addresses categorical outcomes.

#### Regression
In regression, we use quantitative features to predict a **numeric unbounded output**. 
![[Pasted image 20251119143334.png]]
Examples:
- Predict **tip** from total bill
- Predict **mpg** from hp
- Predict **goal difference** from turnover %

#### Classification
In **classification**, we use quantitative features to predict qualitative (categorical) output.
Examples:
- Predict **day of week** from total bill
- Predict **model of car** from hp
- Predict **which team won** from turnover %

We model **probabilities** of each class and transform them into a predicted **outcome**. 
![[Pasted image 20251119143522.png]]
> The threshold for **decision rule** 0.5 is totally arbitrary. 

#### Kinds of Classification
![[Pasted image 20251119143722.png]]
> [!Warning] Confusing Language
> We use logistic **regression** to perform **classification**. Here, 'regression' refers to fitting a function mapping inputs to outputs, not the task being performed. 
## The Logistic Regression Model

For an input x, compute the **average value of y** for all nearby x, and predict that.
![[Pasted image 20251119144409.png|600|479x306]]
Better fit to our data than OLS! 
Some observations:
- All predictions are between 0 and 1. 
- Our predictions are **non-linear**.
	- Specifically, we see an "S" shape.

To compute the **average of a bin**, we:
- Count the number of wins in the bin.
- Divide by the total # of datapoints in the bin.
This is the **probability** that Y = 1 in that bin!

$P(Y=1\ |\ bin) = \frac{\text{\# Y=1 in bin}}{\text{\# datapoints in bin}}$

Our curve models the **probability that Y = 1** for a **particular value of x**.
$$ P(Y=1|x) $$ This is consistent with out observation that all predictions should be between 0 and 1.
- The **predictions** represent **probability** estimates. 


### The Sigmoid Function
We need to identify a function that maps **(-∞, ∞) inputs** to **(0, 1) outputs**. 
$$
\begin{align}
\lim_{x\to-\infty}\frac{1}{1+e^{-x}} = 0  \\\\
\lim_{x\to-\infty}\frac{1}{1+e^{-x}} = 1
\end{align}
$$

![[Pasted image 20251119145929.png|500]]
Also known as the **logistic** function or the **inverse logit** function. 

We can **shift** and **scale** the sigmoid function just like any other function: 
![[Pasted image 20251119150045.png|500]]
- Bigger A → Horizontal shrink, Steeper!
- Bigger B → Negative horizontal shift 

![[Pasted image 20251119150605.png|500]]

We've discovered the (simple) **logistic regression** model! It just fits a sigmoid to the data. 
![[Pasted image 20251119151604.png]]

Just like OLS, we're not limited to one input. 

### Logistic Regression with p inputs
The logistic regression model for modeling P(Y=1|x):
![[Pasted image 20251119152123.png]]
To predict a probability:
- Compute a **linear** combination of the features: $x^T\theta$
- Apply the **sigmoid function**: $\sigma(x^T\theta)$

> [!Practice]
> Q.
> I fit a logistic regression model **with no intercept** using my training data, and estimate these optimal parameters: 
> ![[Pasted image 20251119152348.png|300]]
> What is the estimated probability of Y=1 for a single observation where $x_0 = 15$ and $x_1=1$?
> 
> A. 
> The estimated probability is $$\hat{P}_{\hat{\theta}}(Y=1|x)=\sigma(x^T\theta)=\sigma(0.1(15) - 0.5(1))=\frac{1}{1+e^{-1}}\approx 0.7311$$

### Formalizing the Logistic Regression Model
The main takeaways of this section:
- Model the **probability P(Y = 1 | x)** using a **sigmoid** transformation of a **linear model**.
![[Pasted image 20251119153141.png]]
The logistic regression model is often written as follows: 
$$
\hat{P}_\theta(Y=1|x) = \sigma(x^T\theta)
$$

## Log Odds and Linearity
![[Pasted image 20251119153537.png]]

#### Interpreting Logistic Regression Coefficient as Log-Odds

Does $log(\frac{P(Y=1|x)}{1-P(Y=1|x)})$ have a meaningful interpretation? 
Suppose someone says "Cal has **10 to 1 odds** of winning the game."
10:1 odds mean that P(Cal wins) = 10 \* P(Cal loses)
$$
10 = Odds(Cal\ wins) = \frac{P(Cal\ wins)}{P(Cal\ loses)} = \frac{P(Cal\ wins)}{1 - P(Cal\ wins)}
$$

> "For every one unit increase in x, **log(Odds(Y=1|x))** goes up by $\theta_1$"


#### Applying a Decision Rule
Logistic regression estimates the probability that a datapoint belongs to Class 1. 
![[Pasted image 20251119155627.png|300]]

The model itself does NOT **classify** (i.e., choose whether a prediction is Class 0 or Class 1).
A **decision rule** tells us how to convert model outputs into classifications. It's <u>our</u> decision.

#### Threshold
We often make decision rules by specifying a **threshold**, T. If the predicted probability is greater than or equal to T, predict Class 1. Otherwise, predict Class 0.
![[Pasted image 20251119160017.png]]
The threshold T is often 0.5, but <u>not always</u>. 
> Selecting the threshold is NOT a Data Science problem, but depends on the domain knowledge.

#### Converting Probabilities to Predicted Class
Suppose you have a fitted logistic regression model with the following form:
$$
P(Y=1|x)=\sigma(1+2x_1+3x_2)
$$
You <u>decide</u> to classify all new data points with **P(Y=1 | x) ≥ 0.5** as Class 1, and all points with **P(Y=1 | x) ≤ 0.5** as Class 0. 

> [!NOTE] Probability of 0.5 implies a log odds of 0
> Recall:
> ![[Pasted image 20251119160503.png|400]]
> 
> With **P(Y=1|x) = 0.5**, this becomes:
> ![[Pasted image 20251119160534.png]]

#### Linearity and Logistic Regression
![[Pasted image 20251119170309.png]]
You decide to classify all new data points with **P(Y = 1 | x) ≥ 0.5** as Class 1, and all points with **P(Y = 1 | x) < 0.5** as Class 0.

This is the same as labeling all points with **log(Y = 1 | x) ≥ 0** as Class 1, and all **log(Odds(Y = 1 | x)) < 0** as Class 0.

log(Odds(Y = 1 | x)) = 0 = $1 + 2x_1 + 3x_2$ is a **<u>linear</u> decision boundary** for classification.
![[Pasted image 20251119170731.png]]

## Cross-Entropy Loss
Can L2 loss still work in logistic regression? 
![[Pasted image 20251119172519.png]]
1. **Non-convex**. Gets stuck in local minima.
Secant line crosses function, so R''(θ) is not greater than 0 for all θ.
Gradient Descent: Different initial guesses will yield different optimal estimates.
![[Pasted image 20251119172745.png|500]]![[Pasted image 20251119172733.png|300]]

2. **Bounded**. Not a good measure of model error.
- MSE never gets very large, because both response and estimated probability are bounded by 1. 
![[Pasted image 20251119173023.png]]

#### Cross-Entropy Loss
Let $y$ be a binary label {0, 1} and **p** be the model's estimated probability of Class 1.
The **cross-entropy (CE) loss** is defined as: 
![[Pasted image 20251119173236.png]]

The Cross-Entropy (CE) loss function is often written more compactly as the **product of the label** and **the log probability**, summed over both classes.
![[Pasted image 20251119173443.png]]
![[Pasted image 20251119173613.png]]

> Can we add L1 or L2 regularization? Absolutely!

> There is no closed solution for Logistic Regression (like in OLS).

> Cross-Entropy Loss is Convex!


[^1]: *... Women and instructors of color are systematically rated lower in their teaching evaluations than white men, even when there are no actual differences in the instruction or in what students have learned. ...*

[^2]: Fickle: likely to change frequently without necessarily good reason.

---

## Logistic Regression: Decision Rules and Evaluation



### Model Overview
[Logistic Regression I](#logistic-regression-probabilities-and-cross-entropy)

> [!NOTE] Recall: Logistic regression with one input
> **Logistic regression** fits a sigmoid to data with binary outcomes and numeric inputs. 
> ![[Pasted image 20251125224235.png]]

> [!NOTE] Recall: Applying a Decision Rule
> Logistic regression estimates the probability that a datapoint belongs to Class 1.
> $$ 
> \hat{P}_\theta(Y=1|x) = \frac{1}{1+e^{-x^T\theta}}
> $$
> The model itself does <u>not</u> **classify** (i.e., choose whether a prediction is Class 0 or Class 1).
> A **decision rule** tells us how to convert model outputs (probability) into classifications (0 or 1). It's <u>our</u> decision. 

> [!NOTE] Recall: Thresholds
> We commonly make decision rules by specifying a **threshold**, T. 
> If the predicted probability is greater than or equal to T, predict Class 1. Otherwise, predict Class 0. 
> ![[Pasted image 20251125224738.png]]
> The threshold is often 0.5, but <u>not always</u>. We'll discuss using $T \neq 0.5$ soon.

A **decision boundary** splits the data into predicted classes based on **features**. 
- For logistic regression, the decision boundary is a **hyperplane**: a linear combination of the features in p-dimensions. 
![[Pasted image 20251125225152.png]]
> The plots above are predicted class, not actual class.

### Linear Separability
A classification dataset is said to be **linearly separable** if there exists a hyperplane *among input features x* that separates the two classes y.
![[Pasted image 20251125225523.png]]

**Linear Separability Causes Diverging Model Parameters**
When data is linearly separable, the **optimal model parameters diverge to $\pm \infty$**.
- The sigmoid can <u>never</u> output exactly 0 or 1, so no finite optimal theta exists.

This can be a problem when using **gradient descent** to fit the model. Consider a simple, linearly separable "toy" dataset with two datapoints: 
![[Pasted image 20251125230548.png|0x0]]
Because gradient descent follows the tilted loss surface downwards, it <u>never</u> converges. 

So how do we prevent this problem? 



### Regularized Logistic Regression
To avoid large weights (particularly on linearly separable data), use **regularization**. 
- As with linear regression, standardize features first. 
![[Pasted image 20251125230833.png]]

```python
# sklearn defaults
model = LogisticRegression(penalty= 'l2', C=1.0, ...)
model.fit()
```

Regularization hyperparameter C is the inverse of $\lambda$. $C = 1 / \lambda$.
Set C big for minimal regularization, e.g. `C = 300.0`.

![[image-32.png|209x244]]

---
## Performance Metrics

#### Accuracy 
The most basic evaluation metric for a classifier is **accuracy**. 
$$
accuracy = \frac{\text{\# of points classified correctly}}{\text{\# points total}}
$$
If I predict the correct class for 75 out of 100 data points, my accuracy is 75%. 

> [!NOTE] Pitfalls of Accuracy: A Case Study
> Suppose we're trying to build a classifier to filter spam emails.
> - Each email is **spam** (1) or **ham** (0). 
> 
> We have 100 emails: **5** of them are  **spam**, and the remaining **95** are real (i.e., **ham**).
> 
> Case 1: Assume we have a model that classifies all email as **ham** (0). What is the accuracy of the classifier? 
> A: $\text{accuracy}_1=\frac{95}{100}=0.95$ 
> High accuracy... but we detected <u>none</u> of the spam!
> 
> Case 2" Assume we have a model that classifies all email as **spam** (1). What is the accuracy? 
> A: $\text{accuracy}_2=\frac{5}{100}=0.5$ 
> Low accuracy... but we detected <u>all</u> of the spam! 

> [!example]  Types of Classifications
> - **"positive"** means a *prediction* of **1**.
> - **"negative"** means a *prediction* of **0**. 
> 
> - **"True"** means **correct** prediction.
> - **"False"** means **incorrect** prediction.
> 
> ![[image-33.png|301x174]]

### Confusion Matrix 
![[image-34.png|210x214]]A **confusion matrix** plots TP, TN, FP, FN for a particular classifier, dataset, and **threshold (!)**.

Out **0/1 predictions** depend on our choice of probability threshold, so the confusion matrix can also **change with a new threshold**.
<br>
<br>
<br>

> [!Question] Effect of changing the probability threshold on TP
> I **increase** the probability threshold. What happens to the count of **true positives (TP)**?
> ![[image-35.png]]
> 
> If we **increase** the threshold, it becomes **harder** to make a positive prediction. 
> The number of **positives** (P) will **stay the same or decrease**. 
> So, <u>TP and FP</u> will either go down or stay the same, too. 


#### Accuracy, Precision, and Recall
![[image-36.png]]

TP, TN, FP, FN can change with a new threshold, so all of these metrics can change too!
These are **threshold-dependent** metrics. 

#### Precision vs. Recall
$\text{precision} = \frac{\text{TP}}{\text{TP + FP}}$ . Precision penalizes FPs.
$\text{recall} = \frac{\text{TP}}{\text{TP + FN}}$ . Recall penalizes FNs.

There is a **tradeoff** between precision and recall; they are often *inversely related*.
In many settings, FPs and FNs have **different costs**.
- You should **adjust** your threshold to optimize for **overall** costs of FPs and FNs.

For example, consider credit card fraud detection system: 
- FNs (undetected fraud) are <u>a lot</u> more costly than FPs (false fraud alert text)
- So, it's OK to send a lot false fraud alerts (low precision) as long as we detect more of the actual fraud (high recall). 

#### "Sweeping Through" thresholds
Here's a diagram of the process for a general train-validate split over 99 thresholds (T). 
![[image-37.png]]

![[image-38.png|230x219]]The choice of threshold T impacts classification performance. 
- High T: Most predictions are 0. Lots of FNs.
- Low T: Most predictions are 1. Lots of FPs.

Do we get max accuracy when T = 0.5? 
Not always the case...


##### Precision-Recall Curves
To construct a precision-recall curve, we:
1. Generate predictions for many different thresholds.
2. For each threshold, compute precision and recall.
![[image-39.png|618x301]]

We often choose a threshold that keeps both precision and recall high. 
But, if the cost of FPs and TPs differ a lot, we may not. 

#### Computing an F1 Score
One way to **balance** precision and recall is to maximize the $F_1$ score.
![[image-40.png]]
- The harmonic mean of precision and recall
- Often used when there is a **large class imbalance**.

How do you use it?
- Pick the threshold that **maximizes the $F_1$ score**. 

> If FPs and FNs have different costs, we may not want to balance precision + recall. Think back to credit card fraud! 

#### True and False Positive Rates
Two more performance metrics worth knowing! 

- $FPR = \frac{FP}{FP + TN}$ 
**False Positive Rate (FPR)**: Out of all actual 0s, how many did we classify **incorrectly**?

- $TPR=\frac{TP}{TP+FN}$
**True Positive Rate (TPR)**: Out of all actual 1s, how many did we classify correctly? **Same as recall**. 

#### ROC Curves
We can perform a similar process with FPR and TPR
1. Try many thresholds
2. Compute the FPR and TPR for each threshold
3. Choose a threshold that keeps FPR *low* and TPR *high*
> ROC = "Receiver Operating Characteristic" (comes from radar in WWII)


![[image-41.png|298x269]]

- Threshold being low → easier to make positive predictions (at the right top)
- Threshold being high → harder to make positive predictions (at the left bottom)


A **perfect predictor** has TPR = 1 and FPR = 0.
![[image-43.png|305x279]]
The best **Area Under the ROC Curve (AUC-ROC)** is 1. (Worst possible is 0.5)
Because we want our classifier to be as close as possible to the perfect predictor, we aim to maximize the **AUC**. 

> What is the good AUC-ROC? Depends on the domain. (We want pretty high AUC for credit card fraud detection)

> **AUC-ROC** doesn't rely on one particular threshold because it uses every threshold to build the curve (independent of threshold).

---

## Clustering
![[image-44.png]]

## K-Means Clustering
[Demo](https://docs.google.com/presentation/d/1IPPSUXFRQRm0zSQDa_sBtaLEy1Mr6L6V5uPs13P5Cog/edit?slide=id.g22f8a414dd6_0_192#slide=id.g22f8a414dd6_0_192)

Most popular clustering approach. The algorithm:
- Pick an arbitrary **k**, and randomly place **k "centers"**, each a different color.
- Repeat until convergence:
	- Color points according to the closest center.
	- Move center for each color to center of points with that color.

![[image-45.png|401x205]]

![[image-46.png]]


**Color points according to the closest center**
![[image-47.png|444x212]]

**Move center for each color to center of points with that color**
![[image-48.png|477x220]]

![[image-49.png|502x233]]

![[image-50.png|494x236]]
<center>...</center>

![[image-51.png]]
Above, we see the results after iteration 4 and 5:
- Centers **moved slightly** between iteration 4 and 5.
- But no points changed color. If we tried iteration 6, the centers won't move at all.
- Once cluster assignments stop changing, k-means has **converged**. Convergence is guaranteed, except in very odd edge cases.

> **K-Means** is a totally different algorithm than *"K-Nearest Neighbors"*

### Minimizing Inertia
Each time you run K-Means, you get a different output, depending on where centers started. 
![[image-52.png]]

Which is best?
- One approach: Define some sort of **loss function**. 

Goal: Come up with a loss function for clustering.
- What is "good" about the leftmost clustering, but "bad" about the right clustering? 


Two common loss functions:
- **Inertia**: Sum of squared distances from each data point to its center.
- **Distortion**: <u>Weighted</u> sum of squared distances from each data point to its center, where each point is weighted inversely to the total \# of points in its cluster.
![[image-54.png]]

#### Overfitting in K-means
If K = \# of data points, then every data point will be in its own cluster. 
The distance from each point to its cluster center is 0. So, inertia = 0.

This just like fitting a high degree polynomial that touches every point. Overfitting!

<u>Hard problem</u>: Give an algorithm that optimizes inertia for a **particular value of K**.
Algorithm:
- For all possible $k^n$ colorings:
	- Compute the k centers for that coloring.
	- Compute the inertia for the k centers. 

No better algorithm has been found (NP-hard problem).

> [!Question] Which clustering result do you like better? 
> ![[image-56.png]]
> 
> It turns out that $Inertia_A$ = 94.41 and $Inertia_B$ = 87.28.
> K-means prefer the cluster on the **right** side (A).
> - Why is the inertia (i.e., sum of squared distances) on the right side lower?
> - Do you agree that the rightmost clustering is better? 

## Hierarchical Agglomerative Clustering
1. Start with every data point as its own cluster.
2. Sequentially merge the most similar clusters until we have just one giant cluster. 

This is called a **bottom-up** and **agglomerative** method.
- The **linkage criterion** determines the order of combining clusters. 
![[image-57.png|494x183]]


### Linkage Criteria
- **Single Linkage**: <u>Min</u> distance between two points in different clusters determines next merge. 
- **Average Linkage**: <u>Average</u> of all pairwise distance between clusters determines next merge.
- **Complete Linkage**: For every pair of clusters, compute <u>max</u> distance between any two points. Merge the cluster pair with the smallest max distance. 
![[image-59.png]]

[Agglomerative Clustering - Complete Linkage Demo](https://docs.google.com/presentation/d/1IPPSUXFRQRm0zSQDa_sBtaLEy1Mr6L6V5uPs13P5Cog/edit?slide=id.g8e2e3a4c90_0_1144#slide=id.g8e2e3a4c90_0_1144)

On the full dataset, our agglomerative clustering algorithm gets the "correct" output. 
![[image-60.png]]

## Picking K
The clustering algorithm requires us to **pick a value of K** <u>before</u> we start.
- But how do we pick K? 

Often, the best K is **subjective**
- How many clusters are there in the plot of U.S. states? 

#### Picking K: Elbow Method
For K-Means, one approach is to plot **inertia** versus many different K values. 
- Pick the K at the "elbow", where we get diminishing returns to increasing K.
- But, data often lacks an elbow!
![[image-62.png]]

#### Picking K: Dendrogram
The algorithm starts with the individual data points at the bottom.
- When two points are merged, they are bridged in the dendrogram.
- Th y-axis reports the distance between points/clusters when they are merged. 

Cut the dendrogram just before the first "big" gap between the horizontal lines. 
- The number of cut lines represent the optimal K. 
![[image-63.png]]
(붉은 점선 밑 4개 cluster)

### Silhoutte Scores
To evaluate how "well-clustered" a specific data point is, we use the "silhouette score".
- **High score**: <u>Close</u> to points in its own cluster. <u>Far</u> from points in other clusters.
- **Low score**: <u>Far</u> from points in its own cluster. <u>Close</u> to points in other clusters.
![[image-64.png]]

Maximum silhouette score is when A = 0 (every point in same location in cluster), giving S = 1.
S can also be negative, if A > B.

We can plot the Silhouette Scores for all of our data points.
- Points with **large** silhouette scores are *deeply embedded* in their cluster. We want this!
- Red dotted line shows the average.
![[image-65.png]]

K = 2 vs. K = 3
![[image-66.png]]


### Picking K: Real World Metrics (Example via Andrew Ng)
Real world metrics can guide the choice of K. Assume that you have a T-shirt production line and need to decide which T-shirt sizes to produce.

Perform 2 clusterings:
- Cluster customer heights + weights with K = 3 to design Small, Medium, and Large shirts.
- Cluster heights + weights with K = 5 to design XS, S, M, L, and XL shirts. 

To pick K:
- Consider projected costs and sales for 2 different K's.
- Pick the one that maximizes profit. 


---
## Principal Component Analysis (PCA)

##### Taxonomy of Machine Learning
![[image-68.png]]
"Supervised Learning": Create a function that maps features to **outcomes** (i.e., labels).
"Unsupervised Learning": Identify patterns in **unlabeled** data.
- We have **features** but **no labels**.
	- Sometimes we may have labels, but we choose to ignore them. 

> [!Question] How many dimensions can you visualize on a 2-dimensional screen?
> Physically, we can only plot up to 3-dimensional plots. 
> However, we can add more geometries in the plots to express higher dimensional data. (e.g., color of a point, shape of a point, size of a point, transparency of a point, etc. ) So we can actually plot unlimited dimensional data, although it will look very ugly with high dimension. 
> 
> ![[image-69.png|400]]
> In the above plot, color of a point represents the `model_year`, which is another dimension. So the plot above is representing 4-dimensional data. 

## Dimensionality

### Intrinsic Dimension of Data
Suppose we have a dataset of:
 - **N** observations (datapoints)
 - **d** attributes (features)

In Linear Algebra:
**N** points/row vectors in a **d**-dimension space, OR
**d** column vectors in an **N**-dimension space

**Intrinsic dimension** of a dataset is the **minimal** set of dimensions needed to approximately represent the data.

**Example**:
- 3D dataset →
- Mostly described by position on the 2D-plane

Intrinsic Dimension $\approx$ 2


**Dimension of the column space** of A is the *rank* of matrix A.
![[image-70.png]]

> [!Question] Dimensionality of the Column Space of Data?
> ![[image-71.png]]
> 
> Dataset 3: **A** (1-dimensional)
> Dataset 4: **C** (3-dimensional)
> ![[image-72.png]]

Note that in the dataset below, we've added one <u>outlier</u> point to Dataset 3.
- Just this one outlier is enough to change the **rank** of the matrix to 2.
- But, the data is still <u>approximately 1-dimensional</u>!

![[image-73.png|295x202]]
**Intrinsic dimension** of a dataset is the **minimal** set of dimensions needed to *approximately* represent the data.

**Dimensionality reduction** is generally an *approximation* of the original data.
This is often achieved through **matrix factorization**.
<br>


## PCA: Visual Intuition

> [!Note] Maximizing Variance: A common point of confusion
> In supervised learning, we often say that **minimizing variance** is a goal.
> 
> This is shorthand for minimizing the **variance of our predictions ($\hat{Y}$)**. We want similar predictions across models trained on different random samples of the same population.
> 
> In this section, we talk about **maximizing variance** captured from the original data.
> 
> We want to retain **variance of the features (X)**. Variance in the features is **information**. For example, if the features have no variance, we cannot use them to make predictions. 
> 
> ![[image-74.png]]

[Visual Demo](https://docs.google.com/presentation/d/1ufN64V925TUWjJC4Pd2-fEnD2rI_ZyegMtyLr1PjdzA/edit?slide=id.g3a40c514673_0_708#slide=id.g3a40c514673_0_708)
![[image-75.png|469x319]]


Find the average point (<span style="color: red;">red X</span>), and project every points on the average y (Rating 2).


![[image-76.png|322x285]]

![[image-77.png|320x292]]

We can do the same thing for average X (Rating 1). 
![[image-78.png|320]]

![[image-79.png|400]]



There are two equivalent ways to frame PCA: 
1. Finding the directions of **maximum variability** in the data
2. Finding the low dimensional (rank) matrix factorization that best **approximates** the data.

![[image-80.png|565x378]]

#### PC1
![[image-81.png]]

![[image-82.png]]

![[image-83.png|402x410]]

Is **Var(Latent Feature 1) > Var(Rating 1)** and **Var(Latent Feature 1) > Var(Rating 2)**?
![[image-84.png]]

#### PC2
PC2 is the direction of maximal variance that is **orthogonal** to PC1 (i.e., uncorrelated)
![[image-85.png|461x352]]

![[image-86.png]]

![[image-87.png]]

---
## PCA: Linear Algebra

> [!QUESTION] Why perform PCA?
> Goal: Transform observations from high-dimensional data down to **low-dimensions** (often 2) through linear transformations.
> Related Goal: Low-dimension representation should capture the **variability** of the original data.

1. **Visually** identify clusters of similar high-dimensional observations.
   - Most visualizations are 2-D, so often construct 2 dimensions.

2. You believe the data are inherently low rank, e.g., *just a features* could approximately determine the rest through linear associations.
3. Some models benefit from decorrelated features (e.g., Naive Bayes).
   - PCA **eliminates correlations** between features.
<br>

> [!NOTE] Matrix Multiplication View
> There are two ways to **interpret** matrix multiplication:
> 1. Linear operations per datapoint
> 2. <u>Column transformation</u> (useful for PCA)
> 
> ![[image-88.png]]
> 
> OLS: To get $\hat{Y}$ vector, $\theta_1$ parts feature 1 + $\theta_2$ parts feature 2 + ...

Suppose we have this (100 X 4) original matrix **X**. 
We want a (4 X 2) transformation matrix, or *principal components* V, that transforms **X** into (100 X 2) matrix. 
$$
XV = Z
$$
![[image-89.png]]
> We can use more than 2 (3, 4, ...) but 2 is intuitive and common.

<br>

The PCs are **recipes** for constructing the **latent features**.

"To make our new + improved **Latent Feature 1**, combine `PC1[0]` parts `width`, `PC1[1]` parts `length`, `PC1[2]` parts `area`, and `PC1[3]` parts `perimiter`."

![[image-90.png]]

#### PCA Plot
We often construct a scatter plot of the **first two latent features**. This is called a *PCA plot*. 
- PCA plots allow us to visually assess similarities between our data points and if there are any clusters in our dataset. 
![[image-91.png|445x202]]

If PC1 + PC2 explain a large % of the **total variance**, then the PCA plot is a <u>good representation</u>.
If not, then a **PCA plot** is omitting lots of information. 

#### Capturing Total Variance
We define the **total variance** of a data matrix as the sum of variances of attributes.

> [!note] Goal of PCA, restated:
> Find a linear transformation that creates a low-dimension representation which captures as much of the original data's **total variance** as possible.

Two approaches of choosing latent features:
![[image-92.png]]

![[image-93.png]]

#### Scree Plot
A **scree plot** shows the variance ratio captures by each principal component, largest first. 

![[image-94.png|583x289]]

We fully re-construct the rectangle data with 3 PCs, since the rank of the rectangle matrix is 3. But, 1 PC captures most of the variance! 

#### Biplot
![[image-95.png|342x158]] The $i$-th row of **V** indicates **how much feature i contributes** to each PC. Cols of V are the PCs ("recipes") <span style="font-size:12;">First row of V = [0.9, 0.44] → PC1 linear combo is 0.9 parts feature 1, and PC2 has -0.44 parts feature 1.</span>

Biplot superimpose **feature influence** on plot of PC1 vs. PC2.

Biplot help us interpret how features influence the PCs: positively, negatively, or not much at all. 

Simplest biplot: Plot the rows of V with no scaling. 
- For other scalings, which can lead to more interpretable directions/loadings, see [SAS Biplots](https://blogs.sas.com/content/iml/2019/11/06/what-are-biplots.html)
![[image-96.png|369x312]]


### Summary: Plots Based on PCA
![[image-97.png]]


## Singular Value Decomposition (SVD)

**Singular Value Decomposition** (SVD) decomposes a matrix into a product of three matrices.
- We will not prove:
	- How the SVD is computed
	- Why SVD is a valid decomposition of rectangular matrices.

![[image-98.png]]
![[image-99.png]]
```python
U, S, Vt = np.linalg.svd(X, full_matrices=False)
```

### Computing Latent Vectors Using X * V
Constructing a 2 PC approximation (k=2). PCs as a "recipe" to make Z from features in X.
![[image-102.png]]

![[image-100.png]]


### Computing Latent Vectors Using U * S
Equivalent construction of Z. **U cols are normalized Z cols**. S "scales up" U cols to Z cols.
![[image-101.png]]

### Recovering the Data
Given the entire Z matrix we can recover the **centered X** by **multiplying by $V^T$**:
![[image-103.png]]
This is like **inverting** our PC recipe :LiArrowBigRight: How do we combine our latent features (Z) to get back our original features (X)?

If you choose **k < r**, where r is rank(X), you will only recover X **approximately**.

## Centering Data and Computing Variance
We define the **total variance** of a data matrix as the sum of variances of attributes.
![[image-104.png]]

![[image-105.png]]

> $P = XV = U\Sigma$ is sometimes known as the "principal component matrix"

### Variance Ratios
![[image-106.png]]
