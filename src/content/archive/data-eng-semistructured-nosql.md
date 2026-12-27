---
title: "Semi-Structured Data (JSON/XML) & NoSQL Systems"
summary: "JSON and XML tree models, relational-to-document transformations, PostgreSQL JSONB, key-value stores, and MongoDB retrieval, aggregation, and update pipelines."
date: "2026-11-03"
category: "data-engineering"
legacySlug: "data-eng-semistructured-nosql"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
sources:
  - course: "DATA C101"
    term: "Fall 2026"
    chapters:
      - "Week 10: Semi-Structured Data (JSON/XML) & NoSQL"
lang: "en"
---
## Semi-Structured Data

Rectangular data models—matrices, relations, and DataFrames—all share three **structured** assumptions:
1. A **fixed set of attributes** across every record.
2. **Atomic** attribute values (DataFrames partially relax this via catch-all `object` columns).
3. **No nesting** of attributes or records inside other attributes or records.

**Semi-structured data** relaxes all three assumptions:
1. **Flexible schema** (different records can have different keys).
2. **Multivalued** attributes (arrays/lists inside a single attribute).
3. **Nested** attributes and records (arbitrary tree depth).

Common semi-structured formats and storage models:
- **JSON** (document stores)
- **XML** (document stores)
- **Key-Value (KV) stores**

> [!QUESTION] Is Semi-Structured Data New?
> Hierarchical and semi-structured models actually **predate** relational databases! For example, IBM's **Information Management System (IMS)** (1966, built with Rockwell and Caterpillar for the Apollo program) used a hierarchical model to store Saturn V bills of materials. Relational databases later won out for general-purpose querying, while semi-structured formats resurged as **data exchange formats** (JSON, XML, Protobuf) across web services and inside modern systems:
> - SQL-standard JSON (and often XML) support inside RDBMSes such as PostgreSQL.
> - **NoSQL** document stores such as MongoDB and Couchbase/CouchDB.

---

## JSON (JavaScript Object Notation)

Specified in [RFC 8259](https://datatracker.ietf.org/doc/html/rfc8259) (`json.org`), **JSON** is a self-describing textual representation for complex, nested data exchange (and can be stored in compact binary forms such as BSON or PostgreSQL `jsonb`).

### Types & Values

Every JSON value is one of:
- **Primitive:** `number`, `string`, `boolean`, or `null`
- **Object:** collection of key–value pairs — `{"key1": value1, "key2": value2, ...}`
- **Array:** ordered list of values — `[val1, val2, val3, ...]`

```json
[
  {
    "title": "Benchmarking Spreadsheet Systems",
    "link": "https://people.eecs.berkeley.edu/~adityagp/papers/spreadsheet_bench.pdf",
    "authors": "Sajjadur Rahman, Kelly Mack, Mangesh Bendre, Ruilin Zhang, Karrie Karahalios, Aditya Parameswaran",
    "conf": "SIGMOD Int'l Conf. on Management of Data",
    "location": "Portland, USA",
    "date": "June 2020"
  },
  {
    "title": "ShapeSearch: A Flexible and Efficient System for Shape-based Exploration of Trendlines",
    "link": "https://arxiv.org/abs/1811.07977",
    "authors": "Tarique Siddiqui, Zesheng Wang, Paul Luh, Karrie Karahalios, Aditya Parameswaran",
    "status": "Unpublished Manuscript",
    "date": "June 2020",
    "price": 7.95
  },
  "this is just a string"
]
```

**Why JSON works well for heterogeneous records (like papers):**
1. **Schema flexibility:** Add `status` or `price` to new records without altering existing ones.
2. **Self-describing:** Explicit keys make payloads human-readable.
3. **Easy to parse** for web rendering across languages (JavaScript, Python, Java, C/C++).
4. **Fits small datasets** (tens to hundreds of papers) with zero DDL setup.

### JSON Semantics Are a Tree

![[w10-json-tree.webp|JSON document containing an array of person objects mapped to a labeled tree representation]]

*(Note: Under RFC 8259, JSON **arrays** are strictly ordered; JSON **objects** are unordered maps conceptually, though many modern parsers such as Python `dict` preserve insertion order. Also note the slide tree diagram abbreviates `"Thailand"` as `Thai` and `2345678` as `23456`.)*

### Why Purely Relational Schemas Feel Awkward for Papers

Modeling the heterogeneous papers list in SQL forces uncomfortable tradeoffs:

| Option | Schema | Main Drawback |
| --- | --- | --- |
| **1. Single wide table** | `(title, link, authors, conf, location, date, status)` | Sparse `NULL`s (`conf`/`location` empty for unpublished; `status` empty for published); full scan without an index. |
| **2. Two tables** | `published(title, link, authors, date, conf, location)` + `unpublished(title, link, authors, date, status)` | Requires `UNION` to combine lists (e.g., generating a full CV). |
| **3. Three normalized tables** | `all_papers(title, link, authors, date)` + `published(title, conf, location)` + `unpublished(title, status)` | Frequent `JOIN` and `UNION` needed even for basic queries. |

---

## Transforming Rectangular Data $\leftrightarrow$ JSON

### Rectangular Data → JSON

A single flat table converts cleanly into a balanced tree—and then a JSON array of objects—though row order (arbitrary in a pure relation) becomes fixed in the JSON array unless ordered by an index:

![[w10-rect-to-json-flat.webp|Flat Person table converted to a balanced tree and JSON array of objects]]

When two related tables exist (`people` and `orders`), we can **inline (nest)** the child rows under the foreign key:

![[w10-rect-to-json-nested.webp|Nesting orders records inside people documents via foreign key]]

**Many-to-many relationships** (`people`, `orders`, `products` where `products` holds a non-key attribute `price`) are much trickier because nesting in *any* direction causes redundancy or loses relational links:
1. Array of 3 flat tables `[People, Orders, Products]` → loses explicit foreign-key nesting.
2. `People → Orders → Products` → duplicates `product` attributes (`price`).
3. `Product → Orders → People` → duplicates `person` attributes (`phone`).
4. `Orders → People → Product` → duplicates both `person` and `product` attributes.

### JSON → Rectangular Data

Flattening JSON back into a table is significantly harder and requires high-touch design:

![[w10-json-to-rect.webp|Challenges converting JSON to rectangular tables: missing keys become NULL, mixed types need canonicalization, and arrays violate atomicity]]

- **Missing attributes** → fill with `NULL`.
- **Type mismatches** (`"phone": 1234` vs. `"phone": "23-4565"`) → requires text wrangling and canonicalization.
- **Multivalued arrays** (`"phone": [2345, 3456]`):
  - Storing multiple values in one cell breaks fixed-schema atomicity.
  - Wide columns (`phone1`, `phone2`) leave sparse `NULL`s and break single-column indexes on phones.
  - Duplicating rows per element (`(Noor, 2345)`, `(Noor, 3456)`) breaks uniqueness/indexes on `name`.
- **Nested & heterogeneous collections** compound all of the above.

### JSON Tradeoffs

| Pros | Cons |
| --- | --- |
| **Flexible attributes** — add fields to new records with no schema migration | **Update/delete anomalies** — nesting introduces redundancy with no built-in integrity constraints |
| **Fewer joins** — denormalized records co-locate related data | **Awkward inner lookups** — querying deeply nested entities (e.g., `Product` inside `Person → Order → Product`) scans entire documents |
| **Self-describing & readable** — ideal for APIs and exports | **Space overhead** — repeated key names bloat storage (mitigated by binary JSON / fixed schemas) |

---

## XML (eXtensible Markup Language)

**XML** (late 1990s, evolved from HTML) is an older semi-structured markup format supporting complex nested documents and distinguishing **attributes** (e.g., `total_cost="429.85"`) from element data:

```xml
<purchase_order>
  <identifier>P-101</identifier>
  <purchaser>
    <name>Wile E. Coyote</name>
    <address>Route 66, Mesa Flats, Arizona 86047, USA</address>
  </purchaser>
  <supplier>
    <name>Acme Supplies</name>
    <address>1 Broadway, New York, NY, USA</address>
  </supplier>
  <itemlist total_cost="429.85">
    <item>
      <identifier>RS1</identifier>
      <description>Atom powered rocket sled</description>
      <quantity>2</quantity>
      <price>199.95</price>
    </item>
  </itemlist>
</purchase_order>
```

XML accumulated formal tooling:
- **Schema specification:** DTD (Document Type Definition, simple) and XML Schema (expressive).
- **Query languages:** XPath (path-based traversal from root to matching nodes) and XQuery (fuller query language).
- **Core lesson:** *Flexible structure $\implies$ heavier queries.*

---

## Document Stores, JSON in SQL & NoSQL

Why did nested/hierarchical models fall out of vogue compared to relational systems?
1. Traversing nested hierarchies to reach inner attributes is **cumbersome**.
2. Nested models **mix physical and logical data organization**—unlike relational tables (which can be reorganized on disk via `CLUSTER` without changing semantics), nested documents lock down layout and limit query optimization.
3. Redundancy creates **update and deletion anomalies**.

### When Document Stores Shine

A **document store** treats each JSON document as the basic unit of retrieval, offering filtering, primitive aggregations, some indexing, and limited (or no) joins. Use one when:
- Data is **inherently denormalized** and accessed **as a whole** (rarely querying inner pieces standalone).
- Full SQL power (arbitrary joins) is not needed.
- The **schema evolves frequently**, yet **old records are rarely updated** (limiting redundancy pain).

> [!EXAMPLE] Two Classic Semi-Structured Use Cases
> 1. **User profiles as JSON documents:** Keeps all profile fields together; struggles with graph/join queries like *"find all friends of user X living in Berkeley."*
> 2. **Cross-system data exchange:** Exporting/importing portable, self-describing JSON payloads across networks and services.

### Hybrid Approach: JSON / JSONB Inside RDBMSes

Modern RDBMSes (such as PostgreSQL) embed JSON directly as a column type (`json` or compact binary `jsonb`), allowing relational tables and semi-structured queries to coexist:

```sql
CREATE TABLE nobel_prizes (
    nobel jsonb
);

-- Containment operator (@>) filters documents matching a JSON fragment
SELECT *
FROM nobel_prizes
WHERE nobel @> '{"year": "1990"}';
```

### The NoSQL Movement

**NoSQL** (late 2000s, spurred by Web 2.0 companies like Facebook and Amazon) pushed flexible data models, restricted query/update APIs, and horizontal **scale**—avoiding upfront schemas and expensive migrations. In hindsight, the movement conflated *scalability* with *data model flexibility*: horizontal scale turned out to be the primary driver, not abandoning SQL.

Semi-structured NoSQL systems fall into two broad categories:
- **Document stores** (JSON/XML): MongoDB, CouchDB, SimpleDB.
- **Key-Value (KV) stores:** Amazon DynamoDB, Voldemort, Memcached.

### Key-Value (KV) Stores

A KV store models data purely as unique `(key, value)` pairs:
- `key`: string or integer, unique across the store.
- `value`: arbitrary opaque object (operations *inside* `value` are unsupported).
- Core API: `get(key)` and `put(key, value)`.

> [!EXAMPLE] Modeling `Flights` as Key-Value Pairs
> Given `Flights(fid, carrier_id, flight_num, origin, dest, ...)` and `Carriers(cid, name)`:
> - **Option 1:** `key = fid`, `value = entire flight record` → best for looking up individual flights.
> - **Option 2:** `key = date`, `value = all flights on that day` → best for date-range/daily queries.
> - **Option 3:** `key = (origin, dest)`, `value = all flights on that route` → best for route-level aggregations (e.g., weekly LA → Paris flights).
>
> **Rule:** Key design is dictated entirely by your dominant query access pattern.

---

## MongoDB & MQL (MongoDB Query Language)

First released in 2009 (*hu**mongo**us*), MongoDB stores BSON (Binary JSON) documents in collections. Early versions offered fast JSON storage with minimal query features; modern MongoDB adds left outer joins (`$lookup`), aggregation pipelines, and richer indexing, though its syntax remains quirky because it evolved rapidly on top of non-flat JSON.

### Data Model Mapping

| RDBMS | MongoDB |
| --- | --- |
| Database | Database |
| Relation (Table) | Collection |
| Row (Record) | Document (BSON object) |
| Column (Attribute) | Field |

Example document:

```js
{
  _id: ObjectId("5fb55fad3d993"),
  qty: 1,
  status: "D",
  size: { h: 14, w: 21 },
  tags: ["a", "b"]
}
```

- `_id` is the **primary key** (automatically generated and indexed if omitted during ingest) and receives special handling in projections (always returned unless explicitly set to `0`).
- Every query targets a single collection and returns another collection (or cursor): `db.collection.operation1(...).operation2(...)`.

### Native MQL vs. PyMongo Syntax

| Aspect | MQL (Mongo shell / JS) | PyMongo (Python) |
| --- | --- | --- |
| Method names | camelCase: `.findOne()` | snake_case: `.find_one()` |
| Field names | Unquoted (`category: "peace"`) | Quoted dict keys (`"category": "peace"`) |
| Values | Quoted strings | Quoted strings |
| Dot notation | Quoted (`"laureates.firstname"`) | Quoted (`"laureates.firstname"`) |
| Multi-field `.sort()` | `.sort({ year: 1, category: -1 })` | `.sort([("year", 1), ("category", -1)])` |

### Connecting & Loading Data in PyMongo

```python
import json
import pprint
import pymongo

client = pymongo.MongoClient("mongodb://localhost")
client.list_database_names()

db = client.nobel_prizes
collection = db.prizes  # or db["prizes"]

with open("data/prize.json", encoding="utf-8") as f:
    db.prizes.insert_many(json.loads(f.read()))

# find() returns a lazy Cursor iterator rather than loading everything into RAM
docs = db.prizes.find()
next(docs)

def pretty_print(output_collection, n_to_print=3):
    for i, doc in enumerate(output_collection):
        pprint.pprint(doc)
        if i + 1 == n_to_print:
            return
```

### Retrieval Queries: `find_one()` and `find()`

Retrieval queries cover the `SELECT`–`WHERE`–`ORDER BY`–`LIMIT` subset:

```python
collection.find_one(predicate, projection)  # returns 1 document (or None)
collection.find(predicate, projection)      # returns a Cursor over all matches
```

#### Two Essential MongoDB Notations

1. **Dollar (`$`) notation** has **two** distinct roles:
   - **Field side:** special MQL keyword (`$gt`, `$lte`, `$or`, `$exists`, `$add`, `$elemMatch`, pipeline stages like `$group`).
     - Binary operator: `{ "qty": { "$gt": 30 } }`
     - Multi-arg operator: `{ "$or": [ cond1, cond2 ] }` or `{ "$add": [1, 2] }`
   - **Value side (inside aggregation pipelines):** quotes + `$` reference a field name (`"$state"`, `"$pop"`).
2. **Dot (`.`) notation** traverses nested objects and arrays (always quoted):
   - `"<expr>.Y"` — field `Y` inside nested object (or inside objects of an array).
   - `"<expr>.n"` — 0-indexed $n$-th element of an array.

#### Selection, Projection, Sort & Limit Examples

```python
# Implicit AND via comma-separated pairs
db.prizes.find_one({"category": "chemistry", "year": 2000})

# $or, $gt, and skip()
db.prizes.find({"$or": [{"category": "chemistry"}, {"year": 2020}]})
db.prizes.find({"year": {"$gt": 2018}}, skip=6)

# Checking field existence
db.prizes.find_one({"overallMotivation": {"$exists": 1}})

# Array traversal with dot notation (0-indexed vs. any element)
db.prizes.find({"laureates.0.surname": "Curie"})  # 1911 Chemistry (Marie Curie at index 0)
db.prizes.find({"laureates.1.surname": "Curie"})  # 1903 Physics (Pierre Curie at index 1)
db.prizes.find({"laureates.surname": "Curie"})    # matches both documents

# Inclusion projection (_id included by default unless set to 0)
db.prizes.find({}, {"year": 1, "category": 1, "_id": 0})
db.prizes.find({}, ["year", "category"])  # alternate PyMongo list syntax

# Exclusion projection
db.prizes.find({}, {"year": 0, "category": 0})

# INVALID: mixing inclusion and exclusion (except for _id) raises OperationFailure (code 31253)
# db.prizes.find({}, {"year": 0, "category": 1})

# Sorting (1 = ASC, -1 = DESC) and limiting
(
    db.prizes.find(
        {"category": "peace"},
        {"_id": 0, "category": 1, "year": 1, "laureates.firstname": 1, "laureates.surname": 1},
    )
    .sort([("year", 1), ("category", -1)])
    .limit(2)
)
```

| MongoDB Retrieval Method | SQL Equivalent |
| --- | --- |
| `find(predicate, projection)` | `SELECT <projection> FROM collection WHERE <predicate>` |
| `.sort(...)` | `ORDER BY` |
| `.limit(n)` | `LIMIT n` |

---

## Aggregation Pipelines (`aggregate()`)

An **aggregation query** is a linear pipeline of stages where each stage transforms an input collection into a new output collection without mutating the source collection:

```js
db.collection.aggregate([
  { $stage1op: { ... } },
  { $stage2op: { ... } },
  { $stageNop: { ... } }
]);
```

![[w10-mongo-aggregate-pipeline.webp|SQL GROUP BY and HAVING query translated into MongoDB group, match, and sort pipeline stages]]

### `$group` and Accumulator Operators

In `$group`, `_id` specifies the grouping key(s), and additional fields hold accumulator expressions:

```js
// Find states with total population >= 15M, sorted descending
db.zips.aggregate([
  { $group: { _id: "$state", totalPop: { $sum: "$pop" } } },
  { $match: { totalPop: { $gte: 15000000 } } },
  { $sort:  { totalPop: -1 } }
]);
```

Key accumulator operators inside `$group`:
- `$sum`, `$avg`, `$max` (standard SQL-like aggregates).
- `$first` — first expression value per group (often paired with a preceding `$sort`).
- `$push` — collects values per group into an array (impossible in strict atomic relational tables!).
- `$addToSet` — like `$push`, but deduplicates values.

```js
// Grouping students by major into an array of names
db.students.aggregate([
  { $group: { _id: "$major", students: { $push: "$name" } } }
]);
// Output:
// [
//   { _id: "CS",   students: ["Alice", "Bob", "David"] },
//   { _id: "Math", students: ["Charlie"] }
// ]
```

### `$unwind` (Unrolling Arrays)

`$unwind` emits one document per array element—with no pure relational equivalent, closest to `pandas.DataFrame.melt()`:

```js
db.inventory.aggregate([
  { $unwind: "$tags" },
  { $project: { _id: 0, instock: 0 } }
]);
```

A classic pipeline pattern chains `$unwind` directly into `$group` to aggregate nested array entries:

![[w10-mongo-unwind-group.webp|MongoDB unwind followed by group pipeline transforming nested instock arrays into total quantities per item]]

```js
// Total quantity per item across all warehouse locations
db.inventory.aggregate([
  { $unwind: "$instock" },
  { $group: { _id: "$item", totalqty: { $sum: "$instock.qty" } } }
]);
```

### `$lookup` (Left Outer Equi-Join)

`$lookup` performs a **left outer equi-join**, placing all matching documents from the foreign collection into an output array field. When `localField` is an array (such as `"instock.loc"`), a match occurs if **at least one** element matches:

```js
// Self-join: find all items sharing at least one warehouse location
db.inventory.aggregate([
  {
    $lookup: {
      from: "inventory",
      localField: "instock.loc",
      foreignField: "instock.loc",
      as: "otheritems"
    }
  },
  { $project: { _id: 0, tags: 0, dim: 0, "otheritems._id": 0 } }
]);
```

### Aggregation Operator $\leftrightarrow$ SQL Cheat Sheet

| MongoDB Stage | SQL / DataFrame Equivalent |
| --- | --- |
| `$match` | `WHERE` / `HAVING` (depends on placement relative to `$group`) |
| `$project` | `SELECT` / relational algebra projection ($\pi$) |
| `$sort` | `ORDER BY` |
| `$limit` | `LIMIT` |
| `$group` | `GROUP BY` + aggregate functions (`MAX()`, `SUM()`, etc.) |
| `$unwind` | `pd.melt()` (no pure relational equivalent) |
| `$lookup` | `LEFT OUTER JOIN` (*equi-join*) |

---

## Update Queries (`insert`, `update`, `delete`)

MongoDB provides single- and multi-document mutation methods (`insertOne` / `insertMany`, `deleteOne` / `deleteMany`, `updateOne` / `updateMany`; snake_case in PyMongo):

```js
// insertMany auto-creates the collection and assigns _id if absent — no DDL required!
db.inventory.insertMany(
  [
    { item: "journal", tags: ["blank", "red"], dim: [14, 21],
      instock: [{ loc: "A", qty: 5 }, { loc: "C", qty: 15 }] },
    { item: "notebook", tags: ["red", "blank"], dim: [14, 21],
      instock: [{ loc: "C", qty: 5 }] }
  ],
  { ordered: true /* default */, writeConcern: { /* optional durability config */ } }
);

// deleteMany({ <filter> }) — pass {} to delete all documents
db.inventory.deleteMany({ item: "notebook" });

// updateMany({ <filter> }, { <update> }) — analogous to SQL UPDATE ... SET ... WHERE ...
// 1. Set dim[0] to 15 and mark status where dim[0] < 15
db.inventory.updateMany(
  { "dim.0": { $lt: 15 } },
  { $set: { "dim.0": 15, status: "InvalidWidth" } }
);

// 2. Increment dim[0] by 5 and mark status
db.inventory.updateMany(
  { "dim.0": { $lt: 15 } },
  { $inc: { "dim.0": 5 }, $set: { status: "InvalidWidth" } }
);
```
