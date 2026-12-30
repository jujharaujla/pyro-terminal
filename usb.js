// n-link and libnspire distinguish the two USB product IDs.
// Only open an explicitly selected Nspire. Never claim other TI devices.
export const filters=[{vendorId:0x0451,productId:0xe022},{vendorId:0x0451,productId:0xe012}];
export const supported=d=>filters.some(f=>d.vendorId===f.vendorId && d.productId===f.productId);
export function usbController(usb=navigator.usb) {
  const $=id=>document.getElementById(id);
  const connect=$('connect'),disconnect=$('disconnect'),status=$('usb-status');
  let device=null,attempt=0;
  function render(message) {
    status.textContent=message;
    connect.hidden=!!device;
    disconnect.hidden=!device;
    connect.disabled=!usb;
  }
  if (!usb) {
    render('WebUSB is unavailable here. Use Chrome or Edge on a computer over HTTPS.');
    return {release(){}};
  }
  render('No handheld connected.');
  async function release() {
    ++attempt;
    const previous=device;
    device=null;
    if (previous?.opened) {
      try { await previous.close(); }
      catch { render('Connection ended. Unplug the cable if the device is still busy.');return; }
    }
    render('No handheld connected.');
  }
  usb.addEventListener('disconnect',event=>{
    if (event.device===device) {
      ++attempt;device=null;
      render('Handheld unplugged. Connect again to continue.');
    }
  });
  connect.onclick=async()=>{
    const token=++attempt;
    connect.disabled=true;
    let chosen;
    try {
      chosen=await usb.requestDevice({filters});
      if (token!==attempt) return;
      if (!supported(chosen)) return render('Choose a compatible TI-Nspire handheld.');
      await chosen.open();
      if (token!==attempt) { await chosen.close();return; }
      device=chosen;
      const family=device.productId===0xe022?'TI-Nspire CX II family':'TI-Nspire / CX family';
      render(family+' connected · USB '+device.usbVersionMajor+'.'+device.usbVersionMinor+
        ' · '+device.configurations.length+' configuration'+(device.configurations.length===1?'':'s'));
    } catch(e) {
      if (chosen?.opened) await chosen.close().catch(()=>{});
      if (token!==attempt) return;
      device=null;
      render(e.name==='NotFoundError'?'No handheld selected.':e.name==='SecurityError'?
        'Browser denied access. Check USB permissions.':'Could not open the handheld. Close other USB apps and try again.');
    } finally {
      if (token===attempt) connect.disabled=false;
    }
  };
  disconnect.onclick=release;
  addEventListener('pagehide',release);
  return {release};
}
