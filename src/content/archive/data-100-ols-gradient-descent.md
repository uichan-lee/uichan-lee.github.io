---
title: "Linear Modeling, OLS Geometry, Gradient Descent & Feature Engineering"
summary: "Simple and multiple linear regression, projection geometry of OLS, scikit-learn workflows, batch/mini-batch/SGD optimization, feature engineering, and cross-validation."
date: "2025-10-27"
category: "ml-ds"
legacySlug: "data-100-ols-gradient-descent"
attachmentDir: "data-100"
sourceCourse: "DATA 100"
sources:
  - course: "DATA 100"
    term: "Fall 2025"
    chapters:
      - "Week 6: Simple Linear Regression"
      - "Week 7: OLS Geometry"
      - "Week 8: Linear Models & Gradient Descent"
      - "Week 9: SGD, Feature Engineering & CV"
lang: "en"
---
## Simple Linear Regression
![[Pasted image 20250930112120.png]]


##### The Regression Line
The **regression line** is the unique straight line that minimizes the mean squared error of estimation among all straight lines.
![[Pasted image 20250930112315.png|450]]
![[Pasted image 20250930112323.png|450]]

##### Correlation
Correlation measures the strength of a **linear association** between two variables. $|r|\leq 1$
![[Pasted image 20250930112511.png]]

> The **correlation** $r$ is the **average** of the **product** of x and y, both measured in standard units. 

![[Pasted image 20250930112624.png|520]]
![[Pasted image 20250930112726.png]]
- $n$ is the number of data pairs. 

![[Pasted image 20250930113233.png]]

##### Parametric Model
**Parametric models** are described by parameters. ($\theta_0, \theta_1, etc.$)
- The $x, y$ values are **not** parameters. 
- Parameters are like sound settings.
- $\hat{\theta}$ is an **estimate** of a parameter $\theta$ based on a sample of $x, y$ values.
	- The "hat" denotes a estimated or predicted quantity.
	- $\hat{y}$ is a prediction. $\hat{\theta}$ is estimated from data. $\hat{\theta}$ is one possible sound setting.
- We pick the "**best**" estimated parameters according to some chosen criterion. 
![[Pasted image 20250930113609.png]]


##### The Modeling Process
![[Pasted image 20250930114051.png]]


#### 1. Choose a Model: Simple Linear Regression Model (SLR)
$$
\hat{y} = \theta_0 + \theta_1x
$$

SLR is a **parametric model**: The slope and intercept are parameters that determine the shape of the model. 

---
#### 2. Choose a Loss Function
We need a metric of how "good" or "bad" our predictions are.
A **loss function** characterizes the *cost* or error from a particular model.
![[Pasted image 20250930114616.png]]

##### L2 and L1 Loss
![[Pasted image 20250930114927.png]]

We care about prediction quality on our entire dataset, not just loss on one point.
![[Pasted image 20250930115255.png]]
Why is average loss a function of $\theta$? our choice of $\theta$ determines $\hat{y}$ $\rightarrow$ For example, $\hat{y}=\theta_0+\theta_1x$ 
![[Pasted image 20250930115521.png]]

---
#### 3. Fit the Model
How do we choose the best parameters of our model given our data? 
![[Pasted image 20250930115757.png|450]]

![[Pasted image 20250930120203.png]]

![[Pasted image 20250930120832.png]]
![[Pasted image 20250930122051.png]]

---
#### 4. Evaluate the Model

1. Visualize Data
2. Performance Metrics
	1. Root Mean Square Error (RMSE)
3. Visualize residuals
   Look at a residual plot of $e_i=y_i-\hat{y_i}$ to visualize the difference between actual and predicted values. 

![[Pasted image 20250930122622.png]]
![[Pasted image 20250930122629.png]]


##

---

## Ordinary Least Squares (OLS)
![[Pasted image 20251007112101.png]]

>[!Definition] 
> **Ordinary Least Squares (OLS)** 
> = Multiple Linear Regression + Mean Squared Error (MSE, L2 Loss) 

![[Pasted image 20251007112739.png|500]]
![[Pasted image 20251007112954.png|550]]
- Row corresponds to a single observation
- Column corresponds to $n$ observations of a same feature


##### Vector Dot Product #LinearAlgebra
The **dot product** is a vector operation that
- Can only be carried out on two vectors with the <u>same number of entries</u>
- Sums up the products of the corresponding entries of the two vectors, and
- Returns a single number
![[Pasted image 20251007113137.png|550]]

##### Linear in Theta
![[Pasted image 20251007113715.png]]


##### Vector Notation
![[Pasted image 20251007114103.png]]
![[Pasted image 20251007114119.png|550]]

##### Matrix Notation
![[Pasted image 20251007114500.png]]
![[Pasted image 20251007114509.png|500]]
![[Pasted image 20251007114520.png]]
- $\hat{\mathbb{Y}}=\mathbb{X}\theta$
- Prediction Vector ($\hat{\mathbb{Y}}$) dimension: $\mathbb{R}^n$
- Design Matrix ($\mathbb{X}$) dimension: $\mathbb{R}^{n\times (p+1)}$
- Parameter Vector ($\theta$) dimension: $\mathbb{R}^{(p+1)}$

##### The Design Matrix $\mathbb{X}$
We can use linear algebra to represent our predictions of all $n$ data points at the same time.
One step in this process is to stack all of our input features together into a **design matrix**:
![[Pasted image 20251007115403.png]]

##### Vector Norms and L2 Vector Norm #LinearAlgebra 
The **norm** of a vector is some measure of that vector's size/length
For the n-dimensional vector $\vec{x}$, the L2 vector norm is:
![[Pasted image 20251007120358.png]]


![[Pasted image 20251007120528.png]]
##### Mean Squared Error with L2 Norms
![[Pasted image 20251007121127.png]]

> [!Question] How Should We Interpret the OLS Problem?
> ![[Pasted image 20251007121541.png]]
> 
> Answer: D. **All of the above**

##### Span #LinearAlgebra 
The set of all possible linear combinations of the columns of $\mathbb{X}$ is called the **span** of $\mathbb{X}$ (denoted $span(\mathbb{X})$), also called the **column space**.
![[Pasted image 20251009151305.png]]

- Intuitively, this is all of the vectors you can "reach" using the columns of $\mathbb{X}$.
- If each column of $\mathbb{X}$ has length **n**, $span(\mathbb{X})$ is a subspace of $\mathbb{R}^n$.

##### Matrix-Vector Multiplication #LinearAlgebra 
A regression model can be written as a collection of predictions, one per data point.
![[Pasted image 20251009151730.png]]

However, we can also think of matrix-vector multiplication by columns. 
We can think of $\hat{\mathbb{Y}}$ as a **linear combination of feature vectors**, scaled by *parameters*.
![[Pasted image 20251009151811.png]]

- In the figure above, there are only two columns (two features) in the design matrix $\mathbb{X}$, excluding the bias column. (Therefore, there will be only two $\theta$'s–$\theta_1$ and $\theta_2$)

Prediction is a Linear Combination of Columns
Our prediction $\hat{\mathbb{Y}}  = \mathbb{X}\theta$ is a **linear combination** of the columns of $\mathbb{X}$. Therefore $\hat{\mathbb{Y}}\in span(\mathbb{X})$. 
- Interpret: Our linear prediction $\hat{\mathbb{Y}}$ will be in $span(\mathbb{X})$, even if the true values $\mathbb{Y}$ might not be. 
- Goal: Find the vector in $span(\mathbb{X})$ that is **closest** to $\mathbb{Y}$

![[Pasted image 20251009152410.png]]

> [!Important]
> This visualization works because we have 3 observations, and two parameters. If there are more parameters and observations, we can't visualize it because the dimension becomes larger than 3. 
> However, this visual intuition still works on larger scale.

> So how do we minimize this distance – the norm of the residual vector (squared)?

##### Orthogonality #LinearAlgebra 
1. Vector $\vec{a}$ and $\vec{b}$ are **orthogonal**  if and only if if their dot product is 0. $a^Tb=0$
This is generalization of the notion of two vectors in 2D being perpendicular.

2. A vector $\vec{v}$ is **orthogonal** to $span(M)$, the span of the columns of a matrix $M$, if and only if $\vec{v}$ is orthogonal to *each column* in $M$. 

![[Pasted image 20251009153156.png]]

![[Pasted image 20251009153406.png]]

So, the **MOST IMPORTANT EQUATION** of OLS is:
$$
\hat{\theta} = (\mathbb{X}^T\mathbb{X})^{-1}\mathbb{X}^T\mathbb{Y}
$$

This exists when $(\mathbb{X}^T\mathbb{X})$ is invertible. How de we know when it's invertible? 

##### Residual Properties
1. When using the optimal parameter vector, our residuals $e=\mathbb{Y}-\mathbb{X}\hat{\theta}$ are orthogonal to $span(\mathbb{X})$. 
2. Since our predicted response $\hat{\mathbb{Y}}$ is in $span(\mathbb{X})$ by definition, $\hat{\mathbb{Y}}^Te=0$, and hence it is orthogonal to the residuals. 
3. For all linear models with an **intercept term**, $\hat{y} = \theta_0 + \theta_1x_1 + \dots + \theta_px_p$, **the sum of residuals is zero**.

##### Does a Unique Solution Always Exist?
![[Pasted image 20251009154449.png]]

Two scenarios where $\mathbb{X}$ is not **full column rank**:
1. If our design matrix $\mathbb{X}$ is "wide"
- If fewer observations than features (n < p+1), $\hat{\theta}$ is not unique.
- We often have n >> p, so this is a less common issue. 
2. If our design matrix $\mathbb{X}$ has features that are **linear combinations of other features**.
- By definition, rank of $\mathbb{X}$ is # of linearly independent columns.
	- Perimeter = 2 * Width + 2 * Height $\rightarrow \mathbb{X}$  is not full column rank. 


> [!Summary]
> 1. Goal of OLS
>    Find the minimizing $\theta$, $\hat{\theta}$, such that the predicted value $\hat{\mathbb{Y}} = X\hat{\theta}$ is closest to the real $\mathbb{Y}$.
> 2. Geometric Interpretation
>    OLS is "a process of projecting Y onto the column space of X".
>    residual: $e=Y-\hat{Y}$ is orthogonal to the column space of X.

---
## The Geometry of Least Squares

[Slides](https://docs.google.com/presentation/d/1jtUsX7SaXh1L4bsNaH9Ye5hj5lRHavqeLffa1WfZyh0/edit?slide=id.g385a59f2f9a_0_2939#slide=id.g385a59f2f9a_0_2939)
![[Pasted image 20251007141748.png]]
- Any $x_{ip}$ represents a **feature** of the dataset.
- Any $\theta_p$ represents a **parameter** of our model
- $\hat{y_i}=x_i^T\theta$

![[Pasted image 20251007141911.png]]

Any prediction vector $\hat{y}$ is a linear combination of the columns of the $\mathbb{X}$ matrix.
![[Pasted image 20251007142152.png]]
- We say that $\hat{y}$ is the **span** or **column space** of $\mathbb{X}$
- In other words: we can add up some combination of the columns of $\mathbb{X}$ to create $\hat{y}$

For MSE loss, our best guess for the true $Y$ vector is the orthogonal projection of the $Y$ vector onto $span(X)$. We can use this fact to deduce the optimal $\vec{\theta}$.
![[Pasted image 20251007142502.png]]

### OLS Equation
$$
\hat{\theta} = (X^TX)^{-1}X^TY
$$

- This expression only works when $X^TX$ is invertible. This only occurs when all columns of $X$ are linearly independent. 

![[Pasted image 20251007143236.png]]


---

---

## Linear Models with scikit-learn and Gradient Descent
[Slide](https://docs.google.com/presentation/d/1LjGudc2zz37J5S8VzK8-lKJxqcP8stoMevBK7fvShHA/edit?slide=id.g2fa1b702420_0_193#slide=id.g2fa1b702420_0_193)

**Calculating OLS with the Normal Equation**

---
##  `sklearn`  to fit our Multiple Linear Regression Model

1. **Initialize** a new model interface
   `my_model = lm.LinearRegression`
2. **Fit** the model to the training data
   `my_model.fit(X, y)`
3. Use fitted model to make **predictions**
   `my_model.predict(X_new)`

To extract the model's **parameters**: `my_model.coef_` and `my_model.intercept_`

Example:
```python
from sklearn.linear_model import LinearRegression
model = LinearRegression()

model.fit(
	X=df[["flipper_length_mm", "body_mass_g"]],
	y=df["bill_depth_mm])
	
model.predict(df[["flipper_length_mm", "body_mass_g"]])

model.intercept_

model.coef_
```
![[Pasted image 20251014123442.png|300]]

---

## Gradient Descent
We're looking for the value $\hat{\theta}$ that minimizes our loss function.
To visualize gradient descent, consider a loss function with <u>only one parameter</u> (excluding the bias term, $\hat{\theta_0}$).

But for now, let's think about a general graph $x, f(x)$. 

Starting from a random guess $(x)$, we can
1. **Face** the path of least resistance
2. **Move** in that direction a little bit
3. **Iterate** until the path of least resistance is to stay put

So how do we find the <u>path of least resistance</u>?
The answer is derivative! 

**Slopes Tell Us Where to Move Along the Horizontal Axis**
![[Pasted image 20251014114149.png]]
We can express it in an equation.
![[Pasted image 20251014114821.png]]

The opposite sign of the derivative at each point tells us the direction of our next guess.
![[Pasted image 20251014115020.png]]

However, this algorithm might result in an infinite oscillation!
![[Pasted image 20251014115222.png|450]]

When we step left or right to move our point downhill, <u>how big of a step</u> should we take each time? 

---
##### Learning Rate

![[Pasted image 20251014115234.png]]

> [!Note]
> The value of $\alpha$ is between (0, 1)
> A simple implementation uses a constant learning rate. $\alpha$ could also decrease over time, or *decay*.

**Improved Algorithm (with learning rate $\alpha$):**
![[Pasted image 20251014115317.png|500]]

When do we **stop updating**? 
- After a fixed number of updates (e.g. T = 1000), OR
- Updates becomes really small.
![[Pasted image 20251014115454.png]]


##### Multiple Minima
What if our initial guess had been elsewhere? 
The algorithm may have gotten "stuck" in a local minimum. :LiAnnoyed:
![[Pasted image 20251014124249.png]]

###### Convexity
![[Pasted image 20251014124356.png]]
In Calculus term: It's concave up in any point in the domain.

For a **convex** function, <u>any local minimum is a global minimum</u>.
- The "arbitrary function" in the earlier demo is non-convex
- **MSE is convex**, which is why it's a popular choice of loss function
- MAE is also convex

Gradient descent is **only guaranteed to converge for convex functions** (given enough iterations and an appropriate step size).
![[Pasted image 20251014124530.png]]

---
### Gradient Descent on a 1D Model
Recall: When modeling, we aim to identify the model parameters $(\hat{\theta})$ that minimize a loss function. 

We will most often use "loss" to refer to a <u>model's average error across the dataset</u>. Also known as the empirical risk (R), cost function, or objective function. 
$$
L(\theta) = R(\theta) = \frac{1}{n}\sum_{i=1}^{n}{l(y,\hat{y})}
$$

**Goal:** choose the value of $\theta$ that minimizes $L(\theta)$, the model's **loss** on the dataset
![[Pasted image 20251014124955.png]]

**Gradient**: The direction of steepest <u>ascent</u> for a function at some specific input. 
![[Pasted image 20251014121934.png]]

### Gradient Descent on high-dimensional Models
Usually, models will have <u>more than one parameter</u> that needs to be optimized.
![[Pasted image 20251014125634.png]]
**Idea**: Expand gradient descent to update our guesses for *all* parameters.


![[Pasted image 20251014125733.png]]

On a 3D (or higher) loss surface, the **gradient** $\nabla_{\vec{\theta}}L$ is a **vector** of partial derivatives.
![[Pasted image 20251014125947.png]]

![[Pasted image 20251014130025.png]]


---
## Feature Functions

Recall that a linear model has a form of $\hat{y} = \theta_0 + \sum_{j=1}^p{x_j\theta_j}$, where $\hat{y}$ is a quantitative continuous variable. 
Our features don't need to be numbers: we could have categorical variables such as names. Additionally, the true relationship doesn't have to be linear, as we could have a relationship that is quadratic. 

In these cases, we often apply **feature functions**, functions that take in some value and output another value. 
This might look like converting a string into a number, combining multiple numeric values, or creating a boolean value from some filter.

If we use $\phi$ to represent the feature function or transformation applied to our data, then our model takes the following form:
$$
\hat{y} = f_\theta(x) = \theta_0 + \sum_{j=1}^p{\phi(x)_j\theta_j}
$$
<center>

</center>

![[Pasted image 20251019221048.png|500]]

---
##### Example Feature Functions
1. **One-hot Encoding**
   - Converts a single categorical feature into many binary features, each of which represents one of the possible values in the original column. 
   - Each of the binary feature columns produced contains a *1* for rows that had the column's label in the original column and *0* elsewhere.

2. **Polynomial Feature**
   - Creates polynomial combinations of features.
   
3. **Normalized/Standardized Feature**
   - Normalizes features so they have a mean of 0 and a standard deviation of 1.


### One Hot Encoding

One technique to deal with non-numeric data is to perform **one-hot encoding** – treat each category as its own binary variable.
![[Pasted image 20251019214528.png]]

---

## Batch, mini-batch, and stochastic gradient descent

![[Pasted image 20251021114849.png]]

**Epoch:** One pass through <u>all</u> n data points while updating the parameters.
For example: we can calculate the **exact** gradient with all n data points (i.e., 1 epoch), as before:
![[image.png]]
This is *one epoch* of gradient descent with *one update* to the parameter vector. 

What if we split one epoch into two pieces, and perform gradient descent on both of them? 
![[image-1.png]]

We can use a *random sample* to *approximate the gradient*
![[image-2.png]]

This optimization algorithm is called **Mini-batch gradient descent**, while the original one (using entire epoch)

We are taking **n/b mini batches, each of size b**.

![[image-3.png]]

> [!Facts]
> - One epoch of mini-batch gradient descent updates will get you <u>closer</u> to a minimum of a function than one epoch of gradient descent update.
> - One parameter update of mini-batch is less computationally expensive than one parameter update of gradient descent. 
> - One epoch of gradient descent updates (one update) is less computationally expensive than one epoch of mini-batch gradient descent updates (n/b updates) .

![[image-4.png]]

Taking mini-batch gradient descent to extreme, we can take b = 1 to have **Stochastic Gradient Descent (SGD)**

![[image-5.png]]



## Feature Engineering
### One-hot Encoding
![[Pasted image 20251023111415.png]]

The one-hot encoded features can then be used in the design matrix to train a model. 
![[Pasted image 20251023111451.png]]

Interpreting the `day_Fri` coefficient:
When interpreting a coefficient, try setting other parameters as 0 (even though that doesn't make sense)
![[Pasted image 20251023111615.png]]

The problem is that any set of one-hot encoded columns will always sum to a column of all ones:
![[Pasted image 20251023111817.png]]
If we also include a bias column in the design matrix, there will be **linear dependence** in the model. $\mathbb{X}^T\mathbb{X}$ is not invertible, so our OLS estimate fails. 

How to solve?
1. Designate a one-hot encoded column as a **reference level** and remove the column from X.
2. Do not include a bias column (i.e., **remove the intercept**)
3. Regularize

![[Pasted image 20251023112001.png]]
This choice is about **interpretation**. Predictions are always the same for Options 1 and 2.

What happens if we omit the `day_fri` column and include an intercept?
![[Pasted image 20251023112051.png]]

---
### Polynomial Features
![[Pasted image 20251023112454.png]]

$$
\hat{y} = \theta_0 + \theta_1(hp) + \theta_2(hp^2)
$$
This is still a **linear model**. Even though there are non-linear features, the model is linear with respect to $\theta$ (though not linear with respect to *hp*.
![[Pasted image 20251023112615.png]]

What if we add more polynomial features? 
![[Pasted image 20251023112651.png]]

![[Pasted image 20251023112714.png]]
As we continue to add more polynomial features, the MSE decreases.
Equivalently: As the **model complexity** increases, its *training error* decreases.
![[Pasted image 20251023112754.png|775]]

Given **N** data points with different x-values, we can always find a polynomial of degree **N-1** that goes through all those points. 
![[Pasted image 20251023113141.png]]

![[Pasted image 20251023113126.png]]

Complex models are sensitive to the specific dataset used to train them. 
In other words, they have high **variance**, because the fitted model will **vary** a lot across different training samples, even if they were randomly drawn from the same population! 
![[Pasted image 20251023113248.png]]

We know that we can **decrease training error** by increasing model complexity.
However, models that are too complex (e.g., high-degree polynomial) do not generalize well. 
![[Pasted image 20251023113503.png]]


## Cross-Validation

### Training, Test, and Validation Sets

A **test set** is a portion of our dataset that we "hold out" from model training.
- The test set is only used <u>once</u> to compute the performance (MSE, RMSE, etc) of the model after model fitting is finalized. 

> [!Important] Problem
> What if we are dissatisfied with our **one-time** test set performance? We can't go back and adjust our model–that's cheating!
> We'd be *factoring in information from the test set* to redesign our model. The test set would no longer fairly represent the performance on unseen data.

A **validation set** is a "held-out" portion of the *training set* that can be used **more than once**.
- Train model on training set. Evaluate model on the validation set. Adjust model. <u>Repeat.</u>
- At the very end, evaluate on the test set <u>once</u>.
![[Pasted image 20251023114907.png]]

![[Pasted image 20251023114043.png]]
> Variance: How much our model changes if fit to a new random sample of data. 

### K-Fold Cross-Validation
A **fold** is a chunk of data.
- Our training data has 5 folds, each containing 20% of the data. 
![[Pasted image 20251023115018.png|200]]
In **cross-validation (CV)**, we evaluate the model on *each* of these folds

For a dataset with K folds:
- Pick one fold to hold out.
- Train model on data from every other fold.
- Compute the error on the held-out fold.
- Repeat for all K Folds

The **cross-validation (CV) error** is the average error across all K held-out folds. 
![[Pasted image 20251023115206.png]]

![[Pasted image 20251023115728.png]]


#### Hyperparameters
Cross-validation is often used for **hyperparameter** selection.

**Hyperparameter**: A parameter of a learning process chosen <u>by us</u>.
- Cannot solve for hyperparameters via calculus, OLS, gradient descent, etc.
- Examples
	- Degree of polynomial model
	- Gradient descent learning rate, $\alpha$
	- Regularization penalty, $\lambda$

![[Pasted image 20251023120039.png]]


> [!Summary]
> ![[image-6.png]]
## Regularization

**Regularization** restricts complexity by limiting the magnitudes of the model parameters $\theta_i$'s.
Example: The sum of all absolute parameters could be no longer than some number Q. 
$$
\sum_{j=1}^{p}|\theta_j| \leq Q
$$

![[image-7.png]]

We've given the model a **budget** for how much weight it can assign to each feature. 
Assign larger $\theta_j$ only to the **most predictive features**. Use your budget where it counts! 

![[Pasted image 20251023121449.png]]


When we apply the constraint $\sum_{j=1}^{p}|\theta_j| \leq Q$, only parameter combinations inside the diamond are allowed. (Q some arbitrary number)
![[Pasted image 20251023121524.png|500]]

Size of Q
![[Pasted image 20251023121600.png]]

When Q is very small, parameters are set to (essentially) 0.

If the model has no intercept term:
$\hat{\mathbb{Y}} = (0)x_1+(0)x_2=0$
If the model has an intercept term:
$\hat{\mathbb{Y}} =\theta_0 + (0)x_1+(0)x_2=\theta_0$

Remember: The **intercept term is excluded** from the constraint. Otherwise, we bias towards predicting 0 instead of the mean of Y.

#### L1 Regularization (LASSO)
In **L1 regularization**: Find $\theta_j$'s that minimize the objective function: 
![[Pasted image 20251023123031.png]]

By the Lagrangian Duality, these two problems are equivalent
![[Pasted image 20251023123052.png]]
$\lambda$ is the **regularization penalty hyperparameter**. When $\lambda$ is large, larger $\theta_j$'s are penalized $\rightarrow$ model will adjust by reducing $\theta_j$'s and decreasing complexity. 

How to choose the best value for $\lambda$? Cross-validation!

L1 regularization is also called **LASSO**: "least absolute shrinkage and selection operator".

In `sklearn`, we use the `Lasso` model class
```python
import sklearn.linear_model as lm
lasso_model = lm.Lasso(alpha=1) # alpha represents lambda
lasso_model.fit(X_train, Y_train)
lasso_model.coef_
```

##### Pitfalls of Unscaled Data
The features with larger values will naturally contribute more to $\hat{\mathbb{Y}}$  for each observation. 
- Compared to $hp^8$, LASSO model needs to "spend" more of its parameter budget on $hp$.
![[Pasted image 20251023123546.png]]

Ideally, our data should all be on the same scale.
- One approach: Standardize the data. Subtract mean and divide by SD.
$$
z_k = \frac{x_k-\mu_k}{\sigma_k}
$$
```python
lasso_model_scaled = lm.Lasso(alpha=1)
lasso_model_scaled.fit(X_train_standardized, Y_train)
lasso_model_scaled.coef_
```

#### L2 Regularization (Ridge)
We could have applied a different constraint to our parameters: The sum of their *squares* must be less than some number Q. 
![[Pasted image 20251023123728.png]]

As with L1 regularization, we can express this constraint in two forms:
![[Pasted image 20251023123747.png]]
L2 regularization is commonly called **ridge regression**.
```python
import sklearn.linear_model as lm
ridge_model = lm.Ridge(alpha=1)
ridge_model.fit(X_train, Y_train)
ridge_model.coef_
```

**LASSO vs. Ridge** Regression
![[Pasted image 20251023123930.png]]


![[Pasted image 20251023122910.png]]

## Defining Distributions
- Random variables are random – they take on a given value with certain probability.
- The distribution of an RV describes the probability that the variables takes on any possible value. 

The distribution of the random variable $X$ tells us
$$
P(X = x) = ?
$$
for any given value of $x$ that $X$ could possibly take on

e.g., $x$ = face of a flipped fair coin 
$P(X = 1) = 0.5$ 
$P(X = 0) = 0.5$

**Expectation**: what value we "expect" the variable $X$ to have 
$$
\mathbb{E}(X) = \sum{xP(X=x)}
$$
Coin Example: $\mathbb{E}(X) = 1\cdot(0.5)+0\cdot(0.5)=0.5$

**Variance**: how much we "expect" the variable $X$ to vary from $\mathbb{E}(X)$.
$$
Var(X) = \mathbb{E}((X-\mathbb{E}(X))^2)
$$

**Standard Deviation**: a sense of how $X$ varies, in the units of $X$
$$
SD(X) = \sqrt{\mathbb{E}((X-\mathbb{E}(X))^2)}
$$


## Bernoulli Distribution 
- Say we have two possible outcomes: something happens, or it doesn't
	- For example, we take a flyer from Sproul, or we don't
	- Often represented as an indicator, $I$
- We represent one of the outcomes with "1", and the other with "0".
	- 1: we take the flyer
	- 0: we don't 
$$
\text{Bernoulli}(p) :
\begin{cases}
P(I = 1) = p \\
P(I = 0) = 1 - p
\end{cases}
$$
- $\mathbb{E}(I) = p(1) + (1-p)(0) = p$
- $Var(I) = p(1-p)$

> [!Important]
> Bernoulli Distribution is different from Binomial Distribution. 

## Binomial Distribution
We use binomial distribution when:
- Sampling from two different categories, <u>several times</u>. We call one category a "success", and the other a "failure".
- The probability of success is the same with every trial.
- The outcome of any trial doesn't affect the outcomes of the others (independent)

The probability of $k$ successes out of $n$ trial is:
![[image-8.png]]
- $n$ choose $k$: $\begin{pmatrix}n\\k\end{pmatrix} = \frac{n!}{k!(n-k)!}$ 

Another perspective: we're doing several repeated Bernoulli trials! 
- If Sproul has $n$ flyers, we decide whether or not to take a flyer $n$ times

If we represent any instance of taking/not taking the flyer as $I_m$, we can directly add the expectation from our Bernoulli example $n$ times:
$$
\begin{align} 
\mathbb{E}(X_{Bin}) 
 &= \mathbb{E}(I_1+I_2+\dots+I_n) \\
 &= \mathbb{E}(I_1) + \mathbb{E}(I_2) + \dots + \mathbb{E}(I_n)\\
 &= p + p + \dots + p \\
 &= np \\
Var(X_{Bin}) &= np(1-p) 
\end{align}
$$
