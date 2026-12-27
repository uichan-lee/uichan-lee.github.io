---
title: "Tabular Data Wrangling: Pandas, EDA & Regular Expressions"
summary: "Pandas Series and DataFrame selection, grouping, exploratory data analysis, canonicalization, and regular expressions."
date: "2025-09-22"
category: "ml-ds"
legacySlug: "data-100-pandas-eda-regex"
attachmentDir: "data-100"
sourceCourse: "DATA 100"
sources:
  - course: "DATA 100"
    term: "Fall 2025"
    chapters:
      - "Week 2: Pandas"
      - "Week 3: Grouping & EDA"
      - "Week 4: Regex & Canonicalization"
lang: "en"
---
![[elections.csv]]
```python
import pandas as pd
```
---
## Pandas
## Series

A `Series` is a 1-D labeled array of Data. We can think of it as a columnar data.
<br>
**Creating a new `Series` object**
```python
s = pd.Series(["welcome", "to", "data 100"])
print(s, end="\n\n")
print(s.index, end="\n\n")
print(s.values, end="\n\n")
```

If the `index=` argument is not given, the `Index` of integer labels is automatically generated. We can also provide a custom `Index`.
<br>
```python
s = pd.Series([-1, 10, 2], index=["a", "b", "c"])
print(s)
print(s.index)
```
<br>
After it has created, we can reassign the Index.

```python
s.index = ["FIRST", "SECOND", "THIRD"]
print(s)
print(s.index)
```
<br>

**Selection using one or more label(s)**
```python
# Selection using a single label.
s = pd.Series([4, -2, 0, 6], index=['a', 'b', 'c', 'd'])
print(s["a"])
```

```python
# Selection using a list of labels.
print(s[["a", "b", "d"]])
```
<br>

**Selection using filter condition**
```python
# Use a Boolean filter to select data from the original Series
print(s[s > 0])
print()
print(s[s <= 0])
```
---
## DataFrame
`DataFrame` is a collection of `Series` that all share the same `Index`.

The syntax of `DataFrame` is: 
`pd.DataFrame(data, index, columns)`
<br>
We can create a `DataFrame`:
1. From a *CSV* file.
2. Using a list and column name(s).
3. From a dictionary.
4. From a `Series`.
<br>
```python
# Reading a CSV file
import pandas as pd

elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv")
print(elections.head(5))
```
<br>

We can pass a `index_col` attribute, the `Index` can be defined at the initialization.

```python
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv", index_col = "Candidate")
print(elections.head(5))
```
<br>

```python
max_idx = elections.groupby("Year")["%"].idxmax()

max_df = elections.loc[max_idx, ["Year", "Candidate", "Party", "Result"]].set_index("Year")

max_loss_years = max_df[max_df['Result'] == 'loss'].index

print(elections.set_index("Year").loc[max_loss_years])
```

**Creating a `DataFrame` using a list and column names**
```python
# Single-column DataFrame using a list
df_list_1 = pd.DataFrame([1, 2, 3], columns=["Number"])
print(df_list_1.head())
```

```python
# Multi-column DataFrame using a list of lists
# Each sub-list represents a row/observation
df_list_2 = pd.DataFrame([[1, "one"], [2, "two"]], columns=["Number", "Description"])
print(df_list_2.head())
```
<br>

```python
import pandas as pd
print(pd.DataFrame([["A", "B"], [84, 79]], columns=["Group", "Score"]))
```

**Creating a DataFrame from a dictionary** 
```python
# 1. Dictionary of columns
df_dict_1 = pd.DataFrame({"Fruit" : ["Apple", "Banana", "Pineapple"],
							"Price" : [4.49, 1.49, 6.99]})
print(df_dict_1)

# 2. Dictonary of rows
df_dict_2 = pd.DataFrame([{"Fruit":"Apple", "Price":4.49}, 
                          {"Fruit":"Banana", "Price":1.49},
                          {"Fruit":"Pineapple", "Price":6.99}])
print(df_dict_2)
```
<br>

**Creating a `DataFrame` from a `Series`**
```python
# Creating new series
s_a = pd.Series(["a1", "a2", "a3"], index=["r1", "r2", "r3"])
s_b = pd.Series(["b1", "b2", "b3"], index=["r1", "r2", "r3"])

# Passing Series objects for columns
df_ser = pd.DataFrame({"A-column":s_a, "B-column":s_b})
print(df_ser)
```

We can also create an one-column `DataFrame` by passing a `Series`, or using `to_frame()` method of the `Series`.
```python
df_ser = pd.DataFrame(s_a)
print(df_ser)

print()

df_ser = s_b.to_frame()
print(df_ser)
```
<br>

`DataFrame` attributes: `index`, `columns`, and `shape`
```python
# Creating a DataFrame from a CSV file and specifying the Index column
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv", index_col="Candidate")
print(elections.head(5))
```

```python
print("Index:", elections.index)
print("Columns:", elections.columns)
print("Shape:", elections.shape)
```
<br>

The `Index` column can be set to the default list of integers by calling `reset_index()` on a `DataFrame`.
```python
elections = elections.reset_index()
print(elections)

# This sets the Index to the "Party" column
print(elections.set_index("Party"))
```

---
### Slicing in `DataFrame`s

We can use `.head` or `.tail` to return only a few first or last rows of a `DataFrame`.
```python

elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Courses/DATA 100/Notes/attachments/elections.csv")

print(elections.head(5))
print(elections.tail(5))
```
<br>

#### Label-based Extraction using `loc`

Arguments to `.loc` can be:
1. A list
2. A slice (syntax is **inclusive** of the right-hand side of the slice)
3. A single value.
`loc` selects items by row an column *label*.
First argument is rows, second argument is columns.

```python
# Selection by a list
elections.loc[[55, 99, 103], ["Year", "Candidate", "Result"]]
```

```python
# Selection by a list and a slice of columns. 
elections.loc[[55, 99, 103], "Party" : "Result"]
```

```python
# Extracting all rows using a colon
elections.loc[:, ["Year", "Candidate", "Result"]]
```

```python
# Extracting all columns using a colon
elections.loc[[55, 99, 103], :]
```

```python
# Selection by a list and a single-column label
# The output is a Series when you pass a single-column w/o a list
popular_vote_series = elections.loc[[55, 99, 103], "Popular vote"]
print(popular_vote_series)
print(isinstance(popular_vote_series, pd.Series))

print()
# Note that if we pass "Popualr vote" in a list, the output will be a DataFrame
print(elections.loc[[55, 99, 103], ["Popular vote"]])
```

```python
# Selection by a row label and a column label
elections.loc[0, "Candidate"]
```
<br>

#### Integer-Based Extraction Using `iloc`

`iloc` selects items by row and column *integer position*. 

Arguments to `.iloc` can be:
1. A list
2. A slice (syntax is **exclusive** of the right hand side of the slice)
3. A single value
First argument is rows, second argument is columns.

> We're indexing using the row **NUMBERS**, not labels.

```python
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv")
print(elections.head(3))

# Select the rows at positions 1, 2, and 3.
print(elections.iloc[[1, 2, 3], [0, 1, 2]])
```

```python
# Index-based extraction using a list of rows and a slice of column indices
elections.iloc[[1, 2, 3], 0:3]
```

```python
# Selecting all rows using a colon
elections.iloc[:, 0:3]
```

```python
# Same for .iloc, single-column will return you a Series
print(elections.iloc[[1, 2, 3], 1])


# Two indices will return the exact value
print()
print(elections.iloc[1, 2])
```

You'll usually used `.loc` because it's safer and more comprehensible. 
<br>

#### Context-dependent Extraction: `[]`

[] only takes one argument, which may be:
- A slice of row integers
- A list of column labels.
- A single column label.

If we provide a slice of row numbers, we get the numbered rows. 
```python
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv")

print(elections[3:7])
```

```python
# Single integer doesn't work!
elections[2]
```

If we provide a list of column names, we get the listed columns.
```python
elections[["Year", "Candidate", "%"]]
```

Again, a single column will return a `Series` as `loc` and `iloc`
```python
elections["Party"]
```

---
### Conditional Selection (Boolean filtering)

By passing in a sequence (list ,array, or `Series`) of boolean values, we can extract a subset of rows in a `DataFrame`. We will keep only the rows that correspond to a boolean value of `True`.

```python
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv")

print(elections.loc[elections["Party"] == "Democratic", :].head(5))
```

```python
# First 10 rows of elections, retrieved 
elections_first_10_rows = elections[:10]
print(elections_first_10_rows)

# We can access only odd numbered rows 
print(elections_first_10_rows[[False, True, False, True, False, True, False, True, False, True]])

```

Oftentimes, we'll use boolean selection to check for entries in a `DataFrame` that meet a particular condition.

```python
# First, use a logical condition to generate a boolean Series
logical_operator = (elections["Candidate"] == "Donald Trump")

print(logical_operator)
```

```python
# Then, use this boolean Series to filter the DataFrame

elections[logical_operator]
```

Boolean selection also works with `loc`!

```python
# Using .loc
elections.loc[logical_operator]
```
<br>

To filter on multiple conditions, we combine boolean operators using **bitwise comparisons**
![[Pasted image 20250904153219.png]]

```python
# Democratic candidate after 2000
elections.loc[(elections["Party"] == "Democratic") & (elections["Year"] > 2000)]
```

```python
# Any candidate won the election OR got more than 50% votes
won_or_50up = elections[(elections["Result"] == "win") | (elections["%"] > 50)]

print(won_or_50up)
```

<br>


### Adding, Removing, and Modifying Columns

To add a column, use `[]` to reference the  desired new column, then assign it to a `Series` or array of appropriate length.

```python
# Create a Series of the length of each name. 
name_lengths = elections["Candidate"].str.len()

# Add a column named "name_lengths" that includes the length of each name.
elections["name_lengths"] = name_lengths

print(elections)
```

To modify a column, use `[]` to access the desired column, then re-assign it to a new array or Series.
```python
elections["name_lengths"] = elections["name_lengths"] - 1

print(elections)
```

Rename a column using the `.rename()` method.
You need to pass a dictionary with current column label as key and new label as value for `columns=` argument.
```python
# Rename the "name_lengths" column to "Length".
elections = elections.rename(columns={"name_lengths" : "Length"})

print(elections)
```

Remove a column using a `.drop()`
```python
# remove our new "Length" column
elections = elections.drop("Length", axis="columns")

print(elections)


# You can specify the column directly instead
print(elections.drop(columns=["Year", "Candidate"]))
```

If `axis="columns"` is not given, it will drop column and the argument should be the index. 
```python
import numpy as np
# Dropping row indices must be given as a list, array, or Series
elections = pd.read_csv("/Users/rickylee/Documents/Main Vault/🐻 UC Berkeley/Fall 2025/Courses/DATA 100/Notes/attachments/elections.csv")

print(elections.drop([0, 1, 2]))

print(elections.drop(np.arange(0, 100)))

print(elections.drop(pd.Series([1, 2, 3])))
```
<br>

#### Other Useful Methods (.isin, .str.startswith)
```python
# Parenthesis is necessary for multi-line codes
some_candidates = (elections[(elections["Candidate"] == "Donald Trump") |
				(elections["Candidate"] == "Kamala Harris") |
				(elections["Candidate"] == "Barack Obama") | 
				(elections["Candidate"] == "Joseph Biden")])
print(some_candidates, end="\n\n")

# A more concise method to achieve the above: The .isin() method!
names = ["Donald Trump", "Kamala Harris", "Barack Obama", "Joseph Biden"]

print(elections[elections["Candidate"].isin(names)])
```

```python
# What if we only want the candidate name starting with "L"? 
elections[elections["Candidate"].str.startswith("L")]
```

<br>

---
### Useful Utility Functions

#### `Numpy`

Many `Numpy` functions are compatible with objects in `pandas`.

```python
democrat_percent = elections[elections["Party"] == "Democratic"]["%"]

print(democrat_percent)
```

```python
# Average vote % for Democrat candidate

np.mean(democrat_percent)
```

```python
# Highest vote %
print(f"Highest vote: {max(democrat_percent)}%")

print(elections[(elections["%"] == democrat_percent.max())])
```

```python
# Finding the Democrat candidate received the lowest vote %
elections[(elections["%"] == democrat_percent.min())]
```


#### Built-In `Pandas` Methods

There are numerous functions built into `pandas`. You an encouraged to explore all the functionality outlined in the `pandas` [documentation](https://pandas.pydata.org/docs/reference/index.html).

```python
# Returns the shape of the object in the format (num_rows, num_cols)
elections.shape
```

```python
# Returns the total number of entries (num_rows * num_cols)
elections.size
```

```python
# Summary statistics
elections.describe()
```


```python
# You can get summary statistics for a single column (Series) too, with a slightly different look.
print(elections["Candidate"].describe())
```

```python
# Randomly sample a row from the DataFrame.
# You can set replace argument. (default = False)
elections.sample(5, replace=True)[["Year", "Candidate", "Result"]]
```

```python
# Multi-line chaining

result = (
	elections[elections["Year"] > 2000]
	.sample(5, replace=True)
	.iloc[:, 2:]
)

print(result)
```

```python
# Count the number of times each unique value occurs in a Series.

elections["Party"].value_counts()
```

```python
# Return an array of all unique values in the Series.

elections["Candidate"].unique()
```

```python
candidate_names = elections["Candidate"]
print(candidate_names, end="\n\n")

# Sort a Series. Notice that the index changes order, too! 
print(candidate_names.sort_values())
```

```python
elections.groupby("Party").filter(lambda df: df["%"].mean() > 40)
```

---

```python
import pandas as pd
```

### Grouping
###### Split-Apply-Combine Paradigm
![[Pasted image 20250909111520.png]]

If there are 'Unnamed' column names after import, we can specify the `header` to skip first few rows. 
`tb_df = pd.read_csv("data/cdc_tuberculosis.csv", header=1)`


`.groupby()` splits a `DataFrame` into "mini" `DataFrame`s (subframes, or `sf`'s)
- There is one `sf` for each group.
- The `sf`'s are stored in a single `DataFrameGroupBy` object
![[Pasted image 20250909111654.png]]

`.agg()` applies an aggregation operation to each subframe (`sf`) and combines the `sf`'s.
![[Pasted image 20250909111758.png]]

![[Pasted image 20250909112036.png]]

**Putting It Together**
Syntax to compute the total # of babies born in each year:
`babynames.groupby('Year')[['Count']].agg('sum')`

```python
df = pd.DataFrame({
  'col1' : ['A', 'B', 'C', 'A', 'B', 'C', 'A', 'C', 'B'],
  'col2' : [3, 1, 4, 1, 5, 9, 2, 5, 6], 
  'col3' : ['ak', 'tx', 'fl', 'hi', 'mi', 'ak', 'ca', 'sd', 'nc']
})
print(df)
```
<br>

If we don't specify the columns to aggregate, `.agg()` aggregates <u>all</u> ungrouped columns.

```python
print(df.groupby('col1')[['col2', 'col3']].agg('max'),"\n")

print(df.groupby('col1').agg('max'))
```

---
## Exploratory Data Analysis (EDA)

`.csv`: Comma Separated Values
`.tsv`: Tab Separated Values
- Fields are delimited by '\t' (tab)
- Like a CSV with tabs instead of commas
- `pd.read_csv`: Need to specify 
	- `delimiter = '\t'`

Key Data Properties to Consider in EDA
- Structure: the "shape" of a data file
- Granularity: how fine/coarse is each datum → a single "piece" of data
- Temporality: how is the data situated in time 
- Faithfulness: how well does the data capture "reality"


![[Pasted image 20250915103950.png]]

##### Temporality: Unix / POSIX Time
**Datetimes** measured in **seconds** since **January 1st 1970 UTC**

Feb 4, 2025 5:00pm PDT → 1738674000 (1,738,674,000 seconds)
Feb 4, 1950 5:00pm PDT → -628167600 (-628,167,600 seconds)


##### Merge
`df1.merge(right = df2, left_on = "c1", right_on = "c2", suffixes = ["_x", "_y"])`

merge performs *inner join* by default, which keeps only rows where the join key exists in **both** tables. 

By specifying `how = 'left'` or `'right'`, we can perform *left join* or *right join*. 

##### Groupby.filter
```python
winners_only = (
    elections
        .groupby("Party")
        .filter(lambda x : (x["Result"] == "win").any())
)
```

##### Missing Data
Approaches:
**A. Keep as `NaN`**
- A good default
- If qualitative/categorical, consider creating a "Missing" category

**B. Drop records** with missing values
- Typically a <u>BAD</u> default!
- Temperature probe went office for a minute → Likely *missing at random* → OK to drop
- Police officer never records outcomes of vehicle stops → Likely <u>not</u> missing at random

**C. Imputation/Interpolation**: infer missing values
- Mean/Median Imputation: replace `NaN` with mean/median
- Additional methods:
	- Hot Deck Imputation: use a random non-NaN value
	- Regression Imputation: use a model to predict value
	- Multiple imputation: multiple random values + check sensitivity

---

## Canonicalization and Regular Expressions
**Canonicalization**: Convert data into a standard form
Ex.) Join tables with mismatched labels

### Regex (Regular Expression)
[Regex101.com](https://regex101.com/)
Regular Expression is provided in the Python **re** library and the pandas **str** accessor.

```python
import re
pattern = r'\[(\d+)\/(\w+)\/(\d+):(\d+):(\d+):(\d+) (.+)\]'
day, month, year, hour, minute, second, time_zone = re.findall(pattern, line)[0]
```

--- 
#### Regex Operations

- `Concatenation` – "look for consecutive characters"
>BAAB matches BAAB

- `|` – "or"
>`BAB|BAAB` matches `BAB` or `BAAB`

- `*` – "zero or more"
>`AB*A` matches `AA`, `ABA`, `ABBA`, ...

- `()` – "consider a group"
>`(AB)*A` matches `A`, `ABA`, `ABABA`, ...
>`A(A|B)AAB` matches `AAAAB` or `ABAAB`

![[Pasted image 20250921133357.png]]
\*, \( \), and \| are called **metacharacters** – they represent an operation, rather than a literal text character.

- `.` – "look for any character other than \n"
> `.U.U.U.` matches `CUMULUS`, `JUGULUM`

- `[]` – "define a character class"
	- `[A-Z]` – any uppercase letter between A and Z
	- `[0-9]` – any digit between 0 and 9
		- `\d` is equivalent to `[0-9]`
	- `[A-Za-z0-9]` – any letter, any digit
		- `\w` is equivalent to `[A-Za-z0-9]`
	- `\s` matches space, tab or newline
- Use `^` to negate a class = match any character other than what follows 
	- Ex) `[^A-Z] ` – any character that is *not* an uppercase letter between A and Z
	- **Capitalized shortcuts**: 
		- `[^A-Za-z0-9]` = `[^\w]` = `\W`    `[%\d]` = `\D`    `[%\s]` = `\S`

- `+` – "one or more"
> `AB+` matches `AB`, `ABB`, `ABBB`, ...

- `?` – "zero or one"
> `AB?` matches `A`, `AB`

- `{x}` – "repeat exactly x times"
> `AB{2}` matches `ABB`

- `{x, y}` – "repeat between x and y times"
> `AB{0, 2}` matches `A`, `AB`, `ABB`

Keep in mind: `*` = `{0,}`, and `?` = `{0, 1}` = `{, 1}`
![[Pasted image 20250921133601.png]]


- `\` – "read the next character literally"
> `a\+b` matches `a+b`

- `^` – "match the beginning of a string"
	- `^` has different behavior inside/outside of character classes 
	  (`[^abc]` → Match any single character other than a, b, or c)

> `^abc` matches `abc 123`, not `123 abc`

- `$` – "match the end of a string"
> `abc$` matches `123 abc`, not `abc 123`

--- 
#### Greediness

Regex is **greedy** – it looks for the *longest* possible match in a string (when using `+` and `*` operators). 

In English:
- Look for the exact string `<div>`
- then, grab every character except `\n`...
- until the **FINAL** instance of the string `</div>`

So for the following string:
"This is an `<div>example</div> of greediness <div>in</div>` regular expressions"

`<div>.*</div>` will give you the longest possible match, which is the whole: `<div>example</div> of greediness <div>in</div>`

If we want to look for the matching string until the **FIRST** instance of the string `</div>`, we use `?` tags. (Yes, it has multiple meanings.) 

So if we use `<div>.*?</div>`, we will get two matching strings:
"This is an `<div>example</div>` of greediness `<div>in</div>` regular expressions."

--- 
#### Raw Strings in Python

When specifying a pattern, use **raw strings**
- `pattern = r"[0-9]+"`

Create by putting `r` before string delimiters: (`r"..."` `r'...'` `r"""..."""` `r'''...'''`)
Python and regex use \ as the *escape character*. Python interprets first, then regex interprets.
But, Python does not interpret \ in raw string! 
![[Pasted image 20250916210755.png]]

##### Extraction
`re.findall(pattern, text)` return a **list** of all matches to pattern.
![[Pasted image 20250916211018.png]]

`ser.str.findall(pattern)` returns a Series of lists
![[Pasted image 20250916211052.png]]


##### Extraction with Capture Group
`()` also specifies a **capture group**
Some `re` functions extract only the text matched by capture groups, if they are specified.
![[Pasted image 20250916211907.png]]

![[Pasted image 20250916212150.png]]

![[Pasted image 20250916212205.png]]

##### Substitution

`re.sub(pattern, repl, text)`
Returns text with all instances of `pattern` replaced by `repl`.
![[Pasted image 20250916212732.png]]

![[Pasted image 20250916212759.png]]

![[Pasted image 20250921134231.png]]

---
### Visualization

High-level **summary** of a complex dataset.
**Communicate** trends to viewers.

#### Distributions
A **univariate** distribution describes:
- The set of possible values of *one* variable.
- The frequency of each value.
![[Pasted image 20250918111917.png|350]]

Categories should **sum to the total # of datapoints**, and percentages should **sum to 100%**.

##### Bar Plots: Distribution of Qualitative Variables
Bar plots are the most common way of displaying data summarizing a **qualitative** variable.
- Horizontal bars are often preferable to vertical bars.
- Only bar length matters, width does not! 
- Color can be used for groups.
- Sometimes colors are just pretty, but avoid [chart junk](https://en.wikipedia.org/wiki/Chartjunk). 


Let's consider `wb` `DataFrame`, World Bank Dataset about world countries. 
![[Pasted image 20250918112713.png]]

###### Generating Bar Plots: `matplotlib`

```python
import matplotlib.pyplot as plt
plt.example_plotting_function(x_values, y_values)

plt.xlabel("x axis label")
plt.ylabel("y axis label")
plt.title("Title of the plot)
```

To create a bar plot in `matplotlib`: `plt.bar(___)`

```python
continents = wb["Continent"].value_counts()
plt.bar(continents.index, continents.values)
```


###### Generating Bar Plots: `seaborn`

```python
import seaborn as sns
sns.example_plotting_function(data=df, x="x_col", y="y_col")
```

To create a bar plot in `seaborn`: `sns.countplot(___)`

```python
import seaborn as sns
sns.countplot(data=wb, x='Continent')
```

##### Histogram
A histogram:
- Groups datapoints with similar values into shared **bins**
- Each bin's **area** (not height!) is the **percentage** of all datapoints it contains
![[Pasted image 20250918113950.png|341]]

###### Histogram in Code
In `matplotlib`: `plt.hist(x_values, dnsity=True)`

In `Seaborn`: `sns.histplot(data=df, x="x_column", stat="density")`

The `hue` parameter of `seaborn` plotting functions sets the column taht should be used to determine color.
`sns.histplot(data=wb, hue="Hemisphere", x="Gross national income...")`
![[Pasted image 20250918114348.png|450]]

##### Box Plot
![[Pasted image 20250918115014.png]]
`sns.boxplot(data=wb, y="Gross domestic product: % growth : 2016)`
- The *Whisker* is NOT an outlier separator
	- Thus, there could be box plot <u>without</u> any whisker if all values above Q3 and below Q1 are outliers. 
![[Pasted image 20250918115433.png]]

###### Side-by-side Box Plots
If we want to incorporate a **qualitative** variables as well? 
`sns.boxplot(data=wb, x="continent", y = "Gross domestic product: % growth : 2016")`
![[Pasted image 20250918115834.png]]

##### Violin Plots
Violin plots are box plots with smoothed density curves 
- The width indicates the density of points.
- Q1, median, Q3 and "whiskers" are still present – look closely!
`sns.violinplot(data=wb, y="Gross domestic product: % growth : 2016")`

![[Pasted image 20250918115932.png|250]]
![[Pasted image 20250918121019.png]]
#### Kernel Density Estimation (KDE)

Sometimes, we want to identify general trends of a distribution, rather than focus on details. 
Smoothing a distribution helps **generalize** the structure of the data and reduce **noise**. 

Idea: Approximate the *data-generating distribution*
1. Assign an "error range" (**kernel**) to each data point, to account for randomness in sampling.
2. **Sum** up the kernels across all data points.
3. **Scale** the resulting distribution to have area = 1
![[Pasted image 20250918121637.png|350]]

A **kernel** is a function that tries to capture the randomness of our sampled data. 
The most common is the **Gaussian Kernel**.
![[Pasted image 20250918122656.png]]

`sns.kdeplot(points, bw_method=0.65)`
`bw_method` parameter will set the **bandwidth**, a number representing how "smooth" to make our curve.
![[Pasted image 20250918123313.png]]

Detailed step of KDE is in the following [Google Slides](https://docs.google.com/presentation/d/1jp4Jkypx1lYI_4EnMsAtevx08YvtAY8M1TTcPUrnFjA/edit?slide=id.g2555b8b1865_0_844#slide=id.g2555b8b1865_0_844)

Mathematical Notation of KDE
$$
f_\alpha(x)=\frac{1}{n}\sum_{i=1}^{n}K_\alpha(x,x_i)
$$
![[Pasted image 20250918123404.png|475]]![[Pasted image 20250918135541.png|218]]


## Missing Data and Variable Types
It's very common to have missing values.
What strategies seems reasonable? 
Anything that preserves the **original distribution**. 

When asked for the **granularity** of a table, examine what does each row represents in the data.

#### Variable Types
- **Quantitative** continuous
	- Numerical variable that can take on any value
	- Ex: the volume of a cup of boba (300.0mL, 300.5mL, 300.523mL, ...)
- **Quantitative** discrete
	- Numerical variable that can only take on whole-number values
	- Ex: the number of pearls in a cup of boba (1, 2, 3, ...) 
- **Qualitative** ordinal
	- A set of categories that have some sense of ranking/order
	- Ex: a five-star review system for restaurants (5 = great, 1 = poor)
- **Qualitative** nominal
	- A set of categories that aren't specifically ordered

#### Primary and Foreign Keys
![[Pasted image 20250915115157.png]]
- A **Primary Key** is the <u>smallest set</u> of column(s) that *uniquely* identifies each row
	- `students`: "SID", `departments`: "Major"
- A **Foreign Key** is 1 + column(s) that reference the primary key of another table 
	- "Major" is a foreign key of `students` that references the primary key of `deparetments`

`groupby().size()` will return a numpy.Series of the *total number of rows* in each group, including `NaN`s. 

`groupby().count()` will return a pandas.DataFrame of the *number of the values* in each column, for each group, excluding `NaN`s.
