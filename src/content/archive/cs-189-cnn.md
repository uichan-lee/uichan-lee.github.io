---
title: "Convolutional Neural Networks (CNN)"
summary: "Why MLPs fail on shifted images, scanning networks with weight sharing, 2D convolution mechanics (kernels, padding, stride, output dimensions, multi-channel RGB filters), pooling and receptive fields, parameter counting in SmallCNN vs. Global Max Pooling, saliency and guided backpropagation, and AlexNet data augmentation with 10-crop evaluation."
date: "2026-10-22"
category: "ml-ds"
legacySlug: "cs-189-cnn"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 9: Convolutional Neural Networks"
lang: "en"
---

## Network Design Considerations for Images

Story so far:

- Neural networks are universal function approximators.
- Neural networks can be trained through variations of gradient descent.
- They can recognize patterns in data.

A problem is: will a fully connected NN that recognizes a cat in one corner/scale also recognize the same cat moved to a different location and zoom level?

> The network must be **shift and scale invariant** — recognizing a `"cat"` feature regardless of location and scale.

> [!EXAMPLE] Demo: An MLP on Moved Digits
> Train a fully connected network (`784 → 256 → 10`) on MNIST as it comes: every digit is centered in its $28 \times 28$ frame.
>
> ```python
> torch.manual_seed(189)
> mlp = nn.Sequential(nn.Flatten(), nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10))
> train(mlp, train_loader, epochs=2)
> print(f"test accuracy, centered digits: {accuracy(mlp, test_loader):.3f}")
> # epoch 1: training loss 0.3582
> # epoch 2: training loss 0.1587
> # test accuracy, centered digits: 0.960
>
> print(f"test accuracy, digits moved 4 pixels: {accuracy(mlp, test_loader, dx=4):.3f}")
> # test accuracy, digits moved 4 pixels: 0.297
> ```
>
> Shifting pixels drops test accuracy dramatically (from `0.960` at 0 px to `0.297` at 4 px, and below chance `0.10` by 7–8 px). An MLP is **not** shift invariant (scale invariance wasn't even tested here).

### Scanning Is Referred to as Convolution

![[w9-scanning-shared-weights.webp|Scanning subnetworks with shared weights across image patches feeding into a max operation]]

- We apply a feature extractor to each region of the image, then take the maximum of all outputs (equivalent to a Boolean OR) — the strength of having the feature anywhere in the image.
- The entire operation can be viewed as *one giant network* with many subnetworks, one per window.
- **Restriction**: all subnetworks are *identical* (same shared weights).
- The network is <u>shift-invariant</u>!

### Regular Network vs. Scanning Network

- **In an FC-NN**, each neuron is connected by a unique weight to every neuron in the previous layer (entries in the weight matrix are unique).
- **In a scanning NN**, each neuron is connected to a subset of neurons in the previous layer:
  - The weight matrix is **sparse**.
  - The weight matrix is **block structured with identical blocks**.

---

## Elements of the Convolutional Neural Network

Back to the *scanning network*:

- Patches are referred to as **"receptive fields"**.
- The weights form a small two-dimensional grid known as a **filter** or **kernel**.
- Unrolling the 2D structures into a vector, the output from each receptive field is:
  $$z = \operatorname{ReLU}(w^T x + w_0)$$
  telling the *intensity* of the feature (giving $z_1, z_2, z_3, \dots$ for each receptive field).

### How to Identify a Feature in a Receptive Field?

$$z = \operatorname{ReLU}(w^T x + w_0)$$

- Suppose $w$ and $w_0$ are fixed and we want to identify $x$ with the *largest output response*, assuming norm $\|x\|$ is fixed.
- The solution that maximizes $w^T x$ (and the response of the hidden unit) is of the form $x = \alpha w$ for some coefficient $\alpha > 0$.
  - Since $\|x\|$ is fixed and $w$ is given, $\cos(\theta)$ determines the dot product: $w^T x = \|w\|\|x\|\cos(\theta)$, maximized when $\theta = 0 \implies \cos(\theta) = 1$.
- The maximum output response from the hidden unit occurs when it detects a patch of image that, up to an overall scaling, looks like the kernel image.

### Walking Through a 2D Convolution

A convolution places a small kernel on a patch of the image, multiplies corresponding entries element-by-element, and sums the products. Repeating at every position yields a **feature map**.

For an image $\mathbf{X} \in \mathbb{R}^{J \times K}$ and kernel $\mathbf{W} \in \mathbb{R}^{M \times M}$ (stride 1, no padding):

$$\text{feature map} \in \mathbb{R}^{(J - M + 1) \times (K - M + 1)}$$

Using the downsampled $8 \times 8$ digit `"9"` with a $3 \times 3$ **horizontal line detector** (the same 9 weights used at every position):

$$\mathbf{K}_{\text{horiz}} = \begin{bmatrix} -1 & -1 & -1 \\ 2 & 2 & 2 \\ -1 & -1 & -1 \end{bmatrix}, \qquad \mathbf{K}_{\text{vert}} = \mathbf{K}_{\text{horiz}}^T = \begin{bmatrix} -1 & 2 & -1 \\ -1 & 2 & -1 \\ -1 & 2 & -1 \end{bmatrix}$$

Sliding across all $6 \times 6$ windows produces the maximum value **`3`** right on the top horizontal bar of the `"9"`.

> **Q:** If we *convolve* a kernel of size **$5 \times 5$** with an image of size **$8 \times 8$** with stride 1, what are the output dimensions?
> **A:** **$4 \times 4$**, from $\dim(\text{image}) - \dim(\text{kernel}) + 1 = 8 - 5 + 1 = 4$.

We want to extract multiple different sets of *lower-level features* (e.g., horizontal line, vertical line, etc.), combining them to extract *higher-level features* (e.g., the digit 9).

After running the horizontal line detector, we run the vertical line detector to create a second *feature map*. We can then flatten all features from both maps (two $6 \times 6$ matrices $\to 72$ features) and pass them to a neural network for classification.

> **Q:** If we convolve 4 kernels of size $5 \times 5$ with an image of size $8 \times 8$ with stride 1, what are the output dimensions?
> **A:** $4 \times 4 \times 4$.

> [!EXAMPLE] Demo 2: Kernels on a Real Digit
> The $8 \times 8$ `"9"` and the horizontal/vertical line detectors with `F.conv2d` (stride 1, no padding):
>
> ```python
> nine = torch.tensor([
>     [0, 0, 0, 0, 0, 0, 0, 0],
>     [0, 0, 0, 1, 1, 1, 0, 0],
>     [0, 0, 1, 1, 1, 1, 0, 0],
>     [0, 0, 1, 1, 1, 1, 0, 0],
>     [0, 0, 0, 1, 1, 1, 0, 0],
>     [0, 0, 0, 1, 1, 0, 0, 0],
>     [0, 0, 1, 1, 1, 0, 0, 0],
>     [0, 0, 1, 1, 0, 0, 0, 0],
> ], dtype=torch.float32)
>
> horizontal = torch.tensor([[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], dtype=torch.float32)
> vertical = horizontal.T
>
> fmap_h = F.conv2d(nine[None, None], horizontal[None, None])[0, 0]  # (batch, channel, H, W)
> fmap_v = F.conv2d(nine[None, None], vertical[None, None])[0, 0]
> ```
>
> Output `fmap_h` ($6 \times 6$, peak `3` on the top bar) and `fmap_v` ($6 \times 6$, peak `3` along the vertical stem):
>
> ```text
> horizontal line detector (6x6):     vertical line detector (6x6):
> [[-1  0  1  3  2  1]                [[-1  0  1  0  2 -2]
>  [ 1  1  1  0  0  0]                 [-2  1  1  0  3 -3]
>  [ 1  1  1  0  0  0]                 [-2  1  1  0  3 -3]
>  [-1 -1 -1  1  1  1]                 [-1 -1  2  1  1 -2]
>  [-1 -1 -1 -1 -1 -1]                 [-1 -1  2  2 -1 -1]
>  [ 1  1  2  1  1  0]]                [-2  1  2  1 -2  0]]
> ```
>
> The same line detectors (plus a diagonal kernel `[[2, -1, -1], [-1, 2, -1], [-1, -1, 2]]`) on a $28 \times 28$ MNIST `"9"` with `padding=1` so the output stays $28 \times 28$ — bright pixels mark where the kernel pattern appears (higher response):
>
> ![[w9-mnist-line-kernels.webp|Horizontal, vertical, and diagonal line kernels and their feature maps on an MNIST 9]]
>
> Classic image-processing kernels (identity, Sobel horizontal/vertical edges, sharpen, and box blur) are convolutions too:
>
> ![[w9-mnist-classic-kernels.webp|Classic identity, Sobel, sharpen, and box blur convolution outputs on an MNIST 9]]

### Filters, Depth (RGB), Padding, and Stride

- For a grayscale image of size $J \times K$, applying $F$ filters of size $M \times M$ (where $M$ is usually odd) yields $F$ feature maps of size $(J - M + 1) \times (K - M + 1)$.
- For a color (or multi-channel) input of size $J \times K$ with depth $C$ (e.g., $C = 3$ for RGB), each kernel has size $M \times M \times C$. Applying $F$ such filters outputs $F$ feature maps of size $(J - M + 1) \times (K - M + 1)$. Typically the spatial size decreases while depth increases.

![[w9-conv-rgb-filters.webp|Multi-channel convolution: F filters of size M x M x C producing F feature maps]]

> [!NOTE] What is padding?
> In the demo above, we passed `padding=1` to `F.conv2d` so the output stays $28 \times 28$. Without padding, a $3 \times 3$ kernel on a $28 \times 28$ image yields:
> $$(28 - 3 + 1) \times (28 - 3 + 1) = 26 \times 26$$
>
> Adding a border of **zeros** around the image (`padding = 1` expands $28 \times 28$ to $30 \times 30$) lets the kernel center on border pixels:
> $$(30 - 3 + 1) \times (30 - 3 + 1) = 28 \times 28$$
>
> With padding $P$ on each side:
> $$(J + 2P - M + 1) \times (K + 2P - M + 1)$$

> [!NOTE] What is stride?
> **Stride = 1** (default) moves one pixel at a time. With stride $S$, we move $S$ pixels between positions. For example, on a $7 \times 7$ input with a $3 \times 3$ kernel, `stride=1` yields a $5 \times 5$ output, while `stride=2` yields a $3 \times 3$ output.
>
> With padding $P$ on each side and stride $S$, the output dimensions are:
> $$\left(\left\lfloor \frac{J + 2P - M}{S} \right\rfloor + 1\right) \times \left(\left\lfloor \frac{K + 2P - M}{S} \right\rfloor + 1\right)$$

---

### How Can We Detect Features at Different Scales?

Image analysis relies on three key observations:

1. Patterns are usually smaller than high-resolution images.
2. Patterns can appear anywhere in the image.
3. Patterns might appear at different scales.

Convolution addresses the first two properties. To gain tolerance to small shifts and detect features at coarser scales, we use **pooling**.

#### Pooling

A pooling layer replaces each window (typically $2 \times 2$, stride 2) of a feature map with one summary value:

- **Max pooling** (most common): keeps the largest value in the window.
  - Example ($4 \times 4 \to 2 \times 2$, window $2 \times 2$, stride 2): top-left block `[1, 1; 5, 6]` $\to \max(1, 1, 5, 6) = 6$.
  - On our $6 \times 6$ horizontal and vertical feature maps from `"9"`, $2 \times 2$ max pooling shrinks each map to $3 \times 3$:
    $$H_{\text{pool}} = \begin{bmatrix} 1 & 3 & 2 \\ 1 & 1 & 1 \\ 1 & 2 & 1 \end{bmatrix}, \qquad V_{\text{pool}} = \begin{bmatrix} 1 & 1 & 3 \\ 1 & 2 & 3 \\ 1 & 2 & 0 \end{bmatrix}$$
- **Average (mean) pooling**: keeps the average value in the window.
  - Example: top-left block `[1, 1; 5, 6]` $\to (1 + 1 + 5 + 6)/4 = 3.25$.

![[w9-pooling-mnist.webp|Comparison of 28x28 horizontal feature map with 2x2 max pooling, 4x4 max pooling, and 4x4 average pooling]]

![[w9-receptive-field.webp|Receptive field growth: two 3x3 convs give 5x5; adding a 2x2 pool expands it to the full 8x8 image]]

We do pooling to increase the **receptive field** — the set of input pixels on which an output unit depends. Two stacked $3 \times 3$ convolutions on an $8 \times 8$ image give each output a $5 \times 5$ receptive field; inserting a $2 \times 2$ pooling layer between them expands the receptive field to the entire $8 \times 8$ image.

---

## CNN Design

Each convolution + pooling block produces *more* feature maps, each spatially *smaller*. At the end, classic CNNs flatten the maps into a vector and classify with fully connected layers:

```python
nn.Conv2d(
    in_channels,           # # of input feature maps (e.g., 3 for RGB)
    out_channels,          # # of filters learned -> # of output feature maps
    kernel_size,           # filter size (int or (kh, kw))
    stride=1,              # step size of the filter (int or (sh, sw))
    padding=0,             # zeros added around image (int, tuple, or 'same')
    bias=True,             # additive bias per output channel
    padding_mode='zeros',  # 'zeros' (default), 'reflect', 'replicate'
)
```

> **Q:** What is the number of parameters in the first convolution layer that gets a $1 \times 28 \times 28$ image input and uses 8 kernels of $1 \times 3 \times 3$ to produce an $8 \times 28 \times 28$ feature map (with bias)?
> **A:** **80** — $8 \times (3 \times 3 + 1) = 8 \times 10 = 80$.

> **Q:** In the second convolution layer (`8 -> 64`, $3 \times 3$ kernels, with bias), how many parameters are trained?
> **A:** **4,672** — 64 filters, each with $8 \times 3 \times 3 + 1 = 73$ parameters: $64 \times 73 = 4{,}672$.

```python
class SmallCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 8, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # 8 x 14 x 14
            nn.Conv2d(8, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),  # 64 x 7 x 7
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Linear(64 * 7 * 7, 256), nn.ReLU(),
            nn.Dropout(0.25),
            nn.Linear(256, 10),
        )

    def forward(self, x):
        return self.classifier(self.features(x))
```

| Layer (type) | Input Shape | Output Shape | Param # | Kernel Shape |
| --- | --- | --- | ---: | --- |
| `Conv2d` (1 → 8) | `[1, 1, 28, 28]` | `[1, 8, 28, 28]` | 80 | `[3, 3]` |
| `ReLU` | `[1, 8, 28, 28]` | `[1, 8, 28, 28]` | — | — |
| `MaxPool2d` | `[1, 8, 28, 28]` | `[1, 8, 14, 14]` | — | `2` |
| `Conv2d` (8 → 64) | `[1, 8, 14, 14]` | `[1, 64, 14, 14]` | 4,672 | `[3, 3]` |
| `ReLU` | `[1, 64, 14, 14]` | `[1, 64, 14, 14]` | — | — |
| `MaxPool2d` | `[1, 64, 14, 14]` | `[1, 64, 7, 7]` | — | `2` |
| `Flatten` | `[1, 64, 7, 7]` | `[1, 3136]` | — | — |
| `Linear` (3136 → 256) | `[1, 3136]` | `[1, 256]` | 803,072 | — |
| `ReLU` | `[1, 256]` | `[1, 256]` | — | — |
| `Dropout(0.25)` | `[1, 256]` | `[1, 256]` | — | — |
| `Linear` (256 → 10) | `[1, 256]` | `[1, 10]` | 2,570 | — |
| **Total** | | | **810,394** | *(1.78M mult-adds, 3.40 MB)* |

---

> [!NOTE] CNN and Shift Invariance
> **Main Question:** Why does a CNN recognize shifted images better than an MLP, and how can we make it even more <u>shift-invariant</u>?
>
> #### 1. Why CNNs Perform Better Than MLPs
>
> An MLP treats every pixel position separately. If a digit moves to a different location, the input values are assigned to different weights, even though the digit itself has not changed.
>
> A CNN solves part of this problem using two operations:
>
> - **Convolution**: the same kernel (shared weights) scans across the entire image, detecting the same feature regardless of location.
> - **Max Pooling**: takes the maximum value within a small region (e.g., $2 \times 2$), reducing sensitivity to small shifts.
>
> However, convolution is technically **shift equivariant**, not shift invariant:
>
> - **Shift Equivariance**: moving the input also moves the feature map.
> - **Shift Invariance**: moving the input does not change the final prediction.
>
> #### 2. The Problem: Fully Connected Layers Are Not Shift Invariant
>
> After convolution and pooling, `SmallCNN` produces 64 feature maps of size $7 \times 7$:
>
> `64 × 7 × 7 → Flatten → Linear(3136, 256)`
>
> The `Linear` layer assigns **different weights to different positions** (absorbing `803,072` of the `810,394` parameters — 99.1%!). If a feature moves from position A to position B, it hits different weights and the prediction changes.
>
> #### 3. Solution: Global Max Pooling
>
> Instead of flattening and passing through fully connected layers, use a $1 \times 1$ convolution to produce one $7 \times 7$ map per class, followed by **Global Max Pooling** (`nn.AdaptiveMaxPool2d(1)`):
>
> ```python
> torch.manual_seed(189)
> global_cnn = nn.Sequential(
>     nn.Conv2d(1, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(), nn.MaxPool2d(2),
>     nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),
>     nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
>     nn.Conv2d(64, 10, 1),                # one 7x7 map per class
>     nn.AdaptiveMaxPool2d(1), nn.Flatten()  # largest value anywhere in each map
> )
> ```
>
> Global Max Pooling takes the maximum activation across the entire spatial dimension of each class map:
> $$s_k = \max_{i, j} F_k(i, j)$$
>
> Whether digit 7 triggers `0.9` on the left or on the right, its class score remains `0.9`.
>
> #### 4. Experiment: MLP vs. SmallCNN vs. CNN + Global Max Pooling
>
> ![[w9-moved-digits-comparison.webp|Test accuracy under horizontal pixel shifts: MLP vs SmallCNN vs CNN with Global Max Pooling]]
>
> - **MLP** accuracy drops sharply as digits move (below chance by 7–8 px).
> - **SmallCNN** degrades more slowly than MLP, but still collapses on large shifts because of its FC layer.
> - **CNN + Global Max Pooling** maintains high accuracy even at 8 px shift — while using **97% fewer parameters** (~33.5$\times$ fewer)!
>
> | Model | Total Params | Mult-Adds | Est. Size |
> | --- | ---: | ---: | ---: |
> | **SmallCNN** (Conv + FC) | 810,394 | 1.78M | 3.40 MB |
> | **CNN + Global Max Pooling** | **24,170** | 1.97M | 0.46 MB |
>
> *(Important: Global Max Pooling does not guarantee perfect shift invariance because convolution boundaries, padding, and strided pooling can still affect feature activations.)*
>
> #### 5. Local Max Pooling vs. Global Max Pooling
>
> | Property | Local Max Pooling ($2 \times 2$) | Global Max Pooling |
> | --- | --- | --- |
> | Pooling region | Small neighborhood | Entire feature map |
> | Spatial information | Mostly preserved | Removed |
> | Main purpose | Reduce resolution and sensitivity to small shifts | Produce position-independent class scores |
>
> #### Key Takeaway
>
> **Convolution answers:** *"What feature is present, and where?"*
> **Global Max Pooling answers:** *"How strongly is this feature present anywhere in the image?"*

### Saliency and Guided Backpropagation

**Saliency** is the gradient of the class score with respect to each input pixel (`|d score / d pixel|`), computed in one backward pass:

- Standard saliency is noisy because negative gradients flow back through every ReLU.
- **Guided backprop** passes only positive gradients through each ReLU, producing sharper edges.
- *Sanity check*: compare the trained `SmallCNN` against the **same architecture with random weights** — guided backprop still highlights the digit outline even with random weights!

![[w9-saliency-guided-backprop.webp|Input 9, saliency map, and guided backprop for trained SmallCNN versus random weights]]

---

### AlexNet: Data Augmentation & 10-Crop Testing

> [!NOTE] AlexNet (Krizhevsky et al., 2012)
> AlexNet improves robustness to object position through training-time data augmentation and test-time augmentation ([NeurIPS 2012 Paper](https://proceedings.neurips.cc/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf)).
>
> #### 1. Training: Random Cropping & Flipping
>
> Images are first preprocessed to **$256 \times 256 \times 3$**. During training:
>
> - Randomly extract a **$224 \times 224 \times 3$ crop** (e.g., top-left, random, bottom-right).
> - Randomly flip the crop horizontally.
> - Retain the original class label for every crop.
>
> #### 2. Testing: 10-Crop Evaluation
>
> During evaluation, AlexNet extracts a deterministic set of **10 crops** from each $256 \times 256$ image:
>
> 1. **5 original crops** ($224 \times 224$): four corners + center.
> 2. **5 horizontally flipped crops** of those same five views.
> 3. Run all **10 crops** through the same trained CNN.
>
> #### 3. Final Prediction: Probability Averaging
>
> AlexNet does **not** use majority voting. It averages the **Softmax probabilities** across all 10 crops for each class, preserving confidence information:
>
> $$\bar{p}_k = \frac{1}{10} \sum_{i=1}^{10} p_{i,k}$$
>
> The class with the highest average probability becomes the final prediction.
