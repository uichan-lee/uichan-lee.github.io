---
title: "SQL and Relational Algebra: From Queries to Relations"
date: "2026-09-08"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-3"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# SQL and Relational Algebra: From Queries to Relations

## SQL Review

![[Pasted image 20260908163738.png]]

A **relational database management system (RDBMS)**, like *Postgres* or *DuckDB*, manages data in relations.

> Relation is a mathematical term for table (relation = set $\Rightarrow$ unordered).

> [!NOTE] <u>Colloquial</u> Terminology
> - **Table/Relation**: A collection of `tuple`s with a predefined collection of attributes.
> - **Schema**: The structure, format, or scaffold defining a relation.
> 	- Relation name, attribute names, attribute domains
> 		- (Domains, for now, similar to "data type")
> - **Database Schema**: The schema of a *collection of relations* in a database.

![[Pasted image 20260908164218.png]]


SQL is a high level **data transformation language**.
- Supported by **relational databases** and other data systems (e.g., `Spark`)

**Declarative** rather than *imperative*
- Describe what rather how
- Users issue SQL queries
- (Recall query-centric vs. code-centric)

The core functionality of SQL is restricted in comparison to, say, Python.
- By design - the system can then *automatically optimize* the queries.
- Still quite powerful: SQL can do most things you want to do with data.
- ... and extensions allow us to bridge the gap.

> In this post, we will be exploring the **Internet Movie Database (IMDb)**

---
### SELECT FROM WHERE

![[Pasted image 20260908165349.png]]

Order of execution:
1. **FROM**: Fetch the tables and compute the cross product of `R1`, `R2`, ...
2. **WHERE**: "Row filter." For each tuple from step 1, keep only those that satisfy condition `C1`
3. **SELECT**: add to output based on `S`


#### "SFW" Examples

```sql
SELECT *
FROM titles;
```

Return all the rows in the table titles (with all attributes)
![[Pasted image 20260908165624.png]]

<br>

```sql
SELECT premiered, genres
FROM titles;
```

Return the year premiered and genres for each IMDb title tuple.
![[Pasted image 20260908165745.png]]

<br>

```sql
SELECT *
FROM titles
WHERE premiered = 2023;
```

Return all the information for each IMDb title that premiered in 2023.
![[Pasted image 20260908165934.png]]

<br>

```sql
SELECT *
FROM akas, titles
WHERE titles.title_id = akas.title_id;
```

![[Pasted image 20260908170413.png]]
> You can see `public` in front of `akas` and `titles` tables as `"public.akas"` and `"public.titles"`. Here `public` is a *schema*, a namespace inside the database.

<br>

```sql
SELECT *
FROM akas, titles
WHERE titles.title_id = akas.title_id
ORDER BY RANDOM()
LIMIT 5;
```
![[Pasted image 20260908170816.png]]

> [!IMPORTANT ] `CASE WHEN`
> ```sql
> SELECT
> 	person_id, name,
> 	died, born,
> 	CASE WHEN died IS NULL
> 		THEN 2024 - born
> 		ELSE died - born
> 	END AS age
> FROM people;
> ```
>
> The `CASE WHEN ... END AS age` part returns (among other items) **each person's age**, computed as:
> - If they are still alive in 2024 (no "died" year data), their current age.
> - Otherwise, the age at which they passed.


> [!IMPORTANT] Inner Join
> ![[Pasted image 20260908221739.png]]

> [!TIP] SQL Style Convention
> - SQL keywords: all caps
> 	- NB: keywords are *technically* case-insensitive
> - All naming: snake_case, e.g., `person_id`
> 	- Table names: plural, e.g., `titles` or `people`
> 	- Attribute names: singular (usually)
> - End with semicolon (`;`) $\leftarrow$ Very important for command line

> More useful concepts:
> - `SELECT` list of expressions:
> 	- String operators: `LIKE`, `NOT LIKE`, `REGEXP_REPLACE`, etc.
> 	- `DISTINCT`
> - `FROM` clauses: `JOIN`s (`OUTER`, `INNER`)
> - `WHERE` clause / conditions:
> 	- three-valued boolean logic with `NULL`


---
### Aggregations and Grouping

![[Pasted image 20260908222734.png]]

**Aggregation functions** compute a single result from a set of values.
- `COUNT(*)`: count all input rows
```sql
SELECT
	AVG(runtime_minutes) AS avg_runtime,
	MIN(runtime_minutes) AS min_runtime,
	COUNT(*)
FROM titles;
```

| avg_runtime | min_runtime | count |
| ----------- | ----------- | ----- |
| 57.51023    | 1           | 2420  |

- Beyond the "standard" aggregation functions:
	- `MIN`, `MAX`, `AVG`, `SUM`, `COUNT`, ...
- Postgres supports many aggregate *statistics*:
	- standard deviation, co/variance, regressive slope/intercept, correlation coefficient, ...
	- PostgreSQL docs: [Table 9-50. Aggregate Functions for Statistics](https://www.postgresql.org/docs/9.4/functions-aggregate.html#FUNCTIONS-AGGREGATE-STATISTICS-TABLE)

<br>

- You can also do **"ordered-set" aggregates**, with slightly different syntax:
	- Statistics that depend on the inverse distribution,
	  e.g., percentile, cumulative distribution, etc.
	- `<aggregate_function>(<n>) WITHIN GROUP (ORDER BY sort_list)`
	- PostgreSQL docs: [Table 9-51. Ordered-Set Aggregate Functions](https://www.postgresql.org/docs/9.4/functions-aggregate.html#FUNCTIONS-ORDEREDSET-TABLE)

#### Grouping

`GROUP BY` facilitates computing an aggregate for each "**group**" of tuples, grouped according to attributes:

![[Pasted image 20260908223714.png]]

```sql
SELECT
	type,
	AVG(runtime_minutes),
	MIN(runtime_minutes),
	COUNT(*)
FROM titles
GROUP BY type;
```
![[Pasted image 20260908223500.png|300]]

> [!CAUTION] Common Error: `SELECT` with Aggregation
> ```sql
> SELECT
> 	type,
> 	AVG(runtime_minutes),
> 	MIN(runtime_minutes),
> 	COUNT(*)
> FROM titles;
> ```
> - Why will this query error?
> 	- A. `type` is neither aggregated nor grouped with `GROUP BY`
> 	- ![[Pasted image 20260908224109.png|200]]
>
> With aggregations, expressions in the `SELECT` list must be:
> - An aggregate, or
> - An attribute in the `GROUP BY` list.
> ```sql
> SELECT
> 	type,            -- ✅
> 	AVG(runtime_minutes),
> 	MIN(runtime_minutes),
> 	COUNT(*)
> FROM titles
> GROUP BY type;       -- ✅
> ```


#### `WHERE` (Row Filter) vs. `HAVING` (Group Filter)

![[Pasted image 20260908224503.png]]

```sql
SELECT type, COUNT(*)
FROM titles
WHERE
	premiered >= 2000    -- happens before groups are made (before HAVING)
GROUP BY type
HAVING COUNT(*) > 30;    -- happens after groups are made (after WHERE)
```


---

### PostgreSQL

**PostgreSQL** is a free, open-source **database management system (DBMS)** that is SQL-compliant.
![[Pasted image 20260908225545.png]]

> PostgreSQL was developed at the **University of California at Berkeley** *Computer Science Department*. POSTGRES influenced the design of many database management systems since.

- 1974: INGRES (INteractive GRaphics Retrieval System) led by *Stonebraker* and *Wong*
- 1986: The POSTGRES project, with custom data types and object-oriented data model, led by *Stonebraker*
- 1994: psql for interactive SQL queries
- 1995: PostgreSQL 6.0, colloquially known as "postgres"
![[Pasted image 20260908225755.png|347]]


> [!IMPORTANT] `psql`: Interactive command-line PostgreSQL client
> `psql -h localhost -d imdb_lecture`
>
> some `psql` commands:
> - `\d`: list all relations in database
> - `\d tablename`: list schema of this relation
> - `\q`: quit psql
> - `\?`: help
> - `<space>`: scrollable buffer, next page
> - `q`: scrollable buffer, exit

---
## Relational Algebra

### The Relational Data Model

**Relational Algebra** (operation on <u>relations</u>) is the foundation of the *relational data model*.
A grounding in RA allows us:
- To understand/quantify the capabilities of data systems.
- To provide a "baseline" of functionality, and
- To study the impact of deviations from the data model and algebra.

**Relational Algebra** (RA) is the theory of <u>operations that help us transform relations</u>.
- Relations are the operands!

> [!NOTE]- A Bit of History
> RA was introduced in a seminal paper by *Edgar F. Codd* in 1970.
>
> ![[Pasted image 20260910191749.png|600]]
>
> It became the basis for the relational database revolution and many subsequent data systems.
> - **SQL**: first commercial language using Codd's model
> - SQL as ANSL standard in 1986

**Relation**: A *set of tuples* with a predefined *set of attributes*.
- Each attribute has a type, called **domain**.
- Each domain is <u>atomic</u> ("simple as possible"): string, integer, etc.
- Each tuple in the relation has values for each attribute.

**Schema**: The structure, format, or scaffolding defining a relation.
- Relation name, attribute names, attribute domains
- every single relation in your database need this

**Instance**: A relation with values "filled in", a specific instantiation

> A **Relation = Schema + Instance**


Relations are **sets** of tuples with **sets** of attributes. (order doesn't matter in the relational model)
We can reorder both and not change the relation:

![[Pasted image 20260910192653.png]]

![[Pasted image 20260910192722.png]]
- usually, we don't mention the domain (like `String`, `Integer`, etc.) in the notation.

---
### Projection, Selection, Renaming

There are **six** primitive RA operations, from which all others can be built:
- <u>selection</u>
- <u>projection</u>
- <u>renaming</u>
- cartesian product (or simply, cross product)
- union
- difference

These operations form the basis of every single data system in existence. (few exceptions)

The first three operations - selection, projection, and renaming - are **unary operators**:
- Operators that
	- take in exactly <u>one operand</u>, relation $R$
	- and output relation $S$
- $S = f(R)$


#### Projection: Cross Out Columns

**Projection** tries to remove columns from a relation.

![[Pasted image 20260910193549.png]]
- you can only remove columns, not add new columns with projection.

> In algebra, you always think of making a new attributes. It's not modifying the old relation (in-place).


#### Selection: Cross Out Rows

**Selection** throws out rows that don't satisfy condition $C$.

![[Pasted image 20260910193800.png]]


#### Rename: Rename Attributes and/or Relation Name

![[Pasted image 20260910194754.png]]

![[Pasted image 20260910195016.png]]

---
#### Unary Operator Practice

> A **SELECT FROM WHERE (SFW)** query is the most standard SQL query to extract records from a relation.

> [!QUESTION] Quiz 1
> ![[Pasted image 20260910195200.png]]
>
> Answer: **C**

![[Pasted image 20260910195328.png]]
- all the three operations map to SQL keywords

> ‼️ SQL `SELECT` is RA **projection!**
> This is a decades-old <u>mismatch</u> of terminology

> [!QUESTION] Quiz 2
> ![[Pasted image 20260910195809.png]]
>
> Answer: $\pi_{\text{title\_id, primary\_title, premiered}}(\sigma_{\text{type = 'movie'}}(Titles))$

---
### Binary Operator: Cartesian Product

![[Pasted image 20260910200542.png]]

![[Pasted image 20260910200825.png]]


---
### Set Operations

![[Pasted image 20260910201358.png|609]]

If relations are sets, then the union and difference operators work just like in set algebra.

![[Pasted image 20260910201430.png]]
- Union and Difference must be used on two relations that have the <u>exact same schema</u>.



---
### Theta Join (and Equi Join)

![[Pasted image 20260910202002.png]]

**Theta Join** is an explicit composition of primitive RA operations:
- **Operation**: Join two relations such that rows satisfy the condition $\theta$
- **With primitives**: A *cross product* of `R1` and `R2`, followed by a *selection* on $\theta$

![[Pasted image 20260910202238.png]]


---
### Natural Join

![[Pasted image 20260910202258.png]]

This is a very common operation! Often times:
- Join on same attributes having same values (i.e., equi join on all same attributes)
- Then, drop one of the duplicate columns and rename the attributes $R_1.A_i$ back to $A_i$
- $\to$ **Natural Join**

![[Pasted image 20260910202548.png]]

> [!EXAMPLE] Example: Natural Join in SQL
> ![[Pasted image 20260910202635.png]]
>
> ```sql
> SELECT
> 	title_id,
> 	CREW.person_id AS person_id,
> 	category,
> 	job,
> 	name,
> 	born,
> 	died
> FROM Crew
> 	INNER JOIN People
> 		ON Crew.person_id
> 			= People.person_id;
> ```
>
> **equivalently**
> ```sql
> SELECT *
> FROM Crew
> 	NATURAL JOIN
> People;
> ```

![[Pasted image 20260910202954.png]]


---
### Sets vs. Bags

Understanding RA lets you *quantify the capabilities of data systems.*

Small caveat:
- focused on **self-oriented** relational algebra, i.e., relations = as sets of tuples.
- most data systems use <u>bags</u> instead of sets for most operations (for rows)!

Briefly, **bags** are sets that allow duplicate elements. Why use bags?
- Faster!
- Easier to implement; no need to constantly *check for multiple copies*
- Also - multiple copies may *signify some meaning*, deepening on your domain!

![[Pasted image 20260910205141.png]]

