import fs from 'fs';
import PDFDocument from 'pdfkit';
import path from 'path';
import puppeteer from 'puppeteer';

export const generateContractPDF = async (data) => {
    // console.log('Data generateContractPDF:', data);
    const doc = new PDFDocument();
    const outputDir = path.resolve('send_document');
    const filePath = path.join(outputDir, `${data.id || 'surat_penawaran'}.pdf`);

    // Pastikan folder output ada, jika tidak ada buat folder tersebut
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const writeStream = fs.createWriteStream(filePath);
    
    // Tangani error pada stream
    writeStream.on('error', (err) => {
        console.error('Error writing to file:', err);
    });

    doc.pipe(writeStream);

    // Tambahkan header/logo
   //  doc.image('INI LOGO', 50, 30, { width: 100 })
   //     .fontSize(16)
   //     .text('Kontrak Internship', 150, 30);

   doc.text(`INI LOGO,`, { align: 'left' })
      .moveDown();

    // Tambahkan informasi detail
    doc.moveDown()
       .fontSize(12)
       .text(`SURAT PENAWARAN KERJA`, { align: 'center' })
       .moveDown(1)
       .text(`No. ${data.no_surat || '<NOMOR SURAT>'}`)
       .moveDown(2);

    doc.text(`Kepada Yth,`, { align: 'left' })
       .text(`${data.employee.name || '<NAMA>'}`, { indent: 20 })
       .text(`${data.tanggal_hari_ini || '<ALAMAT>'}`, { indent: 20 })
       .moveDown();

    doc.text(`Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi/syarat-syarat pekerjaan yang ditawarkan sebagai berikut :`, { align: 'justify' });

    doc.moveDown(1)
       .text(`Posisi: ${data.ruang_lingkup || '<JOB ROLE>'}`)
       .text(`Level: ${data.tipe || '<LEVEL>'}`)
       .text(`Upah: Rp ${data.takeHomePay || '<Take Home Pay>'} / bulan`)
       .text(`Status: Internship ${data.awalKontrak || '<AWAL KONTRAK>'} s.d ${data.tanggal_pkwt || '<AKHIR KONTRAK>'}`)
       .text(`Pekerjaan: ${data.ruang_lingkup || '<Ruang Lingkup>'}`)
       .moveDown();

    doc.text(`Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku:`, { align: 'left' })
       .text(`1. Pajak penghasilan ditanggung oleh Metra-Net.`);

    doc.moveDown()
       .text(`Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.`)
       .moveDown();

    doc.text(`Jakarta, ${data.tanggal_hari_ini || '<TANGGAL>'}`, { align: 'right' });

    // Tambahkan footer
    doc.text(`<<NAMA PENANGGUNG JAWAB MNET>>`, { align: 'left' })
       .text(`<<POSISI>>`, { align: 'left' })
       .moveDown()
       .moveDown()
       .moveDown()
       .moveDown()
       .moveDown()
       .moveDown()
       .text(`${data.employee.name || '<NAMA>'}`, { align: 'right' })
       .text(`Kandidat`, { align: 'right' });

    doc.end();
    console.log(`PDF berhasil dibuat di: ${filePath}`);
    return path.basename(filePath);
};

export const amandemen_pkwt_khusus_normal = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);

    // Font dan Header
    doc.font('Times-Roman')
    .fontSize(14)
    .text('SCALA Metra-Net', { align: 'left' })
    .moveDown()
    .fontSize(16)
    .text('SURAT PENAWARAN KERJA', { align: 'center', underline: true })
    .fontSize(12)
    .moveDown()
    .text(`No: ${data.noSurat}`, { align: 'right' })
    .moveDown(2);

    // Konten Surat
    doc.text(`Kepada Yth,`);
    doc.text(`${data.employee.name}`);
    doc.text(`${data.employee.users.job_seeker.residential_address}`, { lineGap: 10 });

    doc.moveDown()
    .text(`Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi/syarat-syarat pekerjaan yang ditawarkan sebagai berikut:`, {
        align: 'justify',
    });

    doc.moveDown()
    .text(`Posisi: ${data.role}`)
    .text(`Level: ${data.level}`)
    .text(`Upah: Rp ${data.takeHomePay} / bulan`)
    .text(`Status: ${data.awalKontrak} s.d ${data.akhirKontrak}`)
    .text(`Pekerjaan: ${data.ruangLingkup}`)
    .moveDown();

    doc.text(`Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku serta beberapa ketentuan berikut:`);
    doc.text(`1. Pajak penghasilan ditanggung oleh Metra-Net`, { lineGap: 10 });

    doc.text(`Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.`)
    .moveDown()
    .text(`Jakarta, ${data.tanggal}`, { align: 'left' })
    .moveDown(3);

    doc.text(`${data.namaPenanggungJawab}`, { continued: true })
    .text(`\n${data.rolePenanggungJawab}, ${data.levelPenanggungJawab}`)
    .moveDown()
    .text('Menyetujui,', { align: 'right' })
    .moveDown()
    .text(`${data.namaKandidat}`, { align: 'right' })
    .text('Kandidat', { align: 'right' });

    doc.end();

   console.log(`PDF berhasil dibuat di: ${filePath}`);
   return path.basename(filePath);
};

export const kontrak_freelance = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);
   console.log(`PDF berhasil dibuat di: ${filePath}`);
};

export const kontrak_internship = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);
   console.log(`PDF berhasil dibuat di: ${filePath}`);
};

export const offering_letter_khusus = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);

   // Header dan Judul
  doc.font('Times-Roman')
  .fontSize(14)
  .text('SCALA Metra-Net', { align: 'left' })
  .moveDown()
  .fontSize(16)
  .text('SURAT PENAWARAN KERJA', { align: 'center', underline: true })
  .fontSize(12)
  .moveDown()
  .text(`No: ${data.noSurat}`, { align: 'right' })
  .moveDown(2);

    // Konten Surat
    doc.text(`Kepada Yth,`);
    doc.text(`${data.namaLengkap}`);
    doc.text(`${data.alamatDomisili}`, { lineGap: 10 });

    doc.moveDown()
    .text(`Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi/syarat-syarat pekerjaan yang ditawarkan sebagai berikut:`, {
        align: 'justify',
    });

    doc.moveDown()
    .text(`Posisi: ${data.role}`)
    .text(`Level: ${data.level}`)
    .text(`Upah: Rp ${data.takeHomePay} / bulan (Rincian Gaji Pokok Rp ${data.gajiPokok}) dan Tunjangan Rp ${data.tunjangan}`)
    .text(`Dengan potongan kewajiban karyawan: JHT (${data.jhtPotongan}% dari gaji pokok), JP (${data.jpPotongan}% dari gaji pokok), dan BPJS Kesehatan (${data.bpjsPotongan}% dari gaji pokok).`)
    .text(`Status: Kontrak ${data.awalKontrak} s.d ${data.akhirKontrak}`)
    .moveDown();

    doc.text(`Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku serta beberapa ketentuan berikut:`);
    doc.text(`1. Tunjangan Hari Raya Keagamaan sesuai kebijakan perusahaan`)
    .text(`2. Kompensasi Akhir Kontrak menyesuaikan kebijakan pemerintah`)
    .text(`3. Pajak penghasilan ditanggung oleh Metra-Net`)
    .text(`4. Cuti tahunan termasuk cuti bersama`)
    .text(`5. BPJS Kesehatan dan Ketenagakerjaan`)
    .text(`6. Perbedaan akun bank menyebabkan biaya tambahan`, { lineGap: 10 });

    doc.text(`Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.`)
    .moveDown()
    .text(`Jakarta, ${data.tanggal}`, { align: 'left' })
    .moveDown(3);

    doc.text(`${data.namaPenanggungJawab}`, { continued: true })
    .text(`\n${data.rolePenanggungJawab}, ${data.levelPenanggungJawab}`)
    .moveDown()
    .text('Menyetujui,', { align: 'right' })
    .moveDown()
    .text(`${data.namaKandidat}`, { align: 'right' })
    .text('Kandidat', { align: 'right' });

    doc.end();
   console.log(`PDF berhasil dibuat di: ${filePath}`);
   return path.basename(filePath);
};

export const offering_letter_normal = async (data, fileName) => {
    console.log('ini data',await data)
   const doc = new PDFDocument();
   const outputDir = path.resolve('public/file/1');
   const filePath = path.join(outputDir, `${fileName || 'surat_penawaran.pdf'}`);
   
   // Pastikan folder output ada, jika tidak ada buat folder tersebut
   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }
   
   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });
   
   doc.pipe(writeStream);

   // Header dan Judul
  doc.font('Times-Roman')
  .fontSize(14)
  .text('SCALA Metra-Net', { align: 'left' })
  .moveDown()
  .fontSize(16)
  .text('SURAT PENAWARAN KERJA', { align: 'center', underline: true })
  .fontSize(12)
  .moveDown()
  .text(`No: ${data.no_surat}`, { align: 'right' })
  .moveDown(2);

    // Konten Surat
    doc.text(`Kepada Yth,`);
    doc.text(`${data.employee.users.name}`);
    doc.text(`${data_job_seeker.residential_address || "<ALAMAT DOMISILI>"}`, { lineGap: 10 });

    doc.moveDown()
    .text(`Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi/syarat-syarat pekerjaan yang ditawarkan sebagai berikut:`, {
        align: 'justify',
    });
    data.employee.employee_addition_payment = data.employee.employee_addition_payment || { amount: 0 };
    data.employee.employee_deduction_payment = data.employee.employee_deduction_payment || { amount: 0 };
    doc.moveDown()
    .text(`Posisi: ${data.ruang_lingkup}`)
    .text(`Level: ${data.employee.master_job_levels.job_level_name}`)
    .text(`Upah: Rp ${data.employee.salary} / bulan (Rincian Gaji Pokok Rp ${data.employee.employee_addition_payment.amount || "0"}) dan Tunjangan Rp ${data.tunjangan || "0"}`)
    .text(`Dengan potongan kewajiban karyawan: JHT (${data.employee.employee_deduction_payment.amount || "0"}% dari gaji pokok), JP (${data.jpPotongan || "0"}% dari gaji pokok), dan BPJS Kesehatan (${data.bpjsPotongan || "0"}% dari gaji pokok).`)
    .text(`Status: Kontrak, ${formatDate(data.employee.start_date) || "<AWAL KONTRAK>"} s.d ${formatDate(data.employee.end_date) || "<AKHIR KONTRAK>"}`)
    .moveDown();

    doc.text(`Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku serta beberapa ketentuan berikut:`);
    doc.text(`1. Tunjangan Hari Raya Keagamaan sesuai kebijakan perusahaan`)
    .text(`2. Kompensasi Akhir Kontrak menyesuaikan kebijakan pemerintah`)
    .text(`3. Pajak penghasilan ditanggung oleh Metra-Net`)
    .text(`4. Cuti tahunan termasuk cuti bersama`)
    .text(`5. BPJS Kesehatan dan Ketenagakerjaan`)
    .text(`6. Perbedaan akun bank menyebabkan biaya tambahan`, { lineGap: 10 });

    doc.text(`Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.`)
    .moveDown()
    .text(`Jakarta, ${data.tanggal_hari_ini}`, { align: 'left' })
    .moveDown(3);

    doc.text(`${data.namaPenanggungJawab}`, { continued: true })
    .text(`\n${data.rolePenanggungJawab}, ${data.levelPenanggungJawab}`)
    .moveDown()
    .text('Menyetujui,', { align: 'right' })
    .moveDown()
    .text(`${data.employee.users.name}`, { align: 'right' })
    .text('Kandidat', { align: 'right' });

    doc.end();
   console.log(`PDF berhasil dibuat di: ${filePath}`);
   return path.basename(filePath);
};


export const pkwt_khusus_normal = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);

   // Title and Header
     doc.image('logo.png', 50, 45, { width: 100 }) // Replace with your logo path
    .moveDown();
    doc.fontSize(16).text('PERJANJIAN KERJA WAKTU TERTENTU ANTARA', { align: 'center' });
    doc.text('PT METRA-NET', { align: 'center' });
    doc.text('DAN', { align: 'center' });
    doc.text('{NAMA}', { align: 'center' });

    doc.moveDown();
    doc.text('Nomor:', { align: 'left' });
    doc.moveDown();

    // Paragraph for amendment context
    doc.fontSize(12).text(`Amandemen Pertama terhadap Perjanjian Kerja Waktu Tertentu ...`);

    // Section titles
    doc.moveDown();
    doc.fontSize(14).text('PASAL 1', { align: 'center' });
    doc.fontSize(12).text('MASA KERJA', { align: 'center' });
    doc.moveDown();
    doc.text('{isi pasal 1}', { align: 'left' });

    doc.moveDown();
    doc.fontSize(14).text('PASAL 2', { align: 'center' });
    doc.fontSize(12).text('LAIN LAIN', { align: 'center' });
    doc.moveDown();
    doc.text('{isi pasal 2}', { align: 'left' });

    // Signature section
    doc.moveDown(2);
    doc.text('Demikian Amandemen ini dibuat dengan itikad baik ...', { align: 'left' });

    doc.moveDown(3);
    doc.text('METRA-NET', 100, doc.y, { align: 'left' });
    doc.text('TENAGA KERJA', 400, doc.y, { align: 'left' });

    doc.moveDown(5);
    doc.text('RIKKI PUDYO ANANTO', 100, doc.y, { align: 'left' });
    doc.text('{Nama}', 400, doc.y, { align: 'left' });

    doc.text('Kuasa Direktur Utama', 100, doc.y, { align: 'left' });
    doc.text('{Posisi}', 400, doc.y, { align: 'left' });

    // Finalize the PDF
    doc.end();
   console.log(`PDF berhasil dibuat di: ${filePath}`);
   return path.basename(filePath);
};

export const kontrak_perjanjian_pekerja_harian_lepas = async (data) => {
   const doc = new PDFDocument();
   const outputDir = path.resolve('send_document');
   const filePath = path.join(outputDir, `${data.no_surat || 'surat_penawaran'}.pdf`);

   if (!fs.existsSync(outputDir)) {
       fs.mkdirSync(outputDir, { recursive: true });
   }

   const writeStream = fs.createWriteStream(filePath);
   
   // Tangani error pada stream
   writeStream.on('error', (err) => {
       console.error('Error writing to file:', err);
   });

   doc.pipe(writeStream);
   // Logo section
    doc.image('path-to-logo-image.png', 50, 40, { width: 100 })
    .fontSize(20).text('SURAT PENAWARAN KERJA', { align: 'center' })
    .fontSize(12).text('No. {No.Surat}', { align: 'center' })
    .moveDown(2);

    // Main content
    doc.fontSize(12)
    .text('Kepada Yth,', { align: 'left' })
    .text('{Nama Lengkap}', { indent: 30 })
    .text('{Alamat Domisili}', { indent: 30 })
    .moveDown(1);

    doc.text('Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi / syarat-syarat pekerjaan yang ditawarkan sebagai berikut:', { align: 'justify' })
    .moveDown(1);

    doc.text(`Posisi           : {Role}`)
    .text(`Level            : {Level}`)
    .text(`Upah             : Rp {Take Home Pay} / bulan (Rincian Gaji Pokok Rp {Gaji Pokok (Angka)}, - dan Tunj. Posisi Rp {Tunj. Posisi (Angka)}, -)`, { continued: false })
    .text(`Status           : Freelance {Awal Kontrak} S.d {Akhir Kontrak}`)
    .text(`Pekerjaan        : {Ruang Lingkup}`)
    .moveDown(1);

    doc.text('Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku serta beberapa ketentuan berikut :', { align: 'left' })
    .moveDown(0.5)
    .list([
    'Pajak penghasilan ditanggung oleh Metra-Net',
    'BPJS Ketenagakerjaan Bukan Penerima Upah yang diaktivasi oleh perusahaan akan dibayarkan oleh perusahaan'
    ])
    .moveDown(1);

    doc.text('Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.', { align: 'left' })
    .moveDown(2);

    // Footer section
    doc.text('Jakarta, {Tanggal Hari ini}', { align: 'left' })
    .moveDown(2);

    // Signature Area
    doc.text('Menyetujui,', { continued: true, align: 'right' })
    .moveDown(4)
    .text('_________________________', { continued: false, align: 'left' })
    .text('RIKKI PUDYO ANANTO', { align: 'left' })
    .text('Kuasa Direktur Utama', { align: 'left' })
    .moveDown(2)
    .text('_________________________', { align: 'right' })
    .text('{Nama}', { align: 'right' })
    .text('{Posisi}', { align: 'right' });

    // Finalize and save the document
    doc.end();
   console.log(`PDF berhasil dibuat di: ${filePath}`);
   return path.basename(filePath);
};


// Helper function to format dates
const formatDate = (dateString) => {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
};
export const offering_letter_normal_template = async (data) => {
    try {
        const fileNameSafe = safeFilename(`${data?.employee?.users?.name}_${data.noSurat}`)
        const outputDir = path.resolve(`public/file/send_document`);
        const filePath = path.join('public/file/send_document/', `OL-${fileNameSafe}.pdf`);

        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

          // Path Header & Footer
    const headerPath = path.resolve("template/header.png");
    const footerPath = path.resolve("template/footer.png");
    const headerBase64 = fs.readFileSync(headerPath, { encoding: "base64" });
    const headerSrc = `data:image/jpeg;base64,${headerBase64}`;
    const footerBase64 = fs.readFileSync(footerPath, { encoding: "base64" });
    const footerSrc = `data:image/jpeg;base64,${footerBase64}`;

        // **HTML Template untuk PDF**
        const htmlContent = `
        <html>
        <head>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
            <style>
                .title {
                    text-align: center;
                    font-weight: bold;
                    font-size: 14px;
                    margin-bottom: 10px;
                }
    .signature-container {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding: 0 50px;
    page-break-inside: avoid; /* Hindari signature terpotong */
}

/* Tambahkan class ini agar signature tidak tertimpa dan selalu pindah ke halaman baru jika tidak cukup */
.signature-wrapper {
    page-break-before: always; /* Paksa signature untuk pindah ke halaman baru jika perlu */
    margin-top: 30px; /* Jarak dari konten sebelumnya */
}

    .signature {
        width: 45%;
        text-align: center;
    }

    .signature p {
        margin-bottom: 5px;
    }

    .signature .name {
        margin-top: 50px; /* Beri jarak untuk tanda tangan */
    }
            </style>
        </head>
        <body>

            <div class="content">
                <div class="title">SURAT PENAWARAN KERJA</div>
                <p style="text-align: center;"><strong>No. ${data.noSurat || '...'}</strong></p>

                <p>Kepada Yth,</p>
                <p>${data.employee?.users?.name || '<NAMA KANDIDAT>'}</p>
                <p>${data.alamatDomisili || '<ALAMAT DOMISILI>'}</p>

                <p>Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi/syarat berikut:</p>
                
                <p><strong>Posisi:</strong> ${data.ruangLingkup || '<POSISI>'}</p>
                <p><strong>Level:</strong> ${data.level || '<LEVEL>'}</p>
                <p><strong>Upah:</strong> Rp ${data.takeHomePay || '0'} / bulan</p>
                <p><strong>Gaji Pokok:</strong> Rp ${data.gajiPokok || '0'}</p>
                <p><strong>Tunjangan:</strong> Rp ${data.tunjangan || '0'}</p>
                <p><strong>Potongan JHT:</strong> ${data.jhtPotongan || '0'}%</p>
                <p><strong>Potongan JP:</strong> ${data.jpPotongan || '0'}%</p>
                <p><strong>Potongan BPJS:</strong> ${data.bpjsPotongan || '0'}%</p>
                <p><strong>Status:</strong> Kontrak ${data.awalKontrak || '...'} s.d ${data.akhirKontrak || '...'}</p>

                <p>Ketentuan tambahan:</p>
                <ul>
                    <li>Tunjangan Hari Raya sesuai kebijakan perusahaan.</li>
                    <li>Kompensasi akhir kontrak menyesuaikan kebijakan pemerintah.</li>
                    <li>Pajak penghasilan ditanggung oleh Metra-Net.</li>
                    <li>Cuti tahunan termasuk cuti bersama.</li>
                    <li>BPJS Kesehatan dan Ketenagakerjaan diaktivasi oleh perusahaan.</li>
                    <li>Biaya kliring akun Bank yang berbeda dibebankan pada karyawan.</li>
                </ul>

                <p>Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.</p>

                <p><strong>Jakarta, ${data.tanggal_hari_ini || '<TANGGAL>'}</strong></p>

                <div class="signature-container">
            <div class="signature">
                <p><strong>METRA-NET</strong></p>
                <div class="name">${data.namaPenanggungJawab}</div>
                <p>${data.rolePenanggungJawab}</p>
            </div>
            <div class="signature">
                <p><strong>TENAGA KERJA</strong></p>
                <div class="name">${data.namaKandidat}</div>
                <p>${data.posisiKandidat}</p>
            </div>
        </div>
            </div>

                  <!-- Footer -->
        </body>
        </html>`;

        // **Render PDF dengan Puppeteer**
        const browser = await puppeteer.launch({ 
            headless: 'shell', 
            args: [
                '--no-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--headless',
            ] 
        });
        const page = await browser.newPage();
    
        await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
        const headerTemplate = `
        <div style="width: auto; text-align: left; font-size: 12px; padding: 10px; 
                    position: fixed; left: 0; top: 0; display: flex; align-items: center;">
          <img src="${headerSrc}" style="max-width: 150px; max-height: 80px;">
        </div>`;
    
      
      const footerTemplate = `
        <div style="width: 100%; text-align: center; font-size: 10px; padding: 10px; 
                    display: flex; flex-direction: column; align-items: center;">
          <img src="${footerSrc}" style="width: 100%; max-height: 60px;">
        </div>`;
      
        // Generate PDF
        await page.pdf({
            path: filePath,
            format: 'A4',
            printBackground: true,
            displayHeaderFooter: true,
        headerTemplate: headerTemplate,
        footerTemplate: footerTemplate,
        margin: {
            top: '100px',
            bottom: '100px',
            left: '50px',
            right: '50px',
        },
        
    
        });
    
        await browser.close();
    
        console.log(`✅ PDF berhasil dibuat di: ${filePath}`);
        return filePath;
    } catch (error) {
        console.error('❌ Terjadi kesalahan saat membuat PDF:', error);
        throw new Error('Gagal membuat PDF');
    }
  };

export const amandemen_pkwt_khusus_normal_template = async (data) => {
    const fileNameSafe = safeFilename(`${data?.employee?.users?.name}_${data.noSurat}`)
    const outputDir = path.resolve(`public/file/send_document`);
    const filePath = path.join('public/file/send_document/', `amandemen-pkwt-${fileNameSafe}.pdf`);

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Path Header & Footer
    const headerPath = path.resolve("template/header.png");
    const footerPath = path.resolve("template/footer.png");
    const headerBase64 = fs.readFileSync(headerPath, { encoding: "base64" });
    console.log('ini headerbase64',headerBase64)
    const headerSrc = `data:image/png;base64,${headerBase64}`;
    const footerBase64 = fs.readFileSync(footerPath, { encoding: "base64" });
    const footerSrc = `data:image/png;base64,${footerBase64}`;
    console.log('header src',headerSrc)
    // HTML Template untuk PDF
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
        <style>

body { 
    font-family: "Times New Roman", serif; 
    font-size: 12px; 
    text-align: justify;
    padding-top: 50px;  /* Memberikan ruang untuk header */
    padding-bottom: 200px; /* Memberikan ruang untuk footer */
    margin-left: 50px;
    margin-right: 50px;
}
.content {
    padding-top: 100px; /* Beri ruang agar konten tidak tertutup header */
    padding-bottom: 100px; /* Beri ruang agar tidak menabrak footer */
    margin: 0 50px; /* Tetap gunakan margin samping */
}
    /* Jika elemen mendekati batas bawah halaman, paksa pindah ke halaman baru */


/* Tambahkan ruang untuk setiap halaman baru */
.content p:first-child {
    margin-top: 50px; /* Tambahkan jarak untuk halaman baru */
}

/* Simulasikan padding-top untuk halaman baru */
body::after {
   font-family: "Times New Roman", serif; 
    font-size: 12px; 
    text-align: justify;
    padding-top: 50px;  /* Memberikan ruang untuk header */
    padding-bottom: 200px; /* Memberikan ruang untuk footer */
    margin-left: 50px;
    margin-right: 50px;
}

            .title { text-align: center; font-weight: bold; font-size: 14px; margin-bottom: 10px; }
            .section-title { font-weight: bold; text-align: center; margin-top: 20px; }
    .signature-container {
    width: 100%;
    display: flex;
    justify-content: space-between;
    padding: 0 50px;
    page-break-inside: avoid; /* Hindari signature terpotong */
}

/* Tambahkan class ini agar signature tidak tertimpa dan selalu pindah ke halaman baru jika tidak cukup */
.signature-wrapper {
    page-break-before: always; /* Paksa signature untuk pindah ke halaman baru jika perlu */
    margin-top: 30px; /* Jarak dari konten sebelumnya */
}

    .signature {
        width: 45%;
        text-align: center;
    }

    .signature p {
        margin-bottom: 5px;
    }

    .signature .name {
        margin-top: 50px; /* Beri jarak untuk tanda tangan */
    }
        </style>
    </head>
    <body>

     <div class="content">
        <!-- Title -->
        <div class="title">AMANDEMEN PERTAMA</div>
        <div class="title">TERHADAP</div>
        <div class="title">PERJANJIAN KERJA WAKTU TERTENTU</div>
        <div class="title">ANTARA</div>
        <div class="title">PT. METRA-NET</div>
        <div class="title">DAN</div>
        <div class="title">${data.namaKandidat}</div>

        <p style="text-align: center;"><strong>Nomor: ${data.noSurat}</strong></p>

        <!-- Isi Dokumen -->
        <p>
           Amandemen Perjanjian Kerja Waktu Tertentu (selanjutnya disebut “Perjanjian”) disepakati dan ditandatangani pada hari ini, ${data.hari}, tanggal ${data.tanggal} bulan ${data.bulan} tahun ${data.tahun} , oleh dan antara:
        </p>
         I   PT METRA-NET, sebuah Perseroan Terbatas yang bergerak di bidang Digital Service, yang berkedudukan di Mulia Business Park Gedung J, Jl. MT. Haryono Kav. 58-60, Pancoran, Jakarta Selatan, dalam perbuatan hukum ini diwakili secara sah oleh ${data.namaPenanggungJawab} selaku Kuasa Direktur Utama berdasarkan Surat Kuasa Nomor : ${data.nomorSuratKuasa} tanggal ${data.tanggalSuratKuasa}, selanjutnya dalam Perjanjian ini disebut sebagai “METRA-NET”.
        </p>

        <p>
           II ${data.namaKandidat}, Nomor Kartu Tanda Penduduk  ${data.ktp}, Nomor Pokok Wajib Pajak ${data.npwp}, Usia ${data.usia} tahun, Lahir di ${data.tempatLahir} tanggal    ${data.tanggalLahir} , berdomisili di ${data.alamatDomisili}, Jenis Kelamin {Jenis Kelamin} dalam hal ini bertindak untuk dan atas nama diri sendiri, selanjutnya dalam Perjanjian ini disebut sebagai “TENAGA KERJA”.
        </p>
        <p>
        METRA-NET dan TENAGA KERJA selanjutnya secara sendiri-sendiri disebut sebagai “PIHAK” dan secara bersama-sama disebut sebagai “Para Pihak”
        </p>
        <p>
        Dengan terlebih dahulu mempertimbangkan hal-hal sebagai berikut:
        </p>
        <p>
        ${data.consideration}
        </p>
        <p class="section-title">PASAL 1</p>
         <p class="section-title">PERUBAHAN</p>
        <p>
          (1)  Para Pihak setuju untuk mengubah ketentuan Pasal 6 ayat (1) PKWT menjadi sebagai berikut:
        </p>
        <p>
        ${data.pasal1}
        </p>
        <p class="section-title">PASAL 6</p>
         <p class="section-title">JANGKA WAKTU </p>
         <p>
         ${data.pasal6}
         </p>
          <p class="section-title">PASAL 9</p>
         <p class="section-title">BERAKHIRNYA PERJANJIAN ATAU PEMUTUSAN PERJANJIAN</p>
         <p>
            ${data.pasal9}  
         </p>
           <p class="section-title">PASAL 2</p>
         <p class="section-title">KEBERLANJUTAN PERJANJIAN</p>
         <p>
         (1) Perjanjian ini harus dan akan ditafsirkan sebagai satu kesatuan dengan PKWT beserta perubahan-perubahannya yang telah ditandatangani oleh Para Pihak
         </p>
         <p>
        (2) Kecuali secara tegas diubah dalam Perjanjian ini, Para Pihak menyatakan dan menegaskan bahwa setiap dan seluruh Pasal dan ketentuan yang ditulis dan disepakati serta referensi, definisi, interpretasi apapun, dan setiap Lampiran-Lampiran di dalam PKWT beserta amandemen-amandemennya akan tetap sepenuhnya berlaku dan mengikat Para Pihak.
         </p>
         <p>
         Demikian Perjanjian ini dibuat dengan itikad baik untuk ditaati dan dilaksanakan dengan penuh tanggung jawab oleh Para Pihak.
         </p>
<!-- Signature -->

        <div class="signature-container">
            <div class="signature">
                <p><strong>METRA-NET</strong></p>
                <div class="name">${data.namaPenanggungJawab}</div>
                <p>${data.rolePenanggungJawab}</p>
            </div>
            <div class="signature">
                <p><strong>TENAGA KERJA</strong></p>
                <div class="name">${data.namaKandidat}</div>
                <p>${data.posisiKandidat}</p>
            </div>
        </div>

    </div>
    </body>
    </html>`;

    // Mulai Puppeteer
    const browser = await puppeteer.launch({ 
        headless: 'shell', 
        args: [
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--headless',
        ] 
    });
    const page = await browser.newPage();

    await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
    const headerTemplate = `
    <div style="width: auto; text-align: left; font-size: 12px; padding: 10px; 
                position: fixed; left: 0; top: 0; display: flex; align-items: center;">
      <img src="${headerSrc}" style="max-width: 150px; max-height: 80px;">
    </div>`;

  
  const footerTemplate = `
    <div style="width: 100%; text-align: center; font-size: 10px; padding: 10px; 
                display: flex; flex-direction: column; align-items: center;">
      <img src="${footerSrc}" style="width: 100%; max-height: 60px;">
    </div>`;
  
    // Generate PDF
    await page.pdf({
        path: filePath,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
    headerTemplate: headerTemplate,
    footerTemplate: footerTemplate,
    margin: {
        top: '100px',
        bottom: '100px',
        left: '50px',
        right: '50px',
    },
    

    });

    await browser.close();

    console.log(`✅ PDF berhasil dibuat di: ${filePath}`);
    return filePath;
};

export const generatePKWTTemplate = async (data) => {
    const fileNameSafe = safeFilename(`${data?.employee?.users?.name}_${data.noSurat}`)
    const outputDir = path.resolve(`public/file/send_document`);
    const filePath = path.join('public/file/send_document/', `pkwt-${fileNameSafe}.pdf`);

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // Path Header & Footer
    const headerPath = path.resolve("template/header.png");
    const footerPath = path.resolve("template/footer.png");
    const headerBase64 = fs.readFileSync(headerPath, { encoding: "base64" });
    const headerSrc = `data:image/jpeg;base64,${headerBase64}`;
    const footerBase64 = fs.readFileSync(footerPath, { encoding: "base64" });
    const footerSrc = `data:image/jpeg;base64,${footerBase64}`;

    // **Template HTML**
    const htmlContent = `
    <html>
    <head>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
      <style>
body { 
    font-family: "Times New Roman", serif; 
    font-size: 12px; 
    text-align: justify;
    margin-left: 50px;
    margin-right: 50px;
}

/* Konten */

/* Title & Sections */
.title { 
    text-align: center; 
    font-weight: bold; 
    font-size: 16px; 
    margin-bottom: 10px; 
}

.section-title { 
    font-weight: bold; 
    text-align: center; 
    margin-top: 20px; 
    text-decoration: underline; 
}

/* Signature */
.signature-wrapper {
    margin-top: 30px; /* Jarak dari konten sebelumnya */
}

.signature-container {
    width: 100%;
    display: flex;
    justify-content: space-between; /* Supaya signature kanan-kiri */
    align-items: center;
    padding: 0 50px;
    flex-wrap: wrap; /* Jika tidak cukup, turun ke bawah */
    page-break-inside: avoid; /* Hindari pemisahan di tengah */
}

.signature {
    width: 45%;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.signature p {
    margin-bottom: 5px;
}

.signature .name {
    margin-top: 50px; /* Beri jarak untuk tanda tangan */
    border-top: 1px solid black; /* Garis untuk tanda tangan */
    width: 80%;
    text-align: center;
    padding-top: 5px;
}

/* Pastikan seluruh signature tetap dalam satu halaman */
.signature-page-break {
    page-break-before: always;
}

/* Lists */
.list-alpha { list-style-type: lower-alpha; }
.list-roman { list-style-type: lower-roman; }
.page-break { page-break-before: always; }
/* Indentation */
.indent-1 { margin-left: 20px; }
.indent-2 { margin-left: 40px; }
      </style>
    </head>
    <body>
      <div class="content">
      <!-- Isi Halaman Pertama -->
        <div class="title">PERJANJIAN KERJA WAKTU TERTENTU</div>
        <div class="title">ANTARA</div>
        <div class="title">PT METRA-NET</div>
        <div class="title">DAN</div>
        <div class="title">${data.namaKandidat.toUpperCase()}</div>
        <p style="text-align: center;"><strong>Nomor: ${data.noSurat}</strong></p>
      
        <p>
          Perjanjian Kerja Waktu Tertentu (selanjutnya disebut “Perjanjian”) disepakati dan ditandatangani pada hari ini, ${data.hari} tanggal ${data.tanggal} bulan ${data.bulan} tahun ${data.tahun} (${data.awalKontrak}), oleh dan antara:
        </p>
      
        <p>
          I. PT METRA-NET, sebuah Perseroan Terbatas yang bergerak di bidang Digital Service, yang berkedudukan di Mulia Business Park Gedung J, Jl. MT. Haryono Kav. 58-60, Pancoran, Jakarta Selatan, dalam perbuatan hukum ini diwakili secara sah oleh ${data.namaPenanggungJawab} selaku Kuasa Direktur Utama berdasarkan Surat Kuasa Nomor: ${data.nomorSuratKuasa || '.............'} tanggal ${data.tanggalSuratKuasa || '.............'}, selanjutnya disebut sebagai “METRA-NET”.
        </p>
      
        <p>
          II. ${data.namaKandidat}, Nomor Kartu Tanda Penduduk ${data.ktp}, Nomor Pokok Wajib Pajak ${data.npwp}, Usia ${data.usia} tahun, Lahir di ${data.tempatLahir} tanggal ${data.tanggalLahir}, berdomisili di ${data.alamatKandidat}, Jenis Kelamin ${data.jenisKelamin}, dalam hal ini bertindak untuk dan atas nama diri sendiri, selanjutnya disebut sebagai “TENAGA KERJA”.
        </p>
      
        <p>
          METRA-NET dan TENAGA KERJA selanjutnya secara sendiri-sendiri disebut sebagai “PIHAK” dan secara bersama-sama disebut sebagai “Para Pihak”.
        </p>
      
        <p>
          Dengan terlebih dahulu mempertimbangkan hal-hal sebagai berikut:
        </p>
      
        <p>
         ${data.consideration}
        </p>
      
        <p>
         Berdasarkan pertimbangan tersebut di atas, dengan ini Para Pihak sepakat untuk mengikatkan diri satu kepada yang lain dalam suatu Perjanjian dengan ketentuan-ketentuan dan syarat-syarat sebagai berikut:
        </p>
      </div>
      
        <p class="section-title">PASAL 1</p>
        <p class="section-title">LINGKUP PEKERJAAN</p>
        <p>
         (1) METRA-NET dengan ini sepakat untuk mempekerjakan TENAGA KERJA sebagai Tenaga Kerja Waktu Tertentu dengan status Karyawan Tidak Tetap di METRA-NET sehubungan dengan pelaksanaan Pekerjaan Jasa Pengembangan Platform dengan posisi sebagai ${data.role} (Job Level/Grade ${data.level}). TENAGA KERJA dengan ini sepakat untuk bekerja berdasarkan Perjanjian ini.
        </p>
      
        <p>
        (2) Ruang lingkup pekerjaan yang menjadi tugas dan tanggung jawab TENAGA KERJA adalah sebagaimana tercantum dalam Lampiran I Perjanjian ini. Ruang lingkup pekerjaan TENAGA KERJA dapat  mengalami perubahan karena adanya pergerakan karir pada Job Role, Job Level dan Grade dengan jenis pergerakan karir sebagai berikut:
        </p>
        <p>
        a. penyesuaian Grade;
        <br>
        b. mutasi Job Role;
        </p>
        <p>
        (3) Persyaratan dan mekanisme pergerakan karir sebagaimana dimaksud pada ayat (2) Pasal ini mengikuti hasil evaluasi sebagaimana diatur pada Pasal 5 Perjanjian ini.
        </p>
        <p> 
        (4) Jika terjadi perubahan atas ruang lingkup pekerjaan, maka akan dilakukan perubahan terhadap Perjanjian ini yang akan dituangkan ke dalam Amandemen dan ditandatangani oleh Para Pihak.
        </p>
        <br>
        <p class="section-title">PASAL 2 - HAK DAN KEWAJIBAN PARA PIHAK</p>
        <p>
          (1) Disamping hak dan kewajiban yang diatur pada pasal-pasal lain dalam Perjanjian ini, hal-hal di bawah ini menjadi hak dan kewajiban METRA-NET, yaitu:
          </p>
          <ol class="list-alpha">
          <li>
                berhak memberikan pekerjaan dan menerima hasil pekerjaan serta meminta laporan atas pelaksanaan tugas pekerjaan kepada TENAGA KERJA sesuai dengan ruang lingkup pekerjaan sebagaimana dimaksud pada Pasal 1 Perjanjian ini;
          </li>
          <li>
                 berhak memberikan tindakan disiplin sesuai dengan peraturan di internal METRA-NET apabila TENAGA KERJA tidak melakukan pengisian absen dan tidak menuliskan setiap aktivitas pekerjaan harian pada platform dan tools lain yang ditentukan oleh METRA-NET;
          </li>
          <li>
                 berkewajiban memberikan Kompensasi dan Beneﬁt kepada TENAGA KERJA sesuai dengan ketentuan dalam Perjanjian ini;
          </li>
                </ol>
            <p>(2) Disamping hak dan kewajiban  yang diatur pada pasal-pasal lain dalam Perjanjian ini, hal-hal  di bawah ini menjadi hak dan kewajiban TENAGA KERJA, yaitu:
            </p>
                <ol class="list-alpha">
                <li>
                berhak menerima Kompensasi dan Beneﬁt dari METRA-NET atas pelaksanaan pekerjaan sebagai TKWT;
            </li>
            <li>
                 berhak melaksanakan pekerjaan dengan pola kerja Flexible Working Arrangement (FWA) atau Fleksibilitas Kerja yaitu  pemberian fleksibilitas jam kerja dan lokasi kerja berdasarkan prinsip bahwa karyawan bekerja 5 (lima) hari per minggu (Senin-Jumat) dan memenuhi persyaratan 8 (delapan) jam kerja dalam 1 (satu) hari dengan tetap mengikuti ketentuan METRA-NET baik yang telah ada maupun yang akan diatur/diterbitkan kemudian, serta dengan tetap menjaga kualitas pekerjaan;
            </li>
            <li>
                 berhak mendapatkan cuti sesuai dengan ketentuan yang berlaku di METRA-NET;
            </li>
            <li>
                berkewajiban melaksanakan pekerjaan sebagai TKWT sesuai ruang lingkup pekerjaan dan posisi jabatan yang ditetapkan dalam Perjanjian ini dan wajib memberikan laporan atas pelaksanaan pekerjaan kepada METRA-NET secara bulanan, dan sewaktu-waktu sesuai permintaan METRA-NET;
            </li>
            <li>
                berkewajiban untuk melakukan pengisian absensi dan menuliskan setiap aktivitas pekerjaan harian pada platform dan tools lain yang ditentukan kemudian oleh METRA-NET;
            </li>
            <li>
                berkewajiban menyetujui dan menandatangani dokumen Perjanjian Kerahasiaan (Non Disclosure and Confidentiality Agreement) dan Pakta Integritas TENAGA KERJA sebagaimana dimaksud pada Lampiran II dan Lampiran III Perjanjian ini;
            </li>
            <li>
                berkewajiban menaati peraturan-peraturan dan ketentuan-ketentuan internal yang telah ditetapkan oleh METRA-NET;
            </li>
            <li>
                berkewajiban untuk tidak menerima atau tidak terikat kontrak kerja dalam bentuk apapun dengan pihak ketiga lainnya selain METRA-NET;
            </li>
            <li>
                berkewajiban untuk menjaga nama baik METRA-NET.        
            </li>
            </ol>
      
        <p class="section-title">PASAL 3 </p>
        <p class="section-title">KOMPENSASI</p>
        <p>
         (1) Kompensasi merupakan pendapatan tunai yang diterima oleh TENAGA KERJA dalam periode waktu tertentu dalam bentuk Upah  yang diberikan secara bulanan sebesar Rp ${data.takeHomePay} (THP: ${data.thpTerbilang}).
          </p>
          <p>(2) Komponen Upah sebagaimana dimaksud pada ayat (1) Pasal ini terdiri dari:
          </p>
          <ol class="list-alpha">
            <li>
                Gaji Pokok sebesar Rp ${data.gajiPokok} (${data.gajiPokokTerbilang})
          </li>
          <li>
                Tunjangan Posisi sebesar Rp ${data.tunjangan} (${data.tunjanganTerbilang})
          </li>
          </ol>
          <p>(3) Para Pihak sepakat bahwa Gaji Pokok sebagaimana dimaksud pada ayat (2) huruf a Pasal ini akan dipotong/dikurangi dengan ketentuan sebagai berikut:
          </p>
          <ol class="list-alpha">
          <li>
                 iuran Badan Penyelenggara Jaminan Sosial (BPJS) Ketenagakerjaan sebesar 3% (tiga persen) yang terdiri Jaminan Hari Tua (JHT) sebesar 2 (dua) persen dan Jaminan Pensiun (JP) sebesar 1 (satu) persen);
          </li>
          <li>
                 iuran Badan Penyelenggara Jaminan Sosial (BPJS) Kesehatan sebesar 1% (satu persen).   
            </li>
            </ol>   
           <p>(4)  Pembayaran Upah untuk bulan pertama dan bulan terakhir Perjanjian ini dihitung secara proporsional berdasarkan jumlah hari kerja sesuai tanggal masuk dan tanggal berakhirnya masa kerja dalam bulan yang bersangkutan.
           </p>
           <p>
           (5)  Selain Kompensasi sebagaimana dimaksud pada ayat (1) dan (2) Pasal ini, TENAGA KERJA juga mendapatkan Beneﬁt berupa:
                </p>
                <ol class="list-alpha">
                <li>
                Tunjangan Hari Raya (THR) <br>
                Dibayarkan secara proporsional berdasarkan jumlah hari kerja sesuai tanggal masuk dan tanggal berakhirnya masa kerja dalam bulan yang bersangkutan dengan mengikuti ketentuan Undang-Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan sebagaimana diubah dengan Undang-Undang Nomor 11 Tahun 2020 tentang Cipta Kerja.
                </li>
                <li>
                Kompensasi Akhir Kerja<br>
                Dibayarkan secara proporsional berdasarkan jumlah hari kerja sesuai tanggal masuk dan tanggal berakhirnya masa kerja dalam bulan yang bersangkutan dengan mengikuti ketentuan Undang-Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan sebagaimana diubah dengan Peraturan Pemerintah Pengganti Undang-Undang No. 2 Tahun 2022 tentang Cipta Kerja dan Peraturan Pemerintah Nomor 35 tahun 2021 tentang Perjanjian Kerja Waktu Tertentu, Alih Daya, Waktu kerja dan Waktu Istirahat dan Pemutusan Hubungan Kerja dengan memperhitungkan variabel tunjangan tetap yang setiap bulan diterima oleh TENAGA KERJA.
                </li>
                <li>
                Biaya Perjalanan Dinas <br>
                Diberikan dalam hal TENAGA KERJA diminta oleh METRA-NET untuk melaksanakan perjalanan dinas yang besarannya sesuai ketentuan peraturan internal METRA-NET.
                </li>
                </ol>
        
            <p>    (6) Kompensasi sebagaimana dimaksud pada ayat (1), (2) dan (3) Pasal ini dibayarkan oleh METRA-NET kepada TENAGA KERJA pada tanggal 25 (dua puluh lima) pada setiap bulannya selama jangka waktu Perjanjian ini.
            </p>
            <p>
            (7) Dalam hal tanggal 25 (dua puluh lima) jatuh pada hari libur, maka pembayaran akan dilakukan pada hari kerja sebelumnya sesuai dengan jadwal pelaksanaan transfer.
            </p>
            <p>
            (8) Pembayaran atas Kompensasi dan Benefit sebagaimana dimaksud pada Pasal ini akan dilaksanakan oleh METRA-NET secara transfer ke rekening bank TENAGA KERJA sebagai berikut:
            </p>
            <br>
            <br>
            <p>Nama Bank: ${data.namaBank}
            </p>
            <p>Nomor Rekening: ${data.nomorRekening}
            </p>
            <p>Nama Pemilik Rekening: ${data.namaPemilikRekening}
            </p>
            <p>
            (9) Perubahan Nomor Rekening Bank hanya dapat dilakukan dengan pemberitahuan tertulis melalui email oleh TENAGA KERJA kepada METRA-NET dan disetujui oleh METRA-NET.
            </p>
            <p>
            (10) Para Pihak sepakat Pajak Penghasilan Pasal 21 (Pph 21) atas Kompensasi sebagaimana dimaksud pada ayat (1) dan (2) Pasal ini serta Benefit sebagaimana dimaksud pada ayat (5) Pasal ini akan ditanggung sepenuhnya oleh METRA-NET dengan mengikuti ketentuan peraturan perundang-undangan yang berlaku.
            </p>
            <p>
            (11) Nilai Kompensasi dan Beneﬁt yang diterima oleh TENAGA KERJA dapat berubah ketika terjadi pergerakan Job Level dan/atau Grade dan/atau perubahan tarif atas Dokumen Kerjasama mengikuti ketentuan peraturan internal METRA-NET, dimana perubahan nilai Kompensasi dan Beneﬁt tersebut akan disepakati oleh Para Pihak yang dituangkan dalam Amandemen terhadap Perjanjian ini dan ditandatangani oleh Para Pihak.
        </p>
        <br>
      
        <p class="section-title">PASAL 4</p>
        <p class="section-title">EVALUASI KINERJA</p>
        <p>
        (1) METRA-NET melalui direktorat/sub direktorat/divisi/unit yang ditunjuk atau diberi wewenang melakukan evaluasi Kinerja terhadap TENAGA KERJA dengan menilai aspek Achievement yang mengukur kinerja TENAGA KERJA menggunakan sistem yang ditentukan METRA-NET.
        </p>
        <p>
        (2) METRA-NET akan menilai kinerja TENAGA KERJA dengan periode penilaian yang diukur per bulan atau periode lainnya sesuai kebutuhan METRA-NET.
        </p>
        <p>
        (3) Proses, mekanisme dan ketentuan evaluasi kinerja terhadap TENAGA KERJA mengikuti ketentuan yang berlaku sesuai peraturan internal METRA-NET.
        </p>
        <p class="section-title">PASAL 5</p>
        <p class="section-title">JANGKA WAKTU</p>
        <p>
          (1) Perjanjian ini berlaku selama ${data.durasiKontrak} bulan (${data.durasiKontrakTerbilang}), terhitung sejak tanggal ${data.awalKontrak} sampai dengan tanggal ${data.akhirKontrak}.
          <br>
          (2) Perjanjian ini dapat diperpanjang dengan jangka waktu perpanjangan sesuai kebutuhan dan ketentuan METRA-NET.  
        </p>
       <p class="section-title">PASAL 6</p>
        <p class="section-title">TATA TERTIB</p>
        <p>
           (1) Selama jangka waktu Perjanjian, TENAGA KERJA menyetujui dan menyanggupi untuk menaati peraturan internal METRA-NET dan seluruh peraturan serta regulasi yang berlaku di lingkungan METRA-NET.
            <br>
            (2)TENAGA KERJA wajib memperlakukan setiap data-data, dokumen-dokumen, informasi-informasi terkait dengan METRA-NET yang diperoleh TENAGA KERJA sehubungan dengan tugas dan tanggung jawabnya berdasarkan Perjanjian ini sebagai “Informasi Rahasia” dan oleh karenanya TENAGA KERJA wajib menjaga kerahasiaan tiap-tiap Informasi Rahasia baik selama jangka waktu Perjanjian sebagaimana dimaksud pada Pasal 5 ayat (1) Perjanjian ini maupun setelah berakhirnya/diakhirinya Perjanjian ini.
            <br>
            (3) TENAGA KERJA dilarang memberikan Informasi Rahasia sebagaimana dimaksud pada ayat (2) Pasal ini kepada pihak ketiga manapun tanpa persetujuan tertulis dari METRA-NET, kecuali Informasi Rahasia tersebut digunakan oleh TENAGA KERJA selama jangka waktu Perjanjian dan untuk kepentingan METRA-NET.
            <br>
            (4) TENAGA KERJA dilarang mengikatkan diri dalam suatu hubungan kerja/kontrak kerja dengan pihak ketiga manapun selama jangka waktu Perjanjian sebagaimana dimaksud pada Pasal 5 ayat (1) Perjanjian ini.
            <br>
            (5) Dalam menjalankan tugasnya berdasarkan Perjanjian ini, TENAGA KERJA wajib mematuhi tiap-tiap peraturan, regulasi, dan peraturan perundang-undangan yang berlaku di Negara Republik Indonesia.
           </p>
         <p class="section-title">PASAL 7</p>
        <p class="section-title">HAK KEKAYAAN INTELEKTUAL</p>  
        <p>
        Atas hubungan kerja yang timbul berdasarkan Perjanjian ini, TENAGA KERJA setuju:
        </p>
        <p>
        a. Untuk mengungkapkan dan mengalihkan kepada METRA-NET sebagai pemilik Hak Milik eksklusifnya, segala pekerjaan, penemuan dan inovasi teknis atau bisnis yang dapat dimintakan Hak Cipta yang dikembangkan atau ditemukan, baik oleh TENAGA KERJA sendiri maupun secara bersama-sama dengan orang lain selama masa kerja TENAGA KERJA dengan ketentuan sebagai berikut:
        </p>
        <ol class="list-roman">
        <li>
        yang timbul secara bersamaan dengan bisnis, pekerjaan atau investigasi-investigasi METRA-NET atau aﬁliasinya dimana hubungan kerja TENAGA KERJA terkait atau karenanya TENAGA KERJA mungkin mendapatkan informasi karena hubungan kerja TENAGA KERJA tersebut;
        </li>
        <li>
        yang dihasilkan dari atau yang dikarenakan oleh setiap pekerjaan yang mungkin TENAGA KERJA lakukan untuk METRA-NET; 
        </li>
        <li>
        yang secara lain dibuat dengan penggunaan waktu, fasilitas-fasilitas atau material yang disediakan oleh METRA-NET.
        </li>
        </ol>
        <p>
        b. Untuk menandatangani semua surat yang diperlukan dan sebaliknya memberikan bantuan yang sepatutnya (atas biaya METRA-NET), selama dan sesudah masa kerja TENAGA KERJA, untuk memungkinkan METRA-NET mendapatkan (baik untuknya sendiri atau orang yang ditunjuk/nominee-nya), Paten, Hak Cipta, atau perlindungan hukum yang lainnya dari semua pekerjaan, penemuan, atau inovasi yang dapat dimintakan Hak Cipta tersebut.
        </p>
        <p>
        c. Untuk membuat dan menyimpan untuk kepentingan METRA-NET, catatan-catatan tertulis yang memadai dan mutakhir mengenai semua pekerjaan, penemuan atau inovasi yang dapat dimintakan Hak Cipta.
        </p>
        <br>
        <p class="section-title">PASAL 8</p>
        <p class="section-title">BERAKHIRNYA PERJANJIAN ATAU PEMUTUSAN PERJANJIAN</p>
        <p>
        (1) Para Pihak sepakat bahwa sesuai dengan ketentuan Pasal 61 ayat (1) Undang-Undang 13 tahun 2003 tentang Ketenagakerjaan sebagaimana terakhir kali telah diubah melalui Peraturan Pemerintah Pengganti Undang-Undang No. 2 tahun 2022 tentang Cipta Kerja, maka Perjanjian ini berakhir apabila:
        </p>
        <ol class="list-alpha">
        <li> TENAGA KERJA meninggal dunia;
        </li>
        <li>berakhirnya jangka waktu Perjanjian sebagaimana dimaksud pada Pasal 5 ayat (1) Perjanjian ini tanpa perlu adanya pemberitahuan tertulis dari salah satu Pihak kepada Pihak lainnya;
        </li>
        <li>adanya putusan pengadilan dan/atau putusan atau penetapan lembaga penyelesaian perselisihan hubungan industrial yang telah memiliki kekuatan hukum tetap; atau
        </li>
        <li> adanya keadaan atau kejadian tertentu yang dicantumkan dalam Perjanjian ini, yang dapat menyebabkan berakhirnya hubungan kerja.
        </li>
        </ol>
        <p>
        (2) Keadaan atau kejadian tertentu sebagaimana dimaksud pada Pasal 8 ayat (1) huruf d Perjanjian ini adalah apabila telah dipenuhinya keadaan sebagai berikut, sehingga menyebabkan METRA-NET berhak tanpa adanya tuntutan apapun dari TENAGA KERJA, memutuskan secara sepihak Perjanjian ini:
        </p>    
        <ol class="list-alpha"><li> TENAGA KERJA telah terbukti memenuhi salah satu keadaan sebagai berikut:
        
        <ol class="list-roman"> <li> melanggar ketentuan-ketentuan dalam Perjanjian ini;
        </li>
        <li>
         mencemarkan nama baik METRA-NET;
        </li>
        <li> melakukan pelanggaran disiplin sesuai peraturan internal METRA-NET selama jangka waktu Perjanjian ini;
        </li>
        <li> terlibat dalam suatu perkara pidana dan/atau melanggar ketentuan peraturan perundang-undangan yang berlaku selama jangka waktu Perjanjian ini;
        </li>
        <li>  menyalahgunakan fasilitas perusahaan METRA-NET sesuai dengan peraturan internal METRA-NET;
        </li>
        <li> terikat kontrak kerja dengan perusahaan lain atau pemberi kerja lain selama masa Perjanjian ini tanpa mendapatkan izin dari METRA-NET;
        </li>
        <li> mkinerja individu TENAGA KERJA tidak menunjukkan hasil yang memuaskan, yaitu tidak mencapai Achievement yang baik.
       </li>
       </ol>
       </li>
       <li>
        Terjadinya salah satu keadaan sebagai berikut tanpa perlu disertai bukti oleh METRA-NET kepada TENAGA KERJA:
        <ol class="list-roman">
        <li> Terindikasi Telkom bermaksud untuk mengakhiri Dokumen Kerjasama;
        </li>
        <li> Terdapat aturan/regulasi Pemerintah yang membatalkan Perpres 17/2023 dan/atau terdapat aturan/regulasi Pemerintah yang menyebutkan bahwa TELKOM tidak lagi ditunjuk sebagai penyelenggara Sistem Pengadaan Secara Elektronik dan Sistem Pendukungnya ;
        </li>
        <li> Dokumen Kerjasama memiliki durasi yang lebih singkat dari Perjanjian ini;
        </li>
        <li>
         TENAGA KERJA tidak menyepakati perubahan Nilai Kompensasi dan Beneﬁt yang diajukan METRA-NET dalam hal terindikasi TELKOM bermaksud mengurangi nilai kerjasama dalam Dokumen Kerjasama.
        </li>
        </ol>
        </li>
        </ol>
        <p>
        (3) Pemutusan Perjanjian sebagai akibat terpenuhinya salah satu atau beberapa ketentuan sebagaimana dimaksud pada ayat (2) Pasal ini, dilakukan oleh METRA-NET melalui pemberitahuan tertulis kepada TENAGA KERJA dalam waktu selambat-lambatnya 14 (empat belas) hari kalender sebelum tanggal efektif berakhirnya Perjanjian, dan atas hal tersebut METRA-NET tidak wajib memberikan ganti rugi apapun kepada TENAGA KERJA.
        </p>
        <p>
        (4)TENAGA KERJA dapat memutuskan Perjanjian ini dan/atau melakukan pengunduran diri sebelum jangka waktu sebagaimana dimaksud pada Pasal 5 ayat (1) berakhir dengan ketentuan sebagai berikut:
        </p>
        <ol class="list-alpha">    
        <li>TENAGA KERJA harus memberitahukan terlebih dahulu secara tertulis kepada METRA-NET sekurang-kurangnya 30 (Tiga Puluh) hari kalender sebelum tanggal efektif pengunduran diri yang dikehendaki oleh TENAGA KERJA atau suatu tanggal tertentu yang disetujui oleh METRA-NET, beserta alasan-alasan pengunduran diri dan METRA-NET tidak wajib memberikan kompensasi tambahan apapun kepada TENAGA KERJA pasca tanggal efektif pengunduran diri;
        </li>    
        <li> TENAGA KERJA tetap melaksanakan tugas dan kewajibannya hingga tanggal efektif pengunduran diri TENAGA KERJA;
        </li>    
        <li> TENAGA KERJA wajib menyerahkan fasilitas kerja (laptop) dan kartu identitas kepada METRA-NET serta telah menyelesaikan administrasi keuangan yang menjadi kewajiban TENAGA KERJA (apabila ada);
        </li>    
        <li> TENAGA KERJA dengan ini menyatakan membebaskan METRA-NET dari segala tuntutan hukum termasuk dari pihak ketiga karena putusnya Perjanjian, oleh karena itu sepenuhnya menjadi beban dan tanggung jawab TENAGA KERJA.
        </li>
        </ol>
        <p>
        (5) METRA-NET berkewajiban melakukan pembayaran Kompensasi Akhir Kerja saat pemutusan Perjanjian, secara proporsional terhadap masa kerja yang telah dilaksanakan/dilalui oleh TENAGA KERJA, dengan mengikuti ketentuan Undang-Undang Nomor 13 Tahun 2003 tentang Ketenagakerjaan sebagaimana diubah dengan Peraturan Pemerintah Pengganti Undang-Undang No. 2 Tahun 2022 tentang Cipta Kerja juncto Peraturan Pemerintah Nomor 35 tahun 2021 tentang Perjanjian Kerja Waktu Tertentu, Alih Daya, Waktu Kerja dan Waktu Istirahat dan Pemutusan Hubungan Kerja dengan memperhitungkan variabel tunjangan tetap yang setiap bulan diterima oleh TENAGA KERJA.
        </p>
        <p>
        (6) Untuk hal ikhwal pemutusan Perjanjian sebagaimana dimaksud pada ayat (2), (3) dan (4) Pasal ini, Para Pihak menyatakan sepakat mengesampingkan berlakunya ketentuan Pasal 1266 dan 1267 Kitab Undang-Undang Hukum Perdata terhadap Perjanjian ini, sehingga pembatalan Perjanjian ini dapat dilakukan secara sah tanpa menunggu adanya keputusan dari Pengadilan yang berwenang.
        </p> 

        <p class="section-title">PASAL 9</p>
        <p class="section-title">PENYELESAIAN PERSELISIHAN</p>  
        <p>
        ${data.pasal9}
        </p>
         <p class="section-title">PASAL 10</p>
        <p class="section-title">LAMPIRAN - LAMPIRAN</p>  
        <p>
        (1) Lampiran-lampiran dari Perjanjian ini merupakan bagian yang tidak terpisahkan dari Perjanjian dan memiliki kekuatan hukum yang sama serta mengikat seperti halnya pasal-pasal lain dalam Perjanjian ini.
        </p>
        <p>
        (2) Lampiran-lampiran sebagaimana dimaksud pada ayat (1) Pasal ini terdiri dari:
        </p>
        <ol class="list-alpha">
        <li> Lampiran I   :   Ruang Lingkup Pekerjaan;
        </li>
        <li> Lampiran II  :   Surat Pernyataan Pakta Integritas;
        </li>
        <li> Lampiran III :   Pernyataan Kerahasiaan Informasi (NON DISCLOSURE & CONFIDENTIALITY AGREEMENT);
        </li>
         <p class="section-title">PASAL 11</p>
        <p class="section-title">LAMPIRAN - LAMPIRAN</p>  
        <p>
        (1) Perjanjian ini dibuat berdasarkan, ditafsirkan, dan tunduk terhadap hukum Negara Republik Indonesia.
        <br>
        (2) Segala sesuatu yang tidak/belum cukup diatur dalam Perjanjian ini dan/atau perubahan terhadap isi dari Perjanjian ini, akan mengikuti ketentuan regulasi dan peraturan perundang-undangan yang berlaku, khususnya di bidang ketenagakerjaan, serta peraturan internal yang berlaku di METRA-NET yang dituangkan dalam Adendum atau Amandemen terhadap Perjanjian ini dan ditandatangani oleh Para Pihak yang merupakan satu kesatuan dan tidak dapat dipisahkan dengan Perjanjian ini.
        <br>
        (3) Perjanjian ini berlaku mengikat dan memiliki kekuatan hukum setelah ditandatangani oleh Para Pihak.
        </p>
        <p> 
        Demikian Perjanjian ini dibuat dengan itikad baik untuk ditaati dan dilaksanakan dengan penuh tanggung jawab oleh Para Pihak.
        </p>
<div class="signature-wrapper">
    <div class="signature-container">
        <div class="signature">
            <p><strong>METRA-NET</strong></p>
            <div class="name">${data.namaPenanggungJawab}</div>
            <p>${data.rolePenanggungJawab}</p>
        </div>
        <div class="signature">
            <p><strong>TENAGA KERJA</strong></p>
            <div class="name">${data.namaKandidat}</div>
            <p>${data.role ?? ''}</p>
        </div>
    </div>
</div>
     <!-- Pasal-pasal lainnya dengan struktur serupa... -->

    <!-- Halaman Baru untuk Lampiran -->
    <div class="page-break"></div>
    <div style="margin-top: 120px;">
      <p class="section-title">LAMPIRAN I</p>
       <p class="section-title">RUANG LINGKUP PEKERJAAN</p>
      <p>${data.ruangLingkup}</p>
    </div>

    <div class="page-break"></div>
    <div style="margin-top: 120px;">
      <p class="section-title">LAMPIRAN II</p>
      <p class="section-title">SURAT PERNYATAAN PAKTA INTEGRITAS</p>
      <p>Saya yang bertandatangan di bawah ini</p>
      <p>Nama: ${data.namaKandidat}</p>
        <p>Jabatan: ${data.role}</p>
        <p>Job Level/Grade: ${data.level}</p>
        <p>
        Dengan kesadaran penuh sebagai insan yang bertanggung jawab, atas kehendak sendiri yang bebas dari pengaruh pihak manapun, dengan ini menyatakan kesanggupan dan kesediaan untuk terikat pada hal-hal yang dinyatakan sebagai berikut:
        </p>
        <p>
         1. Sanggup mengemban amanah atas dasar kepercayaan (ﬁduciary duties), mengupayakan pencapaian kinerja perusahaan secara maksimal dengan mengindahkan prinsip-prinsip Tata Kelola Perusahaan yang baik (good corporate governance), bersikap dan mengambil keputusan dengan penuh kehati-hatian atau prudent (duty of care), berani mengambil tanggung jawab penuh atas jalannya perusahaan (responsibility), secara konsisten mendahulukan yang terbaik bagi kepentingan perusahaan di atas kepentingan pribadi (duty of loyalty), menjauhi segala bentuk benturan kepentingan baik potensi maupun aktual (conﬂict of interest rule) serta mentaati semua ketentuan perundang-undangan yang berlaku (accountability);   
        </p>
        <p>
        2. Sanggup menjalankan tugas serta amanat sebagai {Role} sebagaimana tersebut di atas yang diamanatkan oleh Direksi METRA-NET sesuai dengan peraturan perundang-undangan, Anggaran Dasar, aturan perusahaan dan Perjanjian Kontrak Waktu Tertentu yang telah Saya tandatangani;
        </p>
        <p>
        3. Selama menjabat sebagai {Role}, menyatakan dengan sebenarnya bahwa Saya tidak dalam posisi yang memiliki benturan kepentingan
        </p>
        <p>
        4. Selama menjabat sebagai {Role}, Saya tidak akan memanfaatkan posisi Saya pada perusahaan METRA-NET ini, baik secara langsung maupun tidak langsung untuk kepentingan pribadi, keluarga dan saudara, organisasi atau pihak ketiga lainnya maupun golongan tertentu;
        </p>
        <p>
        5. Bersedia dimutasikan sewaktu-waktu dari {Role} oleh METRA-NET berdasarkan alasan apapun yang dinilai tepat oleh METRA-NET, dan tidak akan menggugat atau mengajukan proses hukum sehubungan dengan mutasi tersebut.
        </p>
    <p>
    Demikian Surat Pernyataan Pakta Integritas ini Saya buat dengan sebenarnya dengan kesadaran penuh sebagai insan yang bertanggung jawab.
    </p>
    <br>
    <p>Jakarta,${data.awalKontrak} </p>
    <br>
    <br>
    <br>
    <br>
    <p>${data.namaKandidat}</p>
    </div>
    <div class="page-break"></div>
    < style="margin-top: 120px;">
        <p class="section-title">LAMPIRAN III</p>
       <p class="section-title">PERNYATAAN KERAHASIAAN INFORMASI</p>
       <p class="section-title">(NON DISCLOSURE & CONFIDENTIALITY AGREEMENT)</p>
        <p>Dengan ini Saya,</p>
        <br>
        <p>Nama: ${data.namaKandidat}</p>
        <p>Jabatan: ${data.role}</p>
        <p>Job Level/Grade: ${data.level}</p>
        <p>
        Sehubungan dengan untuk keperluan akses informasi perusahaan, Saya Menyatakan, memahami dan menyetujui bahwa:
        </p>
        <p>
        (1) Dalam menggunakan user akses:
        <ol class="list-alpha">
            <li>
            hanya untuk kepentingan yang ditugaskan kepada saya sesuai dengan ketentuan METRA-NET yang berlaku;
            </li>
            <li>
            tidak membagi/memberikan informasi mengenai user akses saya termasuk password kepada orang/pihak lain dalam bentuk apapun;
            </li>
            <li>
            segera menginformasikan kepada Unit Pengelola Teknologi Informasi jika mengetahui atau patut mengetahui telah terjadi penggunaan user akses Saya oleh orang/pihak lain
            </li>
        </ol>
        </p>
        <div>
        (2) Setiap data/informasi rahasia yang diperoleh dari sistem-sistem yang disesuaikan oleh METRA-NET:
        <ol class="list-alpha">
            <li>
           tidak boleh di-copy (baik dalam bentuk softcopy atau hardcopy) atau diperbanyak secara manual, tanpa persetujuan  tertulis dari METRA-NET;
            </li>
            <li>
            harus segera melaporkan kepada METRA-NET apabila data tersebut rusak, hilang, atau dicuri atau tercuri;

            </li>
            <li>
            tidak boleh dieksploitasi, baik langsung maupun tidak langsung atau diberikan kepada orang, organisasi atau pihak ketiga lainnya dengan alasan apapun, kecuali diizinkan secara tertulis oleh METRA-NET;
            </li>
            <li>
            semata-mata digunakan hanya untuk kepentingan proses bisnis METRA-NET dan untuk memberikan benefit bagi METRA-NET berupa peningkatan efisiensi dan efektifitas;
            </li>
            <li>
            Tetap menjadi milik METRA-NET.
            </li>
        </ol>
        
        <p>
        Perjanjian Kerahasian Informasi (Non Disclosure & Conﬁdentiality Agreement)  ini dibuat untuk mengatur tata cara dan ketentuan dalam penggunaan user akses sistem informasi, penanganan dan pengelolaan sistem informasi yang bersifat rahasia. Saya memahami bahwa seluruh aktiﬁtas pada jaringan sistem informasi yang dilakukan menggunakan sumber daya METRA-NET, adalah menjadi milik METRA-NET.  Apabila dikemudian hari Saya terbukti melanggar ketentuan Perjanjian Kerahasian Informasi (Non Disclosure & Conﬁdentiality Agreement) ini, Saya bersedia diberikan sanksi sesuai dengan ketentuan internal METRA-NET.
        </p>
        <br>
        <p>Jakarta, ${data.awalKontrak}</p>
        <br>
        <br>
        <br>
        <br>
        <p>${data.namaKandidat}</p>
    </div>
    </body>
  </html>`;

    // **Buat PDF dengan Puppeteer**
    const browser = await puppeteer.launch({
        headless: "shell",
        args:[
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--headless',
        ]
      });
    const page = await browser.newPage();

    await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
    const headerTemplate = `
    <div style="width: auto; text-align: left; font-size: 12px; padding: 10px; 
                position: fixed; left: 0; top: 0; display: flex; align-items: center;">
      <img src="${headerSrc}" style="max-width: 150px; max-height: 80px;">
    </div>`;

  
  const footerTemplate = `
    <div style="width: 100%; text-align: center; font-size: 10px; padding: 10px; 
                display: flex; flex-direction: column; align-items: center;">
      <img src="${footerSrc}" style="width: 100%; max-height: 60px;">
    </div>`;
    await page.pdf({
        path: filePath,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: headerTemplate,
        footerTemplate: footerTemplate,
        margin: {
            top: '100px',
            bottom: '100px',
            left: '50px',
            right: '50px',
        },
    });
    await browser.close();

    console.log(`✅ PDF berhasil dibuat di: ${filePath}`);
    return filePath;
};

export const generateFreelanceInternship = async (data) => {
    const fileNameSafe = safeFilename(`${data?.employee?.users?.name}_${data.noSurat}`);
    const outputDir = path.resolve(`public/file/send_document`);
    const filePath = path.join('public/file/send_document/', `Freelance_${fileNameSafe}.pdf`);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Path Header & Footer
        const headerPath = path.resolve("template/header.png");
        const footerPath = path.resolve("template/footer.png");

        const headerBase64 = fs.readFileSync(headerPath, { encoding: "base64" });
        const footerBase64 = fs.readFileSync(footerPath, { encoding: "base64" });

        const headerSrc = `data:image/jpeg;base64,${headerBase64}`;
        const footerSrc = `data:image/jpeg;base64,${footerBase64}`;

        // HTML Template untuk PDF
        const htmlContent = `
        <html>
        <head>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
            <style>

                .title { text-align: center; font-weight: bold; font-size: 14px; margin-bottom: 10px; }
                .section-title { font-weight: bold; text-align: center; margin-top: 20px; }
.signature-container {
    width: 100%;
    display: flex;
    justify-content: space-between; /* Pastikan ada jarak antar kolom */
    align-items: center; /* Sejajarkan vertikal */
    padding: 0 50px;
    page-break-inside: avoid; /* Hindari pemisahan tanda tangan */
}

.signature {
    width: 45%; /* Pastikan dua elemen signature memiliki lebar yang sama */
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.signature p {
    margin-bottom: 5px;
}

.signature .name {
    margin-top: 50px; /* Jarak untuk tanda tangan */
    border-top: 1px solid black; /* Garis tanda tangan */
    width: 80%;
    text-align: center;
    padding-top: 5px;
}
            </style>
        </head>
        <body>
            <div class="title">SURAT PENAWARAN KERJA</div>
            <p><strong>No. ${data.noSurat}</strong></p>

            <p>Kepada Yth,</p>
            <p><strong>${data.namaKandidat}</strong></p>
            <p>${data.alamat_domisili}</p>

            <p>
                Sehubungan dengan lamaran saudara, maka dengan ini kami memberikan kesempatan kerja bagi saudara di PT. Metra-Net dengan kondisi-kondisi/syarat-syarat pekerjaan yang ditawarkan sebagai berikut:
            </p>

            <p><strong>Posisi:</strong> ${data.role}</p>
            <p><strong>Level:</strong> ${data.level}</p>
            <p><strong>Upah:</strong> Rp ${data.takeHomePay} / bulan (Gaji Pokok: Rp ${data.gajiPokok}, Tunjangan: Rp ${data.tunjangan})</p>
            <p><strong>Status:</strong> ${data.type} ${data.awalKontrak} s.d ${data.akhirKontrak}</p>
            <p><strong>Pekerjaan:</strong> ${data.ruangLingkup}</p>

            <p>Selain ketentuan tersebut di atas, saudara wajib dan tunduk pada ketentuan perusahaan yang berlaku serta beberapa ketentuan berikut:</p>
            <ul>
                <li>Pajak penghasilan ditanggung oleh Metra-Net</li>
                <li>BPJS Ketenagakerjaan Bukan Penerima Upah yang diaktivasi oleh perusahaan akan dibayarkan oleh perusahaan</li>
            </ul>

            <p>Demikian Penawaran Kerja ini kami sampaikan, atas perhatiannya diucapkan terima kasih.</p>

            <p>Jakarta, ${data.tanggal}</p>

                    <div class="signature-container">
    <div class="signature">
        <p><strong>METRA-NET</strong></p>
        <div class="name">${data.namaPenanggungJawab}</div>
        <p>${data.rolePenanggungJawab}</p>
    </div>
    <div class="signature">
        <p><strong>TENAGA KERJA</strong></p>
        <div class="name">${data.namaKandidat}</div>
        <p>${data.posisiKandidat}</p>
    </div>
</div>

        </body>
        </html>`;

        const browser = await puppeteer.launch({
            headless: "shell",
            args:[
                '--no-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--headless',
            ]
          });
        const page = await browser.newPage();
    
        await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
        const headerTemplate = `
        <div style="width: auto; text-align: left; font-size: 12px; padding: 10px; 
                    position: fixed; left: 0; top: 0; display: flex; align-items: center;">
          <img src="${headerSrc}" style="max-width: 150px; max-height: 80px;">
        </div>`;
    
      
      const footerTemplate = `
        <div style="width: 100%; text-align: center; font-size: 10px; padding: 10px; 
                    display: flex; flex-direction: column; align-items: center;">
          <img src="${footerSrc}" style="width: 100%; max-height: 60px;">
        </div>`;
        await page.pdf({
            path: filePath,
            format: 'A4',
            printBackground: true,
            displayHeaderFooter: true,
            headerTemplate: headerTemplate,
            footerTemplate: footerTemplate,
            margin: {
                top: '100px',
                bottom: '100px',
                left: '50px',
                right: '50px',
            },
        });
        await browser.close();
    
        console.log(`✅ PDF berhasil dibuat di: ${filePath}`);
        return filePath;

};

const safeFilename = (str) => {
    return str.replace(/[\/\\:*?"<>|]/g, "_"); // Ganti karakter aneh dengan "_"
};