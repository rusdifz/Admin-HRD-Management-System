import PDFMerger from "pdf-merger-js";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Konversi __dirname dalam ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generate dan merge PDF
 * @returns {Promise<string>} - Path hasil PDF yang telah digabungkan
 */
export const generateAndMergePDF = async () => {
    try {
        const templatePath = path.join(__dirname, "file/template_document.pdf"); // Template PDF
        const outputPdfPath = path.join(__dirname, "public/file/send_document/merger/template-merge123.pdf"); 
      
        const outputSinglePdf = path.resolve("public/file/send_document");
        const notesPdfPath = path.join(outputSinglePdf, "templatenotes.pdf");

            if (!fs.existsSync(outputSinglePdf)) {
                fs.mkdirSync(outputSinglePdf, { recursive: true });
            }
        // 1️⃣ Buat PDF baru untuk catatan tulisan
        const doc = new PDFDocument();
        const writeStream = fs.createWriteStream(notesPdfPath);
        doc.pipe(writeStream);

        doc.fontSize(14).text("Catatan penting:\n", { underline: true });
        doc.moveDown();
        doc.fontSize(12).text("1. Jangan lupa meeting jam 10 pagi.");
        doc.text("2. Update progress project sebelum sore.");
        doc.text("3. Kirim laporan bulanan ke manager.");
        doc.end();

        await new Promise((resolve) => writeStream.on("finish", resolve));

        // 2️⃣ Merge template.pdf dengan notes.pdf
        const merger = new PDFMerger();
        await merger.add(templatePath); // Tambahkan template
        await merger.add(notesPdfPath); // Tambahkan catatan tulisan
        await merger.save(outputPdfPath); // Simpan hasil merge

        // Hapus file sementara
        fs.unlinkSync(notesPdfPath);

        return outputPdfPath;
    } catch (error) {
        console.error("Error saat membuat PDF:", error);
        throw new Error("Gagal membuat PDF");
    }
};
