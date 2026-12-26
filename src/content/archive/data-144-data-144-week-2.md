---
title: "Preparing Features and Labels for Machine Learning"
date: "2026-09-02"
category: "ml-ds"
legacySlug: "data-144-data-144-week-2"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# Preparing Features and Labels for Machine Learning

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

