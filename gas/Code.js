function doGet(e) {
    const action = e.parameter.action;

    if (action === 'getTransactions') {
        return getTransactions();
    } else if (action === 'getSettings') {
        return getSettings();
    } else {
        return ContentService.createTextOutput("Invalid action").setMimeType(ContentService.MimeType.TEXT);
    }
}

function doPost(e) {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;

    if (action === 'addTransaction') {
        return addTransaction(params.data);
    } else if (action === 'updateTransaction') {
        return updateTransaction(params.id, params.data);
    } else if (action === 'updateSettings') {
        return updateSettings(params.data);
    } else {
        return ContentService.createTextOutput("Invalid action").setMimeType(ContentService.MimeType.TEXT);
    }
}

// --- Transactions ---

function getTransactions() {
    const sheet = getSheet("transactions");
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const rows = data.slice(1);

    const transactions = rows.map(row => {
        let obj = {};
        headers.forEach((header, i) => {
            obj[header] = row[i];
        });
        return obj;
    });

    return jsonResponse(transactions);
}

function addTransaction(data) {
    const sheet = getSheet("transactions");
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];

    // Generate ID if not present (though normally frontend might, simpler to let GAS or just use provided)
    // We'll use a simple timestamp-based ID if not provided, but ideally use UUID.
    const id = data.id || Utilities.getUuid();
    const timestamp = new Date().toISOString();

    const row = headers.map(header => {
        if (header === 'id') return id;
        if (header === 'createdAt') return timestamp;
        return data[header] !== undefined ? data[header] : "";
    });

    sheet.appendRow(row);
    return jsonResponse({ status: "success", id: id });
}

function updateTransaction(id, data) {
    const sheet = getSheet("transactions");
    const values = sheet.getDataRange().getValues();
    const headers = values[0];
    const idIndex = headers.indexOf('id');

    if (idIndex === -1) return errorResponse("ID column not found");

    // Find row (1-indexed)
    // values is 0-indexed. header is index 0. row 1 in sheet is header.
    // Data starts at index 1 (row 2).
    let rowIndex = -1;
    for (let i = 1; i < values.length; i++) {
        if (String(values[i][idIndex]) === String(id)) {
            rowIndex = i + 1; // logical row index for getRange
            break;
        }
    }

    if (rowIndex === -1) return errorResponse("Transaction not found");

    // Update fields
    headers.forEach((header, colIndex) => {
        if (header !== 'id' && header !== 'createdAt' && data[header] !== undefined) {
            sheet.getRange(rowIndex, colIndex + 1).setValue(data[header]);
        }
    });

    return jsonResponse({ status: "success" });
}

// --- Settings ---

function getSettings() {
    const sheet = getSheet("settings");
    // Assumes Key in Col A, Value in Col B
    const data = sheet.getDataRange().getValues();
    // Skip header if exists? Let's assume Row 1 is Key, Value headers.
    const rows = data.slice(1);

    const settings = {};
    rows.forEach(row => {
        if (row[0]) {
            settings[row[0]] = row[1];
        }
    });

    return jsonResponse(settings);
}

function updateSettings(newSettings) {
    const sheet = getSheet("settings");
    const data = sheet.getDataRange().getValues();
    // Map existing keys to row indices
    const keyMap = {};
    data.forEach((row, i) => {
        if (i > 0) keyMap[row[0]] = i + 1; // existing keys
    });

    // Logic: Iterate over newSettings. If key exists, update value. If not, append.
    for (const [key, value] of Object.entries(newSettings)) {
        if (keyMap[key]) {
            sheet.getRange(keyMap[key], 2).setValue(value);
        } else {
            sheet.appendRow([key, value]);
            keyMap[key] = sheet.getLastRow();
        }
    }

    return jsonResponse({ status: "success" });
}

// --- Helpers ---

function getSheet(name) {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
        sheet = ss.insertSheet(name);
        // Initialize headers if new
        if (name === "transactions") {
            sheet.appendRow(["id", "date", "payee", "amount", "course", "subject", "grade", "note", "type", "createdAt"]);
        } else if (name === "settings") {
            sheet.appendRow(["key", "value"]);
        }
    }
    return sheet;
}

function jsonResponse(data) {
    return ContentService.createTextOutput(JSON.stringify(data))
        .setMimeType(ContentService.MimeType.JSON);
}

function errorResponse(msg) {
    return jsonResponse({ status: "error", message: msg });
}
