import argparse

from .config import load_settings
from .pipeline import run_pipeline


def build_parser():
    parser = argparse.ArgumentParser(prog="dailyflow")
    sub = parser.add_subparsers(dest="command", required=True)
    run = sub.add_parser("run", help="process one day of orders")
    run.add_argument("--date", required=True, help="YYYY-MM-DD")
    run.add_argument("--min-amount", type=float, default=None)
    return parser


def main(argv=None):
    args = build_parser().parse_args(argv)
    settings = load_settings(min_amount=args.min_amount)
    result = run_pipeline(settings, args.date)
    print(f"{args.date}: read {result['read']}, kept {result['kept']}, skipped {result['skipped']}")
    for city, t in result["summary"].items():
        print(f"  {city:<10} {t['orders']} orders  INR {t['amount_inr']:,.2f}")
    return 0
