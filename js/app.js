// ===== UTILITY FUNCTIONS & HELPER =====

/**
 * Format angka ke format Rupiah
 * @param {number} amount - Jumlah uang
 * @param {boolean} withSymbol - Tampilkan simbol Rp
 * @returns {string} - Format Rupiah
 */
function formatRupiah(amount, withSymbol = true) {
    if (amount === null || amount === undefined || isNaN(amount)) {
        return withSymbol ? 'Rp 0' : '0';
    }
    
    const num = parseFloat(amount);
    const formatted = num.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
    
    return withSymbol ? `Rp ${formatted}` : formatted;
}

/**
 * Parse Rupiah string ke number
 * @param {string} rupiahString - String Rupiah
 * @returns {number} - Angka
 */
function parseRupiah(rupiahString) {
    if (!rupiahString) return 0;
    
    const clean = rupiahString.toString()
        .replace(/[^\d]/g, '');
    
    return parseInt(clean) || 0;
}

/**
 * Format tanggal ke format Indonesia
 * @param {Date|string} date - Tanggal
 * @param {boolean} withTime - Tampilkan waktu
 * @returns {string} - Format tanggal Indonesia
 */
function formatTanggalIndonesia(date, withTime = false) {
    if (!date) return '-';
    
    const tanggal = new Date(date);
    if (isNaN(tanggal.getTime())) return '-';
    
    const options = {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    };
    
    if (withTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
    }
    
    return tanggal.toLocaleDateString('id-ID', options);
}

/**
 * Format tanggal ke ISO string untuk API
 * @param {Date} date - Tanggal
 * @returns {string} - Format YYYY-MM-DD
 */
function formatTanggalISO(date) {
    if (!date) return '';
    
    const tanggal = new Date(date);
    if (isNaN(tanggal.getTime())) return '';
    
    const tahun = tanggal.getFullYear();
    const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
    const hari = String(tanggal.getDate()).padStart(2, '0');
    
    return `${tahun}-${bulan}-${hari}`;
}

/**
 * Dapatkan nama bulan dalam Bahasa Indonesia
 * @param {number} bulan - Nomor bulan (1-12)
 * @returns {string} - Nama bulan
 */
function getNamaBulan(bulan) {
    const namaBulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    return namaBulan[bulan - 1] || '-';
}

/**
 * Generate ID Pelanggan otomatis
 * @param {number} lastNumber - Nomor terakhir
 * @returns {string} - ID Pelanggan format SA-XXX
 */
function generateIdPelanggan(lastNumber = 0) {
    const nextNumber = lastNumber + 1;
    return `SA-${String(nextNumber).padStart(3, '0')}`;
}

/**
 * Generate UUID untuk token
 * @returns {string} - UUID string
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Toast notification
 * @param {string} message - Pesan
 * @param {string} type - Tipe (success, error, warning, info)
 * @param {number} duration - Durasi dalam ms
 */
function showToast(message, type = 'info', duration = 3000) {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-message">${message}</span>`;
    
    // Add to document
    document.body.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/**
 * Show confirmation dialog
 * @param {string} message - Pesan konfirmasi
 * @param {string} title - Judul dialog
 * @returns {Promise<boolean>} - True jika user konfirmasi
 */
function showConfirm(message, title = 'Konfirmasi') {
    return new Promise((resolve) => {
        // Remove existing modal
        const existingModal = document.querySelector('.confirm-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal confirm-modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" data-action="cancel">Batal</button>
                    <button class="btn btn-primary" data-action="confirm">Ya, Lanjutkan</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle events
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('[data-action="cancel"]');
        const confirmBtn = modal.querySelector('[data-action="confirm"]');
        
        function cleanup() {
            modal.remove();
        }
        
        closeBtn.addEventListener('click', () => {
            cleanup();
            resolve(false);
        });
        
        cancelBtn.addEventListener('click', () => {
            cleanup();
            resolve(false);
        });
        
        confirmBtn.addEventListener('click', () => {
            cleanup();
            resolve(true);
        });
        
        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                cleanup();
                resolve(false);
            }
        });
        
        // Close on ESC key
        function handleEsc(e) {
            if (e.key === 'Escape') {
                cleanup();
                resolve(false);
                document.removeEventListener('keydown', handleEsc);
            }
        }
        document.addEventListener('keydown', handleEsc);
    });
}

/**
 * Show loading spinner
 * @param {string} message - Pesan loading
 * @returns {HTMLElement} - Loading element
 */
function showLoading(message = 'Memuat...') {
    // Remove existing loading
    const existingLoading = document.querySelector('.loading-overlay');
    if (existingLoading) {
        existingLoading.remove();
    }
    
    const loading = document.createElement('div');
    loading.className = 'loading-overlay';
    loading.innerHTML = `
        <div class="loading-content">
            <div class="spinner"></div>
            <p>${message}</p>
        </div>
    `;
    
    document.body.appendChild(loading);
    
    return loading;
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    const loading = document.querySelector('.loading-overlay');
    if (loading) {
        loading.remove();
    }
}

/**
 * Setup auto-format untuk input Rupiah
 * @param {string|HTMLElement} input - Input element atau selector
 */
function setupRupiahInput(input) {
    const element = typeof input === 'string' ? document.querySelector(input) : input;
    if (!element) return;
    
    element.addEventListener('input', function(e) {
        let value = e.target.value.replace(/[^\d]/g, '');
        if (value) {
            e.target.value = formatRupiah(value, false);
        }
    });
    
    element.addEventListener('blur', function(e) {
        let value = e.target.value.replace(/[^\d]/g, '');
        if (value) {
            e.target.value = formatRupiah(value, false);
        }
    });
    
    element.addEventListener('focus', function(e) {
        e.target.select();
    });
}

/**
 * Setup search functionality untuk tabel
 * @param {string} inputSelector - Selector input search
 * @param {string} tableSelector - Selector tabel
 * @param {number} columnIndex - Kolom yang dicari (0 = semua kolom)
 */
function setupTableSearch(inputSelector, tableSelector, columnIndex = null) {
    const searchInput = document.querySelector(inputSelector);
    const table = document.querySelector(tableSelector);
    
    if (!searchInput || !table) return;
    
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const rows = table.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            if (columnIndex !== null) {
                // Search di kolom spesifik
                const cell = row.cells[columnIndex];
                const text = cell ? cell.textContent.toLowerCase() : '';
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            } else {
                // Search di semua kolom
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            }
        });
        
        // Update info hasil pencarian
        updateSearchInfo(rows, searchTerm);
    });
}

/**
 * Update info hasil pencarian
 * @param {NodeList} rows - Baris tabel
 * @param {string} searchTerm - Kata kunci pencarian
 */
function updateSearchInfo(rows, searchTerm) {
    const infoElement = document.querySelector('.search-info');
    if (!infoElement) return;
    
    const visibleRows = Array.from(rows).filter(row => row.style.display !== 'none');
    const totalRows = rows.length;
    
    if (searchTerm) {
        infoElement.textContent = `Menampilkan ${visibleRows.length} dari ${totalRows} hasil`;
    } else {
        infoElement.textContent = `Total ${totalRows} data`;
    }
}

/**
 * Setup sorting untuk tabel
 * @param {string} tableSelector - Selector tabel
 */
function setupTableSort(tableSelector) {
    const table = document.querySelector(tableSelector);
    if (!table) return;
    
    const headers = table.querySelectorAll('th[data-sortable]');
    
    headers.forEach((header, index) => {
        header.style.cursor = 'pointer';
        header.addEventListener('click', () => {
            sortTable(table, index);
        });
    });
}

/**
 * Sort tabel
 * @param {HTMLElement} table - Tabel element
 * @param {number} columnIndex - Indeks kolom
 */
function sortTable(table, columnIndex) {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    // Toggle sort direction
    const currentDirection = table.dataset.sortDirection || 'asc';
    const newDirection = currentDirection === 'asc' ? 'desc' : 'asc';
    table.dataset.sortDirection = newDirection;
    
    // Sort rows
    rows.sort((a, b) => {
        const aValue = a.cells[columnIndex].textContent.trim();
        const bValue = b.cells[columnIndex].textContent.trim();
        
        // Try to parse as number
        const aNum = parseFloat(aValue.replace(/[^\d.-]/g, ''));
        const bNum = parseFloat(bValue.replace(/[^\d.-]/g, ''));
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return newDirection === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // Sort as string
        return newDirection === 'asc' 
            ? aValue.localeCompare(bValue, 'id-ID')
            : bValue.localeCompare(aValue, 'id-ID');
    });
    
    // Re-append sorted rows
    rows.forEach(row => tbody.appendChild(row));
    
    // Update header indicators
    const headers = table.querySelectorAll('th[data-sortable]');
    headers.forEach((header, index) => {
        const indicator = header.querySelector('.sort-indicator');
        if (indicator) indicator.remove();
        
        if (index === columnIndex) {
            const newIndicator = document.createElement('span');
            newIndicator.className = 'sort-indicator';
            newIndicator.textContent = newDirection === 'asc' ? ' ↑' : ' ↓';
            header.appendChild(newIndicator);
        }
    });
}

/**
 * Export tabel ke CSV
 * @param {string} tableSelector - Selector tabel
 * @param {string} filename - Nama file
 */
function exportTableToCSV(tableSelector, filename = 'export.csv') {
    const table = document.querySelector(tableSelector);
    if (!table) return;
    
    const rows = table.querySelectorAll('tr');
    let csv = [];
    
    rows.forEach(row => {
        const rowData = [];
        const cells = row.querySelectorAll('th, td');
        
        cells.forEach(cell => {
            let text = cell.textContent.trim();
            
            // Escape quotes and wrap in quotes if contains comma
            if (text.includes(',') || text.includes('"') || text.includes('\n')) {
                text = `"${text.replace(/"/g, '""')}"`;
            }
            
            rowData.push(text);
        });
        
        csv.push(rowData.join(','));
    });
    
    // Download CSV
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('File CSV berhasil diunduh!', 'success');
}

/**
 * Print halaman atau element tertentu
 * @param {string} elementSelector - Selector element yang akan dicetak
 */
function printElement(elementSelector = 'body') {
    const element = document.querySelector(elementSelector);
    if (!element) return;
    
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Print - Air Bersih Sumber Agung</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; font-weight: bold; }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                .header { text-align: center; margin-bottom: 30px; }
                .footer { margin-top: 30px; text-align: center; font-size: 12px; }
                @media print {
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            ${element.innerHTML}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load, then print
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

/**
 * Debounce function untuk limit API calls
 * @param {function} func - Function yang akan di-debounce
 * @param {number} wait - Delay in ms
 * @returns {function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function untuk limit event calls
 * @param {function} func - Function yang akan di-throttle
 * @param {number} limit - Limit in ms
 * @returns {function} - Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Copy text to clipboard
 * @param {string} text - Text yang akan dicopy
 * @returns {Promise<boolean>} - True jika berhasil
 */
async function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback untuk browser lama
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            const result = document.execCommand('copy');
            textArea.remove();
            return result;
        }
    } catch (error) {
        console.error('Copy to clipboard failed:', error);
        return false;
    }
}

/**
 * Initialize semua utility functions saat DOM loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    // Setup auto-format untuk semua input dengan class .rupiah-input
    document.querySelectorAll('.rupiah-input').forEach(input => {
        setupRupiahInput(input);
    });
    
    // Setup search untuk tabel dengan class .searchable-table
    document.querySelectorAll('.searchable-table').forEach(table => {
        const searchInput = table.parentElement.querySelector('.search-input');
        if (searchInput) {
            setupTableSearch(`#${searchInput.id}`, `#${table.id}`);
        }
        setupTableSort(`#${table.id}`);
    });
    
    // Setup print buttons
    document.querySelectorAll('.btn-print').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target || 'body';
            printElement(target);
        });
    });
    
    // Setup export buttons
    document.querySelectorAll('.btn-export-csv').forEach(btn => {
        btn.addEventListener('click', () => {
            const tableSelector = btn.dataset.table || '.data-table';
            const filename = btn.dataset.filename || 'export.csv';
            exportTableToCSV(tableSelector, filename);
        });
    });
});

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showToast('Terjadi kesalahan yang tidak diketahui', 'error');
});

// Global unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('Terjadi kesalahan pada proses async', 'error');
});

// Export untuk module system
// export {
//     formatRupiah,
//     formatTanggalIndonesia,
//     showToast,
//     showConfirm,
//     // ... fungsi lainnya
// };
