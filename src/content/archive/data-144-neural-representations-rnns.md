---
title: "Neural Representations, Word2Vec, Visualization & RNNs"
summary: "Feed-forward neural networks and backpropagation, distributed word representations via skip-gram Word2Vec, dimensionality reduction for visualizing embeddings (PCA, autoencoders, t-SNE), and recurrent neural networks with shared weights across time."
date: "2026-11-19"
category: "ml-ds"
legacySlug: "data-144-neural-representations-rnns"
attachmentDir: "data-144"
sourceCourse: "DATA 144"
sources:
  - course: "DATA 144"
    term: "Fall 2026"
    chapters:
      - "Week 5: Neural Networks"
      - "Week 10: Skip-grams & Word2Vec"
      - "Week 11: Dimensionality Reduction & Visualization"
      - "Week 13: Recurrent Neural Networks"
lang: "en"
---

This chapter synthesizes four UC Berkeley DATA 144 (Fall 2026) lectures tracing a single arc: how neural networks transform discrete inputs into continuous matrix operations, learn **distributed representations** from unlabeled co-occurrence (Word2Vec), project high-dimensional embeddings into interpretable 2D spaces, and extend feed-forward layers across time via **Recurrent Neural Networks (RNNs)**.

---

## 1. Feed-Forward Neural Networks *(Week 5)*

### Core Terminology & Ecosystem

- **Edge / weight** (coefficient, parameter), **node**, **layer**, **activation function**, and **loss**.
- **Hardware**: NVIDIA GPUs designed for 3D graphics rendering excel at the dense matrix–vector multiplications underlying neural network forward and backward passes.
- **Software ecosystems**: Frameworks such as *PyTorch*, *Keras*, *TensorFlow*, and *Caffe* dramatically speed up prototyping (though large companies often replace or heavily optimize them in production, where prototyping speed trades off against runtime optimization).

### The Perceptron (Node)

A single artificial neuron executes two steps:

1. **Weight initialization**: initialize incoming weights $w_{ij}$ and bias $\theta_j$.
2. **Forward propagation**: compute a weighted sum plus bias, then pass it through a nonlinear "squashing" activation function:

$$
I_j = \sum_i w_{ij} O_i + \theta_j, \qquad O_j = \sigma(I_j) = \frac{1}{1 + e^{-I_j}}
$$

### Common Activation Functions

![[d144-new-activation-functions.webp]]

*Figure 1 — Comparison of four standard neural network activation functions: sigmoid, tanh, ReLU, and softplus.*

| Activation | Formula $f(x)$ | Output Range | Key Property |
| :--- | :--- | :--- | :--- |
| **Sigmoid** | $\dfrac{1}{1 + e^{-x}}$ | $(0, 1)$ | Squashes real logits into binary probability range |
| **Tanh** | $\dfrac{e^{x} - e^{-x}}{e^{x} + e^{-x}}$ | $(-1, 1)$ | Zero-centered; standard hidden activation in vanilla RNNs |
| **ReLU** | $\max(0, x)$ | $[0, \infty)$ | Piecewise linear; avoids positive-side saturation |
| **Softplus** | $\ln(1 + e^{x})$ | $(0, \infty)$ | Smooth differentiable approximation of ReLU |

### Worked Feed-Forward Progression

#### Linear Layer (Input Size 3 → Output Size 2)

For a one-hot input vector $X$ and weight matrix $W_{xh}$, matrix multiplication simply selects the row corresponding to the active entry—the exact operation accelerated by GPUs:

$$
X = \begin{bmatrix} 0 & 1 & 0 \end{bmatrix}, \qquad
W_{xh} = \begin{bmatrix} 0.6948 & 0.0344 \\ 0.3171 & 0.4387 \\ 0.9502 & 0.3816 \end{bmatrix}, \qquad
h = X W_{xh} = \begin{bmatrix} 0.3171 & 0.4387 \end{bmatrix}
$$

#### Binary Logistic Regression (Without and With Bias)

With a single output node and sigmoid activation, a zero-hidden-layer network reduces to logistic regression:

$$
X = \begin{bmatrix} 0 & 1 & 0 \end{bmatrix}, \qquad
W_{xo} = \begin{bmatrix} 0.6948 \\ -0.3171 \\ -0.9502 \end{bmatrix}, \qquad
O = X W_{xo} = -0.3171
$$

- **Without bias**: $\sigma(O) = \dfrac{1}{1 + e^{-(-0.3171)}} = \mathbf{0.4214}$.
- **With bias** (equivalent to appending a constant "hot" feature input equal to $1$, here weighted by $0.55$):
  $$O = -0.3171 + 0.55 = 0.2329, \qquad \sigma(O) = \mathbf{0.5580}$$

#### Multi-Class (Multinomial) Logistic Regression

To predict among $K$ mutually exclusive categories (e.g., a 3-class one-hot output), add one output node per class and apply the **softmax** activation, taking $\arg\max(\operatorname{softmax}(O))$ as the predicted class:

$$
y_i = \frac{e^{z_i}}{\sum_{j \in \text{Classes}} e^{z_j}}
$$

#### Single-Hidden-Layer Network (3 → 2 → 1)

Extending the linear layer above with a hidden-to-output vector $W_{ho}$ and target $Y = 0$:

$$
h = \begin{bmatrix} 0.3171 & 0.4387 \end{bmatrix}, \qquad
W_{ho} = \begin{bmatrix} 0.20 \\ -0.55 \end{bmatrix}, \qquad
O = h W_{ho} = -0.177865 \approx -0.1779
$$

Applying sigmoid to the rounded logit $-0.1779$ gives $\sigma(O) = \mathbf{0.4556}$ (unrounded: $0.4557$), with slide error illustrated as $|\sigma(O) - Y| = 0.4556$.

### Training, Generalization & Design Trade-offs

- **Backpropagation**: iteratively adjusts weights to minimize prediction loss using variants of **Stochastic Gradient Descent (SGD)**—including Momentum, Nesterov Accelerated Gradient (NAG), Adagrad, Adadelta, and RMSprop—to navigate non-convex loss landscapes and saddle points.
- **Overfitting & stopping criteria**: neural networks can easily drive training loss close to zero, so generalizability requires **early stopping** (checking validation error each epoch) or capping the maximum epoch count.
- **Additional training details**: batch size, epoch count, stopping criteria, rules of thumb in network design, computational tractability, GPU acceleration, and framework choice.
- **Depth vs. width**:
  - More **layers** → more opportunities to compose nonlinear functions.
  - More **nodes** → a richer representation space capable of encoding more input features.

> [!NOTE] Contemporary Applications of Neural Networks
> - **AlphaStar** (*StarCraft II*): combines **Long Short-Term Memory (LSTM)** networks with reinforcement learning. Raw spatial observations flow through neural activations to predict win/draw/lose probabilities, considered map locations, and build/train unit actions against professional human players (e.g., MaNa).
> - **AlphaGo Zero** (*Go*): trained via reinforcement learning through **self-play** against itself rather than solely imitating human games. Approximate Elo ratings from the lecture comparison: Crazy Stone (~1,900), AlphaGo Fan (~3,100), AlphaGo Lee (~3,700), AlphaGo Master (~4,800), AlphaGo Zero (~5,200).
> - **OpenAI GPT-3** (*in-context learning*): comparing 1.3B, 13B, and 175B-parameter models across zero-shot, one-shot, and few-shot prompting shows dramatic scale emergence—at **175B parameters**, accuracy rises from ~8% (zero-shot) to ~46% (one-shot with a natural language prompt) to ~66% (few-shot), while 13B peaks near ~25% and 1.3B stays near ~5%.

---

## 2. Distributed Representations & Skip-Gram Word2Vec *(Week 10)*

### Symbolic vs. Connectionist Representations

Cognitive science historically debated two paradigms of knowledge representation:

| Paradigm | Structure | Nature of Representation |
| :--- | :--- | :--- |
| **Symbolic / Graphical** | Directed graph nodes ($K \to Q$) with explicit conditional probabilities (e.g., $P(T \mid \text{prob\_c1})$) | **Localist** — discrete concepts stored at individual nodes |
| **Connectionist (Neural)** | Input $x \to$ hidden layer $h \to$ output $y$ | **Continuous / Distributed** — concepts encoded across patterns of weights and activations |

Key milestones in distributed representations:

- Emergent features in neural networks (*Hopfield, 1982*).
- Distributed representations of familial relationships (*Hinton, 1986*).
- Connectionism vs. classical graph representations debate (*Fodor & Pylyshyn, 1988*).
- Emergent features of expert vs. novice behavior (*Stevens, Lopo, & Wang, 1996*).
- Learning distributed representations from language (*Mikolov et al., 2013*).
- Central to modern AI systems (*ImageNet, AlphaGo, Word2Vec, ChatGPT*)—robust representations learned from **big data**.

### Geometric Offsets & Vector Analogies

In a distributed word embedding space, semantic and syntactic relations emerge as consistent **vector offsets**. For example, the displacement from singular to plural (`bike → bikes`, `mouse → mice`, `goose → geese`, `toad → toads`, `item → items`) points in roughly the same direction. Averaging these pair differences defines a `[plurality]` vector so that:

$$
\text{toad} + [\text{plurality}] \approx \text{toads}, \qquad
\text{geese} - \text{goose} + \text{toad} \approx \text{toads}
$$

*(Close in embedding space, though not always exact.)*

![[d144-new-word2vec-plurality-analogy.webp]]

*Figure 2 — Plurality as a distributed geometric offset in Word2Vec space, illustrating the analogy query `geese − goose + toad ≈ toads` alongside Mikolov et al. (2013) relation counts (61% overall accuracy).*

#### Syntactic & Semantic Test Relations *(Mikolov et al., 2013 — 61% Overall Accuracy)*

| Relation | # Pairs | Example |
| :--- | ---: | :--- |
| `adj-to-adv` | 32 | *calm:calmly* |
| `capital-world` | 116 | *Paris:France* |
| `city-in-state` | 68 | *Dallas:Texas* |
| `comparative` | 37 | *good:better* |
| `currency` | 30 | *Japan:yen* |
| `gender` | 23 | *brother:sister* |
| `nationality` | 41 | *Greece:Greek* |
| `opposite` | 29 | *aware:unaware* |
| `past-tense` | 40 | *dancing:danced* |
| `plural` | 37 | *bird:birds* |
| `plural-verbs` | 30 | *eat:eats* |
| `pres.-participle` | 33 | *dance:dancing* |
| `superlative` | 34 | *good:best* |

Similarity in embedding space is typically measured using **cosine similarity**:

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\|_2 \, \|\mathbf{b}\|_2}
$$

For the classic analogy $\text{vector}[\text{"KING"}] - \text{vector}[\text{"MAN"}] + \text{vector}[\text{"WOMAN"}] \approx \text{vector}[\text{"QUEEN"}]$, consider a minimal 2D binary toy representation where dimension 1 = *Royalty* (`1`/`0`) and dimension 2 = *Woman* (`1`) vs. *Man* (`0`):

$$
\text{King} = [1, 0], \quad \text{Man} = [0, 0], \quad \text{Woman} = [0, 1], \quad \text{Queen} = [1, 1]
$$
$$
[1, 0] - [0, 0] + [0, 1] = [1, 1]
$$

**Semantic** relationships capture factual associations (e.g., *Italy–Rome*), whereas **syntactic** relationships capture grammatical transformations (e.g., *singular–plural*, *big–bigger*). Representative analogy pairs from the lecture slide *(examples reproduced verbatim)*:

| Relationship | Example 1 | Example 2 | Example 3 |
| :--- | :--- | :--- | :--- |
| France – Paris | Italy: Rome | Japan: Tokyo | Florida: Tallahassee |
| big – bigger | small: larger | cold: colder | quick: quicker |
| Miami – Florida | Baltimore: Maryland | Dallas: Texas | Kona: Hawaii |
| Einstein – scientist | Messi: midfielder | Mozart: violinist | Picasso: painter |
| Sarkozy – France | Berlusconi: Italy | Merkel: Germany | Koizumi: Japan |
| copper – Cu | zinc: Zn | gold: Au | uranium: plutonium |
| Berlusconi – Silvio | Sarkozy: Nicolas | Putin: Medvedev | Obama: Barack |
| Microsoft – Windows | Google: Android | IBM: Linux | Apple: iPhone |
| Microsoft – Ballmer | Google: Yahoo | IBM: McNealy | Apple: Jobs |
| Japan – sushi | Germany: bratwurst | France: tapas | USA: pizza |

#### Model Architecture Accuracy Comparison

Word2Vec analogies reach ~60% overall accuracy (up to 74% with modified approaches), with Skip-gram excelling particularly on **semantic** analogies:

| Model Architecture | Semantic Accuracy (%) | Syntactic Accuracy (%) | MSR Word Relatedness Test Set |
| :--- | ---: | ---: | ---: |
| **RNNLM** | 9 | 36 | 35 |
| **NNLM** | 23 | 53 | 47 |
| **CBOW** | 24 | 64 | 61 |
| **Skip-gram** | 55 | 59 | 56 |

### Why Skip-Gram Is *Not* "Deep Learning"

A model is typically called **deep** when it stacks **many nonlinear layers** (e.g., Convolutional Neural Networks for ImageNet) or **many time slices** (e.g., Recurrent Neural Networks). **Skip-gram** has only a **single hidden layer**—it is **not deep**—yet it learns powerful representations (embeddings) by training on massive unlabeled corpora.

### How Skip-Gram Word2Vec Works

Skip-gram uses a **supervised objective** (predicting surrounding context words from a center input word) to uncover **unsupervised structure** in raw text:

- Given the sentence *"Marry drives fast"* with vocabulary size 3 and hidden size 2:
  1. **One-hot input ($X$)**: encode the center word `"Marry"` as $[0, 1, 0]$.
  2. **Hidden embedding ($h = X W_{xh}$)**: the rows of $W_{xh}$ serve as the learned continuous representations of input words.
  3. **Output weights ($W_{ho}$)**: columns/rows of $W_{ho}$ also form continuous representations of words acting as contexts.
  4. **Activation & loss**: apply **softmax** over the vocabulary and minimize **categorical cross-entropy**, $C = -\sum_{j \in \text{Classes}} t_j \log y_j$ (or **binary cross-entropy** in the **negative sampling** variant).

$$
X = \begin{bmatrix} 0 & 1 & 0 \end{bmatrix}, \quad
W_{xh} = \begin{bmatrix} 0.6948 & 0.0344 \\ 0.3171 & 0.4387 \\ 0.9502 & 0.3816 \end{bmatrix}, \quad
h = \begin{bmatrix} 0.3171 & 0.4387 \end{bmatrix}, \quad
W_{ho} = \begin{bmatrix} -0.52 & 0.20 & 3.01 \\ 1.22 & -0.55 & 0.44 \end{bmatrix}
$$

#### Formal Skip-Gram Objective *(Mikolov & Dean, 2013)*

Trained via SGD over large corpora (e.g., 1B-word Google News archive; example context window centered on `"families"` in *"All happy families are alike; each unhappy family is unhappy in its own way"*):

$$
p(O \mid I) = \frac{\exp\!\left(\delta(I) W_{ih}\, (\delta(O) W_{ho})^T\right)}{\sum_{v \in V} \exp\!\left(\delta(I) W_{ih}\, (\delta(v) W_{ho})^T\right)}
$$

$$
\text{loss} = -\sum_{d \in D} \frac{1}{|d|} \sum_{t=1}^{|d|} \sum_{-c \le j \le c,\; j \ne 0} \log p(d_{t+j} \mid d_t)
$$

*(Here $\delta(\cdot)$ denotes one-hot encoding over vocabulary $V$ and $c$ is the half-window size. Note: the lecture slide writes $t-c \le j \le t+c, j \ne t$ while indexing $d_{t+j}$; the relative-offset bounds above match the intended sum.)*

![[d144-new-word2vec-skipgram-architecture.webp]]

*Figure 3 — Worked 5-word vocabulary Skip-gram architecture predicting context word `"happy"` given input `"families"` using weight matrices $W_{ih}$ (5×2) and $W_{ho}$ (5×2).*

Verifying the numbers shown in Figure 3 for $\delta(I) = [0, 0, 0, 1, 0]$ (`"families"`) and $\delta(O) = [1, 0, 0, 0, 0]$ (`"happy"`):

- Hidden embedding: $h = \delta(I) W_{ih} = \begin{bmatrix} -0.56 & 1.02 \end{bmatrix}$.
- Context output score (logit) for `"happy"`: $(-0.56)(-1.12) + (1.02)(1.62) = \mathbf{2.2796}$.
- Softmax logits across all 5 words:

  $$
  [2.2796,\; 2.1070,\; -0.2850,\; -0.0234,\; -0.6128]
  $$

  This yields $p(\text{"happy"} \mid \text{"families"}) \approx \mathbf{0.4822}$—the highest probability in the vocabulary.

---

## 3. Dimensionality Reduction & Visualization *(Week 11)*

### Why Visualize Data & Models?

- **Visualizing data**: reveals structure, relationships, and distributions that summary statistics miss.
- **Visualizing models**: clarifies internal behavior and learned representations—helping explain *why* a model behaves a certain way. Sometimes, the visualization itself is the end goal.

A concrete UC Berkeley example is **Courses at Cal** *(Pardos & Nam, 2020)*, which applies Skip-gram to student enrollment sequences (treating co-enrolled courses as "context") and projects the learned course embeddings into 2D colored by academic division (as of 2017):

![[d144-new-cal-courses-skipgram-map.webp]]

*Figure 4 — UC Berkeley courses projected from Skip-gram enrollment-sequence embeddings (Pardos & Nam, 2020). The center circle contains 50% of all lower-division courses (89.14% lower division, 10.65% upper division, 0.21% graduate), while STEM and Liberal Arts naturally separate across the dashed boundary.*

### Purposes & Core Techniques

Dimensionality reduction serves two primary goals:

1. **Human visualization** to better understand the data, model, and domain.
2. **Parameter reduction** by compressing high-dimensional inputs before feeding downstream models.

| Technique | Linearity | Core Mechanism |
| :--- | :--- | :--- |
| **PCA** (Principal Component Analysis) | Linear | Orthogonal projection maximizing global variance |
| **Autoencoder** | Nonlinear (neural net) | Symmetric encoder–decoder trained to reconstruct input through a narrow bottleneck |
| **t-SNE** (t-Distributed Stochastic Neighbor Embedding) | Nonlinear | Preserves local neighborhood similarities in 2D/3D |

### Autoencoders

An **autoencoder** learns a latent compressed representation directly from unlabeled data via three distinctive traits:

1. **Input equals output** ($X = O$, self-supervised reconstruction).
2. **Bottleneck hidden layer** ($\dim(h) \ll \dim(X)$).
3. **Symmetric network** architecture (encoder mirrors decoder).

In the lecture's 3 → 2 → 3 schematic ($X = O = [0.20, 0.10, -0.89]$, hidden size $2$, illustrative matrices reused from the Skip-gram diagram), weights are conceptually optimized to minimize reconstruction error between $X$ and $\hat{O}$.

On real image data (*Hinton & Salakhutdinov, 2006*), a deep symmetric autoencoder ($2000 \to 1000 \to 500 \to 30 \to 500 \to 1000 \to 2000$) compresses grayscale face images down to **30 dimensions** and reconstructs noticeably sharper facial details (glasses, expressions, lighting) than linear **PCA** with the same 30-dimensional bottleneck.

### Linear vs. Nonlinear Projection Examples

#### Handwritten Digits (MNIST): Arbitrary Pixels vs. PCA vs. t-SNE

![[d144-new-dr-pixels-pca-tsne.webp]]

*Figure 5 — Projecting MNIST digits to 2D using two arbitrary pixels (left), linear PCA (center, heavily overlapping classes), and nonlinear t-SNE (right, cleanly separated digit clusters).*

#### 800,000 Newswire Stories: LSA/SVD vs. 2D Autoencoder

![[d144-new-dr-lsa-vs-autoencoder-text.webp]]

*Figure 6 — Text visualization of 800,000 pre-categorized newswire stories (Hinton & Salakhutdinov, 2006). Linear LSA/SVD collapses topics into an overlapping wedge, whereas a nonlinear 2D autoencoder separates topics radially (energy markets, interbank markets, legal/judicial, government borrowings, disasters, etc.).*

### Sequence Embeddings & Human-in-the-Loop Selection *(Pardos & Horodyskyj, JLA)*

Dimensionality reduction applies equally well to **arbitrary event sequences**—for instance, 778 student pathways through an Arizona State University online course (`[video1, quiz2, video1, ...]`), converted to one-hot sequences, embedded with Skip-gram, and reduced to 2D via t-SNE:

- **Grid search with expert validation**: 21 t-SNE visualizations spanning Skip-gram **window sizes** $\{1, 3, 5\}$ and **vector sizes** $\{2, 7, 12, 17, 22, 27, 32\}$ were rated by the course instructor from 1 (*Very Poor*) to 5 (*Very Good*). The highest-rated configuration was **window size = 5, vector size = 12** (rating **4: Good**), acting as human-in-the-loop model selection based on pedagogically plausible course relationships.
- **Outcome separation**: training separate embeddings for students who **passed** vs. **failed** highlights divergent navigation trajectories across identical course modules (intro, quizzes, projects, conclusion).

> [!TIP] Train High-Dimensional, Reduce Afterward
> Rather than training Word2Vec directly with 2D or 3D embeddings, train **higher-dimensional embeddings** to capture richer semantic and syntactic relationships, and *then* apply PCA or t-SNE to project them to 2D or 3D for visualization.

---

## 4. Recurrent Neural Networks *(Week 13)*

Consider predicting the next word in a sentence:

> *"Happy families are all ______"*

A standard feed-forward network processes each input independently with no memory of prior words. **Recurrent Neural Networks (RNNs)**—used in predictive keyboards and sequential language modeling—introduce a **hidden state passed across time slices** so predictions incorporate sequence history.

### Unrolled Character-Level RNN

![[d144-new-rnn-char-level-unrolled.webp]]

*Figure 7 — Unrolled character-level RNN predicting `"ello"` from `"hell"` using shared weight matrices $W_{xh}$, $W_{hh}$, and $W_{hy}$ (alongside a predictive keyboard example).*

At each step, a one-hot character (`h`, `e`, `l`, `l`) enters the hidden layer, combines with the previous hidden state via $W_{hh}$, and outputs raw class scores (logits) for the next target character (`e`, `l`, `l`, `o`). Bold green entries mark the target character's logit—for example, in the second slice (`"e" → "l"`), the target logit is `-1.0` while other characters sit higher (`0.5`, `0.3`, `1.2`), demonstrating an early prediction error that training pushes upward via cross-entropy loss.

### Time-Slice Notation & Shared Weights

Extending a single 3 → 2 → 3 MLP across time slices $t-1, t, \dots$ produces a standard RNN where **every weight matrix is shared across all time steps**:

- $W_{xh}$: **Input → Hidden**
- $W_{hh}$: **Previous Hidden → Current Hidden** (lecture example matrix: $W_{hh} = \begin{bmatrix} 0.4522 & 0.9127 \\ 0.2232 & 0.9686 \end{bmatrix}$)
- $W_{hy}$: **Hidden → Output**

![[d144-new-rnn-time-slices-weights.webp]]

*Figure 8 — Unrolled RNN across two consecutive time slices ($t-1$ and $t$, vocabulary size = 3, hidden size = 2) sharing $W_{xh}$, $W_{hy}$, and the recurrent transition matrix $W_{hh}$.*

#### Core Recurrence Equation

$$
h^{(t)} = \tanh\!\left(W_{hh} h^{(t-1)} + W_{xh} x^{(t)} + b_h\right)
$$

$$
\hat{y}^{(t)} = \operatorname{softmax}\!\left(W_{hy} h^{(t)} + b_y\right)
$$

### Training Principles

The same core neural network principles from Week 5 apply to RNNs:

- **Activations**: linear, logistic (sigmoid), and **tanh** (hidden state recurrence); **softmax** at the output layer for categorical distributions.
- **Loss**: categorical **cross-entropy** $C = -\sum_{j \in \text{Classes}} t_j \log y_j$.
- **Optimization**: **Backpropagation Through Time (BPTT)**—unrolling the network across time and applying SGD variants (Momentum, NAG, Adagrad, Adadelta, RMSprop) to the shared weight matrices.

### Sequence Input & Output Configurations

| Component | Supported Configurations | Implementation Rule |
| :--- | :--- | :--- |
| **Labels ($y$)** | • Every time slice (e.g., next-token prediction)<br>• Subset of time slices<br>• End of sequence only (e.g., sequence classification) | Outputs without labels **must be masked**—do **not** substitute a default token such as `0`. |
| **Inputs ($x$)** | • Every time slice<br>• Subset of time slices<br>• Variable-length sequences batched together | All input sequences in a tensor must share equal length: set length to the **max sequence length**, **left-align** data, and pad remaining slots with a padding token (e.g., all-zeros **"no-hot"** vector). |
