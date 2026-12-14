import {deviceAlerts,rememberAlerts} from "./deviceAlerts";

test("restore previous opt-in only for this account and never prompt on login",async()=>{
  const saved=[];
  function mock(obj,key,value) {
    const old=Object.getOwnPropertyDescriptor(obj,key);
    saved.push(()=>old?Object.defineProperty(obj,key,old):delete obj[key]);
    Object.defineProperty(obj,key,{configurable:true,value});
  }
  const permission=jest.fn();
  const subscribe=jest.fn(async()=>({endpoint:"device"}));
  const request=jest.fn(async()=>({ok:true}));
  try {
    mock(window,"isSecureContext",true);
    mock(window,"Notification",{permission:"granted",requestPermission:permission});
    mock(window,"PushManager",{});
    const reg={pushManager:{getSubscription:async()=>null,subscribe}};
    mock(navigator,"serviceWorker",{getRegistration:async()=>reg,ready:Promise.resolve(reg)});
    const check=id=>deviceAlerts(id,request,()=>new Uint8Array(),()=>true);
    rememberAlerts(1,true);
    expect(await check(2)).toBe("off");
    expect(await check(1)).toBe("on");
    rememberAlerts(1,false);
    expect(await check(1)).toBe("off");
    expect(subscribe).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledTimes(1);
    expect(permission).not.toHaveBeenCalled();
  } finally {saved.forEach(fn=>fn());localStorage.clear();}
});
