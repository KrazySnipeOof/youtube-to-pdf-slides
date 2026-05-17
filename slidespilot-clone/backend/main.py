import argparse
from pathlib import Path

from ingest import ingest_youtube_transcript
from render import render_pptx
from summarize import summarize_transcript


def main():
    parser = argparse.ArgumentParser(description="Generate a styled PPTX from a YouTube URL.")
    parser.add_argument("--url", required=True, help="YouTube URL")
    parser.add_argument("--slides", type=int, default=10, help="Target slide count")
    parser.add_argument("--output-dir", default="outputs", help="Output directory for PPTX")
    args = parser.parse_args()

    ingest_data = ingest_youtube_transcript(args.url)
    slide_doc = summarize_transcript(ingest_data["transcript"], slide_count=args.slides)
    render_meta = render_pptx(slide_doc, output_dir=args.output_dir)

    path = Path(render_meta["output_path"]).resolve()
    print(f"Saved: {path}")
    print(f"Slide count: {render_meta['slide_count']}")
    print(f"Layout breakdown: {render_meta['layout_breakdown']}")


if __name__ == "__main__":
    main()
