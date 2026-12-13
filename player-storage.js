/* Browser-local storage. Media blobs are never uploaded. */
(() => {
 const DB='milkdrop-player-local-v1';
 const request=req=>new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
 async function open(){const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore('data');return request(req);}
 async function run(mode,fn){const db=await open();try{const tx=db.transaction('data',mode),done=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Storage transaction failed'));});const value=await request(fn(tx.objectStore('data')));await done;return value;}finally{db.close();}}
 window.MilkdropLocal={get:key=>run('readonly',s=>s.get(key)),put:(key,value)=>run('readwrite',s=>s.put(value,key)),remove:key=>run('readwrite',s=>s.delete(key))};
})();