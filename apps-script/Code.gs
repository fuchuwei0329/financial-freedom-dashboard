const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";

const SHEETS = {
  snapshots: "Snapshots",
  deposits: "Deposits",
  dailyInvestments: "DailyInvestments",
  fixedAssets: "FixedAssets",
  fixedAssetHistory: "FixedAssetHistory",
  socialSecurityHistory: "SocialSecurityHistory"
};

function doGet() {
  return jsonResponse({
    ok: true,
    state: readLatestState()
  });
}

function doPost(event) {
  try {
    const payload = JSON.parse(event.postData.contents || "{}");
    if (!payload || !payload.state) {
      return jsonResponse({ ok: false, error: "Missing state" });
    }

    saveState(payload.state);
    return jsonResponse({
      ok: true,
      savedAt: new Date().toISOString()
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error)
    });
  }
}

function saveState(state) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  ensureSheets(spreadsheet);

  appendJsonSnapshot(spreadsheet, state);
  replaceSheet(spreadsheet, SHEETS.deposits, [
    ["id", "date", "account", "amount", "currency", "type", "note", "createdAt"],
    ...(state.deposits || []).map((row) => [
      row.id,
      row.date,
      row.account,
      row.amount,
      row.currency,
      row.type,
      row.note,
      row.createdAt
    ])
  ]);
  replaceSheet(spreadsheet, SHEETS.dailyInvestments, [
    ["id", "date", "account", "amountRMB", "note", "createdAt"],
    ...(state.dailyInvestments || []).map((row) => [
      row.id,
      row.date,
      row.account,
      row.amountRMB,
      row.note,
      row.createdAt
    ])
  ]);
  replaceSheet(spreadsheet, SHEETS.fixedAssets, [
    [
      "id",
      "name",
      "type",
      "area",
      "areaUnit",
      "currentValueRMB",
      "lastUpdateDate",
      "updateRule",
      "source",
      "note"
    ],
    ...(state.fixedAssets || []).map((row) => [
      row.id,
      row.name,
      row.type,
      row.area,
      row.areaUnit,
      row.currentValueRMB,
      row.lastUpdateDate,
      row.updateRule,
      row.source,
      row.note
    ])
  ]);
  replaceSheet(spreadsheet, SHEETS.fixedAssetHistory, [
    ["assetId", "date", "oldValueRMB", "newValueRMB", "source", "note"],
    ...(state.fixedAssetHistory || []).map((row) => [
      row.assetId,
      row.date,
      row.oldValueRMB,
      row.newValueRMB,
      row.source,
      row.note
    ])
  ]);
  replaceSheet(spreadsheet, SHEETS.socialSecurityHistory, [
    [
      "date",
      "paidMonths",
      "pensionBalanceRMB",
      "medicalTotalPaidRMB",
      "medicalPersonalAccountRMB",
      "unemploymentPersonalPaidRMB",
      "unemploymentCompanyPaidRMB",
      "workInjuryCompanyPaidRMB",
      "maternityCompanyPaidRMB",
      "note"
    ],
    ...(state.socialSecurityHistory || []).map((row) => [
      row.date,
      row.paidMonths,
      row.pensionBalanceRMB,
      row.medicalTotalPaidRMB,
      row.medicalPersonalAccountRMB,
      row.unemploymentPersonalPaidRMB,
      row.unemploymentCompanyPaidRMB,
      row.workInjuryCompanyPaidRMB,
      row.maternityCompanyPaidRMB,
      row.note
    ])
  ]);
}

function readLatestState() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(SHEETS.snapshots);
  if (!sheet || sheet.getLastRow() < 2) return null;

  const json = sheet.getRange(sheet.getLastRow(), 3).getValue();
  return JSON.parse(json);
}

function appendJsonSnapshot(spreadsheet, state) {
  const sheet = spreadsheet.getSheetByName(SHEETS.snapshots);
  sheet.appendRow([
    new Date(),
    state.settings && state.settings.lastUpdated ? state.settings.lastUpdated : "",
    JSON.stringify(state)
  ]);
}

function ensureSheets(spreadsheet) {
  Object.keys(SHEETS).forEach((key) => {
    const name = SHEETS[key];
    if (!spreadsheet.getSheetByName(name)) {
      spreadsheet.insertSheet(name);
    }
  });
}

function replaceSheet(spreadsheet, name, values) {
  const sheet = spreadsheet.getSheetByName(name);
  sheet.clearContents();
  if (!values.length) return;

  sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  sheet.setFrozenRows(1);
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
