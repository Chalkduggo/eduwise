"""codemap.py: a first map of any small Python project.

Usage:  python codemap.py PATH_TO_PROJECT
Prints: entry points, then for every .py file its size, what it imports
from inside the project, what it defines, which decorators it uses, and
code that runs at import time. Reads files only; it never imports or runs them.
"""
import ast
import re
import sys
from pathlib import Path


def entry_points(root):
    found = []
    pp = root / "pyproject.toml"
    if pp.exists():
        text = pp.read_text(encoding="utf-8")
        block = re.search(r"\[project\.scripts\](.*?)(\n\[|\Z)", text, re.S)
        if block:
            found += [f"command  {line.strip()}" for line in block.group(1).splitlines() if "=" in line]
    for main in root.rglob("__main__.py"):
        found.append(f"python -m {main.parent.name}  ->  {main.relative_to(root)}")
    for py in root.rglob("*.py"):
        text = py.read_text(encoding="utf-8")
        if "__name__" in text and "__main__" in text:
            found.append(f"script   {py.relative_to(root)} has an if __name__ == '__main__' block")
    return found


def describe(py, root, packages):
    text = py.read_text(encoding="utf-8")
    tree = ast.parse(text)
    lines = len(text.splitlines())
    imports, defs, decorators, at_import = [], [], [], []
    for node in tree.body:
        if isinstance(node, ast.ImportFrom) and (
                node.level or (node.module or "").split(".")[0] in packages):
            names = ", ".join(a.name for a in node.names)
            imports.append(f"{'.' * node.level}{node.module or ''} -> {names}")
        elif isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            kind = "class" if isinstance(node, ast.ClassDef) else "def"
            defs.append(f"{kind} {node.name} (line {node.lineno})")
            for d in node.decorator_list:
                decorators.append(f"@{ast.unparse(d)} on {node.name}")
        elif isinstance(node, (ast.Expr, ast.Assign, ast.Raise)) and not (
                isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant)):
            at_import.append(f"line {node.lineno}: {ast.unparse(node)[:60]}")
    print(f"\n{py.relative_to(root)}  ({lines} lines)")
    for label, items in (("imports from project", imports), ("defines", defs),
                         ("decorators", decorators), ("runs at import", at_import)):
        if items:
            print(f"  {label}:")
            for item in items:
                print(f"    {item}")


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print(f"PROJECT {root.name}")
    print("ENTRY POINTS")
    for e in entry_points(root) or ["none found: look for a script someone runs by hand"]:
        print(f"  {e}")
    packages = {p.parent.name for p in root.rglob("__init__.py")}
    print("FILES")
    for py in sorted(p for p in root.rglob("*.py") if "__pycache__" not in p.parts):
        describe(py, root, packages)


if __name__ == "__main__":
    main()
