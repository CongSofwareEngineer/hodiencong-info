/**
 * Append-only backup for Accounts and Account Clouds.
 *
 * This file does not run inside the Next.js app. Paste it into the Google Sheet that
 * stores the backup: Extensions > Apps Script.
 *
 * Setup:
 *  1. Services (+) > add "Google Sheets API", keep the name "Sheets".
 *  2. Project Settings > Script Properties > add BACKUP_SECRET (a long random string).
 *  3. Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 *  4. Set GOOGLE_BACKUP_SCRIPT_URL (the /exec URL) and GOOGLE_BACKUP_SECRET on the web server.
 *
 * After editing this file, use Deploy > Manage deployments > Edit > New version,
 * otherwise the /exec URL keeps running the old code.
 *
 * On purpose there is no doGet and no read, update or delete action: whoever gets the
 * secret can only add rows.
 */

var META_COLUMNS = ['savedAt', 'action', 'userId', '_id']

// Keep in sync with BACKUP_SCHEMA in constants/backup.ts
var TABS = {
  accounts: { name: 'Accounts', fields: ['name', 'address', 'privateKey', 'seedPhrase'] },
  accountClouds: {
    name: 'AccountClouds',
    fields: ['nameApp', 'userName', 'password', 'pinCode', 'stk', 'pinCodeBackup', 'type'],
  },
}

var ACTIONS = ['create', 'update', 'delete', 'snapshot']
var MAX_ROWS = 100

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents)
    var secret = PropertiesService.getScriptProperties().getProperty('BACKUP_SECRET')

    if (!secret || body.secret !== secret) return reply({ ok: false, error: 'unauthorized' })

    var tab = Object.prototype.hasOwnProperty.call(TABS, body.type) ? TABS[body.type] : null
    var records = body.records

    if (!tab || ACTIONS.indexOf(body.action) === -1) return reply({ ok: false, error: 'invalid_request' })
    if (!Array.isArray(records) || records.length === 0 || records.length > MAX_ROWS) {
      return reply({ ok: false, error: 'invalid_records' })
    }

    return reply({ ok: true, saved: appendRecords(tab, body.action, body.userId, records) })
  } catch (error) {
    return reply({ ok: false, error: String((error && error.message) || error) })
  }
}

function appendRecords(tab, action, userId, records) {
  var columns = META_COLUMNS.concat(tab.fields)
  var savedAt = new Date().toISOString()

  var rows = records.map(function (record) {
    var meta = [savedAt, action, toText(userId), toText(record._id)]

    return meta.concat(
      tab.fields.map(function (field) {
        return toText(record[field])
      })
    )
  })

  // Two first writes at the same time must not create the tab or the header twice
  var lock = LockService.getScriptLock()

  lock.waitLock(20000)

  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
    var sheet = spreadsheet.getSheetByName(tab.name) || spreadsheet.insertSheet(tab.name)

    if (sheet.getLastRow() === 0) {
      rows.unshift(columns)
    } else {
      var header = sheet.getRange(1, 1, 1, columns.length).getValues()[0]

      // Writing under the wrong columns would make the backup unusable
      if (header.join('|') !== columns.join('|')) throw new Error('header_mismatch: ' + tab.name)
    }

    SpreadsheetApp.flush()

    // RAW stores the text as it is. setValues() would read an encrypted value that starts
    // with "+" or "=" as a formula and destroy it.
    Sheets.Spreadsheets.Values.append({ values: rows }, spreadsheet.getId(), "'" + tab.name + "'!A1", {
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
    })
  } finally {
    lock.releaseLock()
  }

  return records.length
}

function toText(value) {
  return value === undefined || value === null ? '' : String(value)
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON)
}
