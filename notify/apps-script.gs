// Google Apps Script: emails the admin (the account that deploys this script) when someone asks
// for access to the monthly report editor, and when someone fills in branches of a report.
// Sent from the admin's own Gmail, to themselves. The report's text is never sent here: only who,
// which branches and which month.
// Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Put the /exec URL in NOTIFY_URL.
// After changing this code: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy
// (the URL stays the same).
function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out('bad request'); }
  if (!d.name || !d.email) return out('missing fields');
  // at most 60 emails a day, so the public URL can't be used to flood the inbox
  var cache = CacheService.getScriptCache(), key = 'n' + new Date().toISOString().slice(0, 10);
  var n = Number(cache.get(key) || 0);
  if (n >= 60) return out('limit');
  cache.put(key, String(n + 1), 21600);
  var esc = function (s) { return String(s || '').replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var link = /^https:\/\//.test(String(d.site || '')) ? String(d.site) : '';
  if (d.type === 'filled') {
    var branches = (Array.isArray(d.branches) ? d.branches : []).slice(0, 10).map(function (b) { return String(b).slice(0, 40); });
    if (!branches.length || !d.month) return out('missing fields');
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'הדוח החודשי: ' + String(d.name).slice(0, 60) + ' מילא/ה את ' + branches.join(', ') + ' (' + String(d.month).slice(0, 20) + ')',
      htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px">' +
        '<p><b>' + esc(d.name) + '</b> (' + esc(d.email) + ') מילא/ה או עדכן/ה בדוח של <b>' + esc(d.month) + '</b>:</p>' +
        '<ul>' + branches.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
        (link ? '<p><a href="' + esc(link) + '">לפתיחת הדוח באתר</a></p>' : '') + '</div>'
    });
    return out('ok');
  }
  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: 'בקשת הרשאה חדשה לדוח החודשי: ' + String(d.name).slice(0, 80),
    htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px">' +
      '<p><b>' + esc(d.name) + '</b> ביקש/ה הרשאה לעורך הדוח החודשי.</p>' +
      '<p>מייל: ' + esc(d.email) + '<br>תפקיד: ' + esc(d.role) + '</p>' +
      (link ? '<p><a href="' + esc(link) + '">לאישור באתר ← ניהול משתמשים</a></p>' : '') + '</div>'
  });
  return out('ok');
}
function out(s) { return ContentService.createTextOutput(s); }
