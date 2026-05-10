// ===== KONFIGURASI API =====
// Ganti URL ini dengan URL Google Apps Script Web App Anda setelah deployment
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby_g3DZ4LRjY0yZv-8El6awdznfkn5edVG4DeUbibCs4zgc1un7nQ2QkkZrDlagGE2K/exec';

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
        
        // Debug: log URL panjang dan action
        console.log('[API] →', params.action, 'URL length:', fullUrl.length);
        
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
    script.onerror = function(e) {
        cleanup();
        console.error('[API] Failed URL:', script.src);
        reject(new Error('Failed to load script. Cek URL di console & coba buka URL itu di tab baru untuk lihat error backend.'));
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
 * @param {string} id - ID pelanggan (opsional)
 * @returns {Promise} - Data pelanggan
 */
async function apiGetPelanggan(id = null) {
    const params = { action: 'getPelanggan' };
    if (id) params.id = id;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

/**
 * API untuk menambah pelanggan baru
 * @param {object} pelanggan - Data pelanggan
 * @returns {Promise} - Response
 */
async function apiAddPelanggan(pelanggan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'addPelanggan',
        ...pelanggan,
        token: localStorage.getItem('token') || ''
    });
}

/**
 * API untuk mengupdate data pelanggan
 * @param {string} id - ID pelanggan
 * @param {object} data - Data yang akan diupdate
 * @returns {Promise} - Response
 */
async function apiUpdatePelanggan(id, data) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'updatePelanggan',
        id_pelanggan: id,
        ...data,
        token: localStorage.getItem('token') || ''
    });
}

/**
 * API untuk menghapus pelanggan
 * @param {string} id - ID pelanggan
 * @returns {Promise} - Response
 */
async function apiDeletePelanggan(id) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'deletePelanggan',
        id_pelanggan: id,
        token: localStorage.getItem('token') || ''
    });
}

/**
 * API untuk mencari pelanggan
 * @param {string} query - Query pencarian (nama atau ID)
 * @returns {Promise} - Hasil pencarian
 */
async function apiSearchPelanggan(query) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'searchPelanggan',
        query: query
    });
}

/**
 * API untuk mendapatkan data tagihan
 * @param {string} id - ID tagihan (opsional)
 * @param {string} idPelanggan - ID pelanggan (opsional)
 * @returns {Promise} - Data tagihan
 */
async function apiGetTagihan(id = null, idPelanggan = null) {
    const params = { action: 'getTagihan' };
    if (id) params.id = id;
    if (idPelanggan) params.id_pelanggan = idPelanggan;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

/**
 * API untuk menambah tagihan baru
 * @param {object} tagihan - Data tagihan
 * @returns {Promise} - Response
 */
async function apiAddTagihan(tagihan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'addTagihan',
        ...tagihan,
        token: localStorage.getItem('token') || ''
    });
}

/**
 * API untuk mengupdate data tagihan
 * @param {string} id - ID tagihan
 * @param {object} data - Data yang akan diupdate
 * @returns {Promise} - Response
 */
async function apiUpdateTagihan(id, data) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'updateTagihan',
        id: id,
        ...data
    });
}

/**
 * API untuk menghapus tagihan
 * @param {string} id - ID tagihan
 * @returns {Promise} - Response
 */
async function apiDeleteTagihan(id) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'deleteTagihan',
        id: id
    });
}

/**
 * API untuk cek tagihan warga
 * @param {string} idPelanggan - ID pelanggan
 * @returns {Promise} - Data tagihan warga
 */
async function apiCekTagihanWarga(idPelanggan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'cekTagihanWarga',
        id_pelanggan: idPelanggan
    });
}

/**
 * API untuk mendapatkan pengaturan sistem
 * @returns {Promise} - Data pengaturan
 */
async function apiGetPengaturan() {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getPengaturan'
    });
}

/**
 * API untuk mengupdate pengaturan sistem
 * @param {object} pengaturan - Data pengaturan
 * @returns {Promise} - Response
 */
async function apiUpdatePengaturan(pengaturan) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'updatePengaturan',
        ...pengaturan,
        token: localStorage.getItem('token') || ''
    });
}

/**
 * API untuk mendapatkan data admin
 * @returns {Promise} - Data admin
 */
async function apiGetAdmin() {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'getAdmin'
    });
}

/**
 * API untuk menambah admin baru
 * @param {object} admin - Data admin
 * @returns {Promise} - Response
 */
async function apiAddAdmin(admin) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'addAdmin',
        ...admin
    });
}

/**
 * API untuk mengupdate data admin
 * @param {string} username - Username admin
 * @param {object} data - Data yang akan diupdate
 * @returns {Promise} - Response
 */
async function apiUpdateAdmin(username, data) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'updateAdmin',
        username: username,
        ...data
    });
}

/**
 * API untuk menghapus admin
 * @param {string} username - Username admin
 * @returns {Promise} - Response
 */
async function apiDeleteAdmin(username) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'deleteAdmin',
        username: username
    });
}

/**
 * API untuk mendapatkan laporan statistik
 * @param {string} periode - Periode laporan (bulan, tahun)
 * @returns {Promise} - Data statistik
 */
async function apiGetLaporan(periode = null) {
    const params = { action: 'getLaporan' };
    if (periode) params.periode = periode;
    
    return fetchWithJSONP(SCRIPT_URL, params);
}

/**
 * API untuk export data
 * @param {string} type - Tipe data (pelanggan, tagihan, laporan)
 * @param {object} filter - Filter data
 * @returns {Promise} - Data export
 */
async function apiExportData(type, filter = {}) {
    return fetchWithJSONP(SCRIPT_URL, {
        action: 'exportData',
        type: type,
        ...filter
    });
}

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
