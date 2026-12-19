// A launch has one visual owner. Never dismiss until the application commits;
// the skip button bypasses only the minimum display time, not application readiness.
export function createStartupGate(onFinish:()=>void, introVisible:boolean){
  let ready=false, minimumElapsed=!introVisible, finished=false;
  const finish=()=>{
    if(!ready||!minimumElapsed||finished)return;
    finished=true;
    onFinish();
  };
  return {
    appReady(){ready=true;finish()},
    minimumElapsed(){minimumElapsed=true;finish()},
    skip(){minimumElapsed=true;finish()},
  };
}
