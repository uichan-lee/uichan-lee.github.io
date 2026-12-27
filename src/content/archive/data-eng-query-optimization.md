---
title: "Query Optimization, Indexes & Physical Execution"
summary: "B+ tree index selection, query plan optimization, join order enumeration, and physical execution operators."
date: "2026-09-29"
category: "data-engineering"
legacySlug: "data-eng-query-optimization"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
sources:
  - course: "DATA C101"
    term: "Fall 2026"
    chapters:
      - "Week 4: Indexes & Query Plans"
      - "Week 5: Join Orders & Physical Operators"
lang: "en"
---
## SQL Performance: Indexes and Query Plans

## Performance Tuning & Index Selection

### Performance Tuning


Why do we go <u>beoynd</u> the *declarative contract*?
Why do we care about performance?
1. Our **specification** (i.e., SQL) matters
	- Sometimes, even the "best" implement from data system is slow
	- We could *modify our query* into another (possibly non-equivalent) faster one
		- Ex) instead of analyzing all movies ever, start with those in 2023
	- We need to understand what leads to slowness to rephrase a specification in less expensive ways.
2. **Declarative contract breakdown!**
	- Data systems may struggle to find good ways to execute certain queries:
		- *Space* of strategies *too large*, so data systems pick a suboptimal one
		- *Cost estimates* (e.g., latencies) for strategies are *inaccurate*/incorrect
	- Users can steer the system towards "better" execution strategies.
		- Users could know more about data characteristics, future data workloads.
3. **Many heavyweight levers are still under user control!**
	- How *relations are defined with constraints* (+ materialized views)
	- Whether to generate efficient data access structures = **indexes**
	- How many *resources to employ*: memory footprint, disk space, # of machines


![[Pasted image 20260916001752.png|408]]

![[Pasted image 20260916001821.png]]

![[Pasted image 20260916002445.png]]

The main cost in processing SQL queries is **the cost of disk I/O**, i.e., inputting/outputting from disk.
- Computation in memory (updating buffer pages) is typically cheap!
- **Expensive part** is loading pages into buffer for read/write, then pushing edits back to disk. (not always, but in most case)
- We approximate the **cost of processing a query** as **# of Disk I/Os** (i.e., **# page loads**)

> [!EXAMPLE] Performance Analysis: Sequential Scan
> Suppose we want to find a specific title in `titles`:
> ```sql
> SELECT * FROM titles WHERE title_id = 'tt11737520';
> ```
> - Suppose titles has **ten million** records, and
> - Records are stored across **500,000 pages** on disk.
>
> **Sequential Scan**: For each page:
> - Load into memory (because we need to read the records on the page)
> - For each record per page:
> 	- Check if each record matches `title_id = 'tt11737520`
>
> Cost of query processing with *sequential scan*:
> - Data is unordered by default
> - We might need to search the entire relation sequentially for a single record!
> 	- **Worst-case cost:** 500,000 page loads!
>
> Alternative approach: Define a **lookup structure, called an index**, to quickly tell which page each `title_id` is located on.


---
### Index Selection

#### Indexes and Performance  (Scan)

An **index** is a lookup structure that stores **"\<index key\>-\<location\>"** pairs.
- Indexes help you look for data matching certain characteristics.
- Analogy: Index is a book stores \<keyword\> to \<page number\>.

An **index key** is an attribute (or set of attributes) in a table.
Suppose we index `titles` by `title_id`:
- *Index key*: values of `title_id`
- *location*: (which page, start position within the page) where the records with this `title_id` value can be found.

This index can then facilitate quick lookups by `title_id`:
- **exact lookup**, e.g., `title_id = 'tt11737520`
- **range lookup**, e.g., `title_id LIKE 'tt117%'`

> [!EXAMPLE] Performance Analysis: Index Scan
> ![[Pasted image 20260916003931.png]]

![[Pasted image 20260916004925.png]]


For `Actor` relation, there is an *index* for `id` feature, so searching conditioned on `id` is relatively fast:
![[Pasted image 20260916005106.png]]
- If you just want the plan without running, simply use `EXPLAIN` without `ANALYZE`


But, if you condition on the `name` feature which isn't indexed, it will do it through Parallel *Sequential Scan* and take longer time. (inefficient)
![[Pasted image 20260917180151.png]]


You can manually create an index:
```sql
CREATE INDEX nameIdIndex ON actors(name, id);
```
![[Pasted image 20260916005419.png]]
- now you can use index scan
- this is `INDEX ONLY SCAN`, because all columns needed by the query are in the index.

![[Pasted image 20260917180625.png]]

However, the below range lookup produces a **sequential scan**!
![[Pasted image 20260917180701.png]]

And this other range lookup produces a **Bitmap Heap Scan**?!
![[Pasted image 20260917180745.png]]

> [!NOTE] Types of Scan
> **Index Scan**:
> - For each index key match, fetch the corresponding page.
> - (the same page could be accessed multiple times)
>
> ```sql
> EXPLAIN ANALYZE SELECT * FROM Actor WHERE 23456 <= id AND id < 23500;
> ```
> - **Index scan.** Very few records. So multiple page fetches is fine.
> - If records are not sorted by index, then effectively fetches pages randomly.
> - If there are many index key matches, fetching random pages means there can be repeat page fetches. Expensive!
>
>
>
> **Sequential Scan** (`Seq Scan`):
> - Load in each page in the relation. Then scan all records on that page.
>
> ```sql
> EXPLAIN ANALYZE SELECT * FROM Actor WHERE id >= 23456;
> ```
> - **Sequential scan** is generally cheaper if we need to load in lots of records, because there is just one page load for all records on a page.
> - Check out stats: `SELECT PERCENTILE_DISC(0.2) WITHIN GROUP (ORDER BY id) FROM Actor;`
>
>
> **Bitmap Heap Scan**:
> - First can the index page to identify the unique pages to visit .
> - Then sequentially scan the identified pages.
>
> ```sql
> EXPLAIN ANALYZE SELECT * FROM Actor WHERE id < 23457;
> ```
> - **Bitmap heap scan.** Somewhere between Index and Seq Scan.
>
>   ---
>   There are many other scans available. Postgres chooses which type of scan to use.




![[Pasted image 20260917182716.png]]

PostgreSQL (+ others) automatically creates *indexes* for `PRIMARY KEY` or `UNIQUE` attributes.
- Helps enforce *uniqueness constraint*
	- Updating index can serve as a check for the constraint

General motivation: likely many queries that look up these attributes
```sql
SELECT *
FROM actors, cast_info
WHERE actors.id = cast_info.person_id;
```

---
#### Choosing Indexes

Indexes seem helpful! But why not automatically add indexes for *all attributes* and *all attributes combos*?

1. **Maintenance Cost**: inserts, deletes, and updates must update every index.
2. Indexes might not be automatically maintained.
	- If an index is *not maintained*, could get inaccurate query results!
	- e.g. new tuple inserted but index not updated. Then new tuple wouldn't be returned when queries that use this index!
	- (note: Postgres auto-updates indexes)
- Goal: add indexes based on **data distribution** and **most common queries**.

> [!QUESTION]
> ![[Pasted image 20260917184433.png]]
>
> ![[Pasted image 20260917184508.png]]

---
#### Cardinality and Clustering

Another reason why we don't index everything is that indexes sometimes <u>impact how the database is *organized across pages*</u>.

![[Pasted image 20260917184805.png]]
- **cardinality** = number of distinct values

An attribute's **cardinality** is quantified by its <u>number of distinct values</u>. Suppose that we frequently query by a particular attribute.

If attribute is *high cardinality* (many distinct values), then indexing on that attribute might be helpful.
- Attribute B has higher cardinality than Attribute A.
	- Assuming uniform distribution of values, indexing on B is better

Indexes are even more useful if data is **clustered** on that attribute, i.e., *sorted and stored in that order on disk*.
- Even if A is lower cardinality, if all values of A = a are together (as opposed to randomly shuffled), indexing on A would let us read just one block (vs 100).

Designing with Indexes
- **Good** on attributes used often in `WHERE` clauses
- **Good** on *key* attributes (sometimes done by default)
- **Good** on attributes that are *clustered*

But
- **Not very good** on attributes with *low cardinality*, where there are many tuples per value of attribute
- **Not very good** on tables that are modified more often than queried

---

#### Index Types (B+ Tree vs. Hash Index)

![[Pasted image 20260917191108.png]]

![[Pasted image 20260917191238.png]]

![[Pasted image 20260917191354.png]]

![[Pasted image 20260917193228.png]]

---
## Query Plan Selection I

Given a query Q, a data system develops a *query execution plan*, a.k.a. a **query plan**. The system often develops multiple query plans, then determines one to execute, using the following info:
- The query Q itself
- The base relations/views, plus CTEs
- Indexes on relations, if the relation is clustered on an index (e.g., organized on disk by the index key)
- Statistics about relations
	- (size, # columns, # distinct values, histogram of values, etc.)

### Query Optimization: Process Overview

There are four steps to executing a SQL query:
1. Convert the SQL query to a **logical query plan**.
2. Apply rewriting to find other *equivalent* logical plans.
3. Use cost estimates to pick a logical plan and physical plan.
	- Logical Plan is a more higher/conceptual plan (= <u>relational algebral</u>)
	- Physical Plan is what SQL actually runs (physical implementation)
		- ex) various scans: Bitmap heap scan, index scan, sequential scan
4. Feed the corresponding physical plan to the query processor.

![[Pasted image 20260917195753.png]]

![[Pasted image 20260917195809.png]]

![[Pasted image 20260917195905.png|376]]

![[Pasted image 20260917195927.png]]

![[Pasted image 20260917200123.png|616]]


---
#### Logical and Physical Operators

The *physical level* operator implements that describe "how" to execute queries.

Physical operators have many variations. Most rely on a small set of techniques: *Sorting, Hashing, Indexing, and Nested-looping*.
- Some of these techniques produce outputs in <u>sorted order</u>, which may matter for subsequent operations.
- Two examples:
	- A **table scan**
	- Join algorithms

> Physical design of operators is hard! It requires extensive software engineering.


A **table scan** examines either all of R or parts of it that satisfy some condition. Various implementations include:
- **Sequential Scan** (Seq scan, simple table scan):
	- Read all pages that contain tuples of R.
	- For each page, scan all records, sequentially
- **Index Scan**:
	- Read index, and use it to read relevant pages of R.
	- More valuable if only a small fraction of R is "relevant". (High Cardinality)
- **Heap Scan** (aka bitmap heap scan):
	- First scan the index page to identify the unique pages to visit in R.
	- Then sequentially scan the identified pages.

![[Pasted image 20260917200830.png]]


---
### Detailed Process + RA Rules

There are four steps to executing a SQL query:
1. Convert the SQL query to a **logical query plan**.
	- A logical query plan is an *extended[^1] relational algebra expression* ($\gamma$)
	- The order of this expression is determined by SQL order of operation
	  ![[Pasted image 20260923165154.png]]
2. Apply rewriting to find other **equivalent** logical plans.
3. Use cost estimates to pick a logical plan and **physical plan**.
4. Feed the corresponding physical plan to the query processor.


> [!QUESTION] What about more complex queries?
> If the SQL query is "complex" (contains CTEs, subqueries), the system may try *decomposing* and rewriting the query as it generates an RA expression.
> ![[Pasted image 20260923165749.png]]




![[Pasted image 20260923170040.png]]


---

### How to Use RA Rules

**Relational Algebra Rules**
![[Pasted image 20260923170154.png]]

**Selection Rules:**
![[Pasted image 20260923170341.png]]
- *Predicate pushdown* is one of the most useful rules. Why?
	- The earlier we process selections, the more we reduce data "at source".
	- $\longrightarrow$ the fewer rows we need to manipulate later for more expensive ops (e.g. joins).
- Selection rules such as predicate pushdown help us *simplify* our query plans to provide <u>lower cost performance</u>.

**Projection Rules:**
![[Pasted image 20260923171150.png]]
- *Projection pushdown* is also useful for query plan optimization.

Now let's look into some examples.
**Query plans and pushdown Example:**
![[Pasted image 20260923171845.png]]

![[Pasted image 20260923172459.png]]

### The PostgreSQL query optimizer

![[Pasted image 20260923173556.png]]

![[Pasted image 20260923173602.png]]

![[Pasted image 20260923173624.png]]

![[Pasted image 20260923173947.png]]

> [!NOTE] Query Optimizer
> The **query optimizer** (i.e., *query planner*) in PostgreSQL estimates the cost across various plans and picks the plan with the lowest cost.
> - The cost is often inaccurate, because it uses statistics.
> - Heuristics restrict the search space to plans that are generally good.
> 	- e.g., those with predicate or projection pushdown.
> - Joins are the hardest part and are often figured out via an algorithm.


[^1]: *extended*: includes grouping, aggregation, etc.

---

## Query Execution: Join Orders and Physical Operators

## Query Plan Selection II

### Join Orders

![[Pasted image 20260923175347.png]]

1. 1.5e6 (1.5 million)
2. $students \bowtie major \rightarrow 1e9$ (bad).
   Instead: $(major_delcarations \bowtie majors) \bowtie students$, or  $(major_delcarations \bowtie students) \bowtie major$

In what order do we join the relations `R`, `S`, `T`, and `U`?
The space is **exponential!**
- For an n-way join, there are $n!$ orders.
- For a specific order, there are *many different trees*!
![[Pasted image 20260923175742.png]]


#### How do we pick between join algorithms?

> Recall: The query optimizer estimates the cost across various plans and picks the plan with the lowest cost


- Often uses heuristics: Rules restrict the search space to plans that are generally good, e.g., those with predicate or projection pushdown
- Then, does a **bottom-up/exhaustive** search
- **Top-down** approaches are also common

Dynamic Programming algorithm for best join order:
- Called **Selinger algorithm** after *Pat Selinger* at IBM
- One of the crown jewels of database systems
- Also keeps track of intermediate sorting of results

---
### Join Methods

**Joins (theta or natural)** are physically expensive.
- Need to match information across multiple relations.
- Many physical implementations; we'll just focus on three

#### Nested Loop Join

![[Pasted image 20260923180430.png]]
- Example order:
  (1, 2, 3, 4) $\bowtie$ (1, 2) → (1, 2, 3, 4) $\bowtie$ (3, 4) → ... → (1, 2, 3, 4) $\bowtie$ (15, 16) →
  (5, 6, 7, 8) $\bowtie$ (1, 2) → ... →(5, 6, 7, 8) $\bowtie$ (15, 16) → ... → (9, 10, 11, 12) $\bowtie$ (15, 16)

Variants:
- **Index-nested loop** uses an index in the "inner" loop to look up only pages of S that can match the current outer loop page of R
  ```python
  for page in R
	  for page in S
		  if tuples in pages match:
			  add_to_output
  ```

- If one of the relations (say S) fits entirely in memory, we only need to cycle through the pages of R in the "outer loop" (more efficient)

#### Sort-Merge Join

> [!NOTE] Review: Merge Sort
> ![[Pasted image 20260923181329.png]]

![[Pasted image 20260923181431.png]]
- we sort by the *join key* for Sorting phase
- R[1, 2, 3, 4] -> [11, 12, 13, 14], R[5, 6, 7, 8] -> [21, 22, 23, 24]
- S[1, 2, 3, 4] -> [31, 32, 33, 34], S[5, 6, 7, 8] -> [41, 42, 43, 44]
	- This is when they have exactly same size, special case.
	- Sorted 4 pages at a time assuming thats the maximum pages that can fit in the buffer

![[Pasted image 20260923181441.png]]
- Merging phase:
	- starting with [`11`, `21`, `31`, `41`]
	- At some point, some page will run out of tuples for join (say `21`)
	- Then we bring in the next page from that sorted list (= `22`)



Variants:
- Like nested-loop, faster if one of the relations fits in memory.
- If one of the relations is sorted already, *skip Phase 1 sort*
	- An index (e.g., B+ tree) can be used to retrieve R or S in sorted order
	- Allows for linear runtime!
#### Hash Join

![[Pasted image 20260923182438.png]]
- hashing one page (`1`) at a time (-> [`11`, `12`, `13`, `14`])
- Usually hash function applied on the join key

![[Pasted image 20260923182604.png]]
- example when `11` , `13`, `21`, ... fills up in order

![[Pasted image 20260923182639.png]]
- hash `S` in the same way

![[Pasted image 20260923182903.png]]
- [`11`, `21`, `31`, `41`] -> [`1`, `2`, `3`]
- ...


Variant:
If one of the relations fits entirely in memory (say S), can create the hash table for S first, and then cycle through blocks of R, probe the hash table to find all the output tuples.

---

> [!NOTE] When do we use which join method?
![[Pasted image 20260923183413.png]]
> - usually hash join is the go-to unless there is a large skew

---

### Physical Implementations of Other Operators

![[Pasted image 20260925155528.png]]
1. Hashing: all the relevant data has to be in the same hash bucket. One bucket at a time.
	- We can record either at the page or individual tuple level whether it comes from R or S (which relation). This is necessary for joins too.
		- Hashing happens in a single relation, so we can record in page level (cheaper).
	- What do we apply hash function on?
		- Primary Key. Good if exists!
		- **The entire tuple!**
2. Sorting: sort based on the entire tuple, scan through them parallel, take only in R but not in S.
	- How do we take difference?
		- By **merging** that only exists in R but not in S.
3. Indexing

![[Pasted image 20260925163146.png]]

![[Pasted image 20260925163329.png]]

---
### Rules of Thumb

General Flow of Execution:
$$
\text{Read/filter base tables} \rightarrow \text{Join} \rightarrow \text{Group/Aggregate} \rightarrow \text{Final projection/output}
$$
- Read/filter: Scan (Seq Scan, Index Scan, Bitmap Heap Scan) and filter $(\sigma)$
- Join: Join (nested loop, sort-merge, hash)


**Use indexes to speed up access.** Best if indexes help improve queries that are frequent and slow:
- Attributes frequently used in the `WHERE` clause
- Multi-attribute indexes valuable if attributes are queries together
- Consider: Overhead of potential database updates

**Tell the system to avoid doing extra work**
- Add a predicate or projection if possible to reduce intermediate sizes
- Add `LIMIT k` if useful
- Use sorting, grouping, and other expensive set operations sparingly

#### Additional Knobs

1. **Pipelining**
So far we have described operators in a **sequential manner**:
- Each operator independently does their work; one starts work after the other has finished.
- Relatively *inefficient*; requires *materialization* of the intermediate result, particularly if the result goes beyond buffer size

![[Pasted image 20260925172203.png]]


2. **Periodic Reorganization**
Many data systems keep old versions of tuples around! Several reasons:
- *"Lazy" operation*: cheaper to do an update without deletion. Simply mark invalid tuples and append new ones
- *Concurrent updates*: sometimes helpful to know what old version is

However, old versions of tuples cause **bloat**. Impacts:
- Scanning the table may be more expensive
- Tables that started as clustered on an index may no longer be clustered

![[Pasted image 20260925172751.png]]


3. **Periodic Statistics Computation**
Recall: query optimization relies on *statistics*!
- sizes of relations, distributions of values of attributes, ...

Statistics *can become stale* after many updates!
- Data distributions may change (e.g., time has moved forward)
- Number of records may change

> Incorrect statistics can lead to bad query plans.

![[Pasted image 20260925173009.png]]

4. **Database System Knobs**
There are many other settings that control system behavior!
![[Pasted image 20260925173412.png|431]]

Some settings of particular importance:
- `max_connections`: sets the number of parallel connections to the system; impacts resources provided on a per-client basis
- `shared_buffers`: sets the amount of memory buffers available (limited by RAM)
- `max_parallel_workers`: sets parallelism
- Lots more in Postgres manual!
