---
title: "Decision Trees: Impurity, Splits, and Overfitting"
date: "2026-09-16"
category: "ml-ds"
legacySlug: "data-144-data-144-week-4"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# Decision Trees: Impurity, Splits, and Overfitting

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

