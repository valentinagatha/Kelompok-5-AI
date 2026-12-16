import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from pptx import Presentation
from pptx.util import Inches, Pt

# Load sources
with open(r'C:\Users\ASUS\Documents\sortsnap-app\research\sources.json', 'r', encoding='utf-8') as f:
    sources = json.load(f)

out_dir = r'C:\Users\ASUS\Documents\sortsnap-app\research'
os.makedirs(out_dir, exist_ok=True)

# ------------------ CREATE EXCEL ------------------
wb = Workbook()

# Sheet 1: Daftar Sumber
ws1 = wb.active
ws1.title = "Daftar Sumber"
headers = ["No", "Topik", "Judul", "URL", "Temuan Utama"]
ws1.append(headers)
for s in sources:
    ws1.append([s["no"], s["topic"], s["title"], s["url"], s["key_claim"]])

header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
header_font = Font(color="FFFFFF", bold=True)
for cell in ws1[1]:
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

ws1.column_dimensions['A'].width = 6
ws1.column_dimensions['B'].width = 28
ws1.column_dimensions['C'].width = 45
ws1.column_dimensions['D'].width = 55
ws1.column_dimensions['E'].width = 75
for row in ws1.iter_rows(min_row=2):
    for cell in row:
        cell.alignment = Alignment(vertical="top", wrap_text=True)

# Sheet 2: Kesimpulan
ws2 = wb.create_sheet("Kesimpulan")
conclusions = [
    ["Aspek", "Kesimpulan", "Sumber Utama"],
    ["Masalah utama", "Pengguna menyimpan ribuan foto, screenshot, dan dokumen secara acak di perangkat; 48% pengguna AS memiliki >1.000 gambar di ponsel, dan 44% pernah kehilangan/tercampur informasi akibat screenshot clutter.", "[1], [2], [3]"],
    ["Dampak psikologis", "Digital clutter dan digital hoarding menimbulkan stres, kecemasan, serta kesulitan menemukan file penting; ~32,7% pengguna menunjukkan perilaku digital hoarding.", "[4], [5], [6]"],
    ["Privasi cloud", "Layanan cloud foto populer (Google Photos, Amazon Photos) memproses gambar di server, tanpa enkripsi end-to-end; risiko akses pihak ketiga dan law enforcement; opsi paling privat adalah pemrosesan lokal.", "[7], [8], [9], [10]"],
    ["Teknologi browser", "HTML5 File API, Drag-and-Drop API, Canvas API, dan URL.createObjectURL memungkinkan web app membaca dan memproses file lokal tanpa upload ke server.", "[11], [12], [13], [14]"],
    ["Metadata EXIF", "Foto dari kamera menyimpan metadata EXIF (Make, Model, lensa, exposure, GPS, timestamp) yang dapat membedakan foto kamera asli dari screenshot atau gambar lain.", "[15], [16], [17]"],
    ["OCR client-side", "Tesseract.js yang dikompilasi ke WebAssembly dapat mengekstrak teks dari dokumen/struk secara 100% di browser, tanpa backend.", "[18], [19], [20]"],
    ["Kategori otomatis", "Aplikasi organizer modern (SnapSort, SnapZia, Microsoft Photos) menggunakan AI/on-device ML untuk mengelompokkan screenshot, struk, dokumen, dan foto.", "[21], [22], [23], [24]"],
    ["ZIP client-side", "JSZip memungkinkan pembuatan arsip ZIP dengan struktur folder langsung di browser, termasuk kompresi DEFLATE.", "[25], [26]"],
    ["Deteksi screenshot", "Screenshot memiliki karakteristik visual khas: banyak garis horizontal/vertikal, area intensitas seragam, dan rasio aspek layar yang khas.", "[27], [28]"],
    ["Arsitektur privasi", "WebAssembly memastikan file tidak pernah meninggalkan perangkat karena modul WASM tidak bisa menginisiasi koneksi jaringan; cocok untuk aplikasi zero-knowledge.", "[29], [31]"],
    ["Peluang pasar", "Pasar personal cloud Indonesia diproyeksikan tumbuh dari $265,9 juta (2023) menjadi $732,2 juta (2028) dengan CAGR 22,5%, didorong penetrasi smartphone dan literasi digital.", "[30], [32]"],
]
for row in conclusions:
    ws2.append(row)

for cell in ws2[1]:
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
ws2.column_dimensions['A'].width = 22
ws2.column_dimensions['B'].width = 95
ws2.column_dimensions['C'].width = 18
for row in ws2.iter_rows(min_row=2):
    for cell in row:
        cell.alignment = Alignment(vertical="top", wrap_text=True)

# Sheet 3: Rekomendasi
ws3 = wb.create_sheet("Rekomendasi")
recommendations = [
    ["No", "Rekomendasi untuk SortSnap", "Dasar Riset"],
    [1, "Pertahankan arsitektur 100% client-side agar foto pengguna tidak pernah di-upload; hal ini menjadi diferensiasi utama dibanding layanan cloud.", "[7], [8], [9], [10], [29]"],
    [2, "Gunakan metadata EXIF (Make, Model, GPS, exposure) sebagai fitur utama untuk mengidentifikasi Foto Kamera vs Screenshot/Lainnya.", "[15], [16], [17]"],
    [3, "Gunakan Tesseract.js untuk OCR teks pada gambar dokumen/struk; deteksi minimal 15 karakter valid menandai kategori Dokumen_&_Struk.", "[18], [19], [20]"],
    [4, "Gunakan rasio aspek gambar sebagai fitur tambahan: dokumen/kertas (0,60-0,85 portrait / 1,18-1,70 landscape) dan layar (9:16, 16:9, dll.).", "[27], [28]"],
    [5, "Sediakan koreksi manual karena klasifikasi otomatis tidak sempurna; pengguna perlu mengubah kategori per thumbnail.", "[2], [3]"],
    [6, "Gunakan JSZip untuk export hasil sortir ke ZIP berstruktur folder agar pengguna bisa mengelola file di sistem operasi.", "[25], [26]"],
    [7, "Pertimbangkan Progressive Web App (PWA) agar SortSnap bisa di-install dan berjalan offline setelah aset pertama kali di-cache.", "[13], [14], [31]"],
    [8, "Targetkan pengguna mobile Indonesia yang menginginkan solusi lokal & privat sebagai alternatif dari pertumbuhan pasar cloud 22,5% CAGR.", "[30], [32]"],
]
for row in recommendations:
    ws3.append(row)

for cell in ws3[1]:
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
ws3.column_dimensions['A'].width = 6
ws3.column_dimensions['B'].width = 95
ws3.column_dimensions['C'].width = 25
for row in ws3.iter_rows(min_row=2):
    for cell in row:
        cell.alignment = Alignment(vertical="top", wrap_text=True)

excel_path = os.path.join(out_dir, "SortSnap_Riset_30_Sumber.xlsx")
wb.save(excel_path)
print(f"Created Excel: {excel_path}")

# ------------------ CREATE POWERPOINT ------------------
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

def add_title_slide(prs, title, subtitle):
    slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(slide_layout)
    slide.shapes.title.text = title
    slide.shapes.placeholders[1].text = subtitle
    return slide

def add_content_slide(prs, title, bullets):
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    slide.shapes.title.text = title
    tf = slide.shapes.placeholders[1].text_frame
    tf.clear()
    for i, b in enumerate(bullets):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = b
        p.level = 0
        p.font.size = Pt(20)
    return slide

add_title_slide(prs, "Riset SortSnap: Penyortir Foto & Dokumen Lokal", "30 Sumber Terkait Client-Side Photo Organizer, Privasi, dan Teknologi Browser")

add_content_slide(prs, "Latar Belakang: Masalah Foto & Screenshot", [
    "• ~2,1 triliun foto diambil secara global pada 2025",
    "• Rata-rata ponsel menyimpan ~2.000 foto",
    "• 48% pengguna AS memiliki >1.000 gambar di ponsel",
    "• Pengguna AS mengambil ~1.800 screenshot per tahun",
    "• 44% pernah kehilangan/tercampur informasi akibat screenshot clutter",
    "• 21% merasa overwhelmed oleh jumlah foto yang terakumulasi"
])

add_content_slide(prs, "Dampak Psikologis & Digital Hoarding", [
    "• 32,71% pengguna menunjukkan perilaku digital hoarding",
    "• Digital clutter memicu stres, kecemasan, dan kesulitan mencari file",
    "• 22% pengguna merasa stres karena perlu membersihkan/organisir foto",
    "• Penyebab: emotional attachment, perceived future utility, fear of missing out",
    "• Dampak: menurunkan produktivitas dan konsentrasi"
])

add_content_slide(prs, "Masalah Privasi pada Layanan Cloud Foto", [
    "• Google Photos memproses foto di server untuk AI features",
    "• Tidak ada end-to-end encryption di Google Photos / Amazon Photos",
    "• Data dapat diminta law enforcement melalui saluran hukum",
    "• Apple iCloud dengan ADP lebih privat, tetapi tetap cloud",
    "• Opsi paling privat: pemrosesan lokal (local-first / self-hosted)",
    "• Solusi zero-knowledge atau enkripsi lokal diminati pengguna sadar privasi"
])

add_content_slide(prs, "Solusi: Arsitektur Client-Side", [
    "• HTML5 File API + Drag-and-Drop API membaca file lokal",
    "• URL.createObjectURL(file) membuat preview tanpa upload",
    "• Canvas API memproses gambar di browser",
    "• WebAssembly (WASM) menjalankan kode native-speed di sandbox browser",
    "• WASM tidak bisa menginisiasi koneksi jaringan → data aman",
    "• PWA memungkinkan install & offline setelah cache"
])

add_content_slide(prs, "Teknologi Deteksi SortSnap", [
    "• EXIF Metadata: Make, Model, LensModel, FNumber, ExposureTime, ISO, GPS",
    "• OCR dengan Tesseract.js (WebAssembly) untuk deteksi teks dokumen/struk",
    "• Rasio Aspek: dokumen/kertas vs layar vs foto kamera",
    "• Nama File: pola 'Screenshot', 'IMG_E' mengindikasikan screenshot",
    "• JSZip: membuat arsip ZIP berstruktur folder di browser",
    "• Semua proses 100% di perangkat pengguna"
])

add_content_slide(prs, "Kategori Otomatis SortSnap", [
    "1. Dokumen_&_Struk: OCR >15 karakter valid atau rasio dokumen/kertas",
    "2. Screenshot: nama file 'Screenshot'/'IMG_E' atau rasio layar tanpa metadata kamera",
    "3. Foto_Kamera: memiliki metadata EXIF kamera/lensa/GPS",
    "4. Lainnya: gambar yang tidak masuk tiga kategori di atas",
    "• Setiap thumbnail bisa dikoreksi manual oleh pengguna",
    "• Hasil di-download sebagai ZIP rapi dengan 4 folder utama"
])

add_content_slide(prs, "Kesimpulan & Rekomendasi", [
    "• SortSnap menyelesaikan masalah nyata: photo clutter & screenshot overload",
    "• Diferensiasi utama: 100% client-side, tanpa upload, privasi pertama",
    "• Kombinasi EXIF + OCR + rasio aspek cukup andal untuk klasifikasi awal",
    "• Koreksi manual penting karena akurasi auto tidak sempurna",
    "• Peluang pasar besar di Indonesia: personal cloud CAGR 22,5% (2023-2028)",
    "• Rekomendasi lanjutan: PWA, optimasi OCR batch, dukungan HEIC"
])

# Sources slides
slide_layout = prs.slide_layouts[1]
slide = prs.slides.add_slide(slide_layout)
slide.shapes.title.text = "Daftar Sumber (1/2)"
tf = slide.shapes.placeholders[1].text_frame
tf.clear()
for s in sources[:15]:
    p = tf.add_paragraph()
    p.text = f"[{s['no']}] {s['title']}"
    p.level = 0
    p.font.size = Pt(12)

slide = prs.slides.add_slide(slide_layout)
slide.shapes.title.text = "Daftar Sumber (2/2)"
tf = slide.shapes.placeholders[1].text_frame
tf.clear()
for s in sources[15:]:
    p = tf.add_paragraph()
    p.text = f"[{s['no']}] {s['title']}"
    p.level = 0
    p.font.size = Pt(12)

pptx_path = os.path.join(out_dir, "SortSnap_Riset_30_Sumber.pptx")
prs.save(pptx_path)
print(f"Created PowerPoint: {pptx_path}")

# ------------------ CREATE MARKDOWN REPORT ------------------
md_lines = [
    "# Riset SortSnap: 30 Sumber Terkait Penyortir Foto & Dokumen Lokal",
    "",
    "## Ringkasan",
    "",
    "SortSnap adalah web app 100% client-side untuk menyortir foto dan dokumen lokal ke dalam 4 kategori: Dokumen_&_Struk, Screenshot, Foto_Kamera, dan Lainnya. Riset ini mengumpulkan 30 sumber untuk memvalidasi masalah yang dipecahkan, teknologi yang digunakan, dan peluang pasar.",
    "",
    "## Metodologi",
    "",
    "Pencarian dilakukan pada November 2026 menggunakan kombinasi kata kunci:\n- Digital clutter, photo overload, screenshot hoarding, digital hoarding\n- Cloud photo privacy, Google Photos alternatives, local-first\n- Browser File API, Drag-and-Drop, Canvas, client-side image processing\n- EXIF metadata analysis, camera detection, GPS\n- Tesseract.js, OCR browser, WebAssembly\n- JSZip, client-side ZIP generation\n- Screenshot detection, aspect ratio classification\n- Indonesia personal cloud market, consumer cloud storage growth",
    "",
    "## Temuan Utama",
    "",
    "### 1. Masalah: Photo Clutter & Screenshot Hoarding",
    "",
    "- ~2,1 triliun foto diambil secara global pada 2025 [[3]](https://dazzle.ai/digital-clutter-photo-overload-statistics/).",
    "- Rata-rata ponsel menyimpan ~2.000 foto [[3]](https://dazzle.ai/digital-clutter-photo-overload-statistics/).",
    "- 48% pengguna AS memiliki >1.000 gambar di ponsel; 21% merasa overwhelmed [[2]](https://www.mixbook.com/inspiration/survey-overwhelmed-photo-clutter).",
    "- Pengguna AS mengambil ~1.800 screenshot per tahun dan menyimpan ~430 screenshot [[1]](https://smallpdf.com/blog/screenshotted-to-death).",
    "- 44% pernah kehilangan atau tercampur informasi akibat screenshot clutter [[1]](https://smallpdf.com/blog/screenshotted-to-death).",
    "",
    "### 2. Dampak: Digital Hoarding & Stres",
    "",
    "- 32,71% pengguna menunjukkan perilaku digital hoarding [[3]](https://dazzle.ai/digital-clutter-photo-overload-statistics/).",
    "- Digital hoarding berkaitan dengan stres, kecemasan, dan kesulitan menemukan file [[4]](https://www.wmur.com/article/storing-too-much-on-devices-health-risk/62921035)[[5]](https://www.nature.com/articles/s41599-026-07263-3).",
    "- Attachment to digital possessions menjadi mediator utama [[5]](https://www.nature.com/articles/s41599-026-07263-3).",
    "",
    "### 3. Privasi Cloud Foto",
    "",
    "- Google Photos memproses gambar di server untuk AI dan tidak ada E2EE [[7]](https://dblabsapps.com/compare/icloud-vs-google-photos-vs-amazon-photos/).",
    "- Opsi paling privat adalah pemrosesan lokal atau self-hosted [[8]](https://shop.zimaspace.com/blogs/product-comparisons/best-google-photos-alternatives-privacy-self-hosting).",
    "- Enkripsi lokal membuat koleksi foto lebih sulit diakses pihak ketiga [[9]](https://www.hivenet.com/fr/post/best-secure-cloud-storage-for-photos-privacy-first-options).",
    "",
    "### 4. Teknologi Client-Side",
    "",
    "- HTML5 File API dan Drag-and-Drop API membaca file lokal [[11]](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop)[[12]](https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications).",
    "- URL.createObjectURL dan Canvas API memungkinkan preview & processing tanpa upload [[13]](https://dev.to/neural_ethos/how-to-build-a-serverless-zero-database-web-app-for-100k-users-using-client-side-image-processing-38nf).",
    "- WebAssembly menjalankan kode sandboxed tanpa akses filesystem/jaringan [[29]](https://dev.to/iqbalhssn78/how-webassembly-became-our-privacy-architecture-not-just-a-performance-trick-5c00).",
    "",
    "### 5. EXIF, OCR, dan Klasifikasi",
    "",
    "- EXIF menyimpan Make, Model, lensa, exposure, GPS, timestamp [[15]](https://elitedigitalforensics.com/photo-exif-metadata-analysis/)[[16]](https://www.toolbox-kit.com/blog/what-is-exif-data-photo-metadata-guide).",
    "- Tesseract.js (WASM) menjalankan OCR 100% di browser [[18]](https://openapps.pro/packages/tesseract-js)[[19]](https://github.com/y2a-system/ocr).",
    "- Aplikasi organizer modern mengelompokkan screenshot, struk, dokumen secara otomatis [[21]](https://apps.apple.com/us/app/snapsort-screenshot-organizer/id6746203579)[[22]](https://play.google.com/store/apps/details?id=com.watson098.snapzia&hl=en-US)[[23]](https://www.pcmag.com/news/microsoft-copilot-can-now-help-with-your-messy-photo-collection).",
    "- Screenshot memiliki karakteristik visual khas: garis, intensitas seragam, rasio layar [[27]](https://apps.dtic.mil/sti/tr/pdf/ADA585612.pdf)[[28]](https://arxiv.org/html/2104.08052v2).",
    "",
    "### 6. Peluang Pasar",
    "",
    "- Pasar personal cloud Indonesia: $265,9 juta (2023) → $732,2 juta (2028), CAGR 22,5% [[30]](https://www.marketsandmarkets.com/Market-Reports/geography/personal-cloud-market/indonesia).",
    "- Consumer cloud storage global: $44,96 miliar (2025) → $52,6 miliar (2026) [[32]](https://www.researchandmarkets.com/reports/6289744/consumer-cloud-storage-services-market-global).",
    "",
    "## Rekomendasi untuk SortSnap",
    "",
    "1. Pertahankan arsitektur 100% client-side sebagai diferensiasi utama.\n2. Gunakan EXIF sebagai fitur utama deteksi Foto_Kamera.\n3. Gunakan Tesseract.js untuk OCR dokumen/struk.\n4. Gunakan rasio aspek untuk deteksi dokumen dan screenshot.\n5. Sediakan koreksi manual per thumbnail.\n6. Gunakan JSZip untuk export ZIP berstruktur folder.\n7. Pertimbangkan PWA untuk install & offline.\n8. Targetkan pengguna mobile Indonesia yang sadar privasi.",
    "",
    "## Daftar Sumber",
    "",
]

for s in sources:
    md_lines.append(f"{s['no']}. **[{s['title']}]({s['url']})** — {s['topic']}")
    md_lines.append(f"   - {s['key_claim']}")
    md_lines.append("")

md_path = os.path.join(out_dir, "SortSnap_Riset_30_Sumber.md")
with open(md_path, 'w', encoding='utf-8') as f:
    f.write("\n".join(md_lines))
print(f"Created Markdown: {md_path}")

print("\nFiles created:")
for f in [excel_path, pptx_path, md_path]:
    print(f"  - {f}")
