---
title: "Data Transformations, Window Functions, and Robust Outlier Handling"
date: "2026-10-06"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-7"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# Data Transformations, Window Functions, and Robust Outlier Handling

## Data Preparation II: Value Transformations

After you've restructured your data, you will likely need to **transform values** (data wrangling / data cleaning). But as we've seen, some value inconsistency may simply arise from structural transformations.

There are many value transformations:
- String transformations
- Numeric calculations

Typical transforms include (names may vary):
- **Split** a string into separate rows/columns.
	- Often by *position or delimiter*
	- Sometimes via *parsing*: e.g. counting nested parentheses (e.g. JSON/XML row splits)
- **Count Matches**: Create a new column with the count of matches of a pattern in a string column
- **Extract**: Create a column of substrings derived from another column
- **Replace** a (sub)string with a constant, a "captured group", or any string formula (e.g. lowercase, trim, etc)

There are any number of reasons to transform data via numerical calculation. Typical calculations:
- **Scalar** functions
- **Aggregate** functions
- **Window functions**: basic, inverse-distribution, hypothetical-set

Calculations look fairly similar across languages. We focus on SQL.

---
### Scalar Functions

A **scalar function** is a function on atomic values.
- In the relational model, this is a function on
	- *constants* and
	- *individual attributes of a single relational tuple*

> Our definition for a **scalar** is a <u>value for any individual attribute.</u>

> [!QUESTION]
> ![[Pasted image 20261009192711.png]]
>
> Answer: **E. 4**
> Scalar functions: `%` (modulo), `CONCAT`, `year::text` (typecast), `LPAD`

![[Pasted image 20261009192931.png]]

Because it is per-record, the processing engine has several options for efficiency:
- Run *in parallel* on many different records
- Free up memory from one invocation before starting another (*memory reuse*)
- Use *pipelining* to execute scalar functions "on-the-fly" as tuples are emitted
	- e.g., while accessing the data via a Sequential/Index Scan

> [!NOTE] User-Defined Functions (UDFs)
> Some DMBSs allow you to define scalar functions of your own.
> - Postgres supports Python and Java
>
> ```sql
> CREATE EXTENSION plpython3u;
> CREATE OR REPLACE FUNCTION pyhash(s text)
>     RETURNS text
> AS $$
> 	## Python text goes here, can reference variables
> 	import hashlib
> 	m = hashlib.sha256()
> 	m.update(s.encode('utf-8'))    # hashlib expects bytes
> 	return m.hexdigest() # return a text
> $$ LANGUAGE plpython3u;
>
> SELECT pyhash('Joe'), pyhash('Joel');
> ```

---
### Aggregate Functions

**Aggregate functions** take a *set (or vector) of values* as their input.

![[Pasted image 20261009193855.png]]

Aggregate functions will not return an answer until a *full pass* on the data! This <u>blocking</u> makes them time-consuming for big datasets.

- Possible speed-ups?
	- **Table samples**, but have to make sure to have "enough" to get statistically meaningful results.
	- notice some aggregation functions doesn't work on samples! (min, max; mostly okay)

![[Pasted image 20261009194637.png|686]]
- key difference between (1) and (2) is that (1) guarantees N number of rows, but (2) doesn't (depend on probability)

```sql
EXPLAIN (VERBOSE true)
SELECT name_first, name_last, year_id,
	MIN(hr), MAX(hr), AVG(hr), STDDEV(hr), SUM(hr)
FROM batting b, people p
WHERE b.player_id = p.player_id
GROUP BY name_last, name_first, year_id
ORDER BY max DESC
LIMIT 10;
```

---
### Window Functions

**Window functions** consider rows beyond the current row (a **window**) in calculation.
- *Without* collapsing rows into groups; rows retain their separate identities.
- Plus leverage *order* as a first-class citizen in processing

Generally useful primitive in data science with applications like:
- Normalizing an attribute using a group average
- Smooth a value based on sliding windows
- Compute a cumulative sum, e.g., total amount earned
- Compare a given attribute value with the previous, e.g., daily change
- Compute rank of a given value

```sql
<window or agg_func> OVER (
	[PARTITION BY <...>]
	[ORDER BY <...>]
	[ROWS BETWEEN <...> AND <...>]
)
```

![[Pasted image 20261009200258.png]]

![[Pasted image 20261009200822.png]]

![[Pasted image 20261009200828.png]]![[Pasted image 20261009200841.png]]
- Partition -> Order by attribute -> Compute derived aspects (`RANK` for example)

A window function can partition and order rows:
![[Pasted image 20261009201319.png]]



Now we add final fourth step, selecting the frame of interest within the partition.
![[Pasted image 20261009201358.png]]

Example:
![[Pasted image 20261009201527.png]]
`row_start`, `row_end` general syntax:
- `UNBOUNDED PRECEDING`
- `UNBOUNDED FOLLOWING`
- `CURRENT ROW`
- `offset PRECEDING`
	- ex) `ROWS BETWEEN 3 PRECEDING AND CURRENT ROW` = `ROWS 3 PRECEDING`
- `offset FOLLOWING`


For the example above, `UNBOUNDED PRECEDING AND 1 PRECEDING` selected all the way from the beginning to one before of each element in the window. The row with age = 30 in MacArthur has no preceding rows, so it have `NULL` `a_sum` value.

![[Pasted image 20261009202058.png]]

#### More Window Functions

![[Pasted image 20261009203538.png]]

The value at a particular "position" in a distribution
- SQL: use `WITHIN GROUP` (ORDER BY...)

Example:
- "Tukey numbers" (min, quartiles, max, avg) for home runs
- plus "p99" for home runs (since homeruns/year is heavy-tailed distribution)

```sql
SELECT MIN(HR),
	percentile_cont(0.25) WITHIN GROUP (ORDER BY HR) AS p25,
	percentile_cont(0.50) WITHIN GROUP (ORDER BY HR) AS median,
	percentile_cont(0.75) WITHIN GROUP (ORDER BY HR) AS p75,
	percentile_cont(0.99) WITHIN GROUP (ORDER BY HR) AS p99,
	MAX(HR),
	AVG(HR)
FROM batting;
```

The position of a value in a distribution (even if the value wasn't in the data)
- PostgreSQL: `rank`, `dense_rank`, `percent_rank` and `cume_dist`

Example: Would I be in the top 0.1% if I hit 4 homeruns?
```sql
SELECT 4 AS hypothetical,
	rank(4) WITHIN GROUP (ORDER BY HR DESC),
	dense_rank(4) WITHIN GROUP (ORDER BY HR DESC),
	percent_rank(4) WITHIN GROUP (ORDER BY HR DESC) * 100 AS pct_rank,
	cume_dist(4) WITHIN GROUP (ORDER BY HR)
FROM batting;
```
![[Pasted image 20261009203944.png]]

---

### Granularity Transformation

Data is often recorded and/or released at **different granularities**. Two related concepts:
- *Discretization of numerical granularity*: Measurement has a certain granularity.
	- Continuous value in the physical world is discretized ("rounded" / quantized) into a digital measurement
	- Encoded as a fixed number of bits
	- Approximation/truncation due to physical device capabilities and digitization
- *Data hierarchy granularity*: Numerical data is measured in a **hierarchy** of units
	- seconds → hours → minutes → days
	- mm → cm → m → km
	- Non-numerical hierarchies also exist!
		- car → vehicle → thing
		- species → genus → ... → kingdom → domain

#### Hierarchical Granularity

In this context, a **hierarchy** dictates the transformation into smaller/larger granularities.
Three categories of hierarchies, roughly:
- **Explicit hierarchy**, e.g., via a hierarchy table
- **Time hierarchy**, e.g., by second, by minute, hourly, daily, ...
- **Space hierarchy**, e.g., geolocation of a physical phenomenon

##### Explicit Hierarchies

Many **hierarchical models** of the world.
- Domain, Kingdom, Phylum, Class, Order, Family, Genus, Species
- City, County, State, Nation
- {Cars, Trucks, Planes} → Vehicles

![[Pasted image 20261009233515.png]]

##### Space-Time Hierarchies

The most common dimensions of data
![[Pasted image 20261009233904.png]]

> [!CAUTION] Space and Time Hierarchies
> Space hierarchies can often be complex, because of *geopolitics*.
> - U.S. congressional districts may span parts of countries
> - Not all countries are recognized by the United Nations
> - Often not strict hierarchies; have overlaps
>
> Time hierarchies are common:
> - msec < sec < min < hour < day < month < year < ...
> - Timezones, etc. complicate hierarchies
> Many time subdivisions are periodic: seasons, months, day of week, etc.


#### Changing Granularity

**"Roll UP"**: Transform to *coarser* grain (e.g., go *up* in a hierarchy)
**"Drill Down"**: Transform to *finer* grain (e.g., go *down* in a hierarchy)

Operators:
- pandas/SQL: `GROUP BY` / Aggregation with different groups
- R terminology: Split-Apply-Combine

![[Pasted image 20261010000026.png]]

![[Pasted image 20261010000137.png]]
- Drill down requires having the finer-granularity attribute!
- If you don't have it, you have to *sample from a model*

As you go finer in granularity (drill down), it's more likely to have a *sparse* tensor.
![[Pasted image 20261010000840.png]]

> [!IMPORTANT] Roll-Up and Statistics
> **Roll up** effectively computes the *marginal distribution*.
> - `GROUP BY` / `COUNT(*)` queries are *empirical probability distributions*!
> 	- (with some normalization by the overall count)
> - Roll-up has fewer grouping columns and thus sums the probabilities across a subset of dimensions.
>
> ![[Pasted image 20261010001135.png]]

> [!IMPORTANT] Drill-Down and Statistics
> If we don't actually have the **drill-down** data, we *could* sample from a model.
> - Notify any downstream users that this is **simulated data**!
>
> ![[Pasted image 20261010001359.png]]

### LATERAL JOIN, Normal Distribution, WITH ORDINALITY

`LATERAL JOIN` is a join that allows a joining subquery to reference the attributes from tables. Think of "for-each" loop in SQL.

```sql
SELECT ...
FROM state_cty s,
	LATERAL (SELECT n, rn FROM normal_rand(CAST(s.count AS INTEGER), s.avg, s.stddev) WITH ORDINALITY AS n(n, rn)) n
...
```

The subquery is referencing `state_cty` with `s.avg` and `s.stddev` inside of `normal_rand`.

> `normal_rand` is a tablefunc extension (function) that generates a Gaussian distribution of random numbers.
>
> `normal_rand(numvals INTEGER, mean FLOAT8, stddev FLOAT8) RETURNS SETOF FLOATS`

`... WITH ORDINALITY AS table_name(val, num)` gives number to passed value, naming the table as `table_name` with the value column named `val` and the number column named `num`.

Simple example of generating a gaussian distribution and numbering them:
```sql
SELECT n, rn
FROM normal_rand(1000, 3, 0.5)
WITH ORDINALITY AS sampled_outputs(n, rn)
```

---
## Data Preparation III: Outliers and Imputation

Instead of "data cleaning", think data *transformation*:
- We are inherently imposing a **model** over our data.
	- Moves away from the "hygiene" analogy
- So record input, output, and *data lineage* of how the output is computed.

Example: **Embrace simple metadata**
- If transforming just one column
	- keep original, add derived column to the right + name it something meaningful
- If transforming much of a dataset
	- create a new derived dataset stored "near" the original
		- e.g., same directory, database schema, git repo, etc.
		- Name derived dataset in a way that hints at its lineage
- In all cases, <u>keep the transformation code</u> and treat it like source code:
	-  Manage it, version control it, document it
	- Keep it in the same repository / toolchain as data itself

### Outlier Detection and Handling

An **outlier** is a value "far enough" from "average".
- Detecting outliers helps us identify aberrance *with respect to a model*.
- Handling our outliers helps us model the majority of the data

Every strategy of handling outliers needs two stat. measures on a set of values:
- **Center**: what is "average".
	- e.g., mean, median, etc.
- **Dispersion**: what is "far" from average.
	- e.g., standard deviation, variance, interquartile range, etc.

We say *masking* occurs when an outlier influences the dispersion measure and *impacts our ability to detect other outliers*.

> Let's explore the **robustness** of four outlier handling strategies:
> - What is the measure of *dispersion*?
> - How large is *masking*?

Common outlier handling strategies:
1. Dropping *gaussian outliers*
2. *Trimming* outliers based on percentiles
3. *Winsorizing*, i.e., replacing outliers with percentile statistics
4. Dropping "median outliers" with **Hampel X84**

---
### Gaussian Outliers

Model data as a normal (Gaussian) distribution
- Center: mean
- Dispersion unit: standard deviation
- Define a **gaussian outlier** as:
	- $\pm 2$  standard deviations from the mean
	- In percentiles: below p2.5 and above p97.5

In practice:
1. Assume a Gaussian distribution with mean, stdev from the data
2. Find the gaussian outliers based on #1
3. Construct a "cleaned distribution" (with outlliers dropped)

![[Pasted image 20261010011106.png|489]]

![[Pasted image 20261010011307.png]]![[Pasted image 20261010011343.png]]

> [!QUESTION] Breaking the Gaussian Assumption
> Q. What if we corrupt just one value to be extremely large? Would Gaussian outlier detection still work?
>
> ![[Pasted image 20261010011634.png]]


---
### Trimming and Winsorizing

**Trimming** and **winsorizing** detect and define outliers by *order statistics*, i.e., **percentiles**.

![[Pasted image 20261010012308.png]]

Trimming vs. Winsorizing
![[Pasted image 20261010012509.png]]

- What are the statistics of the winsorized data, compared to the original?
	- depends on the outliers distribution. If its roughly symmetric, then both mean and median stays similar (median is more stable)

![[Pasted image 20261010012927.png]]

