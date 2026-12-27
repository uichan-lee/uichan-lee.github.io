---
title: "Transformers & Attention Mechanisms"
summary: "First-principles derivation of the Transformer architecture from MLP and CNN limitations through scaled dot-product self-attention, multi-head and grouped-query attention, pre-norm residual blocks, RoPE positional encoding, causal masking, and modern decoder-only LLMs with SwiGLU."
date: "2026-10-29"
category: "ml-ds"
legacySlug: "cs-189-transformers-attention"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 10 — Transformers & Self-Attention"
      - "Positional Encoding & RoPE"
      - "Causal Language Models & Decoder-Only Architectures"
lang: "en"
---

> What is **T** in ChatGP**T**?

Deep neural networks **transform raw features**, layer by layer. Each layer produces a different **representation** of the data:

- **Embeddings**: intermediate representations (layers) produced as inputs pass through stacked linear and nonlinear transforms ($x \to a^{(1)} \xrightarrow{h} z^{(1)} \to \dots \to y$).

Final layers represent the *"abstract concepts"* associated with the prediction task (e.g., recognizing a cat).

---

## MLP & CNN Recap

An **MLP (multi-layer perceptron)** is a stack of `[Linear Layer + Non-Linearity]`:

$$
y = \operatorname{ReLU}\!\left(W^{(2)} \operatorname{ReLU}\!\left(W^{(1)} x\right)\right)
$$

- **Strengths**: highly expressive.
- **Weaknesses**:
  - Significant number of parameters (separate weights for every input coordinate/pixel).
  - Fixed input size — feeding a slightly larger image (e.g., $3 \times 4$ instead of $3 \times 3$) introduces pixels without weights, requiring a new model.

> [!QUESTION] If there are $P$ pixels, how many parameters are there in each layer?
> **Answer:** $P^2$ weights per layer (assuming a layer width equal to $P$).

**Convolutional networks** address the fixed-size and parameter explosion issues by "sliding" (convolving) a shared kernel (e.g., $3 \times 3 \times 1$, or $w \times h \times c$ weights) across the input with padding:

- **Strengths**:
  - Parameter efficient via **weight sharing** across spatial locations.
  - Encode **translation equivariance** as an inductive bias.
  - Enable **varying input dimensions** — at least spatially (not along the channel dimension) — without additional training.

> [!QUESTION] Convolution Receptive Field
> What is the width of the **receptive field** (in pixels) of the *top center activation* assuming width-3 convolutions across all 4 stacked layers?
>
> **Answer:** **9 pixels.** Each width-3 layer expands the receptive field by 2 pixels relative to the layer below: $1 \to 3 \to 5 \to 7 \to 9$.

- **Weakness**: builds *local* representations, and only the *top layers* of the network have "full" context (can see the whole input).

Solution: the **Transformer architecture**.

---

## Transformer Architecture

Introduced in *Attention Is All You Need* (Vaswani et al., 2017) for machine translation, the Transformer is the foundational building block of state-of-the-art neural networks across chat, vision, speech recognition, and image/video generation.

![[w10-encoder-decoder-transformer.webp|Original Encoder-Decoder Transformer architecture from Attention Is All You Need alongside an unrolled Spanish-to-English cross-attention translation diagram]]

For both computer vision and language modeling, the model needs to incorporate *context* into token representations:

- **Computer vision**: identifying a patch as a child's face, a school, Spiderman face paint, or a firefighter emblem depends on surrounding patches.
- **Language modeling**: the meaning of *"bank"* changes completely between *"I swam across the river to get to the other **bank**"* and *"I walked across the road to get cash from the other **bank**."*

**Token Embeddings**: the Transformer takes as input a set of $N$ token embedding vectors in $\mathbb{R}^D$ representing the basic building blocks of an image or text:

- **Image patches**: e.g., a $16 \times 16 \times 3$ RGB patch flattened into a $768$-dimensional vector.
- **Text tokens**[^1]: a learned embedding table of size $|\mathcal{V}| \times D$ (e.g., $D = 768$) trained on downstream tasks.

### Basic Setup & Average Pooling Baseline

Given input matrix $\mathbf{X} \in \mathbb{R}^{N \times D}$ (output $\mathbf{Y} \in \mathbb{R}^{N \times D}$), start by extracting each token's "context" vector in isolation with a learned linear projection $\mathbf{W}^{(v)} \in \mathbb{R}^{D \times D_v}$:

$$
\mathbf{V} = \mathbf{X}\mathbf{W}^{(v)}
$$

Focusing on the $n^{\text{th}}$ token $\mathbf{Y}_n$, a naive proposal to incorporate context from all tokens is **average pooling**:

$$
\mathbf{Y}_n = \mathbf{X}_n + \frac{1}{N}\sum_{i=1}^{N} \mathbf{V}_i
$$

This combines all extracted context with no extra parameters and supports arbitrary $N$. **However, not all context is relevant** — averaging *incorrectly* treats every token as equally important, and some context can even be harmful:

- *"I **swam** across the **river** to get to the other **bank**"* — *river* is most important, *swam* is important, filler words are not.
- *"The **food** was **good**, not **bad** at all"* — mixing in *bad* equally can corrupt the representation of *food*.

### Attention: Weighted Averaging of Context

Replace the uniform $\frac{1}{N}$ weights with token-dependent **attention weights** $\alpha_{ni}$:

$$
\mathbf{Y}_n = \mathbf{X}_n + \sum_{i=1}^{N} \alpha_{ni}\mathbf{V}_i, \qquad \alpha_{ni} \ge 0, \quad \sum_{i=1}^{N} \alpha_{ni} = 1
$$

- A **weighted average** of the context of other tokens.
- **Goal**: assign *large weight* to *relevant tokens* and smaller or near-zero weight to *irrelevant tokens*.

How do we determine $\alpha_{ni}$? Leverage **inner-product search** from **information retrieval (IR)**:

1. Assign a vector **"key"** to each document (token).
2. Construct a **"query"** vector for the token seeking context.
3. Rank relevance in descending order of the inner product (e.g., `Doc3, Doc7, Doc2, Doc1, ...`).

Using learned linear projections $\mathbf{W}^{(k)}, \mathbf{W}^{(q)} \in \mathbb{R}^{D \times D_k}$ (typically $D_k \le D$) and $\mathbf{W}^{(v)} \in \mathbb{R}^{D \times D_v}$:

$$
\mathbf{V} = \mathbf{X}\mathbf{W}^{(v)} \in \mathbb{R}^{N \times D_v}, \qquad
\mathbf{K} = \mathbf{X}\mathbf{W}^{(k)} \in \mathbb{R}^{N \times D_k}, \qquad
\mathbf{Q} = \mathbf{X}\mathbf{W}^{(q)} \in \mathbb{R}^{N \times D_k}
$$

> [!IMPORTANT] Why a Separate Key and Query?
> Separate **key** and **query** linear layers ($\mathbf{W}^{(k)}$, $\mathbf{W}^{(q)}$) allow for **asymmetric queries**: in *"I swam across the river to get to the other bank"*, *bank* can query *river* while *river* can query *swam* — not all relevance relationships are symmetric.

Computing all pairwise inner products yields the score matrix $\mathbf{Z} \in \mathbb{R}^{N \times N}$:

$$
\mathbf{Z} = \mathbf{Q}\mathbf{K}^\top
$$

- Entry $Z_{n,i}$ measures how query $\mathbf{Q}_n$ relates to key $\mathbf{K}_i$.
- **Issue**: $Z_{n,i} \in \mathbb{R}$ can be negative and rows are not guaranteed to sum to $1$.
- **Solution**: apply row-wise **Softmax**, scaled by $\sqrt{D_k}$ so that the variance of the inner product of $D_k$ terms stays close to $1$ and training remains stable:

$$
\boldsymbol{\alpha} = \operatorname{SoftMax}_{\text{row}}\!\left[\frac{\mathbf{Z}}{\sqrt{D_k}}\right], \qquad
\alpha_{ni} = \frac{\exp\!\left(Z_{ni} / \sqrt{D_k}\right)}{\sum_{j=1}^{N} \exp\!\left(Z_{nj} / \sqrt{D_k}\right)}
$$

This defines the **scaled dot-product self-attention layer**:

$$
\operatorname{Attention}[\mathbf{K}, \mathbf{Q}, \mathbf{V}] = \boldsymbol{\alpha}\mathbf{V}, \qquad
(\boldsymbol{\alpha}\mathbf{V})_n = \sum_{i=1}^{N} \alpha_{ni}\mathbf{V}_i = \sum_{i=1}^{N} \left(\operatorname{SoftMax}_{\text{row}}\!\left[\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{D_k}}\right]\right)_{ni}\mathbf{V}_i
$$

![[w10-self-attention-layer.webp|Self-attention layer diagram mapping token embeddings X_1 through X_5 into V, K, Q projections, row-normalized attention weights alpha, and context outputs A_1 through A_5]]

- There are $N$ tokens.
- Each token has a $D_k$-dimensional key and query vector.
- The output $\boldsymbol{\alpha}\mathbf{V}$ has shape $N \times D_v$.
- $\operatorname{Attention}[\mathbf{K}, \mathbf{Q}, \mathbf{V}]$ itself **has no learnable parameters** — only the projection matrices $\mathbf{W}^{(q)}, \mathbf{W}^{(k)}, \mathbf{W}^{(v)}$ do.

#### PyTorch Implementation

```python
def attention(Q, K, V):
    """Scaled dot-product attention.
    Q, K: N x D_k
    V:    N x D_v; row n belongs to token n.
    """
    D_k = Q.shape[1]
    Z = Q @ K.T / math.sqrt(D_k)
    alpha = torch.softmax(Z, dim=1)
    return alpha @ V, alpha
```

#### Parameters & Computation vs. a Dense Layer

Processing $N$ tokens of dimension $D$ (setting $D_k = D_v = D$):

| Metric | Self-Attention | Dense Layer on All $N$ Tokens |
| --- | --- | --- |
| Operation | Project $\mathbf{Q}, \mathbf{K}, \mathbf{V}$ via three $D \times D$ matrices, then $\operatorname{Softmax}[\mathbf{Q}\mathbf{K}^\top / \sqrt{D}]\mathbf{V}$ | Flatten $\mathbf{X} \in \mathbb{R}^{ND}$ and multiply by an $ND \times ND$ matrix |
| Parameters | $3D^2$ (independent of $N$) | $N^2 D^2$ (grows with $N$; fixed input length) |
| Computation | $O(N^2 D)$ for $\mathbf{Q}\mathbf{K}^\top$ and $\boldsymbol{\alpha}\mathbf{V}$ (projections add $O(ND^2)$) | $O(N^2 D^2)$ (a factor of $D$ more than attention) |

For **GPT-2 small** ($N = 1024$, $D = 768$): **1.8 million** parameters for self-attention vs. **618 billion** parameters for a dense layer over all tokens.

---

### Multi-Headed Attention & Efficient Variants

There may be more than one way to *interpret* context (e.g., syntax vs. coreference vs. positional proximity). **Multi-headed attention (MHA)** creates $H$ parallel copies of $\mathbf{K}, \mathbf{Q}, \mathbf{V}$ with separate weight matrices $\mathbf{W}_h^{(q)}, \mathbf{W}_h^{(k)}, \mathbf{W}_h^{(v)}$ (typically with smaller dimension $D_v = D_k = D / H$), concatenates the head outputs, and mixes them with a linear output projection $\mathbf{W}^{(o)}$:

$$
\mathbf{A}_n = \operatorname{concat}\!\left(\mathbf{H}_n^1, \mathbf{H}_n^2, \dots, \mathbf{H}_n^H\right)\mathbf{W}^{(o)}
$$

![[w10-multi-head-attention.webp|Single-head attention compared against H=3 multi-head attention with separate W_h projections concatenated and linearly projected by W^(o)]]

Creating and storing separate $\mathbf{K}$ and $\mathbf{V}$ tensors for every head is memory-intensive during inference. Modern architectures reuse keys and values across multiple query heads:

![[w10-mha-gqa-mqa.webp|Comparison of Multi-Headed Attention, Grouped-Query Attention (GQA), and Multi-Query Attention (MQA) along the expressiveness-efficiency spectrum]]

- **Multi-Headed Attention (MHA)**: 1:1 pairing of Q, K, V heads — most expressive.
- **Grouped-Query Attention (GQA)**: shares K and V heads across groups of Q heads — the default in most modern LLMs.
- **Multi-Query Attention (MQA)**: shares a single K and V head across all Q heads — most memory-efficient.

---

### Transformer Layer

A **Transformer layer** combines multi-head self-attention with a token-level neural network (typically a 2-layer MLP):

- **Why is the MLP needed?** The output of attention is a *linear combination* ($\boldsymbol{\alpha}\mathbf{V}$) of *linear transformations* ($\mathbf{V} = \mathbf{X}\mathbf{W}^{(v)}$), even though $\boldsymbol{\alpha}$ is a nonlinear function of $\mathbf{X}$. The token-wise MLP adds nonlinear feature capacity.
- **Weight sharing within a layer**: every token uses the same MLP weights and the same self-attention weights ($\mathbf{W}^{(v)}, \mathbf{W}^{(q)}, \mathbf{W}^{(k)}$).
- **No weight sharing across layers**: when stacking multiple Transformer layers, *each layer has its own distinct parameters*.
- **Residual connections and normalization** stabilize gradient flow during training.

---

### Post-Norm vs. Pre-Norm

The original Transformer (2017; Bishop Fig. 12.9) applies layer normalization *after* each residual addition (**post-norm**). Current LLMs move normalization to the *input* of each sublayer (**pre-norm**), keeping the residual stream clean (pure additions):

$$
\text{Post-norm: } \mathbf{Z} = \operatorname{LayerNorm}[\operatorname{MHA}(\mathbf{X}) + \mathbf{X}]
\qquad\text{vs.}\qquad
\text{Pre-norm: } \mathbf{Z} = \mathbf{X} + \operatorname{MHA}(\operatorname{LayerNorm}[\mathbf{X}])
$$

![[w10-post-norm-vs-pre-norm.webp|Side-by-side comparison of Post-Norm (2017) and Pre-Norm (current LLMs) Transformer blocks highlighting the clean identity residual stream]]

- **What is used**: pre-norm in nearly every LLM since GPT-2.
- **Why**: gradients reach every layer directly through the identity residual path instead of passing through a chain of normalizations.
- **Effect**: training is stable *without* learning-rate warmup and tolerates larger learning rates. In a 12-layer character-level Transformer ablation (Bishop Ch. 12, Adam, 300 steps, no warmup), post-norm collapses to validation loss $\approx 3.21\text{ nats/char}$ at $\log_2 \eta \ge -9$, whereas pre-norm reaches its minimum ($\approx 1.75\text{ nats/char}$) at $\log_2 \eta = -9$ and continues training cleanly through $\log_2 \eta = -4$ ($\approx 3.07\text{ nats/char}$).

#### Reading the Output of an Encoder (Classification)

To produce a single prediction from $N$ top-layer token embeddings (e.g., image classification), common choices are:

- **Pooling + linear layer**
- **Concatenation + linear layer**
- **Special `<class>` token**: prepend a learned embedding token and pass its final-layer representation to the prediction MLP.

---

### Positional Encoding

Because attention is a weighted sum over tokens, permuting the input tokens simply permutes the outputs — self-attention is **permutation equivariant** (order invariant per output token). That is ideal for *sets*, but breaks *images* and *text* (e.g., *"The food was **good** not **bad** at all!"* vs. *"The food was **bad** not **good** at all!"*, or scrambled image patches).

**Additive positional encoding** injects a positional embedding $\mathbf{r}_n \in \mathbb{R}^D$ into each input embedding:

$$
\tilde{\mathbf{x}}_n = \mathbf{x}_n + \mathbf{r}_n
$$

- *Why not `vstack[x_n, r_n]`?* Concatenation increases model dimensionality, and linear layers would end up linearly combining $\mathbf{x}_n$ and $\mathbf{r}_n$ anyway.
- *Wouldn't addition corrupt $\mathbf{x}_n$?* In high dimensions, $\mathbf{x}_n$ and $\mathbf{r}_n$ are likely to be nearly orthogonal.

An ideal positional encoding should:

1. Provide a *unique representation* $\mathbf{r}_n \in \mathbb{R}^D$ for each location.
2. Be *bounded* on the scale of the original features $\mathbf{x}_n$ (e.g., $[-1, 1]$) for *stable training*.
3. Easily express *relative distance* between tokens (*inductive bias* for images and language).
4. Work for an *arbitrary number of tokens* $N$.

> [!NOTE] Learned Positional Embeddings
> The first GPT model (GPT-1) used **learned positional embeddings**, where each $\mathbf{r}_n \in \mathbb{R}^D$ is initialized to small random values and learned via gradient descent.
>
> - **Strengths**: expressive and easy to implement.
> - **Weaknesses**: the maximum sequence length $N$ must be *known in advance*, and relative distances are not directly encoded (must be learned).

#### Sinusoidal Positional Encoding

The original Transformer adds deterministic sinusoidal waves (like a continuous binary encoding), with hyperparameter $L = 10{,}000$ spanning the frequency range:

$$
r_{ni} = \begin{cases}
\sin\!\left(\dfrac{n}{L^{i/D}}\right), & \text{if } i \text{ is even,} \\[10pt]
\cos\!\left(\dfrac{n}{L^{(i-1)/D}}\right), & \text{if } i \text{ is odd.}
\end{cases}
$$

Inner products between sinusoidal encodings naturally decay with distance, and each frequency $\omega_j = L^{-2j/D}$ traces a point $(\cos(\omega_j n), \sin(\omega_j n))$ on the unit circle. Moving by an offset $k$ rotates every $2 \times 2$ pair by angle $\omega_j k$, independent of $n$:

$$
\begin{bmatrix} \cos(\omega(n+k)) \\ \sin(\omega(n+k)) \end{bmatrix}
=
\begin{bmatrix} \cos(\omega k) & -\sin(\omega k) \\ \sin(\omega k) & \cos(\omega k) \end{bmatrix}
\begin{bmatrix} \cos(\omega n) \\ \sin(\omega n) \end{bmatrix}
\implies \mathbf{r}_{n+k} = \mathbf{R}_k \mathbf{r}_n
$$

Here $\mathbf{R}_k$ is a block-diagonal rotation matrix ($2 \times 2$ rotation blocks along the diagonal, zeros elsewhere) depending *only* on the offset $k$ — allowing linear layers to attend to fixed relative offsets.

#### Rotary Position Embeddings (RoPE)

Instead of adding $\mathbf{r}_n$ to the input once (as in GPT-1–3, BERT, and the original Transformer), **RoPE** (Su et al., *RoFormer*, 2021) rotates the **query** and **key** vectors in **every attention layer** by an angle proportional to token position:

$$
(\mathbf{R}_n \mathbf{q})^\top (\mathbf{R}_m \mathbf{k}) = \mathbf{q}^\top \mathbf{R}_{m-n} \mathbf{k}
$$

![[w10-rope-layer.webp|Transformer layer using Rotary Position Embeddings (RoPE), applying block-diagonal rotations R_n and R_m to Q and K in every layer while leaving V unrotated]]

- Splitting $\mathbf{q}, \mathbf{k}$ into $D_k/2$ pairs, pair $i$ rotates by $n\theta_i$ with $\theta_i = L^{-2i/D_k}$ — like clock hands, fast pairs separate nearby positions while slow pairs distinguish distant ones.
- $\mathbf{v}$ is **not** rotated: position controls *who* is read, not *what* is read.
- **No learned parameters**; **relative by construction** (scores depend only on $m - n$).
- Context length can be extended after training by rescaling $\theta_i$.

#### Choosing a Position Encoding

| Encoding | Used By | Main Property |
| --- | --- | --- |
| **Learned absolute** | GPT-1 to GPT-3, BERT, ViT | Limited to training length |
| **Sinusoidal** | Original Transformer | No parameters, added once to $\mathbf{x}_n$ |
| **Relative bias** | T5 | Learned bias per offset bucket |
| **RoPE** | Nearly all LLMs since 2023 (Llama, Qwen, Mistral, DeepSeek) | Relative by construction, applied to $\mathbf{Q}$ and $\mathbf{K}$ every layer |

---

### Encoder Transformer Summary

An **encoder Transformer** constructs input embeddings (e.g., pixel patches), applies positional encoding, runs repeated bidirectional Transformer blocks, and reads the final representations via pooling or a special token. This design is standard for **computer vision** and **language embedding** tasks.

---

## Causal Language Models

A **Large Language Model (LLM)** is *large* (billions of parameters; the largest open models exceed a trillion) and models the probability of the next token conditioned on ordered context:

$$
\Pr\!\left(\text{"EECS-189"} \;\middle|\; \text{"The best class at UC Berkeley is"}\right)
$$

Predicting the next token encodes factual knowledge (e.g., *"The capital of California is Sacramento"* vs. earlier capitals San Francisco 1862, Benicia 1853, Vallejo 1852) and supports answering questions, writing stories, and solving tasks.

### Subword Tokenization & BPE

Models operate on **tokens** (words, word parts, punctuation, and special characters), not whole words — e.g., `"The smallest tokenizer!"` $\to$ `["The", " small", "est", " token", "izer", "!"]`. Subword vocabularies handle new words, misspellings, and numbers (e.g., Llama-2: 32K $\to$ Llama-3: 128K tokens).

**Byte Pair Encoding (BPE)**:
1. Initialize the vocabulary with all 256 byte values so any text (including emoji) can be encoded.
2. Repeatedly find the most frequent adjacent pair of tokens and merge them into a new token (e.g., in *"Peter Piper picked a peck of pickled peppers"*, merging frequent pairs like `pe`, `ck`, `pi`, `ed`, `er`).

### Autoregressive Decoding

Basic **autoregressive decoding** generates text one token at a time:

1. **Compute the probability** distribution over the next token: tokenize context $\to$ embedding lookup $\to$ $L$ decoder blocks $\to$ project final token's $D$-dim vector by the transposed embedding table ($D \times |\mathcal{V}|$, weight tying) $\to$ logits $\to$ Softmax.
2. **Select** the next token:
   - Most likely next token (greedy, temperature $0$).
   - Sample from the top likely tokens (top-$k$ or top-$p$), scaled by temperature.
3. **Append the selected token** to the context.
4. **Repeat until** the `<stop>` token is reached.

Because each generated token requires another forward pass, naive autoregressive generation is slow to compute.

---

### Model Training & Masked (Causal) Attention

During training, we pass an entire shifted sequence in parallel — e.g., input `[<start>, the, cat, in, the]` with targets `[the, cat, in, the, hat]` — and minimize **cross-entropy loss (MLE)** at every position simultaneously.

> [!QUESTION] Why is the encoder architecture unsuitable for next-token prediction?
> **Answer:** Past tokens can attend to future tokens, breaking causality. At position `"cat"`, the model can read `"in"` (its own answer!) and trivially learn to copy. At generation time, the next token does not exist yet, so copying fails.

To train all $N$ predictions in one pass without leaking future tokens, add a **causal mask** $\mathbf{M} \in \mathbb{R}^{N \times N}$ to the scaled scores before Softmax:

$$
\operatorname{Attn}[\mathbf{K}, \mathbf{Q}, \mathbf{V}]_n = \sum_{i=1}^{n} \alpha_{ni}\mathbf{V}_i = \sum_{i=1}^{n} \left(\operatorname{SoftMax}_{\text{row}}\!\left[\frac{\mathbf{Q}\mathbf{K}^\top + \mathbf{M}}{\sqrt{D_k}}\right]\right)_{ni}\mathbf{V}_i,
\qquad
M_{ni} = \begin{cases} 0, & i \le n, \\ -\infty, & i > n. \end{cases}
$$

![[w10-causal-masked-attention.webp|Causal masked attention diagram showing attention edges restricted to current and past tokens along with the mask matrix definition]]

In PyTorch, $\mathbf{M}$ is constructed with `torch.triu(torch.full((N, N), float('-inf')), diagonal=1)`:

| Query $\backslash$ Key | Can | you | predict | the | next |
| --- | :---: | :---: | :---: | :---: | :---: |
| **Can** | $0$ | $-\infty$ | $-\infty$ | $-\infty$ | $-\infty$ |
| **you** | $0$ | $0$ | $-\infty$ | $-\infty$ | $-\infty$ |
| **predict** | $0$ | $0$ | $0$ | $-\infty$ | $-\infty$ |
| **the** | $0$ | $0$ | $0$ | $0$ | $-\infty$ |
| **next** | $0$ | $0$ | $0$ | $0$ | $0$ |

Since $\exp(-\infty) = 0$, future tokens receive exact weight $0$ and the remaining row weights still sum to $1$, yielding a lower-triangular attention matrix (example values from lecture):

| Query $\backslash$ Key | Can | you | predict | the | next |
| --- | :---: | :---: | :---: | :---: | :---: |
| **Can** | $1.00$ | $0$ | $0$ | $0$ | $0$ |
| **you** | $0.62$ | $0.38$ | $0$ | $0$ | $0$ |
| **predict** | $0.21$ | $0.47$ | $0.32$ | $0$ | $0$ |
| **the** | $0.12$ | $0.18$ | $0.51$ | $0.19$ | $0$ |
| **next** | $0.08$ | $0.10$ | $0.36$ | $0.30$ | $0.16$ |

Unrolled across $L$ stacked layers, every position emits $\Pr(\text{you} \mid \text{Can})$, $\Pr(\text{predict} \mid \text{Can you})$, $\Pr(\text{the} \mid \text{Can you predict})$, $\Pr(\text{next} \mid \text{Can you predict the})$ in a single parallel forward pass.

---

### Modern Decoder-Only LLMs & SwiGLU

While the original Transformer paired an encoder (reading the input sequence) with a decoder (cross-attending to encoder states to generate output), **modern LLMs are decoder-only**, combining:

- Pre-norm residual blocks with **RMSNorm**
- **RoPE** and **Grouped-Query Attention (GQA)**
- **Gated MLPs (SwiGLU)** (and, in sparse architectures, Mixture of Experts)

![[w10-modern-decoder-only.webp|Modern decoder-only LLM architecture showing BPE embeddings, repeated RMSNorm + Masked Attention (Q+RoPE, K+RoPE, V) + RMSNorm + SwiGLU FFN blocks, final RMSNorm, linear projection, and Softmax]]

#### Gated MLPs (SwiGLU)

A standard MLP computes $\mathbf{W}_2 \operatorname{ReLU}(\mathbf{x}\mathbf{W}_1)$ with shapes $D \times 4D$ and $4D \times D$. **SwiGLU** (Shazeer, 2020) splits the hidden projection into two branches, using one as an elementwise gate on the other:

$$
\operatorname{SwiGLU}(\mathbf{x}) = \left(\operatorname{Swish}(\mathbf{x}\mathbf{W}_1) \odot (\mathbf{x}\mathbf{W}_3)\right)\mathbf{W}_2, \qquad
\operatorname{Swish}(a) = a\,\sigma(a)
$$

- **Swish** is a smooth version of ReLU (close to ReLU for large $|a|$, smooth near $0$ with a slight dip below $0$).
- Choosing hidden width $H = \frac{8}{3}D$ keeps the total parameter count of the three matrices ($\mathbf{W}_1, \mathbf{W}_3 \in \mathbb{R}^{D \times H}$, $\mathbf{W}_2 \in \mathbb{R}^{H \times D}$) equal to the two $D \times 4D$ matrices of a standard MLP.
- **Why gate?** A single unit $\operatorname{ReLU}(\mathbf{w}^\top \mathbf{x})$ only thresholds one direction, so modeling multiplicative interactions like $x_1 x_2$ ("A and B") requires many ReLU units. SwiGLU directly multiplies two projections, achieving over $10\times$ lower MSE on learning $y = x_1 x_2$ from $\mathbf{x} \in \mathbb{R}^{16}$ at the same parameter budget.
- **In practice**: SwiGLU is used in Llama, Qwen, Mistral, and DeepSeek; GeGLU (GELU gate) in Gemma; plain GELU MLP in GPT-3.

[^1]: Typically, language models represent *word parts* (subword tokens), not whole words.
