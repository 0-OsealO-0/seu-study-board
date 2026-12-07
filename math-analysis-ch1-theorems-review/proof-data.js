window.MATH_REVIEW_PROOFS = {
  "thm-1-1": [
    "在课程采用的确界原理中，这条定理本身就是实数完备性的基本刻画，因此它不再由更初等的代数性质推出。",
    "证明思路是把“所有上界组成的集合”交给完备性公理：设 $A$ 非空且有上界，则上界集合 $B$ 非空。",
    "实数完备性保证 $B$ 有最小元，这个最小元同时满足“是上界”和“任意更小者都不是上界”，正是 $\\sup A$。",
    "下确界情形把 $A$ 替换为 $-A$，或对下界集合取最大元，同理可得。"
  ],
  "thm-1-2-1": [
    "反设数列 $\\{a_n\\}$ 同时收敛到不同的 $a,b$。",
    "因为两极限都存在，对任意 $\\varepsilon>0$，可取 $N_1$ 使 $n>N_1$ 时 $|a_n-a|<\\varepsilon/2$，取 $N_2$ 使 $n>N_2$ 时 $|a_n-b|<\\varepsilon/2$。",
    "令 $N=\\max\\{N_1,N_2\\}$。当 $n>N$ 时，由三角不等式得 $|a-b|\\le |a-a_n|+|a_n-b|<\\varepsilon$。",
    "由于 $\\varepsilon$ 可任意小，只能有 $|a-b|=0$，即 $a=b$，与反设矛盾。"
  ],
  "thm-1-2-2": [
    "设 $a_n\\to a$。取 $\\varepsilon=1$，存在 $N$，使当 $n>N$ 时，$a-1<a_n<a+1$。",
    "尾部的所有项都被数 $a-1$ 和 $a+1$ 控制，但前 $N$ 项可能有例外。",
    "令 $l=\\min\\{a_1,\\ldots,a_N,a-1\\}$，$L=\\max\\{a_1,\\ldots,a_N,a+1\\}$。",
    "于是对所有 $n$ 都有 $l\\le a_n\\le L$，数列有界。"
  ],
  "thm-1-2-3": [
    "设 $a_n\\to a$，$b_n\\to b$，且 $a<b$。取正数 $\\varepsilon=(b-a)/2$。",
    "存在 $N_1$，使 $n>N_1$ 时 $a_n<a+\\varepsilon=(a+b)/2$。",
    "存在 $N_2$，使 $n>N_2$ 时 $b_n>b-\\varepsilon=(a+b)/2$。",
    "令 $N=\\max\\{N_1,N_2\\}$。当 $n>N$ 时，$a_n<(a+b)/2<b_n$，故从某项以后恒有 $a_n<b_n$。"
  ],
  "thm-1-2-4": [
    "设 $a_n\\to a$。对任意 $\\varepsilon>0$，存在 $N$，使 $n>N$ 时 $|a_n-a|<\\varepsilon$。",
    "由绝对值不等式 $\\bigl||a_n|-|a|\\bigr|\\le |a_n-a|$。",
    "因此当 $n>N$ 时也有 $\\bigl||a_n|-|a|\\bigr|<\\varepsilon$。",
    "按数列极限定义，$|a_n|\\to |a|$。"
  ],
  "thm-1-2-5": [
    "先证加法。设 $a_n\\to a$，$b_n\\to b$。给定 $\\varepsilon>0$，分别让 $|a_n-a|$ 和 $|b_n-b|$ 小于适当的 $\\varepsilon/2$。",
    "于是 $|(a_n+b_n)-(a+b)|\\le |a_n-a|+|b_n-b|<\\varepsilon$。数乘由逐项误差直接传递。",
    "再证乘法。由收敛数列有界，存在 $M$ 使 $|a_n|\\le M$。写成 $a_nb_n-ab=a_n(b_n-b)+b(a_n-a)$，即可用误差估计证明乘积收敛。",
    "最后证除法。因为 $b\\ne0$，尾部满足 $|b_n|>|b|/2$；由 $|1/b_n-1/b|=|b-b_n|/(|b_n||b|)$ 得 $1/b_n\\to1/b$，再与乘法法则组合得到商法则。"
  ],
  "thm-1-2-6": [
    "设 $a_n\\le b_n\\le c_n$ 从某项以后成立，且 $a_n\\to a$，$c_n\\to a$。",
    "给定 $\\varepsilon>0$。由 $a_n\\to a$，存在 $N_1$ 使 $n>N_1$ 时 $a-\\varepsilon<a_n$。",
    "由 $c_n\\to a$，存在 $N_2$ 使 $n>N_2$ 时 $c_n<a+\\varepsilon$。",
    "取 $N=\\max\\{N_0,N_1,N_2\\}$。当 $n>N$ 时，$a-\\varepsilon<a_n\\le b_n\\le c_n<a+\\varepsilon$，即 $|b_n-a|<\\varepsilon$，故 $b_n\\to a$。"
  ],
  "thm-1-2-7": [
    "先讨论差商极限为有限数 $a$ 的情形。固定一个足够大的 $N$，把 $x_n$ 和 $y_n$ 写成从 $N$ 到 $n$ 的增量之和。",
    "对 $k>N$，有 $x_k-x_{k-1}=a(y_k-y_{k-1})+o(y_k-y_{k-1})$。逐项相加后，分子等于 $a y_n+o(y_n)$。",
    "因为 $y_n\\to+\\infty$，除以 $y_n$ 后余项趋于 $0$，所以 $x_n/y_n\\to a$。",
    "差商极限为 $\\pm\\infty$ 时，同样的增量比较说明分子相对于分母的增长率由差商主导，结论仍成立。"
  ],
  "thm-1-2-2-6": [
    "不妨设 $\\{a_n\\}$ 单调增且有上界。由确界存在定理，集合 $\\{a_n\\mid n\\in\\mathbb N_+\\}$ 有上确界，记为 $\\beta$。",
    "由上确界定义，对所有 $n$ 都有 $a_n\\le\\beta$。",
    "任取 $\\varepsilon>0$。因为 $\\beta$ 是最小上界，存在某项 $a_N$ 满足 $a_N>\\beta-\\varepsilon$。",
    "由单调性，当 $n>N$ 时，$\\beta-\\varepsilon<a_N\\le a_n\\le\\beta$，于是 $|a_n-\\beta|<\\varepsilon$，故 $a_n\\to\\beta$。单调减情形同理。"
  ],
  "thm-1-2-9": [
    "设闭区间套为 $[a_n,b_n]$。由嵌套关系，$a_n$ 单调增且 $a_n\\le b_1$，所以 $a_n$ 收敛，记极限为 $\\alpha$。",
    "同理，$b_n$ 单调减且 $b_n\\ge a_1$，故 $b_n$ 收敛，记极限为 $\\beta$。",
    "因为 $a_n\\le b_n$，取极限得 $\\alpha\\le\\beta$。又由 $b_n-a_n\\to0$，得 $\\beta-\\alpha=0$，即 $\\alpha=\\beta=\\xi$。",
    "对固定 $m$，当 $n\\ge m$ 时 $a_m\\le a_n\\le b_n\\le b_m$。取极限得 $a_m\\le\\xi\\le b_m$，所以 $\\xi$ 属于每个闭区间。若另有公共点 $\\eta$，则 $|\\eta-\\xi|\\le b_n-a_n\\to0$，故 $\\eta=\\xi$，唯一性成立。"
  ],
  "thm-1-2-10": [
    "设 $a_n\\to a$，子列指标满足 $n_k\\ge k$。",
    "给定 $\\varepsilon>0$，存在 $N$，使原数列当 $n>N$ 时满足 $|a_n-a|<\\varepsilon$。",
    "当 $k>N$ 时，$n_k\\ge k>N$，因此 $|a_{n_k}-a|<\\varepsilon$。",
    "所以任意子列 $\\{a_{n_k}\\}$ 都收敛到同一个极限 $a$。"
  ],
  "thm-1-2-11": [
    "必要性由定理 1.2.10 直接得到：原数列收敛时，奇子列和偶子列自然收敛到同一极限。",
    "反之，设奇子列与偶子列都收敛到 $a$。给定 $\\varepsilon>0$，分别存在 $N_1,N_2$，使奇子列在 $2n-1>N_1$ 后和偶子列在 $2n>N_2$ 后都与 $a$ 的距离小于 $\\varepsilon$。",
    "取 $N=\\max\\{N_1,N_2\\}$。任意 $n>N$ 要么是奇数，要么是偶数，因此 $|a_n-a|<\\varepsilon$。",
    "按定义，原数列收敛到 $a$。"
  ],
  "thm-1-2-12": [
    "设 $\\{a_n\\}$ 有界，于是存在闭区间 $I_1$ 包含数列的所有项。",
    "把 $I_k$ 二等分。至少一半包含原数列的无穷多个项，取其中包含无穷多项的一半作为 $I_{k+1}$。",
    "于是得到闭区间套 $I_1\\supseteq I_2\\supseteq\\cdots$，且长度趋于 $0$。由闭区间套定理，存在唯一公共点 $x$。",
    "在第 $k$ 个区间中选取指标递增的项 $a_{n_k}\\in I_k$。因为 $x$ 与 $a_{n_k}$ 都在长度趋于 $0$ 的区间中，所以 $a_{n_k}\\to x$。"
  ],
  "thm-1-2-13": [
    "假设数列 $\\{x_n\\}$ 无界。令 $M_1=1$，由无界性可选取 $x_{n_1}$ 使 $|x_{n_1}|>1$。",
    "继续令 $M_2=2$。仍由无界性，可取指标 $n_2>n_1$ 使 $|x_{n_2}|>2$。",
    "如此递推，可取严格递增指标 $n_1<n_2<\\cdots$，并满足 $|x_{n_k}|>k$。",
    "由 $|x_{n_k}|>k$ 得 $|x_{n_k}|\\to\\infty$。原课件按正无穷记号书写，严格地说证明得到的是绝对无界子列。"
  ],
  "thm-1-2-14": [
    "必要性：设 $a_n\\to a$。给定 $\\varepsilon>0$，取 $N$ 使 $n>N$ 时 $|a_n-a|<\\varepsilon/2$。",
    "则当 $m,n>N$ 时，$|a_m-a_n|\\le |a_m-a|+|a_n-a|<\\varepsilon$，所以收敛数列是 Cauchy 列。",
    "充分性：设 $\\{a_n\\}$ 是 Cauchy 列。先取 $\\varepsilon=1$，可知它是 Cauchy 有界列。",
    "由 Bolzano-Weierstrass 定理，存在收敛子列 $a_{n_k}\\to a$。现在对任意 $\\varepsilon>0$，取 $N$ 同时控制 Cauchy 条件和子列靠近 $a$。",
    "当 $n>N$ 时，只需选择一个 $n_k>N$，就有 $|a_n-a|\\le |a_n-a_{n_k}|+|a_{n_k}-a|<\\varepsilon$，故原数列收敛。"
  ],
  "cor-1-2-1": [
    "反设 $a>b$。令 $\\varepsilon=(a-b)/2>0$。",
    "由保序性定理，存在 $N$，使当 $n>N$ 时 $a_n>b_n$，与题设中“从某一项以后 $a_n\\le b_n$”矛盾。",
    "因此不可能有 $a>b$，只能 $a\\le b$。把 $\\le$ 写成 $<$ 时结论仍是非严格不等式。"
  ],
  "cor-1-2-2": [
    "设 $a<b$，取 $\\varepsilon=(b-a)/2>0$。",
    "由 $a_n\\to a$，存在 $N$，使当 $n>N$ 时 $|a_n-a|<\\varepsilon$。",
    "于是 $a_n<a+\\varepsilon=(a+b)/2<b$。常数至于极限右侧的情形同理。"
  ],
  "cor-1-2-3": [
    "若 $a>0$，取常数 $b=a/2$。因为 $a>b$，由推论 2 知从某项以后 $a_n>b=a/2>0$。",
    "若 $a<0$，取常数 $b=a/2$。此时 $a<b$，由推论 2 得从某项以后 $a_n<a/2<0$。",
    "因此尾部保持与极限相同的正负号。"
  ],
  "cor-1-2-4": [
    "若 $a_n\\to0$，由绝对值性质直接得到 $|a_n|\\to0$。",
    "反之，若 $|a_n|\\to0$，则对任意 $\\varepsilon>0$，存在 $N$ 使 $n>N$ 时 $|a_n|=||a_n|-0|<\\varepsilon$。",
    "这正是 $a_n\\to0$ 的定义，故两边等价。"
  ],
  "thm-1-3-1": [
    "反设 $f(x)$ 在 $x\\to x_0$ 时有两个不同极限 $a,b$。",
    "取 $\\varepsilon=|a-b|/3$。存在 $\\delta_1>0$，使 $0<|x-x_0|<\\delta_1$ 时 $|f(x)-a|<\\varepsilon$；也存在 $\\delta_2>0$，使 $0<|x-x_0|<\\delta_2$ 时 $|f(x)-b|<\\varepsilon$。",
    "取 $\\delta=\\min\\{\\delta_1,\\delta_2\\}$，则该去心邻域内任一点 $x$ 同时满足两个估计。",
    "于是 $|a-b|\\le |a-f(x)|+|f(x)-b|<2|a-b|/3$，矛盾。故极限唯一。"
  ],
  "thm-1-3-2": [
    "设 $f(x)\\to a$。取 $\\varepsilon=1$，存在 $\\delta>0$，使当 $0<|x-x_0|<\\delta$ 时 $|f(x)-a|<1$。",
    "由三角不等式，$|f(x)|\\le |f(x)-a|+|a|<1+|a|$。",
    "令 $L=1+|a|$，即可得到局部有界性。"
  ],
  "thm-1-3-3": [
    "设 $f(x)\\to a$，$g(x)\\to b$，且 $a<b$。取 $\\varepsilon=(b-a)/2$。",
    "存在 $\\delta_1$，使去心邻域内 $|f(x)-a|<\\varepsilon$，即 $f(x)<(a+b)/2$。",
    "存在 $\\delta_2$，使去心邻域内 $|g(x)-b|<\\varepsilon$，即 $g(x)>(a+b)/2$。",
    "取 $\\delta=\\min\\{\\delta_1,\\delta_2\\}$，则在小去心邻域内 $f(x)<(a+b)/2<g(x)$。"
  ],
  "thm-1-3-4": [
    "必要性：设 $f(x)\\to a$。任给 $\\varepsilon>0$，存在 $\\delta>0$，使 $0<|x-x_0|<\\delta$ 时 $|f(x)-a|<\\varepsilon$。",
    "若 $x_n\\to x_0$ 且 $x_n\\ne x_0$，则存在 $N$，使 $n>N$ 时 $0<|x_n-x_0|<\\delta$，于是 $|f(x_n)-a|<\\varepsilon$，故 $f(x_n)\\to a$。",
    "充分性：反设函数极限不是 $a$，则存在某个 $\\varepsilon_0>0$，对每个 $\\delta>0$ 都能找到 $x$ 满足 $0<|x-x_0|<\\delta$ 但 $|f(x)-a|\\ge\\varepsilon_0$。",
    "取 $\\delta=1/n$，得到数列 $x_n\\to x_0$、$x_n\\ne x_0$，但 $f(x_n)$ 不收敛到 $a$，与题设矛盾。"
  ],
  "thm-1-3-5": [
    "加法与数乘可直接用 $\\varepsilon$-$\\delta$ 估计，方法与数列极限四则运算相同。",
    "乘法写成 $f(x)g(x)-ab=f(x)(g(x)-b)+b(f(x)-a)$。由局部有界性控制 $|f(x)|$，再分别控制两个误差项。",
    "除法先证明 $1/g(x)\\to1/b$。因为 $b\\ne0$，存在去心邻域使 $|g(x)|>|b|/2$，于是 $|1/g(x)-1/b|\\le 2|g(x)-b|/b^2$。",
    "再由乘法法则得到 $f(x)/g(x)\\to a/b$。"
  ],
  "thm-1-3-6": [
    "设外层函数满足 $f(u)\\to a$。给定 $\\varepsilon>0$，存在 $\\eta>0$，使 $0<|u-u_0|<\\eta$ 时 $|f(u)-a|<\\varepsilon$。",
    "由 $g(x)\\to u_0$，存在 $\\delta_1>0$，使 $0<|x-x_0|<\\delta_1$ 时 $|g(x)-u_0|<\\eta$。",
    "题设还保证在 $x_0$ 的某去心邻域内 $g(x)\\ne u_0$。取足够小的 $\\delta\\le\\delta_1$，便能使 $0<|g(x)-u_0|<\\eta$。",
    "令 $u=g(x)$，得到 $|f(g(x))-a|<\\varepsilon$，所以复合函数的极限为 $a$。"
  ],
  "thm-1-3-7": [
    "设去心邻域内 $g(x)\\le f(x)\\le h(x)$，且 $g(x)\\to a$、$h(x)\\to a$。",
    "给定 $\\varepsilon>0$，存在 $\\delta_1$ 使 $g(x)>a-\\varepsilon$，存在 $\\delta_2$ 使 $h(x)<a+\\varepsilon$。",
    "取 $\\delta=\\min\\{\\delta_1,\\delta_2\\}$。当 $0<|x-x_0|<\\delta$ 时，$a-\\varepsilon<g(x)\\le f(x)\\le h(x)<a+\\varepsilon$。",
    "因此 $|f(x)-a|<\\varepsilon$，故 $f(x)\\to a$。"
  ],
  "thm-1-3-8": [
    "先看 $x\\to+\\infty$。设 $f$ 在 $[a,+\\infty)$ 上单调增且有上界。令 $S=\\{f(x)\\mid x\\ge a\\}$，则 $S$ 非空有上界。",
    "由确界存在定理，令 $s=\\sup S$。任取 $\\varepsilon>0$，由上确界定义，存在 $x_0\\ge a$ 使 $f(x_0)>s-\\varepsilon$。",
    "当 $x>x_0$ 时，由单调性得 $s-\\varepsilon<f(x_0)\\le f(x)\\le s$，所以 $f(x)\\to s$。单调减情形同理。",
    "对于区间内一点的左右极限，可分别考虑该点左侧和右侧函数值集合的上确界或下确界，再用单调性验证极限。"
  ],
  "thm-1-3-9": [
    "必要性：若 $f(x)\\to A$，取 $\\varepsilon/2$ 控制任意点与 $A$ 的距离，再用三角不等式得到任意两点的差小于 $\\varepsilon$。",
    "充分性：先取任意数列 $x_n\\to x_0$、$x_n\\ne x_0$。由 Cauchy 条件可知 $f(x_n)$ 是 Cauchy 列，因此收敛到某个 $A$。",
    "若另取 $y_n\\to x_0$，且 $f(y_n)\\to B$，则把两个序列交错或并排代入 Cauchy 条件，可得 $|A-B|\\le\\varepsilon$ 对任意 $\\varepsilon>0$ 成立，所以 $A=B$。",
    "因此所有趋近路径给出同一极限值。由 Heine 定理，$f(x)\\to A$。"
  ],
  "thm-1-3-10": [
    "必要性：若 $f(x)\\to A$，当 $|x'|,|x''|$ 足够大时，二者都与 $A$ 接近，故 $|f(x')-f(x'')|<\\varepsilon$。",
    "充分性：沿趋近于 $+\\infty$ 或 $-\\infty$ 的任意数列，Cauchy 条件使像数列成为 Cauchy 列。",
    "再比较两条不同路径，可证明它们得到同一个极限值，因此函数在无穷远处有统一极限。"
  ],
  "cor-1-3-1": [
    "在局部保序性中取常数函数 $g(x)=0$。",
    "若 $a>0$，则 $g(x)=0<a$，于是存在去心邻域使 $f(x)>g(x)=0$。",
    "若 $a<0$，则 $a<0=g(x)$，同理得到邻域内 $f(x)<0$。"
  ],
  "cor-1-3-2": [
    "反设 $a>b$。由局部保序性，存在去心邻域使 $f(x)>g(x)$。",
    "这与题设中该邻域内恒有 $f(x)\\le g(x)$ 矛盾。",
    "因此不可能 $a>b$，故 $a\\le b$。"
  ],
  "cor-1-3-3": [
    "由定理 1.3.5，$f(x)\\to a$ 与 $g(x)\\to b$。",
    "常数倍保持极限，得到 $k_1f(x)\\to k_1a$，$k_2g(x)\\to k_2b$。",
    "再由加法法则，$(k_1f+k_2g)(x)\\to k_1a+k_2b$。"
  ],
  "thm-1-4-1": [
    "若 $X\\to A$，令 $\\alpha=X-A$。由极限的四则运算，$\\alpha\\to A-A=0$，所以 $X=A+\\alpha$。",
    "反之，若 $X=A+\\alpha$ 且 $\\alpha\\to0$，则 $X$ 与 $A$ 的差就是 $\\alpha$，故 $X\\to A$。",
    "这条等价关系把“收敛到某数”转化为“该数加上一个趋零修正量”。"
  ],
  "thm-1-4-2": [
    "若 $X\\sim Y$，则 $X/Y\\to1$。于是 $(X-Y)/X=1-Y/X\\to0$，同理 $(X-Y)/Y\\to0$。",
    "故 $X-Y=o(X)=o(Y)$。",
    "若 $X\\sim\\widetilde X$，$Y\\sim\\widetilde Y$，则 $\\widetilde X/X\\to1$，$Y/\\widetilde Y\\to1$。",
    "把三个极限因子相乘：$\\widetilde X/\\widetilde Y=(\\widetilde X/X)(X/Y)(Y/\\widetilde Y)$，因此它的极限等于 $X/Y$ 的极限。"
  ],
  "thm-1-5-1": [
    "由连续性，$\\lim_{x\\to x_0}f(x)=f(x_0)$，$\\lim_{x\\to x_0}g(x)=g(x_0)$。",
    "对和、差和积，直接应用函数极限四则运算，得到结果函数在该点的极限等于该点函数值。",
    "对商，只要 $g(x_0)\\ne0$，商法则同样适用，故 $f/g$ 在 $x_0$ 连续。"
  ],
  "thm-1-5-2": [
    "设 $g$ 在 $x_0$ 连续，$f$ 在 $u_0=g(x_0)$ 连续。",
    "给定 $\\varepsilon>0$，由 $f$ 在 $u_0$ 连续，存在 $\\eta>0$，使 $|u-u_0|<\\eta$ 时 $|f(u)-f(u_0)|<\\varepsilon$。",
    "由 $g$ 在 $x_0$ 连续，对上述 $\\eta$，存在 $\\delta>0$，使 $|x-x_0|<\\delta$ 时 $|g(x)-u_0|<\\eta$。",
    "于是 $|f(g(x))-f(g(x_0))|<\\varepsilon$，复合函数在 $x_0$ 连续。"
  ],
  "thm-1-5-3": [
    "严格单调保证 $f$ 在区间上是一一映射，因此反函数在值域 $I_y$ 上存在，并保持相反的严格单调方向。",
    "任取 $y_0=f(x_0)\\in I_y$。为证明反函数连续，给定 $\\varepsilon>0$，在区间内取 $x_1<x_0<x_2$，使它们与 $x_0$ 的距离小于 $\\varepsilon$。",
    "由严格单调性，$y_1=f(x_1)<y_0<y_2=f(x_2)$。令 $\\delta=\\min\\{y_0-y_1,y_2-y_0\\}>0$。",
    "当 $|y-y_0|<\\delta$ 时，必有 $x=f^{-1}(y)\\in(x_1,x_2)$，于是 $|x-x_0|<\\varepsilon$，所以反函数在 $y_0$ 连续。端点处按单侧重复同样论证。"
  ],
  "thm-1-5-4": [
    "反设 $f$ 在闭区间 $[a,b]$ 上无界。则对每个 $n$，存在 $x_n\\in[a,b]$ 使 $|f(x_n)|\\ge n$。",
    "数列 $\\{x_n\\}$ 有界，由 Bolzano-Weierstrass 定理存在收敛子列 $x_{n_k}\\to x_0$，且 $x_0\\in[a,b]$。",
    "由 $f$ 在 $x_0$ 连续，$f(x_{n_k})\\to f(x_0)$，故子列函数值应有界。",
    "但 $|f(x_{n_k})|\\ge n_k\\to\\infty$，矛盾。故 $f$ 在 $[a,b]$ 上有界。"
  ],
  "thm-1-5-5": [
    "由有界性定理，$f([a,b])$ 有界。令 $M=\\sup\\{f(x)\\mid x\\in[a,b]\\}$。",
    "由上确界定义，存在数列 $x_n\\in[a,b]$ 使 $f(x_n)\\to M$。",
    "数列 $x_n$ 有界，取收敛子列 $x_{n_k}\\to x_0\\in[a,b]$。连续性给出 $f(x_{n_k})\\to f(x_0)$。",
    "结合 $f(x_{n_k})\\to M$，得 $f(x_0)=M$，故最大值取到。对下确界和最小值同理。"
  ],
  "thm-1-5-6": [
    "设 $I_0=[a,b]$。不断取中点，若中点函数值为零则已证；否则保留两端函数值异号的半区间。",
    "这样得到闭区间套 $I_n=[a_n,b_n]$，长度 $b_n-a_n=(b-a)/2^n\\to0$。",
    "由闭区间套定理，存在唯一 $\\xi$ 属于所有 $I_n$，并且 $a_n,b_n\\to\\xi$。",
    "因为 $f$ 连续，$f(a_n)\\to f(\\xi)$，$f(b_n)\\to f(\\xi)$。两端函数值始终异号，取极限可知 $f(\\xi)$ 不可能为正或为负，故 $f(\\xi)=0$。"
  ],
  "thm-1-5-7": [
    "由最大最小值定理，存在 $x_m,x_M\\in[a,b]$ 使 $f(x_m)=m$，$f(x_M)=M$。",
    "任取 $\\mu\\in[m,M]$。若 $\\mu=m$ 或 $\\mu=M$，结论已成立。",
    "否则，在 $x_m$ 与 $x_M$ 之间取包含它们的闭区间，函数在其上连续，且端点的函数值分别位于 $\\mu$ 的两侧。",
    "对函数 $g(x)=f(x)-\\mu$ 应用零点存在定理，得到某点 $\\xi$ 使 $g(\\xi)=0$，即 $f(\\xi)=\\mu$。"
  ],
  "thm-1-5-8": [
    "反设 $f$ 在 $[a,b]$ 上连续但不一致连续。则存在 $\\varepsilon_0>0$，对每个 $n$，可找到 $x_n',x_n''\\in[a,b]$，使 $|x_n'-x_n''|<1/n$，但 $|f(x_n')-f(x_n'')|\\ge\\varepsilon_0$。",
    "数列 $\\{x_n'\\}$ 有界，由 Bolzano-Weierstrass 定理存在收敛子列 $x_{n_k}'\\to x_0\\in[a,b]$。",
    "因为 $|x_{n_k}'-x_{n_k}''|<1/n_k\\to0$，所以同一子列的 $x_{n_k}''\\to x_0$。",
    "由连续性，$f(x_{n_k}')\\to f(x_0)$ 且 $f(x_{n_k}'')\\to f(x_0)$，故二者之差趋于 $0$，与始终不小于 $\\varepsilon_0$ 矛盾。"
  ],
  "thm-1-5-9": [
    "必要性：若 $f$ 在 $I$ 上一致连续，取任意满足 $x_n'-x_n''\\to0$ 的点列。给定 $\\varepsilon>0$，一致连续性给出的 $\\delta$ 最终会大于 $|x_n'-x_n''|$，从而 $|f(x_n')-f(x_n'')|<\\varepsilon$。",
    "充分性：若不一致连续，则存在 $\\varepsilon_0>0$ 和点列 $x_n',x_n''$，使 $|x_n'-x_n''|<1/n$，但 $|f(x_n')-f(x_n'')|\\ge\\varepsilon_0$。",
    "这与题设中“距离趋于 0 时函数值差也趋于 0”矛盾。",
    "因此一致连续与点列判别准则等价。"
  ],
  "thm-1-5-10": [
    "必要性：设 $f$ 在开区间 $(a,b)$ 上一致连续。若 $x_n\\to a+$，则 $\\{x_n\\}$ 是 Cauchy 列，由一致连续性可知 $\\{f(x_n)\\}$ 也是 Cauchy 列，故收敛。其极限不依赖所选序列，因此 $f(a+0)$ 存在；右端同理。",
    "充分性：若 $f(a+0)$ 与 $f(b-0)$ 都存在，就把它们分别定义为端点处的函数值，得到在闭区间 $[a,b]$ 上连续的函数 $\\widetilde f$。",
    "由 Cantor 定理，$\\widetilde f$ 在 $[a,b]$ 上一致连续。",
    "限制到 $(a,b)$ 后，$f$ 也一致连续。"
  ],
  "cor-1-5-1": [
    "设 $\\mu$ 位于 $f(a)$ 与 $f(b)$ 之间。若 $f(a)<f(b)$，则 $f(a)\\le\\mu\\le f(b)$。",
    "由介值定理，存在 $\\xi\\in[a,b]$ 使 $f(\\xi)=\\mu$。若 $f(b)<f(a)$，同样可把端点顺序反过来应用介值定理。",
    "因此端点之间的每一个函数值都能被取到。"
  ],
  "cor-1-5-2": [
    "由最大最小值定理，$f$ 在 $[a,b]$ 上取到最小值 $m$ 和最大值 $M$，所以 $f([a,b])\\subseteq[m,M]$。",
    "又由介值定理，任取 $\\mu\\in[m,M]$，总存在 $x\\in[a,b]$ 使 $f(x)=\\mu$，所以 $[m,M]\\subseteq f([a,b])$。",
    "两侧包含关系合并，得到 $f([a,b])=[m,M]$。"
  ],
  "ch3-31-bounded": [
    "设 $f$ 在 $[a,b]$ 上可积。任取一分割 $T$，$f$ 必在某个小区间 $[x_{k-1},x_k]$ 上无界（有限个有界区间之并仍有界）。",
    "固定其余小区间上的取点，只让 $\\xi_k$ 在该小区间内变动。由于 $f$ 无界，可取 $\\xi_k$ 使 $|f(\\xi_k)|$ 任意大。",
    "于是黎曼和 $\\sum\\limits_{i=1}^{n}f(\\xi_i)\\Delta x_i$ 可任意大或任意小，不可能有有限极限，与可积矛盾。",
    "故可积函数必有界；而有界不必可积（Dirichlet 函数），所以有界只是必要条件。"
  ],
  "ch3-31-integrable-iff": [
    "必要性：设 $\\int_a^b f=I$。任给 $\\varepsilon>0$，存在 $\\delta>0$，当 $d<\\delta$ 时对任意取点 $\\left|\\sum f(\\xi_i)\\Delta x_i-I\\right|<\\frac{\\varepsilon}{2}$。",
    "在上式中让各段的取点逼近上确界，得 $S(T)\\le I+\\frac{\\varepsilon}{2}$；逼近下确界得 $s(T)\\ge I-\\frac{\\varepsilon}{2}$。故 $S(T)-s(T)=\\sum\\omega_i\\Delta x_i<\\varepsilon$。",
    "充分性：设对任意分割，当 $d\\to0$ 时 $\\sum\\omega_i\\Delta x_i\\to0$。由于加细分割时 $s(T)$ 不减、$S(T)$ 不增，且 $s\\le S$，两者极限相同，记为 $I$。",
    "对任意取点有 $s(T)\\le\\sum f(\\xi_i)\\Delta x_i\\le S(T)$，于是 $\\left|\\sum f(\\xi_i)\\Delta x_i-I\\right|\\le S(T)-s(T)<\\varepsilon$。极限存在且与分割、取点无关，故 $f$ 可积。"
  ],
  "ch3-31-classes": [
    "连续情形：$f$ 在闭区间上一致连续，任给 $\\varepsilon>0$ 存在 $\\delta>0$，当 $\\Delta x_i<\\delta$ 时 $\\omega_i<\\frac{\\varepsilon}{b-a}$，于是 $\\sum\\omega_i\\Delta x_i<\\varepsilon$。",
    "单调情形：不妨设 $f$ 递增，则 $\\omega_i=f(x_i)-f(x_{i-1})$，$\\sum\\omega_i\\Delta x_i\\le d\\sum\\omega_i=d(f(b)-f(a))\\to0$。",
    "有限间断情形：设断点为 $c_1,\\dots,c_k$。用总长小于 $\\varepsilon$ 的小区间覆盖它们，其余部分上 $f$ 连续（因而一致连续），振幅和可任意小。",
    "两种部分的振幅和相加仍任意小，由充要条件得可积。"
  ],
  "ch3-31-linearity": [
    "对同一分割与同一组取点，$\\sum(\\alpha f+\\beta g)(\\xi_i)\\Delta x_i=\\alpha\\sum f(\\xi_i)\\Delta x_i+\\beta\\sum g(\\xi_i)\\Delta x_i$。",
    "由 $f,g$ 可积，当 $d\\to0$ 时两个和分别趋于 $\\int_a^b f$、$\\int_a^b g$。",
    "由极限的四则运算，左边的极限存在且等于 $\\alpha\\int_a^b f+\\beta\\int_a^b g$，故 $\\alpha f+\\beta g$ 可积且公式成立。"
  ],
  "ch3-31-finite-points": [
    "设 $g$ 与 $f$ 只在有限个点 $c_1,\\dots,c_k$ 处不同。任取分割，把含有这些点的区间单独标出，其余区间上 $f=g$。",
    "在标出的区间上，$g$ 的振幅不超过 $f$ 的振幅加 $2\\max|f|+2\\max|g|$ 之类的常数，而这些区间的总长可任意小。",
    "于是 $g$ 的振幅加权和与 $f$ 的振幅加权和之差可任意小，由充要条件 $g$ 可积。",
    "对积分值，两个黎曼和只在这些总长可任意小的区间上不同，取极限后相等。"
  ],
  "ch3-31-additivity": [
    "设 $a<c<b$，$f$ 在 $[a,b]$ 上可积。取 $[a,c]$ 与 $[c,b]$ 的分割并合并，得到 $[a,b]$ 的分割；整段的黎曼和等于两段黎曼和之和。",
    "令 $d\\to0$，整段和趋于 $\\int_a^b f$；两边同时对 $d\\to0$ 取极限，得 $\\int_a^c f+\\int_c^b f=\\int_a^b f$。",
    "至于 $f$ 在两段上的可积性：若某段不可积，可用该段上的振幅和构造整段上振幅和趋于零的反例，与整段可积矛盾。",
    "当 $c$ 在 $[a,b]$ 之外时，用 $\\int_a^b=-\\int_b^a$ 把区间调换到上述情形即可。"
  ],
  "ch3-31-monotone": [
    "任取分割与取点，由 $f(\\xi_i)\\le g(\\xi_i)$ 且 $\\Delta x_i>0$，得 $\\sum f(\\xi_i)\\Delta x_i\\le\\sum g(\\xi_i)\\Delta x_i$。",
    "令 $d\\to0$，左边的极限为 $\\int_a^b f$，右边为 $\\int_a^b g$。",
    "由极限的保序性，$\\int_a^b f\\le\\int_a^b g$。取 $g\\equiv M$、$f\\equiv m$ 即得估值不等式。"
  ],
  "ch3-31-abs": [
    "对任意 $x,y$，$\\bigl||f(x)|-|f(y)|\\bigr|\\le|f(x)-f(y)|$，故 $|f|$ 在每个小区间上的振幅不超过 $f$ 的振幅。",
    "于是 $|f|$ 的振幅加权和不超过 $f$ 的振幅加权和，后者趋于零，故 $|f|$ 可积。",
    "又 $-|f(x)|\\le f(x)\\le|f(x)|$，由单调性得 $-\\int_a^b|f|\\le\\int_a^b f\\le\\int_a^b|f|$，即 $\\left|\\int_a^b f\\right|\\le\\int_a^b|f|$。"
  ],
  "ch3-31-product": [
    "设 $|f|\\le M_f$，$|g|\\le M_g$。对任意 $x,y$ 有 $f(x)g(x)-f(y)g(y)=f(x)(g(x)-g(y))+g(y)(f(x)-f(y))$。",
    "取绝对值得 $|f(x)g(x)-f(y)g(y)|\\le M_f|g(x)-g(y)|+M_g|f(x)-f(y)|$，对 $x,y$ 取上确界得 $\\omega_i(fg)\\le M_f\\omega_i(g)+M_g\\omega_i(f)$。",
    "两边乘以 $\\Delta x_i$ 求和：$\\sum\\omega_i(fg)\\Delta x_i\\le M_f\\sum\\omega_i(g)\\Delta x_i+M_g\\sum\\omega_i(f)\\Delta x_i\\to0$。",
    "由可积的充要条件，$fg$ 可积。"
  ],
  "ch3-31-mvt": [
    "设 $g\\ge0$，$m=\\min_{[a,b]}f$，$M=\\max_{[a,b]}f$（$f$ 连续故取到）。则 $mg(x)\\le f(x)g(x)\\le Mg(x)$。",
    "由单调性积分得 $m\\int_a^b g\\le\\int_a^b fg\\le M\\int_a^b g$。若 $\\int_a^b g=0$，则 $\\int_a^b fg=0$，任取 $\\xi$ 即可。",
    "若 $\\int_a^b g>0$，则 $\\frac{\\int_a^b fg}{\\int_a^b g}\\in[m,M]$，由 $f$ 连续及介值定理，存在 $\\xi\\in[a,b]$ 使 $f(\\xi)$ 等于该比值。",
    "两边乘以 $\\int_a^b g$ 即得 $\\int_a^b fg=f(\\xi)\\int_a^b g$；$g\\le0$ 时对 $-g$ 用同样论证。"
  ],
  "ch3-31-mvt-special": [
    "在定理 3.1.12 中取 $g(x)\\equiv1$（不变号且可积），得 $\\int_a^b f=f(\\xi)(b-a)$。",
    "于是 $f(\\xi)=\\frac{1}{b-a}\\int_a^b f$，即连续函数必取到它在区间上的平均值。"
  ],
  "ch3-32-nl": [
    "任取分割 $T$。在 $[x_{i-1},x_i]$ 上对 $F$ 用拉格朗日中值定理：存在 $\\xi_i$ 使 $F(x_i)-F(x_{i-1})=F'(\\xi_i)\\Delta x_i=f(\\xi_i)\\Delta x_i$。",
    "对 $i=1,\\dots,n$ 求和，左端望远镜相消得 $F(b)-F(a)=\\sum\\limits_{i=1}^{n}f(\\xi_i)\\Delta x_i$。",
    "由于 $f$ 可积，令 $d\\to0$，右端趋于 $\\int_a^b f(x)\\,dx$，故 $\\int_a^b f=F(b)-F(a)$。"
  ],
  "ch3-32-variable-upper": [
    "对 $x\\in[a,b)$ 与 $\\Delta x>0$（使 $x+\\Delta x\\le b$），$\\Phi(x+\\Delta x)-\\Phi(x)=\\int_x^{x+\\Delta x}f(t)\\,dt$。",
    "由积分中值定理，存在 $\\xi$ 介于 $x$ 与 $x+\\Delta x$ 之间，使该积分等于 $f(\\xi)\\Delta x$。",
    "$\\left|\\frac{\\Phi(x+\\Delta x)-\\Phi(x)}{\\Delta x}-f(x)\\right|=|f(\\xi)-f(x)|$。当 $\\Delta x\\to0$ 时 $\\xi\\to x$，由 $f$ 连续该式趋于零。",
    "故 $\\Phi'(x)=f(x)$；端点处取单侧导数同理。"
  ],
  "ch3-32-existence": [
    "令 $\\Phi(x)=\\int_a^x f(t)\\,dt$，由定理 3.2.3，$\\Phi$ 在 $[a,b]$ 上可导且 $\\Phi'(x)=f(x)$。",
    "按定义 $\\Phi$ 就是 $f$ 在 $[a,b]$ 上的一个原函数，且 $\\Phi(a)=\\int_a^a f=0$。"
  ],
  "ch3-32-linear": [
    "设 $F'=f$，$G'=g$。对 $H=\\alpha F+\\beta G$ 求导得 $H'=\\alpha F'+\\beta G'=\\alpha f+\\beta g$。",
    "故 $\\alpha F+\\beta G$ 是 $\\alpha f+\\beta g$ 的一个原函数。",
    "任意两个原函数只差常数，故 $\\int(\\alpha f+\\beta g)\\,dx=\\alpha F+\\beta G+C=\\alpha\\int f\\,\\mathrm{d}x+\\beta\\int g\\,\\mathrm{d}x$（常数合并进 $C$）。"
  ],
  "ch3-33-first-sub": [
    "由 $F'(u)=f(u)$ 与复合函数求导法则，$\\frac{\\mathrm{d}}{\\mathrm{d}x}F(\\varphi(x))=F'(\\varphi(x))\\varphi'(x)=f(\\varphi(x))\\varphi'(x)$。",
    "故 $F(\\varphi(x))$ 是 $f(\\varphi(x))\\varphi'(x)$ 的一个原函数。",
    "按不定积分定义，$\\int f(\\varphi(x))\\varphi'(x)\\,\\mathrm{d}x=F(\\varphi(x))+C$。",
    "而 $\\mathrm{d}\\varphi(x)=\\varphi'(x)\\mathrm{d}x$，公式即 $\\int f(u)\\,\\mathrm{d}u=F(u)+C$ 在 $u=\\varphi(x)$ 处的写法，故结果里保留 $\\varphi(x)$ 不必换回 $u$。"
  ],
  "ch3-33-second-sub": [
    "设 $F'(t)=f(\\varphi(t))\\varphi'(t)$，令 $G(x)=F(\\varphi^{-1}(x))$，其中 $t=\\varphi^{-1}(x)$。",
    "由反函数求导法则 $(\\varphi^{-1})'(x)=\\frac{1}{\\varphi'(t)}$，得 $G'(x)=F'(t)\\cdot\\frac{1}{\\varphi'(t)}=f(\\varphi(t))=f(x)$。",
    "故 $G$ 是 $f$ 的原函数，即 $\\int f(x)\\,\\mathrm{d}x=F(\\varphi^{-1}(x))+C$。",
    "这也说明 $\\varphi'(t)\\ne0$ 不能省：没有它，反函数可导性失去保证，$G'(x)$ 的推导不成立。"
  ],
  "ch3-33-rational": [
    "由实系数多项式的唯一分解定理，$Q_m(x)$ 分解为一次因子 $(x-a)^\\alpha$ 与判别式小于零的二次因子 $(x^2+px+q)^\\mu$ 之积。",
    "对一次因子作带余除法：$\\frac{P}{(x-a)^\\alpha}=\\frac{A_1}{x-a}+\\cdots+\\frac{A_\\alpha}{(x-a)^\\alpha}+\\frac{R}{(x-a)^\\alpha}$（$R$ 次数更低），逐层进行；对二次因子同理拆成 $\\frac{M_kx+N_k}{(x^2+px+q)^k}$。",
    "两边乘以 $Q_m(x)$ 得恒等式，比较 $x$ 的各次幂系数得线性方程组，未知数个数与方程个数都等于 $m$。",
    "部分分式基函数 $\\frac{x^j}{(x-a)^k}$、$\\frac{x^j}{(x^2+px+q)^k}$ 在因子两两互素时线性无关，故该方程组系数行列式非零、解唯一，系数都是实数。"
  ],
  "ch3-34-sub-formula": [
    "由定理 3.3.1，$F(\\varphi(t))$ 是 $f(\\varphi(t))\\varphi'(t)$ 在 $[\\alpha,\\beta]$ 上的原函数。",
    "对左端用 N-L 公式：$\\int_a^b f(x)\\,\\mathrm{d}x=F(b)-F(a)$。",
    "对右端用 N-L 公式：$\\int_\\alpha^\\beta f(\\varphi(t))\\varphi'(t)\\,\\mathrm{d}t=F(\\varphi(\\beta))-F(\\varphi(\\alpha))=F(b)-F(a)$。",
    "两端相等。整个论证只用到 $F\\circ\\varphi$ 可导，不要求 $\\varphi$ 单调或 $\\varphi'\\ne0$，这正是注 1 指出的与第二类换元的差别。"
  ],
  "ch3-34-symmetry": [
    "由区间可加性，$\\int_{-a}^a f=\\int_{-a}^0 f+\\int_0^a f$，其中第二项作 $x=-t$ 得 $\\int_0^a f(-t)\\,\\mathrm{d}t$。",
    "若 $f$ 为偶函数，$f(-t)=f(t)$，故 $\\int_{-a}^a f=2\\int_0^a f$。",
    "若 $f$ 为奇函数，$f(-t)=-f(t)$，故 $\\int_{-a}^a f=\\int_0^a f-\\int_0^a f=0$。"
  ],
  "ch3-36-p-integral": [
    "$p\\ne1$ 时 $\\int_a^b\\frac{\\mathrm{d}x}{x^p}=\\frac{1}{1-p}\\left(b^{1-p}-a^{1-p}\\right)$。",
    "$p>1$ 时 $1-p<0$，$b^{1-p}\\to0$，极限为 $\\frac{a^{1-p}}{p-1}$，故收敛。",
    "$p<1$ 时 $1-p>0$，$b^{1-p}\\to+\\infty$，故发散。",
    "$p=1$ 时 $\\int_a^b\\frac{\\mathrm{d}x}{x}=\\ln b-\\ln a\\to+\\infty$，故发散。"
  ],
  "ch3-36-q-integral": [
    "$q\\ne1$ 时 $\\int_{a+\\varepsilon}^b(x-a)^{-q}\\mathrm{d}x=\\frac{(b-a)^{1-q}-\\varepsilon^{1-q}}{1-q}$。",
    "$q<1$ 时 $1-q>0$，$\\varepsilon^{1-q}\\to0$，极限为 $\\frac{(b-a)^{1-q}}{1-q}$，故收敛。",
    "$q>1$ 时 $1-q<0$，$\\varepsilon^{1-q}\\to+\\infty$；$q=1$ 时积分为 $\\ln(b-a)-\\ln\\varepsilon\\to+\\infty$。两种情形都发散。",
    "对 $\\int_a^b(b-x)^{-q}\\mathrm{d}x$ 作 $x\\mapsto a+b-x$ 即化为同一形状，结论相同。"
  ],
  "ch3-36-bounded-criterion": [
    "$f\\ge0$ 使 $F(b)=\\int_a^b f$ 单调不减：$b_2>b_1$ 时 $F(b_2)-F(b_1)=\\int_{b_1}^{b_2}f\\ge0$。",
    "若 $F(b)$ 有界，由单调有界定理 $\\lim\\limits_{b\\to+\\infty}F(b)$ 存在，即积分收敛。",
    "若 $F(b)$ 无界，由单调性 $\\lim\\limits_{b\\to+\\infty}F(b)=+\\infty$，积分发散。",
    "两个方向合起来就是充要条件。"
  ],
  "ch3-36-comparison": [
    "（1）若 $\\int g$ 收敛，由有界判别法 $G(b)=\\int_a^b g$ 有界；由 $0\\le f\\le g$ 得 $F(b)=\\int_a^b f\\le G(b)$ 有界，故 $\\int f$ 收敛。",
    "（2）若 $\\int f$ 发散，非负函数的积分只有收敛或发散到 $+\\infty$ 两种可能，故 $F(b)\\to+\\infty$；又 $G(b)\\ge F(b)$，故 $G(b)\\to+\\infty$，$\\int g$ 发散。",
    "若只在某个 $X$ 之后满足不等式，前面一段是正常积分，不影响敛散性。"
  ],
  "ch3-36-limit-comparison": [
    "$0<l<+\\infty$：取 $\\varepsilon=\\frac l2$，存在 $X$，$x>X$ 时 $\\frac l2<\\frac{f(x)}{g(x)}<\\frac{3l}{2}$，即 $\\frac l2g<f<\\frac{3l}{2}g$，由比较判别法两者同敛散。",
    "$l=0$：存在 $X$，$x>X$ 时 $f(x)<g(x)$；若 $\\int g$ 收敛，由比较判别法 $\\int f$ 收敛。",
    "$l=+\\infty$：存在 $X$，$x>X$ 时 $f(x)>g(x)$；若 $\\int g$ 发散，则 $\\int f$ 发散。"
  ],
  "ch3-36-cauchy": [
    "记 $F(b)=\\int_a^b f$，则 $\\int_a^{+\\infty}f$ 收敛等价于 $F(b)$ 当 $b\\to+\\infty$ 时极限存在。",
    "由函数极限的 Cauchy 准则，$F$ 有极限当且仅当 $\\forall\\varepsilon>0$，$\\exists X>a$，使 $b_2>b_1>X$ 时 $|F(b_2)-F(b_1)|<\\varepsilon$。",
    "而 $F(b_2)-F(b_1)=\\int_{b_1}^{b_2}f(x)\\,\\mathrm{d}x$，代入即得题中条件；条件对 $f$ 的符号没有任何限制。"
  ],
  "ch3-36-linear": [
    "对任意 $b>a$，由定积分的线性性质 $\\int_a^b(\\alpha f+\\beta g)\\mathrm{d}x=\\alpha\\int_a^b f\\mathrm{d}x+\\beta\\int_a^b g\\mathrm{d}x$。",
    "令 $b\\to+\\infty$，右端两项极限都存在（分别为 $\\int_a^{+\\infty}f$ 与 $\\int_a^{+\\infty}g$），由极限的四则运算左端极限存在。",
    "故 $\\alpha f+\\beta g$ 的反常积分收敛，且等于 $\\alpha\\int_a^{+\\infty}f+\\beta\\int_a^{+\\infty}g$。"
  ],
  "ch3-36-abs-cond": [
    "设 $\\int_a^{+\\infty}|f|$ 收敛，由 Cauchy 准则，$\\forall\\varepsilon>0$，$\\exists X$，$b_2>b_1>X$ 时 $\\int_{b_1}^{b_2}|f(x)|\\mathrm{d}x<\\varepsilon$。",
    "于是 $\\left|\\int_{b_1}^{b_2}f(x)\\mathrm{d}x\\right|\\le\\int_{b_1}^{b_2}|f(x)|\\mathrm{d}x<\\varepsilon$，$f$ 满足 Cauchy 条件，故 $\\int_a^{+\\infty}f$ 收敛。",
    "反之不成立：$\\int_1^{+\\infty}\\frac{\\sin x}{x}\\mathrm{d}x$ 条件收敛，而 $\\int_1^{+\\infty}\\frac{|\\sin x|}{x}\\mathrm{d}x$ 发散（与调和级数同阶）。"
  ],
  "ch3-36-parts-improper": [
    "对任意 $b>a$，定积分分部公式给出 $\\int_a^b uv'\\mathrm{d}x=u(b)v(b)-u(a)v(a)-\\int_a^b u'v\\mathrm{d}x$。",
    "若 $uv\\big|_a^{+\\infty}$ 与 $\\int_a^{+\\infty}u'v$ 都有意义（极限存在），令 $b\\to+\\infty$ 即得 $\\int_a^{+\\infty}uv'=uv\\big|_a^{+\\infty}-\\int_a^{+\\infty}u'v$。",
    "反之若已知左端收敛，把上式移项同样得到右端两项的关系，故等式在「右端有意义」的前提下成立。"
  ],
  "ch3-36-gamma-recursion": [
    "$\\Gamma(x+1)=\\int_0^{+\\infty}t^xe^{-t}\\mathrm{d}t$，取 $u=t^x$、$\\mathrm{d}v=e^{-t}\\mathrm{d}t$，$v=-e^{-t}$。",
    "由定理 3.6.11，$\\Gamma(x+1)=\\left[-t^xe^{-t}\\right]_0^{+\\infty}+x\\int_0^{+\\infty}t^{x-1}e^{-t}\\mathrm{d}t$。",
    "$t\\to+\\infty$ 时 $t^xe^{-t}\\to0$；$t=0$ 处 $t^x\\to0$（$x>0$），故边界项为 $0$，得 $\\Gamma(x+1)=x\\Gamma(x)$。",
    "由 $\\Gamma(1)=\\int_0^{+\\infty}e^{-t}\\mathrm{d}t=1$，归纳得 $\\Gamma(n+1)=n!$。"
  ],
  "ch3-36-beta-property": [
    "对称性：令 $x=1-t$，$\\mathrm{B}(p,q)=\\int_0^1(1-t)^{p-1}t^{q-1}\\mathrm{d}t=\\mathrm{B}(q,p)$。",
    "递推：取 $u=(1-x)^{q-1}$、$\\mathrm{d}v=x^{p-1}\\mathrm{d}x$，$v=\\frac{x^p}{p}$，分部得 $\\mathrm{B}(p,q)=\\frac{q-1}{p}\\int_0^1x^p(1-x)^{q-2}\\mathrm{d}x$。",
    "把 $x^p=x^{p-1}\\left[1-(1-x)\\right]$ 代入，得 $\\mathrm{B}(p,q)=\\frac{q-1}{p}\\left[\\mathrm{B}(p,q-1)-\\mathrm{B}(p,q)\\right]$，移项得 $\\mathrm{B}(p,q)=\\frac{q-1}{p+q-1}\\mathrm{B}(p,q-1)$。",
    "由对称性改写为 $\\mathrm{B}(p,q)=\\frac{p-1}{p+q-1}\\mathrm{B}(p-1,q)$；整数情形反复使用并配合 $\\mathrm{B}(m,1)=\\frac1m$，即得 $\\mathrm{B}(m,n)=\\frac{(m-1)!(n-1)!}{(m+n-1)!}$。"
  ]
};
