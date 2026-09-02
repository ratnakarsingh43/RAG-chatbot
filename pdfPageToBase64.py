import fitz, base64

def pdfPageToBase64(path, pageNum):
    doc = fitz.open(path)
    
    raw = doc[pageNum].get_pixmap()
    rawBytes = raw.tobytes("png")
    raw64 = base64.b64encode(rawBytes)
    rawStr = raw64.decode("utf-8")
    return rawStr


if __name__ == "__main__":
    path = "/home/ratnakar/Code/RAGbot/pdfs/SEunit1.pdf"
    pageNum = 0
    pdfPageToBase64(path, pageNum)