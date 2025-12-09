/**
 * Utility functions for processing contract text and finding text ranges
 */

export interface TextRange {
  start: number;
  end: number;
}

/**
 * Finds text ranges in a contract using flexible matching
 */
export function findTextRanges(
  text: string,
  startWords: string,
  endWords: string
): TextRange | null {
  // First try exact matching
  const lowerText = text.toLowerCase();
  const lowerStart = startWords.toLowerCase();
  const lowerEnd = endWords.toLowerCase();
  
  let startIndex = lowerText.indexOf(lowerStart);
  if (startIndex !== -1) {
    const endIndex = lowerText.indexOf(lowerEnd, startIndex);
    if (endIndex !== -1) {
      return {
        start: startIndex,
        end: endIndex + endWords.length,
      };
    }
  }

  // If exact match fails, try flexible regex-based matching
  const escapeRegex = (str: string) => {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  const createFlexiblePattern = (phrase: string) => {
    const words = phrase.trim().split(/\s+/).map(word => escapeRegex(word));
    return words.join('\\s*[\\s.,;:!?()\\[\\]\\-*"\']*\\s*');
  };

  const flexibleStartPattern = createFlexiblePattern(startWords);
  const flexibleEndPattern = createFlexiblePattern(endWords);

  const startRegex = new RegExp(flexibleStartPattern, 'i');
  const startMatch = text.match(startRegex);
  
  if (!startMatch) return null;

  const flexibleStartIndex = startMatch.index!;
  const textFromStart = text.slice(flexibleStartIndex);
  const endRegex = new RegExp(flexibleEndPattern, 'i');
  const endMatch = textFromStart.match(endRegex);
  
  if (!endMatch) return null;

  const flexibleEndIndex = flexibleStartIndex + endMatch.index! + endMatch[0].length;

  return {
    start: flexibleStartIndex,
    end: flexibleEndIndex,
  };
}
