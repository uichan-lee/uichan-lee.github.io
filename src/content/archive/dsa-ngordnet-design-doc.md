---
title: "Technical Design Doc: WordNet & Hyponyms Engine"
summary: "CS 61B Project 4 technical design document detailing graph data structures, synset/hyponym parsing, traversal algorithms, and runtime complexity."
date: "2025-11-15"
category: "data-structures-algorithms"
legacySlug: "dsa-ngordnet-design-doc"
attachmentDir: "cs-61b"
sourceCourse: "CS 61B"
sources:
  - course: "CS 61B"
    term: "Fall 2025"
    chapters:
      - "Project 4: Technical Design Doc (WordNet)"
lang: "en"
---
[Project Spec](https://fa25.datastructur.es/proj4/proj4b/#submission)

---
## Technical Design Doc (TDD)

Author: Uichan Lee
Last Updated: Oct 20, 2025

---

## Data

*Q. What data will you be using? What does the data consist of and how will you parse it for your program? How will your program use the data?*

### Granularity

#### Type 1: List of noun synsets
`synsets.txt` (and other files with `synset` in the name) lists all the synsets in WordNet. 
- The first field is the **synset id** (integer)
- The second field is the **synonym set** (`synset`)
- The third field is its dictionary definition (this is not used in the implementation)

Example: 
```
6829,Goofy,a cartoon character created by Walt Disney
```
this line means that synset `{ Goofy }` has an
- id number of 6829, and 
- its definition is "a cartoon character created by Walt Disney"

The S synset ids are numbered 0 through S - 1; the id numbers will appear consecutively in the synset file. The id numbers are useful because they also appear in the [[#Type 2 List of hyponyms|hyponym files]].

> [!Important]
> The individual nouns that comprise a synset are separated by spaces.
> Ex) `49281,change alteration modification,random definition` (not real data)


> The implementation **does not** use the third field, dictionary definition.
<br>

#### Type 2: List of hyponyms
`hyponyms.txt` (and other files with `hyponym` in the name) contains the hyponym relationships.
- The first field is a **synset id**
- Subsequent fields are the **id numbers of the synset's direct hyponyms** 

Example:
```
79537,38611,9007
```
this line means that the synset 79537 has two hyponyms: 38611 and 9007. 
Corresponding synsets can be found back in `synset.txt`:
```
79537,viceroy vicereine,governor of a country or province who rules...
38611,exarch,a viceroy who governed a large province in the Roman Empire
9007,Khedive,one of the Turkish viceroys who ruled Egypt between...
```

There may be more than one line that starts with the same synset ID. 
```
11,12
11,13
```

This is equivalent of:
```
11,12,13
```

Both indicates that both synsets 12 and 13 are direct hyponyms of synset 11. 
<br>

---
### Parse Plan

The conversion of given input [[#Data]] (hyponym files and synset files) into desired [[#Data Structures]] (`adj`, `idToWord`, and `wordToId`) takes place in the constructor, just like in the `TimeSeries` implementation in Project 4A. 

In the constructor of `Graph` class, we take 2 inputs:
- `String synsetFilename`
- `String hyponymFilename`
<br>

#### Map Plan (`idToWord` and `wordToId`)
1. Open the synset CSV file from `synsetFilename` using`edu.princeton.cs.algs4.In` method.  (Provided in the `library-fa25` library for the UC Berkeley CS 61B Fall 2025 course) `In synsetFile = new In(synsetFilename);`
2. Read each line until there is nothing left to read in the file.  
3. For each line, call `String line = synsetFile.readLine();` to obtain a string, then split it by commas into `String[] values = line.split(",", 3);`
   The first element of values is the **synset ID**, and the second element is the **synonyms separated by space** (" ").  
4. Convert  
```java
String synId = values[0];  
int id = Integer.parseInt(synId.trim());  
```

5. Split the second element:  
```java
String synonyms = values[1];  
String[] synonymArray = synonyms.split(" ");  
```

6. Convert synonymArray to a Set:  
```java
Set<String> syns = new HashSet<>(Arrays.asList(synonymArray));  
```

7. Add this entry to `idToWord`:
```java
idToWord.put(id, syns);
```

8. For each word in `syns`, update `wordToId` to include the current synset ID.  
   If the word already exists as a key, append the ID to its existing set; otherwise, create a new set.  
```java
for (String word : syns) {  
   if (!wordToId.containsKey(word)) {  
	   wordToId.put(word, new HashSet<>());  
   }  
   wordToId.get(word).add(id);  
}  
```

9. After processing all lines, both maps (`idToWord` and `wordToId`) will be fully constructed and synchronized.

> [!Important]
> As mentioned in the project spec, *The S synset ids are numbered 0 through S − 1; the id numbers will appear consecutively in the synset file.* 
> Thus, when we parse `synsets.txt`, we don't need to worry about orderings or list size, and just do `idToWord.put(id, syns);`

#### Adjacency List Plan
1. Open hyponym csv file from `hyponymFilename` using `edu.princeton.cs.algs4.In` method (provided in `library-fa25` library for UC Berkeley CS 61B Fall 2025 course)
2. Read line until there is nothing left to read in the file.
3. For each line, call `String line = hyponymFile.readLine();` to obtain a string, then split it by commas into `String[] values = line.split(",");` 
   The first element of `values` is the **hypernym synset ID**, and all remaining elements are **hyponym synset ID's**. (Notice that there are not fixed number of "," in hyponym file.)
4. Convert `String synId = values[0]` into integer using `int id = Integer.parseInt(synID.trim())`
5. Extract `String[] hyponyms = Arrays.copyOfRange(values, 1, values.length)` 
6. Convert `hyponyms` into `List<Integer> hyponymIds`, by parsing each element in `hyponyms` to Integer via loop
```java
List<Integer> hyponymIds = new ArrayList<>();

for (String value : hyponyms) {
	hyponymIds.add(Integer.parseInt(value.trim()));
}   
```
7. Finally, convert `hyponymIds` into `Set<Integer> hyponymSet` to match the key structure of the adjacency list. `Set<Integer> hyponymSet = new HashSet<>(hyponymIds);`
8. Add to Adjacency List `adj` with `adj[id] = hyponymSet;`

---
### How Program Utilizes (Constructor)

Most of the important task takes place in the constructor of `Graph` class. 
```java
public class Graph {
	private List<Set<Integer>> adj;
	private Map<Integer, Set<String>> idToWord;
	private Map<String, Set<Integer>> wordToId;
	
	// Constructor!
	public Graph(String synsetFileName, String hyponymFileName);
}
```

Let's focus on the constructor
```java
public Graph(String synsetFileName, String hponymFileName) {
	// Initialize instance variables
	adj = new ArrayList<>();
	idToWord = new HashMap<>();
	wordToId = new HashMap<>();
	
	// Parse Maps: idToWord, wordToId
	In synIn = new In(synsetFileName);
	
	while (synIn.hasNextLine()) {
		String line = synIn.readLine();
		String[] parts = line.split(",", 3);  // [0]=id, [1]=synset words, [2]=gloss (ignored)
		int id = Integer.parseInt(parts[0].trim());
		
		// ensure adj has an entry fir this ID
		while (adj.size() <= id) {
			adj.add(new HashSet<>());
		}
		
		// Parse the synonyms
		String[] words = parts[1].trim().split(" ");
		Set<String> syns = new HashSet<>(Arrays.asList(words));
		idToWord.put(id, syns);
		
		// Update wordToId map
		for (String w : syns) {
			if (!wordToId.containsKey(w)) {
				wordToId.put(w, new HashSet<>());
			}
			wordToId.get(w).add(id);
		}
	}
	
	// Parse Adjacency List: adj
	In hypIn = new In(hyponymFilename);
	while (hypIn.hasNextLine()) {
		String line = hypIn.readLine();
		String[] parts = line.split(",");
		int hyper = Integer.parseInt(parts[0].trim());
		
		// In case of unexpected hypernym ID > highest synset ID
		while (adj.size() <= hyper) {
			adj.add(new HashSet<>());
		}
		
		Set<Integer> hypos = adj.get(hyper); // hyponyms
		for (int i = 1; i < parts.length; i++) {
			int hypId = Integer.parseInt(parts[i].trim());
			
			// Ensure index for hypID too
			while (adj.size() <= hypId) {
				adj.add(new HashSet<>());
			}
			
			hypos.add(hypId);
		}
	}
	
}
```


<br>

---
## Data Structures

_What data structures will you be using? How will your data structures use the data? How will your program use the data structures?_

 
```java
public class Graph {
	private List<Set<Integer>> adj;  // Adjacency List
	private Map<Integer, Set<String>> idToWord;  // Maps synset ID to a Set of synonyms
	private Map<String, Set<Integer>> wordToId;  // Maps single word to a Set of synset ID's
}
```

This project uses two main data structures.
1. Adjacency List
2. Map

#### Adjacency List (`adj`)

Graph data structure implemented with *Adjacency lists* for `adj` instance variable of `Graph` class. Adjacency list is implemented as <u>List of Sets</u>, using `java.util.ArrayList` and `java.util.HashSet`.

- The reason why it's `ArrayList` not `LinkedList`, is because we will frequently access synset ID that is not necessarily at the beginning or the end of the List. ArrayList has $O(1)$ for Random Access, while LinkedList has $O(N)$. Also, when we first construct the `adj` in the class constructor, we will insert Sets in order from 0 to S - 1 (for S number of synsets), so we will be adding in the back, which is $O(1)$ on average with `ArrayList`. 

- Considered using `List<Integer>[]` instead of `List<List<Integer>>` since there are fixed number of synsets in `synsets.txt`. However, that will require reading file twice in order to (1) initialize the Array with the length of the number of lines in the `synsets.txt` file, and then (2) read the file from the front again to construct `adj` adjacency lists. Instead, we can read the file once by using `List<List<Integer>>`, because we can dynamically add the length of the List.

- Considered using `List<List<Integer>>` instead of `List<Set<Integer>>`. While `List` can preserve the order of hyponym ID's, we don't need to preserve it because there is no operation requiring value comparison. After the construction, we will be traversing through all of the child nodes (hyponyms), not specific ones (e.g. synsets at the left, right, or with some constraints). For that reason, we don't need to preserve the order of the hyponym synset ID's, and thus we can use `Set` instead of `List`. Moreover, `Set` is great at *intersection* operation, which will be needed for algorithm to find the synsets when multiple words are given.

Example Structure (not real data):
```
(
	(1),     // ID = 0 is hypernym of ID = 1
	(),      // ID = 1 is NOT a hypernym of any word
	(0, 4),  // ID = 2 is hypernym of ID = 0, 4
	(2),     // ID = 3 is hypernym of ID = 2
	()       // ID = 4 is NOT a hypernym of any word
)
```
This is equivalent to:  ![[proj4-Pasted image 20251018213746.webp|200]]

> [!Important]
> The Graph data structure only stores the **synset ID**. 
> Map data structure is needed to convert IDs into List of synonyms.

---
#### Maps (`idToWord` and `wordToId`)

```java
private Map<Integer, Set<String>> idToWord;
private Map<String, Set<Integer>> wordToId;
```

`java.util.HashMap` is used to implement the Map data structure for `idToWord` and `wordToId` instance variable of `Graph` class. 
- `idToWord` maps unique integer **synset ID** to the corresponding **set of synonyms**. 
- `wordToId` maps **unique word** to the corresponding **set of synset ID's**. 


Example Structure (not real data):
![[proj4-Pasted image 20251018230758.webp]]
Some of the example entries related to word: **change**
```
// `idToWord` Sample Entries
{ID_1 : {"change", "alteration", "modification"}}
{ID_2 : {"change"}}

// `wordToID` Sample Entries
{"change" : {ID_1, ID_2}}
```
---
#### `HyponymFinder` (Inner Class)

To encapsulate the traversal logic, the `Graph` class contains a private inner class `HyponymFinder`.  
This helper class is responsible for performing BFS-based traversals over the adjacency list (`adj`) to collect all descendant synset IDs. It directly accesses `adj`, `wordToId`, and `idToWord` fields from the outer class.  

> The reason why it's using Breadth First Search is in [[#Algorithms]] section. 
> (Spoiler: There is no practical difference in the efficiency between two models since it must visit all adjacent (pointing) nodes until it reaches the end.)

By separating traversal logic into this inner class, we improve modularity and readability, 
keeping the main `Graph` class focused on data representation and high-level API (e.g., `getHyponyms`).

---
## Algorithms

_What algorithms will you be using? How will your algorithms use the data structures and data? How will your program use the algorithms?_

### 1. Overview

The algorithms in our WordNet implementation power the **Hyponyms button** in NGordnet.  
They perform two core functions:

1. **Graph traversal** – find all descendant synsets (hyponyms) of a given word or set of words using the adjacency list built in the constructor.  
2. **Aggregation / filtering** – combine hyponyms from multiple words (intersection) and, in Project 4D, rank and truncate results using time-series counts from `NGramMap`.

All operations are built on the data structures defined earlier:
- `adj : List<Set<Integer>>` – adjacency list of synset relationships.  
- `idToWord : Map<Integer, Set<String>>` – maps synset ID → words.  
- `wordToId : Map<String, Set<Integer>>` – maps word → synset IDs.

---

### 2. HyponymFinder (inner class)

The private inner class **`HyponymFinder`** encapsulates traversal logic so that the outer `Graph` class focuses on storage.

#### (a) `findHyponyms(String word)`
**Purpose:**  
Return all words that are hyponyms of the given input word, including the word itself.

**Algorithm:**
1. Retrieve all synset IDs containing the word via `wordToId.get(word)`.  
2. Initialize an empty queue (or stack) for **BFS** traversal and a `visited` set.  
3. For each starting ID:  
   - Enqueue it and mark visited.  
   - While the queue is not empty:  
     - Dequeue `curr`.  
     - Add all words from `idToWord.get(curr)` to the result set.  
     - For every neighbor in `adj.get(curr)`, enqueue if not visited.  
4. Return the accumulated set of words.

BFS ensures every descendant node is reached exactly once; order is irrelevant since results are returned alphabetically later.

---

#### (b) `findHyponyms(List<String> words)`
**Purpose:**  
Handle queries with multiple comma-separated words (e.g. `"change, occurrence"`).  
Return only the **common hyponyms** of *all* words.

**Algorithm:**
1. For each word `w` in the list, call `findHyponyms(w)` to get its individual hyponym set.  
2. Compute the intersection across all sets using `retainAll()`.  
3. Return the intersection, alphabetically sorted before printing.

This design supports any number of input words and mirrors the spec’s “only words which are hyponyms of ALL inputs” requirement.

---

### 3. Integration with WordNet and HyponymsHandler

`Graph` provides methods like `getHyponyms(String)` and `getHyponyms(List<String>)` that internally delegate to `HyponymFinder`.  
The `WordNet` class wraps `Graph` and exposes a `hyponyms(...)` method called by `HyponymsHandler`.

When the user clicks the **Hyponyms** button:
1. `HyponymsHandler` parses the request → `List<String>` words + optional `k`, `startYear`, `endYear`.  
2. It invokes `wordNet.hyponyms(words, k, startYear, endYear)` → internally uses the traversal above.  
3. The resulting set is alphabetically sorted and formatted as a JSON array string.

---

### 4. Handling `k ≠ 0` (WordNet 4D)

For Project 4D, we extend the algorithm:

1. After obtaining all candidate hyponyms (from the intersection above), query the `NGramMap` for each word’s total count within `[startYear, endYear]`.  
2. Filter out words with zero counts.  
3. Sort remaining words by descending total count, then alphabetically as a tiebreaker.  
4. Return the first `k` entries (or all if fewer than `k` have non-zero counts).

This adds one extra pass over the result set and a sort operation of size O(n log n).

---
## Complexity

_What is the input? How does the time and space complexity change with the input? What are the bounds?_

### Input
The input to our program consists of:
1. The **WordNet Dataset**:
- `synsetx.txt`: contains all synset IDs and their associated words.
- `hyponyms.txt`: contains the directed edges between synsets (hypernym $\rightarrow$ hyponym)
2. The **user query**:
- An integer *k* (in project 4D)
- `startYear` and `endYear` (for time-based filtering with NGramMap)

### Complexity Behavior
#### Parsing Stage (constructor)
**Input Size**
- S  = number of synsets (lines in `synsets.txt`)
- L = number of hyponym relations (lines or edges in `hyponyms.txt`)
- W = total number of distinct words appearing in all synsets

We want to build `idToWord`, `wordToId`, and `adj` from dataset.

**Time Complexity = O(S + L)**
For each line in the synset file and hyponym file, it performs set of operations. 

Specifically, 
1. for each synset line (there are total S lines):
- Split the line into three parts $\rightarrow$ O(1)
- Split the second field into words $\rightarrow$ O(1)
- Insert into `idToWord` and `wordToId` maps $\rightarrow$ average-case O(1) per operation[^1] $\rightarrow$ **O(S)** overall
2. For each hyponym line (L edges total):
- Parse the IDs and update the adjacency set $\rightarrow$ O(1) per edge $\rightarrow$ **O(L)** overall

Thus, the total time complexity of parsing stage is **O(S + L)**

[^1]: Each insertion is O(1) (on average), because we used HashMap and Set for insertions, which have O(1) runtime on average.
	

#### Single-Word Query (`findHyponyms(String word)`)

Steps:
1. Retrieve synset IDs for that word from `wordToId` $\rightarrow$ O(1) on average (HashMap)
2. For each starting synset, perform **Breadth-First Search** (BFS):
- Each vertex is visited once.
- Each edge is traversed once.

This results in time complexity of **O(V + E)**, where V = total number of vertex and E = total number of edges.

#### Multi-Word Query (`findHyponyms(List<String> words)`)

Steps:
1. Perform BFS for each of the k words independently $\rightarrow$ k * O(V + E)
2. After traversal, intersect k sets of hyponym words $\rightarrow$ O(n)

where n = number of hyponym words returned / candidate size

Giving Runtime of **O(k * (V + E) + n)**, which should simplify to **O(V + E + n)** as k is typically not very small (we're considering runtime growth, so 1 – 50 words can be considered small.)


#### Query with $k\neq0$

Steps:
1. BFS to get all candidate hyponyms $\rightarrow$ O(V + E)
2. For each candidate word, query its count in `NGramMap` (constant-time map lookup) $\rightarrow$ O(n)
3. Sort candidates by frequency $\rightarrow$ O(n log n[^2]
4. Select top k results $\rightarrow$ O(k), negligible.

Thus the time complexity is: O((V + E) + n log n)

[^2]: Java's Collections.sort() method uses Timsort, which is O(n log n) worst case, and O(n) in best case for nearly sorted data.
