---
title: "Choosing the Right Objective for Machine Learning"
date: "2026-09-02"
category: "ml-ds"
legacySlug: "data-144-data-144-introduction"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
lang: "en"
---
# Choosing the Right Objective for Machine Learning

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

