---
title: "Ensemble Learning: Bagging, Random Forests, and Boosting"
date: "2026-10-07"
category: "ml-ds"
legacySlug: "data-144-data-144-week-7"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# Ensemble Learning: Bagging, Random Forests, and Boosting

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

