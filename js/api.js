// ===== KONFIGURASI API =====
// Ganti URL ini dengan URL Google Apps Script Web App Anda setelah deployment
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby_g3DZ4LRjY0yZv-8El6awdznfkn5edVG4DeUbibCs4zgc1un7nQ2QkkZrDlagGE2K/exec' ;

// ===== FUNGSI API UTAMA =====

/**
 * Fungsi untuk melakukan request ke Google Apps Script dengan fallback JSONP
 * @param {string} url - URL endpoint
 * @param {object} params - Parameter yang akan dikirim
 * @returns {Promise} - Promise dengan response data
 */
async function fetchWithJSONP(url, params = {}) {
    return new Promise((resolve, reject) => {
        // Tambahkan timestamp untuk prevent cache
        params.t = Date.now();
        
        // Build query string
        const queryString = Object.keys(params)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join('&');
        
        const fullUrl = `${url}?${queryString}`;
        
        // Langsung gunakan JSONP untuk Google Apps Script
        fetchWithJSONPFallback(fullUrl, resolve, reject);
    });
}

/**
 * Fallback JSONP implementation
 * @param {string} url - URL dengan query parameters
 * @param {function} resolve - Promise resolve function
 * @param {function} reject - Promise reject function
 */
function fetchWithJSONPFallback(url, resolve, reject) {
    const callbackName = 'jsonp_callback_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    
    // Create script element
    const script = document.createElement('script');
    script.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + callbackName;
    
    // Setup timeout
    const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('Request timeout'));
    }, 15000);
    
    // Cleanup function
    function cleanup() {
        if (script.parentNode) {
            script.parentNode.removeChild(script);
        }
        delete window[callbackName];
        clearTimeout(timeout);
    }
    
    // Setup callback function
    window[callbackName] = function(data) {
        cleanup();
        
        // Log response untuk debugging
        console.log('JSONP Response:', data);
        
        // Handle error response dari Apps Script
        if (data && data.error) {
            reject(new Error(data.error));
        } else {
            resolve(data || {});
        }
    };
    
    // Handle script error
    script.onerror = function() {
        cleanup();
        reject(new Error('Failed to load script'));
    };
    
    // Handle script load (untuk debugging)
    script.onload = function() {
        console.log('JSONP Script loaded:', script.src);
    };
    
    // Add script to document
    document.head.appendChild(script);
}

/**
 * Fungsi untuk POST request (untuk Apps Script yang support POST)
 * @param {string} url - URL endpoint
 * @param {object} data - Data yang akan dikirim
 * @returns {Promise} - Promise dengan response data
 */
async function postWithData(url, data = {}) {
    return new Promise((resolve, reject) => {
        // Untuk Apps Script, kita tetap gunakan GET dengan parameter karena lebih reliable
        const params = {
            ...data,
            method: 'POST',
            t: Date.now()
        };
        
        fetchWithJSONP(url, params)
            .then(resolve)
            .catch(reject);
    });
}

// ===== API WRAPPER FUNGSI =====

/**
 * API untuk autentikasi login
 * @param {string} username - Username admin
 * @param {string} password - Password admin
 * @returns {Promise} - Login response
 */
async function apiLogin(username, password) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'login',
        username: username,
        password: password
    });
}

/**
 * API untuk mendapatkan data pelanggan
 * @param {string} status - Filter status (aktif/nonaktif)
 * @returns {Promise} - Array pelanggan
 */
async function apiGetPelanggan(status = 'aktif') {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getPelanggan',
        status: status
    });
}

/**
 * API untuk menambah pelanggan baru
 * @param {object} pelangganData - Data pelanggan
 * @returns {Promise} - Response status
 */
async function apiAddPelanggan(pelangganData) {
    return postWithData(SCRIPT_URL, {
        action: 'addPelanggan',
        ...pelangganData,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk update data pelanggan
 * @param {string} idPelanggan - ID pelanggan
 * @param {object} pelangganData - Data pelanggan yang diupdate
 * @returns {Promise} - Response status
 */
async function apiUpdatePelanggan(idPelanggan, pelangganData) {
    return postWithData(SCRIPT_URL, {
        action: 'updatePelanggan',
        id_pelanggan: idPelanggan,
        ...pelangganData,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk menonaktifkan pelanggan
 * @param {string} idPelanggan - ID pelanggan
 * @returns {Promise} - Response status
 */
async function apiDeletePelanggan(idPelanggan) {
    return postWithData(SCRIPT_URL, {
        action: 'deletePelanggan',
        id_pelanggan: idPelanggan,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk mendapatkan data tagihan
 * @param {number} bulan - Bulan (1-12)
 * @param {number} tahun - Tahun
 * @param {string} status - Filter status (Lunas/Belum)
 * @returns {Promise} - Array tagihan
 */
async function apiGetTagihan(bulan = null, tahun = null, status = null) {
    const params = {
        action: 'getTagihan'
    };
    
    if (bulan) params.bulan = bulan;
    if (tahun) params.tahun = tahun;
    if (status) params.status = status;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

/**
 * API untuk mendapatkan riwayat tagihan satu pelanggan
 * @param {string} idPelanggan - ID pelanggan
 * @returns {Promise} - Array tagihan pelanggan
 */
async function apiGetTagihanPelanggan(idPelanggan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getTagihanPelanggan',
        id_pelanggan: idPelanggan
    });
}

/**
 * API untuk menambah tagihan baru
 * @param {object} tagihanData - Data tagihan
 * @returns {Promise} - Response status
 */
async function apiAddTagihan(tagihanData) {
    return postWithData(SCRIPT_URL, {
        action: 'addTagihan',
        ...tagihanData,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk update status pembayaran tagihan
 * @param {string} idTagihan - ID tagihan
 * @param {string} status - Status baru (Lunas/Belum)
 * @param {string} tanggalBayar - Tanggal pembayaran
 * @returns {Promise} - Response status
 */
async function apiUpdateStatusBayar(idTagihan, status, tanggalBayar = null) {
    return postWithData(SCRIPT_URL, {
        action: 'updateStatusBayar',
        id_tagihan: idTagihan,
        status: status,
        tanggal_bayar: tanggalBayar,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk mendapatkan meter terakhir pelanggan
 * @param {string} idPelanggan - ID pelanggan
 * @returns {Promise} - Data meter terakhir
 */
async function apiGetMeterTerakhir(idPelanggan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getMeterTerakhir',
        id_pelanggan: idPelanggan
    });
}

/**
 * API untuk mendapatkan pengaturan sistem
 * @returns {Promise} - Object pengaturan
 */
async function apiGetPengaturan() {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getPengaturan'
    });
}

/**
 * API untuk update pengaturan sistem
 * @param {object} pengaturanData - Data pengaturan
 * @returns {Promise} - Response status
 */
async function apiUpdatePengaturan(pengaturanData) {
    return postWithData(SCRIPT_URL, {
        action: 'updatePengaturan',
        ...pengaturanData,
        token: sessionStorage.getItem('token')
    });
}

/**
 * API untuk warga cek tagihan (public endpoint)
 * @param {string} idPelanggan - ID pelanggan
 * @returns {Promise} - Array tagihan pelanggan
 */
async function apiCekTagihanWarga(idPelanggan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'cekTagihanWarga',
        id_pelanggan: idPelanggan
    });
}

/**
 * API untuk search pelanggan berdasarkan nama atau ID
 * @param {string} query - Query pencarian
 * @returns {Promise} - Array pelanggan yang cocok
 */
async function apiSearchPelanggan(query) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'searchPelanggan',
        query: query
    });
}

/**
 * API untuk mendapatkan statistik dashboard
 * @param {number} bulan - Bulan
 * @param {number} tahun - Tahun
 * @returns {Promise} - Object statistik
 */
async function apiGetStatistik(bulan = null, tahun = null) {
    const params = {
        action: 'getStatistik'
    };
    
    if (bulan) params.bulan = bulan;
    if (tahun) params.tahun = tahun;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

/**
 * API untuk export data tagihan ke CSV
 * @param {number} bulan - Bulan
 * @param {number} tahun - Tahun
 * @param {string} status - Filter status
 * @returns {Promise} - CSV data
 */
async function apiExportCSV(bulan = null, tahun = null, status = null) {
    const params = {
        action: 'exportCSV',
        format: 'csv'
    };
    
    if (bulan) params.bulan = bulan;
    if (tahun) params.tahun = tahun;
    if (status) params.status = status;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

// ===== ERROR HANDLING =====

/**
 * Handle API error secara konsisten
 * @param {Error} error - Error object
 * @param {string} context - Context where error occurred
 */
function handleApiError(error, context = 'API Request') {
    console.error(`Error in ${context}:`, error);
    
    let message = 'Terjadi kesalahan yang tidak diketahui';
    
    if (error.message.includes('timeout')) {
        message = 'Koneksi timeout. Periksa koneksi internet Anda.';
    } else if (error.message.includes('Failed to load script')) {
        message = 'Gagal menghubungi server. Pastikan URL Apps Script benar.';
    } else if (error.message.includes('CORS failed')) {
        message = 'Masalah koneksi CORS. Menggunakan fallback JSONP...';
    } else if (error.message.includes('network')) {
        message = 'Masalah koneksi jaringan. Periksa internet Anda.';
    } else {
        message = error.message || message;
    }
    
    // Tampilkan toast error jika fungsi tersedia
    if (typeof showToast === 'function') {
        showToast(message, 'error');
    } else {
        alert(message);
    }
    
    return message;
}

// ===== UTILITY FUNCTIONS =====

/**
 * Cek koneksi API
 * @returns {Promise<boolean>} - True jika connected
 */
async function testApiConnection() {
    try {
        const response = await fetchWithJSONP(SCRIPT_URL, {
            action: 'test'
        });
        return response.success === true;
    } catch (error) {
        console.error('API connection test failed:', error);
        return false;
    }
}

/**
 * Retry failed API request
 * @param {function} apiFunction - API function to retry
 * @param {number} maxRetries - Maximum retry attempts
 * @param {number} delay - Delay between retries (ms)
 * @returns {Promise} - API response
 */
async function retryApiRequest(apiFunction, maxRetries = 3, delay = 1000) {
    let lastError;
    
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await apiFunction();
        } catch (error) {
            lastError = error;
            console.warn(`API request failed, attempt ${i + 1}/${maxRetries}:`, error);
            
            if (i < maxRetries - 1) {
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    throw lastError;
}

// Export untuk digunakan di module lain (jika menggunakan ES6 modules)
// export {
//     fetchWithJSONP,
//     apiLogin,
//     apiGetPelanggan,
//     apiAddPelanggan,
//     // ... fungsi lainnya
// };
