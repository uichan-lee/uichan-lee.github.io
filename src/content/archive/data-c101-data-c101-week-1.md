---
title: "Data Engineering: Warehouses, Lakes, and Lakehouses"
date: "2026-08-27"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-1"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# Data Engineering: Warehouses, Lakes, and Lakehouses

![[Pasted image 20260827125433.png]]

- Data engineering supports reliable data pipelines and systems.
	- ML/AI engineering includes developing and operationalizing models; responsibilities vary by organization.

![[Pasted image 20260827130605.png]]



## 1. What Data Engineering is

Data science is often introduced through analysis on an already prepared dataset. Practical work also requires the systems that make that dataset usable.

Conventional data science assumes:

- one clean, static, rectangular dataset
- data fits in memory
- one analyst/scientist
- clear objectives
- focus on statistics/ML

Real-world data science requires much more **data engineering**: collecting, moving, cleaning, transforming, integrating, organizing, storing, and processing messy, large, dynamic data.

One useful analogy is that data engineering is the **plumbing/infrastructure** supporting data science. When it works, you barely notice it; when it fails, everything breaks.

---

## 2. Why Data Engineering matters

Three main reasons:

**First, most real-world DS/AI work involves data engineering**, not just ML code. Cleaning, restructuring, moving, and processing data often dominate the work.

**Second, data engineering is a major job category.** Common responsibilities include:

- Data Scientist → statistics/ML analysis
- Data Engineer → scalable workflows + infrastructure
- ML/AI Engineer → data engineering specialized toward operationalizing ML/AI

**Third, Data 101 gives you a systems perspective.** Instead of only asking whether an algorithm is statistically correct, you begin asking whether a workflow is efficient, scalable, reliable, and appropriate for large data.

---

## 3. AI does not eliminate the need for Data Engineering

Automation still depends on well-designed data systems.

AI can help, but expertise is still necessary because otherwise you cannot reliably:

- steer AI in the right direction
- validate the result
- identify hidden assumptions
- detect corner cases
- make appropriate engineering trade-offs

Understanding the systems underneath AI and data workflows remains useful even as individual tools change.

---

## 4. Understanding **data systems**

Data systems are easier to compare through **major categories and underlying principles** than through a list of products. Those principles help identify the right system for a workload.

A useful design principle:

> Don’t memorize buzzwords; understand the design philosophy behind them.

---

## 5. Two foundational paradigms: Code-centric vs Query-centric

This is one of the most important conceptual distinctions.

#### Code-centric

Mental model:

```
Files → General-purpose code
```

Typical components:

- S3 / HDFS / cloud file storage
- Spark
- Python / pandas
- metadata may be managed separately

You have more programming freedom, but less built-in structure/discipline.

#### Query-centric

Mental model:

```
Tables → SQL / queries
```

The data system manages tables, schemas, metadata, and execution. The user says **what result they want**, while the database decides much of **how to execute it**.

This distinction later connects strongly to:

```
Code-centric ↔ Data Lake ↔ Agility
Query-centric ↔ Data Warehouse ↔ Governance
```

---

## 6. Data Preparation vs Data Integration

Two different philosophies:

#### Data Preparation

The person closest to the data prepares it for a particular use case.

Characteristics:

- use-case-specific
- fit for purpose
- self-service

This is close to the workflow students often see in Data 100: get some data, clean it yourself, then analyze it.

![[Pasted image 20260908160939.png]]

#### Data Integration

Organizations instead may want centrally managed data.

Characteristics:

- source of truth
- governed
- secure
- audited
- managed

Organizational data such as contracts, student information, and grants requires shared access rules and consistent definitions.

![[Pasted image 20260908160950.png]]

---

## 7. Traditional Data Warehouse

The traditional enterprise solution is a **Data Warehouse**.

Core idea:

> A centrally organized, trusted **single source of truth**.

Traditionally, data enters through **ETL**:

```
Extract → Transform → Load
```

- Extract: retrieve from source systems
- Transform: clean/restructure into a common schema
- Load: save into the warehouse

ETL can become a central organizational workflow when downstream analysis depends on consistently prepared data.

---

## 8. ETL vs ELT

**Traditional warehouse:**
```
E → T → L
```

- Transform **before** putting the final data into the warehouse.
- Usually managed by a team of database administrators.
![[Pasted image 20260908161132.png]]

<br>

**Modern cloud warehouse:**
```
E → L → T
```

- Load first, then transform inside the warehouse, commonly using SQL.
- Newer perspective.
- Allowing more lack of structure in the loading data.
![[Pasted image 20260908161215.png]]

ELT can shorten initial setup by deferring transformations, but performance, expertise, and cost depend on the platform and workload.

A useful mental model:

> **Load ≈ save/write into the target system.**

---

## 9. Why Data Lakes appeared

Warehouses have <u>disadvantages</u>:
- expensive
- expect some structure
- transformation requires engineering effort

So the industry asked:

> Why not just store the raw data cheaply first?

That leads to the **Data Lake**.

![[Pasted image 20260908161440.png]]

Basic philosophy:

```
Extract → Load/Store → Transform when needed
```

Instead of deciding everything upfront, data is dumped into cheap storage and processed later for specific use cases. Data lakes are commonly associated with code-centric tools such as Spark.

---

## 10. Why save so much raw data?

Raw data can preserve options for future analysis:

> Once data is lost, it cannot necessarily be recovered.

You cannot predict which measurement will become useful later. Therefore, retaining raw information can be valuable.

This is one major motivation behind the data-lake philosophy.

---

## 11. Warehouse vs Lake = two extremes

#### Data Warehouse

```
Design schema first
→ transform
→ managed data
```

- single source of truth
- centrally organized
- trusted
- governed
- structured

#### Data Lake

```
Store first
→ transform on demand
```

- broad landing zone
- cheap storage
- raw/heterogeneous data
- flexible
- often code-centric

These are useful endpoints for comparing storage and governance choices.

![[Pasted image 20260908161557.png]]

---

## 12. Modern systems combine them

![[Pasted image 20260908161654.png]]

Modern architectures are often not pure lake or pure warehouse.
- We need **data warehouse** for certain data that need to be <u>tightly governed and managed</u>.
	- Student grade, employee salary, etc.
- We need **data lake** when you want to <u>move quickly</u>.
	- Apply machine learning and analyze the data quickly.
	- Want to store the data as close as the raw form.

**ETLT** or other permutations.

Some datasets can also enter the warehouse directly.

---

## 13. Lakehouse

A **Data Lakehouse** is a modern attempt to combine:

```
Data Lake flexibility
+
Data Warehouse management/governance
```

A lakehouse adds capabilities such as metadata management and governance to lake-style storage.

You do not need to think of it as a completely separate universe; conceptually it sits between the two traditional extremes.

---

## 14. Moving away from a warehouse creates new problems

![[Pasted image 20260908163058.png]]

Once data becomes distributed across a lake, you need additional systems for:

#### Data Discovery / Assessment

How do you find the right dataset and determine whether it is useful?

#### Metadata

Data about your data
- what exists
- relationships
- who used it
- how it was used
- version changes

#### Data Quality & Integrity

How do you know whether data has become corrupted, stale, or degraded over time?

So the modern data ecosystem becomes much more than simply “storage.”

---

## 15. The central trade-off

This is probably the **single most important takeaway**:

### Governance ↔ Agility

The trade-off runs through the storage, access, and governance choices above.

Think:

|Governance|Agility|
|---|---|
|control|flexibility|
|accountability|empowerment|
|accuracy/consistency|speed|
|centralized|self-service|
|Data Warehouse tendency|Data Lake tendency|
|query-centric tendency|code-centric tendency|

Neither side is universally superior.

The correct system depends on:

- organization
- users
- workload
- accuracy requirements
- scale
- speed requirements

> [!NOTE] On-prem VS Cloud
> - **On-premises (On-prem)**: Every customer owns a bunch of machines where their data system runs.
> 	- Pro: Customer knows where the database is running.
> 	- Con: As the demand grows, scaling becomes harder.
> - **Cloud**: Customer pays as much as they use. Better scalability.

