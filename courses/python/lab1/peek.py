# peek.py - look inside each stage Python uses to run daily_sales.py
import ast, dis, io, sys, tokenize

src = open("daily_sales.py", encoding="utf-8").read()
line = "with_tax = round(total * (1 + rate), 2)"

print("== 1. Tokens ==")
for tok in tokenize.generate_tokens(io.StringIO(line).readline):
    if tok.string.strip():
        print(f"{tokenize.tok_name[tok.type]:8} {tok.string!r}")

print("\n== 2. AST ==")
print(ast.dump(ast.parse(line).body[0], indent=1))

print("\n== 3. Bytecode ==")
code = compile(src, "daily_sales.py", "exec")
dis.dis(compile(line, "<line>", "exec"))

print("\n== 4. Objects ==")
ns = {}
exec(code, ns)
for name in ["rate", "prices", "total", "with_tax", "report"]:
    obj = ns[name]
    print(f"{name:9} type={type(obj).__name__:6} size={sys.getsizeof(obj):3} B  id=...{id(obj) % 100000:05}")
print("report is prices:", ns["report"] is ns["prices"])
print("report == prices:", ns["report"] == ns["prices"])
