/* Reads the caption stamped on a photo. Runs on this device: no photo is sent anywhere.
   Text reader: Tesseract (tesseract.js-core 7.0.0 and the English tessdata_fast model), Apache License 2.0, see LICENSE.txt. */
const SIMD=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);
const ready=(async()=>{
  importScripts("eng.js",WebAssembly.validate(SIMD)?"tesseract-core-simd-lstm.wasm.js":"tesseract-core-lstm.wasm.js");
  const M=await TesseractCore({print(){},printErr(){}});
  M.FS.writeFile("./eng.traineddata",Uint8Array.from(atob(self.ENG_MODEL),c=>c.charCodeAt(0)));
  self.ENG_MODEL="";
  const api=new M.TessBaseAPI();
  if(api.Init(null,"eng",1))throw new Error("reader did not start");
  api.SetVariable("tessedit_pageseg_mode","6");api.SetVariable("user_defined_dpi","150");
  return{M,api};
})();
ready.catch(()=>{});
onmessage=async e=>{
  const{id,w,h,gray}=e.data;
  try{
    const{M,api}=await ready,head=new TextEncoder().encode(`P5\n${w} ${h}\n255\n`),f=new Uint8Array(head.length+gray.length);
    f.set(head);f.set(gray,head.length);M.FS.writeFile("/input",f);
    if(api.SetImageFile(1,0)===1)throw new Error("image");
    api.Recognize(null);postMessage({id,tsv:api.GetTSVText(0)});
  }catch(x){postMessage({id,error:String(x&&x.message||x)})}
};
