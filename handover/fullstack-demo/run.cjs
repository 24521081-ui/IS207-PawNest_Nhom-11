const {spawn}=require('node:child_process'),{randomBytes}=require('node:crypto'),path=require('node:path');
const target=path.join(__dirname,'runtime');
const child=spawn('C:/xampp/php/php.exe',['-d','session.save_path='+path.join(target,'sessions'),'-S','127.0.0.1:60940','-t',path.join(target,'public')],{cwd:target,windowsHide:true,stdio:'inherit',env:{...process.env,APP_ENV:'development',PAWNEST_ENV:'development',PAWNEST_DEMO:'1',PAWNEST_DEMO_PAYMENT:'1',PAWNEST_DEMO_PAYMENT_SECRET:randomBytes(32).toString('hex')}});
child.on('exit',code=>process.exitCode=code);
