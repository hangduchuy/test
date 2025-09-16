// UTF16 string input

export function convertValidChars(searchInput: string): string {
  return searchInput.toLowerCase();
}

export function findPrefixRange(prefix: string): [string, string] {
  const posn = prefix.charCodeAt(prefix.length - 1);
  const suffix = String.fromCharCode(posn === 0 ? 0 : posn - 1);
   
  return [prefix.slice(0, prefix.length - 1) + suffix + String.fromCharCode(0xFFFF - 1), prefix + String.fromCharCode(0xFFFF - 1)];
}

export function getLastTimeUpdateString(time: Date): string {
  // change timezone 0 to system timezone
  const updateTime = new Date();
  updateTime.setTime(time.getTime() - new Date().getTimezoneOffset() * 1000 * 60 + 1);
  return updateTime.toISOString();
}
