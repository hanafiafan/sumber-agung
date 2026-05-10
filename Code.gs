// ===== GOOGLE APPS SCRIPT - BACKEND API =====
// File ini untuk di-copy paste ke Google Apps Script Editor
// Extensions → Apps Script → Paste kode ini → Deploy → Web App

// Global variables
const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const SHEET_NAMES = {
  PELANGGAN: 'PELANGGAN',
  TAGIHAN: 'TAGIHAN',
  PENGATURAN: 'PENGATURAN',
  ADMIN: 'ADMIN'
};

// ===== MAIN HANDLER =====
function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  try {
    const action = e.parameter.action || '';
    
    // Log request untuk debugging
    Logger.log('Action: ' + action);
    Logger.log('Parameters: ' + JSON.stringify(e.parameter));
    
    let result;
    
    switch(action) {
      // Auth endpoints
      case 'login':
        result = login(e.parameter.username, e.parameter.password);
        break;
        
      case 'validateToken':
        result = validateToken(e.parameter.token);
        break;
        
      case 'changePassword':
        result = changePassword(e.parameter.username, e.parameter.current_password, e.parameter.new_password);
        break;
        
      // Pelanggan endpoints
      case 'getPelanggan':
        result = getPelanggan(e.parameter.status);
        break;
        
      case 'addPelanggan':
        result = addPelanggan(e.parameter, e.parameter.token);
        break;
        
      case 'updatePelanggan':
        result = updatePelanggan(e.parameter.id_pelanggan, e.parameter, e.parameter.token);
        break;
        
      case 'deletePelanggan':
        result = deletePelanggan(e.parameter.id_pelanggan, e.parameter.token);
        break;
        
      case 'searchPelanggan':
        result = searchPelanggan(e.parameter.query);
        break;
        
      // Tagihan endpoints
      case 'getTagihan':
        result = getTagihan(e.parameter.bulan, e.parameter.tahun, e.parameter.status);
        break;
        
      case 'getTagihanPelanggan':
        result = getTagihanPelanggan(e.parameter.id_pelanggan);
        break;
        
      case 'addTagihan':
        result = addTagihan(e.parameter, e.parameter.token);
        break;
        
      case 'updateStatusBayar':
        result = updateStatusBayar(e.parameter.id_tagihan, e.parameter.status, e.parameter.tanggal_bayar, e.parameter.token);
        break;
        
      case 'getMeterTerakhir':
        result = getMeterTerakhir(e.parameter.id_pelanggan);
        break;
        
      case 'cekTagihanWarga':
        result = cekTagihanWarga(e.parameter.id_pelanggan);
        break;
        
      // Pengaturan endpoints
      case 'getPengaturan':
        result = getPengaturan();
        break;
        
      case 'updatePengaturan':
        result = updatePengaturan(e.parameter, e.parameter.token);
        break;
        
      // Akun management
      case 'getAkun':
        result = getAkun(e.parameter.token);
        break;
        
      case 'addAkun':
        result = addAkun(e.parameter, e.parameter.token);
        break;
        
      case 'updateAkun':
        result = updateAkun(e.parameter.username, e.parameter, e.parameter.token);
        break;
        
      // Utility endpoints
      case 'getStatistik':
        result = getStatistik(e.parameter.bulan, e.parameter.tahun);
        break;
        
      case 'exportCSV':
        result = exportCSV(e.parameter.bulan, e.parameter.tahun, e.parameter.status);
        break;
        
      case 'test':
        result = { success: true, message: 'API is working' };
        break;
        
      default:
        result = { success: false, message: 'Action not found: ' + action };
    }
    
    // Handle JSONP callback
    const callback = e.parameter.callback;
    if (callback) {
      return ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch(error) {
    Logger.log('Error in handleRequest: ' + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Server error: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ===== AUTH FUNCTIONS =====
function login(username, password) {
  try {
    if (!username || !password) {
      return { success: false, message: 'Username dan password harus diisi' };
    }
    
    const adminSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const data = adminSheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === username && data[i][1] === hashPassword(password)) {
        // Generate token
        const token = generateUUID();
        const namaPetugas = data[i][2] || username;
        const level = data[i][3] || 'admin';
        
        // Update last token
        adminSheet.getRange(i + 1, 5).setValue(token);
        adminSheet.getRange(i + 1, 6).setValue(new Date());
        
        return {
          success: true,
          token: token,
          nama_petugas: namaPetugas,
          level: level,
          message: 'Login berhasil'
        };
      }
    }
    
    return { success: false, message: 'Username atau password salah' };
    
  } catch(error) {
    Logger.log('Login error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat login' };
  }
}

function validateToken(token) {
  try {
    if (!token) {
      return { valid: false, message: 'Token tidak ada' };
    }
    
    const adminSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const data = adminSheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][4] === token) {
        const lastLogin = data[i][5];
        const now = new Date();
        const diffHours = (now - lastLogin) / (1000 * 60 * 60);
        
        // Token valid for 24 hours
        if (diffHours < 24) {
          return { valid: true, message: 'Token valid' };
        }
      }
    }
    
    return { valid: false, message: 'Token tidak valid atau expired' };
    
  } catch(error) {
    Logger.log('Validate token error: ' + error.toString());
    return { valid: false, message: 'Terjadi kesalahan' };
  }
}

function changePassword(username, currentPassword, newPassword) {
  try {
    if (!username || !currentPassword || !newPassword) {
      return { success: false, message: 'Semua field harus diisi' };
    }
    
    if (newPassword.length < 6) {
      return { success: false, message: 'Password minimal 6 karakter' };
    }
    
    const adminSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const data = adminSheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === username && data[i][1] === hashPassword(currentPassword)) {
        // Update password
        adminSheet.getRange(i + 1, 2).setValue(hashPassword(newPassword));
        
        return { success: true, message: 'Password berhasil diubah' };
      }
    }
    
    return { success: false, message: 'Password saat ini salah' };
    
  } catch(error) {
    Logger.log('Change password error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat mengubah password' };
  }
}

// ===== PELANGGAN FUNCTIONS =====
function getPelanggan(status = 'aktif') {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PELANGGAN);
    const data = sheet.getDataRange().getValues();
    
    let result = [];
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i].length > 0 && data[i][0]) {
        const pelanggan = {
          id_pelanggan: data[i][0] || '',
          nama: data[i][1] || '',
          alamat: data[i][2] || '',
          rt: data[i][3] || '',
          no_meter: data[i][4] || '',
          no_hp: data[i][5] || '',
          tanggal_daftar: data[i][6] ? formatDate(data[i][6]) : '',
          status_aktif: data[i][7] || 'Aktif'
        };
        
        if (!status || pelanggan.status_aktif.toLowerCase() === status.toLowerCase()) {
          result.push(pelanggan);
        }
      }
    }
    
    return result;
    
  } catch(error) {
    Logger.log('Get pelanggan error: ' + error.toString());
    return [];
  }
}

function addPelanggan(data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const required = ['nama', 'alamat', 'no_meter'];
    for (let field of required) {
      if (!data[field]) {
        return { success: false, message: field + ' harus diisi' };
      }
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PELANGGAN);
    const lastRow = sheet.getLastRow();
    const lastId = lastRow > 1 ? parseInt(sheet.getRange(lastRow, 1).getValue().replace('SA-', '')) || 0 : 0;
    
    const newId = 'SA-' + String(lastId + 1).padStart(3, '0');
    
    const newRow = [
      newId,
      data.nama,
      data.alamat,
      data.rt || '',
      data.no_meter,
      data.no_hp || '',
      new Date(),
      data.status_aktif || 'Aktif'
    ];
    
    sheet.appendRow(newRow);
    
    return { success: true, message: 'Pelanggan berhasil ditambahkan', id_pelanggan: newId };
    
  } catch(error) {
    Logger.log('Add pelanggan error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat menambah pelanggan' };
  }
}

function updatePelanggan(idPelanggan, data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PELANGGAN);
    const sheetData = sheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === idPelanggan) {
        // Update fields
        if (data.nama !== undefined) sheet.getRange(i + 1, 2).setValue(data.nama);
        if (data.alamat !== undefined) sheet.getRange(i + 1, 3).setValue(data.alamat);
        if (data.rt !== undefined) sheet.getRange(i + 1, 4).setValue(data.rt);
        if (data.no_meter !== undefined) sheet.getRange(i + 1, 5).setValue(data.no_meter);
        if (data.no_hp !== undefined) sheet.getRange(i + 1, 6).setValue(data.no_hp);
        if (data.status_aktif !== undefined) sheet.getRange(i + 1, 8).setValue(data.status_aktif);
        
        return { success: true, message: 'Pelanggan berhasil diupdate' };
      }
    }
    
    return { success: false, message: 'Pelanggan tidak ditemukan' };
    
  } catch(error) {
    Logger.log('Update pelanggan error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat update pelanggan' };
  }
}

function deletePelanggan(idPelanggan, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    return updatePelanggan(idPelanggan, { status_aktif: 'Nonaktif' }, token);
    
  } catch(error) {
    Logger.log('Delete pelanggan error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat menonaktifkan pelanggan' };
  }
}

function searchPelanggan(query) {
  try {
    if (!query) {
      return [];
    }
    
    const pelanggan = getPelanggan();
    const lowerQuery = query.toLowerCase();
    
    return pelanggan.filter(p => 
      p.id_pelanggan.toLowerCase().includes(lowerQuery) ||
      p.nama.toLowerCase().includes(lowerQuery)
    );
    
  } catch(error) {
    Logger.log('Search pelanggan error: ' + error.toString());
    return [];
  }
}

// ===== TAGIHAN FUNCTIONS =====
function getTagihan(bulan, tahun, status) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAGIHAN);
    const data = sheet.getDataRange().getValues();
    
    let result = [];
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i].length > 0 && data[i][0]) {
        const tagihan = {
          id_tagihan: data[i][0] || '',
          id_pelanggan: data[i][1] || '',
          nama_pelanggan: data[i][2] || '',
          bulan: data[i][3] || '',
          tahun: data[i][4] || '',
          meter_lalu: data[i][5] || 0,
          meter_ini: data[i][6] || 0,
          pemakaian: data[i][7] || 0,
          biaya_air: data[i][8] || 0,
          biaya_abonemen: data[i][9] || 0,
          total: data[i][10] || 0,
          status: data[i][11] || 'Belum',
          tanggal_bayar: data[i][12] ? formatDate(data[i][12]) : '',
          dicatat_oleh: data[i][13] || '',
          tanggal_input: data[i][14] ? formatDate(data[i][14]) : ''
        };
        
        let include = true;
        if (bulan && tagihan.bulan != bulan) include = false;
        if (tahun && tagihan.tahun != tahun) include = false;
        if (status && tagihan.status !== status) include = false;
        
        if (include) {
          result.push(tagihan);
        }
      }
    }
    
    return result;
    
  } catch(error) {
    Logger.log('Get tagihan error: ' + error.toString());
    return [];
  }
}

function getTagihanPelanggan(idPelanggan) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAGIHAN);
    const data = sheet.getDataRange().getValues();
    
    let result = [];
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i].length > 0 && data[i][1] === idPelanggan) {
        result.push({
          id_tagihan: data[i][0] || '',
          id_pelanggan: data[i][1] || '',
          nama_pelanggan: data[i][2] || '',
          bulan: data[i][3] || '',
          tahun: data[i][4] || '',
          meter_lalu: data[i][5] || 0,
          meter_ini: data[i][6] || 0,
          pemakaian: data[i][7] || 0,
          biaya_air: data[i][8] || 0,
          biaya_abonemen: data[i][9] || 0,
          total: data[i][10] || 0,
          status: data[i][11] || 'Belum',
          tanggal_bayar: data[i][12] ? formatDate(data[i][12]) : '',
          dicatat_oleh: data[i][13] || '',
          tanggal_input: data[i][14] ? formatDate(data[i][14]) : ''
        });
      }
    }
    
    // Sort by date descending
    result.sort((a, b) => {
      if (b.tahun !== a.tahun) return b.tahun - a.tahun;
      return b.bulan - a.bulan;
    });
    
    return result;
    
  } catch(error) {
    Logger.log('Get tagihan pelanggan error: ' + error.toString());
    return [];
  }
}

function addTagihan(data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const required = ['id_pelanggan', 'bulan', 'tahun', 'meter_ini', 'pemakaian', 'biaya_air', 'biaya_abonemen', 'total'];
    for (let field of required) {
      if (data[field] === undefined || data[field] === '') {
        return { success: false, message: field + ' harus diisi' };
      }
    }
    
    // Check if tagihan already exists
    const existing = getTagihan(data.bulan, data.tahun);
    const duplicate = existing.find(t => t.id_pelanggan === data.id_pelanggan);
    if (duplicate) {
      return { success: false, message: 'Tagihan untuk pelanggan ini pada periode tersebut sudah ada' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAGIHAN);
    const lastRow = sheet.getLastRow();
    const lastId = lastRow > 1 ? parseInt(sheet.getRange(lastRow, 1).getValue()) || 0 : 0;
    
    // Get pelanggan name
    const pelanggan = getPelanggan();
    const pelangganData = pelanggan.find(p => p.id_pelanggan === data.id_pelanggan);
    const namaPelanggan = pelangganData ? pelangganData.nama : '';
    
    const newId = lastId + 1;
    
    const newRow = [
      newId,
      data.id_pelanggan,
      namaPelanggan,
      parseInt(data.bulan),
      parseInt(data.tahun),
      parseFloat(data.meter_lalu) || 0,
      parseFloat(data.meter_ini),
      parseFloat(data.pemakaian),
      parseFloat(data.biaya_air),
      parseFloat(data.biaya_abonemen),
      parseFloat(data.total),
      'Belum',
      '',
      data.dicatat_oleh || '',
      new Date()
    ];
    
    sheet.appendRow(newRow);
    
    return { success: true, message: 'Tagihan berhasil ditambahkan', id_tagihan: newId };
    
  } catch(error) {
    Logger.log('Add tagihan error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat menambah tagihan' };
  }
}

function updateStatusBayar(idTagihan, status, tanggalBayar, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAGIHAN);
    const data = sheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == idTagihan) {
        sheet.getRange(i + 1, 12).setValue(status);
        if (tanggalBayar) {
          sheet.getRange(i + 1, 13).setValue(tanggalBayar);
        }
        
        return { success: true, message: 'Status pembayaran berhasil diupdate' };
      }
    }
    
    return { success: false, message: 'Tagihan tidak ditemukan' };
    
  } catch(error) {
    Logger.log('Update status bayar error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat update status' };
  }
}

function getMeterTerakhir(idPelanggan) {
  try {
    const tagihan = getTagihanPelanggan(idPelanggan);
    
    if (tagihan.length === 0) {
      return { meter_terakhir: 0 };
    }
    
    // Sort by date and get the latest
    tagihan.sort((a, b) => {
      if (b.tahun !== a.tahun) return b.tahun - a.tahun;
      return b.bulan - a.bulan;
    });
    
    return { meter_terakhir: tagihan[0].meter_ini || 0 };
    
  } catch(error) {
    Logger.log('Get meter terakhir error: ' + error.toString());
    return { meter_terakhir: 0 };
  }
}

function cekTagihanWarga(idPelanggan) {
  try {
    // Public endpoint - no token required
    return getTagihanPelanggan(idPelanggan);
    
  } catch(error) {
    Logger.log('Cek tagihan warga error: ' + error.toString());
    return [];
  }
}

// ===== PENGATURAN FUNCTIONS =====
function getPengaturan() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PENGATURAN);
    const data = sheet.getDataRange().getValues();
    
    let result = {};
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i].length > 1 && data[i][0]) {
        result[data[i][0]] = data[i][1];
      }
    }
    
    return result;
    
  } catch(error) {
    Logger.log('Get pengaturan error: ' + error.toString());
    return {};
  }
}

function updatePengaturan(data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PENGATURAN);
    const sheetData = sheet.getDataRange().getValues();
    
    // Update existing settings
    for (let key in data) {
      if (data.hasOwnProperty(key)) {
        let found = false;
        
        // Skip header row
        for (let i = 1; i < sheetData.length; i++) {
          if (sheetData[i][0] === key) {
            sheet.getRange(i + 1, 2).setValue(data[key]);
            found = true;
            break;
          }
        }
        
        // Add new setting if not found
        if (!found) {
          sheet.appendRow([key, data[key]]);
        }
      }
    }
    
    return { success: true, message: 'Pengaturan berhasil diupdate' };
    
  } catch(error) {
    Logger.log('Update pengaturan error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat update pengaturan' };
  }
}

// ===== AKUN MANAGEMENT FUNCTIONS =====
function getAkun(token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const data = sheet.getDataRange().getValues();
    
    let result = [];
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      if (data[i].length > 0 && data[i][0]) {
        result.push({
          username: data[i][0] || '',
          nama_petugas: data[i][2] || '',
          level: data[i][3] || 'petugas',
          status: data[i][7] || 'Aktif',
          last_login: data[i][6] ? formatDate(data[i][6]) : ''
        });
      }
    }
    
    return result;
    
  } catch(error) {
    Logger.log('Get akun error: ' + error.toString());
    return [];
  }
}

function addAkun(data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const required = ['username', 'nama_petugas', 'level', 'password'];
    for (let field of required) {
      if (!data[field]) {
        return { success: false, message: field + ' harus diisi' };
      }
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const sheetData = sheet.getDataRange().getValues();
    
    // Check if username already exists
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === data.username) {
        return { success: false, message: 'Username sudah ada' };
      }
    }
    
    const newRow = [
      data.username,
      hashPassword(data.password),
      data.nama_petugas,
      data.level,
      '', // token
      '', // last_token_date
      '', // last_login
      data.status || 'Aktif'
    ];
    
    sheet.appendRow(newRow);
    
    return { success: true, message: 'Akun berhasil ditambahkan' };
    
  } catch(error) {
    Logger.log('Add akun error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat menambah akun' };
  }
}

function updateAkun(username, data, token) {
  try {
    if (!validateToken(token).valid) {
      return { success: false, message: 'Token tidak valid' };
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ADMIN);
    const sheetData = sheet.getDataRange().getValues();
    
    // Skip header row
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === username) {
        if (data.nama_petugas !== undefined) sheet.getRange(i + 1, 3).setValue(data.nama_petugas);
        if (data.level !== undefined) sheet.getRange(i + 1, 4).setValue(data.level);
        if (data.password !== undefined) sheet.getRange(i + 1, 2).setValue(hashPassword(data.password));
        if (data.status !== undefined) sheet.getRange(i + 1, 8).setValue(data.status);
        
        return { success: true, message: 'Akun berhasil diupdate' };
      }
    }
    
    return { success: false, message: 'Akun tidak ditemukan' };
    
  } catch(error) {
    Logger.log('Update akun error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat update akun' };
  }
}

// ===== UTILITY FUNCTIONS =====
function getStatistik(bulan, tahun) {
  try {
    const tagihan = getTagihan(bulan, tahun);
    const pelanggan = getPelanggan();
    
    const totalTagihan = tagihan.length;
    const totalPelanggan = pelanggan.filter(p => p.status_aktif === 'Aktif').length;
    const sudahLunas = tagihan.filter(t => t.status === 'Lunas').length;
    const belumLunas = totalTagihan - sudahLunas;
    
    const totalNominal = tagihan.reduce((sum, t) => sum + parseFloat(t.total || 0), 0);
    const totalLunasNominal = tagihan.filter(t => t.status === 'Lunas').reduce((sum, t) => sum + parseFloat(t.total || 0), 0);
    const totalBelumNominal = totalNominal - totalLunasNominal;
    
    return {
      total_pelanggan: totalPelanggan,
      total_tagihan: totalTagihan,
      sudah_lunas: sudahLunas,
      belum_lunas: belumLunas,
      total_nominal: totalNominal,
      total_lunas_nominal: totalLunasNominal,
      total_belum_nominal: totalBelumNominal
    };
    
  } catch(error) {
    Logger.log('Get statistik error: ' + error.toString());
    return {};
  }
}

function exportCSV(bulan, tahun, status) {
  try {
    const tagihan = getTagihan(bulan, tahun, status);
    
    if (tagihan.length === 0) {
      return { success: false, message: 'Tidak ada data untuk diekspor' };
    }
    
    let csv = 'ID Tagihan,ID Pelanggan,Nama Pelanggan,Bulan,Tahun,Pemakaian,Biaya Air,Biaya Abonemen,Total,Status,Tanggal Bayar,Dicatat Oleh\n';
    
    tagihan.forEach(t => {
      csv += `${t.id_tagihan},${t.id_pelanggan},"${t.nama_pelanggan}",${t.bulan},${t.tahun},${t.pemakaian},${t.biaya_air},${t.biaya_abonemen},${t.total},${t.status},"${t.tanggal_bayar}","${t.dicatat_oleh}"\n`;
    });
    
    return { success: true, csv: csv };
    
  } catch(error) {
    Logger.log('Export CSV error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat export CSV' };
  }
}

// ===== HELPER FUNCTIONS =====
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function hashPassword(password) {
  // Simple hash for demo purposes
  // In production, use stronger hashing
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password).map(function(byte) {
    return ('0' + (byte & 0xFF).toString(16)).slice(-2);
  }).join('');
}

function formatDate(date) {
  if (!date) return '';
  
  if (typeof date === 'string') {
    return date;
  }
  
  return Utilities.formatDate(date, 'Asia/Jakarta', 'yyyy-MM-dd');
}

// ===== INITIALIZATION FUNCTION =====
// Jalankan fungsi ini sekali untuk setup awal
function initData() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Create sheets if not exist
    const sheets = [SHEET_NAMES.PELANGGAN, SHEET_NAMES.TAGIHAN, SHEET_NAMES.PENGATURAN, SHEET_NAMES.ADMIN];
    
    sheets.forEach(sheetName => {
      if (!spreadsheet.getSheetByName(sheetName)) {
        spreadsheet.insertSheet(sheetName);
      }
    });
    
    // Setup headers
    const pelangganSheet = spreadsheet.getSheetByName(SHEET_NAMES.PELANGGAN);
    if (pelangganSheet.getLastRow() === 0) {
      pelangganSheet.appendRow(['id_pelanggan', 'nama', 'alamat', 'rt', 'no_meter', 'no_hp', 'tanggal_daftar', 'status_aktif']);
    }
    
    const tagihanSheet = spreadsheet.getSheetByName(SHEET_NAMES.TAGIHAN);
    if (tagihanSheet.getLastRow() === 0) {
      tagihanSheet.appendRow(['id_tagihan', 'id_pelanggan', 'nama_pelanggan', 'bulan', 'tahun', 'meter_lalu', 'meter_ini', 'pemakaian', 'biaya_air', 'biaya_abonemen', 'total', 'status', 'tanggal_bayar', 'dicatat_oleh', 'tanggal_input']);
    }
    
    const pengaturanSheet = spreadsheet.getSheetByName(SHEET_NAMES.PENGATURAN);
    // Clear sheet completely and reinitialize
    pengaturanSheet.clear();
    pengaturanSheet.appendRow(['key', 'value']);
    
    // Default settings
    const defaultSettings = [
      ['nama_organisasi', 'Air Bersih Sumber Agung'],
      ['alamat', 'Jl. Contoh No. 123, RT 001/RW 002, Desa Example, Kec. Sample, Kab. Contoh'],
      ['tarif_per_m3', '2000'],
      ['biaya_abonemen', '5000'],
      ['nama_ketua', 'Bapak Ketua Contoh'],
      ['no_telp', '(021) 1234-5678'],
      ['email', 'info@sumberagung.com'],
      ['batas_minimum_pemakaian', '10'],
      ['jatuh_tempo', '20']
    ];
    
    defaultSettings.forEach(setting => {
      pengaturanSheet.appendRow(setting);
    });
    
    const adminSheet = spreadsheet.getSheetByName(SHEET_NAMES.ADMIN);
    // Clear sheet completely and reinitialize
    adminSheet.clear();
    adminSheet.appendRow(['username', 'password_hash', 'nama_petugas', 'level', 'token', 'last_token_date', 'last_login', 'status']);
    
    // Default admin account
    const defaultPassword = hashPassword('sumberagung123');
    adminSheet.appendRow(['admin', defaultPassword, 'Administrator', 'admin', '', '', '', 'Aktif']);
    
    // Sample data (optional)
    addSampleData();
    
    return { success: true, message: 'Database berhasil diinisialisasi' };
    
  } catch(error) {
    Logger.log('Init data error: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat inisialisasi' };
  }
}

function addSampleData() {
  try {
    const pelangganSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PELANGGAN);
    const tagihanSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.TAGIHAN);
    
    // Add sample pelanggan if empty
    if (pelangganSheet.getLastRow() <= 1) {
      const samplePelanggan = [
        ['SA-001', 'Ahmad Wijaya', 'Jl. Merdeka No. 1', '001', 'MTR-001', '0812-3456-7890', new Date(), 'Aktif'],
        ['SA-002', 'Siti Nurhaliza', 'Jl. Merdeka No. 2', '001', 'MTR-002', '0812-3456-7891', new Date(), 'Aktif'],
        ['SA-003', 'Budi Santoso', 'Jl. Merdeka No. 3', '002', 'MTR-003', '0812-3456-7892', new Date(), 'Aktif'],
        ['SA-004', 'Dewi Lestari', 'Jl. Merdeka No. 4', '002', 'MTR-004', '0812-3456-7893', new Date(), 'Aktif'],
        ['SA-005', 'Eko Prasetyo', 'Jl. Merdeka No. 5', '003', 'MTR-005', '0812-3456-7894', new Date(), 'Aktif']
      ];
      
      samplePelanggan.forEach(p => pelangganSheet.appendRow(p));
    }
    
    // Add sample tagihan if empty
    if (tagihanSheet.getLastRow() <= 1) {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const sampleTagihan = [
        [1, 'SA-001', 'Ahmad Wijaya', lastMonth.getMonth() + 1, lastMonth.getFullYear(), 0, 15, 15, 30000, 5000, 35000, 'Lunas', '2024-01-15', 'admin', lastMonth],
        [2, 'SA-002', 'Siti Nurhaliza', lastMonth.getMonth() + 1, lastMonth.getFullYear(), 0, 12, 12, 24000, 5000, 29000, 'Lunas', '2024-01-20', 'admin', lastMonth],
        [3, 'SA-003', 'Budi Santoso', lastMonth.getMonth() + 1, lastMonth.getFullYear(), 0, 18, 18, 36000, 5000, 41000, 'Belum', '', 'admin', lastMonth],
        [4, 'SA-004', 'Dewi Lestari', lastMonth.getMonth() + 1, lastMonth.getFullYear(), 0, 8, 8, 16000, 5000, 21000, 'Lunas', '2024-01-25', 'admin', lastMonth],
        [5, 'SA-005', 'Eko Prasetyo', lastMonth.getMonth() + 1, lastMonth.getFullYear(), 0, 20, 20, 40000, 5000, 45000, 'Belum', '', 'admin', lastMonth],
        [6, 'SA-001', 'Ahmad Wijaya', currentMonth.getMonth() + 1, currentMonth.getFullYear(), 15, 22, 7, 14000, 5000, 19000, 'Belum', '', 'admin', currentMonth],
        [7, 'SA-002', 'Siti Nurhaliza', currentMonth.getMonth() + 1, currentMonth.getFullYear(), 12, 16, 4, 8000, 5000, 13000, 'Belum', '', 'admin', currentMonth],
        [8, 'SA-003', 'Budi Santoso', currentMonth.getMonth() + 1, currentMonth.getFullYear(), 18, 25, 7, 14000, 5000, 19000, 'Belum', '', 'admin', currentMonth],
        [9, 'SA-004', 'Dewi Lestari', currentMonth.getMonth() + 1, currentMonth.getFullYear(), 8, 11, 3, 6000, 5000, 11000, 'Belum', '', 'admin', currentMonth],
        [10, 'SA-005', 'Eko Prasetyo', currentMonth.getMonth() + 1, currentMonth.getFullYear(), 20, 28, 8, 16000, 5000, 21000, 'Belum', '', 'admin', currentMonth]
      ];
      
      sampleTagihan.forEach(t => tagihanSheet.appendRow(t));
    }
    
  } catch(error) {
    Logger.log('Add sample data error: ' + error.toString());
  }
}
