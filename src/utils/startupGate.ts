// A visible intro closes only after explicit acknowledgement AND a ready destination.
// Direct links and previously acknowledged launches only wait for application readiness.
export function createStartupGate(onFinish:()=>void,introVisible:boolean){
  let ready=false,acknowledged=!introVisible,finished=false;
  const finish=()=>{
    if(!ready||!acknowledged||finished)return;
    finished=true;
    onFinish();
  };
  return {
    appReady(){ready=true;finish()},
    skip(){acknowledged=true;finish()},
  };
}
