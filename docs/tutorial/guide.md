# 文档写作与学术排版完全指南

本页完整展示 **Folio** 支持的全部文档排版能力：**PDF 整页内嵌预览、双向文献脚注、LaTeX 多行数学与化学公式、Mermaid 流程图/时序图/思维导图、GFM 提示框与表格、多语言代码高亮、双栏对照卡片与本地热重载**。以下每个示例均采用 **左源码 · 右本平台实时渲染** 对照展示。

---

## 1. 嵌入 PDF 整页预览（支持全屏、折叠与拖拽伸长）

将论文、讲义或报告 PDF 放入 `docs/` 任意目录（编辑器默认上传至 `docs/_pdfs/`），在 Markdown 链接末尾加上 `':ignore'` 即可自动渲染整页 PDF 预览卡片（支持右上角**全屏查看**、**折叠/展开**及**底部拖拽调整高度**）：

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

```markdown
[示例 PDF 文档.pdf](_pdfs/sample.pdf ':ignore')
```

> 路径以 `docs/` 为根目录，链接末尾必须加上 `':ignore'`。你也可以在编辑器中输入 `/pdf` 直接上传本地 PDF 文件。

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果</div>
<div class="pw-demo-body">

[示例 PDF 文档.pdf](_pdfs/sample.pdf ':ignore')

</div>
</div>
</div>

---

## 2. 文献注释与双向脚注跳转

在正文中用 `[^标记]` 插入上标引用，在文末用 `[^标记]: 文献或注释内容` 定义条目。点击正文上标 `[1]` 会平滑滚动到文末并高亮对应条目，点击末尾的 `↩` 可一键返回正文原位置。

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

```markdown
Transformer 架构以自注意力机制替代循环网络[^vaswani]，
BERT 推动了预训练语言模型范式[^devlin]，
而 RAG 将外部知识检索与生成深度结合[^lewis]。

[^vaswani]: Vaswani et al. (2017), *Attention Is All You Need*, NeurIPS.
[^devlin]: Devlin et al. (2019), *BERT: Pre-training of Deep Bidirectional Transformers*, NAACL.
[^lewis]: Lewis et al. (2020), *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*, NeurIPS.
```

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果（点击下方上标体验跳转）</div>
<div class="pw-demo-body">

Transformer 架构以自注意力机制替代循环网络[^vaswani]，BERT 推动了预训练语言模型范式[^devlin]，而 RAG 将外部知识检索与生成深度结合[^lewis]。

> 点击上方 `[1]` `[2]` `[3]` 会自动跳转到本页底部的「参考文献与注释」区并高亮，再点 `↩` 即可回到此处。

</div>
</div>
</div>

---

## 3. LaTeX 数学与化学公式（KaTeX）

完整支持行内 `$...$`、行间 `$$...$$`、`\(...\)`、`\[...\]`、`\begin{align}...\end{align}`、`cases` 分段函数、矩阵以及 `\ce{...}` 化学方程式。

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

```latex
行内公式：交叉熵损失 $\mathcal{L}(\theta) = -\sum_i y_i \log \hat{y}_i$。

多行对齐（align 环境）：

\begin{align}
\operatorname{Attention}(Q, K, V) &= \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V \\
\operatorname{F1} &= \frac{2 \cdot P \cdot R}{P + R}
\end{align}

分段函数与化学式：

$$f(x) = \begin{cases} x, & x > 0 \\ \alpha(e^x - 1), & x \le 0 \end{cases}$$

化学反应：$\ce{2H2 + O2 -> 2H2O}$
```

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果</div>
<div class="pw-demo-body">

行内公式：交叉熵损失 $\mathcal{L}(\theta) = -\sum_i y_i \log \hat{y}_i$。

多行对齐（align 环境）：

\begin{align}
\operatorname{Attention}(Q, K, V) &= \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V \\
\operatorname{F1} &= \frac{2 \cdot P \cdot R}{P + R}
\end{align}

分段函数与化学式：

$$f(x) = \begin{cases} x, & x > 0 \\ \alpha(e^x - 1), & x \le 0 \end{cases}$$

化学反应：$\ce{2H2 + O2 -> 2H2O}$

</div>
</div>
</div>

---

## 4. Mermaid 流程图、时序图与思维导图

Mermaid 原生支持 `flowchart`、`sequenceDiagram`、`classDiagram`、`stateDiagram` 与 `mindmap`，图表自动居中渲染。

### 4.1 科研与写作流转时序图

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

````markdown
```mermaid
sequenceDiagram
    participant R as 文献阅读
    participant N as 卡片笔记
    participant E as 实验验证
    participant P as 论文与博客
    R->>N: 提炼核心问题与方法
    N->>E: 形成研究假设与基线设计
    E-->>N: 记录指标、消融与误差分析
    N->>P: 汇总图表与公式输出成稿
```
````

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果</div>
<div class="pw-demo-body">

```mermaid
sequenceDiagram
    participant R as 文献阅读
    participant N as 卡片笔记
    participant E as 实验验证
    participant P as 论文与博客
    R->>N: 提炼核心问题与方法
    N->>E: 形成研究假设与基线设计
    E-->>N: 记录指标、消融与误差分析
    N->>P: 汇总图表与公式输出成稿
```

</div>
</div>
</div>

### 4.2 知识结构思维导图（`mindmap`）

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

````markdown
```mermaid
mindmap
  root((研究生工作流))
    输入层
      精读顶会论文
      课程与技术笔记
    沉淀层
      对比矩阵
      卡片盒双链
    产出层
      实验复现报告
      期刊与学位论文
      个人技术博客
```
````

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果</div>
<div class="pw-demo-body">

```mermaid
mindmap
  root((研究生工作流))
    输入层
      精读顶会论文
      课程与技术笔记
    沉淀层
      对比矩阵
      卡片盒双链
    产出层
      实验复现报告
      期刊与学位论文
      个人技术博客
```

</div>
</div>
</div>

---

## 5. GFM 扩展：表格、任务列表与六色提示框

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Markdown 源码</div>
<div class="pw-demo-body">

```markdown
~~零散 Word 文档~~ → **本地 Markdown 统一知识库**

| 模块 | 典型用途 | 状态 |
| :--- | :--- | :---: |
| 块编辑器 | 笔记、博客、组会记录 | 已就绪 |
| 学术阅读器 | 公式、PDF、全文检索 | 已就绪 |

- [x] 创建桌面快捷方式，一键启停
- [ ] 导入本周精读论文 PDF

> [!TIP]
> 支持 `NOTE` / `TIP` / `IMPORTANT` / `WARNING` / `CAUTION` / `DANGER` 六种标准提示框。
```

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">本平台渲染效果</div>
<div class="pw-demo-body">

~~零散 Word 文档~~ → **本地 Markdown 统一知识库**

| 模块 | 典型用途 | 状态 |
| :--- | :--- | :---: |
| 块编辑器 | 笔记、博客、组会记录 | 已就绪 |
| 学术阅读器 | 公式、PDF、全文检索 | 已就绪 |

- [x] 创建桌面快捷方式，一键启停
- [ ] 导入本周精读论文 PDF

> [!TIP]
> 支持 `NOTE` / `TIP` / `IMPORTANT` / `WARNING` / `CAUTION` / `DANGER` 六种标准提示框。

</div>
</div>
</div>

---

## 6. 多语言代码高亮（一键复制与折叠）

内置 `Python`、`JavaScript`、`TypeScript`、`LaTeX`、`JSON`、`YAML`、`SQL`、`Bash`、`PowerShell`、`Markdown` 语法高亮，代码块右上角支持一键复制、折叠与放大查看。

<div class="pw-demo">
<div class="pw-demo-col">
<div class="pw-demo-head">Python 实验评估脚本示例</div>
<div class="pw-demo-body">

```python
def f1_score(precision: float, recall: float) -> float:
    if precision + recall == 0:
        return 0.0
    return 2 * precision * recall / (precision + recall)

print(f"F1 = {f1_score(0.91, 0.87):.4f}")
```

</div>
</div>
<div class="pw-demo-col">
<div class="pw-demo-head">LaTeX 表格片段示例</div>
<div class="pw-demo-body">

```latex
\begin{table}[t]
  \centering
  \caption{Main Comparison Results}
  \begin{tabular}{lcc}
    \toprule
    Method & Acc (\%) & F1 (\%) \\
    \midrule
    Baseline & 81.2 & 79.8 \\
    \textbf{Ours} & \textbf{88.6} & \textbf{87.9} \\
    \bottomrule
  \end{tabular}
\end{table}
```

</div>
</div>
</div>

---

## 7. 双栏对照卡片（`.pw-demo`）与图片缩放

- **双栏对照卡片**：使用 `<div class="pw-demo">` 包裹左右两列 `.pw-demo-col`（行首不加 4 空格缩进，内部 Markdown 上下留空行），桌面端自动 50% / 50% 并排，移动端自动上下堆叠。
- **图片缩放**：支持 Docsify 尺寸语法 `![架构图](_uploads/arch.png ':size=80%')`，点击任意图片均可全屏放大。
- **本地实时热重载**：无论你是在内置编辑器点击保存，还是用 VS Code / Typora 编辑 `docs/` 下的任意 `.md` 文件，本地服务器都会自动重建搜索索引并无缝刷新浏览器页面。

[^vaswani]: Vaswani et al. (2017), *Attention Is All You Need*, Advances in Neural Information Processing Systems (NeurIPS).
[^devlin]: Devlin et al. (2019), *BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding*, NAACL-HLT.
[^lewis]: Lewis et al. (2020), *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks*, NeurIPS.
