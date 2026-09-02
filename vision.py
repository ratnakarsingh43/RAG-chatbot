from google import genai

PROMPT = """You are transcribing a photo of a handwritten academic lecture note page.
Transcribe the content exactly as written. Do not summarize, rephrase, 
correct grammar, or add explanation.

Formatting rules:
- Mark section/topic headings as markdown headers (# or ##)
- Preserve bullet points and numbered lists as written
- If the page contains a diagram or figure, insert [DIAGRAM] at that 
point in the text instead of describing it
- If a word or phrase is illegible or you are not confident in your 
reading, wrap it as [UNCLEAR]
- If a line is drawn fully across the page width to mark the end of a 
section or topic, represent it as a markdown horizontal rule: ---
- A short underline beneath a single word or phrase is emphasis, not a 
section divider — do not convert these into ---

If the page is blank or contains no readable text, output exactly: 
[BLANK PAGE]"""

import time

client = genai.Client()  

def transcribe_page(base64_image, retries=3):
    for attempt in range(retries):
        try:
            interaction = client.interactions.create(
                model="gemini-3.5-flash",
                input=[
                    {"type": "text", "text": PROMPT},
                    {"type": "image", "data": base64_image, "mime_type": "image/png"}
                ]
            )
            return interaction.output_text
        except Exception as e:
            print(f"Attempt {attempt + 1 } failed: {e}")
            if attempt < retries - 1:
                time.sleep(3)
            # last attempt falls through without sleeping — no point waiting if we're done trying

    raise RuntimeError("Transcription failed after all retries")

if __name__ == "__main__":
    from pdfPageToBase64 import pdfPageToBase64
    img = pdfPageToBase64("/home/ratnakar/Code/RAGbot/pdfs/SEunit1.pdf", 0)
    print(transcribe_page(img))