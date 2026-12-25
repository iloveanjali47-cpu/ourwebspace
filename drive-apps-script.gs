/**
 * Google Apps Script — Shivam ♥ Anjali Google Drive Gallery Bridge
 *
 * SETUP (takes ~1 minute):
 * 1. Open https://script.google.com and click "New project".
 * 2. Paste this entire file into Code.gs.
 * 3. Replace YOUR_GOOGLE_DRIVE_FOLDER_ID below with the ID from your
 *    Google Drive folder URL: https://drive.google.com/drive/folders/<FOLDER_ID>
 * 4. Make sure the folder sharing is set to "Anyone with the link -> Viewer"
 *    so photos & videos display directly on the website.
 * 5. Click Deploy -> New deployment -> Type: Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into GOOGLE_DRIVE_CONFIG.APPS_SCRIPT_URL
 *    at the top of app.js!
 */

const FOLDER_ID = "YOUR_GOOGLE_DRIVE_FOLDER_ID";

function getMediaItem(file) {
  const id = file.getId();
  const mimeType = file.getMimeType();
  const isVideo = mimeType.indexOf("video/") === 0;
  return {
    id: id,
    name: file.getName(),
    mimeType: mimeType,
    caption: file.getDescription() || file.getName().replace(/\.[^/.]+$/, ""),
    createdAt: file.getDateCreated().getTime(),
    viewUrl: isVideo
      ? "https://drive.google.com/uc?export=download&id=" + id
      : "https://drive.google.com/thumbnail?id=" + id + "&sz=w1600",
    downloadUrl: "https://drive.google.com/uc?export=download&id=" + id,
  };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  try {
    const folder = DriveApp.getFolderById(FOLDER_ID);
    const files = folder.getFiles();
    const items = [];

    while (files.hasNext()) {
      const file = files.next();
      const mime = file.getMimeType();
      if (mime.indexOf("image/") === 0 || mime.indexOf("video/") === 0) {
        items.push(getMediaItem(file));
      }
    }

    items.sort(function (a, b) {
      return b.createdAt - a.createdAt;
    });

    return jsonResponse({ items: items });
  } catch (err) {
    return jsonResponse({ error: String(err), items: [] });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");

    if (body.action === "upload") {
      const folder = DriveApp.getFolderById(FOLDER_ID);
      const bytes = Utilities.base64Decode(body.data);
      const blob = Utilities.newBlob(
        bytes,
        body.mimeType || "application/octet-stream",
        body.name || "memory-" + Date.now()
      );
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      if (body.caption) {
        file.setDescription(body.caption);
      }
      return jsonResponse({ item: getMediaItem(file) });
    }

    if (body.action === "delete" && body.id) {
      const file = DriveApp.getFileById(body.id);
      file.setTrashed(true);
      return jsonResponse({ deleted: true });
    }

    return jsonResponse({ error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ error: String(err) });
  }
}
