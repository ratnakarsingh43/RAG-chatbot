from pdfPageToBase64 import pdfPageToBase64
from vision import transcribe_page
import time
import fitz

def transcribe_pdf(path, max_pages=None):
    doc = fitz.open(path)
    length = len(doc)

    if max_pages is not None:
        length = min(length, max_pages)
    results = [] 

    for i in range(length):
        img = pdfPageToBase64(path, i)
        try:
            text = transcribe_page(img)
        except RuntimeError:
            print(f"Page {i} failed after multiple retries")
            text = "Missing Page"
        results.append((i, text))
        time.sleep(3)

    return results


if __name__ == "__main__":
    path = "/home/ratnakar/Code/RAGbot/pdfs/SEunit1.pdf"
    pages = transcribe_pdf(path, 4)
    for page_num, text in pages:
        print(f"--- Page {page_num} ---")
        print(text)