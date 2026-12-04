// Google Apps Script: emails the admin (the account that deploys this script) when someone asks
// for access to the monthly report editor. Sent from the admin's own Gmail, to themselves.
// Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Put the /exec URL in NOTIFY_URL.
function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out('bad request'); }
  if (!d.name || !d.email) return out('missing fields');
  // at most 30 emails a day, so the public URL can't be used to flood the inbox
  var cache = CacheService.getScriptCache(), key = 'n' + new Date().toISOString().slice(0, 10);
  var n = Number(cache.get(key) || 0);
  if (n >= 30) return out('limit');
  cache.put(key, String(n + 1), 21600);
  var esc = function (s) { return String(s || '').replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: 'בקשת הרשאה חדשה לדוח החודשי: ' + String(d.name).slice(0, 80),
    htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px">' +
      '<p><b>' + esc(d.name) + '</b> ביקש/ה הרשאה לעורך הדוח החודשי.</p>' +
      '<p>מייל: ' + esc(d.email) + '<br>תפקיד: ' + esc(d.role) + '</p>' +
      '<p><a href="' + esc(d.site) + '">לאישור באתר ← ניהול משתמשים</a></p></div>'
  });
  return out('ok');
}
function out(s) { return ContentService.createTextOutput(s); }
