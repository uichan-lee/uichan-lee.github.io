---
title: "Query Execution: Join Orders and Physical Operators"
date: "2026-09-22"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-5"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# Query Execution: Join Orders and Physical Operators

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

