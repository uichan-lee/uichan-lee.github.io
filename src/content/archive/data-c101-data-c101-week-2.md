---
title: "SQL Building Blocks: CTEs, Views, and Constraints"
date: "2026-09-08"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-2"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# SQL Building Blocks: CTEs, Views, and Constraints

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

