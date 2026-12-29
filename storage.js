// Keep prayer available even when persistent storage is blocked.
const memory = new Map();
export function read(key) {
  if (memory.has(key)) return memory.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem(key, String(value));
    memory.delete(key);
    return true;
  } catch {
    memory.set(key, String(value));
    return false;
  }
}
export function temporary() {
  return memory.size > 0;
}
