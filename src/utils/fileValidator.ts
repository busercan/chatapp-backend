import path from "path";
import { FILE_RULES, MAX_FILE_COUNT, MAX_FILE_SIZE } from "../config/constant";

export function validateAttachments(
  attachments: { fileName: string; type: string; size: number }[]
) {
  if (attachments.length > MAX_FILE_COUNT) {
    return `Bir mesajda en fazla ${MAX_FILE_COUNT} dosya yüklenebilir.`;
  }

  const totalSize = attachments.reduce((acc, f) => acc + f.size, 0);
  if (totalSize > MAX_FILE_SIZE) {
    return `Toplam dosya boyutu ${(MAX_FILE_SIZE / 1024 / 1024).toFixed(0)} MB'ı aşamaz.`;
  }

  for (const file of attachments) {
    const ext = path.extname(file.fileName || "").replace(".", "").toLowerCase();
    const mimeType = (file.type || "").toLowerCase();

    const matchedCategory = Object.values(FILE_RULES).find(rule => {
      const byExt = rule.extensions.includes(ext);
      const byMime = rule.extensions.some(e => mimeType.includes(e));
      return byExt || byMime;
    });

    if (!matchedCategory) {
      return `Dosya türü (${mimeType || ext}) desteklenmiyor.`;
    }

    const maxBytes = matchedCategory.maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      return `${file.fileName} ${matchedCategory.maxSizeMB} MB limitini aşıyor.`;
    }
  }

  return null; 
}
