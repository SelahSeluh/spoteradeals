import QRCode from 'qrcode';
import jsQR from 'jsqr';

// Encode the exact case-sensitive server token, never a URL or shortened reference.
export function normalizeVoucherCode(value:unknown):string {
  return typeof value==='string'&&value.trim().length<=256?value.trim():'';
}

export const quietZone=4;
export function buildVoucherSymbol(value:string){
  const code=normalizeVoucherCode(value);
  if(!code)return null;
  try{
    const {modules}=QRCode.create(code,{errorCorrectionLevel:'H'});
    const size=modules.size+quietZone*2;
    let path='';
    for(let row=0;row<modules.size;row++){
      let col=0;
      while(col<modules.size){
        if(!modules.data[row*modules.size+col]){col++;continue;}
        const begin=col;
        while(col<modules.size&&modules.data[row*modules.size+col])col++;
        path+=`M${begin+quietZone} ${row+quietZone}h${col-begin}v1h-${col-begin}z`;
      }
    }
    return {size,path};
  }catch{return null;}
}

// Software decoding is independent of Google Play Services, BarcodeDetector,
// device vendor, browser barcode APIs and cloud services.
export function decodeVoucherPixels(data:Uint8ClampedArray,width:number,height:number){
  if(width<1||height<1||data.length!==width*height*4)return '';
  try{return normalizeVoucherCode(jsQR(data,width,height,{inversionAttempts:'attemptBoth'})?.data);}
  catch{return '';}
}
export function decodeVoucherFrame(canvas:HTMLCanvasElement,source:CanvasImageSource,width:number,height:number,maxDimension=1000){
  if(!width||!height)return '';
  const scale=Math.min(1,maxDimension/Math.max(width,height));
  const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(!context)return '';
  context.drawImage(source,0,0,w,h);
  return decodeVoucherPixels(context.getImageData(0,0,w,h).data,w,h);
}
export function decodeVoucherPhoto(file:File):Promise<string>{
  if(file.size>20*1024*1024)return Promise.reject(new Error('Choose a QR image smaller than 20 MB, or enter the code manually.'));
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),image=new Image();
    const finish=()=>URL.revokeObjectURL(url);
    image.onload=()=>{
      try{
        const canvas=document.createElement('canvas');
        resolve(decodeVoucherFrame(canvas,image,image.naturalWidth,image.naturalHeight,1600));
      }catch{reject(new Error('This image could not be read. Choose a PNG or JPEG screenshot, or enter the code manually.'));}
      finally{finish();}
    };
    image.onerror=()=>{finish();reject(new Error('This image could not be opened. Choose a PNG or JPEG screenshot, or enter the code manually.'));};
    image.src=url;
  });
}
