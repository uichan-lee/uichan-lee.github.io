---
title: "Java OOP, Memory Model & Linked Lists"
summary: "Object instantiation, static vs. instance semantics, Java collections, reference memory model, singly/doubly linked lists, arrays, and method overloading."
date: "2025-09-22"
category: "data-structures-algorithms"
legacySlug: "dsa-java-oop-lists"
attachmentDir: "cs-61b"
sourceCourse: "CS 61B"
sources:
  - course: "CS 61B"
    term: "Fall 2025"
    chapters:
      - "Week 1: Object Instantiation"
      - "Week 2: Collections & Linked Lists"
      - "Week 3: Doubly Linked Lists & Arrays"
      - "Week 4: Method Overloading"
lang: "en"
---
- Java is a *statically typed language*, meaning that every variable has a type that is known at compile time (you must specify it).
---
**Java main function structure (in Main.java)**
```java
public class Main{
	public static void main(String[] args) {
		System.out.println("Hello World!");
		// ...
	}
}
```
---
**Git Workflow**
[Git Guide](https://fa25.datastructur.es/resources/using-git/)
![[Pasted image 20250901143452.png]]

---
**Java Workflow**
![[Pasted image 20250901143532.png]]

---
### Object Instantiation
![[Pasted image 20250901144009.png]]
Classes contain not just functions (a.k.a. methods), but also data.
- For example, we might add a _size_ variable to each Dog.
- Classes can be instantiated as objects. 
* Cannot add new instance variable to an object. 
* They must all obey the blueprint exactly.


### Array of Objects
![[Pasted image 20250901144121.png]]


---
### Static vs. Non-Static

Key differences between static and non-static (a.k.a. instance) methods:
- Static methods are invoked using the class name, e.g. Dog.makeNoise( );
- Instance methods are invoked using an instance name, e.g. maya.makeNoise( );
- Static methods can’t access “my” instance variables, because there is no “me”.

---
### **Lists**

There are multiple types of Lists. 
Most common type of List is **ArrayList**, but **LinekdList** is also used sometimes. 

In Python, there is no distinction between abstract idea of a list and an actual list.
In Java, there are many types of lists, so programmer has to decide which one when instantiating. 

List = “Abstract Data Type” 
ArrayList, LinkedList, etc = “Concrete Implementation”  

Need to import `java.util.ArrayList` and `java.util.List`
![[Pasted image 20250901144621.png]]

---

### **Maps**

In programming languages, a map is a collection of key-value pairs. Each key is guaranteed to be unique. 

Also called: 
- Dictionary (in Python)
- Associative Array (in theoretical computer science)
- Symbol Table (in Princeton) 

Ex) `{“alpha” : “first letter”, “beta” : “second letter”}`
![[Pasted image 20250901144933.png]]

---
### Arrays (fixed-size)

![[Pasted image 20250901144630.png]]

Java has a special collection called “Array”

- Size that must be declared at the time the array is created.
- Size cannot change.
- All items must be of the same type.
- No methods.
- Syntax for accessing array entries is similar to Python, e.g. x[0];

Why do Java has both lists and arrays? 

- Arrays are more performant:
	- Reading and writing from them is faster.
	- Use less memory.

Java favors arrays over lists because Java is a language built for **performance**

---

---

****
## Java Collections
### Arrays (fixed-size)

Java arrays are *fixed-size*, so we can't add or remove elements. 
Also, they can only hold a single type. 

```java
int[] zeroedArray = new int[3];
int[] array = {4, 7, 10};
array[0] = 5;

System.out.println([0]);
System.out.println(Arrays.toString(array));
System.out.println(array.length);
```

---
### Foreach Loop / Enhanced For Loop

```java
int[] array = {1, 2, 3};
for (int i : array) {
	System.out.println(i);
}
```
* There must be type declaration of the iterating variable with `:`.
* Called Enhanced For Loop on certain other types such as `List`s and `Set`s.

---
### Lists (resizable)
```java
import java.util.List;
import java.util.ArrayList;

public class Lists{
	public static void main(String[] args){
		List<String> lst = new ArrayList<>();
		lst.add("zero");
		lst.add("one");
		lst.set(0, "zed");
		
		for (String elem : lst) {
			System.out.println(elem);
		}
	}
}
```

- Java `List` objects can only old one type.
- You should specify the generic type in the diamond operator `<>`
  You can leave the `<>` empty for the instantiation of the variable. 
- `List`s do not support slicing or negative indexing. 
- Due to a quirk with Java type system, if you want a list of *primitive objects*, you must use the corresponding Reference type for that primitive type.
	- `ArrayList<Integer>` instead of `ArrayList<int>`, or `ArrayList<Character>` instead of `ArrayList<char>`

---
### Sets

```java
import java.util.Set;
import java.util.HashSet;

public class Sets{
	public static void main(String[] args) {
		Set<Integer> s = new HashSet<>();
		
		s.add(1);
		s.add(2);
		s.add(3);
		s.remove(2);
		
		System.out.println("Set size:" + s.size());
		
		if (s.contains(1)) {
			System.out.println("1 in set");
		}
		
		for (int elem : s) {
			System.out.println(elem);
		}
	}
}
```

- Java has two types of `Set`s, ==TreeSet== and ==HashSet==. `Treeset`keeps its elements in "sorted" order, and is fast. In contrast, `HashSet` does not have a defined "order", but is (usually) really fast. 
- Asymptotic analysis gives a precise way to compare these runtime costs.
- A `Set` cannot contain duplicate items. If we try to add an item already in the set, nothing happens. 

---
### Dictionaries / Maps
```java
import java.util.Map;
import java.util.HashMap;

public class Maps{
	public static void main(String[] args) {
		Map<String, String> map = new HashMap<>();
		map.put("hello", "hi");
		map.put("hello", "goodbye");
		
		System.out.println(map.get("hello"));
		System.out.println(map.size());
		
		if (map.containsKey("hello")) {
			System.out.println("\"hello\" in map");
		}
		
		for (String key : map.keySet()) {
		System.out.println(key);
		}
	}
}
```

- Java has two types of `Map`s, ==TreeMap==, and ==HashMap==. Similarly to sets, `TreeMap` keeps its keys sorted and is fast; `HashMap` has no order and is (usually) very fast.
- A `Map` cannot contain duplicate keys. If we try to add a key already in the map, the value is overwritten.
- In the angle brackets, we have the "key type" first, followed by the "value type".
- `Map`s cannot directly be used with the `:` for loop. Typically we call `keySet` to iterate over a set of the keys, and use those to retrieve the values. One may also iterate over the `entrySet` to get both the keys and values. 

---
### Classes
```java
public class Point {
	public int x;
	public int y;
	public Point(int x, int y) {
		this.x = x;
		this.y = y;
	}
	public Point() {
		this(0, 0);
	}
	public double distanceTo(Point other) {
		return Math.sqrt(
			Math.pow(this.x - other.x , 2) + 
			Math.pow(this.y - other.y, 2)
		);
	}
	public void translate(int dx, int dy) {
		this.x += dx;
		this.y += dy;
	}
}
```

We can use this class as follow:

```java
public class PointDemo{
	public class void main(String[] args) {
		Point p1 = new Point(5, 9);
		Point p2 = new Point(-3, 3);
		
		System.out.println("Point 1: ( " + p1.x + ", " + p1.y + ")");
		System.out.println("Distance: " + p1.distanceTo(p2));
		
		p1.translate(2, 2);
		System.out.println("Point 1: ( " + p1.x + ", " + p1.y + ")");
	}
}

```

---
### Exceptions

Lastly, we look at how we can throw exceptions in Java compared to Python.

```python
# PYTHON

def minIndex(numbers):
	if len(numbers) == 0:
		raise Exception("There are no elements in the list!")
	
	m = numbers[0]
	idx = 0
	
	...
	
	return 0
```

```java
// JAVA
public static int minIndex(int[] numbers) throws Exception {
	if (numbers.length == 0) {
		throw new IllegalArgumentException("Thre are no elements in the array!");
	}
	int m = numbers[0];
	int idx = 0;
	
	...

	return 0;
}

```

---
## Primitive Types, References, and Memory

**Primitive Types, Reference Types, and Linked Data Structures**

##### Worked Examples
![[Pasted image 20250903161137.png]]
> Answer: Yes

Your computer stores information in "memory".
- Information is stored in memory as a sequence of ones and zeros.
	  Example: 72 stored as 01001000

Each Java type has a different way to interpret the bits:
- 8 primitive types in Java: byte, short, **int**, long, float, **double**, boolean, char

Everything else, including Arrays, is a **reference type**.

### Declaring a Variable (Simplified)

When you declare a variable of a certain type in Java: 
- Your computer sets aside exactly enough bits to hold a thing of that type.
- Java creates an internal table that maps each variable name to a location.
- Java does NOT write anything into the reserved boxes.
![[Pasted image 20250903161830.png]]

### The Golden Rule of Equals 

Given variables y and x:
- y = x **copies** all the bits from x into y.

### Class Instantiations

Can think of `new` as returning the address of the newly created object.

Just as the primitive types, the equals sign copies the bits.

```java
Walrus a;
a = new Walrus(1000, 8.3);
Walrus b;
b = a; 
```

(Pass by value)
![[Pasted image 20250903163813.png]]

same thing goes for Arrays.
`int[] a;` will NOT instantiate the array.
It will just create a 64 bit box for storing an integer array address.


---
## Building a Linked List

A basic `IntList` implementation illustrates how nodes connect through references.

```java
# Naked Linked List
public class IntList {
	public int first;
	public IntList rest;
	
	public IntList(int f, IntList r) {
		first = f;
		rest = r;
	}
	
	/** 
	This is an inefficient and unnatural implementation
	*/
	public void addFirst(int x) {
		rest = new IntList(first, rest);
		first = x;
	}
}
```

Naked linked list functions properly, but users need to know references very well, and be able to think recursively. 

```java
public class IntNode {
	public int item;
	public IntNode next;
	
	public IntNode(int i, IntNode n) {
		item = i;
		next = n;
	}
}
```

This is just changing the Class and instance names. 
<br>
##### Private

Use the `private` keyword to prevent code in <u>other classes</u> from using members (or constructors) of a class. 

**Why Restrict Access?**
> Hide implementation details from users of your class

- Less for user of class to understand.
- Safe for you to change private methods (implementation).
<br>

##### Nested Class (static)

We can combine two classes into one file pretty simply. 

**Why Nested Classes?**

> It's useful when a class doesn't stand on its own and is obviously subordinate to another class. 

If the nested class NEVER uses any instance variables or methods of the outer class, declare it `static`. 

- Static classes cannot access outer class's instance variables or methods. 
- Results in a minor savings of memory

In our case, we can declare `IntNode` inner class static, since it never uses any of SLList's instance variables or methods. 

```java
public class SLList {

	// Why is it static?	
	private static class IntNode {
		int item;
		IntNode next;
		
		IntNode (int i, IntNode n) {
			item = i;
			next = n;
		}
	}
	
	// Change public → private
	private IntNode first;
	
	public SLList(int x) {
		first = new IntNode(x, null);
	}
	
	/** Adds x to the front of the list. */
	public void addFirst(int x) {
		first = new IntNode(x, first);
	}
	
	/** Returns the first item in the list. */
	public int getFirst() {
		return first.item;
	}
	
	public static void main(String[] args) {
		SLList L = new SLList(15);
		L.addFirst(10);
		L.addFirst(5);
		// L = [5, 10, 15]
		
		System.out.println(L.getFirst());
	}
}
```
<br>

To motivate our remaining improvements, and to give more functionality to our `SLList` class, let's add:
- .addLast(int x)
- .size()

```java
public class SLList {

	// Why is it static?	
	private static class IntNode {
		int item;
		IntNode next;
		
		IntNode (int i, IntNode n) {
			item = i;
			next = n;
		}
	}
	
	// Change public → private
	private IntNode first;
	
	public SLList(int x) {
		first = new IntNode(x, null);
	}
	
	/** Adds x to the front of the list. */
	public void addFirst(int x) {
		first = new IntNode(x, first);
	}
	
	/** Adds an item to the end of the list. **/
	public void addLast(int x) {
		IntNode p = first;
		
		/** Move p until it reaches the end **/
		while (p.next != null) {
			p = p.next;
		}
		
		p.next = new IntNode(x, null);
	}
	
	/** Returns the first item in the list. */
	public int getFirst() {
		return first.item;
	}
	
	// Writing a recursive size method is tricky, because SLList itself is not recursive.
	// We write a private static helper method.
	
	/** Returns the size of the lists that starts at IntNode p. */
	private static int size(IntNode p) {
		if (p.next == null) {
		return 1;
		}
		return 1 + size(p.next);
	}
	
	public int size() {
		return size(first);
	}
	
	
	public static void main(String[] args) {
		SLList L = new SLList(15);
		L.addFirst(10);
		L.addFirst(5);
		// L = [5, 10, 15]
		
		System.out.println(L.getFirst());
	}
}
```


We can improve the efficiency (execution time to be fast) of `size()`  method by adding another private variable. 

```java
public class SLList {

	// Why is it static?	
	private static class IntNode {
		int item;
		IntNode next;
		
		IntNode (int i, IntNode n) {
			item = i;
			next = n;
		}
	}
	
	private IntNode first;
	// ADDED: keep track of the current size. 
	private int size; 
	
	public SLList(int x) {
		first = new IntNode(x, null);
		size = 1;
	}
	
	// Additional constructor for no argument
	public SLList() {
		first = null;
		size = 0;
	}
	
	/** Adds x to the front of the list. */
	public void addFirst(int x) {
		first = new IntNode(x, first);
		size++;
	}
	
	/** Adds an item to the end of the list. **/
	public void addLast(int x) {
		IntNode p = first;
		
		/** Move p until it reaches the end **/
		while (p.next != null) {
			p = p.next;
		}
		
		p.next = new IntNode(x, null);
		size++;
	}
	
	/** Returns the first item in the list. */
	public int getFirst() {
		return first.item;
	}
	
	/** Returns the size of the lists that starts at IntNode p. */
	public int size() {
		return size;
	}
	
	
	public static void main(String[] args) {
		SLList L = new SLList(15);
		L.addFirst(10);
		L.addFirst(5);
		// L = [5, 10, 15]
		
		System.out.println(L.getFirst());
	}
}
```
<br>

There is one bug in the implementation of `SLLIst` `.addLast(int x)` function.
```java
public class SLList {

	// Why is it static?	
	private static class IntNode {
		int item;
		IntNode next;
		
		IntNode (int i, IntNode n) {
			item = i;
			next = n;
		}
	}
	
	private IntNode first;
	// ADDED: keep track of the current size. 
	private int size; 
	
	public SLList(int x) {
		first = new IntNode(x, null);
		size = 1;
	}
	
	// Additional constructor for no argument
	public SLList() {
		first = null;
		size = 0;
	}
	
	/** Adds x to the front of the list. */
	public void addFirst(int x) {
		first = new IntNode(x, first);
		size++;
	}
	
	/** Adds an item to the end of the list. **/
	public void addLast(int x) {
		IntNode p = first;
		
		/** Move p until it reaches the end **/
		while (p.next != null) {
			p = p.next;
		}
		
		p.next = new IntNode(x, null);
		size++;
	}
	
	/** Returns the first item in the list. */
	public int getFirst() {
		return first.item;
	}
	
	/** Returns the size of the lists that starts at IntNode p. */
	public int size() {
		return size;
	}
	
	
	public static void main(String[] args) {
		// Create an empty SLList.
		SLList L = new SLList();
		
		L.addLast(10); 
		// ERROR: Cannot read field "next" because "<local2>" is null
	}
}
```

The error occurs because the empty `SLList` has `null` for its `first` variable, we assign `p = first = null`, resulting in `p.next = null.next` generating an error. 

First way to fix this is by adding special case when its an empty list. 
```java
public void addLast(int x) {
	size += 1;
	
	if (first == null) {
		first = new IntNode(x, null);
		return;
	}
	
	IntNode p = first;
	while (p.next != null) {
		p = p.next;
	}
	
	p.next = new IntNode(x, null);
}
```

This code function fine, but it is not 'simple'.

We can improve this implementation by introducing a special `IntNode` called a `Sentinel Node`.

```java
public class SLList {

	// Why is it static?	
	private static class IntNode {
		int item;
		IntNode next;
		
		IntNode (int i, IntNode n) {
			item = i;
			next = n;
		}
	}
	
	// RENAME: first → sentinel
	private IntNode sentinel;
	private int size; 
	
	public SLList(int x) {
		/** The single-element list is no longer just one node. It's two nodes:
		the sentinel node followed by the node with the single value.
		*/
		sentinel = new IntNode(63, null);
		sentinel.next = new IntNode(x, null);
		size = 1;
	}
	
	public SLList() {
		sentinel = new IntNode(63, null);
		size = 0;
	}
	
	/** Adds x to the front of the list. */
	public void addFirst(int x) {
		sentinel.next = new IntNode(x, sentinel.next);
		size++;
	}
	
	/** 
	Adds an item to the end of the list. 
	Sentinel always exists, so there's no bug anymore.
	*/
	public void addLast(int x) {
		IntNode p = sentinel;
		
		/** Move p until it reaches the end **/
		while (p.next != null) {
			p = p.next;
		}
		
		p.next = new IntNode(x, null);
		size += 1;
	}
	
	/** Returns the first item in the list. */
	public int getFirst() {
		return sentinel.next.item;
	}
	
	/** Returns the size of the lists that starts at IntNode p. */
	public int size() {
		return size;
	}
	
	
	public static void main(String[] args) {
		// Create an empty SLList.
		SLList L = new SLList();
		
		L.addLast(10); 
	}
}
```

---

A basic *singly linked list*, `LList`, supports efficient access at the front of the list.
`LList` had fast runtime for removing the first element, but not last. 

So, we can add a class variable `.last` for `LList`, to keep track of the last node of the list. 
In that case, we can quickly perform `.addLast` , `.getLast`, and `.removeLast`!

But... is it really faster for all of them? 


---
#### `.last` Is Not Enough

![[Pasted image 20250908214127.png]]

`removeLast` requires two actions:
- Setting 9's next variable to null.
- Setting last equal to 9's memory location
	- Have to search through list to find for 9's node.

Keeping `.last` indeed makes `.addLast` and `.getLast` operations faster. However, it does NOT make `.removeLast` faster, because we can't update the `.last` variable easily.

After we remove the last node using `.last`, we should re-assign the variable to the new last node, which was the node before the previous `.last` node. Meanwhile, there is no way to traverse backwards from the `.last` node and retrieve the previous node easily, resulting in a traversal, which can't be a fast operation for a long list. 

Then, how can we make `removeLast` also fast? 

---
## Doubly Linked List

We can add **backwards links** from every node.
This yields a **doubly linked list** or `DLList`, as opposed to our earlier **singly linked list** or `SLList`.

![[Pasted image 20250908214845.png]]

In this case, sometimes, the `last` pointer will point at the same node with the `sentinel`. 
![[Pasted image 20250908215038.png]]
Then we would need to set up if statement for each case. Thus, there are two solutions to fix this problem.
1. Have two sentinels. (Use `sentFront` for front sentinel, and `sentBack` for end sentinel.)
   This makes the structure messy.
2. *Better Approach*: Have a single sentinel, which will point itself. (So the sentinel node is pointing at itself both `prev` and `next`.) 
   ![[Pasted image 20250908215828.png]]

### Generic Lists
![[Pasted image 20250908221027.png]]

One downside of Linked List is that `.get` method is inefficient when we are accessing to an element that is in a middle of the list. 
There are several approach to increase the efficiency. But for now, we'll just use `Array`!

---
## Array 

Python list uses **ArrayList**, resulting in a faster index approach, but slower when you `addFront`.

To store information, we need memory boxes, which we can get in Java by declaring variables or instantiating objects. Examples:
```java
int x; 
Walrus w1;
Walrus w2 = new Walrus(30, 5.6);
```
`int x;` gives us a memory box of 32 bits that stores ints.
`Walrus w1;` gives us a memory box of 64 bits that stores Walrus references.

**Arrays** are a special kind of object which consists of a **numbered** sequence of memory boxes.
- To get ith item of array A, use A[i].
<br>

Array consist of:
- A fixed integer **length** 
- A sequence of N memory boxes where N=length, such that:
	- All of the boxes hold the same type of value
	- The boxes are numbered 0 through length - 1

Retrieval from any position of an array is very fast. 
- Independent of array size.

```java
public class AList {
	public int[] items;
	public int size;
	
	public AList() {
		items = new int[100];
		size = 0;
	}
	
	public void addLast(int x) {
		items[size] = x;
		size += 1;
	}
	
	public int getLast() {
		return items[size - 1];
	}
	
	public int get(int i) {
		return items[i];
	}
	
	public int size() {
		return size;
	}
	
	public int removeLast() {
		int valueToReturn = getLast();
		// contents[size - 1] = 0; 
		size -= 1;
		return valueToReturn;
	}
}
```

Some current issues:
- Can't resize
- Slow insert at the beginning

---
## Testing

##### Q. How Does a Programmer Know That Their Code Works?
Programmers believe their code works because of *tests they write themselves*.

```java
public class TestSort {
	public static void main(String[] args) {
		String[] input = {"velociraptor", "uranium", "horse", "koshi"};
		String[] expected = {"horse", "koshi", "uranium", "velociraptor"};
	}
}
```

**Unit Test**: A software testing method by which individual units of source code ... are tested to determine whether they are fit for use. 

Unit testing frameworks do the hard work for us
- Ex: JUnit, AsserJ, and *Truth*

```java
import static com.google.common.truth.Truth.assertThat;
public class TestSort {

	@Test
	public void testSort() {
		String[] input = {"velociraptor", "uranium", "horse", "koshi"};
		String[] expected = {"horse", "koshi", "uranium", "velociraptor"};
		
		Sort.sort(input);
		assertThat(input).isEqualTo(expected);
	}
	
	public static void main(String[] args) {
		testSort();
	}
}
```

##### Reading Stack Traces
![[Pasted image 20250910205247.png]]

For some exceptions, including `NullPointerException`, Java will give you an explanation.

The first line in the stack trace is where the error occurred - in other words, it is the last method call that took place before the error, so you can use that to isolate where the bug is.

---
## Array List

We'll start from this Naive `AList`
![[Pasted image 20250912161249.png]]

##### Array Resizing
When the array gets too full, just make a new array:
- `int[] a = new int[size + 1];`
- Copy over the array items
- `a[size] = 11;`
- `itmes = a; size += 1;`

---

### Method Overloading in Java
Java allows multiple methods with same name, but different parameters. 
- This is called method **overloading**. 

```java
public static String longerst(AList<String> list) {
	...
}

public static String longest(SLList<String> list) {
	...
}
```

**The Downsides**
While overloading works, it's a bad idea in the case of `longest`. Why?
- Code is virtually identical, aesthetically gross.
- Won't work for future lists. If we create a `QList` class, have to make a third method.
- Harder to *maintain*
	- Example: Suppose you find a bug in one of the methods. You fix it in the `SLList` version, and forget to do it in the `AList` version.

**Hypernym and Hyponym**
In natural languages, we have a concept known as a **"hypernym"** to deal with this problem.
- Dog is a "hypernym" of poodle, malamute, yorkie, etc.

We use the word **hyponym** for the opposite type of relationship.
- "dog": Hypernym of "poodle", "malamute", "dachshund", etc.
- "poodle": Hyponym of "dog"

Hypernyms and hyponyms comprise a hierarchy.
![[Pasted image 20250915230656.png]]

`SLList`s and `AList`s are both clearly some kind of "list"
- List is a hypernym of SLList and AList

Expressing this in Java is a two-step process:
- Step 1: Define a reference type for our hypernym (`List61B.java`)
- Step 2: Specify that `SLList`s and `AList`s are hyponyms of that type.
![[Pasted image 20250915231116.png]]


We'll use the new keyword **interface** instead of **class** to define a `List61B`.
- Idea: Interface is a specification of what a List is able to do, not how to do it. 

```java
public interface List61B<Item> {
	public void addFirst(Item x);
	public void addLast(Item y);
	public Item getFirst();
	public Item getLast();
	public Item removeLast();
	public Item get(int i);
	public void insert(Item x, int position);
	public int size();
}
```

We'll now:
- Use the new **implements** keyword to tell the Java compiler that `SLList` and `AList` are hyponyms of List61B.

```java
public class AList<Item> implements List61B<Item> {
	...
	public void addLast(Item x) {
		...
	}
}
```

We can now adjust our `longest` method to work on either kind of list:
```java
public static String longest(List61B<String> list) {  // Changed to List61B
	...
}
```

If a "subclass" has a method with the exact same signature as in the "superclass", we say the subclass **overrides** the method.
![[Pasted image 20250915232137.png]]

In 61B, we'll always mark every overriding method with the `@Override` annotation. 
- Example: Mark `AList.java`'s overriding methods with `@Override`
- The only effect of this tag is that the code won't compile if it's not actually an overriding method. 

```java
public class AList<Item> implements List61B<Item> {
	...
	
	@Override
	public void addLast(Item x) {
		...
	}
}
```


Interface inheritance:
- Subclass inherits signatures, but NOT implementation.

For better or worse, Java also allows <u>implementation inheritance</u>.
- Subclasses can inherit signatures AND implementation.

Use the **default** keyword to specify a method that subclasses should inherit from an **interface**. 
- Example: Let's add a default `print()` method to `List61B.java`

```java
public interface List61B<Item> {
	public void addFirst(Item x);
	public void addLast(Item y);
	public Item getFirst();
	public Item getLast();
	public Item removeLast();
	public Item get(int i);
	public void insert(Item x, int position);
	public int size();
	
	default public void print() {
		for (int i = 0; i < size(); i += 1) {
			System.out.print(get(i) + " ");
		}
	}
}
```

However, this `default` implementation is inefficient for `SLList`! (Efficient for `AList` though)

Then, we would want to override default methods. 
```java
/** Inside SLList.java */
@Override
public void print() {
	Node p = sentinel.next;
	while (p != null) {
		System.out.print(p.item + " ");
		p = p.next;
	}
}
```

---
### ArraySet 

![[Pasted image 20250917161541.png|450]]

### The Enhanced For Loop (Iterator / Iterable)
```java
Set<Integer> javaset = new HashSet<>();
javaset.add(5);
javaset.add(23);
javaset.add(42);
for (int i : javaset) {
    System.out.println(i);
}
```

The enhanced for loop works by first calling the `.iterator` method of the object
- This returns an object of type `Iterator<Integer>`
- Iterator interface has its own API for fetching values one-by-one:
	- hasNext: Tells us whether there are more values.
	- next: gets the next value.

![[Pasted image 20250917162101.png|575]]


```java
public class ArraySet<T> implements Iterable<T>{
	private T[] items;
	private int size;
	
	...

	private class WizardIterator implements Iterator<Integer>{
		public WizardIterator() {
			wizPos = 0;
		}
		
		@Override
		public boolean hasNext() {
			return wizPos < size();
		}
		
		@Override
		public T next() {
			T thingToReturn = items[wizPos];
			wizPos += 1;
			return thingtoReturn;
		}
	}

	// we need to treutnr some sort of object that has a 
	// hasNext function and a next function
	public Iterator<Integer> iterator() {

	return new WizardIterator();
	}
	
	...	
}

```
![[Pasted image 20250917164017.png|575]]

### Object Methods

`.equals()`

**String toString()**
The `toString()` method provides a string representation of an object.


---
### Comparable/Comparator

**Polymorphism**: "the ability in programming to present the same programming interface for differing underlying forms"

![[Pasted image 20250919162316.png|475]]



This results in error below
- The issue is that `max` doesn't know how to compare two `Dog` objects.
![[Pasted image 20250919162330.png]]

This is the code of the `interface`, `Comparable<T>`
![[Pasted image 20250919162359.png]]

Let's implement the `Comparable` interface in `Dog.java`.
This means:
- Adding "`implements Comparable<Dog>`" to the top of the file.
- Overriding the `compareTo` method
![[Pasted image 20250919162725.png|475]]

```java
public class Dog implemenets Comparable<Dog> {
	...
	@Override
	public int comapreTo(Dog uddaDog) {
		return size - udaaDog.size;
	}
}
```

##### Comparator
We can create custom comparator, that can compare two objects in different logic. 
```java
// same as Dog object
public class DogComparator implements Comparator<Dog> {
	@Override
	public int compare(Dog firstDog, Dog secondDog) {
		return firstDog.size - secondDog.size;
	}
}

// Longer name means bigger 
public class DogNameComparator implements Comparator<Dog> {
	@Override
	public int compare(Dog firstDog, Dog secondDog) {
		return (firstDog.name).length() - (secondDog.name).length();
	}
}
```

##### Using Comparator
```java
DogNameComparator nameComparator = new DogNameComparator();
Collections.sort(dogList, nameComparator);
```
