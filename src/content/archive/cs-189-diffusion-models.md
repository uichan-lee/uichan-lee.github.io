---
title: "Diffusion Models & Guided Generation"
summary: "Denoising autoencoders and U-Nets, natural image manifolds, closed-form forward noising, exact Gaussian reverse posteriors, noise-prediction training, and DDPM sampling."
date: "2026-11-26"
category: "ml-ds"
legacySlug: "cs-189-diffusion-models"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 14: Diffusion Models (Denoising, Trajectories, Training & Sampling)"
lang: "en"
---

> From text to images

- A $256 \times 256$ color image is $196{,}608$ numbers ($256 \times 256 \times 3$).
- What is the next "token" of an image, and in what order?

---

## Diffusion Models

### Denoising

![[w14-denoising-autoencoder.webp]]

*Figure: Denoising autoencoder architecture — a noisy input image $x + \text{noise}$ is compressed through encoder layers into a low-dimensional information bottleneck, then decoded back to a reconstruction $\hat{x}$ under MSE loss $\|\hat{x} - x\|_2^2$.*

- The goal is **denoising** the image (깨끗한 원본 복원).
  - It is generating an image — an **image-to-image architecture**.
- First part is the **encoder**. A noisy image goes through several layers (e.g., CNN, Transformer, NLP, etc.) and gets condensed into the **Information Bottleneck** (embedding / hidden vector).
  - The *embedding* should be rich enough that we can reconstruct the image back.
- **Bottleneck** reduces dimension, so it drops insignificant details like random noise and keeps only key features of the image.
- **Decoder** rescales the compressed *hidden vector* back to the size of the image, restoring spatial and visual details.

> [!QUESTION]
> Q: An autoencoder with a 16-number bottleneck is trained to denoise handwritten digits. Its outputs come out blurry. What is the most likely reason?
>
> - The squared-error loss needs more epochs to converge
> - The bottleneck cannot carry fine detail, so the decoder fills in an average
> - The added noise was too small to learn from
> - Convolutions cannot represent sharp edges
>
> ---
> Answer: The bottleneck cannot carry fine detail, so the decoder fills in an average.

#### U-Net Architecture

A **U-Net** (Ronneberger et al., MICCAI 2015, [arXiv:1505.04597](https://arxiv.org/pdf/1505.04597)) adds **skip connections** that concatenate high-resolution encoder feature maps ($W \times H$) directly onto matching decoder layers, preserving fine spatial detail while retaining a compressed bottleneck ($W' \times H'$).

![[w14-unet-architecture.webp]]

*Figure: Original U-Net encoder-decoder architecture with `conv 3x3 + ReLU`, `max pool 2x2` downsampling, `up-conv 2x2` upsampling, `copy and crop` skip connections, and final `conv 1x1` projection.*

- Widely used in image generation (denoising).
- Sometimes we cut off the *decoder part* (`up-conv 2x2`) and attach a classification head for *classification tasks*.

> [!EXAMPLE] From Noise to an Image
> Starting from two seeds of pure RGB Gaussian static, iterative denoising gradually turns random noise into faint color clouds, then emergent silhouettes, and finally crisp autumn trees reflected across a lake.
>
> ![[w14-noise-to-image-mid.webp]]
>
> *Figure: Mid-trajectory snapshot from the iterative denoising sequence as foliage and water reflections emerge from static.*
>
> This required about **1,000 iterations**.

#### Historical Context: 2015 vs. 2020

- The original diffusion paper (*Deep Unsupervised Learning using Nonequilibrium Thermodynamics*, Sohl-Dickstein et al., 2015) was not popular until the 2020s — annual citations stayed near zero before climbing from ~60 (2021) and ~400 (2022) to ~2,050 (2023) and ~3,850 (2024–2025).
- The 2015 samples (left below) are not natural real images — you can't identify objects; they look like abstract random patterns. By contrast, **DDPM** (Jonathan Ho, Ajay Jain, and Pieter Abbeel, UC Berkeley, 2020) produced sharp CelebA faces and diverse CIFAR-10 images.

![[w14-ddpm-2015-vs-2020.webp]]

*Figure: Sample quality leap from Sohl-Dickstein et al. (2015, left) to Ho, Jain, & Abbeel (UC Berkeley, 2020, right).*

---

### From Noise to an Image

Recall the **natural image manifold**:
- Most images in pixel space are pure "noise."
- "Meaningful" images form a low-dimensional manifold within the space of all images.
- Images of a particular class (e.g., cats) fall on manifolds within that manifold.

Diffusion aims to map **random images → the manifold of cat images**:
- Mapping random noise images to cats (the generation direction) is **hard**.
- Mapping cat images to random noise images (adding noise) is **easy**.
- So we construct the forward path from data to noise, and learn to **traverse it backward**.

![[w14-forward-noising-trajectory.webp]]

*Figure: Starting from a clean cat image on the manifold, repeatedly adding small amounts of noise produces an easy step-by-step trajectory out to random noise.*

- We will reverse this same process!

![[w14-reverse-denoising-trajectory.webp]]

*Figure: Reversing the trajectory — a diffusion neural network takes a noisy image and predicts the arrow pointing toward a slightly less noisy image closer to the cat manifold.*

- We train this across lots of different images so the network learns vector fields pointing from noisy space back onto the data manifold from many starting points.

> **Key Idea:** train a neural network to take an image and predict the arrows above — that is, convert a noisy image to a slightly less noisy image closer to the desired image manifold, using the forward noising examples for supervision.

#### Conditioning on Timestep $t$

A **U-Net** (or another image-to-image network) is applied not just once, but repeatedly across many steps so the image becomes slightly less noisy at each step. Because the noise level changes drastically from step to step, we pass a **positionally encoded timestep $t$** (e.g., $t \in \{0, \ldots, 999\}$ for $T = 1000$ steps) as an additional input to the network.

At inference time, starting from different random noise draws (`Noise 1`, `Noise 2`, ...) and walking backward toward the manifold produces distinct, diverse generated images.

---

### Training and Sampling

#### Step 1: One Noising Step

Grab a clean image and add a small amount of Gaussian noise:

$$x_t = \sqrt{\alpha_t}\,x_{t-1} + \sqrt{1 - \alpha_t}\,\epsilon_t, \qquad \epsilon_t \sim \mathcal{N}(0, I)$$

- $x_t$ is the *image at timestep $t$*, ranging from $t = 0$ (clean, no noise added) to $t = T$ (e.g., $100$ or $1000$, full noise). So $x_t$ is noisier than $x_{t-1}$.
- $\alpha_t$ is a fixed number just below $1$ ($\alpha_t < 1$). $\sqrt{\alpha_t}$ keeps most of the previous image (scaled down slightly), and $\sqrt{1 - \alpha_t}$ adds a little fresh Gaussian noise.

Using the Gaussian fact that if $\epsilon \sim \mathcal{N}(0, I)$ then $a + b\epsilon \sim \mathcal{N}(a, b^2 I)$:

$$q(x_t \mid x_{t-1}) = \mathcal{N}\!\left(\sqrt{\alpha_t}\,x_{t-1},\; (1 - \alpha_t)I\right)$$

> Given $x_{t-1}$ (the previous image), the next image is a **random Gaussian draw**!

**Why the square roots?** Scaling by $\sqrt{\alpha_t}$ scales variance by $\alpha_t$, and independent noise adds variance $1 - \alpha_t$:

$$\operatorname{Var}(x_t) = \alpha_t \operatorname{Var}(x_{t-1}) + (1 - \alpha_t) = \alpha_t \cdot 1 + (1 - \alpha_t) = 1 \qquad (\text{if } \operatorname{Var}(x_{t-1}) = 1)$$

Every step keeps total variance fixed at $1$: the signal shrinks, the noise grows, and the overall scale stays constant.

We also want to jump straight from $x_0$ to any $x_t$ without generating $x_1, \ldots, x_{t-1}$ sequentially — both for speed and so we treat each image (at a sampled $t$) as one training point rather than unrolling full trajectories.

---

#### Step 2: Multiple Steps at Once

Consider two consecutive steps:

$$x_1 = \sqrt{\alpha_1}\,x_0 + \sqrt{1 - \alpha_1}\,\epsilon_1$$

$$x_2 = \sqrt{\alpha_2}\,x_1 + \sqrt{1 - \alpha_2}\,\epsilon_2$$

Substituting $x_1$ into $x_2$:

$$x_2 = \sqrt{\alpha_2}\!\left(\sqrt{\alpha_1}\,x_0 + \sqrt{1 - \alpha_1}\,\epsilon_1\right) + \sqrt{1 - \alpha_2}\,\epsilon_2 = \sqrt{\alpha_1\alpha_2}\,x_0 + \sqrt{\alpha_2(1 - \alpha_1)}\,\epsilon_1 + \sqrt{1 - \alpha_2}\,\epsilon_2$$

Two independent Gaussian noises combine into a single Gaussian whose variance is the sum of their variances:

$$\alpha_2(1 - \alpha_1) + (1 - \alpha_2) = \alpha_2 - \alpha_1\alpha_2 + 1 - \alpha_2 = 1 - \alpha_1\alpha_2$$

Therefore:

$$x_2 = \sqrt{\alpha_1\alpha_2}\,x_0 + \sqrt{1 - \alpha_1\alpha_2}\,\epsilon$$

Defining the cumulative product $\bar{\alpha}_t = \alpha_1 \alpha_2 \cdots \alpha_t$ (how much of the original image remains after $t$ steps), we obtain the closed-form forward process for any $t$:

$$x_t = \sqrt{\bar{\alpha}_t}\,x_0 + \sqrt{1 - \bar{\alpha}_t}\,\epsilon, \qquad q(x_t \mid x_0) = \mathcal{N}\!\left(\sqrt{\bar{\alpha}_t}\,x_0,\; (1 - \bar{\alpha}_t)I\right)$$

- Training jumps straight to any timestep $t$ with a single noise draw — no loop over steps.
- As $t \to T$, since each $\alpha_i < 1$, we have $\bar{\alpha}_T \approx 0 \implies \sqrt{\bar{\alpha}_T} \approx 0$ and $1 - \bar{\alpha}_T \approx 1$, giving $x_T \approx \epsilon \sim \mathcal{N}(0, I)$.

> [!QUESTION]
> Q: To make a training example at $t = 800$, how many noising steps do we run?
>
> - 800
> - 0, we train on $x_0$ directly
> - 1, a single noise draw using $\bar{\alpha}_{800}$
> - 200
>
> ---
> Answer: 1, a single noise draw using $\bar{\alpha}_{800}$.

---

#### Step 3: Reverse One Step

Generation walks backward: given $x_t$, what is $q(x_{t-1} \mid x_t)$? By Bayes' rule:

$$q(x_{t-1} \mid x_t) = \frac{q(x_t \mid x_{t-1})\,q(x_{t-1})}{q(x_t)}$$

The forward step $q(x_t \mid x_{t-1})$ is known from Step 1, but the marginal $q(x_{t-1})$ is unknown (if we had it, we would not need a model).

**Condition on $x_0$:** during training, we know the clean image $x_0$. By Bayes' rule conditioned on $x_0$:

$$q(x_{t-1} \mid x_t, x_0) = \frac{q(x_t \mid x_{t-1}, x_0)\,q(x_{t-1} \mid x_0)}{q(x_t \mid x_0)}$$

Because each forward step only depends on the previous image (Markov property), $q(x_t \mid x_{t-1}, x_0) = q(x_t \mid x_{t-1})$. Now every piece is known from Steps 1 and 2, and the denominator $q(x_t \mid x_0)$ does not depend on $x_{t-1}$:

$$q(x_{t-1} \mid x_t, x_0) \propto q(x_t \mid x_{t-1}) \cdot q(x_{t-1} \mid x_0)$$

**Rewrite Factor 1 as a Gaussian in $x_{t-1}$** (for one pixel, treating $x_t$ and $x_0$ as fixed):

$$q(x_t \mid x_{t-1}) \propto \exp\!\left(-\frac{(x_t - \sqrt{\alpha_t}\,x_{t-1})^2}{2(1 - \alpha_t)}\right) = \exp\!\left(-\frac{(x_{t-1} - x_t/\sqrt{\alpha_t})^2}{2(1 - \alpha_t)/\alpha_t}\right) \propto \mathcal{N}\!\left(x_{t-1};\; \frac{x_t}{\sqrt{\alpha_t}},\; \frac{1 - \alpha_t}{\alpha_t}\right)$$

*(Pulling $-\sqrt{\alpha_t}$ out of the square gives $(x_t - \sqrt{\alpha_t} x_{t-1})^2 = \alpha_t(x_{t-1} - x_t/\sqrt{\alpha_t})^2$, then moving $\alpha_t$ into the denominator.)*

**Factor 2** comes directly from Step 2 evaluated at $t - 1$:

$$q(x_{t-1} \mid x_0) = \mathcal{N}\!\left(x_{t-1};\; \sqrt{\bar{\alpha}_{t-1}}\,x_0,\; 1 - \bar{\alpha}_{t-1}\right)$$

**Multiply the two Gaussians:** the product of two bell curves is another bell curve whose precisions ($1/\text{variance}$) add and whose mean is a precision-weighted average:

$$\frac{1}{\sigma^2} = \frac{1}{\sigma_1^2} + \frac{1}{\sigma_2^2}, \qquad \mu = \sigma^2\!\left(\frac{\mu_1}{\sigma_1^2} + \frac{\mu_2}{\sigma_2^2}\right)$$

![[w14-reverse-gaussian-product.webp]]

*Figure: Multiplying Factor 1 ($q(x_t \mid x_{t-1})$ rewritten as a Gaussian in $x_{t-1}$) and Factor 2 ($q(x_{t-1} \mid x_0)$) yields a narrower normalized Gaussian posterior (green) whose precision is the sum of the two precisions.*

**Combined variance:**

$$\frac{1}{\tilde{\sigma}_t^2} = \frac{\alpha_t}{1 - \alpha_t} + \frac{1}{1 - \bar{\alpha}_{t-1}} = \frac{\alpha_t(1 - \bar{\alpha}_{t-1}) + (1 - \alpha_t)}{(1 - \alpha_t)(1 - \bar{\alpha}_{t-1})} = \frac{1 - \bar{\alpha}_t}{(1 - \alpha_t)(1 - \bar{\alpha}_{t-1})}$$

(using $\alpha_t - \alpha_t\bar{\alpha}_{t-1} + 1 - \alpha_t = 1 - \bar{\alpha}_t$, since $\alpha_t\bar{\alpha}_{t-1} = \bar{\alpha}_t$). Inverting gives:

$$\tilde{\sigma}_t^2 = \frac{(1 - \bar{\alpha}_{t-1})(1 - \alpha_t)}{1 - \bar{\alpha}_t}$$

**Combined mean:**

$$\tilde{\mu}_t = \tilde{\sigma}_t^2\!\left(\frac{\sqrt{\alpha_t}\,x_t}{1 - \alpha_t} + \frac{\sqrt{\bar{\alpha}_{t-1}}\,x_0}{1 - \bar{\alpha}_{t-1}}\right) = \frac{\sqrt{\alpha_t}(1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t}\,x_t + \frac{\sqrt{\bar{\alpha}_{t-1}}(1 - \alpha_t)}{1 - \bar{\alpha}_t}\,x_0$$

Thus, when $x_0$ is known, one reverse step is an **exact Gaussian**:

$$q(x_{t-1} \mid x_t, x_0) = \mathcal{N}\!\left(\tilde{\mu}_t,\; \tilde{\sigma}_t^2 I\right)$$

---

#### Step 4: Remove $x_0$

At generation time, $x_0$ is precisely what we do not have. From Step 2, $x_t = \sqrt{\bar{\alpha}_t}\,x_0 + \sqrt{1 - \bar{\alpha}_t}\,\epsilon$, so solving for $x_0$ gives:

$$x_0 = \frac{x_t - \sqrt{1 - \bar{\alpha}_t}\,\epsilon}{\sqrt{\bar{\alpha}_t}}$$

Substitute this into $\tilde{\mu}_t$ and use $\dfrac{\sqrt{\bar{\alpha}_{t-1}}}{\sqrt{\bar{\alpha}_t}} = \dfrac{1}{\sqrt{\alpha_t}}$:

$$\tilde{\mu}_t = \frac{\sqrt{\alpha_t}(1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t}\,x_t + \frac{\sqrt{\bar{\alpha}_{t-1}}(1 - \alpha_t)}{1 - \bar{\alpha}_t} \cdot \frac{x_t - \sqrt{1 - \bar{\alpha}_t}\,\epsilon}{\sqrt{\bar{\alpha}_t}}$$

Collecting the $x_t$ coefficient (same numerator identity $\alpha_t(1 - \bar{\alpha}_{t-1}) + (1 - \alpha_t) = 1 - \bar{\alpha}_t$):

$$\frac{\sqrt{\alpha_t}(1 - \bar{\alpha}_{t-1})}{1 - \bar{\alpha}_t} + \frac{1 - \alpha_t}{\sqrt{\alpha_t}(1 - \bar{\alpha}_t)} = \frac{\alpha_t(1 - \bar{\alpha}_{t-1}) + (1 - \alpha_t)}{\sqrt{\alpha_t}(1 - \bar{\alpha}_t)} = \frac{1}{\sqrt{\alpha_t}}$$

Collecting the $\epsilon$ coefficient:

$$-\frac{(1 - \alpha_t)\sqrt{1 - \bar{\alpha}_t}}{\sqrt{\alpha_t}(1 - \bar{\alpha}_t)} = -\frac{1 - \alpha_t}{\sqrt{\alpha_t}\sqrt{1 - \bar{\alpha}_t}}$$

So the reverse-step mean depends only on $x_t$ and the noise $\epsilon$ inside $x_t$:

$$\tilde{\mu}_t = \frac{1}{\sqrt{\alpha_t}}\,x_t - \frac{1 - \alpha_t}{\sqrt{\alpha_t}\sqrt{1 - \bar{\alpha}_t}}\,\epsilon$$

**The learned reverse step:** train a neural network $\epsilon_\theta(x_t, t)$ to predict the noise $\epsilon$, and plug it in with variance $\sigma_t^2 = \tilde{\sigma}_t^2$:

$$\mu_\theta(x_t, t) = \frac{1}{\sqrt{\alpha_t}}\,x_t - \frac{1 - \alpha_t}{\sqrt{\alpha_t}\sqrt{1 - \bar{\alpha}_t}}\,\epsilon_\theta(x_t, t)$$

$$p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\!\big(\mu_\theta(x_t, t),\; \sigma_t^2 I\big) \quad \Longrightarrow \quad x_{t-1} = \frac{1}{\sqrt{\alpha_t}}\,x_t - \frac{1 - \alpha_t}{\sqrt{\alpha_t}\sqrt{1 - \bar{\alpha}_t}}\,\epsilon_\theta(x_t, t) + \sigma_t z, \quad z \sim \mathcal{N}(0, I)$$

Because each reverse step adds a fresh random draw $\sigma_t z$, the same starting noise can end at different images.

![[w14-predict-noise-diagram.webp]]

*Figure: In practice, the diffusion network takes $(x_t, t)$ and predicts the total noise $\epsilon$ inside $x_t$, then subtracts a scaled fraction of that predicted noise (plus $\sigma_t z$) to compute $x_{t-1}$.*

#### Algorithm 1: Training a Diffusion Model

```text
repeat:
    x_0 ~ q(x_0)                         # sample a clean training image
    t   ~ Uniform({1, ..., T})           # pick a random timestep
    eps ~ N(0, I)                        # draw Gaussian noise
    Take a gradient descent step on:
        grad_theta || eps - eps_theta(sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * eps, t) ||^2
until converged
```

Equivalently, the training loss is:

$$\nabla_\theta \left\|\epsilon - \epsilon_\theta\!\left(\sqrt{\bar{\alpha}_t}\,\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\,\epsilon,\; t\right)\right\|^2$$

#### Algorithm 2: Sampling from a Diffusion Model

```text
x_T ~ N(0, I)
for t = T, ..., 1:
    z ~ N(0, I) if t > 1, else z = 0
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - ((1 - alpha_t) / sqrt(1 - alpha_bar_t)) * eps_theta(x_t, t)) + sigma_t * z
return x_0
```

- The first term removes a little bit of predicted noise:
  $$\frac{1}{\sqrt{\alpha_t}}\!\left(\mathbf{x}_t - \frac{1 - \alpha_t}{\sqrt{1 - \bar{\alpha}_t}}\,\epsilon_\theta(\mathbf{x}_t, t)\right)$$
- The $+\,\sigma_t \mathbf{z}$ term adds back a small amount of noise to avoid converging to an average image (omitted at the final step $t = 1$).

---

### Conditioning and Guidance

*Note: The Week 14 source lecture captures conclude at Algorithm 2 before covering conditioning and classifier-free guidance.*
