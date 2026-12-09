export const portfolioImageTypes=['image/png','image/jpeg','image/webp'];
export const portfolioImageLimit=8*1024*1024;
let opening;

function openDatabase(){
  opening??=new Promise((resolve,reject)=>{
    const request=indexedDB.open('shiori-canva-recipe-book-portfolio',1);
    const rejectOpen=()=>reject(new Error('作品画像の保存領域を利用できません。'));
    const timer=setTimeout(rejectOpen,2000);
    request.onupgradeneeded=()=>request.result.createObjectStore('images');
    request.onsuccess=()=>{
      clearTimeout(timer);
      resolve(request.result);
    };
    request.onerror=request.onblocked=()=>{clearTimeout(timer);rejectOpen();};
  });
  return opening;
}
async function operate(mode,operation){
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('images',mode);
    const request=operation(tx.objectStore('images'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error??new Error('作品画像の保存に失敗しました。'));
  });
}
export const readPortfolioImage=id=>operate('readonly',store=>store.get(id));
export const writePortfolioImage=(id,file)=>operate('readwrite',store=>file?store.put(file,id):store.delete(id));
