export interface ParsedDriveLink {
  fileId: string | null;
  embedUrl: string;
  isValid: boolean;
  isFolder?: boolean;
}

/**
 * Converte links de compartilhamento do Google Drive para o formato embed:
 * Arquivos:
 * - https://drive.google.com/file/d/ID/view?usp=sharing -> /file/d/ID/preview
 * - https://drive.google.com/open?id=ID -> /file/d/ID/preview
 * Pastas:
 * - https://drive.google.com/drive/folders/ID?usp=sharing -> /embeddedfolderview?id=ID#grid
 */
export function convertGoogleDriveUrl(rawInput: string): ParsedDriveLink {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { fileId: null, embedUrl: '', isValid: false };
  }

  // Padrão de pasta /drive/folders/ID ou /folders/ID
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (folderMatch?.[1]) {
    const folderId = folderMatch[1];
    return {
      fileId: folderId,
      embedUrl: `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`,
      isValid: true,
      isFolder: true,
    };
  }

  // Padrão embeddedfolderview?id=ID
  if (trimmed.includes('embeddedfolderview')) {
    const embeddedFolderMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (embeddedFolderMatch?.[1]) {
      const folderId = embeddedFolderMatch[1];
      return {
        fileId: folderId,
        embedUrl: `https://drive.google.com/embeddedfolderview?id=${folderId}#grid`,
        isValid: true,
        isFolder: true,
      };
    }
  }

  // Padrão /file/d/ID/
  const filePathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (filePathMatch?.[1]) {
    const fileId = filePathMatch[1];
    return {
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      isValid: true,
      isFolder: false,
    };
  }

  // Padrão ?id=ID ou &id=ID
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryIdMatch?.[1]) {
    const fileId = queryIdMatch[1];
    return {
      fileId,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      isValid: true,
      isFolder: false,
    };
  }

  // Caso o usuário cole apenas o ID do arquivo do Google Drive
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return {
      fileId: trimmed,
      embedUrl: `https://drive.google.com/file/d/${trimmed}/preview`,
      isValid: true,
      isFolder: false,
    };
  }

  return { fileId: null, embedUrl: trimmed, isValid: false };
}

export function isGoogleDriveFolderUrl(url: string): boolean {
  return /\/folders\/|embeddedfolderview/i.test(url);
}

export interface BatchDriveLinkMatch {
  rawUrl: string;
  fileId: string;
  embedUrl: string;
}

/**
 * Extrai múltiplos links individuais de arquivos do Google Drive a partir de um texto colado.
 */
export function extractGoogleDriveLinksFromText(rawText: string): {
  files: BatchDriveLinkMatch[];
  hasFolderLinks: boolean;
} {
  const seenIds = new Set<string>();
  const files: BatchDriveLinkMatch[] = [];
  let hasFolderLinks = false;

  const tokens = rawText
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  for (const token of tokens) {
    const parsed = convertGoogleDriveUrl(token);
    if (!parsed.isValid || !parsed.fileId) continue;

    if (parsed.isFolder) {
      hasFolderLinks = true;
      continue;
    }

    if (seenIds.has(parsed.fileId)) continue;
    seenIds.add(parsed.fileId);

    files.push({
      rawUrl: token.startsWith('http')
        ? token
        : `https://drive.google.com/file/d/${parsed.fileId}/view?usp=sharing`,
      fileId: parsed.fileId,
      embedUrl: parsed.embedUrl,
    });
  }

  return { files, hasFolderLinks };
}

export interface ParsedYouTubeInput {
  mode: 'video' | 'playlist' | 'search';
  embedUrl: string;
  externalUrl: string;
  videoId?: string;
}

export function extractYouTubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const match =
    trimmed.match(
      /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/
    ) || (/^[a-zA-Z0-9_-]{11}$/.test(trimmed) ? [trimmed, trimmed] : null);

  return match?.[1] ?? null;
}

export function isDirectVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/\.(mp4|webm|ogg|m4v)(\?.*)?$/i.test(trimmed)) return true;
  if (
    /googleapis\.com\/drive\/v3\/files\/[a-zA-Z0-9_-]+/i.test(trimmed) &&
    /[?&]alt=media\b/i.test(trimmed)
  ) {
    return true;
  }
  return false;
}

/**
 * Converte links do YouTube ou termos de busca para modo /embed dentro da TV
 */
export function parseYouTubeInput(rawInput: string): ParsedYouTubeInput | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Playlist explícita
  const listMatch = trimmed.match(/[?&]list=([a-zA-Z0-9_-]+)/);

  // Links de vídeo: watch?v=, youtu.be/, /embed/, /shorts/, /live/
  const videoId = extractYouTubeVideoId(trimmed);

  if (videoId) {
    return {
      mode: 'video',
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
      externalUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  if (listMatch?.[1]) {
    const listId = listMatch[1];
    return {
      mode: 'playlist',
      embedUrl: `https://www.youtube.com/embed/videoseries?list=${listId}&autoplay=1`,
      externalUrl: `https://www.youtube.com/playlist?list=${listId}`,
    };
  }

  // Busca por termo
  const encoded = encodeURIComponent(trimmed);
  return {
    mode: 'search',
    embedUrl: `https://www.youtube.com/embed?listType=search&list=${encoded}`,
    externalUrl: `https://www.youtube.com/results?search_query=${encoded}`,
  };
}

export function buildGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}
