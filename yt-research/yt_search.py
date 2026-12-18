#!/usr/bin/env python3
"""
YouTube Research Tool using yt-dlp
Searches YouTube and returns structured video metadata as JSON.

Usage:
    python yt_search.py "your search query" [--count N] [--sort trending|views|date|rating]
"""

import sys
import json
import argparse
import re

try:
    import yt_dlp
except ImportError:
    print(json.dumps({"error": "yt-dlp not installed. Run: pip install yt-dlp"}))
    sys.exit(1)


def format_duration(seconds):
    """Convert seconds to human-readable duration."""
    if not seconds or not isinstance(seconds, (int, float)):
        return "Unknown"
    seconds = int(seconds)
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def format_views(views):
    """Format view count to human-readable string."""
    if not views or not isinstance(views, (int, float)):
        return "Unknown"
    views = int(views)
    if views >= 1_000_000_000:
        return f"{views / 1_000_000_000:.1f}B"
    if views >= 1_000_000:
        return f"{views / 1_000_000:.1f}M"
    if views >= 1_000:
        return f"{views / 1_000:.1f}K"
    return str(views)


def search_youtube(query, count=25, sort_by="relevance"):
    """
    Search YouTube and return structured video metadata.

    Args:
        query: Search query string
        count: Number of results to return (default: 25)
        sort_by: Sort order - 'relevance', 'trending', 'views', 'date', 'rating'

    Returns:
        List of video metadata dicts
    """
    # Map sort options to yt-dlp search params
    sort_map = {
        "trending": "trending",
        "views": "views",
        "date": "date",
        "rating": "rating",
        "relevance": "relevance",
    }
    sp_param = sort_map.get(sort_by, "relevance")

    # Build search URL with sort parameter
    if sp_param == "trending":
        search_url = f"ytsearch{count}:{query}"
        # yt-dlp trending filter via sp param
        search_url = f"https://www.youtube.com/results?search_query={query.replace(' ', '+')}&sp=CAM%253D"
        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
            "extract_flat": "in_playlist",
            "skip_download": True,
            "playlistend": count,
        }
    else:
        # Use ytsearch for standard queries
        sp_codes = {
            "views": "CAM%253D",   # Sort by view count
            "date": "CAI%253D",    # Sort by upload date
            "rating": "CAE%253D",  # Sort by rating
            "relevance": "",        # Default relevance
        }
        if sp_param in ("views", "date", "rating"):
            search_url = f"https://www.youtube.com/results?search_query={query.replace(' ', '+')}&sp={sp_codes[sp_param]}"
        else:
            search_url = f"ytsearch{count}:{query}"

        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
            "extract_flat": "in_playlist",
            "skip_download": True,
            "playlistend": count,
        }

    videos = []

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(search_url, download=False)

            if not info:
                return []

            entries = info.get("entries", [info] if info.get("id") else [])

            for i, entry in enumerate(entries):
                if entry is None:
                    continue
                if len(videos) >= count:
                    break

                video_id = entry.get("id", "")
                if not video_id:
                    continue

                url = entry.get("url") or entry.get("webpage_url") or f"https://www.youtube.com/watch?v={video_id}"
                # Normalize URL
                if not url.startswith("http"):
                    url = f"https://www.youtube.com/watch?v={video_id}"

                title = entry.get("title", "Unknown Title")
                uploader = entry.get("uploader") or entry.get("channel") or "Unknown"
                views = entry.get("view_count")
                duration = entry.get("duration")
                upload_date = entry.get("upload_date", "")
                description = entry.get("description", "")

                # Format upload date
                if upload_date and len(upload_date) == 8:
                    upload_date = f"{upload_date[:4]}-{upload_date[4:6]}-{upload_date[6:]}"

                videos.append({
                    "rank": i + 1,
                    "title": title,
                    "url": url,
                    "video_id": video_id,
                    "author": uploader,
                    "views": views,
                    "views_formatted": format_views(views),
                    "duration_seconds": duration,
                    "duration": format_duration(duration),
                    "upload_date": upload_date,
                    "description_snippet": (description[:200] + "...") if description and len(description) > 200 else description,
                })

    except Exception as e:
        return {"error": str(e), "videos": videos}

    return videos


def main():
    parser = argparse.ArgumentParser(
        description="Search YouTube and extract video metadata"
    )
    parser.add_argument("query", nargs="?", help="YouTube search query")
    parser.add_argument(
        "--count", "-n", type=int, default=25,
        help="Number of results (default: 25, max: 50)"
    )
    parser.add_argument(
        "--sort", "-s",
        choices=["relevance", "trending", "views", "date", "rating"],
        default="relevance",
        help="Sort order (default: relevance)"
    )
    parser.add_argument(
        "--format", "-f",
        choices=["json", "table", "urls"],
        default="json",
        help="Output format (default: json)"
    )

    args = parser.parse_args()

    if not args.query:
        parser.print_help()
        sys.exit(1)

    count = min(max(1, args.count), 50)

    results = search_youtube(args.query, count=count, sort_by=args.sort)

    if isinstance(results, dict) and "error" in results:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        sys.exit(1)

    if args.format == "json":
        output = {
            "query": args.query,
            "sort_by": args.sort,
            "count": len(results),
            "videos": results
        }
        print(json.dumps(output, indent=2, ensure_ascii=False))

    elif args.format == "table":
        print(f"\nYouTube Search: '{args.query}' (sorted by: {args.sort})")
        print(f"Found {len(results)} results\n")
        print(f"{'#':<4} {'Title':<55} {'Author':<25} {'Views':<10} {'Duration':<10} {'Date':<12}")
        print("-" * 120)
        for v in results:
            title = v['title'][:52] + "..." if len(v['title']) > 55 else v['title']
            author = v['author'][:22] + "..." if len(v['author']) > 25 else v['author']
            print(f"{v['rank']:<4} {title:<55} {author:<25} {v['views_formatted']:<10} {v['duration']:<10} {v['upload_date']:<12}")
            print(f"     {v['url']}")
            print()

    elif args.format == "urls":
        for v in results:
            print(v['url'])


if __name__ == "__main__":
    main()
