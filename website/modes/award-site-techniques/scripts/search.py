#!/usr/bin/env python3
"""Search the award-site-techniques CSV for scroll/animation/3D techniques."""
import argparse
import csv
import io
import json
import os
import sys

if sys.stdout.encoding and sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
if sys.stderr.encoding and sys.stderr.encoding.lower() != 'utf-8':
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

CSV_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'techniques.csv')
SEARCH_FIELDS = ['technique', 'category', 'description', 'code_pattern', 'gotcha', 'stack']
TRUNCATE_AT = 300


def load_rows():
    with open(CSV_PATH, encoding='utf-8') as f:
        return list(csv.DictReader(f))


def score_row(row, terms):
    text = ' '.join(row.get(f, '') for f in SEARCH_FIELDS).lower()
    score = 0
    for term in terms:
        term = term.lower()
        if term in row.get('technique', '').lower():
            score += 5
        if term in row.get('category', '').lower():
            score += 3
        if term in text:
            score += 1
    return score


def truncate(val):
    if len(val) > TRUNCATE_AT:
        return val[:TRUNCATE_AT].rsplit(' ', 1)[0] + '...'
    return val


def format_output(rows):
    lines = []
    for r in rows:
        lines.append(f"[{r['id']}] {r['technique']}  ({r['category']}, {r['stack']})")
        lines.append(f"  source: {r['source_channel']} — {r['video_title']} @ {r['timestamp']}")
        lines.append(f"  {r['url']}")
        lines.append(f"  {truncate(r['description'])}")
        if r.get('code_pattern'):
            lines.append(f"  pattern: {truncate(r['code_pattern'])}")
        if r.get('gotcha'):
            lines.append(f"  gotcha: {truncate(r['gotcha'])}")
        lines.append('')
    return '\n'.join(lines).rstrip()


def main():
    ap = argparse.ArgumentParser(description='Search award-site-techniques reference data')
    ap.add_argument('query', nargs='*', help='keyword(s) to search for')
    ap.add_argument('--category', help='filter to an exact category (e.g. scroll-orchestration)')
    ap.add_argument('--stack', help='filter to entries mentioning this stack (e.g. GSAP, Three.js)')
    ap.add_argument('--max-results', type=int, default=8)
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--list-categories', action='store_true')
    args = ap.parse_args()

    rows = load_rows()

    if args.list_categories:
        cats = sorted(set(r['category'] for r in rows))
        print('\n'.join(cats))
        return

    if args.category:
        rows = [r for r in rows if r['category'].lower() == args.category.lower()]
    if args.stack:
        rows = [r for r in rows if args.stack.lower() in r['stack'].lower()]

    if args.query:
        scored = [(score_row(r, args.query), r) for r in rows]
        scored = [(s, r) for s, r in scored if s > 0]
        scored.sort(key=lambda x: x[0], reverse=True)
        rows = [r for _, r in scored]

    rows = rows[:args.max_results]

    if not rows:
        print('No matching techniques found. Try --list-categories to see available categories.')
        return

    if args.json:
        print(json.dumps(rows, indent=2))
    else:
        print(format_output(rows))


if __name__ == '__main__':
    main()
