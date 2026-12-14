# lab1.py - gradient descent for y_hat = w*x + b, plain Python
x_train = [1.0, 2.0, 3.0, 4.0]
y_train = [3.0, 5.0, 7.0, 9.0]
x_test, y_test = 5.0, 10.6

def train(xs, ys, lr=0.05, epochs=1000, report=(0, 1, 2, 10, 100, 500, 1000)):
    w, b, n = 0.0, 0.0, len(xs)
    for epoch in range(epochs + 1):
        y_hat  = [w * x + b for x in xs]
        errors = [yh - y for yh, y in zip(y_hat, ys)]
        loss   = sum(e * e for e in errors) / n
        if epoch in report:
            print(f"epoch {epoch:5d}   w {w:9.4f}   b {b:8.4f}   loss {loss:.6g}")
        if loss != loss or loss > 1e12:          # NaN or exploding
            print(f"epoch {epoch:5d}   DIVERGED  loss {loss:.3g}")
            break
        gw = (2 / n) * sum(e * x for e, x in zip(errors, xs))
        gb = (2 / n) * sum(errors)
        w, b = w - lr * gw, b - lr * gb
    return w, b

w, b = train(x_train, y_train)
pred = w * x_test + b
print(f"test week 5: predicted {pred:.2f}  actual {y_test}  error {pred - y_test:+.2f}")
print(f"forecast for 6 lakh: {w * 6 + b:.2f}  (hundreds of orders)")
