// A browser permission applies to the whole origin. Keep opt-in separate for each account.
const key = id => "pmms_push_enabled_" + id;
export function rememberAlerts(id,enabled) {
  if (id==null) return;
  try {
    if (enabled) localStorage.setItem(key(id),"1");
    else localStorage.removeItem(key(id));
  } catch { /* Private browsing can disable storage. */ }
}

export async function deviceAlerts(id,request,serverKey,current) {
  if (!window.isSecureContext) return "https";
  if (!("Notification" in window && "serviceWorker" in navigator && "PushManager" in window)) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "off";
  if (id==null) return "checking";
  let optedIn=false;
  try { optedIn=localStorage.getItem(key(id))==="1"; } catch {}
  let reg=await navigator.serviceWorker.getRegistration();
  let sub=await reg?.pushManager?.getSubscription();
  if (!current()) return "unknown";
  if (sub) {
    const result=await request("/notifications/subscription-status",{
      method:"POST",body:JSON.stringify({endpoint:sub.endpoint})
    });
    if(!result.ok || !current()) return "unknown";
    if(result.data.enabled) {
      rememberAlerts(id,true);
      return "on";
    }
  }
  if (!optedIn) return "off";
  if (!sub) {
    if (!reg) await navigator.serviceWorker.register("/sw.js");
    reg=await navigator.serviceWorker.ready;
    if (!current()) return "unknown";
    sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:serverKey()});
  }
  if (!current()) return "unknown";
  const result=await request("/notifications/subscribe",{method:"POST",body:JSON.stringify(sub)});
  return result.ok?"on":"unknown";
}
