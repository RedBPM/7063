// Which passcodes open the doors. The passcodes are never kept here, only a slow, one-way fingerprint of each (the list is in config.js).
import {tidy} from './net.js';
import {PASSCODES} from '../config.js';
export async function fingerprint(word){const te=new TextEncoder(),k=await crypto.subtle.importKey('raw',te.encode(tidy(word)),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('warehouse-passcode/v1'),iterations:900000},k,128);return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
// until the list has something in it, any passcode works
export const allowed=async word=>!PASSCODES.length||PASSCODES.includes(await fingerprint(word));
