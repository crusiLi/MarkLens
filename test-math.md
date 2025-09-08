# 数学公式测试

## 行内公式测试

这是一个行内公式：$E = mc^2$，爱因斯坦的质能方程。

另一个行内公式：$\sum_{i=1}^{n} x_i = x_1 + x_2 + \cdots + x_n$

## 块级公式测试

块级公式1：
$$\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}$$

块级公式2：
$$\frac{d}{dx} \left( \int_{0}^{x} f(t) dt \right) = f(x)$$

块级公式3：
$$\begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}$$

## 复杂公式测试

矩阵求逆：
$$\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc$$

如果 $ad - bc \neq 0$，则矩阵可逆，逆矩阵为：
$$\frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$$

## 希腊字母和特殊符号

$\alpha, \beta, \gamma, \delta, \epsilon, \zeta, \eta, \theta, \iota, \kappa, \lambda, \mu, \nu, \xi, \pi, \rho, \sigma, \tau, \upsilon, \phi, \chi, \psi, \omega$

$\Gamma, \Delta, \Theta, \Lambda, \Xi, \Pi, \Sigma, \Phi, \Psi, \Omega$

## 数学环境测试

### 对齐环境
$$\begin{align}
(a + b)^2 &= a^2 + 2ab + b^2 \\
&= a^2 + b^2 + 2ab
\end{align}$$

### 分段函数
$$f(x) = \begin{cases}
x^2 & \text{if } x > 0 \\
0 & \text{if } x = 0 \\
-x^2 & \text{if } x < 0
\end{cases}$$ 