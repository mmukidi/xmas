/**
 * Optional Zero-Database Storage: Google Sheets Webhook
 *
 * Setup (2 minutes):
 * 1. Create a new Google Sheet.
 * 2. Open Extensions -> Apps Script and paste this entire script.
 * 3. (Optional) Set SHARED_SECRET below and match GOOGLE_SHEETS_SECRET in Vercel.
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into GOOGLE_SHEETS_WEBHOOK_URL in your environment variables.
 */

var SHEET_NAME = "RSVPs";
var SHARED_SECRET = ""; // Optional: set a random string to protect the webhook

var HEADERS = [
  "id",
  "name",
  "email",
  "status",
  "guestsCount",
  "guestNames",
  "dietary",
  "dietaryNotes",
  "songRequest",
  "message",
  "showOnWall",
  "invitedAs",
  "createdAt",
  "updatedAt",
];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function checkSecret_(provided) {
  if (!SHARED_SECRET) return true;
  return provided === SHARED_SECRET;
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  if (!checkSecret_(e && e.parameter ? e.parameter.secret : "")) {
    return jsonOutput_({ error: "Unauthorized" });
  }
  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return jsonOutput_({ records: [] });
  }
  var records = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;
    var dietary = [];
    try {
      dietary = JSON.parse(row[6] || "[]");
    } catch (err) {
      dietary = [];
    }
    records.push({
      id: String(row[0]),
      name: String(row[1]),
      email: String(row[2]),
      status: String(row[3]),
      guestsCount: Number(row[4] || 0),
      guestNames: String(row[5] || ""),
      dietary: dietary,
      dietaryNotes: String(row[7] || ""),
      songRequest: String(row[8] || ""),
      message: String(row[9] || ""),
      showOnWall: row[10] === true || row[10] === "true" || row[10] === "TRUE",
      invitedAs: String(row[11] || ""),
      createdAt: String(row[12] || ""),
      updatedAt: String(row[13] || ""),
    });
  }
  return jsonOutput_({ records: records });
}

function doPost(e) {
  var body = JSON.parse(e.postData.contents || "{}");
  if (!checkSecret_(body.secret || "")) {
    return jsonOutput_({ error: "Unauthorized" });
  }

  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();

  if (body.action === "delete" && body.id) {
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === String(body.id)) {
        sheet.deleteRow(i + 1);
        return jsonOutput_({ deleted: true });
      }
    }
    return jsonOutput_({ deleted: false });
  }

  if (body.action === "upsert" && body.record) {
    var rec = body.record;
    var emailLower = String(rec.email || "").toLowerCase();
    var existingRow = -1;
    var existingId = rec.id;
    var existingCreatedAt = rec.createdAt;

    for (var j = 1; j < values.length; j++) {
      if (String(values[j][2] || "").toLowerCase() === emailLower) {
        existingRow = j + 1;
        existingId = String(values[j][0]);
        existingCreatedAt = String(values[j][12]);
        break;
      }
    }

    var finalRecord = {
      id: existingId,
      name: rec.name,
      email: emailLower,
      status: rec.status,
      guestsCount: rec.guestsCount,
      guestNames: rec.guestNames || "",
      dietary: rec.dietary || [],
      dietaryNotes: rec.dietaryNotes || "",
      songRequest: rec.songRequest || "",
      message: rec.message || "",
      showOnWall: Boolean(rec.showOnWall),
      invitedAs: rec.invitedAs || "",
      createdAt: existingCreatedAt,
      updatedAt: rec.updatedAt,
    };

    var rowValues = [
      finalRecord.id,
      finalRecord.name,
      finalRecord.email,
      finalRecord.status,
      finalRecord.guestsCount,
      finalRecord.guestNames,
      JSON.stringify(finalRecord.dietary),
      finalRecord.dietaryNotes,
      finalRecord.songRequest,
      finalRecord.message,
      finalRecord.showOnWall,
      finalRecord.invitedAs,
      finalRecord.createdAt,
      finalRecord.updatedAt,
    ];

    if (existingRow > 0) {
      sheet.getRange(existingRow, 1, 1, rowValues.length).setValues([rowValues]);
      return jsonOutput_({ record: finalRecord, updated: true });
    }

    sheet.appendRow(rowValues);
    return jsonOutput_({ record: finalRecord, updated: false });
  }

  return jsonOutput_({ error: "Unsupported action" });
}
