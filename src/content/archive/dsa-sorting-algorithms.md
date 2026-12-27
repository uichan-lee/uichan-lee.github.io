---
title: "Comparison Sorting, Quicksort & Radix Sort"
summary: "Selection, Heap, Merge, Insertion, Quicksort partitioning, sorting stability, Counting Sort, and LSD/MSD Radix Sort."
date: "2025-11-24"
category: "data-structures-algorithms"
legacySlug: "dsa-sorting-algorithms"
attachmentDir: "cs-61b"
sourceCourse: "CS 61B"
sources:
  - course: "CS 61B"
    term: "Fall 2025"
    chapters:
      - "Week 11: Basic Sorts"
      - "Week 12: Insertion Sort & Quicksort"
      - "Week 13: Radix Sort & Stability"
lang: "en"
---
## Basic Sorts (Sorting $I$)

##### Sorting - Definitions (from Donald Knuth's *TAOCP*)
An **ordering relation** < for keys a, b, and c has the following properties: 
- Law of Trichotomy: Exactly one of a < b, a = b, b < a is true
- Law of Transitivity: If a < b, and b < c, then a < c

An ordering relation with the properties above is also known as a "total order".

A **sort** is a permutation (re-arrangement) of a sequence of elements that puts the keys into non-descending order relative to a given ordering relation. 
- $x_1 \leq x_2 \leq x_3 \leq \dots \leq x_N$

**Example: String Length**
Two valid sets for ["cows", "get", "going", "the"] for the ordering relation of string length in ascending order: 
- ["the", "get", "cows", "going"]
- ["get", "the", "cows", "going"]

Ordering relations are typically given in the form of `comapareTo` or `compare` methods.
```java
import java.util.Comparator;

public class LengthComparator implements Comparator<String> {
	public int compare(String x, String b) {
		return x.length() - b.length();
	}
}
```

An **inversion** is a pair of elements that are out of order with respect to <.
![[Pasted image 20251110101233.png]]
Another way to state the goal of sorting:
- Given a sequence of elements with Z inversions.
- Perform a sequence of operations that reduces inversions to 0.

##### Performance Definitions
Characterizations of the runtime efficiency are sometimes called the **time complexity** of an algorithm. 
Example:
- Dijkstra's has time complexity O(E log V)

Characterizations of the "extra" memory usage of an algorithm is sometimes called the **space complexity** of an algorithm.
- Dijkstra's has space complexity $\theta(V)$ (for the queue, `distTo`, `edgeTo`)
	- Note that the graph takes up space $\theta(V+E)$, but we don't count this as part of the space complexity of Dijkstra since the graph has itself already exists and is an input to Dijkstra's. 

Each *primitive* object (one variable, one element of a list, etc.) counts as 1 unit of space, if its size is independent of input size. 


## Selection Sort
[Selection Sort Demo](https://docs.google.com/presentation/d/1RIlO0BLQBu_Du7L_IuBQ8srFdqA6wfteGB0T69OcBLo/edit?slide=id.g25f59ced8fc_0_523#slide=id.g25f59ced8fc_0_523)
Selection sorting N items:
- Find the smallest item in the unsorted portion of the array.
- Move it to the end of the sorted portion of the array.
- Selection sort the remaining unsorted items.

Example Two Steps (not first two steps):
![[Pasted image 20251110101843.png]]
![[Pasted image 20251110101850.png]]

### Sort Properties:
- $\theta(N^2)$ time if we use an array (or similar data structure)
- $\theta(1)$ memory if we swap *in-place*
Seems inefficient: We look through entire remaining array every time to find the minimum.

## Heapsort
### Naive Heap Sort
Idea: Instead of rescanning entire array looking for minimum, maintain a heap so that getting the minimum is fast!

Naive heap sorting N items:
- Insert all items into a max heap[^1], and discard input array. Create output array.
- Repeat N times:
	- Delete largest item from the max heap.
	- Put the largest item at the end of the unused part of the output array.
[Naive Heap Sort Demo](https://docs.google.com/presentation/d/1RIlO0BLQBu_Du7L_IuBQ8srFdqA6wfteGB0T69OcBLo/edit?slide=id.g25f59ced8fc_0_887#slide=id.g25f59ced8fc_0_887)

[^1]: A min heap would work as well, but wouldn't be able to take advantage of the fancy trick (discussed later).

**Phase 1: Heap Creation**
![[Pasted image 20251110103532.png]]
> The runtime of heap creation is $O(N log N)$

**Phase 2: Heap Deletion**
First few steps are:
![[Pasted image 20251110103648.png]]
![[Pasted image 20251110103656.png]]
![[Pasted image 20251110103708.png]]
...

![[Pasted image 20251110103732.png]]

> The total runtime of Naive Heapsort is **O(N log N)**
> - Getting items into the heap O(N log N) time
> - Selecting *largest* item: $\theta(1)$
> - Removing *largest* item: O(log N) for each removal

> Memory usage is $\theta(N)$ to build the additional copy of all of our data. 


### In-Place Heapsort
Notice here that both the heaps and the output have a sequence of 0s in them
- These are kind of "filler values"; they have no meaning here, and are just placeholders
	- In theory, we don't need to store these 0s
	- Notably, at each step, the heap shrinks by 1 item, and the output grows by one item. 
![[Pasted image 20251110104258.png]]

Idea: Store the heap and the output in the same array, so we save memory. 
1. Convert input into heap (ideally *in-place* so no memory is used)
2. Repeat N times:
		a. Delete largest item from the max heap, and move deleted item to vacated array slot. (Uses no extra memory!)
![[Pasted image 20251110104425.png]]
Step 1: Convert input array into a heap
Two parameters we can play with here:
- Min Heap vs **Max Heap** (since we always want to move the largest remaining item to the vacant spot)
- Top Down Heapification vs **Bottom Up heapification**  (Asymptotically faster)
![[Pasted image 20251110105432.png]]
[In-Place Heap Sort Demo](https://docs.google.com/presentation/d/1RIlO0BLQBu_Du7L_IuBQ8srFdqA6wfteGB0T69OcBLo/edit?slide=id.g25f59ced8fc_0_1645#slide=id.g25f59ced8fc_0_1645)

After the Bottom-up heapification, repeatedly remove the largest item (heap removal)
First few steps (after heapification) are: 
![[Pasted image 20251110105733.png]]
![[Pasted image 20251110105749.png]]
![[Pasted image 20251110105755.png]]
...
![[Pasted image 20251110105814.png]]
## Merge Sort
Top-Down merge sorting N items:
- Split items into 2 roughly even pieces.
- Merge sort each half.
- Merge the two sorted halves to form the final result. 
	- Compare input[i] < input[j] (if necessary)
	- Copy smaller item and increment p and i or j
[Top-Down Merge Sort Demo](https://docs.google.com/presentation/d/1RIlO0BLQBu_Du7L_IuBQ8srFdqA6wfteGB0T69OcBLo/edit?slide=id.g312555aae2a_0_1337#slide=id.g312555aae2a_0_1337)

![[Pasted image 20251110110948.png]]
![[Pasted image 20251110111018.png]]
...

![[Pasted image 20251110111042.png]]

---

## Insertion Sort (In-place)
General Strategy:
- Repeat for i = 0 to N - 1:
- Designate item i as the traveling item. 
- Swap items backwards until traveller is in the right place among all previously examined items. 
- In example, use j pointer to track current spot of traveling item. 

[Insertion Sort Demo](https://docs.google.com/presentation/d/1LaozqAT3MAEkK6x-w_njeM0oCcBQDbKCloiKUOr5q-8/edit?slide=id.g25e3164fbfa_0_243#slide=id.g25e3164fbfa_0_243)
![[Pasted image 20251110162237.png]]
![[Pasted image 20251110162256.png]]
![[Pasted image 20251110162332.png]]
![[Pasted image 20251110162339.png]]
...
![[Pasted image 20251110162400.png]]

Two more examples: 
![[Pasted image 20251110162422.png]]
> [!Note] Recall: Inversions
> An **inversion** is a pair of elements that are out of order with respect to <. 
> ![[Pasted image 20251110163053.png]]
> 
> For arrays that are almost sorted, insertion sort does very little work. 
> - Left array: 5 inversions, so only 5 swaps. 
> - Right array: 3 inversion, so only 3 swaps 

On arrays with small number of inversions, insertion sort is extremely fast. 
- Define an **almost sorted** array as one in which number of inversions $\leq$ cN for some c. Insertion sort is excellent on these arrays

Less obvious: For small arrays (N < 15 or so), insertion sort is fastest.
- More an empirical fact than a theoretical one.
- The Java implementation of Mergesort does this 

![[Pasted image 20251110163743.png]]

---
## Quicksort

##### Context for Quicksort's Invention
1960: Tony Hoare was working on a crude automated translation program for Russian and English.

Algorithm: N binary searches of D length dictionary. 
- Total runtime: N log D
- ASSUMES log time binary search! 

Limitation at the time:
- Dictionary stored on long piece of tape, sentence is an array in RAM. 
	- Binary search of tape is not log time (requires physical movement!)
- Better: **Sort the sentence** and scan dictionary tape once. Take N log N + D time. 
	- But Tony had to figure out how to sort an array


**Partitioning**
Main idea: I have a list of small and large items. To sort this:
- Separate the small items and large items into two separate piles.
- Sort the small items
- Sort the large items
- Put the sorted lists together

How to decide what's big and what's small?
- Pick an item from the list (we'll call this the pivot). 
  Smaller items are small, and bigger items are big. 

We call this a **partition**; we separate the big items and the small items, and put remaining items in the middle. 

> [!NOTE] Partitioning
> A **partition** of an array, given a **pivot** x, is a rearrangement of items so that:
> - All entries to the left of x are <= x
> - All entries to the right of x are >= x
> - x moves between the smaller and larger items 
> ![[Pasted image 20251110164624.png]]

![[Pasted image 20251110165336.png]]

Observations:
- 5 is "in its place." Exactly where it'd be if the array were sorted.
- Can sort two halves separately, e.g. through recursive use of partitioning. 
![[Pasted image 20251110165410.png]]

## Quick Sort Algorithm
[Quick Sort Demo](https://docs.google.com/presentation/d/1LaozqAT3MAEkK6x-w_njeM0oCcBQDbKCloiKUOr5q-8/edit?slide=id.g239d559103d_1_145#slide=id.g239d559103d_1_145)

Quick sorting N items:
- Partition on leftmost item. 
- Quicksort left half.
- Quicksort right half. 

First few runs:
![[Pasted image 20251110165720.png]]
Partition on leftmost item(32)[^1]
![[Pasted image 20251110165739.png]]
![[Pasted image 20251110165803.png]]
![[Pasted image 20251110165808.png]]

...
![[Pasted image 20251110165829.png]]
![[Pasted image 20251110165839.png]]

Quicksort was the name chosen by Tony Hoare for partition sort.
- For most common situations, it is empirically the fastest sort.
	- Tony was luck that the name was correct.

How fast is Quicksort? Need to count number and difficulty of partition operations.
Theoretical analysis:
- Partitioning costs $\theta(K)$, where $\theta(K)$ is the number of elements being partitioned. 
- The interesting twist: Overall runtime will depend crucially on where pivot ends up. 

## Runtime Analysis

**Best Case: Pivot Always Lands in the Middle**
![[Pasted image 20251112161311.png]]

Best case runtime? 
- Total work at each level (partitioning): ≅N
	- First level: ≅N, Second level: 2 * ≅N / 2, Third level: 4 * ≅N / 4 ...

> Overall runtime: **θ(N log N)**

Worst Case: Pivot Always Lands at Beginning of Array
![[Pasted image 20251112161916.png|250]]
> Overall runtime: **θ(N²)**

Theoretical Analysis:
- Best case: θ(N log N)
- Worst case: θ(N²)

Compare to the *Mergesort*:
- Best case: θ(N log N)
- Worst case: θ(N log N)

Then how can quicksort be the fastest sort empirically? 

**Argument #1: 10% Case**
![[Pasted image 20251112162648.png]]
Work at each level: O(N)
- Runtime is O(NH)
	- H is approximately $log_{10/9}$N = O(log N)
- Overall: O(N log N)

**Argument #2: Quicksort is BST Sort**
![[Pasted image 20251112162959.png]]
Key idea: `compareTo` calls are same for BST insert and Quicksort.
- Every number gets compared to 5 in both. 
- 3 gets compared to only 1, 2, 4, and 5 in both.

Reminder: Random insertion into a BST takes O(N log N) time. 

**Empirical Quicksort Runtimes**
![[Pasted image 20251112163714.png]]

![[Pasted image 20251112163823.png]]

If pivot always lands somewhere "good", Quicksort is θ(N log N). However, the very rare θ(N²) cases do happen in practice.
- Bad ordering: Array already in (almost) sorted order 
- Bad elements: Array with all duplicates

To avoid running into the worst case: 
1. Randomness
	a. Pick pivots randomly
	b. Shuffle before you sort.
2. Smarter pivot selection
	a. Picking the median from the first few (e.g. 3) in the partition.
	b. Could calculate the actual median in linear time. Worst case is θ(N log N), but it is slower than Mergesort. 
3. Introspection
4. Preprocess the array



[^1]: Why 32? Just took the leftmost item. We could have different way to choose the pivot.

---

Sorting is a foundational problem.
- Obviously useful for putting things in order.
- But can also be used to solve other tasks, sometimes in non-trivial ways.
	- Sorting improves duplicate finding from a Naive $N^2$ to N log N
	- Sorting improves 3SUM from a naive $N^3$ to $N^2$.
- There are many ways to sort an array, each with its own interesting tradeoffs and algorithmic features. 

**Any comparison based sort requires at least order N log N comparisons.** 
Proof summary:
- Puppy, cast, dog is $\Omega$(lg N!), i.e. requires lg N! comparisons.
- TUCS (The Ultimate Comparison Sort; asymptotically fastest sorting algorithm) can solve puppy, cat, dog, and thus takes $\Omega$(lg N!) compares. 
- lg(N!) is $\Omega$(N log N)
	- This was because N! was $\Omega(N/2)^{N/2}$

---
## Sorting Stability

A sort is said to be stable if order of equivalent items is preserved. 
![[Pasted image 20251119161103.png]]

![[Pasted image 20251119161341.png]]
Sorting instability can be really annoying. Wanted students listed alphabetically by section.

> If you shuffle the data before you start, it is NEVER stable. 

> [!NOTE] Sorting Stability
> Is insertion sort stable?
> - Yes
> - Equivalent items never move past their equivalent brethren. 
> 
> Is Quicksort stable? 
> - Depends on your partitioning strategy.

![[Pasted image 20251119161550.png]]

## Digit-by-digit Sorting
Consider sorting a list of integers one digit at a time.
- Suppose we first sort by **only the rightmost digit**. 
![[Pasted image 20251119161959.png|350]]

- Now suppose we sort by the **left digit** using a **stable sort**. 
![[Pasted image 20251119162107.png]]

> This procedure does not work if the sort subroutine is <u>unstable</u>.

Example of a digit-by-digit sort:
- Use a stable sort on each digit, moving from least to most significant. 
- Result is guaranteed to correct! 
![[Pasted image 20251119162324.png]]

> Two quick notes:
> - No obvious reason why this procedure is useful (can just sort by entire integer)
> - Other digit-by-digit sort procedures work.


## Counting Sort
The key lower bound for comparison sorting: Sorting requires $\Omega(N log N)$ compares in the worst case.

> [!Example] Example #1: Sleep Sort (for Sorting Integers) (not actually good)
> For each integer x in array A, start a new program that:
> - Sleeps for x seconds.
> - Prints x.
> All starts at the same time. 
> 
> Runtime: N + max(A)

> [!Example] Example #2: Counting Sort: Exploiting Space Instead of Time
> Assuming keys are unique integers 0 to 11 .
> Idea:
> - Create a new array.
> - Copy item with key i into ith entry of new array.
> ![[Pasted image 20251119162931.png]]
> 
> We just sorted N items in $\theta(N)$ worst case time. 
> - Avoiding yes/no questions lets us dodge our lower bound based on puppy, cat, dog! 

Counting Sort:
- Count number of occurrences of each item.
- Iterate through list, using count array to decide where to put everything. 
Bottom line, we can use counting sort to sort N objects in $\theta(N)$ time.

> [!Example] Counting Sort 
> ![[Pasted image 20251119163515.png]]
> 
> ![[Pasted image 20251119163523.png]]
> 
> ![[Pasted image 20251119163540.png]]
> 
> ...
> ![[Pasted image 20251119163552.png]]

#### Runtime 

> [!Question] Counting Sort vs. Quicksort
> For sorting an array of the 100 largest cities by population, which sort do you think has a better expected worst case runtime in seconds?
> A. Counting Sort (as described in the example)
> B. Quicksort
> 
> Answer: **Quicksort**
> Counting sort requires building an array of size 37,832,892 (population of Tokyo; largest city)

> [!Question] Counting Sort Runtime Analysis
> What is the runtime for counting sort on N keys with alphabet of size R?
> - Treat R as a variable, not a constant.
> 
> Total runtime on N keys with alphabet of size R: $\theta$(N+R)
> - Creating and filling our count-related arrays: $\theta$(R)
> 	- Example: R = 4 for four card suits.
> - Counting each item and copying into new array: $\theta$(N)
> 
> Memory usage: $\theta$(N + R)
> Bottom line: If N is ≥ R, then we expect reasonable performance. 

![[Pasted image 20251119164802.png]]

Counting sort is nice, but alphabetic restriction limits usefulness.
- Idea: Let's try digit-by-digit sorting.
- The set of possible digits will be a relatively small alphabet. 

## Radix Sort

By decomposing input into a string of characters from a finite alphabet, we can force R to be small. 
![[Pasted image 20251119165145.png]]

![[Pasted image 20251119165208.png]]


## LSD Radix Sort
Non-comparison based sorting algorithms that proceed digit-by-digit are called "Radix Sorts".

The sort we've just discussed is called "LSD Radix Sort".
LSD: Least Significant Digit.

### LSD Runtime
What is the runtime of LSD sort? 
- θ(WN + WR)
- N: Number of items; R: Size of alphabet; W: Width of each item in # digits


### Non-equal Key Lengths
After processing least significant digit, we have array shown below. 
When keys are of different lengths, can treat empty spaces as less than all other characters. 
![[Pasted image 20251119165723.png]]

![[Pasted image 20251119165803.png]]

## MSD Radix Sort
Basic idea: Just like LSD, but sort from leftmost digit towards the right. 




********
