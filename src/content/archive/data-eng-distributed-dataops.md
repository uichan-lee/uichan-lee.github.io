---
title: "Distributed Computing, Reservoir Sampling & DataOps Pipelines"
summary: "Single-pass reservoir and stratified sampling, MapReduce and Spark, parallel partitioning and joins, dbt transformations, CI/CD, Airflow workflows, pub-sub messaging, and ACID transactions."
date: "2026-11-24"
category: "data-engineering"
legacySlug: "data-eng-distributed-dataops"
attachmentDir: "data-c101"
sourceCourse: "DATA C101"
sources:
  - course: "DATA C101"
    term: "Fall 2026"
    chapters:
      - "Week 11: Reservoir Sampling"
      - "Week 12: MapReduce, Spark & Parallel Computing"
      - "Week 13: DataOps, dbt & Pipelines"
lang: "en"
---
## Sampling & Reservoir Sampling

Data scientists frequently run exploratory analysis and prototype small models on a **sample**, then scale back up to validate on the full dataset.

Common SQL sampling idioms:

```sql
SELECT * FROM t ORDER BY RANDOM() LIMIT N;
SELECT * FROM t TABLESAMPLE BERNOULLI(p);
SELECT * FROM t TABLESAMPLE SYSTEM(p);
```

### Approximation Tradeoffs

Interactive exploration benefits from keeping latency below human cognitive thresholds (Liu & Heer, 2014):

| Newell's Term | Card et al.'s Term | Example | Time Range |
| --- | --- | --- | --- |
| Deliberate act | Perceptual fusion | Recognizing a pattern, tracking animation | ~100 ms |
| Cognitive operation | Unprepared response | Clicking a link, selecting an object | ~1 s |
| Unit task | Unit task | Editing a line of text, making a chess move | **~10 s** (beyond this, users lose their train of thought) |

| Pros of Approximation | Cons of Approximation |
| --- | --- |
| Often "good enough" for fast decisions and iteration | **Inaccuracies:** misses low-frequency "needle in a haystack" events |
| Supports interactive EDA at human speed of thought | **Accidental bias** (especially when samples are reused without refreshing) |
| Fast prototyping (e.g., ML training) | **Hard uncertainty quantification** for complex queries / joins |
| | Summary **sketches** incur upfront setup and materialization cost |

### Materializing Samples Safely

In SQL, samples can be materialized with `CREATE TABLE sample_t AS SELECT ...`. To minimize bias:
- **Rescale population estimators** (e.g., divide `COUNT` or `SUM` by the sampling rate $p$).
- **Report uncertainty** (confidence intervals, bootstrapping)—while noting CIs can mislead across joins and complex query structures.
- **Resample or periodically refresh** the materialized sample to prevent stale/overfit findings.
- **Always validate on the full dataset:** write exploration code in a scalable language so the same pipeline runs on full cloud data.

### Two Major Sampling Pitfalls

1. **Skewed groups → use Stratified Sampling:**
   - In US Census data (CA: 39M, TX: 31M, ..., NH: 1.4M, ME: 1.4M), a uniform sample is **~40×** more likely to pick a CA resident than an ME/NH resident and may miss small states entirely.
   - A **stratified sample** draws at least $k$ tuples per group (e.g., 500 per state). Note: computing per-state *averages* uses the 500 tuples directly, while computing per-state *totals* requires also storing each state's full population size.
   - **Cross-product blowup:** A sample stratified by `State` won't reliably answer queries grouped by `(Age, Race)`. Stratifying on `50 states × 10 age bins × 10 races = 5,000 strata` at 500 tuples/stratum balloons to **2.5M rows**.
2. **Never join two independent table samples:**
   - Replacing `employees INNER JOIN departments` with `employee_sample INNER JOIN departments_sample` is statistically unsound and **often returns empty results** because the probability that both an employee and their exact department survive independent sampling can approach zero.

### Reservoir Sampling (Algorithm R)

Database-side `TABLESAMPLE` pushes sampling down to scan time (like selection pushdown), but has three drawbacks:
1. You must guess the Bernoulli probability $p$ without exact control over output size $k$.
2. Scan-only sampling cannot inspect attribute values (no built-in stratified sampling).
3. Not every data source supports `TABLESAMPLE`.

**Reservoir sampling** solves this by producing a $k$-sized **simple random sample without replacement** in a **single pass** and **linear time**, even when total stream length $n$ is unknown in advance:
- Fill a fixed-size array (the *reservoir*) with the first $k$ items.
- For each subsequent item at 1-based position $i$ ($i = k+1, \dots, n$), replace a randomly chosen reservoir slot with probability $P_i = k / i$.
- For **stratified reservoir sampling**, maintain one $k$-sized reservoir per group attribute.

```python
import random

def reservoir_sample(stream, k):
    """Single-pass Algorithm R (0-indexed). Returns a uniform sample of size k."""
    reservoir = []
    for i, item in enumerate(stream):
        if i < k:
            reservoir.append(item)
        else:
            # Draw j uniformly from 0..i (inclusive); replace with probability k / (i + 1)
            j = random.randrange(i + 1)
            if j < k:
                reservoir[j] = item
    return reservoir
```

*(Note: The lecture slide sketch wrote `range(k, n-1)`—omitting the final element—and mixed 1-indexed prose $P_i = k/i$ with 0-indexed `randrange(i+1)`. The implementation above corrects the loop bound to cover the full stream so every item has exact inclusion probability $k / n$.)*

---

## MapReduce & Spark

Introduced by Google (Dean & Ghemawat, OSDI 2004), **MapReduce** is a general-purpose parallel programming abstraction operating on key–value pair collections across clusters of commodity machines.

### Core Primitives

Programmers implement two functions:
- `Map(<k, v>) -> <k', v'>*` — transforms each input `(k, v)` pair independently into zero or more intermediate key–value pairs.
- `Reduce(k', <v'>*) -> <k', v">*` — collects all values sharing the same intermediate key `k'` and aggregates them together (one Reduce call per unique key).

Between them, the runtime automatically performs the **shuffle** (grouping/sorting by key so identical keys land on the same reduce worker), task scheduling, fault tolerance, intermediate disk materialization, and optional map-side **combiners** (pre-aggregating locally before shuffling over the network).

![[w12-mapreduce-architecture.webp|Dean and Ghemawat MapReduce execution architecture showing manager/driver, map workers, local intermediate disk files, shuffle, and reduce workers]]

**Word Count Walkthrough:**
1. **Map:** For each document, emit `<word, 1>` for every token.
2. **Shuffle (system):** Partition and group pairs by `word` so all occurrences of a word route to the same worker.
3. **Reduce:** Sum the list of `1`s for each word to emit `<word, total_count>`.

### Expressing Relational Primitives in MapReduce

Given input pairs `(key = fid, value = flight_record)`, MapReduce can express all relational operators—though the developer must hand-code them:

```python
# Selection (WHERE rec.dest == 'SFO') — Map only
def map_filter(fid, rec):
    if rec.dest == "SFO":
        return [(fid, rec)]
    return []

# Projection (SELECT src, dest) — Map only
def map_project(fid, rec):
    return [(fid, (rec.src, rec.dest))]

# Re-keying by date — Map only
def map_rekey(fid, rec):
    return [(rec.date, rec)]

# GROUP BY + AVG (average delay per destination) — Map + Reduce
def map_avg_delay(fid, rec):
    return [(rec.dest, rec.delay)]

def reduce_avg_delay(dest, delays):
    return [(dest, sum(delays) / len(delays))]

# Self-join (all single-hop destination pairs a -> midpt -> b) — Map + Reduce
def map_one_hop(fid, rec):
    return [
        (rec.dest, ("start=1", rec.src)),   # incoming edge to midpt
        (rec.src,  ("start=0", rec.dest)),  # outgoing edge from midpt
    ]

def reduce_one_hop(midpt, connections):
    output = []
    for a_tag, a_loc in connections:
        for b_tag, b_loc in connections:
            if a_tag == "start=1" and b_tag == "start=0":
                output.append((a_loc, b_loc))
    return output
```

### Downsides of MapReduce & the Rise of Spark

Pavlo et al. (SIGMOD 2009) highlighted key limitations of MapReduce relative to parallel relational databases:
- Users must **handwrite** joins, filters, and group-bys in imperative code.
- **No indexing or query optimization** (rigid shuffle-centric execution).
- **No pipelining**—intermediate results are materialized to local disk between stages.
- Cannot *declare* query intent.

Still, MapReduce persisted via **Hadoop MapReduce** (2006) and shaped early NoSQL/document/KV stores.

**Apache Spark** (2014, Matei Zaharia, UC Berkeley) bridged MapReduce and parallel databases by introducing **Resilient Distributed Datasets (RDDs)**—immutable collections cached in memory with lineage metadata (akin to a database view/query plan). By keeping intermediates in RAM, adding a constrained relational-style operator set (enabling query optimization and pipelining), and eventually embracing SQL as its primary API (plus cloud-native deployment via Databricks), Spark largely converged toward a parallel SQL engine with ML extensions.

> **Batch vs. Streaming:** Both classic MapReduce and batch Spark execute *single-query batch jobs* producing one output. Modern systems also require *streaming jobs* computing live updates continuously.

---

## Parallel & Distributed Computing

Parallel speedup works only after data is split across multiple workers—whether in MapReduce, Spark, document stores, or parallel SQL databases.

### Three Parallel Architectures

![[w12-parallel-architectures.webp|Comparison of Shared Memory, Shared Disk, and Shared Nothing parallel database architectures]]

| Architecture | Memory & Disk | Typical Use / Characteristics |
| --- | --- | --- |
| **Shared Memory** | Multiple CPUs sharing common RAM and disk | Single beefy server, modern PCs/phones |
| **Shared Disk** | Each worker has local RAM (and cache disk) reading shared storage | Early cloud services; object storage (e.g., AWS S3) |
| **Shared Nothing** | Commodity nodes each own private RAM and disk; coordinated by a manager | Standard scalable cluster architecture for parallel DBs & MapReduce |

**Latency hierarchy:** `memory << local disk << network`.
**Hardware failures at scale:** With 1,000 servers where each fails once every 100 days on average, **~10 servers fail every single day**—making fault tolerance and straggler handling mandatory.

### Scaling Strategies: Partitioning vs. Replication

| Strategy | Mechanism | Pros | Cons |
| --- | --- | --- | --- |
| **Partitioning (Sharding)** | Split dataset into disjoint chunks across machines | Lower latency; partitions fit in RAM; easy writes | Cross-partition reads/joins can become expensive |
| **Replication** | Maintain multiple copies of each partition | Fault tolerance; higher read throughput (route around busy nodes) | Writes become expensive (must synchronize replicas) |

### Vertical vs. Horizontal Partitioning

- **Vertical partitioning:** Split by columns (or tables). Bounded by the number of columns; **vertical partitioning by domain** (multi-tenant isolation, e.g., separate DBs for `UCB`, `UCLA`, `UCSD`) isolates customer workloads and failures.
- **Horizontal partitioning:** Split by records/documents. Works for both relational and document stores and scales to very fine granularity.

### Three Horizontal Partitioning Approaches & Skew

![[w12-horizontal-partitioning.webp|Range-based, hash-based, and round-robin horizontal partitioning strategies across five nodes]]

| Strategy | Rule | Skew Sensitivity | Best For |
| --- | --- | --- | --- |
| **Range-based** | Assign tuple to node $j$ if key falls in range $j$ | **Fairly high** (hot ranges or hot access windows) | Range scans (`WHERE Name LIKE 'S%'`) |
| **Hash-based** | Assign tuple to node `hash(key) % n` | **Moderate** (hot individual keys still collide) | Point lookups (`WHERE Name = 'Yiming'`), equi-joins |
| **Round-robin** | Assign tuple $i$ to node `i % n` | **None** (perfectly balanced distribution) | Full scans; poor for selective queries (must consult all nodes) |

> [!IMPORTANT] Two Causes of Skew
> 1. **Uneven data distribution:** Many tuples share the same key (e.g., partitioning UC Berkeley students by residency state puts most rows on the `CA` node). *Fix:* partition on a finer composite key such as `(state, zip_code)`.
> 2. **Uneven access patterns:** Recent/trending keys receive disproportionate traffic even when data sizes are equal.

### Partitioned Operators, Manager–Worker & Pipelining

![[w12-manager-worker.webp|Manager-worker parallel computation topology where manager delegates tasks to workers and collects completed results]]

Parallel operators split into two categories:
- **Tuple-wise (*Map-style*) operators** — scans, selection, projection, simple updates:
  - Can be **pipelined** (stream tuples through filter/project while scanning, shrinking network traffic back to the manager).
  - With $K$ nodes, theoretically achieve up to **$K\times$ speedup** (bounded in practice by overhead/skew).
- **Merge-style (*Reduce-style*) operators** — joins, sorts, grouped aggregations:
  - Typically **blocking** (must wait until full inputs arrive before emitting final output, just like on a single node).

#### Routing Behavior by Operator & Partitioning Strategy

| Operation | Range (on key) | Hash (on key) | Round-Robin |
| --- | --- | --- | --- |
| **Point selection** (`WHERE Name = 'Yiming'`) | 1 node (all if non-key) | 1 node (all if non-key) | All nodes |
| **Range selection** (`WHERE Name LIKE 'S%'`) | Relevant range node(s) | All nodes | All nodes |
| **Update** (`SET ... WHERE Name = 'Yiming'`) | 1 node (all if non-key) | 1 node (all if non-key) | All nodes |
| **Insert** | 1 node (by partition key) | 1 node (by partition key) | Next round-robin node |

Indexes complement partitioning at two levels:
- **Global index:** tells *which partitions* contain relevant tuples.
- **Local index (per partition):** tells *which pages* inside that partition to read.

### Partitioned Parallel Joins & Aggregations

#### Repartitioned Hash/Range Join (Equi-Join)

To natural-join $R$ and $S$ on attribute $A$ when neither is partitioned on $A$:
1. **Repartition** both $R$ and $S$ on $A$ using the *same* hash or range function so matching keys meet on the same node ($R'_i, S'_i$).
2. Execute a local join (hash join, sort-merge join, nested loops, or streaming variant) independently on each node.

![[w12-partitioned-hash-join.webp|Parallel repartitioned join shuffling partitions R and S on join key A into aligned R' and S' partitions]]

#### Fragment–Replicate (Broadcast) Join (Complex / Non-Equi Conditions)

For complex predicates like `R.A + S.C > 10` (or inequalities `<>`), simple key repartitioning fails. **Fragment–replicate join** pairs every fragment of $R$ with every fragment of $S$; in the asymmetric (**broadcast join**) case where $R$ is small, broadcast all of $R$ to every node holding a shard of $S$:

![[w12-fragment-replicate-join.webp|Fragment-replicate and broadcast parallel join matrix pairing partitions of R with partitions of S]]

#### Partitioned Parallel Aggregation

For `SELECT A, SUM(B) FROM R GROUP BY A`:
- If $R$ is already partitioned on $A$, aggregate locally with zero shuffle.
- Otherwise, repartition on $A$—and **optimize by performing local partial aggregation first** (emitting only `(a_j, partial_SUM(B))` per partition $R_i$, the same concept as a MapReduce *combiner*) rather than shuffling every raw tuple over the network.

---

## DataOps, Automated Pipelines & dbt

Real-world data rarely sits still—it arrives as continuous feeds or streams. Designing automated data pipelines raises four core questions:
1. **How does data arrive?** (*Push* vs. *Pull*)
   - *Push:* files dropped in S3/Azure Blob, tables loaded into BigQuery/Snowflake, or APIs/pub-sub/message queues pushing events.
   - *Pull:* scheduled extraction jobs, or event-triggered pulls (pub-sub, MQ, Slack, email).
2. **What happens upon arrival?**
   - Run **data quality (DQ) tests** (schema, integrity constraints, cleaning checks).
   - Load into curated warehouse/staging directories.
   - Execute transformation logic.
   - Log **metadata & data lineage** (origin, timestamps, transformations applied).
   - Escalate anomalies to humans for approval or intervention.
3. **How do we automate the work?** Three complementary system families:
   - **Dataflow systems** (*transformation automation*): dbt + SQL, Spark, Flink, Google Cloud Dataflow.
   - **Workflow systems** (*process automation*): Apache Airflow, Prefect, Dagster, Luigi.
   - **Messaging / Queueing / Eventing** (*communication automation*): Apache Kafka, RabbitMQ.
4. **How do we maintain quality & handle exceptions?**
   - Data-centric tests check both **logical** rules (schemas, constraints) and **statistical** properties (outliers, distributional drift).
   - Adopt DevOps practices: test-driven development and **CI/CD**.

Pipelines also stitch together derived-data systems (cleaning, entity resolution), index/materialized-view/data-cube maintenance, compliance/privacy masking (GDPR, CCPA), and metadata/lineage catalogs.

### dbt (data build tool)

**dbt** (v0.x 2016, v1.0 2021; commercial open-source with CLI + dbt Cloud; merged with Fivetran in October 2025) provides SQL "ergonomics" for **the `T` in ELT**—executing a **DAG of SQL transformations** and **data quality tests** directly inside the data warehouse without pulling data out.

Core CLI workflow:
- `dbt init` — scaffold project (`dbt_project.yml`, `models/`, `tests/`, `macros/`).
- `dbt run` — materialize models as **views**, **tables**, or **incremental models**.
- `dbt test` — run YAML schema tests (`models/*.yml`) and custom SQL tests (`tests/*.sql`).

#### Models, Jinja Templating & DAG Dependencies

Every `.sql` file under `models/` contains one `SELECT` query. Dependency edges are built **solely** through Jinja `{{ ref('...') }}` / `{{ source('...', '...') }}` calls—never through `.yml` metadata alone!

```sql
-- models/dataeng/q1d.sql
SELECT *
FROM {{ ref('inducted_hof_ca') }}
```

Reusable **Jinja macros** eliminate copy-paste SQL across partitioned datasets:

```sql
-- macros/transform_events_partition.sql
{% macro transform_events_partition(partition_id) %}
  SELECT
      event_id,
      user_id,
      event_ts::timestamp AS event_ts,
      '{{ partition_id }}' AS shard_id
  FROM {{ source('raw', 'events_' ~ partition_id) }}
  WHERE event_ts >= '2024-01-01'
{% endmacro %}

-- models/clean_events_00.sql
{{ config(materialized='view') }}
{{ transform_events_partition('00') }}
```

#### Incremental Models

An **incremental model** behaves like lightweight external *materialized view maintenance*: it builds the full table on the first run, then processes only new/updated rows on subsequent runs (handles inserts and unique-key upserts, **not** general deletes/updates):

```sql
{{ config(materialized='incremental') }}

SELECT p.*, ...
FROM {{ source('baseball', 'collegeplaying') }} AS cp
...
{% if is_incremental() %}
  WHERE cp.yearid > (SELECT MAX(yearid) FROM {{ this }})
    AND p.debut  > (SELECT MAX(debut)  FROM {{ this }})
{% endif %}
```

#### Data Quality Tests

In dbt, **0 returned rows = PASS**; **$\ge 1$ returned rows = FAIL**:

```sql
-- tests/homerun_limit.sql (custom singular test)
SELECT *
FROM {{ source('baseball', 'batting') }}
WHERE hr > 70
LIMIT 10
```

YAML schema tests (e.g., `not_null`, `unique` in `models/lahman.yml`) compile down to the exact same zero-row-expectation SQL checks.

---

## CI/CD, Workflow Systems & Dataflow

### CI/CD & DevOps in DataOps

- **Continuous Integration (CI):** Merging developer branches into a shared mainline frequently while running automated tests on every checkin (`dbt test` via pre-commit hooks, dbt Cloud CI, GitHub Actions, Jenkins, etc.).
- Code typically progresses through isolated environments—**Dev → Test (CI) → Prod**—backed by separate warehouse schemas/databases configured in `~/.dbt/profiles.yml` and pinned to `git` tags for deployment traceability.

### Workflow Systems & Apache Airflow

**Workflow systems** (Airflow, Prefect, Dagster, Luigi) orchestrate heterogeneous software and human steps over long durations—handling ordering, conditionals/loops, asynchronous waits, failure retries, persistent state (often stored in a SQL DB), and observability.

**Apache Airflow** represents workflows as Python-defined **DAGs** of (ideally **idempotent**) tasks (Python functions, bash scripts, API calls, Slack/email notifications), scaling via message queues and using **sensors** to wait for time elapsed or arriving data:

![[w13-airflow-dag.webp|Apache Airflow DAG visualization showing task execution states including success and skipped branches]]

### Dataflow Systems: Declarative SQL vs. Functional Algebras

Spark, Google Cloud Dataflow, and pandas let developers compose pipelines incrementally as functional/algebraic steps, compiling lazy RDD/DataFrame plans into distributed execution DAGs (`WholeStageCodegen` + `Exchange` shuffles):

![[w13-spark-dataflow-plan.webp|Scala Spark functional dataflow pipeline alongside its compiled multi-stage execution plan with WholeStageCodegen and Exchange stages]]

```scala
val ds1    = spark.range(1, 10000000)
val ds2    = spark.range(1, 10000000, 2)
val ds3    = ds1.repartition(7)
val ds4    = ds2.repartition(9)
val ds5    = ds3.selectExpr("id * 5 as id")
val joined = ds5.join(ds4, "id")
val sum    = joined.selectExpr("sum(id)")
sum.show()
```

| Algebraic / Imperative (Spark, Pandas) | Declarative (SQL) |
| --- | --- |
| Step-by-step incremental construction; natural for exploratory debugging | Declares desired output; CTEs (`WITH`) aid readability but feel bulkier to debug |
| Ultimately **form, not function** — equivalent expressive power | Standard, portable semantics, mature tooling, and transactional guarantees |

---

## Pub-Sub Systems & Message Queues

Messaging systems decouple **producers** (e.g., an OLTP database behind a web app) from **consumers** (e.g., a monthly analytics warehouse needing high capacity, or an alerting "beeper" needing low latency).

| Dimension | Publish-Subscribe / Message Bus | Message Queue (MQ) |
| --- | --- | --- |
| **Examples** | **Apache Kafka** (Confluent / LinkedIn), TIBCO (1997) | **RabbitMQ** |
| **Routing** | Persistent subscriptions to named **topics** (e.g., `Updates-to-table-X`) | Registered **routes** forwarding messages to consumers |
| **Retention** | Stores a **durable log** of past events over a retention window | **No large log** — message deleted after consumer ACK |
| **Optimized for** | **High throughput** (e.g., web clickstreams, event logs) | **Low latency** per message (task/handoff queues) |

**Delivery Guarantees:**
- **Asynchronous durability:** Persistent buffering decouples producer speed from consumer availability.
- **Exactly-once** is the ideal; **at-least-once delivery** is far more common in practice—placing responsibility on consumers to make message handling **idempotent** (applying the same message multiple times produces the same result as applying it once).

---

## Transactions & ACID

Read-only analytics workloads ignore concurrent writes, but multi-user update workloads require two core DBMS guarantees:
1. **Concurrency control:** Preventing conflicting simultaneous queries/updates from leaving incorrect state.
2. **Recovery:** Safely surviving partial failures (aborted commands, app crashes, DB engine or hardware failures).

A **transaction** groups SQL statements into a single unit of work that must *"happen together"*, bracketed by **TCL (Transaction Control Language)** statements (distinct from DDL `CREATE/DROP/ALTER`, DML `INSERT/UPDATE/DELETE`, DQL `SELECT`, and DCL `GRANT/REVOKE`):

```sql
BEGIN;
-- Debit checking account
UPDATE checking
SET amount = amount - 1000
WHERE acctId = 1111;

-- Credit savings account
UPDATE savings
SET amount = amount + 1000
WHERE acctId = 9999;
COMMIT;
```

- Without explicit `BEGIN`/`COMMIT` (synonyms include `START TRANSACTION` / `END`), most DBMSes **autocommit** each SQL statement as its own transaction.
- Other TCL commands include `ROLLBACK`, `SAVEPOINT`, and `SET CONSTRAINT`.

### The ACID Properties

| Property | Guarantee |
| --- | --- |
| **Atomicity** | All-or-nothing execution: if any step fails (e.g., moving \$1k fails after debiting checking), the entire transaction rolls back with no partial changes. |
| **Consistency** | Transitions the database from one valid state to another, enforcing all constraints (PK/FK, `CHECK`) and triggers. |
| **Isolation** | Concurrent transactions do not interfere; uncommitted intermediate states stay hidden, preventing dirty reads, non-repeatable reads, and phantom reads. |
| **Durability** | Once committed, changes persist permanently—even across crashes, power loss, or restarts—typically via write-ahead logging (WAL) and persistent storage. |
