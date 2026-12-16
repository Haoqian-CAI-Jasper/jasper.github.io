---
# 复制到 _notes/英文短名.md。替换占位符、删除用不到的字段，确认后改为 true。
published: false
lang: zh-Hans
title: "【笔记标题】"
description: "【摘要】"
date: 2026-01-01
last_modified_at: 2026-01-02
category: analysis
tags: [极限, 连续性]
# pdf: /assets/files/notes.pdf
# notebook: /assets/files/notebook.html
# references: true
---

## 定义与结论

{% definition 标题 %}
在这里写定义，可使用行内公式 $x^2$。
{% enddefinition %}

{% theorem %}
这里写定理。
{% endtheorem %}

{% lemma %}
这里写引理。
{% endlemma %}

{% corollary %}
这里写推论。
{% endcorollary %}

{% proof %}
这里写证明。
{% endproof %}

## 公式与代码

$$
\begin{equation}
  \sum_{k=1}^{n} k=\frac{n(n+1)}2 \label{eq:sum}
\end{equation}
$$

交叉引用 $\eqref{eq:sum}$。

```python
def total(n):
    return n * (n + 1) // 2
```

{% comment %}
示例。编译 TikZ 后可使用 ![图的文字说明]({{ '/assets/files/diagram.svg' | relative_url }})。
在 papers.bib 中添加记录并启用 references 后可使用 {% cite source-key %}。
{% endcomment %}
