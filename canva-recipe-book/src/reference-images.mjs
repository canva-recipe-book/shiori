export const referenceSlots=3;
export const imageTypes=['image/png','image/jpeg','image/webp'];
export const maxImageBytes=8*1024*1024;
let databasePromise;

function database(){
  databasePromise??=new Promise((resolve,reject)=>{
    let request;
    try{request=indexedDB.open('shiori-canva-recipe-book',1);}
    catch(error){reject(error);return;}
    const timer=setTimeout(()=>reject(new Error('Image storage timed out')),2000);
    request.onupgradeneeded=()=>request.result.createObjectStore('recipe05-references');
    request.onsuccess=()=>{
      clearTimeout(timer);
      request.result.onversionchange=()=>{
        request.result.close();
        databasePromise=undefined;
      };
      resolve(request.result);
    };
    request.onblocked=()=>{
      clearTimeout(timer);
      reject(new Error('Image storage blocked'));
    };
    request.onerror=()=>{
      clearTimeout(timer);
      reject(request.error??new Error('Image storage unavailable'));
    };
  });
  return databasePromise;
}

async function transaction(mode,run){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('recipe05-references',mode);
    const result=run(tx.objectStore('recipe05-references'));
    tx.oncomplete=()=>resolve(result?.());
    tx.onabort=()=>reject(tx.error??new Error('Image storage unavailable'));
  });
}
export async function readReferenceImages(){
  try{
    const files=await transaction('readonly',store=>{
      const requests=Array.from({length:referenceSlots},(_,index)=>store.get(index));
      return ()=>requests.map(request=>request.result??null);
    });
    return {files,available:true};
  }catch{return {files:Array(referenceSlots).fill(null),available:false};}
}
export function writeReferenceImage(index,file){
  return transaction('readwrite',store=>{
    if(file)store.put(file,index);
    else store.delete(index);
  });
}
