---
title: "ML Problem Framing, Feature Preparation & Evaluation"
summary: "Selecting machine learning objectives, preparing features and labels, and evaluating models with error metrics and cross-validation."
date: "2026-10-08"
category: "ml-ds"
legacySlug: "data-144-ml-framing-evaluation"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
sources:
  - course: "DATA 144"
    term: "Fall 2026"
    chapters:
      - "Intro: Model Objectives"
      - "Week 2: Feature & Label Prep"
      - "Week 6: Metrics & Cross-Validation"
lang: "en"
---
## Choosing the Right Objective for Machine Learning

## Model Objectives
### Local Optimization vs. Strategic Goals

- **Local optimization**
	- Increasing accuracy (hyper parameter tuning, feature selection, ensembling)
- **Strategic goals**
	- What design is the ML benefitting? Would simple statistic work just as well?

> Strategy comes first!


> [!EXAMPLE] Ex 1. Selecting "For You" Videos
> What outcome might you want to achieve with your selection criteria?
> - Maximize **engagement** (likes/comments/shares)
> - Maximize **network growth** (follows)

**General ML approach to classification:**
1. Create features of the video $(p_n)$
2. Create features of the viewer $(u_n)$
3. Choose outcome to optimize $(Y)$
4. Learn historical relationship between features and outcome

![[Pasted image 20260902152132.png]]

> [!EXAMPLE] Ex 2. Instagram Comment Highlighting
> ![[Pasted image 20260902152414.png|400]]
> Q. What algorithm would Instagram use for their **Comment Highlighting**?
> - Interaction with accounts? (simple, no ML required)
> - Most liked / Most replied (also simple, no ML required)
> - maximum engagement time (ML)

> [!EXAMPLE] Ex 3. Personalized Chatbot-based Tutoring
> ![[Pasted image 20260902152737.png]]
> Q. What *outcome* is the Chatbot trying to optimize?
> - Engagement Time? (Students wouldn't like it)
> - Exam Score? (Unlikely; then it would just tell the answers)
> - Mastery? (How is mastery defined?)

> Different things to maximize. Different things to consider.

### Representation Learning

![[Pasted image 20260903233808.png]]

---

## Preparing Features and Labels for Machine Learning

## Data Preprocessing

> **Terminology** (synonyms grouped)
> - <u>instance</u>, rows
> - <u>feature</u>, attribute, column
> - <u>target</u>, label

![[Pasted image 20260902161330.png]]
- Feature Engineering as a form of:
	- Summarization: replacing multiple instances with their column value averages
	- Kernelization: (simplification) passing a set of features through a function that produces higher-order features.
		- Simple feature engineering: producing a new column that is the log of another column.
	- Representation Learning

![[Pasted image 20260902161929.png]]
- Most common form of representing data to a model
	- This dataset (matrix) can be expressed by: $X^n_m$
		- $n$ number of instances
		- $m$ number of features
	- Slight differences for: *time series* and *networks*

![[Pasted image 20260902161953.png]]![[Pasted image 20260902162014.png]]

> [!NOTE] Feature Types
> Feature types: `Binary`, `Numeric`, `Ordinal`, `Nominal`
> 1. [1.3, 52, -34, 77]
> 	- Type: *Numeric*
> 	- How can it be represented: *As-is or normalized*
> 2. [yes, no, no, yes]
> 	- Type: *Binary*
> 	- How can it be represented: *0s and 1s*
> 3. ["advanced", "proficient", "beginner", "advanced"]
> 	- Type: *Ordinal*
> 	- How can it be represented: *Ordered numeric*
> 4. ["labrador", "poodle", "beagle", "poodle"]
> 	- Type: *Nominal*
> 	- How can it be represented: *One-hot encoding*
> 5. ["California", "Colorado", "Arizona", "Florida"]
> 	- Type: *Nominal*
> 	- How can it be represented: *One-hot, numeric proxy*

Where does the target (label) come from?
1. An existing feature that may be missing from some instances
2. A hand labeled feature
3. A future outcome observed after prediction time, paired with features available at prediction time.

---

---

## Evaluating Models with Metrics and Cross-Validation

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
