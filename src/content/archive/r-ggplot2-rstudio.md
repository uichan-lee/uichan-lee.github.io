---
title: "Data Visualization with ggplot2 & RStudio Workflow"
summary: "Grammar of Graphics fundamentals in ggplot2 paired with practical RStudio package setup and layered visualization workflows."
date: "2026-03-09"
category: "r-programming"
legacySlug: "r-ggplot2-rstudio"
attachmentDir: "stat-33b"
sourceCourse: "STAT 33B"
sources:
  - course: "STAT 33B"
    term: "Spring 2026"
    chapters:
      - "3/9: ggplot2 Fundamentals"
  - course: "R Studio Guide"
    term: "Spring 2026"
    chapters:
      - "Packages & Data Visualization"
lang: "en"
---
## Important Terminology

- **Data**: The starting point for any visualization. By convention, data should be in a table object (e.g., `data.frame`, `tibble`) with variables stored as columns.

- **Geoms** (geometric objects): The visual marks drawn to represent data — such as points, lines, bars, polygons, etc.

- **Aesthetics**: The visual properties of geoms, such as x/y position, color, fill, shape, size, and transparency. Formally called *aesthetic attributes*.

- **Mapping**: Using a *variable* from the data to control an aesthetic (e.g., `aes(color = sex)` — color varies by the `sex` column).

- **Setting**: Using a *constant* value to control an aesthetic (e.g., `color = "blue"` — all points are blue, regardless of data).

- **Scales**: Control how data values are translated into aesthetic values (e.g., which colors represent which categories, or how numeric ranges map to axis positions).

- **Guides**: Auxiliary elements (tick marks, axis labels, legends) that help the viewer decode the visual mapping back to the data space.

## `ggplot2`
```r
sw_dat = data.frame(
	name = c('Leia', 'Luke', 'Han'),
	sex = c('female', 'male', 'male'),
	force = c(TRUE, TRUE, FALSE),
	height = c(150, 172, 180),
	weight = c(49, 77, 80)
)

ggplot(data = sw_dat, 
    mapping = aes(x = height, 
                  y = weight, 
                  color = sex, 
                  label = name)) + 
    geom_point() + 
    geom_text()
```

## Examples

```r
ggplot(data = sw_dat,
    mapping = aes(x = height,
				  y = weight,
				  color = sex,
				  label = name)) +
	geom_point() +
	geom_text(hjust = -0.2) +
	scale_x_continuous(limits = c(150, 190)) +
	labs(title = "Relationship between height and weight",
	     x = "height (cm)",
	     y = "weight (kg)") +
	 theme_minimal()
```


`geom_text`:
![[image-32.png]]

`geom_label`:
![[image-33.png]]

## Saving Plots

Use `ggsave()` to save the most recent plot to a file. The file format is inferred from the extension (e.g., `.png`, `.pdf`, `.svg`):
```r
ggsave("scatterplot.png")
```

---

## RStudio & ggplot2 Practical Guide

## Introduction

## Installing Packages
```r
install.packages("tidyverse")
```

You will not be able to use the functions, objects, or help files in a package until you load in with `library()`. Once you have installed a package, you can load it using the `library()` function:
```r
library(tidyverse)
#> ── Attaching core tidyverse packages ───────────────────── tidyverse 2.0.0 ──
#> ✔ dplyr     1.1.4     ✔ readr     2.1.6
#> ✔ forcats   1.0.1     ✔ stringr   1.6.0
#> ✔ ggplot2   4.0.1     ✔ tibble    3.3.1
#> ✔ lubridate 1.9.4     ✔ tidyr     1.3.2
#> ✔ purrr     1.2.1     
#> ── Conflicts ─────────────────────────────────────── tidyverse_conflicts() ──
#> ✖ dplyr::filter() masks stats::filter()
#> ✖ dplyr::lag()    masks stats::lag()
#> ℹ Use the conflicted package (<http://conflicted.r-lib.org/>) to force all conflicts to become errors
```

## Data Visualization
[Textbook](https://r4ds.hadley.nz/data-visualize.html)
`ggplot2` is one of the most elegant and most versatile way to visualize your data.
This chapter focuses on visualization using`ggplot2`. 

Our ultimate goal of this chapter is to create following plot:
![[rstudio-image-6.webp|Goal: finished penguin plot with title, axis labels, and colorblind-safe colors]]
## Introduction
Install and run `library()` on `tidyverse` and `palmerpenguins` libraries on the R. 
```r
install.packages("tidyverse")
library(tidyverse)

library(palmerpenguins)
library(ggthemes)
```

`palmerpenguins` package includes the `penguins` dataset containing body measurements for penguins on three islands in the Palmer Archipelago, and the `ggthemes` package, which offers a colorblind safe color palette. 

You can test your answers to many questions with the `penguins` **data frame** found in `palmerpenguins` (a.k.a. `palmerpenguins::penguins`). 

- A **variable** is a quantity, quality, or property that you can measure.
- A **value** is the state of a variable when you measure it. The value of a variable may change from measurement to measurement. 
- An **observation** is a set of measurements made under similar conditions. An observation will contain several values, each associated with a different variable. Sometimes we refer an observation as a data point.
- **Tabular data** is a set of values, each associated with a variable and an observation. Tabular data is *tidy* if each value is placed in its own "cell", each variable in its own column, and each observation in its own row. 

Type the name of the data frame in the console and R will print a preview of its contents. Note that it says `tibble` on top of this preview. In the tidyverse, we use special data frames called **tibbles** that you will learn more about soon.
```r
penguins
#> # A tibble: 344 × 8
#>   species island    bill_length_mm bill_depth_mm flipper_length_mm
#>   <fct>   <fct>              <dbl>         <dbl>             <int>
#> 1 Adelie  Torgersen           39.1          18.7               181
#> 2 Adelie  Torgersen           39.5          17.4               186
#> 3 Adelie  Torgersen           40.3          18                 195
#> 4 Adelie  Torgersen           NA            NA                  NA
#> 5 Adelie  Torgersen           36.7          19.3               193
#> 6 Adelie  Torgersen           39.3          20.6               190
#> # ℹ 338 more rows
#> # ℹ 3 more variables: body_mass_g <int>, sex <fct>, year <int>
```

You can also use `glimpse()` to see all variables and the first few observations.
Or, if you're in *RStudio*, run `view(penguins)` to open an interactive data viewer.
```r
glimpse(penguins)
#> Rows: 344
#> Columns: 8
#> $ species           <fct> Adelie, Adelie, Adelie, Adelie, Adelie, Adelie, A…
#> $ island            <fct> Torgersen, Torgersen, Torgersen, Torgersen, Torge…
#> $ bill_length_mm    <dbl> 39.1, 39.5, 40.3, NA, 36.7, 39.3, 38.9, 39.2, 34.…
#> $ bill_depth_mm     <dbl> 18.7, 17.4, 18.0, NA, 19.3, 20.6, 17.8, 19.6, 18.…
#> $ flipper_length_mm <int> 181, 186, 195, NA, 193, 190, 181, 195, 193, 190, …
#> $ body_mass_g       <int> 3750, 3800, 3250, NA, 3450, 3650, 3625, 4675, 347…
#> $ sex               <fct> male, female, female, NA, female, male, female, m…
#> $ year              <int> 2007, 2007, 2007, 2007, 2007, 2007, 2007, 2007, 2…
```

You can use `?`, a shorthand of `help()` with a package name to learn more about it. 
```r
?(penguins)
# OR
help(penguins)
```

## Creating a ggplot
With `ggplot2`, you begin a plot with the function `ggplot()`, defining a plot object that you then add **layers** to. The first argument of `ggplot()` is the dataset to use in the graph and so `ggplot(data = penguins)` creates an empty graph that is primed to display the `penguins` data, but since we haven’t told it how to visualize it yet, for now it’s empty.

```r
ggplot(data=penguins)
```
![[rstudio-image.webp|Empty ggplot canvas]]
<br>

Next, we need to tell `ggplot()` how the information from our data will be visually represented.
The `mapping` argument of the `ggplot()` function defines how variables in your dataset are mapped to visual properties (**aesthetics**) of your plot.
The `mapping` argument is <u>always defined in the `aes()` function</u>, and the `x` and `y` arguments of `aes()` specify which variables to map to the x and y axes. 
```r
ggplot(
	data = penguins,
	mapping = aes(x = flipper_length_mm, y = body_mass_g)
)
```
![[rstudio-image-2.webp|Plot with flipper length and body mass axes but no data]]

Next, we need to tell how to represent the observations from our data frame on our plot, by defining a **geom**: the geometrical object that a plot uses to represent data. People often describe plots by the type of *geom* that the plot uses. 
For example, bar chart use bar geoms (`geom_bar()`), line charts use line geoms (`geom_line()`) , box plot use box plot geoms (`geom_boxplot()`), scatterplot use point geoms (`geom_point()`) and so on.

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g)
) +
  geom_point()
#> Warning: Removed 2 rows containing missing values or values outside the scale range
#> (`geom_point()`).
```
![[rstudio-image-3.webp|Scatterplot of body mass against flipper length]]

### Adding aesthetics and layers

Scatterplots are better with colors. When categorical variable is mapped to an aesthetic, `ggplot2` will automatically assign a unique value of the aesthetic (here a unique color) to each unique level of the variable (each of the three species), a process known as **scaling**. `ggplot2` will also add a legend. 

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g, color = species)
) +
  geom_point()
```
![[rstudio-image-4.webp|Scatterplot of body mass against flipper length, colored by species]]
<br>

Now, let's add one more layer: a smooth curve displaying the relationship between body mass and flipper length. 

Since this is a new geometric object, we will add a new `geom` as a layer on top of our point `geom`: `geom_smooth()`. And we will specify that we want to draw the line of best fit based on a **L**inear **M**odel with `method = "lm"`.

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g, color = species)
) +
  geom_point() +
  geom_smooth(method = "lm")
```
![[rstudio-image-5.webp|Scatterplot with a separate line of best fit for each species]]

We have different regression lines for each species, which is different from our goal. 

When aesthetic mappings are defined in `ggplot()`, at the _global_ level, they’re passed down to each of the subsequent geom layers of the plot. However, each geom function in ggplot2 can also take a `mapping` argument, which allows for aesthetic mappings at the _local_ level that are added to those inherited from the global level. Since we want points to be colored based on species but don’t want the lines to be separated out for them, we should specify `color = species` for `geom_point()` only.

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g)
) +
  geom_point(mapping = aes(color = species)) +
  geom_smooth(method = "lm")
```
![[rstudio-image-7.webp|Scatterplot colored by species with one line of best fit]]
<br>

It's generally not a good idea to represent information using only colors on a plot, as people perceive colors differently due to color brightness or other color vision differences. Therefore, in addition to color, we can also map `species` to the `shape` aesthetic. 

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g)
) +
  geom_point(mapping = aes(color = species, shape = species)) +
  geom_smooth(method = "lm")
```
![[rstudio-image-8.webp|Scatterplot with species shown by color and shape, and one line of best fit]]
<br>
And finally, we can improve the labels of our plot using the `labs()` function in a new layer. Some of the arguments to `labs()` might be self explanatory: `title` adds a title and `subtitle` adds a subtitle to the plot. Other arguments match the aesthetic mappings, `x` is the x-axis label, `y` is the y-axis label, and `color` and `shape` define the label for the legend. 
> We can improve the color palette to be colorblind safe with the `safe_color_colorblind()` function from the `ggthemes` package.

```r
ggplot(
  data = penguins,
  mapping = aes(x = flipper_length_mm, y = body_mass_g)
) +
  geom_point(aes(color = species, shape = species)) +
  geom_smooth(method = "lm") +
  labs(
    title = "Body mass and flipper length",
    subtitle = "Dimensions for Adelie, Chinstrap, and Gentoo Penguins",
    x = "Flipper length (mm)", y = "Body mass (g)",
    color = "Species", shape = "Species"
  ) +
  scale_color_colorblind()
```

![[rstudio-image-9.webp|Finished penguin plot with title, axis labels, and colorblind-safe colors]]

And finally we got the desired plot.
