// ===== PRINT DOCUMENT TEMPLATES =====
// Menghasilkan dokumen cetak yang proper (bukan halaman web)

// Konfigurasi default organisasi (dapat dioverride dari pengaturan)
const ORG_DEFAULT = {
    nama: 'PDAM Air Bersih Sumber Agung',
    alamat: 'Jl. Contoh No. 123, RT 001/RW 002, Desa Example',
    no_telp: '0812-3456-7890',
    email: 'support@sumberagung.com'
};

/**
 * Build common document head (header organisasi + style)
 */
function _buildDocHead(title) {
    return `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
        font-family: 'Helvetica Neue', Arial, sans-serif;
        color: #1f2937;
        line-height: 1.5;
        padding: 24px;
        font-size: 12pt;
    }
    .doc-header {
        display: flex;
        align-items: center;
        gap: 16px;
        padding-bottom: 16px;
        border-bottom: 3px double #1e40af;
        margin-bottom: 24px;
    }
    .doc-logo {
        width: 56px; height: 56px;
        background: #1e40af; color: white;
        border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 28px; font-weight: bold;
    }
    .doc-org h1 { font-size: 18pt; color: #1e3a8a; margin-bottom: 2px; }
    .doc-org p { font-size: 10pt; color: #6b7280; }
    .doc-title {
        text-align: center;
        font-size: 16pt;
        font-weight: bold;
        text-decoration: underline;
        margin: 16px 0 20px;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .doc-meta {
        display: flex; justify-content: space-between;
        margin-bottom: 16px;
        font-size: 10pt;
        color: #6b7280;
    }
    table.doc-table {
        width: 100%;
        border-collapse: collapse;
        margin: 12px 0;
        font-size: 10pt;
    }
    table.doc-table th, table.doc-table td {
        border: 1px solid #9ca3af;
        padding: 6px 10px;
        text-align: left;
    }
    table.doc-table thead th {
        background: #1e40af; color: white;
        font-weight: 600;
        text-align: center;
    }
    table.doc-table tbody tr:nth-child(even) { background: #f9fafb; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .text-success { color: #059669; font-weight: 600; }
    .text-warning { color: #d97706; font-weight: 600; }
    .text-danger { color: #dc2626; font-weight: 600; }
    .info-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px 24px;
        margin: 12px 0 20px;
        font-size: 11pt;
    }
    .info-row {
        display: flex; justify-content: space-between;
        padding: 4px 0;
        border-bottom: 1px dotted #d1d5db;
    }
    .info-row strong { color: #111827; }
    .total-box {
        margin-top: 16px;
        padding: 12px 16px;
        background: #eff6ff;
        border: 2px solid #1e40af;
        border-radius: 6px;
    }
    .total-box .info-row { border-bottom: 1px solid #bfdbfe; }
    .total-box .info-row:last-child { border-bottom: none; padding-top: 8px; font-size: 13pt; }
    .signature-area {
        display: flex;
        justify-content: space-between;
        margin-top: 60px;
        font-size: 10pt;
    }
    .signature-block {
        text-align: center;
        width: 200px;
    }
    .signature-line {
        margin-top: 70px;
        border-top: 1px solid #1f2937;
        padding-top: 4px;
        font-weight: 600;
    }
    .doc-footer {
        margin-top: 32px;
        padding-top: 12px;
        border-top: 1px solid #d1d5db;
        text-align: center;
        font-size: 9pt;
        color: #6b7280;
    }
    .badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 9pt;
        font-weight: 600;
    }
    .badge-success { background: #d1fae5; color: #059669; }
    .badge-warning { background: #fef3c7; color: #d97706; }
    @page { size: A4; margin: 1.5cm; }
    @media print {
        body { padding: 0; }
    }

    /* Struk thermal style */
    body.struk {
        max-width: 80mm;
        margin: 0 auto;
        padding: 8px;
        font-family: 'Courier New', monospace;
        font-size: 10pt;
    }
    body.struk .doc-header { display: block; text-align: center; border: none; padding: 0; margin-bottom: 8px; }
    body.struk .doc-logo { display: none; }
    body.struk .doc-org h1 { font-size: 12pt; }
    body.struk .doc-org p { font-size: 8pt; }
    body.struk .doc-title { font-size: 11pt; margin: 8px 0; }
    body.struk hr { border: none; border-top: 1px dashed #000; margin: 6px 0; }
    body.struk .info-row { border: none; padding: 1px 0; font-size: 9pt; }
    body.struk .total-box { background: none; border: none; padding: 4px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; border-radius: 0; }
    body.struk .doc-footer { border-top: 1px dashed #000; font-size: 8pt; }
    body.struk .signature-area { display: none; }
    @media print {
        body.struk { width: 80mm; padding: 0; }
        @page { size: 80mm auto; margin: 4mm; }
    }
</style>
</head>
`;
}

/**
 * Build organisasi header (logo + nama + alamat)
 */
function _buildOrgHeader(org) {
    return `
<div class="doc-header">
    <div class="doc-logo">SA</div>
    <div class="doc-org">
        <h1>${org.nama}</h1>
        <p>${org.alamat}</p>
        ${org.no_telp ? `<p>Telp: ${org.no_telp}${org.email ? ' &nbsp;|&nbsp; Email: ' + org.email : ''}</p>` : ''}
    </div>
</div>
`;
}

/**
 * Open print window dengan content
 */
function _openPrintWindow(html, autoPrint = true) {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) {
        alert('Mohon izinkan pop-up untuk mencetak dokumen');
        return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    if (autoPrint) {
        w.onload = function() {
            setTimeout(() => { w.focus(); w.print(); }, 300);
        };
    }
}

/**
 * Get organisasi info (dari pengaturan kalau ada di localStorage cache, fallback default)
 */
function _getOrg() {
    try {
        const cached = localStorage.getItem('org_info');
        if (cached) {
            const parsed = JSON.parse(cached);
            return { ...ORG_DEFAULT, ...parsed };
        }
    } catch (e) {}
    return ORG_DEFAULT;
}

// ===== TEMPLATE 1: KARTU PELANGGAN (info pelanggan saja) =====
function printKartuPelanggan(pelanggan) {
    const org = _getOrg();
    const tanggalCetak = formatTanggalIndonesia(new Date());
    const html = _buildDocHead('Kartu Pelanggan - ' + pelanggan.id_pelanggan) + `
<body>
${_buildOrgHeader(org)}
<div class="doc-title">Kartu Pelanggan</div>
<div class="doc-meta">
    <span>No. Pelanggan: <strong>${pelanggan.id_pelanggan || '-'}</strong></span>
    <span>Tanggal Cetak: ${tanggalCetak}</span>
</div>
<div class="info-grid">
    <div class="info-row"><span>Nama Lengkap</span><strong>${pelanggan.nama || '-'}</strong></div>
    <div class="info-row"><span>ID Pelanggan</span><strong>${pelanggan.id_pelanggan || '-'}</strong></div>
    <div class="info-row"><span>Alamat</span><strong>${pelanggan.alamat || '-'}</strong></div>
    <div class="info-row"><span>RT/RW</span><strong>${pelanggan.rt || '-'}</strong></div>
    <div class="info-row"><span>No. Meter</span><strong>${pelanggan.no_meter || '-'}</strong></div>
    <div class="info-row"><span>No. HP</span><strong>${pelanggan.no_hp || '-'}</strong></div>
    <div class="info-row"><span>Status</span><strong>${pelanggan.status_aktif || pelanggan.status || '-'}</strong></div>
    <div class="info-row"><span>Tanggal Daftar</span><strong>${pelanggan.tanggal_daftar ? formatTanggalIndonesia(pelanggan.tanggal_daftar) : '-'}</strong></div>
</div>
<div class="signature-area">
    <div class="signature-block">
        <div>Pelanggan,</div>
        <div class="signature-line">( _____________________ )</div>
    </div>
    <div class="signature-block">
        <div>${tanggalCetak}<br>Pengelola,</div>
        <div class="signature-line">( _____________________ )</div>
    </div>
</div>
<div class="doc-footer">
    Dokumen ini dicetak otomatis oleh Sistem Informasi ${org.nama}
</div>
</body></html>`;
    _openPrintWindow(html);
}

// ===== TEMPLATE 2: RIWAYAT TAGIHAN (untuk warga cek tagihan) =====
function printRiwayatPelanggan(pelanggan, riwayatTagihan) {
    const org = _getOrg();
    const tanggalCetak = formatTanggalIndonesia(new Date());
    const totalSemua = riwayatTagihan.reduce((s, t) => s + parseFloat(t.total || 0), 0);
    const totalLunas = riwayatTagihan.filter(t => t.status === 'Lunas').reduce((s, t) => s + parseFloat(t.total || 0), 0);
    const totalBelum = totalSemua - totalLunas;

    const rows = riwayatTagihan.map((t, i) => {
        const periode = `${getNamaBulan(parseInt(t.bulan))} ${t.tahun}`;
        return `
<tr>
    <td class="text-center">${i + 1}</td>
    <td class="text-center">${periode}</td>
    <td class="text-right">${t.pemakaian || 0} m³</td>
    <td class="text-right">${formatRupiah(t.biaya_air)}</td>
    <td class="text-right">${formatRupiah(t.biaya_abonemen)}</td>
    <td class="text-right"><strong>${formatRupiah(t.total)}</strong></td>
    <td class="text-center">
        <span class="badge ${t.status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${t.status || 'Belum'}</span>
    </td>
    <td class="text-center">${t.tanggal_bayar ? formatTanggalIndonesia(t.tanggal_bayar) : '-'}</td>
</tr>`;
    }).join('');

    const html = _buildDocHead('Riwayat Tagihan - ' + pelanggan.id_pelanggan) + `
<body>
${_buildOrgHeader(org)}
<div class="doc-title">Riwayat Tagihan Air</div>
<div class="doc-meta">
    <span>Tanggal Cetak: ${tanggalCetak}</span>
</div>
<div class="info-grid">
    <div class="info-row"><span>ID Pelanggan</span><strong>${pelanggan.id_pelanggan || '-'}</strong></div>
    <div class="info-row"><span>Nama</span><strong>${pelanggan.nama || '-'}</strong></div>
    <div class="info-row"><span>Alamat</span><strong>${pelanggan.alamat || '-'}</strong></div>
    <div class="info-row"><span>No. Meter</span><strong>${pelanggan.no_meter || '-'}</strong></div>
</div>
<table class="doc-table">
    <thead>
        <tr>
            <th>No</th><th>Periode</th><th>Pemakaian</th>
            <th>Biaya Air</th><th>Abonemen</th><th>Total</th>
            <th>Status</th><th>Tgl Bayar</th>
        </tr>
    </thead>
    <tbody>
        ${rows || '<tr><td colspan="8" class="text-center">Belum ada riwayat tagihan</td></tr>'}
    </tbody>
</table>
<div class="total-box">
    <div class="info-row"><span>Total Semua Tagihan</span><strong>${formatRupiah(totalSemua)}</strong></div>
    <div class="info-row"><span>Sudah Dibayar</span><strong class="text-success">${formatRupiah(totalLunas)}</strong></div>
    <div class="info-row"><span>Belum Dibayar</span><strong class="text-warning">${formatRupiah(totalBelum)}</strong></div>
</div>
<div class="doc-footer">
    Dokumen ini dicetak dari Sistem Informasi ${org.nama}<br>
    Bila ada pertanyaan hubungi: ${org.no_telp || '-'}
</div>
</body></html>`;
    _openPrintWindow(html);
}

// ===== TEMPLATE 3: STRUK PEMBAYARAN (thermal/receipt) =====
function printStrukPembayaran(tagihan) {
    const org = _getOrg();
    const tanggalCetak = formatTanggalIndonesia(new Date());
    const periode = `${getNamaBulan(parseInt(tagihan.bulan))} ${tagihan.tahun}`;
    const pemakaian = parseFloat(tagihan.pemakaian) || 0;
    const tarifPerM3 = pemakaian > 0 ? (parseFloat(tagihan.biaya_air) / pemakaian) : 0;
    const isLunas = tagihan.status === 'Lunas';

    const html = _buildDocHead('Struk Pembayaran - ' + (tagihan.id_tagihan || tagihan.id_pelanggan)) + `
<body class="struk">
${_buildOrgHeader(org)}
<div class="doc-title">Struk Pembayaran</div>
<hr>
<div class="info-row"><span>No. Trans:</span><span>${tagihan.id_tagihan || '-'}</span></div>
<div class="info-row"><span>Tgl Cetak:</span><span>${tanggalCetak}</span></div>
<hr>
<div class="info-row"><span>ID Pel.:</span><strong>${tagihan.id_pelanggan || '-'}</strong></div>
<div class="info-row"><span>Nama:</span><strong>${tagihan.nama_pelanggan || '-'}</strong></div>
<div class="info-row"><span>Periode:</span><strong>${periode}</strong></div>
<div class="info-row"><span>Status:</span><strong class="${isLunas ? 'text-success' : 'text-warning'}">${isLunas ? 'LUNAS' : 'BELUM LUNAS'}</strong></div>
${tagihan.tanggal_bayar ? `<div class="info-row"><span>Tgl Bayar:</span><span>${formatTanggalIndonesia(tagihan.tanggal_bayar)}</span></div>` : ''}
<hr>
<div style="font-weight: bold; margin: 4px 0;">RINCIAN PEMAKAIAN</div>
<div class="info-row"><span>Meter Lalu:</span><span>${tagihan.meter_lalu || 0} m³</span></div>
<div class="info-row"><span>Meter Ini:</span><span>${tagihan.meter_ini || 0} m³</span></div>
<div class="info-row"><span>Pemakaian:</span><strong>${pemakaian} m³</strong></div>
<hr>
<div style="font-weight: bold; margin: 4px 0;">RINCIAN BIAYA</div>
<div class="info-row"><span>${pemakaian} m³ × ${formatRupiah(tarifPerM3, false)}</span><span>${formatRupiah(tagihan.biaya_air)}</span></div>
<div class="info-row"><span>Abonemen:</span><span>${formatRupiah(tagihan.biaya_abonemen)}</span></div>
<div class="total-box">
    <div class="info-row"><span><strong>TOTAL:</strong></span><strong>${formatRupiah(tagihan.total)}</strong></div>
</div>
<hr>
<div class="info-row"><span>Petugas:</span><span>${tagihan.dicatat_oleh || '-'}</span></div>
<div class="doc-footer">
    Terima kasih atas pembayaran Anda<br>
    Simpan struk ini sebagai bukti pembayaran<br>
    -- ${org.nama} --
</div>
</body></html>`;
    _openPrintWindow(html);
}

// ===== TEMPLATE 4: REKAP / LAPORAN TAGIHAN =====
function printRekapTagihan(tagihanList, filter = {}) {
    const org = _getOrg();
    const tanggalCetak = formatTanggalIndonesia(new Date());
    const sorted = [...tagihanList].sort((a, b) => {
        if (b.tahun !== a.tahun) return b.tahun - a.tahun;
        return b.bulan - a.bulan;
    });

    const totalSemua = sorted.reduce((s, t) => s + parseFloat(t.total || 0), 0);
    const totalLunas = sorted.filter(t => t.status === 'Lunas').reduce((s, t) => s + parseFloat(t.total || 0), 0);
    const totalBelum = totalSemua - totalLunas;
    const lunasCount = sorted.filter(t => t.status === 'Lunas').length;

    const filterLabel = [];
    if (filter.bulan) filterLabel.push(`Bulan: ${getNamaBulan(parseInt(filter.bulan))}`);
    if (filter.tahun) filterLabel.push(`Tahun: ${filter.tahun}`);
    if (filter.status) filterLabel.push(`Status: ${filter.status}`);
    const filterText = filterLabel.length ? filterLabel.join(' • ') : 'Semua Periode';

    const rows = sorted.map((t, i) => {
        const periode = `${getNamaBulan(parseInt(t.bulan))} ${t.tahun}`;
        return `
<tr>
    <td class="text-center">${i + 1}</td>
    <td class="text-center">${t.id_pelanggan || '-'}</td>
    <td>${t.nama_pelanggan || '-'}</td>
    <td class="text-center">${periode}</td>
    <td class="text-right">${t.pemakaian || 0}</td>
    <td class="text-right">${formatRupiah(t.total)}</td>
    <td class="text-center">
        <span class="badge ${t.status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${t.status || 'Belum'}</span>
    </td>
    <td class="text-center">${t.tanggal_bayar ? formatTanggalIndonesia(t.tanggal_bayar) : '-'}</td>
</tr>`;
    }).join('');

    const html = _buildDocHead('Laporan Tagihan') + `
<body>
${_buildOrgHeader(org)}
<div class="doc-title">Laporan Rekap Tagihan</div>
<div class="doc-meta">
    <span>Filter: <strong>${filterText}</strong></span>
    <span>Tanggal Cetak: ${tanggalCetak}</span>
</div>
<table class="doc-table">
    <thead>
        <tr>
            <th>No</th><th>ID</th><th>Nama</th><th>Periode</th>
            <th>Pemakaian (m³)</th><th>Total</th>
            <th>Status</th><th>Tgl Bayar</th>
        </tr>
    </thead>
    <tbody>
        ${rows || '<tr><td colspan="8" class="text-center">Tidak ada data</td></tr>'}
    </tbody>
</table>
<div class="total-box">
    <div class="info-row"><span>Jumlah Tagihan</span><strong>${sorted.length} (${lunasCount} Lunas / ${sorted.length - lunasCount} Belum)</strong></div>
    <div class="info-row"><span>Total Sudah Dibayar</span><strong class="text-success">${formatRupiah(totalLunas)}</strong></div>
    <div class="info-row"><span>Total Belum Dibayar</span><strong class="text-warning">${formatRupiah(totalBelum)}</strong></div>
    <div class="info-row"><span><strong>TOTAL KESELURUHAN</strong></span><strong>${formatRupiah(totalSemua)}</strong></div>
</div>
<div class="signature-area">
    <div class="signature-block"></div>
    <div class="signature-block">
        <div>${tanggalCetak}<br>Mengetahui,</div>
        <div class="signature-line">( _____________________ )</div>
    </div>
</div>
<div class="doc-footer">
    Dokumen ini dicetak otomatis oleh Sistem Informasi ${org.nama}
</div>
</body></html>`;
    _openPrintWindow(html);
}

// ===== TEMPLATE 5: DAFTAR PELANGGAN =====
function printDaftarPelanggan(pelangganList) {
    const org = _getOrg();
    const tanggalCetak = formatTanggalIndonesia(new Date());

    const rows = pelangganList.map((p, i) => `
<tr>
    <td class="text-center">${i + 1}</td>
    <td class="text-center">${p.id_pelanggan || '-'}</td>
    <td>${p.nama || '-'}</td>
    <td>${p.alamat || '-'}</td>
    <td class="text-center">${p.rt || '-'}</td>
    <td class="text-center">${p.no_meter || '-'}</td>
    <td>${p.no_hp || '-'}</td>
    <td class="text-center">
        <span class="badge ${p.status_aktif === 'Aktif' ? 'badge-success' : 'badge-warning'}">${p.status_aktif || '-'}</span>
    </td>
</tr>`).join('');

    const html = _buildDocHead('Daftar Pelanggan') + `
<body>
${_buildOrgHeader(org)}
<div class="doc-title">Daftar Pelanggan</div>
<div class="doc-meta">
    <span>Total: <strong>${pelangganList.length} pelanggan</strong></span>
    <span>Tanggal Cetak: ${tanggalCetak}</span>
</div>
<table class="doc-table">
    <thead>
        <tr>
            <th>No</th><th>ID</th><th>Nama</th><th>Alamat</th>
            <th>RT</th><th>No. Meter</th><th>No. HP</th><th>Status</th>
        </tr>
    </thead>
    <tbody>
        ${rows || '<tr><td colspan="8" class="text-center">Tidak ada data</td></tr>'}
    </tbody>
</table>
<div class="signature-area">
    <div class="signature-block"></div>
    <div class="signature-block">
        <div>${tanggalCetak}<br>Mengetahui,</div>
        <div class="signature-line">( _____________________ )</div>
    </div>
</div>
<div class="doc-footer">
    Dokumen ini dicetak otomatis oleh Sistem Informasi ${org.nama}
</div>
</body></html>`;
    _openPrintWindow(html);
}
