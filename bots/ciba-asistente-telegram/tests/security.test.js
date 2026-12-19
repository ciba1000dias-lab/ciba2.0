import test from "node:test";
import assert from "node:assert/strict";
import { hasAdminToken, hasTelegramSecret, validTelegramSecret } from "../security.js";

test("acepta secreto válido de webhook con formato Telegram",()=>{
 assert.equal(validTelegramSecret("CIBA_webhook_secret-2026"),true);
});
test("rechaza secreto vacío, excesivo o con caracteres no permitidos",()=>{
 assert.equal(validTelegramSecret(""),false);
 assert.equal(validTelegramSecret("contains spaces"),false);
 assert.equal(validTelegramSecret("x".repeat(257)),false);
});
test("valida el encabezado secreto de Telegram",()=>{
 const request=new Request("https://worker.example/",{headers:{"X-Telegram-Bot-Api-Secret-Token":"token_123"}});
 assert.equal(hasTelegramSecret(request,"token_123"),true);
 assert.equal(hasTelegramSecret(request,"wrong"),false);
 assert.equal(hasTelegramSecret(request,""),false);
});
test("exige bearer administrativo suficientemente largo",()=>{
 const token="admin-token-with-at-least-24-characters";
 const request=new Request("https://worker.example/setup",{headers:{Authorization:"Bearer "+token}});
 assert.equal(hasAdminToken(request,token),true);
 assert.equal(hasAdminToken(request,"another-admin-token-with-24-chars"),false);
 assert.equal(hasAdminToken(new Request("https://worker.example/setup"),token),false);
 assert.equal(hasAdminToken(request,"short"),false);
});
