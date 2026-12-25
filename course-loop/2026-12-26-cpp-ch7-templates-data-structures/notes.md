# C++ 程序设计：查找与排序（第七讲）

> 整理日期：2026-12-26　｜　课程：C++程序设计　｜　建议学习时长：180 分钟

## 这份笔记覆盖什么

- **第七讲 模板与数据结构（查找、排序算法部分）**：PDF 共 22 页，课件正文标为**第 6 章**。本讲覆盖 6.2–6.2.1 查找、顺序查找、折半查找（过程、递归版例 6.4、迭代版例 6.5）和 6.6.2 直接插入（例 6.6）、冒泡（例 6.8）、直接选择（例 6.9）。
- 这 22 页**没有展开模板语法**，所以本次没有补模板条目，只整理课件实际讲到的查找与排序部分。
- 学习页 `cpp-knowledge-review` 第七讲新增 **19 条**：第 6 章 19 条；全页现为 **156 条、6 章**（第 1 章 23、第 2 章 36、第 3 章 34、第 4 章 7、第 5 章 37、第 6 章 19），第 1、2 章已于同日按第一、二讲讲义补齐，原“待补前置章”占位已移除。
- 标注“补充分析”的复杂度、稳定性、交换次数等，是按课件代码写的常规分析，不是课件原文；课件只明确了冒泡“可利用部分有序性”的优点。

## 一、先抓住主线

- 查找是在数据集合中寻找满足条件的对象并给出其具体信息；顺序查找从第一个元素逐个比较到找到或扫完末尾，不要求有序，最坏比较 n 次。
- 折半查找要求数据有序：每轮取中点 mid=(low+high)/2 比较，相等返回 mid；升序时 a[mid] 偏大就令 high=mid-1 去左半，偏小就令 low=mid+1 去右半；low>high 说明区间为空、查找失败。
- 折半递归版（例 6.4）令 mid=-1，low>high 时直接 return mid，子调用的返回值必须赋给 mid；相等时两个 if 都不走，保留中点下标返回。递归易读但有调用栈开销。
- 折半迭代版（例 6.5）初始 low=0、high=n-1，while(low<=high) 内比较后移动边界，相等立刻 return mid，循环结束 return -1；两种实现都按 O(log n) 次比较（补充分析）。
- 直接插入排序：把 a[0..i-1] 视为有序前缀，取出 temp=a[i]，只要 j>0 且 temp<a[j-1] 就把 a[j-1] 右移一格，最后把 temp 放到空出的 slist[j]。最坏 O(n^2)、最好 O(n)。
- 冒泡排序（本讲为交换排序）：内层 j 从 n-1 递减到 i+1，若 slist[j]<slist[j-1] 就交换相邻两项；第 i 趟把待排部分的最小值送到 a[i]。noswap 每趟重置为 true，某趟若一次交换都没发生就 break 提前结束。
- 直接选择排序：第 i 趟在 a[i..n-1] 中找最小元素，用 k 和 temp 同步记录最小值下标与值，内层扫描结束后若 k!=i 才交换 a[i] 与 a[k]。比较次数固定为 n(n-1)/2，最好最坏都是 O(n^2)，至多交换 n-1 次。
- 稳定性（补充）：直接插入、冒泡稳定（严格小于才移动或交换），直接选择不稳定。本讲课件只给出了 6.2 与 6.6.2 两小节，没有展开模板语法，因此知识点页新增 19 条均为查找与排序。

## 二、逐块复习

### 01　查找与顺序查找

查找（search）是在数据集合中寻找满足条件的数据对象，找到后还要给出对象的具体信息；数据库技术中称为检索（课件 P2–P3）。顺序查找从数据集合的第一个元素开始，按顺序逐个比较，直到找到目标或查到最后一个元素为止；课件没有要求数据有序，也没有给代码。按比较次数补充：最好 1 次、最坏 n 次、O(n)。

### 02　折半查找的前提与区间规则

折半查找只适用于有序数据（关键字小的在前为升序）。每轮看闭区间 [low, high] 的中点 mid=(low+high)/2：a[mid]==x 就返回 mid；升序时 a[mid]>x → x 只可能在 [low, mid-1]；a[mid]<x → 只可能在 [mid+1, high]。必须排除已经比较过的 mid，所以是 mid-1/mid+1 而不是 mid；low>high 时区间为空，判定不存在。

### 03　折半过程示例

在 {2,3,5,8,10,15,16,18,24,28,30} 中找 8：low=0,high=10 → mid=5,a[5]=15>8 → high=4；mid=2,a[2]=5<8 → low=3；mid=3,a[3]=8 → 返回 3，共 3 次比较。找 14：mid 依次为 5(a=15)→high=4，2(a=5)→low=3，3(a=8)→low=4，4(a=10)→low=5，low>high 返回 -1，共 4 次比较。

### 04　递归版 Binarysearch（例 6.4）

形参为 slist、x（const int&）、low、high。int mid=-1；只有 low<=high 时才计算 mid 或深入：slist[mid]<x → mid=Binarysearch(slist,x,mid+1,high)；x<slist[mid] → mid=Binarysearch(slist,x,low,mid-1)；相等时两个 if 都不走，保留中点返回。若忽略返回值，父层会返回自己的中点；空区间那层不进入 if，return -1 并逐层上传。课件评价：递归易读易懂但效率低（调用开销）。main 例：{3,5,8,10,21,34,56,66,89,90} 查 34，路径 mid=4(21)→7(66)→5(34)，返回 5。

### 05　迭代版 Binarysearch（例 6.5）

int high=n-1, low=0, mid; while(low<=high){ mid=(low+high)/2; if(x<slist[mid]) high=mid-1; else if(slist[mid]<x) low=mid+1; else return mid; } return -1;。high 初值为 n-1 而不是 n；low==high 时还剩一个元素必须继续；循环因 low>high 结束即不存在。迭代版省去递归栈，空间 O(1)（补充分析）。

### 06　直接插入排序与逐趟推演

插入第 i（i≥1）个元素时，前 i 个元素 a[0..i-1] 已排好；把它与 a[i-1]、a[i-2]… 从右向左依次比较，找到合适位置插入。例：8 6 7 9 4 5 2 → [6,8] → [6,7,8] → [6,7,8,9]（9 无需移动）→ [4,6,7,8,9] → [4,5,6,7,8,9] → [2,4,5,6,7,8,9]。数组里的“插入”不是交换，而是比 temp 大的元素逐个后移，最后把 temp 放进空位。

### 07　InsertSort 代码与边界

for(i=1;i<n;i++){ temp=slist[i]; j=i; while(j>0 && temp<slist[j-1]){ slist[j]=slist[j-1]; j--; } slist[j]=temp; }。j>0 必须写在 && 左侧：短路求值保证 j==0 时不会算 slist[j-1] 而越界；循环结束时 j 就是 temp 应放的位置（a[0..j-1] 都不大于 temp，a[j..i-1] 已右移）。用严格 <：相等时停，相等元素不越过，插入排序稳定；改成 <= 仍能排成升序但会破坏稳定性。

### 08　冒泡排序与 noswap 早停

for(i=0;i<n-1;i++){ noswap=true; for(j=n-1;j>i;j--) if(slist[j]<slist[j-1]){ 交换; noswap=false; } if(noswap) break; }。升序时从后向前比较相邻两项，小的向低下标“冒”；第 i 趟把未排部分的最小值放到 a[i]。每趟开始时必须重新把 noswap 置 true，否则某趟交换过之后它会一直为 false，无法提前退出。早停的优点：利用原来的部分有序性；数据已升序时第 1 趟比较 n-1 次、0 次交换就直接结束。

### 09　冒泡第一趟示例

对 15 18 5 9 23 10 13 7 16，按 j=8→1 比较相邻元素：j=8 不换，j=7,6,5,4 交换（7 一路左移），j=3 不换（7>5），j=2、1 交换（5 一路左移）。第一趟结束为 5 15 18 7 9 23 10 13 16，共 9 次比较、6 次交换（j=7,6,5,4,2,1），noswap=false。

### 10　直接选择排序代码与推演

for(i=0;i<n-1;i++){ k=i; temp=slist[i]; for(j=i+1;j<n;j++) if(slist[j]<temp){ k=j; temp=slist[j]; } if(k!=i){ temp=slist[i]; slist[i]=slist[k]; slist[k]=temp; } }。k 与 temp 必须同步更新；内层只记录最小值的下标和值，扫完才交换。对 45 64 24 72 18 8：i=0 换 8→8 64 24 72 18 45；i=1 换 18→8 18 24 72 64 45；i=2 最小 24 本来就在 a[2]，不换；i=3 换 45→8 18 24 45 64 72；i=4 最小 64 就在 a[4]，不换，结束。

### 11　三种排序对比（复杂度与稳定性为补充分析）

直接插入：最坏 O(n^2)、最好 O(n)（已有序时只比较不移动），稳定；冒泡（带早停）：最坏 O(n^2)、最好 O(n)（已有序一趟结束），稳定；直接选择：最好最坏都 O(n^2)，比较次数 n(n-1)/2 固定，最多交换 n-1 次，不稳定（2a 2b 1 第一趟后 2a 在 2b 后）。三者额外空间都是 O(1)。课件明确写出的只有冒泡“可利用部分有序性”，复杂度、稳定性、交换次数属于标准结论的补充。

## 三、课件代码速查

以下代码按课件修改版整理，可直接对照手写与上机。

### 递归版 Binarysearch（例 6.4 修改版）

```cpp
int Binarysearch(const int slist[], const int & x,
                 const int low, const int high) // x 为定值
{
    int mid = -1;
    if (low <= high) {
        mid = (low + high) / 2;
        if (slist[mid] < x)
            mid = Binarysearch(slist, x, mid + 1, high);   // 中间点小，查右区间
        else if (x < slist[mid])
            mid = Binarysearch(slist, x, low, mid - 1);    // 中间点大，查左区间
    }
    return mid; // 找到返回下标；区间为空时 mid 仍为 -1
}
```

### 迭代版 Binarysearch（例 6.5 修改版）

```cpp
int Binarysearch(const int slist[], const int x, const int n)
{
    int high = n - 1, low = 0, mid;
    while (low <= high)
    {
        mid = (low + high) / 2;
        if (x < slist[mid]) high = mid - 1;
        else if (slist[mid] < x) low = mid + 1;
        else return mid;
    }
    return -1;
}
```

### 直接插入排序 InsertSort（例 6.6 修改版）

```cpp
void InsertSort(int slist[], int n)
{
    int temp;
    int i, j;
    for (i = 1; i < n; i++)
    {
        temp = slist[i];
        j = i;
        while (j > 0 && temp < slist[j - 1])
        {
            slist[j] = slist[j - 1];
            j--;              // 查找与移动同时做
        }
        slist[j] = temp;
    }
}
```

### 冒泡排序 BubbleSort（例 6.8 修改版，带早停）

```cpp
void BubbleSort(int slist[], int n)
{
    bool noswap;
    int i, j;
    int temp;
    for (i = 0; i < n - 1; i++)
    {                        // 最多做 n-1 趟
        noswap = true;       // 未交换标志为真
        for (j = n - 1; j > i; j--)
        {                    // 从下往上冒泡
            if (slist[j] < slist[j - 1])
            {
                temp = slist[j];
                slist[j] = slist[j - 1];
                slist[j - 1] = temp;
                noswap = false;
            }
        }
        if (noswap) break;   // 本趟无交换，则终止算法
    }
}
```

### 直接选择排序 SelectSort（例 6.9 修改版）

```cpp
void SelectSort(int slist[], int n)
{
    int i, j, k;
    int temp;
    for (i = 0; i < n - 1; i++)
    {
        k = i;
        temp = slist[i];
        for (j = i + 1; j < n; j++)
            if (slist[j] < temp)
            {
                k = j;
                temp = slist[j];
            }
        if (k != i)
        {
            temp = slist[i];
            slist[i] = slist[k];
            slist[k] = temp;
        }
    }
}
```

## 四、复习题（共 12 题）

先合上笔记独立作答，再打开[复习题页面](review-questions.html)；每题下方有折叠参考答案，作答后再展开核对。

1. 折半查找对数据有什么前提？为什么比较后要把区间改成 [low, mid-1] 或 [mid+1, high]，而不是继续保留 mid？low > high 说明什么？
2. 有序数组 a = {2, 3, 5, 8, 10, 15, 16, 18, 24, 28, 30}，下标 0–10。按折半查找（mid=(low+high)/2，整数除法）查 x=8，请列出每一轮的 low、high、mid、a[mid] 以及区间如何移动，最后返回什么？一共比较了几次？
3. 仍用有序数组 a = {2, 3, 5, 8, 10, 15, 16, 18, 24, 28, 30} 查 x=14。请写出每轮的 low、high、mid、a[mid] 和移动方向；循环/递归在什么条件下停止，返回什么？
4. 读递归版 Binarysearch： int Binarysearch(const int slist[], const int &x, const int low, const int high) { int mid = -1; if (low <= high) { mid = (low + high) / 2; if (slist[mid] < x) mid = Binarysearch(slist, x, mid + 1, high); else if (x < slist[mid]) mid = Binarysearch(slist, x, low, mid - 1); } return mid; } 回答：① mid 为什么要初始化成 -1？② 当 slist[mid] == x 时函数走哪条分支、为什么能返回正确下标？③ 若把两个递归调用前的 “mid =” 去掉，会发生什么？④ 找不到时 -1 是怎么一层层传回来的？
5. 默写折半查找的迭代版：int Binarysearch(const int slist[], const int x, const int n)，要求 slist 为升序数组、找不到返回 -1。写出初始值、while 条件和三个分支，并说明为什么 high 的初值是 n-1。
6. 对 a = {8, 6, 7, 9, 4, 5, 2} 做直接插入排序（升序）。写出 i=1,2,…,6 每一趟结束后的数组状态，并指出哪些趟没有发生元素移动。
7. InsertSort 的内层是：while (j > 0 && temp < slist[j-1]) { slist[j] = slist[j-1]; j--; } slist[j] = temp;。请回答：① 为什么 j>0 必须写在 temp<slist[j-1] 前面？② 循环结束时 j 指向什么？③ 若把 temp<slist[j-1] 的 < 改成 <=，排序结果还对吗？相等元素的相对次序会怎样？
8. 冒泡排序（本讲代码）升序时，内层为什么写 for (j=n-1; j>i; j--) 从后向前扫？第 i 趟结束后哪个元素已确定在最终位置？noswap 标志的作用是什么，为什么它必须在外层循环体内、每趟开始时重新赋值为 true？
9. 按本讲冒泡代码，对 a = {15, 18, 5, 9, 23, 10, 13, 7, 16} 做升序排序。写出第一趟（i=0）结束后数组的状态、第一趟发生的交换次数，以及哪些 j 的相邻比较发生了交换；第一趟结束 noswap 是什么值？
10. 对 a = {45, 64, 24, 72, 18, 8} 做直接选择排序（升序，n=6）。逐趟写出 i、待排区 a[i..5] 中的最小值及其下标 k、是否交换、该趟结束后的数组；一共几趟？哪几趟 k==i？
11. 在直接插入、冒泡（带 noswap 早停）、直接选择三种排序中：① 哪种在数据已经基本有序时还能利用有序性、最好情况只需 O(n) 次比较？② 哪种比较次数与输入顺序无关、最好最坏都是 O(n^2)？③ 哪两种是稳定的、哪种不稳定？④ 哪种每趟最多交换一次、总交换次数不超过 n-1？
12. 默写升序直接插入排序：void InsertSort(int slist[], int n)。要求写出 temp 的保存、内层 while 的两个条件、元素的移动以及最后放回 temp 的位置；并指出最坏与最好情况的时间复杂度。

## 五、动手练习

**手写折半查找与三种排序，用同一组数据对照每趟结果**

先在纸上用 {2,3,5,8,10,15,16,18,24,28,30} 手动推演折半查找 8 和 14，再写递归版与迭代版 Binarysearch，各运行一次找到与找不到的输入。再实现 InsertSort、BubbleSort、SelectSort，用同一组 {45,64,24,72,18,8} 在每趟结束后打印数组，核对与笔记中的推演一致；最后给 BubbleSort 用已有序数组打印每趟是否发生交换，验证 noswap 早停。

建议先手写，再运行并对照输出；不要只抄代码。

## 六、回看节奏

- 2026-12-27：重做当天的错题，并用一句话复述对应规则（折半区间怎么移、每趟把哪个元素放好、哪个标志要复位）。
- 2026-12-29：重做当天的错题，并用一句话复述对应规则（折半区间怎么移、每趟把哪个元素放好、哪个标志要复位）。
- 2027-01-02：重做当天的错题，并用一句话复述对应规则（折半区间怎么移、每趟把哪个元素放好、哪个标志要复位）。

## 七、来源与归档

- 第七讲 模板与数据结构（查找、排序算法部分）.pdf

原 PDF 已归档到 `materials/lessons/2026-12-26-cpp-ch7-templates-data-structures/`；同目录保留 `outline.md` 与逐页抽取结果 `pages.json`，便于回查原页。

学习页入口：`cpp-knowledge-review/index.html`（单文件版 `cpp-knowledge-review-single.html`）。
