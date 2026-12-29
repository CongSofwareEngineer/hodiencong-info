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

var META_COLUMNS = ['savedAt', 'status', 'userId', '_id']

// Name of the `status` column in sheets created by the first version of this script
var OLD_STATUS_COLUMN = 'action'

// Keep in sync with BACKUP_SCHEMA in constants/backup.ts
var TABS = {
  accounts: { name: 'Accounts', fields: ['name', 'address', 'privateKey', 'seedPhrase'] },
  accountClouds: {
    name: 'AccountClouds',
    fields: ['nameApp', 'userName', 'password', 'pinCode', 'stk', 'pinCodeBackup', 'type'],
  },
}

// Written in the `status` column, with the pale color of the row. null keeps the default color of the sheet.
var STATUS_COLORS = {
  create: null,
  update: '#fff8e1', // yellow
  delete: '#fdecea', // red
  snapshot: '#eaf3fc', // blue
}

var MAX_ROWS = 500

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents)
    var secret = PropertiesService.getScriptProperties().getProperty('BACKUP_SECRET')

    if (!secret || body.secret !== secret) return reply({ ok: false, error: 'unauthorized' })

    var tab = Object.prototype.hasOwnProperty.call(TABS, body.type) ? TABS[body.type] : null
    var records = body.records

    if (!tab || !Object.prototype.hasOwnProperty.call(STATUS_COLORS, body.action)) return reply({ ok: false, error: 'invalid_request' })
    if (!Array.isArray(records) || records.length === 0 || records.length > MAX_ROWS) {
      return reply({ ok: false, error: 'invalid_records' })
    }

    return reply({ ok: true, saved: appendRecords(tab, body.action, body.userId, records) })
  } catch (error) {
    return reply({ ok: false, error: String((error && error.message) || error) })
  }
}

function appendRecords(tab, status, userId, records) {
  var columns = META_COLUMNS.concat(tab.fields)
  var savedAt = new Date().toISOString()

  var rows = records.map(function (record) {
    var meta = [savedAt, status, toText(userId), toText(record._id)]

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
      var statusIndex = META_COLUMNS.indexOf('status')

      if (header[statusIndex] === OLD_STATUS_COLUMN) {
        header[statusIndex] = 'status'
        sheet.getRange(1, statusIndex + 1).setValue('status')
      }

      // Writing under the wrong columns would make the backup unusable
      if (header.join('|') !== columns.join('|')) throw new Error('header_mismatch: ' + tab.name)
    }

    SpreadsheetApp.flush()

    // RAW stores the text as it is. setValues() would read an encrypted value that starts
    // with "+" or "=" as a formula and destroy it.
    var result = Sheets.Spreadsheets.Values.append({ values: rows }, spreadsheet.getId(), "'" + tab.name + "'!A1", {
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
    })

    try {
      colorRows(spreadsheet.getId(), sheet.getSheetId(), result.updates.updatedRange, records.length, columns.length, status)
    } catch (error) {
      // The rows are already saved: a missing color must not be reported as a failed backup
      console.error('color_failed: ' + error)
    }
  } finally {
    lock.releaseLock()
  }

  return records.length
}

/** Colors the last `rowCount` rows of `updatedRange`, so a header written in the same call is left alone. */
function colorRows(spreadsheetId, sheetId, updatedRange, rowCount, columnCount, status) {
  var lastRow = Number(updatedRange.match(/(\d+)$/)[1])
  var color = STATUS_COLORS[status]

  // Also sent without a color: an inserted row copies the color of the row above it, so it has to be cleared
  var format = color ? { backgroundColorStyle: { rgbColor: toRgb(color) } } : {}

  Sheets.Spreadsheets.batchUpdate(
    {
      requests: [
        {
          repeatCell: {
            range: {
              sheetId: sheetId,
              startRowIndex: lastRow - rowCount,
              endRowIndex: lastRow,
              startColumnIndex: 0,
              endColumnIndex: columnCount,
            },
            cell: { userEnteredFormat: format },
            fields: 'userEnteredFormat.backgroundColorStyle',
          },
        },
      ],
    },
    spreadsheetId
  )
}

function toRgb(hex) {
  return {
    red: parseInt(hex.slice(1, 3), 16) / 255,
    green: parseInt(hex.slice(3, 5), 16) / 255,
    blue: parseInt(hex.slice(5, 7), 16) / 255,
  }
}

function toText(value) {
  return value === undefined || value === null ? '' : String(value)
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON)
}
