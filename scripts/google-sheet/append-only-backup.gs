/**
 * Append-only backup for Accounts and Account Clouds, and the storage of Debts and Weddings.
 *
 * This file does not run inside the Next.js app. Paste it into the Google Sheet that
 * stores the backup: Extensions > Apps Script.
 *
 * Setup:
 *  1. Services (+) > add "Google Sheets API", keep the name "Sheets".
 *  2. Project Settings > Script Properties > add BACKUP_SECRET (a long random string).
 *  3. Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 *  4. Set GOOGLE_BACKUP_SCRIPT_URL (the /exec URL) and GOOGLE_BACKUP_SECRET on the web server.
 *  5. If the tabs already have data, run formatAllSheets once from the editor.
 *  6. Reload the Google Sheet, otherwise onSelectionChange does not start.
 *
 * After editing this file, use Deploy > Manage deployments > Edit > New version,
 * otherwise the /exec URL keeps running the old code.
 *
 * On purpose there is no doGet and no way to change or delete a row: whoever gets the
 * secret can only add rows, and read the tabs marked `readable`. Accounts and AccountClouds
 * must never be readable.
 */

var META_COLUMNS = ['savedAt', 'status', 'userId', '_id']

// Name of the `status` column in sheets created by the first version of this script
var OLD_STATUS_COLUMN = 'action'

// Keep in sync with BACKUP_SCHEMA in constants/backup.ts and LEDGER_SCHEMA in constants/ledger.ts.
// `readable` tabs have no other storage than this sheet, so the web server can read them.
var TABS = {
  accounts: { name: 'Accounts', fields: ['name', 'address', 'privateKey', 'seedPhrase'] },
  accountClouds: {
    name: 'AccountClouds',
    fields: ['nameApp', 'userName', 'password', 'pinCode', 'stk', 'pinCodeBackup', 'type'],
  },
  debts: { name: 'Debts', fields: ['name', 'date', 'amount', 'note'], readable: true },
  debtPayments: { name: 'DebtPayments', fields: ['debtId', 'date', 'amount', 'method'], readable: true },
  weddings: { name: 'Weddings', fields: ['name', 'date', 'amount', 'method'], readable: true },
}

// Written in the `status` column, with the pale color of the row. null keeps the default color of the sheet.
var STATUS_COLORS = {
  create: null,
  update: '#fff8e1', // yellow
  delete: '#fdecea', // red
  snapshot: '#eaf3fc', // blue
}

var MAX_ROWS = 500

// Height of one line of text, in pixels
var ROW_HEIGHT = 24

// Column widths in pixels. Columns that are not listed use DEFAULT_COLUMN_WIDTH.
var DEFAULT_COLUMN_WIDTH = 200
var COLUMN_WIDTHS = { savedAt: 190, status: 90, userId: 120, _id: 120, privateKey: 300, seedPhrase: 300 }

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents)
    var secret = PropertiesService.getScriptProperties().getProperty('BACKUP_SECRET')

    if (!secret || body.secret !== secret) return reply({ ok: false, error: 'unauthorized' })

    if (body.action === 'read') {
      return body.userId ? reply({ ok: true, rows: readRows(String(body.userId)) }) : reply({ ok: false, error: 'invalid_request' })
    }

    var tab = Object.prototype.hasOwnProperty.call(TABS, body.type) ? TABS[body.type] : null
    var records = body.records

    if (!tab || !Object.prototype.hasOwnProperty.call(STATUS_COLORS, body.action)) return reply({ ok: false, error: 'invalid_request' })
    if (!Array.isArray(records) || records.length === 0 || records.length > MAX_ROWS) {
      return reply({ ok: false, error: 'invalid_records' })
    }

    var savedAt = new Date().toISOString()

    return reply({ ok: true, savedAt: savedAt, saved: appendRecords(tab, body.action, body.userId, records, savedAt) })
  } catch (error) {
    return reply({ ok: false, error: String((error && error.message) || error) })
  }
}

/** Every row of one user in the `readable` tabs, history included. The browser keeps the last row of each _id. */
function readRows(userId) {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  var result = {}

  Object.keys(TABS).forEach(function (type) {
    if (TABS[type].readable) result[type] = readTab(spreadsheet, TABS[type], userId)
  })

  return result
}

function readTab(spreadsheet, tab, userId) {
  var sheet = spreadsheet.getSheetByName(tab.name)

  // The tab is created by the first write
  if (!sheet || sheet.getLastRow() < 2) return []

  var columns = META_COLUMNS.concat(tab.fields)
  var values = sheet.getRange(1, 1, sheet.getLastRow(), columns.length).getValues()
  var userIndex = columns.indexOf('userId')
  var timeZone = spreadsheet.getSpreadsheetTimeZone()

  if (values.shift().join('|') !== columns.join('|')) throw new Error('header_mismatch: ' + tab.name)

  return values
    .filter(function (row) {
      return String(row[userIndex]) === userId
    })
    .map(function (row) {
      var record = {}

      columns.forEach(function (column, index) {
        // A date typed by hand in the sheet is not text anymore
        var isDate = Object.prototype.toString.call(row[index]) === '[object Date]'

        if (column !== 'userId') record[column] = isDate ? Utilities.formatDate(row[index], timeZone, 'yyyy-MM-dd') : toText(row[index])
      })

      return record
    })
}

function appendRecords(tab, status, userId, records, savedAt) {
  var columns = META_COLUMNS.concat(tab.fields)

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

    var isNewSheet = sheet.getLastRow() === 0

    if (isNewSheet) {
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
      if (isNewSheet) formatSheet(sheet, columns)
      formatRows(spreadsheet.getId(), sheet.getSheetId(), result.updates.updatedRange, records.length, columns.length, status)
    } catch (error) {
      // The rows are already saved: a missing format must not be reported as a failed backup
      console.error('format_failed: ' + error)
    }
  } finally {
    lock.releaseLock()
  }

  return records.length
}

/** Formats the last `rowCount` rows of `updatedRange`, so a header written in the same call is left alone. */
function formatRows(spreadsheetId, sheetId, updatedRange, rowCount, columnCount, status) {
  var lastRow = Number(updatedRange.match(/(\d+)$/)[1])
  var color = STATUS_COLORS[status]

  // An inserted row copies the format of the row above it, so every property is always sent.
  // Without a color, the one that was copied is cleared.
  var format = { wrapStrategy: 'CLIP', verticalAlignment: 'TOP' }

  if (color) format.backgroundColorStyle = { rgbColor: toRgb(color) }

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
            fields: 'userEnteredFormat(backgroundColorStyle,wrapStrategy,verticalAlignment)',
          },
        },
        {
          updateDimensionProperties: {
            range: { sheetId: sheetId, dimension: 'ROWS', startIndex: lastRow - rowCount, endIndex: lastRow },
            properties: { pixelSize: ROW_HEIGHT },
            fields: 'pixelSize',
          },
        },
      ],
    },
    spreadsheetId
  )
}

/** Run once from the editor to format tabs that already have data. Only changes the look, never the values. */
function formatAllSheets() {
  Object.keys(TABS).forEach(function (type) {
    var tab = TABS[type]
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tab.name)

    if (sheet) formatSheet(sheet, META_COLUMNS.concat(tab.fields))
  })
}

function formatSheet(sheet, columns) {
  sheet.setFrozenRows(1)
  sheet.getRange(1, 1, 1, columns.length).setFontWeight('bold').setBackground('#e8eaed')

  columns.forEach(function (column, index) {
    sheet.setColumnWidth(index + 1, COLUMN_WIDTHS[column] || DEFAULT_COLUMN_WIDTH)
  })

  collapseRows(sheet)
}

/** Shows every record on one line and hides the text that does not fit in its cell. */
function collapseRows(sheet) {
  var rowCount = sheet.getLastRow() - 1

  if (rowCount < 1) return

  sheet
    .getRange(2, 1, rowCount, sheet.getLastColumn())
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP)
    .setVerticalAlignment('top')
  sheet.setRowHeightsForced(2, rowCount, ROW_HEIGHT)
}

/**
 * Runs by itself when a cell is selected: shows its full text on several lines and closes the previous one.
 * All rows are closed instead of remembering the last one, so a missed event is repaired by the next click.
 */
function onSelectionChange(e) {
  var range = e.range
  var sheet = range.getSheet()
  var isBackupTab = Object.keys(TABS).some(function (type) {
    return TABS[type].name === sheet.getName()
  })

  if (!isBackupTab) return

  collapseRows(sheet)

  var isSingleCell = range.getNumRows() === 1 && range.getNumColumns() === 1

  if (!isSingleCell || range.getRow() === 1 || range.isBlank()) return

  range.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
  SpreadsheetApp.flush()
  sheet.autoResizeRows(range.getRow(), 1)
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
