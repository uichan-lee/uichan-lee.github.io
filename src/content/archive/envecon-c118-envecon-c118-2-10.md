---
title: "Regression Recap"
summary: "A recap of simple linear regression, goodness-of-fit (R²), log/linear transformations, and the assumptions underlying OLS."
date: "2026-02-10"
category: "econometrics"
legacySlug: "envecon-c118-envecon-c118-2-10"
attachmentDir: "envecon-c118"
sourceCourse: "ENVECON C118"
lang: "en"
---
> [!example]
> **Worked Example 1**
> ![[image-82.png]]
> Answer: 2
>
> ---
> **Worked Example 2**
> ![[image-83.png]]
> Answer: 3
> 
> $R^2$ (Coefficient of Determination) is a measure used in regression analysis to determine how well the statistical model predicts an outcome. 
> **Mathematical Meaning**: It represents the <u>proportion of the variance</u> for a dependent variable (test scores) that's explained by an independent variable (class size) in a regression model.

## Regression Interpretation
![[image-84.png]]
($\hat\sigma_x$ on the denominator)

![[image-85.png]]

### Goodness of fit: $R^2$
![[image-86.png]]
![[image-87.png]]
> [!EXAMPLE] Real Estate Example
> ![[image-88.png]]
>
> **Interpreting the Slope**
> ![[image-89.png]]
> $\hat\beta_0 = 200$ means that a house with - square feet would have a predicted price of \$200,000. 


![[image-90.png]]
## Transformations
![[image-91.png]]

### Log-Linear Model
$$
\log{Y_i} = \beta_0 + \beta_1 X_i + \epsilon_i
$$
![[image-92.png]]
### Linear-Log Model

![[image-93.png]]
> [!NOTE] Summary
> ![[image-94.png]]


## Assumptions of Linear Regression
![[image-95.png]]


