---
title: "PyTorch, Autograd & Deep Network Training"
summary: "Core PyTorch concepts (tensors, nn.Module, broadcasting, devices, DataLoader, autograd), non-convex loss landscapes, activation saturation, symmetry breaking, He and Xavier initialization variance derivations, plus regularization (weight decay, dropout), normalization (BatchNorm, LayerNorm, RMSNorm), and ensembles."
date: "2026-10-15"
category: "ml-ds"
legacySlug: "cs-189-pytorch-deep-training"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 7: Training Deep Networks Summary"
      - "Week 8: PyTorch, Autograd & Initialization"
lang: "en"
---

## PyTorch

The most widely used **framework** for *building* and *training* deep *neural networks*.

- *Related Frameworks*: JAX, TensorFlow, ...

<u>Important features</u>:

- **Automatic differentiation**
- Intuitive support for **hardware accelerators**
- **Easy-to-use APIs** for state-of-the-art **model architectures**

References:

- Basics: [PyTorch Beginner Tutorials](https://docs.pytorch.org/tutorials/beginner/basics)
- Tutorials: [PyTorch Documentation](https://docs.pytorch.org/tutorials/)

---

### Big Concepts in PyTorch

- **`torch.tensor`** is the basic datatype used to encode data, weights, and activations; it is very similar to `numpy.ndarray`.
- Neural networks are built using primitives in **`torch.nn`** by defining the **`forward`** process of making a prediction.
- PyTorch uses automatic differentiation to efficiently compute the **gradient**.
- Training is accomplished by **implementing** some variation of gradient descent — it doesn't have a built-in `fit` function like `scikit-learn`.

### `torch.tensor`

- **Construction**: `torch.tensor([[1.0], [2.0]])`, `torch.ones(2, 3)`
- **Indexing and slicing**: `x[:, 3]`
- **Shape and type**: `x.shape`, `x.dtype`
- **Operations**: `torch.mean(x, dim=1)`, `a.T @ x`

Key differences from NumPy:

- Greater emphasis on **`dtype`** (often `torch.bfloat16`, `torch.float16`).
  - `torch.bfloat16` has less precision than `float16` but a wider dynamic range (widely used in industry).
  - Be careful when creating tensors from `numpy.ndarray`, as `float64` vs. `float32` mismatches are a common bug.
  - Convert individual tensors with `x.to(torch.bfloat16)` and entire models with `model.to(torch.bfloat16)`.
- Device placement: `x.to("cuda")`, `x.to("cpu")`.
- Tensors can track how they were computed to enable *automatic differentiation*: `x.grad_fn`.

### `torch.nn.functional` and `torch.nn`

- **`torch.nn.functional`** contains the basic **stateless** neural network functions (e.g., `relu`).
- **`torch.nn`** contains the **basic building blocks** of neural networks.
- **`nn.Module`** is the base class that all models and layers extend:
  - `__init__`: defines all model parameters / submodules.
  - `forward` (invoked via `__call__`): defines the model/layer logic.
- **`nn.Parameter`** wraps parameter tensors in `__init__` so they are automatically tracked.

> [!NOTE] Extending `torch.nn.Module`
> Submodules registered in `__init__` (e.g., via `nn.ModuleList`) automatically register their parameters with the parent module:
>
> ```python
> class MLP(nn.Module):
>     def __init__(self, dims, activation="relu"):
>         super().__init__()
>         self.layers = nn.ModuleList(
>             [nn.Linear(dims[i], dims[i + 1]) for i in range(len(dims) - 1)]
>         )
>         if activation == "relu":
>             self.act = nn.functional.relu
>         else:
>             self.act = torch.tanh
>
>     def forward(self, x):
>         for i, layer in enumerate(self.layers):
>             x = layer(x)
>             if i < len(self.layers) - 1:
>                 x = self.act(x)
>         return x
> ```

---

### Computing Gradients and the Training Loop

PyTorch uses **automatic differentiation** to compute the gradient of the loss with respect to all parameters:

```python
model.zero_grad()

pred = model(x)
loss = loss_fn(pred, t)

loss.backward()
print(model.layers[0].weight.grad)
```

In practice, you pair a `DataLoader` (minibatch SGD) with `torch.optim` (e.g., `Adam`):

```python
loader = DataLoader(train_data, batch_size=32, shuffle=True)
optimizer = torch.optim.Adam(model.parameters(), lr=eta)

for epoch in range(n_epochs):        # one pass over the data
    for x, t in loader:              # load one minibatch at a time
        optimizer.zero_grad()
        loss = loss_fn(model(x), t)
        loss.backward()              # compute gradient of the loss
        optimizer.step()             # update all parameters (1 step)
```

---

### More Useful Tensor Operations

**Reshaping, transpose, and indexing:**

```python
x = torch.arange(6, dtype=torch.float32)
X = x.reshape(2, 3)
print(X)
# tensor([[0., 1., 2.],
#         [3., 4., 5.]])
print("X.T shape:", X.T.shape)                 # torch.Size([3, 2])
print("first row:", X[0])                      # tensor([0., 1., 2.])
print("second column:", X[:, 1])               # tensor([1., 4.])
print("entries greater than 2:", X[X > 2])     # tensor([3., 4., 5.])
```

**`unsqueeze`** adds a length-1 dimension at the specified axis:

```python
X.shape                 # torch.Size([2, 3])
X.unsqueeze(0).shape    # torch.Size([1, 2, 3])
X.unsqueeze(1).shape    # torch.Size([2, 1, 3])
X.unsqueeze(2).shape    # torch.Size([2, 3, 1])
```

**Broadcasting:** When an element-wise operation combines tensors of different shapes, PyTorch aligns the shapes starting from the last axis and repeats any axis of length 1 (or any missing axis) as needed. A useful consequence is that subtracting the vector of column means from an $N \times D$ matrix centers every column at once:

```python
print(X + torch.tensor([10.0, 20.0, 30.0]))  # (2, 3) + (3,): added to every row
# tensor([[10., 21., 32.],
#         [13., 24., 35.]])

print(X - X.mean(dim=0))                     # center each column
# tensor([[-1.5000, -1.5000, -1.5000],
#         [ 1.5000,  1.5000,  1.5000]])
```

**Matrix multiplications and reductions:**

```python
W = torch.tensor([[1.0, 0.0, -1.0],
                  [0.5, 0.5,  0.5]])         # shape (D_out, D_in) = (2, 3)
print("X @ W.T =\n", X @ W.T)                # shape (N, D_out) = (2, 2)
# tensor([[-2.0000, 1.5000],
#         [-2.0000, 6.0000]])

X.sum()                                      # tensor(15.)
X.mean(dim=0)                                # tensor([1.5000, 2.5000, 3.5000])
X.mean(dim=1)                                # tensor([1., 4.])
X.mean(dim=1, keepdim=True)                  # tensor([[1.], [4.]])  shape: [2, 1]
```

**NumPy interoperability:** `torch.from_numpy` shares underlying memory with the NumPy array, whereas `torch.tensor` copies it.

```python
a = np.arange(3.0)
shared = torch.from_numpy(a)                 # shares memory with a
copied = torch.tensor(a)                     # copies a
a[0] = 100.0
print("from_numpy:", shared)                 # tensor([100., 1., 2.], dtype=torch.float64)
print("tensor:    ", copied)                 # tensor([0., 1., 2.], dtype=torch.float64)
print("back to NumPy:", copied.numpy(), "scalar:", copied[1].item())
# back to NumPy: [0. 1. 2.] scalar: 1.0
```

**Devices:**

```python
if torch.accelerator.is_available():
    print("accelerator available:", torch.accelerator.current_accelerator())
else:
    print("no accelerator available")

device = torch.device("cpu")
x = torch.randn(3, 2).to(device)
print(x.device, x.cpu().numpy().shape)       # cpu (3, 2)

if torch.accelerator.is_available():
    device = torch.accelerator.current_accelerator()  # e.g., cuda or mps
    x = x.to(device)
    print(x.device, x)                       # mps:0 tensor(..., device='mps:0')
```

---

### Automatic Differentiation

```python
x1 = torch.tensor(1.0, requires_grad=True)
x2 = torch.tensor(2.0, requires_grad=True)

f = x1 * x2 + torch.exp(x1 * x2) - torch.sin(x2)
print(f)
# tensor(8.4798, grad_fn=<SubBackward0>)
print("f.grad_fn:", f.grad_fn, "inputs:", f.grad_fn.next_functions)
# (<AddBackward0>, 0), (<SinBackward0>, 0)

f.backward()
print("autograd:", x1.grad.item(), x2.grad.item())
print("exact:   ", 2 + 2 * math.exp(2), 1 + math.exp(2) - math.cos(2))
# autograd: 16.778112411499023  8.80520248413086
# exact:    16.7781121978613    8.805202935477793
```

**Gradients accumulate.** A call to `.backward()` adds the new gradient to whatever is already stored in `.grad` rather than overwriting it. This is the behavior required when a node feeds into several others.

```python
f = x1 * x2 + torch.exp(x1 * x2) - torch.sin(x2)
f.backward()
print("after a second backward:", x1.grad.item(), x2.grad.item())
# 33.55622482299805  17.61040496826172   # twice the gradient!

x1.grad.zero_()
x2.grad.zero_()
f = x1 * x2 + torch.exp(x1 * x2) - torch.sin(x2)
f.backward()
print("after zeroing first:    ", x1.grad.item(), x2.grad.item())
# 16.778112411499023  8.80520248413086
```

**Turning the graph off.** Recording the graph is wasteful when we only want to evaluate a model, and it is wrong when we update the parameters themselves, since the update is not part of the model. Inside a `with torch.no_grad():` block no graph is recorded. A single tensor can be separated from the graph with `.detach()`, which returns a tensor holding the same values but with no record of how they were computed.

```python
with torch.no_grad():
    y = x1 * x2
print("under no_grad:", y.requires_grad)  # False

z = (x1 * x2).detach()
print("detached:", z.requires_grad, "with graph:", (x1 * x2).requires_grad)
# detached: False  with graph: True
```

**Putting It Together — Training an MLP:**

```python
torch.manual_seed(189)
model = MLP([2, 16, 16, 1], activation="tanh")
loss_fn = nn.BCEWithLogitsLoss()
eta, n_epochs = 0.01, 100

loader = DataLoader(train_data, batch_size=32, shuffle=True)
optimizer = torch.optim.Adam(model.parameters(), lr=eta)

for epoch in range(n_epochs):
    for x, t in loader:
        optimizer.zero_grad()
        loss = loss_fn(model(x), t)
        loss.backward()
        optimizer.step()

with torch.no_grad():
    accuracy = ((model(x_val) > 0) == (t_val > 0.5)).float().mean().item()
print(f"validation accuracy: {accuracy:.3f}")
```

---

## Parameter Initialization

The neural network loss surface is *highly non-convex*, so the choice of starting point can result in:

- Diverging solutions
- Slow convergence
- Bad local minima

![[w8-loss-surface.webp|3D non-convex neural network loss surface and contour plot with three starting points]]

What makes a good starting point?

The **sweet spot** is near the <u>transition point</u> in the non-linear transformation:

- Non-zero gradient
- Typically *near-zero pre-activations*

![[w8-activation-saturation.webp|Transition (green) and saturation (red) regions for sigmoid, tanh, and ReLU]]

Outside the transition point, the activation is **saturated**: small changes don't change the activation.

### Why Not Initialize All Weights to Zero?

If we initialize all weights to zero, the **pre-activations** will all be zero (right at the *transition point*). Consider a two hidden-layer neural network (notation: $a$ is pre-activation, $z$ is post-activation):

![[w8-two-hidden-layer-nn.webp|Two hidden-layer neural network showing pre-activations a and post-activations z]]

- If all $W^{(l)} = 0$, then all *pre-activations* $a^{(l)} = 0$ are also zero. Why don't we use this as the starting point?
  - Neurons <u>within the same layer</u> will remain identical, preventing them from learning different features.
- If we use a **ReLU** or **tanh** activation (without a bias term), the gradient will be zero (stationary):
  $$\frac{\partial L(t, y(x; w))}{\partial W^{(3)}_{km}} = L'(t, y(x; w)) \left(\frac{\partial y(x; w)}{\partial W^{(3)}_{km}}\right) = L'(t, y(x; w))\,h'(a^{(3)})\,\underbrace{h(a^{(2)})_{km}}_{= 0} = 0$$
- No learning of input-dependent features occurs.
- **Randomization** is needed to *break symmetry* across neurons.

### Symmetries in Neural Networks

For any layer in a neural network, we could "re-arrange" the neurons to obtain an identical network — corresponding to **permuting rows and columns** of the weight matrices.

![[w8-permutation-symmetry.webp|Permutation symmetry swapping hidden neurons and their corresponding weight rows/columns]]

Summarizing the two primary symmetries for each layer $l$ with $M^{(l)}$ neurons:

- **Permutations**: $M^{(l)}!$
- **Sign flipping**: $2^{M^{(l)}}$

Therefore, a *single parameterization* has many equivalent networks:

$$\prod_{l=1}^{L} \big(M^{(l)}!\big)\big(2^{M^{(l)}}\big)$$

---

### Random Weight Initialization

The primary goal of weight initialization is to **break weight symmetry**.

Weights are *randomly initialized* by sampling from a zero-mean distribution:

- $\text{Uniform}[-\epsilon, \epsilon]$, which has variance $\epsilon^2 / 3$
- $\mathcal{N}(0, \epsilon^2)$, which has variance $\epsilon^2$

**Biases** are typically initialized at zero: $b^{(l)} = 0$ (no need to break symmetry for the bias term).

The **choice of $\epsilon$ is important** so that activations (and gradients) don't explode or vanish across layers:

- **Scale too small**: pre-activation histograms collapse to a sharp spike at $0$ by layers 3–6 (activations shrink layer by layer).
- **Scale too large**: activations pile up at the boundaries $-1$ and $+1$ (saturation for `tanh`/sigmoid) in every layer.
- **Scale well chosen**: distributions stay broad, smooth, and centered across all layers 1–6.

**Mathematically**: keep the variance constant across layers.

### Variance of the Pre-activations

For pre-activations $a_m^{(l)}$ and activations $z_m^{(l)}$ on layer $l$:

$$a_m^{(l)} = \sum_{i=1}^{M^{(l-1)}} W_{mi}^{(l)}\,z_i^{(l-1)}, \qquad z_m^{(l)} = \operatorname{ReLU}\!\left(a_m^{(l)}\right)$$

**Assume** that $W_{mi}^{(l)}$ are IID with $\mathbb{E}[W_{mi}^{(l)}] = 0$ and $\operatorname{Var}[W_{mi}^{(l)}] = \mathbb{E}[(W_{mi}^{(l)})^2] = \epsilon^2$, independent of the inputs $z_i^{(l-1)}$, and that $z_i^{(l-1)}$ are IID. Because the terms in the sum are independent:

$$\operatorname{Var}\!\left[a_m^{(l)}\right] = \sum_{i=1}^{M^{(l-1)}} \operatorname{Var}\!\left[W_{mi}^{(l)}\,z_i^{(l-1)}\right]$$

Using $\operatorname{Var}[A] = \mathbb{E}[A^2] - \mathbb{E}[A]^2$ and the independence of $W$ and $z$:

$$\operatorname{Var}[Wz] = \mathbb{E}[W^2]\,\mathbb{E}[z^2] - \mathbb{E}[W]^2\,\mathbb{E}[z]^2 = \operatorname{Var}[W]\,\mathbb{E}[z^2] = \epsilon^2\,\mathbb{E}[z^2]$$

Summing the $M^{(l-1)}$ identical terms:

$$\operatorname{Var}\!\left[a_m^{(l)}\right] = M^{(l-1)}\,\epsilon^2\,\mathbb{E}\!\left[\big(z_i^{(l-1)}\big)^2\right]$$

### He Initialization (for ReLU)

We need $\mathbb{E}\big[(z_i^{(l-1)})^2\big] = \mathbb{E}\big[\operatorname{ReLU}(a_i^{(l-1)})^2\big]$. Let $p(a)$ be the density of $a = a_i^{(l-1)}$, symmetric about zero ($p(-a) = p(a)$) with variance $\lambda^2$. Since $\operatorname{ReLU}(a) = 0$ for $a < 0$:

$$\mathbb{E}[z^2] = \int_{-\infty}^{\infty} \operatorname{ReLU}(a)^2\,p(a)\,da = \int_{0}^{\infty} a^2\,p(a)\,da = \frac{1}{2} \int_{-\infty}^{\infty} a^2\,p(a)\,da = \frac{1}{2}\lambda^2$$

Therefore $\operatorname{Var}[a_m^{(l)}] = \frac{M^{(l-1)}}{2}\epsilon^2\lambda^2$. To preserve variance across layers:

$$\frac{M^{(l-1)}}{2}\,\epsilon^2\lambda^2 = \lambda^2 \implies \epsilon^2 = \frac{2}{M^{(l-1)}}$$

**He initialization** samples weights from:

$$W_{mi}^{(l)} \sim \mathcal{N}\!\left(0,\; \frac{2}{M^{(l-1)}}\right) \quad \text{or} \quad W_{mi}^{(l)} \sim \text{Uniform}\!\left[-\sqrt{\frac{6}{M^{(l-1)}}},\; \sqrt{\frac{6}{M^{(l-1)}}}\right]$$

*(Applying Xavier initialization to a 6-layer ReLU network causes activations to progressively shrink toward zero from layer 1 to layer 6, whereas He initialization keeps the Gaussian spread constant across all 6 layers.)*

### Xavier Initialization (for `tanh` / `sigmoid`)

Preserving forward variance needs $\epsilon^2 = 1/M^{(l-1)}$ (fan-in), while preserving backward variance needs $\epsilon^2 = 1/M^{(l)}$ (fan-out). For `tanh`, Glorot and Bengio (2010) compromise:

$$\epsilon^2 = \frac{2}{M^{(l)} + M^{(l-1)}}$$

**Xavier initialization** samples weights from:

$$W_{mi}^{(l)} \sim \mathcal{N}\!\left(0,\; \frac{2}{M^{(l)} + M^{(l-1)}}\right) \quad \text{or} \quad W_{mi}^{(l)} \sim \text{Uniform}\!\left[-\sqrt{\frac{6}{M^{(l)} + M^{(l-1)}}},\; \sqrt{\frac{6}{M^{(l)} + M^{(l-1)}}}\right]$$

### Initialization Comparison & Other Factors

| Scheme | Target Activations | Variance $\epsilon^2$ | Purpose |
| --- | --- | --- | --- |
| **He** | ReLU | $\dfrac{2}{M^{(l-1)}}$ | Compensates for ReLU zeroing out negative half of symmetric pre-activations |
| **Xavier** | `tanh`, `sigmoid` (approx. linear near 0) | $\dfrac{2}{M^{(l)} + M^{(l-1)}}$ | Balances forward (fan-in) and backward (fan-out) variance |

Other factors to consider:

- **Output layer**: often initialized with **smaller** (or zero) weights, so initial predictions are **uncertain** (logits near $0$).
- **Normalization layers**: make training **less sensitive** to initialization scale.
- **Residual connections** (Lecture 15): variance **grows with depth**, so weights are often scaled by variance factor $1/L$ for $L$ residual layers.

---

## Regularization, Normalization & Ensembles (Week 7 Summary)

### Overfitting & Regularization

A network with many parameters can achieve low error on the training set but high error on unseen data — this is **overfitting**. (For example, fitting a 67,000-parameter network to 100 training points produces a jagged decision boundary chasing individual points; training cross-entropy keeps decreasing monotonically toward $0$ across 400 gradient descent steps/epochs, while validation cross-entropy reaches its minimum early around step $\sim 40$ and then climbs steadily.)

**Regularization** is any method that reduces the error on unseen data, usually at the cost of a higher training error.

### Weight Decay ($L_2$ Regularization)

**Weight decay** adds a penalty on the size of the weights to the training error:

$$\tilde{E}(\mathbf{w}) = E_D(\mathbf{w}) + \frac{\lambda}{2}\,\mathbf{w}^\top \mathbf{w}, \qquad \lambda > 0$$

Each gradient descent update also pulls the weights toward zero:

$$\mathbf{w} \leftarrow (1 - \eta\lambda)\,\mathbf{w} - \eta\,\nabla E_D(\mathbf{w})$$

- **Single update**: the step is the vector sum of a pull toward the origin $0$ (scaled by $-\eta\lambda\mathbf{w}$) and the usual negative gradient step $-\eta\nabla E_D(\mathbf{w})$.
- **Many updates**: compared to unregularized gradient descent (which converges directly to the minimum of $E_D$), weight decay settles at a point with **smaller weight norms** and **slightly higher training error**.

---

### Normalization Layers

A **normalization layer** standardizes the activations of a hidden layer after every update, then applies a learned scale $\boldsymbol{\gamma}$ and shift $\boldsymbol{\beta}$. Every layer then receives inputs of the same scale, whatever the weights before it do:

$$\hat{\mathbf{z}}^{(l)} = \frac{\mathbf{z}^{(l)} - \boldsymbol{\mu}}{\sqrt{\boldsymbol{\sigma}^2 + \delta}}, \qquad \tilde{\mathbf{z}}^{(l)} = \boldsymbol{\gamma} \odot \hat{\mathbf{z}}^{(l)} + \boldsymbol{\beta}$$

- *Without normalization*, pre-activations collapse toward a narrow spike at $0$ within layers 2–6.
- *With normalization*, pre-activations maintain a well-scaled distribution centered at $0$ (spanning roughly $[-3, 3]$) across every layer at initialization.

> After *normalization*, random initialization is not as significant as it used to be for the stability problem — but it is still important for solving the <u>symmetry problem</u>!

#### Batch, Layer, and RMS Normalization

| Method | Statistics Computed Over | Normalization Formula | Mean / Variance Shape |
| --- | --- | --- | --- |
| **Batch Normalization** | Each unit across data points in the **mini-batch** | $\hat{\mathbf{z}}_n = \dfrac{\mathbf{z}_n - \boldsymbol{\mu}}{\sqrt{\boldsymbol{\sigma}^2 + \delta}}$ | $\boldsymbol{\mu}, \boldsymbol{\sigma}^2 \in \mathbb{R}^{M^{(l)}}$ (per unit, over mini-batch) |
| **Layer Normalization** | Across the **units of the layer**, separately for each data point | $\hat{\mathbf{z}}_n = \dfrac{\mathbf{z}_n - \mu_n}{\sqrt{\sigma_n^2 + \delta}}$ | $\mu_n, \sigma_n^2 \in \mathbb{R}$ (per sample, over units) |
| **RMS Normalization** | Divides by root mean square of activations; does **not** subtract the mean | $\hat{\mathbf{z}}_n = \dfrac{\mathbf{z}_n}{\sqrt{\operatorname{mean}(\mathbf{z}_n \odot \mathbf{z}_n) + \delta}}$ | Scalar RMS per sample |

---

### Ensembles

An **ensemble** averages the predictions of several models. The average prediction has lower variance than any individual model:

$$p_{\text{ens}}(y \mid \mathbf{x}) = \frac{1}{L}\big(p_1(y \mid \mathbf{x}) + p_2(y \mid \mathbf{x}) + \cdots + p_L(y \mid \mathbf{x})\big)$$

For example, training **10 models**, each on a different bootstrap sample of the same 100 points, yields 10 noisy, high-variance decision boundaries that disagree in sparse regions; **averaging the 10 models** produces a single smoother, lower-variance boundary.

### Dropout

During training, **dropout** randomly sets a subset of the hidden units to zero using a binary mask $\mathbf{r}^{(l)} \in \{0, 1\}^{M^{(l)}}$, where each entry equals $0$ with probability $\rho$ (and $1$ with keep probability $1 - \rho$):

$$\tilde{\mathbf{z}}^{(l)} = \mathbf{r}^{(l)} \odot \mathbf{z}^{(l)}$$

**Example:**

$$\mathbf{z}^{(1)} = \begin{bmatrix} 0.8 \\ 1.2 \\ 0.3 \\ 2.1 \\ 0.5 \end{bmatrix}, \quad \mathbf{r}^{(1)} = \begin{bmatrix} 1 \\ 0 \\ 1 \\ 1 \\ 0 \end{bmatrix} \implies \tilde{\mathbf{z}}^{(1)} = \mathbf{r}^{(1)} \odot \mathbf{z}^{(1)} = \begin{bmatrix} 0.8 \\ 0.0 \\ 0.3 \\ 2.1 \\ 0.0 \end{bmatrix}$$

At test time, no units are dropped, and the activations are multiplied by the keep probability:

$$\text{test time:} \qquad \mathbf{z}^{(l)} \leftarrow (1 - \rho)\,\mathbf{z}^{(l)}$$

#### Dropout as an Ensemble

- Each mask leaves a different sub-network, and all sub-networks share the same weights. Training with dropout therefore trains every sub-network at once.
- At test time, scaling the activations by the keep probability $(1 - \rho)$ approximates averaging the predictions of all sub-networks:

$$\mathbb{E}\!\left[\mathbf{W}^{(l+1)}\big(\mathbf{r}^{(l)} \odot \mathbf{z}^{(l)}\big)\right] = (1 - \rho)\,\mathbf{W}^{(l+1)}\mathbf{z}^{(l)}$$
