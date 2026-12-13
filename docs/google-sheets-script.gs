/**
 * Optional Zero-Database Storage: Google Sheets Webhook for Minu & Manu's Christmas Party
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
var SHARED_SECRET = "";
var NOTIFY_EMAIL = "mmukidi@gmail.com";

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

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sendRsvpNotificationEmail_(rec, updated) {
  if (!NOTIFY_EMAIL) return;
  try {
    var isYes = rec.status === "yes";
    var adults = Number(rec.adultsVeg || 0) + Number(rec.adultsNonVeg || 0);
    var kids = Number(rec.kidsVeg || 0) + Number(rec.kidsNonVeg || 0);
    var totalVeg = Number(rec.adultsVeg || 0) + Number(rec.kidsVeg || 0);
    var totalNonVeg = Number(rec.adultsNonVeg || 0) + Number(rec.kidsNonVeg || 0);
    var tag = updated ? " (Updated)" : "";

    var subject = isYes
      ? "🎄 Christmas RSVP YES" +
        tag +
        ": " +
        rec.name +
        " (" +
        rec.totalGuests +
        " Guests — " +
        totalVeg +
        " Veg / " +
        totalNonVeg +
        " Non-Veg)"
      : "🎄 Christmas RSVP NO" + tag + ": " + rec.name;

    var plainLines = [
      "Christmas at Minu & Manu's — New RSVP Notification",
      "--------------------------------------------------",
      "Guest / Family: " + rec.name,
      "Response: " + (isYes ? "Yes, Coming!" : "Can't Make It"),
      "Submission Type: " + (updated ? "Updated RSVP" : "New RSVP"),
      "Contact: " + (rec.contact || "Not provided"),
      "Total Guests: " +
        (isYes
          ? rec.totalGuests + " (" + adults + " Adults, " + kids + " Kids)"
          : "0"),
      "Vegetarian: " +
        (isYes
          ? totalVeg +
            " (" +
            rec.adultsVeg +
            " Adults, " +
            rec.kidsVeg +
            " Kids)"
          : "0"),
      "Non-Veg: " +
        (isYes
          ? totalNonVeg +
            " (" +
            rec.adultsNonVeg +
            " Adults, " +
            rec.kidsNonVeg +
            " Kids)"
          : "0"),
      "Food Allergies: " + (rec.allergies || "None"),
      "Message / Note: " + (rec.message || "None"),
      "Invited As: " + (rec.invitedAs || "Universal Link"),
      "Updated At: " + rec.updatedAt,
    ];

    var rows = [
      ["Guest / Family", rec.name],
      ["Response", isYes ? "Yes, Coming!" : "Can't Make It"],
      ["Submission Type", updated ? "Updated RSVP" : "New RSVP"],
      ["Contact", rec.contact || "Not provided"],
      [
        "Total Guests",
        isYes
          ? rec.totalGuests + " (" + adults + " Adults, " + kids + " Kids)"
          : "0",
      ],
      [
        "Vegetarian",
        isYes
          ? totalVeg +
            " (" +
            rec.adultsVeg +
            " Adults, " +
            rec.kidsVeg +
            " Kids)"
          : "0",
      ],
      [
        "Non-Veg",
        isYes
          ? totalNonVeg +
            " (" +
            rec.adultsNonVeg +
            " Adults, " +
            rec.kidsNonVeg +
            " Kids)"
          : "0",
      ],
      ["Food Allergies", rec.allergies || "None"],
      ["Message / Note", rec.message || "None"],
      ["Invited As", rec.invitedAs || "Universal Link"],
    ];

    var htmlRows = rows
      .map(function (pair) {
        return (
          '<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600;color:#555;width:160px;">' +
          escapeHtml_(pair[0]) +
          '</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111;">' +
          escapeHtml_(pair[1]) +
          "</td></tr>"
        );
      })
      .join("");

    var htmlBody =
      '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5d5b5;border-radius:12px;overflow:hidden;">' +
      '<div style="background:#c4121d;color:#fff;padding:18px 20px;">' +
      '<h2 style="margin:0;font-size:18px;">🎄 Christmas at Minu &amp; Manu&#39;s</h2>' +
      '<p style="margin:4px 0 0;font-size:13px;opacity:0.9;">' +
      escapeHtml_(updated ? "Updated RSVP Received" : "New RSVP Received") +
      "</p></div>" +
      '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
      htmlRows +
      "</table></div>";

    var mailOptions = {
      to: NOTIFY_EMAIL,
      subject: subject,
      body: plainLines.join("\n"),
      htmlBody: htmlBody,
    };
    if (rec.contact && String(rec.contact).indexOf("@") !== -1) {
      mailOptions.replyTo = String(rec.contact).trim();
    }
    MailApp.sendEmail(mailOptions);
  } catch (err) {
    // Never fail RSVP persistence if mail quota/permission is unavailable
  }
}

function readRsvps_() {
  var sheet = getOrCreateSheet_(RSVP_SHEET_NAME, RSVP_HEADERS);
  var values = sheet.getDataRange().getValues();
  var records = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;
    var status = String(row[3] || "no");
    var isYes = status === "yes";
    var adultsVeg = isYes ? Number(row[4] || 0) : 0;
    var adultsNonVeg = isYes ? Number(row[5] || 0) : 0;
    var kidsVeg = isYes ? Number(row[6] || 0) : 0;
    var kidsNonVeg = isYes ? Number(row[7] || 0) : 0;
    records.push({
      id: String(row[0]),
      name: String(row[1]),
      contact: String(row[2] || ""),
      status: status,
      adultsVeg: adultsVeg,
      adultsNonVeg: adultsNonVeg,
      kidsVeg: kidsVeg,
      kidsNonVeg: kidsNonVeg,
      totalGuests: adultsVeg + adultsNonVeg + kidsVeg + kidsNonVeg,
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

function doGet(e) {
  if (!checkSecret_(e && e.parameter ? e.parameter.secret : "")) {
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
    var normName = String(rec.name || "").trim().toLowerCase();
    var normContact = String(rec.contact || "").trim().toLowerCase();
    var existingRow = -1;
    var existingId = rec.id;
    var existingCreatedAt = rec.createdAt;

    for (var j = 1; j < values.length; j++) {
      var rowName = String(values[j][1] || "").trim().toLowerCase();
      var rowContact = String(values[j][2] || "").trim().toLowerCase();
      if (
        (normContact && rowContact && rowContact === normContact) ||
        (normName && rowName === normName)
      ) {
        existingRow = j + 1;
        existingId = String(values[j][0]);
        existingCreatedAt = String(values[j][12]);
        break;
      }
    }

    var isYes = rec.status === "yes";
    var aVeg = isYes ? Number(rec.adultsVeg || 0) : 0;
    var aNonVeg = isYes ? Number(rec.adultsNonVeg || 0) : 0;
    var kVeg = isYes ? Number(rec.kidsVeg || 0) : 0;
    var kNonVeg = isYes ? Number(rec.kidsNonVeg || 0) : 0;

    var finalRecord = {
      id: existingId,
      name: rec.name,
      contact: rec.contact || "",
      status: rec.status,
      adultsVeg: aVeg,
      adultsNonVeg: aNonVeg,
      kidsVeg: kVeg,
      kidsNonVeg: kNonVeg,
      totalGuests: aVeg + aNonVeg + kVeg + kNonVeg,
      allergies: isYes ? rec.allergies || "" : "",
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
      sendRsvpNotificationEmail_(finalRecord, true);
      return jsonOutput_({ record: finalRecord, updated: true });
    }

    sheet.appendRow(rowValues);
    sendRsvpNotificationEmail_(finalRecord, false);
    return jsonOutput_({ record: finalRecord, updated: false });
  }

  return jsonOutput_({ error: "Unsupported action" });
}
