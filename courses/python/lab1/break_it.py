# break_it.py - three ways the same script goes wrong, and when Python notices
import subprocess, sys, textwrap

GOOD = open("daily_sales.py", encoding="utf-8").read()
CASES = {
    "1 SyntaxError (missing bracket)": GOOD.replace("round(total * (1 + rate), 2)", "round(total * (1 + rate, 2)"),
    "2 TypeError (prices read as text)": GOOD.replace("[120.0, 80.5, 99.5]", '["120.0", "80.5", "99.5"]'),
    "3 Alias, not a copy": GOOD.replace("report = list(prices)", "report = prices"),
}
for name, code in CASES.items():
    code = 'print("line 1 ran")\n' + code
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    last_err = r.stderr.strip().splitlines()[-1] if r.stderr else "(no error)"
    print(f"== {name} ==")
    print(textwrap.indent(r.stdout.strip() or "(nothing printed)", "  out: "))
    print(f"  err: {last_err}")
    print(f"  exit code: {r.returncode}\n")
