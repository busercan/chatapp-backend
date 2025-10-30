export const MAX_FILE_SIZE = 12 * 1024 * 1024; // 10 MB
export const MAX_FILE_COUNT = 4; 
export const FILE_RULES = {
    audio: {
        extensions: ["mp3", "m4a", "aac", "wav", "ogg", "oga", "amr", "3gpp", "webm", "webm;codecs=opus"],
        maxSizeMB: 10,
    },
    iosPlayableAudio: {
        extensions: ["mp3", "m4a", "aac", "wav"],
        maxSizeMB: 10,
    },
    image: {
        extensions: ["jpg", "jpeg", "png", "gif", "bmp", "webp", "heif", "hevc"],
        maxSizeMB: 3,
    },
    video: {
        extensions: ["mp4", "mov", "webm", "quicktime", "mkv", "x-matroska", "x-msvideo", "x-m4v", "x-flv", "3gpp", "mp2t"],
        maxSizeMB: 50,
    },
    pdf: {
        extensions: ["pdf"],
        maxSizeMB: 10,
    },
    word: {
        extensions: ["doc", "docx"],
        maxSizeMB: 5,
    },
    excel: {
        extensions: ["xlsx", "xls"],
        maxSizeMB: 5,
    },
    zip: {
        extensions: ["zip"],
        maxSizeMB: 30,
    },
};

export const ALLOWED_REACTIONS = ["❤️", "😂", "👍", "😮", "😢"];