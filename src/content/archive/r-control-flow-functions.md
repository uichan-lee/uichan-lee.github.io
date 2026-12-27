---
title: "Expressions, Loops & Functional Programming in R"
summary: "R expressions, conditional branching, iteration constructs, and writing idiomatic functions."
date: "2026-04-13"
category: "r-programming"
legacySlug: "r-control-flow-functions"
attachmentDir: "stat-33b"
sourceCourse: "STAT 33B"
sources:
  - course: "STAT 33B"
    term: "Spring 2026"
    chapters:
      - "3/30: Expressions & Conditionals"
      - "4/6: Iterations & Loops"
      - "4/13: Intro to Functions"
lang: "en"
---
## Expressions and Conditionals

## R Expressions

R code is composed of a series of *expressions*. **Simple expressions** include the following:
```r
# assignment statement
a <- 12345

# arithmetic expression
525 + 34 - 280

# function call
median(1:10)
```


It is also possible to group several simple expressions using `;` and `{}` in R:
```r
a <- 10; b <- 20; c <- 30
```
Although this is a perfectly valid expression, we recommend avoiding semicolons since they make code harder to review

Another way to group expressions is by wrapping them within braces:
```r
{
	a <- 10
	b <- 20
	c <- 30
}
```
R will treat this as one "unit" or "block" of code

## Compound Expressions

- Compound expressions consist of multiple simple expressions
- Compound expressions require braces `{}`
- Simple expressions in a compound expression can be separated by semicolons or newlines

> [!IMPORTANT] Every expression has a value
> The value of an expression is the <u>last evaluated statement</u>.
> ```r
> {5 + 3; 4 * 2; 1 + 1}
> # [1] 2
> ```

![[image-34.png]]


When do we use (compound) expressions?
- conditionals (if-else)
- iterations
- functions

---
## Conditionals

**If-else** or **if-then-else**

Conditionals make it possible to choose between two (possibly compound) expressions depending on the value of a **logical condition**.

> ### Toy Example
> 
> ```r
> x <- rnorm(1) # random number from normal distribution
> 
> if (x > 0) {
> 	print("negative")
> } else if (x > 0) {
> 	print("positive")
> } else (x == 0) {
> 	print("zero")
> }
> ```


- `if()` takes a *logical* condition
- the condition must be a logical value *of length one*
- it executes the next statement if the condition is `TRUE`
- if the condition is `FALSE`, then it executes the expressions in the `else` clause

When you don't care about the `else` clause, R is actually *nullifyling* the else clause:
```r
x <- norm(1)

if (x < 0) {
	print("negative")
} else NULL
```

![[image-35.png]]

### `switch()` function

Working with multiple chained if's becomes cumbersome, for example:
```r
# Convert the day of the week into a number
day <- "Tuesday" # Change this value!

if (day == 'Sunday') {
  num_day <- 1
} else if (day == "Monday") {
  num_day <- 2
} else if (day == "Tuesday") {
  num_day <- 3
} else if (day == "Wednesday") {
  num_day <- 4
} else if (day == "Thursday") {
  num_day <- 5
} else if (day == "Friday") {
  num_day <- 6
} else if (day == "Saturday") {
  num_day <- 7
}
```

If you find yourself using many if-else statements with identical structure for slightly different cases, you may want to consider a **switch** statement instead:

```r
# Convert the day of the week into a number
day <- "Tuesday" # Change this value!

switch(
  day, # The expression to be evaluated
  Sunday = 1,
  Monday = 2,
  Tuesday = 3,
  Wednesday = 4,
  Thursday = 5,
  Friday = 6,
  Saturday = 7,
  NA) # an (optional) default value if there are no matches
```

### Congruent Vectors Strategy

As we saw it, if-statements don't work well with vectors. 
For example, suppose we want to transform a vector `x` so that:
- Negative elements are set to 0.
- Non-negative elements are squared.

![[image-36.png]]

Instead, use the so-called **congruent vectors** strategy which involves:
1. An input vector (or vectors) to use in conditions.
2. An output vector to store the results. 

Use the input vector to conditionally assign elements to the output vector. 
```r
x <- c(-4, 5, 10, -3, 2, 1)
output <- x
output[x < 0] <- 0
output[x > 0] <- x[x > 0]^2
output
# [1] 0 25 100 0 4 1
```

### `ifelse()` function

- R also has a vectorized `ifelse()` function.
- `ifelse()` can be useful when the "condition" evaluates into a logical vector that doesn't have just one element

```r
x <- c(-1, 10, 20, -3)
ifelse(x < 0, 0, x)
# [1] 0 10 20 0
```

> The `ifelse()` function is not the panacea; it is less efficient than the congruent vectors strategy.

### `dplyr`'s `case_when()`

Interestingly, the package "dplyr" provides its general vectorized `if-else` function called `case_when()`
- This function allows you to vectorize multiple `if-else` statements
- Each case is evaluated sequentially
- The first match for each element determines the corresponding value in the output vector
- The tilde `~` operator is used to determine the assigned value in each case

```r
x <- c(-1, 10, 20, -3) 

case_when(
	x >= 0 ~ x^2,
	x < 0 ~ 0,
	.default = NA
)
```

---

## Iterations and Loops

Many times we need to perform a procedure *several times*. The main idea is that of *iteration*. For this purpose we use loops. `R` provides three basic iterative paradigms:
- `for`
- `while`
- `repeat`

## For Loops

```r
x <- c(2, 4, 6)
y <- rep(0, 3)

for (pos in 1:3) {
	y[pos] <- x[pos] + 1
}
```

You can use `break` to exit a loop early:
```r
x <- c(-15, 12, 3)

for (elt in x) {
	if (elt %% 2 == 0) 
		break
	
	message("The element is ", elt)
}

## The element is -15
```

You can use `next` to skip to the next iteration early:
```r
x <- c(-15, 12, 3)

for (elt in x) {
	if (elt %% 2 == 0) 
		next
	
	message("The element is ", elt)
}

## The element is -15
## The element is 3
```


### Loop Indices

If you need indices, using `1:n` can cause bugs:
```r
n = 0
for (i in 1:n) {
	message(i)
}

## 1 
## 0
```

Use `seq_len(n)` instead of `1:n`
```r
n = 0
for (i in seq_len(n)) {
	message(i)
}
```


| Situation | `1:n` Result |    `seq_len(n)` Result     |   Note    |
| :-------: | :----------: | :------------------------: | :-------: |
|   n = 3   |  `1, 2, 3`   |         `1, 2, 3`          |   same    |
|   n = 1   |     `1`      |            `1`             |   same    |
|   n = 0   |    `1, 0`    | `NULL` (no returned value) | **bugs!** |

Similarly, using `1:length(x)` can cause bugs, if x is an empty vector:
```r
x = c()
for (i in 1:length(x)) {
	message("The element is ", x[i])
}

## The element is
## The element is
```

Use `seq_along(x)` instead:
```r
x = c()
for (i in seq_along(x)) {
	message("The element is ", x[i])
}
```

More generally, use `seq()` to produce sequence of indices.

> [!NOTE] 
> The vector of `times` does not have to be a numeric vector; it can be any vector
> ```r
> value <- 2
> times <- c('1', '2', '3', '4', '5')
> 
> for (i in times) {
> 	value <- value * 2
> 	print(value)
> }
> 
> ## [1] 4
> ## [1] 8
> ## [1] 16
> ## [1] 32
> ## [1] 64
> ```

---

## While Loops

A **while-loop** runs a block of code repeatedly while some condiition is `TRUE`. The condition is checked before each iteration:

```r
even <- seq(0, 50, 2)
total <- 0
i <- 1

while (total < 50) {
	total <- total + even[i]
	i <- i + 1
}

total
## [1] 56

i 
## [1] 9
```

---

## Repeat Loop

Some languages have a do-while-loop, while checks the condition *after* each iteration (so the first iteration always runs).

`R` has **repeat**, which is the same as while (TRUE). 

You can create a do-while-loop in `R` with `repeat`:

```r
total <- 20

repeat {
	total <- total * 2
	if (total > 10)
		break
}

total
# [1] 40
```

- `repeat` loops are like "reverse" while loops
- in `repeat` loops you execute some code and then check a stopping condition
- computations are carried out for as long as the condition is `FALSE`
- the loop stops when the condition is `TRUE`
- if you enter an infinite loop, break it by pressing `ESC` key

---

## Preallocation and Iteration Strategies

- R loops have a bad reputation for being slow. 
- Experienced users will tell you to avoid loops in R.
- It's not really that the loops are slow; the slowness has more to do with what you do inside the loops.
- A typical source of slowness has to do with the way R handles the boxing and unboxing of data objects, which may be a bit inefficient.
- When using R, you may need to start solving a problem using a loop. Once you solved it, try to see if you can find a <u>vectorized alternative.</u>
- It takes practice and experience to find alternative solutions to R loops.

**Preallocation** means allocating memory for results before a computation.
These functions allocate vectors:
- `character()`
- `complex()`
- `numeric()`
- `logical()`
- `vector()`
- `rep()`

Preallocation is especially important for loops: 
```r
# BAD, No Preallocation
x <- c()
for (i in 1:10000) {
	x <- c(x, i * 2)
}
```
This example is extremely inefficient because x "grows" at every iteration. 

```r
# GOOD, With Preallocation
n <- 10000
x <- numeric(n)
for (i in seq_len(n)) {
	x[i] <- i * 2
}
```
Compared to the previous code block, the above code is more efficient because we have preallocated x with the right "size".

**Iteration Strategy**
![[image-37.png]]

---

## Intro to Functions

Understanding R functions involves:
- the syntax for creating functions in R
- the parts of an R function
- various aspects about the arguments of functions

## Functions

- You can create functions with the function `function()`
- The arguments (inputs) go inside paranthesis, separated by commas
- The code of the function is surrounded by braces (i.e. an R *expression*)

### Writing functions

```r
square <- function(x) {
	x^2
}

# Curly braces are optional if the body is a single expression.
square <- function(x) x^2
```

If the body of a function is a compound expression, we have to use braces:
```r
sum_sqr <- function(x, y) {
	xy_sum <- x + y
	xy_ssqr <- (xy_sum)^2
	list(sum = xy_sum,
	     sumsqr = xy_ssqr)
}

sum_sqr(3, 5)

# $sum
# [1] 8

# $sumsqr
# [1] 64
```

Once defined, functions can be used in other function definitions:
```r
sum_of_squares <- function(x) {
	sum(square(x))
}

sum_of_squares(1:5)
# [1] 55
```

> [!NOTE] Nested Functions
> We can also define a function inside another function:
> ```r
> sum_of_squares <- function(x) {
> 	square <- function(x) {
> 		x^2
> 	}
> 	sum(square(x))
> }
> 
> sum_of_squares(1:5)
> # [1] 55
> ```

---

### Anatomy of a function

Conceptual structure of a function:
```r
function_name <- function(arg1, arg2, etc) {
	expression_1
	expression_2
	...
	expression_n
}
```

- Generally we will assign the function to a name
- A function takes one or more inputs (or none), known as **arguments**
- The expressions forming the operations comprise the **body** of the funtion
- A function made of a simple expression doesn't require braces
- Functions return a <u>single value</u>

```r
square <- function(x) x^2
```
- the function's name is `square`
- it has one argument `x`
- the function's body consists of one simple expression
- it returns the value `x^2`

> [!IMPORTANT] Function Names
> Different ways to name functions:
> - `square()`
> - `squ_are()`
> - `s.quare()`
> - `Square()`
> - `.square()`: a function starts with a dot is a valid name, but the function will be a *hidden function*
> 
> Invalid names:
> - `5quare()`: cannot begin with a number
> - `_square()`: cannot begin with an underscore
> - `squ-are()`: cannot use hyphenated names


---

## Output of a Function

The value (i.e. output) of a function can be established in two ways:
- As the last evaluated simple expression (in the body)
- An explicitly **returned** value via `return()`

Recall that:
- The body of a function is an expression
- Remember that every expression has a value
- Hence every function has a value

Every function has a value (i.e. output)
```r
cm2in <- function(x) {
	x * 0.3937     # processing and output
}
```
Recall that every expression has a value: the value of the last statement that is evaluated; in this case is x * 0.3937

Many users prefer to explicitly use a **return()** statement
```r
cm2in <- function(x) {
	y <- x * 0.3937 # processing
	return(y)       # output
}
```

Avoid using `print()` statement for for `return()` value! 

> [!EXAMPLE] `return()` versus `print()`
> - The function `print()` is a **generic** method in R.
> - This means that `print()` has a different behavior depending on its input.
> - Unless you want to print intermediate results while the function is being executed, there is no need to return the output via `print()`

Keep in mind that depending on what's returned or what's the last evaluated expression, just calling a function might not print anything:
```r
cm2in <- function(x) {
	y <- x * 0.3937    # processing
}

cm2in(5)
```
In this case, the function works and the function has a value, which is the *assignment expression* `y <- x * 0.3937`. If the returned value is *assignment expression*, R does return the value (5 * 0.3937 = 1.9685), but **invisibly**. 

```r
cm2in <- function(x) {
	y <- x * 0.3937    # processing
}

z = cm2in(5)
z
# [1] 1.9685
```
In this case, since we assigned the invisible returned value 1.9685, we can check by printing z. 

---

### The `return()` command

`return()` can be useful when the output may be obtained in the middle of the function's body.
```r
plus_minus <- function(x, y, add = TRUE) {
	if (add) {
		return(x + y)
	} else {
		return(x - y)
	}
}

plus_minus(2, 3, add = TRUE)
# [1] 5

plus_minus(2, 3, add = FALSE)
# [1] -1
```


Likewise, to exit the function and return a result early, use `return()`:
```r
square <- function(x) {
	if (!is.numeric(x)) {
		return(NA)
	}
	x^2
}

square(6)
# [1] 36

square("hi")
# [1] NA
```

---

### Function Arguments

Functions can have any number of arguments (even zero)
```r
# 2 arguments
add <- function(x, y) x + y

# no arguments
hi <- function() print("Hi There!")

hi()
# "Hi There!"
```

Arguments can have default values (highly recommended!)
```r
hey <- function(x = "") {
	cat("Hey", x, "\nHow is it going?")
}

hey()
# Hey
# How is it going?

hey("Mike")
# Hey Mike
# How is it going? 
```

If you specify an argument with no default value, you must give it a value everytime you call the function, otherwise you'll get an error:
![[image-38.png]]

Sometimes we don't want to give default values, but we also don't want to cause an error. We can use `missing()` to see if an argument is missing:
```r
abc <- function(a , b, c = 3) {
	if (missing(b)) {
		return ((a * 2) + c)
	} else {
		return((a * b) + c)
	}
}

abc(1)
# [1] 5

abc(1, 4)
# [1] 7
```

You can also set an argument value to `NULL` if you don't want to specify a default value:
```r
abc <- function(a, b, c = 3, d = NULL) {
	if (is.null(d)) {
		return((a * b) + c)
	} else {
		return((a * b) + (c * d))
	}
}

abc(1, 2)
# [1] 5

abc(1, 2, 3, 4)
# [1] 14
```

Arguments of functions can be:
- positional
```r
plus <- function(x, y) x + y
```
- named
```r
plus <- function(x = 1, y = 1) x + y
```

For named arguments, you can mix the order:
```r
normal_distrib <- function(x, mu = 0, sigma = 1) {...}

normal_distrib(2)
normal_distrib(2, sigma = 3, mu = 1)
normal_distrib(mu = 1, sigma = 3, 2)
normal_distrib(mu = 1, 2, sigma = 3)
```

R is "smart" enough in doing pattern matching with arguments' names (not recommended though)
```r
normal_distrib(2)
# [1] 0.05399097

normal_distrib(2, m = 0, s = 1)
# [1] 0.05399097

normal_distrib(2, sig = 1, m = 0)
# [1] 0.05399097
```

> [!NOTE] Lazy Evaluation
> In R, function arguments are **lazily evaluated**: they're only evaluated if needed.
> For example, this code doesn't cause any problems because `x` is never used:
> ```r
> toss <- function(x) {
> 	sample(c("heads", "tails"), size = 1)
> }
> 
> toss()
> ```

---
### The dots parameter

The **dots** parameter `...` accepts any number of arguments, and it is often used to forward arguments to another function.

For example:
```r
# Mean function with tolerance:
mean_tol <- function(x, tol, ...) {
	mean(x[x > tol], ...)
}

mean_tol(c(1, 3, 5, 0.01, 0.2, NA), 0.5)
# [1] NA

mean_tol(c(1, 3, 5, 0.01, 0.2, NA), 0.5, na.rm = TRUE)
# [1] 3

mean(c(1, 3, 5))
# [1] 3
```

You can access elements of `...` with the `...elt()` function:
```r
hey <- function(x, ...) {
	...elt(2)
	x + ...elt(1)
}

hey(3, 5, message("hi"))
# hi
# [1] 8
```

You can convert `...` to a list with the `list()` function:
```r
hey <- function(...) list(...)

hey(hi = 1, 3, 4)
# $hi
# [1] 1

# [ [2]]
# [1] 3

# [ [3]]
# [1] 4
```

---

## Conditions

There are three main functions for generating warnings and errors:
- `message()`: to print an informative message
- `warning()`: to raise a warning message (without stopping execution)
- `stop()`: to stop execution raising an error


---
### Stop Execution
Use `stop()` to stop execution of a function (raising an error)
```r
meansd <- function(x, na.rm = FALSE) {
	if (!is.numeric(x)) {
		stop("input must be numeric")
	}
	
	# output
	c(mean = mean(x, na.rm = na.rm),
	  sd = sd(x, na.rm = na.rm))
}
```

```r
# ok 
meansd(c(4, 5, 3, 1, 2))
#     mean       sd
# 3.000000 1.581139

# this causes an error
meansd(c('a', 'b', 'c'))
# Error in meansd(c("a", "b", "c")) : input must be numeric
```

---
### Warning Messages
A `warning()` is useful when we don't want to stop the execution, but we still want to show potential problems
```r
meansd <- function(x, na.rm = FALSE) {
	if (!is.numeric(x)) {
		warning("non-numeric input coerced to numeric")
		x <- as.numeric(x)
	}
	# output
	c(mean = mean(x, na.rm = na.rm),
	  sd = sd(x, na.rm = na.rm))
}
```

---

### Generic Messages
Use `message()` to display a generic message that is not an error or warning.
```r
meansd <- function(x, na.rm = FALSE) {
	if (!is.numeric(x)) {
		message("non-nuemric input detected")
		return(NA)
	}
	# output
	c(mean = mean(x, na.rm = na.rm),
	  sd = sd(x, na.rm = na.rm))
}
```

```r
# no message
meansd(c(4, 5, 3, 1, 2))
#     mean       sd
# 3.000000 1.581139

# message
meansd(c(TRUE, FALSE, TRUE, FALSE))
# non-numeric input detected
# [1] NA
```

---

## Documenting Functions

Documenting a function involves adding descriptions for what the purpose of a function is, the inputs it accepts, and the output it produces.
- Description: what the function does
- Input(s): what are the inputs or arguments
- Output: what is the output (returned value)

There are several approaches for writing documentation of a function. One option to document a function is by simply adding a short description of what the arguments should be like. In this case, the description is outside the function. 

```r
# function for addign two numbers
# x: number
# y: number
add <- function(x, y) {
	x + y
}
```

In this case, the description is between `<-` and `function()`
```r
add <- 
	# function for addign two numbers
	# x: number
	# y: number
	function(x, y) {
	x + y
}
```

In this case, the description is inside the function
```r
add <- function(x, y) {
	# function for addign two numbers
	# x: number
	# y: number
	x + y
}
```

In this case, the description is inside the function
```r
# description of arguments
compound_interest <- function(principal = 1, rate = 0.01,
							  periods = 1, time = 1)
{
	# principal = Principal Amount
	# rate = Annual Nominal Interest Rate as a decimal
	# time = Time Involved in years
	# periods = number of compounding periods per unit time
	principal * (1 + rate / periods) ^ (time * periods)
}
```

> [!NOTE] Roxygen Comments
> One interesting option to document functions is by using **roxygen comments**
> 
> ```r
> #` @tilde Standardize
> #` @description Transforms values in standard units
> #` @param x numeric vector
> #` @param na.rm whether to remove missing values
> #` @return standardized values
> #` @examples
> #`   standardize(runif(10))
> standardize <- function(x, na.rm = FALSE) {
> 	z <- (x - mean(x, na.rm = na.rm)) / sd(x, na.rm = na.rm)
> 	return(z)
> }
> ```
> 
> Roxygen comments are R comments formed by the hash symbol immediately followed by an apostrophe: **#\`**
> You specify the label of a field with `@` and a keyword: e.g. `@title`.
> The syntax highlighting of RStudio recognizes this type of comments and labels. 
> 
> ![[image-39.png]]
