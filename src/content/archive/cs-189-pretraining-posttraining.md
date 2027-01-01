---
title: "LLM Pre-Training & Post-Training"
summary: "How modern foundation models are trained at scale: tokenization and embedding lookup, masked and contrastive (CLIP) pre-training, web-scale corpus filtering, Kaplan and Chinchilla scaling laws, inference-aware compute budgets, muP hyperparameter transfer, supervised fine-tuning (SFT), chat templates, and LoRA adapters."
date: "2026-11-05"
category: "ml-ds"
legacySlug: "cs-189-pretraining-posttraining"
attachmentDir: "cs-189"
sourceCourse: "CS 189"
sources:
  - course: "CS 189"
    term: "Fall 2026"
    chapters:
      - "Week 11 — Pre-Training & Data Pipelines"
      - "Scaling Laws, Compute-Optimal Training & μP"
      - "Post-Training, SFT & LoRA"
lang: "en"
---

### Recap: Forward Generation & Token Embeddings

Given a context string such as `"the cat in the"`, a causal Transformer tokenizes it into IDs (`[142, 307, 153, 142]`), looks up each ID's row vector from a learned embedding table, passes the sequence through $L$ masked-attention Transformer blocks, projects the final token's $D$-dimensional representation through the learned embedding table ($D \times V$) to obtain vocabulary logits, and applies Softmax to get next-token probabilities.

> [!NOTE] Embedding Table & BPE Tokenization
> Embedding table: $E \in \mathbb{R}^{V \times D}$, where:
> - $V$ = vocabulary size (total number of distinct tokens)
> - $D$ = embedding dimension (length of each token vector)
>
> Vocabularies consist of **tokens**, not whole words. A popular construction algorithm is **Byte Pair Encoding (BPE)**, which starts from all 256 byte values (so any text, including emoji, can be encoded) and iteratively merges the most frequent adjacent pair (e.g., merging `pe`, `ck`, `pi`, `ed`, `er` in *"Peter Piper picked a peck of pickled peppers"*).
>
> How does the embedding table learn? We collect a large corpus from the internet, books, Wikipedia, code, etc. Suppose a training sentence is `The cat drinks milk`, tokenized as:
>
> ```text
> The   cat   drinks   milk
>  ↓     ↓      ↓       ↓
> 142   307    510     820
> ```
>
> The resulting next-token input/target pairs are:
>
> | Input (Token IDs) | Target (Next Token) |
> | --- | --- |
> | `[142]` | `307` (`cat`) |
> | `[142, 307]` | `510` (`drinks`) |
> | `[142, 307, 510]` | `820` (`milk`) |
>
> Standard LLM pre-training then updates the embedding table and all Transformer parameters jointly via **forward propagation and backpropagation** over the full sequence.

---

## Pre-Training

> What is ChatGPT?
>
> - **Chat**: natural language system
> - **G — Generative**: designed to model the creation of text
> - **P — Pre-trained**: trained on lots of naturally occurring data
> - **T — Transformer**: a kind of neural network architecture
>
> ChatGPT is just one example of a **Large Language Model (LLM)**.

### Pre-Training Objectives Across Architectures

1. **Encoder-only (Masked Language Modeling, e.g., BERT)**: bidirectional attention predicts a randomly masked subset (~15%) of tokens from both left and right context, e.g.:

   $$
   \Pr(\text{"United"} \mid \text{"We the people of the [MASK] states"})
   $$

2. **Contrastive Multimodal Pre-Training (CLIP)**: collects 400M `(image, text)` pairs from the web without manual labels (the caption is the supervision). A Vision Transformer (ViT) encodes images into $I_i$ and a Text Transformer encodes captions into $T_j$, forming an $N \times N$ similarity matrix with learned temperature $\tau$:

$$
s_{ij} = \frac{I_i \cdot T_j}{\tau}
$$

![[w11-clip-contrastive.webp|CLIP contrastive pre-training using a ViT image encoder and text encoder to pull matching diagonal pairs together and push off-diagonal pairs apart]]

Training minimizes the symmetric softmax cross-entropy loss so each image picks its matching caption (row-wise) and each caption picks its matching image (column-wise):

$$
\mathcal{L} = -\sum_{i=1}^{N} \log \frac{\exp(s_{ii})}{\sum_{t=1}^{N} \exp(s_{it})}
- \sum_{t=1}^{N} \log \frac{\exp(s_{tt})}{\sum_{i=1}^{N} \exp(s_{it})}
$$

CLIP trained with massive batches of $32{,}768$ pairs.

3. **Decoder-only Generative Pre-Training (GPT / Llama / Qwen)**: uses causal masked attention ($M_{ni} = -\infty$ for $i > n$) and maximizes next-token likelihood on raw passages — *every token is a training example*:
   - $\Pr(\text{"We"} \mid \text{""})$
   - $\Pr(\text{"the"} \mid \text{"We"})$
   - $\Pr(\text{"People"} \mid \text{"We the"})$
   - $\Pr(\text{"of"} \mid \text{"We the People"})$
   - $\Pr(\text{"the"} \mid \text{"We the People of"})$

### Pre-Training Data & Filtering Pipelines

Modern LLMs train on trillions of tokens curated to expose generalizable patterns. For reference, **OpenAI's GPT-3** data mix totaled 300B training tokens:

| Dataset | Quantity (tokens) | Weight in Training Mix | Epochs Elapsed (for 300B tokens) |
| --- | :---: | :---: | :---: |
| Common Crawl (filtered) | 410 billion | 60% | 0.44 |
| WebText2 (Reddit links) | 19 billion | 22% | 2.9 |
| Books1 | 12 billion | 8% | 1.9 |
| Books2 | 55 billion | 8% | 0.43 |
| Wikipedia | 3 billion | 3% | 3.4 |

By comparison, **Llama 3.1 (2024, open weights, 405B parameters)** trained on **15.6T tokens** using **16K H100 GPUs** (~\$25K each) for **30.8M H100 GPU hours**.

#### Common Crawl & Web Filtering

**Common Crawl** is a nonprofit that crawls the web roughly once a month (April 2026: 2.19B pages, 372 TB; ~300B pages total) as raw HTML and extracted text. Most raw web pages contain menus, cookie banners, ads, spam, and duplicates, and more sites now opt out via `robots.txt` or Terms of Service.

Turning raw web HTML into clean training text requires a multi-stage pipeline:

1. **Extract text**: HTML to prose (`trafilatura`, `jusText`) — keep the article, drop navigation and ads.
2. **Language ID**: text classifier keeping e.g. $p(\text{English}) > 0.65$.
3. **Rule filters**: e.g., $\ge 3$ sentences, lines ending in punctuation, no `"lorem ipsum"`.
4. **Safety**: URL blocklists, toxicity filtering, masking emails and IP addresses.
5. **Deduplicate**: **MinHash** to remove near-duplicate pages.
6. **Quality classifier**: retain pages resembling high-quality writing.

Yields across major open web datasets:

- **C4 (2019)**: 1 crawl — 1.4T tokens in $\to$ 156B out (11%).
- **FineWeb (2024)**: 96 crawls $\to$ 15T tokens out.
- **DCLM (2024)**: 240T tokens in $\to$ 3.8T kept by a quality classifier (under 2%).
- **Nemotron-CC (2024)**: filter less, rephrase more $\to$ 6.3T tokens.

#### Open Data Mixes & Mid-Training

| Corpus | Total Size | Composition |
| --- | :---: | --- |
| **Allen AI OLMo 2** | 3.9T tokens | Filtered web (DCLM) 95%, code 2.1%, papers 2.0%, math 0.6%, Wikipedia 0.1% |
| **Nvidia Nemotron** | 6.5T tokens | Web 52%, rephrased web 19%, generated Q&A 19%, math 6.1%, code 2.7%, SFT-style 1.3% |

- OLMo 2 is dominated by filtered web data (with small but high-leverage slices of code, papers, and math), whereas Nemotron is nearly half **synthetic** (LLM-rephrased web pages and generated Q&A).
- **Mid-training**: both finish pre-training on a smaller, higher-quality mix (e.g., OLMo 2: 50B–300B tokens of top web, papers, and math).

> [!WARNING] Books, Copyright & Shadow Libraries
> Books provide long, carefully edited text, but most are copyrighted:
> - **Shadow libraries** (e.g., Anna's Archive) copy books without permission: LibGen (~4M books, 2019), Sci-Hub (~88M papers, 2022).
> - **Books3 (2020)**: 196K books inside The Pile; taken down after lawsuits.
> - **Anthropic (2025)**: training on books ruled fair use, but downloading pirated copies was not; settled for \$1.5B.
> - **Meta (2025)**: training ruled fair use on the evidence presented; claims regarding torrenting continue.
> - **NVIDIA (2026, alleged)**: lawsuit alleges NVIDIA sought bulk access to Anna's Archive (disputed by NVIDIA).
>
> What is legally permissible to train on remains actively litigated in court.

---

### Bigger Model vs. More Training (Scaling Laws)

Two landmark findings shape how compute is allocated in pre-training (**Kaplan et al., Jan 2020**; *Train Large, Then Compress*, Feb 2020; **Chinchilla / Hoffmann et al., Mar 2022**):

1. Loss decreases predictably as a power law of **model size**, **compute**, and **training data**.
2. Kaplan (2020) favored training *larger* models for fewer steps; **Chinchilla (2022)** revised this, showing that model size and training tokens should scale together — a 70B Chinchilla model trained on $4\times$ more data outperformed Gopher (280B), GPT-3 (175B), and MT-NLG (530B) at equal compute.

#### Fitting a Scaling Law

Fit a parametric loss model on small runs, then extrapolate to predict the performance of an expensive large run:

$$
\operatorname{Loss}(P, T) = E + \frac{A}{P^\alpha} + \frac{B}{T^\beta}
$$

- $E$: irreducible entropy loss of natural language
- $P$: number of model parameters
- $T$: number of training tokens
- $A, \alpha, B, \beta$: empirically fitted constants

![[w11-scaling-law-fit.webp|Power-law scaling fit extrapolating test loss from small training runs up to 10^21 FLOPs to predict loss at 10^25 FLOPs]]

#### Compute vs. Parameters and Tokens ($C \approx 6PT$)

Most parameters live in matrix products $\mathbf{y} = W\mathbf{x}$ with $W \in \mathbb{R}^{m \times n}$. Each weight requires one multiply and one add (2 FLOPs) per product:

- **Forward pass** ($W\mathbf{x}$): $2mn$ FLOPs per matrix $\implies 2P$ FLOPs/token.
- **Backward pass** (with upstream gradient $\mathbf{g} \in \mathbb{R}^m$):
  - Weight gradient $\mathbf{g}\mathbf{x}^\top$: outer product $\implies 2mn = 2P$ FLOPs/token.
  - Adjoint term $W^\top \mathbf{g}$: matrix product $\implies 2mn = 2P$ FLOPs/token.
  - Total backward: $\approx 4P$ FLOPs/token.
- **Total training compute**: $6P$ FLOPs per token $\times$ $T$ tokens:

$$
C \approx 6PT
$$

#### Compute-Optimal Training (Chinchilla Rule)

For a fixed compute budget $C = 6PT$, a larger model *must* train on fewer tokens, creating a U-shaped IsoFLOP curve with a unique optimal model size. Under the **Chinchilla rule**, parameters and tokens scale in lockstep at roughly **20 tokens per parameter**:

![[w11-chinchilla-isoflop.webp|Chinchilla IsoFLOP curves showing test loss versus parameters P across budgets from 10^19 to 10^23 FLOPs with the compute-optimal frontier]]

#### Tokens per Parameter in Practice

Modern models routinely train **far beyond** 20 tokens per parameter:

![[w11-tokens-per-param.webp|Training tokens versus model parameters across frontier LLMs relative to the 20 tokens-per-parameter Chinchilla line]]

| Model (Year) | Tokens / Parameter |
| --- | :---: |
| GPT-3 (2020) | 1.7 |
| Gopher (2021) | 1.1 |
| Chinchilla (2022) | 20 |
| LLaMA 65B (2023) | 22 |
| Llama 2 70B (2023) | 29 |
| Llama 3.1 405B (2024) | 39 |
| Llama 3 8B (2024) | 1,875 |
| Qwen3 8B (2025) | 4,390 |

**Why train smaller models for longer?** Because **inference cost** dominates once a model is deployed to millions of users:

$$
\text{Total Compute Cost} \approx \underbrace{6PT}_{\text{training}} + \underbrace{2PI}_{\text{serving } I \text{ tokens}}
$$

For the same target loss, the more tokens $I$ a model will serve over its lifetime, the cheaper it is to train a *smaller* model on *more* tokens (e.g., training only $\to$ 30B at 19 tok/param; serving $10^{12}$ tokens $\to$ 20B at 46 tok/param; serving $10^{13}$ tokens $\to$ 11B at 216 tok/param):

![[w11-inference-compute-tradeoff.webp|Relative total compute (training plus serving 10^12 or 10^13 tokens) versus parameter count at fixed target loss]]

#### Predicting Hyperparameters at Scale ($\mu$P)

The largest model is far too expensive to hyperparameter-sweep directly. Under **standard parameterization**, the optimal learning rate *drifts* downward as width increases. **Maximal Update Parameterization ($\mu$P)** rescales per-layer learning rates so the optimal learning rate *stays fixed* across widths — letting teams **tune small and reuse at scale**:

![[w11-mup-hyperparams.webp|Validation loss versus log2 learning rate across widths 64 to 4096 under standard parameterization (drifting optimum) versus muP (aligned optimum)]]

#### Pre-Training Takeaways

- **One objective**: predict the next token on a huge, diverse corpus; every token is a training example.
- **Loss is predictable**: fit a scaling law on small runs to choose model size and data budget.
- **Spend compute wisely**: $C \approx 6PT$; compute-optimal is ~20 tok/param, while heavily served models train smaller and longer.
- **Tune small, reuse at scale**: with $\mu$P, the optimal learning rate transfers across widths.

---

## Post-Training

Pre-training absorbs everything humanity has written (Shakespeare, Einstein, Wikipedia, Reddit, textbooks, code, news, and darker corners of the web) — forming a *prior on what humanity would say next*, but without purpose, polish, or alignment with desired values. **A pre-trained base model alone cannot chat:**

- **You ask**: *"What is attorney-client privilege?"*
- **Pre-trained model replies**: *"Why is it important? Provide a concise example for full credit on this exam."* (continuing it as a question sheet rather than answering).

Two primary post-training paradigms turn a base model into an assistant:

1. **Demonstration (SFT)**: show good answers; the model learns to imitate them.
2. **Reinforcement Learning (RL)**: let the model attempt tasks and reward successful attempts. *(Preference learning — RLHF and DPO — combines both by learning rewards from comparisons.)*

![[w11-instructgpt-recipe.webp|The three-step InstructGPT recipe (SFT, Reward Model from human rankings, PPO RL) that preceded ChatGPT]]

### Supervised Fine-Tuning (SFT)

In **SFT**, the conversation is formatted into a single token sequence using special role delimiters. Only **response tokens** $\mathbf{y}$ contribute to the cross-entropy loss; prompt tokens $\mathbf{x}$ serve purely as context so the model learns *to respond, not to imitate the user*:

$$
E(\mathbf{w}) = -\sum_{(\mathbf{x}, \mathbf{y})} \sum_{t=1}^{T} \ln p(y_t \mid \mathbf{x}, y_{<t}, \mathbf{w})
$$

#### Chat Templates

Example using **Qwen3's ChatML-based template** (here with an empty `<think>` reasoning block; generation halts upon emitting `<|im_end|>`):

```text
<|im_start|>user
What is attorney-client privilege?<|im_end|>
<|im_start|>assistant
<think>

</think>

It protects confidential communication between a lawyer and a client.<|im_end|>
```

#### SFT Recipe & Published Hyperparameters

- **Learning rate**: ~10$\times$ lower than pre-training (full fine-tuning: $10^{-5}$ to $2 \times 10^{-5}$).
- **Warmup & schedule**: short warmup (~3% of steps), then cosine or linear decay toward zero.
- **Epochs**: 1 to 3 (more passes only for tiny datasets).
- **Batch size**: 32 to 128 conversations, AdamW, loss masked to response tokens only.

| Model | Examples | Epochs | Peak Learning Rate | Schedule |
| --- | :---: | :---: | :---: | --- |
| InstructGPT (2022) | ~13K | 16 | $9.65 \times 10^{-6}$ (1.3B, 6B) | cosine, no warmup |
| Alpaca (2023) | 52K | 3 | $2 \times 10^{-5}$ | cosine, 3% warmup |
| LIMA (2023) | 1K | 15 | $10^{-5} \to 10^{-6}$ | linear, no warmup |
| Llama 2-Chat (2023) | 27.5K | 2 | $2 \times 10^{-5}$ | cosine |
| Tülu 3 8B (2024) | 939K | 2 | $5 \times 10^{-6}$ | linear, 3% warmup |

- Data sizes span 1K to ~1M examples; **quality matters more than size** (e.g., LIMA).
- Smaller datasets take more epochs; larger datasets take 1–2. Peak LR sits near $10^{-5}$, lower for larger models.

#### What to Watch While Fine-Tuning

- **Overfitting**: held-out loss/perplexity can *rise* while answer quality still improves (in LIMA 65B, validation PPL climbed from ~5 at step 60 to >10 at step 420 while ChatGPT-rated generation quality rose from ~3.9 to ~4.15). *Pick checkpoints by reading samples, not by loss alone.*
- **Forgetting**: general skills (math, coding) can degrade. Benchmark before and after; use lower LR, fewer epochs, or mix in general data.
- **Format bugs**: wrong chat template, accidentally computing loss on prompt tokens, or missing end-of-turn tokens (causing runaway generation).
- **Safety drift**: even harmless fine-tuning data can weaken refusals; always re-run a safety evaluation suite.

### LoRA Fine-Tuning (Low-Rank Adapters)

Rather than updating all parameters in $\mathbf{W} \in \mathbb{R}^{D \times D}$, **LoRA** freezes $\mathbf{W}$ and learns a low-rank update $\mathbf{A}\mathbf{B}$:

$$
\mathbf{W}' = \mathbf{W} + \frac{\alpha}{r}\mathbf{A}\mathbf{B}, \qquad
\mathbf{A} \in \mathbb{R}^{D \times r}, \quad \mathbf{B} \in \mathbb{R}^{r \times D}, \quad r \ll D
$$

![[w11-lora-adapter.webp|LoRA adapter diagram showing frozen pretrained weights W in parallel with trainable low-rank matrices A and B initialized so B = 0]]

- **Initialization**: set $\mathbf{B} = \mathbf{0}$ so training starts *exactly* at the pre-trained model, while $\mathbf{A} \sim \mathcal{N}(0, \sigma^2)$ is random so $\mathbf{B}$ receives a nonzero gradient on step 1.
- **Scaling**: $\alpha / r$ keeps the update magnitude steady as rank $r$ changes (common: $r = 8$ to $64$, with $\alpha$ initialized to $r$).
- **Placement**: original LoRA (2021) adapted only attention matrices $\mathbf{W}_Q$ and $\mathbf{W}_V$; modern practice adapts *every* linear layer ($\mathbf{W}_Q, \mathbf{W}_K, \mathbf{W}_V, \mathbf{W}_O$, plus MLP gate, up, and down projections — excluding embedding tables).
- **Zero inference overhead**: after training, merge $\mathbf{W} + \frac{\alpha}{r}\mathbf{A}\mathbf{B}$ into a single matrix — or apply multiple adapters dynamically on the fly for the same base model.

### Where Does SFT Data Come From?

| Source | Description | Example |
| --- | --- | --- |
| **Human-written** | Contractors author ideal responses to real prompts | InstructGPT (~13,000 demos) |
| **Distillation** | Copy answers produced by a stronger model | Vicuna (70,000 shared ChatGPT conversations) |
| **Synthetic** | An LLM generates new instructions and answers from seed prompts | Self-Instruct / Alpaca (52,000 from 175 seeds) |
| **Rejection sampling** | Sample many candidate answers; keep those accepted by a verifier | Bridge to RL |

Most open models **mix all four**; *quality and diversity matter more than size*.
