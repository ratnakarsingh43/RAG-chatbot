import re

def chunk_document(pages):
    # Step 1: combine all pages into one string, with page markers
    combined = ""
    page_offsets = []

    for page_num, text in pages:
        offset = len(combined)
        page_offsets.append((offset, page_num))
        combined += text + "\n"   # build the marker + text, append to combined

    # Step 2: split on headings, capturing the heading text
    pattern = r'^# (.+)$'
    headings = []

    for match in re.finditer(pattern, combined, flags=re.MULTILINE):
        position = match.start()
        headline = match.group(1)
        headings.append((position, headline))
    # parts will look like: [junk_before_first_heading, heading1, content1, heading2, content2, ...]

    chunks = []

    for i, (position, headline) in enumerate(headings):
        # find where this section's content ends
        if i + 1 < len(headings):
            end = headings[i+1][0]   # position of the NEXT heading
        else:
            end = len(combined)  # end of the whole document, if this is the last heading

        content = combined[position:end]
        # content currently includes the heading line itself at the start — strip that off
        content = content.split("\n", 1)[1] if "\n" in content else ""
        content = content.strip()

        # find which page this heading started on
        page_num = None
        for offset, p_num in page_offsets:
            if offset <= position:   # what condition picks the right page?
                page_num = p_num

        chunks.append({
            "headline": headline,
            "text": content,
            "page_number": page_num,
        })

    return chunks
if __name__ == "__main__":
    from ingest import transcribe_pdf
    pages = transcribe_pdf("/home/ratnakar/Code/RAGbot/pdfs/SEunit1.pdf", max_pages=4)
    chunks = chunk_document(pages)
    for c in chunks:
        print(f"--- {c['headline']} (page {c['page_number']}) ---")
        print(c['text'][:200])
        print()