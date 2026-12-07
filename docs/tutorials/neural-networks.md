# Neural networks

Write a network as text, one layer a line. Parallax works out every tensor's shape and every layer's parameters, flags a connection that doesn't fit, and draws the network as blocks, 3D tensors, neurons or a summary table. Click a layer to zoom in: to its tensors, then a tensor's channels and units, then how one unit is computed, with its weighted sum and its activation function.

## Making one

1. Open **Diagrams** in the toolbar and click **Neural network**.
2. The editor opens with LeNet-5. Change it, or pick another network from **Start from…**: a fully connected network for MNIST, ResNet-18, a U-Net, the Transformer, a Vision Transformer (ViT-B/16), or an LSTM classifier.
3. Click **Insert**.

To change it later, double-click the diagram or select it and click **Edit Neural Network…** in the right panel.

## Writing the spec

The spec is on the left of the editor: one layer a line, or several between commas. The tensor flows from each layer to the next. Shapes leave out the batch dimension and put channels first, as PyTorch does.

| Write | For |
|---|---|
| `784 -> 128 relu -> 10` | A fully connected network in one line: an input, then linear layers, each with what follows it |
| `input 3x224x224` | An image. `input 784` is a vector, `input 64 tokens` token ids, `input 50x300` a sequence of 50 vectors of 300 |
| `conv 64 k3 s2 p1` | 64 filters, 3×3, stride 2, padding 1. Also `same`, `d2` (dilation), `g32` (groups), `nobias` |
| `bn @main` | Names the tensor this layer makes. A line that's only `@r` names the tensor so far |
| `add @x`, `concat @e1` | A residual connection, or a U-Net's skip, joining the tensor so far with a named one. `addnorm @r` is a transformer's Add & Norm |
| `from @x` | Starts a branch from a named tensor, drawn beside the main path: a projection shortcut, or one path of an Inception module |
| `block "Encoder" x6 collapsed` … `end` | A block, framed with 6× beside it and counted six times; `collapsed` draws it as one box until it's opened. A repeated block must give back the shape it takes |
| `column "Decoder"` | A second stack beside the first, with an input of its own; `crossattn 8 @enc` reads the first |
| `turn` | Sends the network back the way it came, lining layers up with the tensors they take in: a U-Net's U |
| `"Label"` | What a layer's box says, in place of the generated name |
| `# …` | A comment |

The layers are `linear`, `conv`, `convT`, `maxpool`, `avgpool`, `gap`, `upsample`, `flatten`, `bn`, `ln`, `gn`, `dropout`, `relu`, `gelu`, `silu`, `sigmoid`, `tanh`, `leakyrelu`, `softmax`, `add`, `concat`, `addnorm`, `embed`, `pos`, `attn`, `crossattn`, `ffn`, `patch`, `cls`, `takecls`, `meanpool`, `lstm` and `gru`, with the usual aliases (`dense`, `fc`, `conv2d`, `mha`).

Under the spec, the editor counts the network's parameters, the trainable ones as PyTorch counts them. A problem, such as a skip between tensors that don't match, is listed with its line and the fix; click it to select that line.

## Four views

Under the canvas, choose how it's drawn:

- **Blocks**: a box per layer, colored by kind, with shapes on the arrows. It flows down, up (as in the Transformer paper) or right; a long chain flowing right wraps into lines to fill the slide. Skips run down the side to a ⊕, branches sit in lanes beside the main path, and blocks are framed. **Fold norms and activations** puts BatchNorm, ReLU and Dropout on the layer before them as a second line, as most papers' figures do.
- **Tensors**: each layer's output as a 3D block, sized by its channels, height and width, in the look of AlexNet's figure.
- **Neurons**: a circle per unit with every connection, for small fully connected networks.
- **Table**: each layer's output shape and parameters, with the total.

Click a collapsed block to open it, and an open block's name to close it. Blocks stay open or closed on the slide as you leave them.

## Zooming in

Click a layer to zoom in. The new level grows out of what you clicked, and the trail above it goes back up; Esc zooms out one level.

| Level | What it shows | Click to go to |
|---|---|---|
| Layer | What goes in, each operation as a labeled arrow, what each step makes, and what it learns beneath it: a convolution's filters and bias, a folded BatchNorm's γ and β, attention's W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> and its attention weights. The card gives each operation's formula | Any tensor |
| Tensor | A vector as its units, an image as a grid of its channels, a sequence or a weight matrix as a heat map | A channel or a unit |
| Channel | One feature map, every unit a cell | A unit |
| Unit | Its inputs, each weight a line whose width is its size and whose color is its sign, into Σ with the bias; then each folded step; the activation function plotted with this unit's z and f(z) marked; the output. A convolution's unit shows where it looks on the input, a max pool's which input won, a softmax's its share against the other classes | An input: the unit that made it, one layer back |

Clicking back through a unit's inputs walks a value backward through the network, unit by unit, which is a forward pass done by hand.

The values are illustrative, and labeled that way. Weights are seeded random numbers, convolution filters average to zero so feature maps respond to edges, and a layer is worked out exactly from the one below wherever that's quick, so the levels agree with each other. In LeNet-5 every number, from the input to the class probabilities, is a real forward pass through a random network.

The **Card** tab on the right describes what you point at, or the level you're on.

## On the slide

On the **Settings** tab:

- **Title**: the network's name, in its card and at the start of the trail.
- **Colors**, for a dark slide or a light one.
- **On the slide**: the slide shows the whole network, or zoom in somewhere and click **Show this level on the slide** to rest there.
- **While presenting**: with **Clicks zoom in**, the presented slide works as the editor's canvas does: point at a layer for its card, click to zoom in, click the trail to come back out. **Cards only** keeps it still.

## Building it up

On the **Steps** tab, add steps in the order they come:

- **Build it, layer by layer**: one slide step a layer.
- **Forward pass** and **Backward pass**: each lights the layers in order, one slide step a layer; the backward pass runs back from the output in another color.
- **Open** or **close** a block.
- **Zoom here as a step**: zoom in somewhere on the canvas, then add it, and the slide zooms there at that step. **Zoom out to the network** comes back.

A step whose block or place no longer exists after an edit is marked. Click **Preview build** to step through it as the presented slide will (→ and ←). **First step at slide step**, in the right panel, places the steps among the slide's other animations. In a PDF, each step gets its own page, and PowerPoint gets the diagram as it rests.

## PyTorch

The **PyTorch** tab writes an `nn.Module` for the spec: repeated blocks become their own classes in a `ModuleList`, named tensors become variables, and a decoder's encoder output arrives as an argument. **Copy code** puts it on the clipboard.
