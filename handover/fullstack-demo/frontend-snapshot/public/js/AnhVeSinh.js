'use strict';
// Keep image blobs out of the shared business snapshot and browser storage quota.
function cleaningPhotoStore(key,value){
    return new Promise((resolve,reject)=>{
        const request=indexedDB.open('pawnest-cleaning-photos',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('photos');
        request.onerror=()=>reject(Error('Không mở được bộ nhớ ảnh cục bộ.'));
        request.onblocked=()=>reject(Error('Hãy đóng tab cũ rồi thử lưu ảnh lại.'));
        request.onsuccess=()=>{
            const database=request.result;
            const transaction=database.transaction('photos',value===undefined?'readonly':'readwrite');
            const photos=transaction.objectStore('photos');
            const operation=value===undefined?photos.get(key):photos.put(value,key);
            transaction.oncomplete=()=>{database.close();resolve(operation.result);};
            transaction.onabort=transaction.onerror=()=>{database.close();reject(Error('Không lưu được ảnh cục bộ. Hãy thử lại.'));};
        };
    });
}
function proofPanel(editable){
    return `<section class="clean-proof"><strong>Ảnh phòng sau vệ sinh</strong>
        <small>Ảnh lưu trên trình duyệt này, chưa tải lên máy chủ.${editable?' Cần một ảnh JPG, PNG hoặc WEBP, tối đa 5 MB.':''}</small>
        <img hidden alt="Phòng sau vệ sinh">
        ${editable?`<div><button type="button">Chụp ảnh</button><button type="button">Tải ảnh lên</button>
            <button type="button" hidden>Xóa ảnh</button></div>
            <input type="file" hidden capture="environment" accept="image/jpeg,image/png,image/webp">
            <input type="file" hidden accept="image/jpeg,image/png,image/webp">`:''}
        <small role="alert"></small></section>`;
}
function bindProof(row, prefix){
    const panel=document.querySelector('.clean-proof');
    if(!panel)return;
    const image=panel.querySelector('img'), error=panel.querySelector('[role=alert]');
    const [camera,upload,remove]=panel.querySelectorAll('button');
    if(!camera){
        if(row.proofKey?.startsWith(prefix)){
            cleaningPhotoStore(row.proofKey).then(src=>{
                src ||= sessionStorage.getItem(row.proofKey);
                if(!panel.isConnected)return;
                if(src){image.src=src;image.hidden=false;}
                else error.textContent='Không tìm thấy ảnh trên trình duyệt này.';
            }).catch(e=>{if(panel.isConnected)error.textContent=e.message;});
        }else error.textContent='Không có ảnh trong phạm vi nhân viên này.';
        return;
    }
    let pending=false;
    function preview(src){
        if(src)image.src=src;
        else image.removeAttribute('src');
        remove.hidden=image.hidden=!src;
        camera.textContent=src?'Chụp lại':'Chụp ảnh';
        upload.textContent=src?'Thay ảnh':'Tải ảnh lên';
        error.textContent='';
    }
    remove.onclick=()=>preview('');
    panel.querySelectorAll('input').forEach((input,i)=>{
        [camera,upload][i].onclick=()=>input.click();
        input.onchange=async()=>{
            const file=input.files[0];
            input.value='';
            if(!file)return;
            if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>5*1024*1024){
                error.textContent='Chọn ảnh JPG, PNG hoặc WEBP tối đa 5 MB.';
                return;
            }
            pending=camera.disabled=upload.disabled=remove.disabled=true;
            try{
                const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
                const header=String.fromCharCode(...bytes);
                const type=header.startsWith('\xff\xd8\xff')?'image/jpeg':header.startsWith('\x89PNG')?'image/png':
                    header.startsWith('RIFF')&&header.slice(8)==='WEBP'?'image/webp':'';
                if(type!==file.type)throw Error();
                const bitmap=await createImageBitmap(file);
                const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height));
                const canvas=document.createElement('canvas');
                canvas.width=Math.max(1,Math.round(bitmap.width*scale));
                canvas.height=Math.max(1,Math.round(bitmap.height*scale));
                canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
                bitmap.close();
                preview(canvas.toDataURL('image/jpeg',0.84));
            }catch{error.textContent='Không đọc được ảnh. Hãy chọn ảnh hợp lệ.';}
            finally{pending=camera.disabled=upload.disabled=remove.disabled=false;}
        };
    });
    return {
        ready(){
            if(!pending&&!image.hidden)return true;
            error.textContent=pending?'Đang xử lý ảnh…':'Cần ảnh phòng trước khi hoàn thành.';
            return false;
        },
        async store(key=prefix+crypto.randomUUID()){
            await cleaningPhotoStore(key,image.src);
            return key;
        }
    };
}
