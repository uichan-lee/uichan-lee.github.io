---
title: "Data Models, Structural Transformations, and Type Inference"
date: "2026-09-29"
category: "data-engineering"
legacySlug: "data-c101-data-c101-week-6"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
lang: "en"
---
# Data Models, Structural Transformations, and Type Inference

## Data Modeling I

Data preparation focuses on the process of data preparation and data transformation - a process of receiving, wrangling, processing, and organizing data for analysis/ML.

- data arrives unclean and needs to be "massaged"
- how does this happen? <u>how does the data look like during this process</u>?
- *dataframes*

### Rectangular Data Models

Three Data Models (and theories):
![[Pasted image 20260929222201.png]]

**Matrices**
![[Pasted image 20260929222258.png]]

Matrices are 2-D **Tensors**
![[Pasted image 20260929222616.png]]

> How would you represent a very *sparse* (100, 100) matrix, having total 100 non-null values?
>
> One possible approach is to store (row number, col number, value) for only 100 values. Then we can't discard all the null entries.

**Relations**
![[Pasted image 20260929223540.png]]

**DataFrames**
![[Pasted image 20260929223739.png]]

> [!QUESTION] Why do we use dataframes?
> Messy models like dataframes are often convenient.
> - Handling messy input data, e.g. **data wrangling**
> - Mapping relation $\leftrightarrow$ matrix
> 	- e.g., for switching between relational and linear algebra operators
>
> ---
> Related: **Tidy Data**
> - An effort in R community to use dataframes wisely
> - Generally associated with long/narrow format data
>
> Definition:
> 1. Each variable is a column.
> 2. Each **observation** is a row.
> 3. Each value is a cell.
> (effectively, a relation)

---
### Mapping Between Data Models

Contrasting the data models:
![[Pasted image 20260929224654.png]]
- Transpose is allowed in Dataframes but not in Relations because after transpose, dataframes can switch the row and column names, but relations can't.

**Matrix/Tensor → Relation**
Straight forward; essentially a **sparse representation:**
- Each row: a stored matrix element and its position (sparse matrices usually omit zeros; SQL NULL means missing or unknown)
![[Pasted image 20260929225059.png]]

**Relation → Matrix/Tensor**
Relation representations of matrices are very common, particularly to store sparse values.
![[Pasted image 20260929225857.png]]
- *One-hot encoding* for categorical columns is one approach (`CompanyName` above)
	- But it can generate too much new columns if the cardinality of the categorical variable is high.
	- alternative approach is to do one-hot encoding on the prefixes

**Matrix → Relation** (with Dataframes)
We use `Python` pandas (or R; uses dataframes) to do this mapping.
- Matrix → Relation: *"un-pivot"*
	- `df.melt`: wide-form table → tidy/long-form table
- Relation → Matrix: *"pivot"*
	- `df.pivot`: tidy/long-form table → wide-form table
	- works if all attribute types can be coerced into a linear algebra datatype

---
### Symmetry, Transpose

![[Pasted image 20260929231958.png]]

**Symmetry:** Can **transpose** rows and columns <u>without losing information</u>.

Which are the following rectangular data models are symmetric?
![[Pasted image 20260929232208.png]]

Transposes in Dataframes also come with **Type Induction**:
![[Pasted image 20260929232750.png]]

---
## Data Preparation I: Structural

**Data preparation** is a very broad subject, covering everything from data models to statistical assessments of data to string algorithms to scalable data processing. In some sense, most of Data Engineering - most of data science - boils down to Data Preparation.


---
### Bits and Bytes

> [!NOTE] Decimal and Binary
> ![[Pasted image 20260929233212.png|470]]

Datatypes imply different storage sizes. Each datatype is tied to a *different storage size*, measured in **bits** (or bytes; 8 bits = 1 byte).
A Type $T$ that has $|T|$ distinct values needs at least $\log_2{|T|}$ bits of storage.
- Standard ASCII has 128 code points → 7 bits (often stored in one byte)
- 32-bit integers have $2^{32}$ values

![[Pasted image 20260929233559.png]]

---
### Data Unboxing

**Common (text) file categories**
- **Record per line:** newline-delimited rows of *uniform, symbol-delimited* data
	- `csv`, `tsv` files
- **Dictionaries/Objects:** explicit *key:value* pairs, may be nested! Two common cases:
	- **Object-per-line:** e.g. newline-delimited rows of `JSON`, `XML`, etc. (`JSON` in this format is sometimes called *json lines*)
	- **Complex object:** the entire dataset is one fully-nested `JSON, XML` or `YAML` object
	- Some formats (like `XML`) distinguish between attributes (metadata) and data
- **Union:** a mixture of rows from *k distinct schemas.* Two common cases:
	- **Tagged Unions:** each row has an ID or name identifying its schema. Often the tag is in the first column.
	- **Untagged Unions:** the schema for the row must be classified by its content
- **Natural Language (prose):** Natural language intended for human consumption
- Everything else: Long tail of file formats! If they're not readable as text, likely a commercial or open source tool to translate them to a readable text format.
	- Example: SQL database dumps with suffix `.db` or `.sql`
	- Many binary file types are identifiable by their first few bytes

> [!NOTE] Command-line tools for assessing structure
> Suppose you have a file named `fname`:
> - `du -h fname`: disk size of `fname` in human-readable format
> - `ls -lh fname`: list with details (owner, size, date mod.)
> - `head [-n 10] fname`: show the first `n` lines
> 	- `-c 1024` shows the first 1024 bytes of `fname`
> 	- `tail` also works
> - `file fname`: show debugging info about the file
> 	- may not be always correct!
> - **your eyes**: in addition to being the window to your soul, they're a very common tool for understanding data.
>
>   ![[Pasted image 20261002005902.png]]
>
> ---
> Start by running `du -h` and `head` on some files, or have a peek in your Finder/Explorer and favorite text editor:
> - `vim` text editor, which is pre-installed in UNIX based system
> - VSCode also works well on the desktop

---
### Structural Data Transformations

Even within **rectangular data**, there are several structural transformation we can do.
From earlier:
- Matrix → Relational model works
- Relational model → Matrix sometimes works
- In `pandas`, use `pivot` & "unpivot" (`melt`)

![[Pasted image 20261002010340.png]]
- 1: matrix (could be Pivot, but best match Matrix)
- 2: pivot
- 3: tidy
- 4: union

Big structural transformations can happen through *pivot / unpivot*
- Relatively easy in dataframes, though perhaps at a loss of data type/metadata
- You will need to do this throughout your data prep!

**A big consideration during structural transformations is performance of eventual structure**! Some questions to always keep in mind:
- Impact of number of rows
- Impact of number of columns
	- usually, systems have a harder time with more columns than rows
- How usable/queryable is your data in its current shape?
- (Statistics) Does your data suffer from the *curse of dimensionality*
	- can you remove columns that aren't useful?

---
### Data Type Transformations

In Dataframes, post a transpose, a **type induction** operator used to infer a type from a column of values.

Data systems will enforce + **coerce** types given data.
- DataFrame: convert to *object* (mixed types) if all else fails
- SQL and other DBMSes: coerce to attribute type in schema, or error

> As data engineers, we need to coerce data types to ones that data scientists/analysts can easily use.

It is common to work with data with <u>little or no metadata</u>
- **Feature**/statistical type (e.g., categorical, original, ...)
	- rarely specified in advance
- Sometimes no mention of **storage data type** (e.g., CSV data without an explicit schema; pandas infers column types)

So, data types must be inferred, i.e., **type induction** must occur!
- **Feature types** by data scientists, and
- **Storage data types** by the system or by data engineers

> [!IMPORTANT] Formalizing Techniques for Type Induction
> ![[Pasted image 20261002012234.png]]

#### Minimum Description Length (MDL)

**MDL:** a simple statistical heuristic that accounts for the "penalty" of encoding data that "doesn't fit" into a given type.
- Like the "hard" rules, prefers simplicity.
- Originally used to characterize how "good" a model is on some data, e.g., how many bits on disk
- For type inference: the cost of encoding as either the desired type or the default
- Then, choose the data type that has the least storage cost

Define:
- `len(v)` as the *bit-length* for encoding a value of `v` in some default type
- bit-length of encoding a value in a particular type `T` with |T| distinct values as $log_2|T|$.
	- Standard ASCII has 128 code points → 7 bits; an 8-bit byte has 256 possible values
	- 32-bit integers are 32-bit and have $2^{32}$ values

![[Pasted image 20261002012725.png]]

![[Pasted image 20261002013019.png]]

