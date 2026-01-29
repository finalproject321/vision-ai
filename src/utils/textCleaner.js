/**
 * Clean and normalize text content
 * @param {string} text - Raw text input
 * @returns {string} Cleaned text
 */
export function cleanText(text) {
    if (!text || typeof text !== 'string') {
        return '';
    }

    return text
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/[^\w\s\.,!?;:()\-'|\[\]{}_@#%\/]/g, '')
        .trim()
        .substring(0, 20000);
}

/**
 * Truncate text to specific length with ellipsis
 * @param {string} text - Input text
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 15000) {
    if (!text || text.length <= maxLength) {
        return text;
    }

    return text.substring(0, maxLength) + '...';
}

/**
 * Remove URLs from text
 * @param {string} text - Input text
 * @returns {string} Text without URLs
 */
export function removeUrls(text) {
    return text.replace(/https?:\/\/\S+/g, '');
}

/**
 * Count words in text
 * @param {string} text - Input text
 * @returns {number} Word count
 */
export function countWords(text) {
    if (!text) return 0;
    return text.trim().split(/\s+/).length;
}
