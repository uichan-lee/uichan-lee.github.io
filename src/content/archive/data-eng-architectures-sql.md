---
title: "Data Engineering Architectures, SQL & Relational Algebra"
summary: "Warehouses, lakes, and lakehouses; SQL CTEs, views, constraints, aggregations, joins, and relational algebra foundations."
date: "2026-09-15"
category: "data-engineering"
legacySlug: "data-eng-architectures-sql"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
sources:
  - course: "DATA C101"
    term: "Fall 2026"
    chapters:
      - "Week 1: Warehouses, Lakes & Lakehouses"
      - "Week 2: CTEs, Views & Constraints"
      - "Week 3: SQL & Relational Algebra"
  - course: "DATA 100"
    term: "Fall 2025"
    chapters:
      - "Week 11: SQL Basics & Schemas"
      - "Week 12: SQL Keys, Aggregation & Joins"
lang: "en"
---
## Data Engineering: Warehouses, Lakes, and Lakehouses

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

---

## SQL Building Blocks: CTEs, Views, and Constraints

**Bag** (i.e., **multiset**) operations for union, difference, and intersection, respectively:
- `<subquery> UNION ALL <subquery>`
- `<subquery> EXCEPT ALL <subquery>`
- `<subquery> INTERSECT ALL <subquery>`

Enforce **set** behavior instead:
- `<subquery> UNION <subquery>`
- `<subquery> EXCEPT <subquery>`
- `<subquery> INTERSECT <subquery>`
- Duplicates are removed. For `EXCEPT`, values appearing on the right are excluded entirely; this differs from deduplicating an `EXCEPT ALL` result.

> [!EXAMPLE] <u>Example</u>: Find members of `Crew` that are not in `People`:
> ```sql
> (SELECT person_id
> FROM Crew)
> EXCEPT ALL
> (SELECT person_id
> FROM People)
> ```

A **subquery** is a <u>parenthesized SQL query</u>. More upcoming.

---
## CTEs, Views, Subqueries

### Creating Tables and Views

Sometimes we would like to save the results of a query.
There are five common strategies.

Let's check first three of them, when we are saving **for use now or later**.

1. Create a *new table*
   ```sql
	CREATE TABLE CitationStops AS (
		SELECT race, citation
		FROM Stops
		WHERE citation = True
	);
   ```
   - Treated as a regular table after invocation (i.e., creation)
   - If base table(s) changes, we must manually change any derived tables!

   > Can create a new table <u>if we do not expect much change to the original data</u>

2. Create a **virtual view**, i.e., a *view*
   ```sql
   CREATE VIEW f AS (
	   SELECT race, citation
	   FROM Stops
	   WHERE citation = True
   );
   ```
   - **View** for short
   - <u>Output is not stored</u>; computed on demand
   - Queried just like a table: `SELECT * FROM f;`
   - Sometimes defined for *access control*
   > Think of a *view* as a **variable** or as a **virtual relation** that is more convenient to query than the base table(s).

2. Create a **materialized view**, i.e., *MV*
   ```sql
   CREATE MATERIALIZED VIEW
   CitationStops AS (
	   SELECT race, citation
	   FROM Stops
	   WHERE citation = True
   );
   ```
   - Somewhere between views and tables
   - <u>Output is stored on the disk</u>, like a regular table, unlike views
   - Some DBMSs[^1] support automatic materialized-view refresh; PostgreSQL requires `REFRESH MATERIALIZED VIEW`.
   - However, MVs can add overhead to base table updates! Use judiciously.

![[Pasted image 20260914013406.png]]


Next, we check the remaining two strategies, when we are saving **for immediate use**.
1. Create an temporary table, i.e., a **CTE (Common Table Expression)**
2. Use a *subquery*

---
### CTEs & Subqueries

#### Common Table Expression

Create a temporary table, i.e., a **CTE** (Common Table Expression)
```sql
WITH citation_stops AS (
	SELECT race, citation
	FROM stops
	WHERE citation = True
)
SELECT *
FROM citation_stops;
```
- **CTE** for short
- Like virtual views, CTEs are <u>computed on demand</u>
- Can improve query readability

> Likely the most common use case: assigning a **subquery** result to a temporary variable. Note scoping rules apply!

> [!EXAMPLE]
> ![[Pasted image 20260914014315.png|450]]
> ```sql
> SELECT S1.id, S1.race, S1.location
> FROM Stops AS S1,
> 	Stops AS S2
> WHERE S1.location = S2.location
> 	AND S2.id = 123;
> ```
>
> If you want to use CTE:
> ```sql
> WITH Location123 AS (
> 	SELECT location FROM Stops WHERE id = 123
> )
> SELECT S.id, S.race, S.location
> FROM Stops as S,
> 	Location123
> WHERE S.location = Location123.location;
> ```

#### Subqueries

A **subquery** is a query that appears inside another query statement.

![[Pasted image 20260914015158.png]]

Three (common) use cases:
1. **Scalar subquery**: If a subquery returns a *single tuple* with a *single attribute value*, it can be treated as a scalar in expressions.
   ```sql
   SELECT S1.id, S1.race, S1.location
   FROM Stops AS S1
   WHERE S1.location = (
	   SELECT S2.location
	   FROM Stops AS S2
	   WHERE S2.id = 123
   );
   ```
2. **`EXISTS` subquery**: Check if a query is *non-empty* via `EXISTS`
   ![[Pasted image 20260914015622.png|468]]

   Determine locations in `Stops` that don't have a corresponding zipcode in `Zips`:
   ```sql
   SELECT DISTINCT Stops.location
   FROM Stops
   WHERE NOT EXISTS (
	   SELECT * FROM Zips
	   WHERE Zips.location =
		   Stops.location
   );
   ```

1. **`IN/ANY/ALL` subquery**:
   ![[Pasted image 20260914020219.png|488]]

   Determine the locations in `Stops` that have a location that could be in multiple zip codes:
   ```sql
   SELECT DISTINCT Stops.location
   FROM Stops
   WHERE location IN (
	   SELECT location FROM Zips z
	   GROUP BY location
	   HAVING COUNT(*) > 1
   );
   ```

For a *single subquery* there is usually no difference between subqueries and CTEs.

**Prefer CTEs to inline subqueries**:
- when you need to reuse the subquery multiple times

**Prefer Inline subqueries**:
- when you're using `EXISTS/NOT EXISTS` or `IN/ANY/ALL`
- when you are on older pg versions / DBMSs with poor optimizations for CTEs


[^1]: Refresh behavior depends on the DBMS and configuration; PostgreSQL requires an explicit refresh.

---
## DML, DDL, Referential Integrity, Constraints

![[Pasted image 20260914130444.png]]

### DML: `INSERT`, `DELETE`, `UPDATE`
**DML: Data Manipulation Language**

We also need to be able to modify the data in relations.
- A **modification command** doesn't return the result in the same way a query does, but it changes the **relational instance** (i.e., the stored tuples)
- Three kind of modifications:
	1. `INSERT` a tuple(s)
	2. `DELETE` an existing tuple(s)
	3. `UPDATE` the value(s) of an existing tuple(s)

#### `INSERT`
![[Pasted image 20260914131516.png]]

#### `DELETE`

![[Pasted image 20260914132018.png|645]]

#### `UPDATE`

![[Pasted image 20260914132047.png|632]]


---
### DDL: `CREATE`, `DROP`, `ALTER`
**DDL: Data Definition Language**

How do we modify the **schema** of a table?
- A **definition command** also does not return the result in the same way a query does, but
- it sets the **relational schema** (i.e., the attributes per tuple) and potentially the **relational instance**.

Three kinds of definition:
- `CREATE` a table (which also defines the schema)
- `DROP` a table (which deletes both the schema and instance)
- `ALTER` a table's attributes (and therefore redefines the schema)

#### `CREATE`

> [!IMPORTANT] Before you `CREATE` - Designing A Schema
> Various decisions:
> - What columns should there be? What *types*?
> 	- Common types:
> 	  ![[Pasted image 20260914132554.png|500]]
>
> 	  ![[Pasted image 20260914132732.png|500]]
> - Generally all `lowercase_snake_case` identifier names
> - Tables are plural, columns are based on the type
>

![[Pasted image 20260914132717.png]]

#### `DROP`

![[Pasted image 20260914132827.png]]

#### `ALTER`

Modify the schema.

Add new columns:
```sql
ALTER TABLE Zips
	ADD area REAL,
	ADD timezone VARCHAR(5);
```

Delete old columns:
```sql
ALTER TABLE Zips
	DROP area,
	DROP timezone;
```

---
### `UPDATE/DELETE`: Under the hood

Suppose we have a table:`employees (name, salary, address, title)`
```sql
UPDATE employees
	SET salary = salary * 1.2
	WHERE title = 'Database Designer' AND salary < 100000;
```
- Increase salaries of all database designers (with salary < \$100k) by 20%
- Employee has a tuple: `('Bob', 50000, ..., 'Database Designer')`

Issue with `UPDATE` (and `DELETE`):
- When the `UPDATE` hits Bob's tuple, salary becomes 120% of \$50,000, \$60,000.
- Bob's new salary is still below \$100,000; still satisfies `WHERE` condition!
	- if we're not careful, we could keep increase Bob's salary until it hits >= 100k

Solution: Do `UPDATE` (and `DELETE`) in <u>two phases</u>.
1. Phase 1
	- Look up each tuple; evaluate the `UPDATE` (or `DELETE`)'s `WHERE` condition
	- If the tuple matches `WHERE` condition, *mark it* for an update (or delete)
2. Phase 2
	- Now *actually update/delete* all the marked tuples.


---
### Relational Design and Constraints

![[Pasted image 20260915230331.png]]

Things we might care about:
- Cleanliness and validity of data (e.g., Zip Codes)
- Are we putting the right data together? Splitting them apart?

#### Constraints

**Constraints** are relationships across data elements that the data system is required to preserve or enforce.
- Identifiable tuples: `PRIMARY KEY` and `UNIQUE`
- Cross-table referential integrity with `FOREIGN KEY`
- Attribute-based constraints

Constraints help *encode domain knowledge* that the *system can enforce*:
- ex: `age` is between 0 to 120; `zipcode` is five digits; etc.
- ex: `movie_id` in `cast_info` should be the same ids as in `movies`

Constraints act as *guardrails and provide safety*:
- Prevents unintended errors, e.g., when new inserts <u>violate</u> constraints
- comes at the <u>cost of performance</u>


---
### `PRIMARY KEY` and `UNIQUE`

> [!NOTE] The Notion of Keys
> Useful to be able to identify *tuples* in a *relation* (and in the real world)
> - CalnetID or student ID
> - SSN or passport number to identify people
>
> A *set of attributes* is a **key** if no two tuples can have the same values for that combination of attributes, i.e., the values must be *unique* (and also *not null*).
> Declare a key for a relation using `PRIMARY KEY`. <u>Only one primary key!</u>

> [!QUESTION] Good Primary Keys?
> Assume you're building a tool that needs to identify individual students, what options could make good primary keys?
>
> - **email:** A likely good primary key, but technically someone could change their email address
> - **student id:** a great candidate for a PK
> - phone number: *not* a great PK; phone numbers aren't directly tied to people and can change or be shared
> - student name: *not* a great PK because names are not unique and can change
> - **a new number based on when you joined UCB:** a great PK because it can be unique, and doesn't have to change. In fact, this is what Berkeley uses.

```sql
CREATE TABLE actors (
	id INTEGER,
	name TEXT,
	PRIMARY KEY (id)
);
```
- the value of `id` is unique

```sql
CREATE TABLE Zips (
	location VARCHAR(20),
	zipcode INTEGER,
	area REAL,
	PRIMARY KEY (location, zipcode)
);
```
- the combination of `location` and `zipcode` is unique

---
#### `UNIQUE` vs. `PRIMARY KEY`

Only one `PRIMARY KEY`, but there can be many `UNIQUE`s.
- `UNIQUE` also enforces attribute values to be unique throughout the relation.
- `UNIQUE` <u>does not enforce non-null</u> like `PRIMARY KEY`

```sql
CREATE TABLE Stops (
	stop_id INTEGER,
	person_id INTEGER,
	stop_time TIMESTAMP,
	race VARCHAR(10),
	location VARCHAR(20),
	age INTEGER,
	PRIMARY KEY (stop_id),
	UNIQUE (person_Id, stop_time)
);
```
![[Pasted image 20260915232443.png|357]]
- `NULL` values are free from `UNIQUE` rule enforcement

> [!NOTE] Other declarations in `CREATE TABLE`
> There are many other declarations we can make for attributes!
> Lots in the documentation, but for now here's two useful ones:
> ```sql
> CREATE TABLE Stops (
> 	stop_id INTEGER,
> 	person_id INTEGER,
> 	stop_time TIMESTAMP,
> 	race VARCHAR(10),
> 	location VARCHAR(20) NOT NULL,
> 	age INTEGER,
> 	arrest BOOLEAN DEFAULT False,
> 	PRIMARY KEY (stop_id),
> 	UNIQUE (person_id, stop_time)
> );
> ```
>
> - `NOT NULL`: Value can never be `NULL`. Any changes that violate this will be rejected.
> - `DEFAULT <value>`: If there is no specific value known, use `<value>` (as opposed to `NULL`, which is the default `DEFAULT` value)

---
### `FOREIGN KEY` Constraints

**Referential integrity** ensures that records do not violate constraints *between tables*.
- A **foreign key (FK)** maintains *referential integrity* by restricting updates based on whether an attribute value in one table exists in another table.
- Databases help manage this *constraint* for you!

Also, when we `JOIN` tables, we most often use *foreign key*.

> A *foreign key* is like **a pointer** from a tuple in one table to a tuple in another table.


#### Declaring a Foreign Key constraint

Use `REFERENCES` (and optionally, `FOREIGN KEY`)

![[Pasted image 20260915233805.png|199]]

```sql
CREATE TABLE cast_info (
	person_id INTEGER,
	movie_id INTEGER,
	FOREIGN KEY (person_id)
		REFERENCES actors (id)
	FOREIGN KEY (movie_id)
		REFERENCES movies (id)
)
```

another way to do the same task:
```sql
CREATE TABLE cast_info(
	person_id INTEGER,
	movie_id INTEGER,
	person_id INTEGER REFERENCES actors (id),
	movie_id INTEGER REFERENCES movies (id)
)
```
- `REFERENCE`d attributes must be declared `UNIQUE` or `PRIMARY KEY`

> [!QUESTION] Enforcing Foreign Key Constraints
> ![[Pasted image 20260915235041.png]]
>
> ![[Pasted image 20260915235114.png]]
>
> ![[Pasted image 20260915235123.png]]

```sql
CREATE TABLE Cast_info (
	person_id INTEGER,
	movie_id INTEGER,
	FOREIGN KEY (person_id)
		REFERENCES Actor (id)
		ON DELETE SET NULL
		ON UPDATE CASCADE,
	FOREIGN KEY (movie_id)
		REFERENCES Movie (id)
		ON DELETE SET NULL;
```


To drop the `FOREIGN KEY` constraint, use `ALTER` keyword:
```sql
ALTER TABLE orders
DROP FOREIGN KEY (student_id);

-- Delete and add constraint
ALTER TABLE orders
ADD FOREIGN KEY (student_id) REFERENCES students(student_id)
ON DELETE CASCADE;
```


---
### Attribute-based Constraints

An **attribute-based constraint** is where every value in a column satisfies a Boolean expression.
- `NOT NULL` is an attribute-based constraint!
- Boolean expressions can also be expressed via `CHECK`
	- AKA "Check constraint."

```sql
CREATE TABLE actors (
	id INTEGER CHECK (id >= 1000 AND id <= 9999)
	name TEXT
);
```
- enforces that `id`s are four-digit integers

*Attribute-based constraints* are checked on changes to the relation itself.
For example, for actors above:
- *Checked* when a new id is *added* or an existing one is *updated*
- *Not checked* when an id is *deleted* (can't introduce any new violation)

> [!QUESTION] Why can't attribute-based constraints enforce referential integrity?
> Attribute-based constraints are checked on changes to the relation itself.
>
> Conceptual example: PostgreSQL does not allow subqueries in `CHECK`; use a foreign key for this relationship:
> ```sql
> CREATE TABLE cast_info(
> 	...,
> 	person_id INTEGER CHECK
> 		(EXISTS
> 			(SELECT *
> 			FROM actors S
> 			WHERE person_id = S.id)
> 		),
> 	...
> 	);
> ```
>
> Does this enforce referential integrity violations?
> - ✅ An **insertion/update to R** (`Cast_info`) that *adds new* person_ids not yet found in `S.id`
> - ❌A **deletion from/update to S (Actor)** that *removes* ids that exist in `R.id`

---

## SQL and Relational Algebra: From Queries to Relations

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

> [!IMPORTANT] `CASE WHEN`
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
> Answer:
>
> $$
> \pi_{\text{title\_id, primary\_title, premiered}}(\sigma_{\text{type = 'movie'}}(Titles))
> $$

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

---

## SQL Keys, Aggregation & Joins (DATA 100 Supplement)

## SQL

`CSV` files store tabular data as plain text.
Good for **moderately-sized data** that is **static** (i.e., unchanging)
- No larger than ~10GB
- For example, a weekly "snapshot" of data

A **database** is an organized collection of data
A **Database Management Systems (DBMS)** is a software system that stores, manages, and facilitates access to one or more databases. 

![[d100-Pasted image 20251106111854.webp]]

SQL is a **special purpose programming language**, distinct from Python. 
- Dominant language for working with **data**
- All inputs and outputs are **tables**
- Introduced in the 1970s

**DuckDB** and **SQLite** support local SQL workflows.
- Every SQL system is a bit different (MySQL, PostgreSQL, ...) Core functionality is shared.

1. Load the SQL Module
   Our first step is to load the SQL module. We do so using the ipython *line magic* keyword:
   `%load_ext sql`

2. Connect to a database
   We use `%sql` to tell Jupyter that this line represents SQL code, not Python code.
   `%sql duckdb:///data/example_duck.db --alias duck`
   
   This example stores the database in a local file.
   In practice, you'd probably connect to a remote server. 
	```python
	%%sql
	postgresql://joshhug:mypassw@berkeley.edu/grades
	```

2. Run SQL Statements
   Now that we've connected, we can make queries. 
	```python
	%%sql
	SELECT * FROM Dragon;
	```

## Basic Queries
```sql
SELECT <column list>
FROM <table>
[WHERE <predicate>]
[ORDER BY <column list>]
[LIMIT <number of rows>]
[OFFSET <number of rows>];
```

- SELECT 
This is the simplest SQL query, which returns the full table:
```sql
SELECT * 
FROM Dragon; -- Dragon = table name
```

<br>

We can also `SELECT` only a subset of the columns:
```sql
SELECT cute, year
FROM Dragon;
```

<br>

To rename `SELECT`ed column, use the `AS` keyword:
```sql
SELECT cute AS cuteness,
	   year AS birth
FROM Dragon;
```

> An **alias** is a name given to a column or table by a programmer. 
> Here, `cuteness` is an alias of the original `cute` column (and `birth` is an alias of `year`)

> Use newlines and whitespaces wisely in your SQL queries. It will simplify debugging. 

<br>

To return only **unique** values, combine `SELECT` with the `DISTINCT` keyword:
```sql
SELECT DISTINCT year
FROM Dragon;
```
![[d100-Pasted image 20251106112747.webp|400]]

To select only some rows of a table, we can use the `WHERE` keyword. 
```sql
SELECT name, year
FROM Dragon
WHERE cute > 0;
```

<br>

Comparators `OR`, `AND`, and `NOT` let us from more complex conditions.
```sql
SELECT name, year
FROM Dragon
WHERE cute > 0 OR year > 2013;
```

<br>

Check if values are contained `IN` a specified list
```sql
SELECT name, year
FROM Dragon
WHERE name IN ('hiccup', 'puff');
```

![[d100-Pasted image 20251106113039.webp]]

<br>

**Strings and SQL**
Strings in SQL should use **single quotes**:
- 'Hello World' is a *String*
- "Hello World" is a *column* (with a name that contains a space)

Double quoted strings refer to columns:
```sql
SELECT "birth weight" FROM patient WHERE "first name" = 'Emrie'
```

<br>

`NULL` is stored in a special format. 
We can't use the "standard" operations =, >, and < with `NULL`.
Instead, check if something `IS` or `IS NOT NULL`:
```sql
SELECT name, cute
FROM Dragon
WHERE cute IS NOT NULL;
```
> `NULL` = `NULL` returns False! You must use `IS`.

<br>

Specify which column(s) we should order the data by:
```sql
SELECT * 
FROM Dragon
ORDER BY cute DESC;
```
> By default, SQL orders by ascending order: `ASC`

![[d100-Pasted image 20251106113811.webp]]

The `LIMIT` keyword let you retrieve N rows (like `pd.head(N)`)
```sql
SELECT *
FROM Dragon
LIMIT 2;
```

The `OFFSET` keyword tells SQL to skip the first N rows of the output, then apply `LIMIT`
```sql
SELECT * 
FROM Dragon
LIMIT 2
OFFSET 1;
```

> Unless you use `ORDER BY`, there is **no guaranteed order** of rows in the table!


## Tables and Schema

**SQL tables** are also called **relations**.
Every columns has three properties: `ColName`, `Type`, and zero or more `Constraints`. 
![[d100-Pasted image 20251106121121.webp]]

A **schema** describes the logical structure of a table. Whenever a new table is created, the creator must declare its schema. 
![[d100-Pasted image 20251106121154.webp]]

Some examples of SQL **types**: 
- `INT`: Integers
- `FLOAT`: Floating point numbers
- `VARCHAR`: Strings of text (also called `TEXT`)
- `BLOB` Arbitrary data, e.g., songs, video files, etc.
- `DATETIME`: A date and time

Some examples of **constraints**: 
- `CHECK`: Data must obey the given check constraint.
- `PRIMARY KEY`: Specifies that this key is used to uniquely identify rows in the table. 
- `NOT NULL`: Null data cannot be inserted for this column. 
- `DEFAULT`: Provides a default value to use if user does not specify on insertion. 
![[d100-Pasted image 20251106121402.webp]]

A **primary key** is a column or set of columns that uniquely identifies each record in the table.
- In the `Dragon` table, the `name` of each Dragon is the primary key.
- In other words, no two dragons can have the same name! 
![[d100-Pasted image 20251106121516.webp|350]]

A **foreign key** is a column or set of columns that references a *primary key in another table*.
- A foreign key constraint ensures that a primary key exists in the reference table. 
![[d100-Pasted image 20251106121630.webp]]

---

## SQL Keys, Aggregation, and Joins

- A **primary key** constraint tells SQL that the values in a column must **uniquely identify rows**.
- A **foreign key** constraint tells SQL that all values in a column of a **child table** must exist in a primary key column of a **parent table**. No orphan records! 
![[d100-Pasted image 20251113111602.webp]]

## Grouping
```sql
SELECT * 
FROM DISH
```
![[d100-Pasted image 20251113111802.webp|200]]
Notice the repeated dish *types*. What are the trends across each type? 

```sql
SELECT type
FROM DISH
GROUP BY type;
```

`GROUP BY` is similar to pandas `groupby()`.
By itself, `GROUP BY` provides unique values. 
![[d100-Pasted image 20251113111923.webp|400]]

Like `pandas`, SQL has **aggregate functions**: `MAX`, `SUM`, `AVG`, `FIRST`, etc. 
[More Aggregation Functions](https://duckdb.org/docs/stable/sql/functions/aggregates)
![[d100-Pasted image 20251113112008.webp]]

> [!NOTE] Declarative Programming Language
> ```sql
> SELECT type, SUM(cost)
> FROM Dish
> GROUP BY type;
> ```
> In the SQL query above, we told SQL to `SUM` in our `SELECT` statement, but didn't specify the groups until `GROUP BY`.
> 
> This is okay! 
> Unlike Python, SQL is a **declarative programming language**.
> 
> *Declarative programming* is a non-imperative style of programming in which programs *describe their desired results* without explicitly listing commands or steps that must be performed (Wikipedia)

**Using Multiple Aggregation Functions**
```sql
SELECT type,
	   SUM(cost),
	   MIN(cost),
	   MAX(name)
FROM Dish
GROUP BY type;
```
![[d100-Pasted image 20251113112541.webp|400]]

The `COUNT` aggregation is used to count the number of rows in each group. 
![[d100-Pasted image 20251113112649.webp|500]]
> `COUNT(*)` returns the number of rows in each group, including rows with **NULLs**. 

---
## Filtering Groups With `HAVING`

`HAVING` filters groups with some condition applied across *all rows* in each group.
```sql
SELECT columns
FROM table
GROUP BY grouping_column
HAVING condition_applied_across_group;
```

Ex)
```sql
SELECT *
FROM Dish
WHERE cost > 4
GROUP BY type
HAVING MAX(cost) < 10;
```
![[d100-Pasted image 20251113113302.webp|300]]

## Perform EDA in SQL

### Working with Text: `LIKE`
We can perform simple text comparisons in SQL using the `LIKE` keyword. 
How to interpret: "look for entries that are `LIKE` the provided example string"

```sql
SELECT titleType, primaryTitle
FROM Title
WHERE primaryTitle LIKE '%Star Wars%';
```
> Two "wildcard" characters:
> - % means "look for any character, any number of times"
> - _ means "look for exactly 1 character"

```sql
SELECT titleType, primaryTitle
FROM Title
WHERE primaryTitle LIKE 'Harry Potter and the Deathly Hallows: Part _'
```

DuckDB and most real DBMSs also support: `SIMILAR TO '.*Star Wars.*'` (regex)


### Converting Data Types: `CAST`
To convert a column to a different data type, use the `CAST` keyword as part of the `SELECT` statement. Returns a *column* of the new data type, which we can `SELECT` for our output. 
```sql
SELECT primaryTitle, CAST(runtimeMinutes AS INT)
FROM Title;
```
![[d100-Pasted image 20251113114741.webp]]

### Applying Conditions: `CASE`
We create conditional statements (like `if` in Python) using `CASE`
```sql
CASE WHEN <condition> THEN <value>
	 WHEN <other condition> THEN <other value>
	 ...
	 ELSE <yet another value>
	 END
```

Ex)
```sql
SELECT titleType, startYear,
CASE WHEN startYear < 1950 THEN 'old'
	 WHEN startYear < 2000 THEN 'mid-aged'
	 ELSE 'new'
	 END AS movie_age
```
![[d100-Pasted image 20251113114922.webp]]

## Join Tables Together
To minimize redundant storage, DBs store data cross **fact** and **dimension tables**.
![[d100-Pasted image 20251113115746.webp]]
A structure that uses fact and dimension table is called a **star schema**. No need to store lots of duplicated data in one giant table! 
![[d100-Pasted image 20251113115807.webp]]

### Inner Join
*Inner join* combine every row from the first table with its matching entry in the second table. 
If a row does not have a match, it is omitted. 
![[d100-Pasted image 20251113115909.webp]]
> This is the default behavior of `pd.merge`

```sql
SELECT *
FROM table1 INNER JOIN table2
			ON table1.key = table2.key;
```
![[d100-Pasted image 20251113115954.webp]]

### Cross Join
*Cross join* returns <u>every</u> combination of possible rows. Also called a cartesian product. 
```sql
SELECT *
FROM s CROSS JOIN t;
```

![[d100-Pasted image 20251113120046.webp]]

Conceptually, you can imagine an inner join as a cross join filtered to include only matching rows. 
![[d100-Pasted image 20251113120307.webp]]

```sql
SELECT *
FROM s, t;
```
This also does cross join.

### Outer Join
#### Left Outer Join
In a **left outer join** (or just **left join**), keep all rows from the left table and *only matching* rows from the right table. Fill NULL for any missing values. 
![[d100-Pasted image 20251113120719.webp]]
#### Right Outer Join
In a **right outer join** (or just **right join**), keep all rows from the right table and *only matching* rows from the left table. Fill NULL for any missing values.
![[d100-Pasted image 20251113120743.webp]]
> Right Join is not recommended. Use Left Join. (Josh Hug)


#### Full Outer Join
In a **full outer join**, keep *all rows* from both the left and right tables. Pair any matching rows, then fill missing values with NULL. Conceptually similar to performing both left and right joins. 
![[d100-Pasted image 20251113120926.webp]]

### Aliasing in Joins
When working with long table names, we often create aliases.
![[d100-Pasted image 20251113121626.webp]]

> The `AS` keyword is actually optional! We usually include it for clarity. 

```sql
SELECT primaryTitle, averageRating
FROM title T INNER JOIN Rating R
ON T.tconst = R.tconst; 
```

### Common Table Expression (CTE)
Common table expressions (CTEs) allow you to compose multiple queries. 
![[d100-Pasted image 20251113121749.webp]]
We can create temporary tables just for a query. (`good_action_movies` and `prolific_actors` in example above)
