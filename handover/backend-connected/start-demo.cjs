const fs=require('node:fs'),path=require('node:path'),net=require('node:net'),{spawn}=require('node:child_process'),{randomBytes}=require('node:crypto');
const meta=JSON.parse(fs.readFileSync(path.join(__dirname,'environment.json'),'utf8'));
const target=meta.testRoot,runtime=JSON.parse(fs.readFileSync(path.join(target,'isolated-mysql/runtime.json'),'utf8'));
if(!runtime.isolated||[3306,3307].includes(runtime.port))throw Error('Refusing a non-isolated database target.');
const listening=port=>new Promise(resolve=>{const client=net.connect({host:'127.0.0.1',port});client.once('connect',()=>{client.destroy();resolve(true);});client.once('error',()=>resolve(false));});
function background(file,args,env,label){
 const out=fs.openSync(path.join(target,label+'.log'),'a'),err=fs.openSync(path.join(target,label+'-error.log'),'a');
 const child=spawn(file,args,{cwd:target,env,detached:true,windowsHide:true,stdio:['ignore',out,err]});child.unref();fs.closeSync(out);fs.closeSync(err);
}
(async()=>{
 if(!await listening(runtime.port)){
  background('C:/Program Files/MySQL/MySQL Server 8.4/bin/mysqld.exe',['--no-defaults','--basedir=C:/Program Files/MySQL/MySQL Server 8.4','--datadir='+runtime.datadir,'--port='+runtime.port,'--bind-address=127.0.0.1','--mysqlx=0','--skip-log-bin','--event-scheduler=OFF','--innodb-buffer-pool-size=67108864','--max-connections=30','--lower-case-table-names=1'],process.env,'mysql-restart');
  for(let attempt=0;attempt<30&&!await listening(runtime.port);attempt++)await new Promise(resolve=>setTimeout(resolve,500));
  if(!await listening(runtime.port))throw Error('Demo MySQL did not start. No data was reset.');
 }
 if(!await listening(60928)){
  fs.mkdirSync(path.join(target,'sessions'),{recursive:true});
  const env={...process.env,APP_ENV:'development',PAWNEST_ENV:'development',PAWNEST_DB_HOST:'127.0.0.1',PAWNEST_DB_PORT:String(runtime.port),PAWNEST_DEMO_PAYMENT:'1',PAWNEST_DEMO_PAYMENT_SECRET:randomBytes(32).toString('hex')};
  background('C:/xampp/php/php.exe',['-d','session.save_path='+path.join(target,'sessions'),'-S','127.0.0.1:60928','-t',path.join(target,'public')],env,'php-server');
 }
 console.log('http://127.0.0.1:60928/index.php?trang=dang-nhap&next=le-tan-lich-dat');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
