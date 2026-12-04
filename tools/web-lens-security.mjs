// Development-only security gate. Never packaged into the game.
export const forbiddenCaptureTokens = [
  'getUserMedia', 'getDisplayMedia', 'ImageCapture', 'mediaDevices',
  'captureStream', 'MediaRecorder', 'createMediaStreamSource'
];
export function assertWebLensSafe(name, bytes) {
  // Scan every production file, not just JavaScript extensions. Decode common
  // literal escapes as well, so bracket notation or escaped spellings fail too.
  const text=bytes.toString('utf8').replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})/gi,(_m,u,x)=>String.fromCharCode(parseInt(u||x,16))).toLowerCase();
  for(const token of forbiddenCaptureTokens)if(text.includes(token.toLowerCase()))
    throw new Error(`Web Lens security: forbidden capture API ${token} in ${name}`);
}
