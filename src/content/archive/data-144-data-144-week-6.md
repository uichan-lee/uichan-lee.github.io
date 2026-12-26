---
title: "Evaluating Models with Metrics and Cross-Validation"
date: "2026-09-30"
category: "ml-ds"
legacySlug: "data-144-data-144-week-6"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# Evaluating Models with Metrics and Cross-Validation

## Error Metrics

How do we measure the *goodness* of the trained model?

**Loss Functions**:
- Designed to provide the best chance for model convergence
- Intended to correlated with model fit to data

**Error metrics** (loose term: *evaluation metric*) are:
- Meant to be proxies for outcome you care about (in the domain)
- Selection of error metric is application dependent
- Can be incorporated into training to inform the stopping criterion
- Can be used in *model selection*

> For the same problem, different models can look better performing based on the error metric we are evaluating them on.

How do we define the **"goodness"** of your model?
- Its ability to <u>generalize</u> to unseen data (use validation set)
- What can affect generalization goodness?
	- Choice of:
		- Algorithm
		- Hyper parameter values
		- Training data
		- Random initializations (can affect accuracy)
	- Each set of choices (i.e. models) can result in different generalization goodness

![[Pasted image 20261001234110.png|642]]

---
### Confusion Matrix-based Metrics

**Classification Metrics**
![[Pasted image 20261001234953.png]]

![[Pasted image 20261001235017.png]]


**Area Under the Receiver Operating Characteristic Curve (AUC)**
- probability that a randomly chosen positive example scores above a randomly chosen negative example (half credit for ties).

![[Pasted image 20261002000059.png]]
- Binary ROC-AUC accepts ranking scores, including unbounded decision scores. Hard labels also yield an AUC, but discard ranking information.

> [!NOTE] Other ways to compare classifiers
> - **Speed:** computational costs
> - **Robustness:** ability to deal with noise (generalization on the out of sample distribution data)
> - **Scalability:** ability to deal with large sets of data
> - **Interpretability:** levels of understanding provided (why is it making that decision?)
> 	- Decision trees are great at interpretability



---
### Error Metrics for Numeric Predictions

(regression metrics)

![[Pasted image 20261001235926.png]]
- RMSE (squaring) penalizes outliers more than MAE



---
## Cross-Validation

- **k-fold:** tuples randomly partitioned into *k* mutually exclusive subsets
- **Leave-one-out:** *k* = number of tuples
- **Stratified:** class distribution of the tuples in each fold is approximately the same as that in the initial data

> [!EXAMPLE] Cross-Validation Example
> ![[Pasted image 20261002001632.png]]
>
> ![[Pasted image 20261002001945.png]]
>
> ...
>
> ![[Pasted image 20261002002124.png]]

**CV Considerations:**
- If evaluating multiple classifiers, always use exact same fold assignments
- Usually summarize held-out fold scores. Pooled out-of-fold metrics can differ from the mean fold score, particularly for AUC and RMSE.
- Hyper parameter search?
- Relation to validation split/hold out?

