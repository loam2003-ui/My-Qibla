(() => {
  const button = document.getElementById("checkBuild"),
    status = document.getElementById("buildStatus");
  if (
    !("serviceWorker" in navigator) ||
    window.Capacitor?.isNativePlatform?.()
  ) {
    button.hidden = true;
    return;
  }
  const sw = navigator.serviceWorker;
  button.disabled = true;
  sw.ready.then(() => (button.disabled = false));
  setTimeout(() => (button.disabled = false), 9000);
  let ready = false;
  function available() {
    ready = true;
    button.textContent = "تطبيق التحديث وإعادة التحميل";
    status.textContent = "تحديث جاهز. احفظ أي تعديل قبل إعادة التحميل.";
    document.getElementById("settingsButton").classList.add("update-ready");
  }
  async function compare() {
    const reg = await sw.getRegistration();
    if (!reg?.active) return;
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => {
      channel.port1.close();
      if (e.data !== document.getElementById("buildNumber").dataset.cache)
        available();
    };
    reg.active.postMessage("version", [channel.port2]);
  }
  sw.addEventListener("controllerchange", () => compare().catch(() => {}));
  async function check() {
    if (ready) return location.reload();
    button.disabled = true;
    try {
      if (!navigator.onLine) throw Error();
      const reg = await sw.getRegistration();
      if (!reg?.active) {
        status.textContent = "جارٍ تجهيز التطبيق";
        await Promise.race([
          sw.ready,
          new Promise((_, reject) => setTimeout(reject, 8000)),
        ]);
        if (!ready) status.textContent = "لا يتوفر تحديث أحدث";
        return await compare();
      }
      status.textContent = "جارٍ التحقّق…";
      await reg.update();
      if (reg.installing || reg.waiting)
        status.textContent = "جارٍ تثبيت التحديث…";
      else if (!ready) status.textContent = "لا يتوفر تحديث أحدث";
      await compare();
    } catch {
      status.textContent = "تعذّر التحقّق. أعد المحاولة عند الاتصال.";
    } finally {
      button.disabled = false;
    }
  }
  button.onclick = check;
  sw.ready.then(compare).catch(() => {});
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !ready && navigator.onLine) check();
  });
})();
