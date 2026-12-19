// Controles de autenticación para la administración y el webhook de Telegram.
function constantTimeEqual(left,right) {
 const a=String(left??""), b=String(right??"");
 let diff=a.length^b.length;
 const n=Math.max(a.length,b.length);
 for(let i=0;i<n;i++) diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
 return diff===0;
}
export function validTelegramSecret(secret) {
 return typeof secret==="string" && /^[A-Za-z0-9_-]{1,256}$/.test(secret);
}
export function hasTelegramSecret(request,expected) {
 if(!validTelegramSecret(expected)) return false;
 return constantTimeEqual(request.headers.get("X-Telegram-Bot-Api-Secret-Token")||"",expected);
}
export function hasAdminToken(request,expected) {
 if(typeof expected!=="string"||expected.length<24) return false;
 const header=request.headers.get("Authorization")||"";
 const match=header.match(/^Bearer\s+(.+)$/i);
 return Boolean(match && constantTimeEqual(match[1],expected));
}
