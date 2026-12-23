---
# Copy this file to _posts/YYYY-MM-DD-short-title.md to publish it at /blog/short-title/.
# Files in _drafts/ are never published.
title: A post template
description: One sentence that appears under the title and on the blog page.
tags: [Notes]
# cover: assets/images/your-image.png   # optional image for the top of the post and its tile
# art: memuse                           # or a drawing from _includes/art/
math: true   # loads MathJax; remove it when the post has no equations
---

Open with the point of the post. Write in Markdown, and add [links](https://changranxu.github.io) as usual.

## A section heading

Body text can hold **bold**, *italic* and `inline code`. Inline math such as $$p(y \mid x)$$ sits in the line, and a display equation stands on its own:

$$
\mathcal{L}(\theta) = -\sum_{i=1}^{N} \log p_\theta(y_i \mid x_i)
$$

- A list item
- Another list item

### Code

```verilog
module data_register (
    input clk,
    input [3:0] data_in,
    output reg [3:0] data_out
);
    // Update on the rising edge
    always @(posedge clk) begin
        data_out <= data_in;
    end
endmodule
```

### A figure and a table

<figure>
  <img src="/assets/images/photos/ChangranXU.JPG" alt="Describe the figure for people who cannot see it" loading="lazy">
  <figcaption>Say what the reader should take from the figure.</figcaption>
</figure>

| Column | Value |
| ------ | ----- |
| Row    | 1     |

> A quotation or an aside.

A claim that needs a source.[^1]

[^1]: The footnote text.
