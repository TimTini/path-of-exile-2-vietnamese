import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const dir=path.dirname(fileURLToPath(import.meta.url));
const [action,folder]=process.argv.slice(2);
const game=fs.realpathSync.native(folder);
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8').replace(/^\uFEFF/,''));
const original=read('original.json'), target=read('checksums.json').files;
const idx='Bundles2/_.index.bin';
const files=Object.keys(original).filter(x=>x!==idx).sort().concat(idx);
assert.deepEqual(Object.keys(original).sort(),Object.keys(target).sort());
assert.equal(files.length,209);
assert.equal(original[idx],read('checksums.json').index);
const home=path.join(path.dirname(game),path.basename(game)+'.PoE2-VietHoa');
const backup=path.join(home,'original-'+original[idx].slice(0,16)+'-209');
const pkg=path.join(dir,'package');
function safe(p){
 if(fs.lstatSync(p).isSymbolicLink()) throw Error('Không hỗ trợ liên kết hoặc junction: '+p);
}
function file(root,key){
 let p=root;
 for(const part of key.split('/')){
  assert(part && part!=='.' && part!=='..' && !/[\\:]/.test(part));
  p=path.join(p,part);
  safe(p);
 }
 return p;
}
function hash(root,key){
 const p=file(root,key);
 assert(fs.statSync(p).isFile());
 return createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}
function verify(root,manifest){
 safe(root);
 for(const k of files) if(hash(root,k)!==manifest[k]) throw Error('Sai SHA-256: '+k);
}
function idle(){
 const output=execFileSync(path.join(process.env.SystemRoot,'System32','tasklist.exe'),['/fo','csv','/nh'],{windowsHide:true});
 if(/^"PathOfExile/im.test(output.toString())) throw Error('Hãy đóng Path of Exile trước.');
}
function space(root,bytes){
 const s=fs.statfsSync(root);
 if(s.bavail*s.bsize<bytes)throw Error('Không đủ dung lượng trống tại '+root);
}
function copy(root,dest,k){
 const p=path.join(dest,k);
 fs.mkdirSync(path.dirname(p),{recursive:true});
 fs.copyFileSync(file(root,k),p,fs.constants.COPYFILE_EXCL);
}
function main(){
 assert(['check','install','restore'].includes(action));
 idle();
 console.log('Đang kiểm tra phiên bản và 209 tệp…');
 const before={};
 for(const k of [idx,...files.slice(0,-1)]){
  const h=hash(game,k);
  if(h!==original[k] && h!==target[k])throw Error('Phiên bản khác hoặc tệp đã thay đổi: '+k+'. Hãy xác minh game bằng Epic Games Launcher.');
  before[k]=h;
 }
 const clean=files.every(k=>before[k]===original[k]);
 const installed=files.every(k=>before[k]===target[k]);
 if(action==='check'){
  console.log(clean?'Bản gốc tương thích.':installed?'Đã cài Việt hóa.':'Cài đặt dở dang. Hãy chọn Khôi phục.');
  return;
 }
 const install=action==='install';
 if(install && installed || !install && clean){console.log(install?'Đã cài Việt hóa.':'Game đã ở trạng thái gốc.');return}
 if(install && !clean)throw Error('Hãy khôi phục trước khi cài lại.');
 fs.mkdirSync(home,{recursive:true});safe(home);
 const buildSpace=5*1024**3;
 if(install){
  space(dir,buildSpace);
  space(home,6*1024**3+(path.parse(dir).root===path.parse(home).root?buildSpace:0));
 }else space(home,1024**3);
 const work=fs.mkdtempSync(path.join(home,'stage-'));
 const undo=path.join(work,'undo');
 const stage=path.join(work,'files');
 let keep=false;
 try{
  if(install && !fs.existsSync(backup)){
   console.log('Đang sao lưu bản gốc…');
   const tmp=path.join(work,'backup');
   for(const k of files)copy(game,tmp,k);
   verify(tmp,original);
   fs.renameSync(tmp,backup);
  }
  if(!fs.existsSync(backup))throw Error('Thiếu bản sao lưu. Hãy xác minh game bằng Epic Games Launcher.');
  verify(backup,original);
  console.log('Bản sao lưu: '+backup);
  if(install){
   console.log('Đang dựng gói trên bản sao…');
   execFileSync(process.execPath,[path.join(dir,'build.mjs'),backup],{stdio:'inherit',windowsHide:true});
  }
  const expected=install?target:original;
  console.log('Đang xác minh gói trước khi ghi…');
  for(const k of files)copy(install?pkg:backup,stage,k);
  verify(stage,expected);
  verify(game,before);idle();
  console.log(install?'Đang cài Việt hóa…':'Đang khôi phục…');
  const done=[];
  try{
   for(const k of files){
    if(before[k]===expected[k])continue;
    if(k===idx)idle();
    const dest=file(game,k),save=path.join(undo,k);
    fs.mkdirSync(path.dirname(save),{recursive:true});
    if(hash(game,k)!==before[k])throw Error('Tệp đã thay đổi: '+k);
    fs.linkSync(dest,save);
    fs.renameSync(file(stage,k),dest);done.push(k);
   }
   verify(game,expected);
  }catch(e){
   for(const k of done.reverse()){
    try{fs.renameSync(path.join(undo,k),path.join(game,k))}
    catch{keep=true}
   }
   if(keep)throw Error('Không hoàn tác được toàn bộ. Giữ thư mục cứu hộ: '+undo);
   verify(game,before);
   throw e;
  }
  console.log(install?'Đã cài và xác minh 209 tệp. Chọn English trong game.':'Đã khôi phục và xác minh 209 tệp gốc.');
 }finally{if(!keep)fs.rmSync(work,{recursive:true,force:true})}
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
