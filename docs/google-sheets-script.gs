/**
 * Optional Zero-Database Storage: Google Sheets Webhook for Manu & Minu's Christmas Party
 * Automatically maintains TWO tabs:
 *  1) "RSVPs"  - Coming/Not Coming + Adults Veg, Adults Non-Veg, Kids Veg, Kids Non-Veg
 *  2) "Visits" - Who opened the web link, where they opened it (source, device, location) & time
 *
 * Setup (2 minutes):
 * 1. Create a new Google Sheet.
 * 2. Open Extensions -> Apps Script and paste this entire script.
 * 3. Click Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 4. Add the Web App URL as NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL in GitHub Actions Variables.
 */

var RSVP_SHEET_NAME = "RSVPs";
var VISIT_SHEET_NAME = "Visits";
// Optional. Sent by every guest's browser with RSVPs/visits, so it is NOT private:
// it only filters out random spam. Leave "" to accept all writes.
var SHARED_SECRET = "";

// REQUIRED to read data. Pick a long random passphrase and type it on the host
// dashboard (/admin) at login. It is never put in the public website code.
// While it is "", reading guest data is refused for everyone.
var HOST_KEY = "";

var RSVP_HEADERS = [
  "id",
  "name",
  "contact",
  "status",
  "adultsVeg",
  "adultsNonVeg",
  "kidsVeg",
  "kidsNonVeg",
  "totalGuests",
  "allergies",
  "message",
  "invitedAs",
  "createdAt",
  "updatedAt",
];

var VISIT_HEADERS = [
  "id",
  "guestLabel",
  "openedAt",
  "location",
  "timezone",
  "device",
  "source",
  "urlQuery",
];

function getOrCreateSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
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

function readRsvps_() {
  var sheet = getOrCreateSheet_(RSVP_SHEET_NAME, RSVP_HEADERS);
  var values = sheet.getDataRange().getValues();
  var records = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;
    records.push({
      id: String(row[0]),
      name: String(row[1]),
      contact: String(row[2] || ""),
      status: String(row[3]),
      adultsVeg: Number(row[4] || 0),
      adultsNonVeg: Number(row[5] || 0),
      kidsVeg: Number(row[6] || 0),
      kidsNonVeg: Number(row[7] || 0),
      totalGuests: Number(row[8] || 0),
      allergies: String(row[9] || ""),
      message: String(row[10] || ""),
      invitedAs: String(row[11] || ""),
      createdAt: String(row[12] || ""),
      updatedAt: String(row[13] || ""),
    });
  }
  return records;
}

function readVisits_() {
  var sheet = getOrCreateSheet_(VISIT_SHEET_NAME, VISIT_HEADERS);
  var values = sheet.getDataRange().getValues();
  var visits = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;
    visits.push({
      id: String(row[0]),
      guestLabel: String(row[1] || "Universal Link Visitor"),
      openedAt: String(row[2] || ""),
      location: String(row[3] || ""),
      timezone: String(row[4] || ""),
      device: String(row[5] || ""),
      source: String(row[6] || ""),
      urlQuery: String(row[7] || "/"),
    });
  }
  return visits;
}

function checkHostKey_(provided) {
  return !!HOST_KEY && provided === HOST_KEY;
}

function doGet(e) {
  if (!checkHostKey_(e && e.parameter ? e.parameter.hostKey : "")) {
    return jsonOutput_({ error: "Unauthorized" });
  }
  return jsonOutput_({
    records: readRsvps_(),
    visits: readVisits_(),
  });
}

function doPost(e) {
  var body = JSON.parse(e.postData.contents || "{}");
  if (!checkSecret_(body.secret || "")) {
    return jsonOutput_({ error: "Unauthorized" });
  }

  if (body.action === "log_visit" && body.visit) {
    var v = body.visit;
    var visitSheet = getOrCreateSheet_(VISIT_SHEET_NAME, VISIT_HEADERS);
    visitSheet.appendRow([
      v.id,
      v.guestLabel || "Universal Link Visitor",
      v.openedAt || new Date().toISOString(),
      v.location || "",
      v.timezone || "",
      v.device || "",
      v.source || "",
      v.urlQuery || "/",
    ]);
    return jsonOutput_({ ok: true });
  }

  var sheet = getOrCreateSheet_(RSVP_SHEET_NAME, RSVP_HEADERS);
  var values = sheet.getDataRange().getValues();

  if (body.action === "delete" && body.id) {
    if (!checkHostKey_(body.hostKey || "")) {
      return jsonOutput_({ error: "Unauthorized" });
    }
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
    var matchKey = String(rec.contact || rec.name || "").trim().toLowerCase();
    var existingRow = -1;
    var existingId = rec.id;
    var existingCreatedAt = rec.createdAt;

    for (var j = 1; j < values.length; j++) {
      var rowKey = String(values[j][2] || values[j][1] || "").trim().toLowerCase();
      if (rowKey === matchKey) {
        existingRow = j + 1;
        existingId = String(values[j][0]);
        existingCreatedAt = String(values[j][12]);
        break;
      }
    }

    var finalRecord = {
      id: existingId,
      name: rec.name,
      contact: rec.contact || "",
      status: rec.status,
      adultsVeg: Number(rec.adultsVeg || 0),
      adultsNonVeg: Number(rec.adultsNonVeg || 0),
      kidsVeg: Number(rec.kidsVeg || 0),
      kidsNonVeg: Number(rec.kidsNonVeg || 0),
      totalGuests: Number(rec.totalGuests || 0),
      allergies: rec.allergies || "",
      message: rec.message || "",
      invitedAs: rec.invitedAs || "",
      createdAt: existingCreatedAt,
      updatedAt: rec.updatedAt,
    };

    var rowValues = [
      finalRecord.id,
      finalRecord.name,
      finalRecord.contact,
      finalRecord.status,
      finalRecord.adultsVeg,
      finalRecord.adultsNonVeg,
      finalRecord.kidsVeg,
      finalRecord.kidsNonVeg,
      finalRecord.totalGuests,
      finalRecord.allergies,
      finalRecord.message,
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
