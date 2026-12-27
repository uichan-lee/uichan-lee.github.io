---
title: "Data Modeling, ER Diagrams & Normalization"
summary: "Rectangular data models (matrices, relations, DataFrames), entity-relationship design, relational schema translation, functional dependencies, and normalization."
date: "2026-10-27"
category: "data-engineering"
legacySlug: "data-eng-modeling-er-normalization"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
sources:
  - course: "DATA C101"
    term: "Fall 2026"
    chapters:
      - "Week 6: Data Modeling I"
      - "Week 9: ER Diagrams & Normalization"
lang: "en"
---
## Data Modeling I: Rectangular Data Models

Data preparation covers receiving, wrangling, processing, and organizing data for downstream analysis and machine learning. Because data rarely arrives clean, understanding *how data is represented during transformation* is essential—especially across **matrices**, **relations**, and **DataFrames**.

Three rectangular data models (and their corresponding theories):
![[Pasted image 20260929222201.png|Overview of three rectangular data models: matrices, relations, and DataFrames]]

### Matrices & Tensors

![[Pasted image 20260929222258.png|Matrix data model slide]]

Matrices are 2-D **tensors**:
![[Pasted image 20260929222616.png|Matrices as 2-D tensors]]

> [!QUESTION] Representing a Sparse Matrix
> How would you represent a very *sparse* $(100 \times 100)$ matrix containing only 100 non-null values?
>
> Store `(row_number, col_number, value)` tuples for only the 100 populated entries rather than materializing all 10,000 cells. This omits empty/zero entries without discarding information about which positions are present.

### Relations

![[Pasted image 20260929223540.png|Relational data model slide]]

### DataFrames & Tidy Data

![[Pasted image 20260929223739.png|DataFrame data model slide]]

> [!QUESTION] Why Do We Use DataFrames?
> Messy hybrid models like DataFrames are often convenient for two main reasons:
> - Handling unclean input data during **data wrangling**
> - Mapping between **relations $\leftrightarrow$ matrices** (e.g., switching between relational and linear algebra operators)
>
> ---
> **Related — Tidy Data** (an R community convention for structured DataFrames, typically long/narrow form):
> 1. Each variable forms a column.
> 2. Each **observation** forms a row.
> 3. Each value occupies a single cell.
>
> Effectively, a tidy DataFrame matches the relational model.

### Mapping Between Data Models

Contrasting the three rectangular data models:
![[Pasted image 20260929224654.png|Comparison of matrices, relations, and DataFrames]]

- **Transpose** is allowed in DataFrames (because row and column labels can be swapped) but not in pure relations (whose schemas are fixed sets of typed attributes).

#### Matrix/Tensor → Relation

Converting a matrix or tensor to a relation yields a **sparse representation**:
- Each row stores one matrix element along with its coordinates (sparse matrices typically omit zeros; SQL `NULL` denotes missing or unknown values).

![[Pasted image 20260929225059.png|Mapping a matrix or tensor to a sparse relational representation]]

#### Relation → Matrix/Tensor

Relational representations of matrices are common, especially for sparse storage.
![[Pasted image 20260929225857.png|Mapping a relation to a matrix or tensor]]

- **One-hot encoding** converts categorical columns (such as `CompanyName`) into binary numeric columns.
  - When a categorical column has high cardinality, one-hot encoding explodes the column count; encoding prefixes or using sparse/embedding representations mitigates this.

#### Reshaping via DataFrames

In Python (`pandas`) or R, we bridge wide matrices and long relations using pivot/unpivot operations:
- **Matrix → Relation ("un-pivot"):** `df.melt()` converts a wide-form table into a tidy/long-form table.
- **Relation → Matrix ("pivot"):** `df.pivot()` converts a tidy/long-form table into a wide-form table (when attribute values can be coerced into a uniform linear algebra datatype).

### Symmetry, Transpose & Type Induction

![[Pasted image 20260929231958.png|Symmetry and transpose concepts in rectangular models]]

**Symmetry:** The ability to **transpose** rows and columns *without losing information*.

Which rectangular data models are symmetric?
![[Pasted image 20260929232208.png|Evaluating symmetry across rectangular data models]]

Transposes in DataFrames also trigger **type induction** (re-inferring each column's datatype after rows become columns):
![[Pasted image 20260929232750.png|Type induction triggered by DataFrame transpose]]

---

## Data Modeling II: Entity-Relationship (ER) Diagrams

So far we have covered how to define, query, and tune single relations in SQL, and how to transform a dataset between matrices, relations, and DataFrames. In real applications, however, it almost always makes sense to split information across **multiple relations**.

> **Core question:** How do we design and represent information cleanly across **multiple relations**?

### Schemas vs. Instances

- **Schema:** The structure, format, or scaffolding defining a relation — its relation name, attribute names, and attribute domains (roughly, data types).
- **Database schema:** The collection of schemas defining all relations in a database.
- **Relation instance:** The concrete table of rows (tuples) currently stored under that schema.

For example, the `songs` relation has instance rows like `("22", "Taylor Swift", "Red", 20)`, `("Blinding Lights", "The Weeknd", "After Hours", 1)`, `("360", "Charli XCX", "Brat", 1)`, and `("Shelter", "Porter Robinson", "Shelter (single)", 16)`, governed by the schema:

```sql
songs(name TEXT, artist TEXT, album TEXT, peak INTEGER, ...)
```

| Column | Type |
| --- | --- |
| `name` | `text` |
| `artist` | `text` |
| `album` | `text` |
| `peak` | `integer` |

### Core ER Diagram Building Blocks

An **ER (Entity-Relationship) diagram** is a conceptual model—separate from the relational model—used to sketch how real-world data interconnects before translating it into a relational schema.

![[w9-er-overview.webp|Entity-Relationship diagram connecting Product, Company, and Person via makes, buys, and employs relationships]]

- **Entity Set** (*rectangles*, e.g., `Product`, `Company`, `Person`):
  - *Entities* are distinct things or objects.
  - *Entity sets* group entities sharing common properties.
- **Attributes** (*ovals*, e.g., `price`, `name`, `category`, `address`, `stockprice`, `ssn`):
  - Atomic features attached to entity sets or relationships.
- **Relationships** (*diamonds*, e.g., `makes`, `buys`, `employs`):
  - Usually named with a verb and connecting entity sets.
  - Formally, a binary relationship between entity sets $A$ and $B$ is a **subset** of the Cartesian product $A \times B$ (e.g., `makes` $\subseteq$ `Company` $\times$ `Product`).

---

## ER Diagram Constraints & Edges

Edges in an ER diagram encode cardinality and participation constraints on $A \times B$:

- **Undirected line:** No constraint (many-many allowed, 0 or more connections).
- **Directed edge (arrow `→`):** **At most one** ($\le 1$) — the arrow side is uniquely *determined* by the other side.
- **Bolded edge:** **At least one** ($\ge 1$) — total participation constraint.
- **Bolded, directed edge:** **Exactly one** ($\le 1 \land \ge 1$).

![[w9-er-cardinality.webp|One-one, many-one, and many-many ER relationship arrows with bipartite set diagrams and examples]]

| Relationship Type | LHS → Diamond → RHS | LHS Constraint | RHS Constraint | Example |
| --- | --- | --- | --- | --- |
| **One-one** | `→ ◇ ←` | Each LHS connects to $\le 1$ RHS | Each RHS connects to $\le 1$ LHS | Course ↔ Mailing List |
| **Many-one** | `— ◇ ←` | Each LHS connects to many RHS | Each RHS connects to $\le 1$ LHS | Company (LHS) ↔ Employee (RHS): a company has many employees; each employee works for $\le 1$ company |
| **Many-many** | `— ◇ —` | No constraint | No constraint | Actor ↔ Play |

> [!NOTE] Reading Arrow Direction Carefully
> Read the constraint *toward* the arrow: an arrow pointing **from** an entity set **into** a relationship diamond means *that* entity participates at most once per tuple on the opposite side. In the example `Company — works_for ← Employee`, the arrow from `Employee` into `works_for` means each employee works for **at most one** company (while a company can have many employees).

### Total Participation (Bolded Edges)

![[w9-er-participation.webp|Bolded and directed ER edges encoding at least one and exactly one participation constraints]]

| Notation | Meaning |
| --- | --- |
| Bold arrow on LHS (`━▶ ◇ ←`) | One on LHS connects to **exactly one** ($\ge 1$ and $\le 1$) on RHS; one on RHS connects to **at most one** ($\le 1$) on LHS |
| Bold line on LHS (`━ ◇ ←`) | One on LHS connects to **at least one** ($\ge 1$) on RHS; one on RHS connects to **at most one** ($\le 1$) on LHS |
| Bold line on LHS (`━ ◇ —`) | One on LHS connects to **at least one** ($\ge 1$) on RHS; RHS is unconstrained (0, 1, or many on LHS) |

### Multi-way Relationships, Roles & Relationship Attributes

![[w9-er-multiway.webp|Multi-way Purchase relationship connecting Product, Store, and Person]]

- **Multi-way relationships:** Connect three or more entity sets simultaneously—for example, `Purchase` $\subseteq$ `Product` $\times$ `Person` $\times$ `Store`.
- **Roles (edge labels):** Distinguish multiple appearances of the same entity set in a single relationship (e.g., `Person` acting as `Buyer` vs. `Salesperson`, where an arrow on `Salesperson` means each purchase has at most one salesperson).
- **Attributes of relationships:** Properties belonging to the interaction itself rather than any single entity (e.g., the `date` on which a `Purchase` occurred).

### Primary Keys in the ER Diagram

> [!NOTE] Primary Key Constraint
> A **primary key** is a minimal set of attributes that uniquely identifies every entity in an entity set (must be **unique** and **non-null**).
>
> Every entity set is **required** to have a primary key, denoted by **underlining** the key attributes (in the worst case, all attributes together):
> - `Product(`<u>`name`</u>`, `<u>`category`</u>`, price)` — composite primary key (`name`, `category`) determines `Product`.
> - `Student(`<u>`SID`</u>`, name, email)` — single-attribute primary key `SID`.

---

## Designing Good ER Diagrams

Building a relational schema from requirements follows a three-step pipeline:
1. Start with **data requirements**.
2. Design the **ER diagram**.
3. **Translate** the ER diagram into a **relational schema** (and then normalize using functional dependencies).

### Principle 1: Be Faithful to Reality

Multiple valid-looking ER sketches exist—pick cardinality constraints that match the real domain:

| Relationship | Realistic? | Reasoning |
| --- | --- | --- |
| `Product — Purchases ← Customer` | **No** | Arrow forces a customer to purchase at most one product. |
| `Country — President — Person` | **No** | Missing constraint allows a country to have multiple simultaneous presidents. |
| `Instructor — Teaches — Course` | **Depends** | Valid if courses may have multiple instructors; otherwise needs an arrow from `Course` to `Teaches`. |

### Principle 2: Pick the Right Kind of Element

Promote a concept to an **entity set** only if it satisfies at least one criterion:
1. It carries **more than just its name** (i.e., at least one additional non-key attribute, such as `Manufacturer` having `address`), **or**
2. It is the **"many"** side of a many-one or many-many relationship.

For example, in `Product(name) — Manuf. By ← Manufacturer(name, address)`:
- `Product` is justified as an entity set (the "many" side).
- `Manufacturer` is justified because it has a non-key attribute (`address`).
- If `Manufacturer` had *no* address or other attributes, folding `manufacturer` directly into `Product(name, manufacturer)` would be simpler.

### Principle 3: Avoid Redundancy

**Redundancy** means storing the same fact in multiple places or ways. It **wastes space** and introduces **update/delete anomalies** (e.g., updating one copy of a manufacturer's address without updating another, or losing a manufacturer's address entirely when its last product is deleted).

![[w9-er-redundancy.webp|Comparison of a good non-redundant ER diagram against duplicate-attribute and lossy merged designs]]

- **Good:** Separate `Product(name)` and `Manufacturer(name, address)` linked by `Manuf. By`.
- **Bad (duplicate attributes):** Repeating `manufacturer` as an attribute inside `Product` *while also* keeping the `Manufacturer` entity set.
- **Bad (collapsed entity):** Storing `manuf. address` inside `Product` loses addresses of manufacturers with zero products yet, and repeats addresses across products if there is no many-one constraint.

---

## Translating an ER Diagram into a Relational Schema

### Part 1: Entity Set → Relation

Create one relation containing the entity set's attributes, declaring the underlined attributes as `PRIMARY KEY`:

```sql
-- Schema: Products(name, category, price)
CREATE TABLE Products (
    name     TEXT,
    price    REAL,
    category CHAR(4),
    PRIMARY KEY (name, category)
);
```

### Part 2: Relationship → Relation

In general, create one relation per relationship containing:
- The **key attributes** of each participating entity set (as **foreign keys**).
- Any **attributes of the relationship** itself.

For a **many-to-many** relationship (`Actor — cast_info(last_update) — Movie`):
- `Actor(actor_id, age, name)`
- `cast_info(actor_id, movie_id, last_update)`
- `Movie(movie_id, title)`

### Combining Many-to-One & One-to-One Relationships

When a relationship is **many-to-one** or **one-to-one**, we can merge the relationship relation into the entity set on the "many" side to avoid an extra table (and join):

![[w9-er-many-to-one-translation.webp|Merging a many-to-one makes relationship into the Products relation]]

- **Separate tables (naive translation):**
  - `Products(price, name, category)`
  - `Makes(product_name, category, start_year, company_name)`
  - `Companies(name, stock_price)`
- **Merged translation (eliminates `Makes`):**
  - `Products(price, name, category, start_year, company_name)`
  - `Companies(name, stock_price)`

> [!EXAMPLE] Worked Translation: Movies, Studios & Presidents
> ![[w9-er-exercise-solution.webp|Movies-releases-Studios-runs-Presidents ER diagram and merged relational schema]]
>
> Starting from five relations (`Movies`, `Releases`, `Studios`, `Runs`, `Presidents`), merging each many-to-one/one-to-one relationship yields two relations:
> - `Movies(`<u>`title`</u>`, director, cost, r_date, studio_name)` — `releases` merged into `Movies` (every movie has exactly one studio).
> - `Studios(`<u>`name`</u>`, addr, pres_name, pres_salary)` — `runs` (and `Presidents`) merged into `Studios`.
>
> **Why not merge everything into a single table?** Because each studio releases many movies, flattening `Studios` into `Movies` would repeat studio info (`addr`, `pres_name`, `pres_salary`) on every movie row—massive redundancy! Note that multiple valid relational designs can exist depending on query workloads and constraints.

---

## Normalization & Functional Dependencies

Even principled ER design cannot catch every redundancy problem—especially when multiple attributes live inside a *single* entity without a clear "verb" separating them.

> [!EXAMPLE] Individual with Several Phones
> Consider the unnormalized table below:
>
> | Address | SSN | phone number |
> | --- | --- | --- |
> | 10 Green | 123-456-789 | (201) 233-1456 |
> | 10 Green | 123-456-789 | (201) 123-3439 |
> | 431 Purple | 987-654-321 | (145) 241-2131 |
> | 431 Purple | 987-654-321 | (312) 123-1287 |
>
> Why is this a bad design?
> - **Redundancy:** `Address` repeats once per phone number.
> - **Update anomalies:** Changing the address for phone `(201) 233-1456` leaves the second row with the old address, creating two conflicting addresses for one person.
> - **Deletion anomalies:** Deleting a person's last phone number erases their `Address` altogether (dangling information loss).
>
> **Normalized decomposition** factors out `SSN → Address` into two relations:
>
> | Address | SSN |
> | --- | --- |
> | 10 Green | 123-456-789 |
> | 431 Purple | 987-654-321 |
>
> | SSN | phone number |
> | --- | --- |
> | 123-456-789 | (201) 233-1456 |
> | 123-456-789 | (201) 123-3439 |
> | 987-654-321 | (145) 241-2131 |
> | 987-654-321 | (312) 123-1287 |

- **Normalization** is the process of splitting (*decomposing*) relations into smaller relations to minimize redundancy while preserving lossless reconstruction of the original relation.
- **Tradeoff:**
  - *Benefits:* Eliminates redundancy; prevents update and deletion anomalies.
  - *Downsides:* Reconstructing combined views requires **joins**, which are costly.

### Functional Dependencies (FDs)

A **functional dependency (FD)** is a semantic constraint between two sets of attributes in a relation, written $X \to Y$.

A relation instance satisfies $X \to Y$ if for **every pair of tuples** $t_1$ and $t_2$ in the instance:

$$t_1.X = t_2.X \implies t_1.Y = t_2.Y$$

Similarly, a composite FD $AB \to C$ holds if for every pair $t_1, t_2$:

$$t_1.A = t_2.A \;\land\; t_1.B = t_2.B \implies t_1.C = t_2.C$$

| A | B | C | D |
| --- | --- | --- | --- |
| `a1` | `b1` | `c1` | `d1` |
| `a1` | `b1` | `c1` | `d2` |
| `a1` | `b2` | `c2` | `d1` |
| `a2` | `b1` | `c3` | `d1` |

This 4-row instance satisfies $AB \to C$ (the two rows sharing `(a1, b1)` both have `c1`), even though $D$ differs (`d1` vs. `d2`).

Applying FDs to the phone-number table reveals:
- $\text{SSN} \to \text{Address}$
- $\text{SSN} \not\to \text{Phone Number}$
- $\text{Address} \not\to \text{Phone Number}$

Because `SSN` determines `Address` (and not `Phone Number`), we factor `(SSN, Address)` out into its own relation.

### FDs & Keys

Special FDs identify **primary keys**: in `movies(title, director, price, update, studio_name)`, the primary key constraint is captured by:

$$\text{title} \to \text{director, price, update, studio\_name}$$

> [!IMPORTANT] Key Takeaways
> - **FDs** are domain constraints supplied as **data semantics**—they capture keys and redundancy-causing relationships.
> - **Defining FDs guides normalization** (relation decomposition) so redundancy is minimized while allowing lossless reconstruction.
> - **Normalization trades storage cleanliness and update safety against join overhead** at query time.
