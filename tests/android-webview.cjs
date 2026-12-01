/* Login/navigation/logout in the actual Android WebView against an isolated server. */
const { spawnSync } = require('node:child_process');
const { join, resolve } = require('node:path');
const { writeFileSync, mkdirSync } = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const serial = process.argv[2];
  assert.ok(/^emulator-\d+$/.test(serial || ''), 'Pass an isolated emulator serial.');
  const username = process.env.FRANCO_TEST_USERNAME,
    password = process.env.FRANCO_TEST_PASSWORD;
  assert.ok(
    username && password,
    'Set synthetic FRANCO_TEST_USERNAME and FRANCO_TEST_PASSWORD for the isolated test server.'
  );
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  assert.ok(sdk, 'Set ANDROID_HOME or ANDROID_SDK_ROOT');
  const adb = join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
  function adbText(args) {
    const r = spawnSync(adb, ['-s', serial, ...args], { encoding: 'utf8', timeout: 20000 });
    assert.equal(r.status, 0, (r.error?.message || '') + r.stdout + r.stderr);
    return r.stdout.trim();
  }
  const pid = adbText(['shell', 'pidof', 'py.comercialfranco.admin']);
  assert.match(pid, /^\d+$/, 'Start the APK and configure its local test server first.');
  const port = adbText(['forward', 'tcp:0', 'localabstract:webview_devtools_remote_' + pid]);
  assert.match(port, /^\d+$/);
  let socket;
  try {
    // Android can resume the activity before its debugging socket and page are
    // ready. Wait for read-only discovery; never retry a business mutation here.
    let target;
    const discoveryDeadline = Date.now() + 30000;
    do {
      try {
        const targets = await (
          await fetch('http://127.0.0.1:' + port + '/json', {
            signal: AbortSignal.timeout(5000)
          })
        ).json();
        target = targets.find((t) => /^http:\/\/10\.0\.2\.2:\d+\/$/.test(t.url));
      } catch {
        /* WebView's local debugging socket is still starting. */
      }
      if (!target) await new Promise((resolve) => setTimeout(resolve, 250));
    } while (!target && Date.now() < discoveryDeadline);
    assert.ok(target, 'Configure the debug APK to the isolated server at http://10.0.2.2:<port>.');
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    let sequence = 0;
    const pending = new Map();
    socket.addEventListener('message', (event) => {
      const m = JSON.parse(event.data),
        p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      clearTimeout(p.timer);
      if (m.error) p.reject(new Error(m.error.message));
      else p.resolve(m.result);
    });
    function command(method, params) {
      const id = ++sequence;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error('WebView command timeout: ' + method));
        }, 120000);
        pending.set(id, { resolve, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
      });
    }
    const expression = `(async()=>{
    const results=[];
    const ok=(v,label)=>{if(!v)throw Error(label);results.push(label)};
    const $=q=>document.querySelector(q);
    const wait=async(fn)=>{const deadline=Date.now()+20000;while(!fn()){if(Date.now()>deadline)throw Error('Timed out waiting for WebView UI: '+$('#message')?.textContent);await new Promise(r=>setTimeout(r,100));}};
    await wait(()=>document.readyState==='complete' && typeof operationKey==='function' && !!$('#login-form'));
    if(!$('#workspace').hidden){$('#logout').click();await wait(()=>$('#workspace').hidden);}
    ok(!$('#login').hidden,'login shown in Android WebView');
    const login=async(user,pass)=>{const f=$('#login-form');f.elements.username.value=user;f.elements.password.value=pass;f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));await wait(()=>!$('#workspace').hidden);};
    const logout=async()=>{$('#logout').click();await wait(()=>$('#workspace').hidden);};
    const navigate=async(page,title)=>{$('[data-page="'+page+'"]').click();await wait(()=>$('#main h1')?.textContent===title);};
    const submit=async(title,values)=>{
      const details=[...document.querySelectorAll('details')].find(d=>d.querySelector('summary')?.textContent===title);
      if(!details)throw Error('Missing Android form '+title);details.open=true;
      const form=details.querySelector('form');
      for(const [name,value] of Object.entries(values)){if(!form.elements[name])throw Error('Missing field '+name);form.elements[name].value=value;}
      if(!form.checkValidity())throw Error('Invalid Android form '+title);
      $('#message').textContent='';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
      await wait(()=>$('#message').textContent.length>0);
      ok($('#message').textContent.includes('Operación registrada.'),'Android form '+title);
    };
    await login(${JSON.stringify(username)},${JSON.stringify(password)});
    await navigate('dashboard','Resumen del negocio');
    ok(!$('#identity').textContent.includes('undefined'),'authenticated identity rendered');
    const stateResponse=await fetch('/api/state');const state=await stateResponse.json();
    ok(stateResponse.status===200,'same central API accepts Android session cookie');
    ok(state.user.role==='admin','server authenticates synthetic admin role');
    ok(!document.cookie.includes('session'),'session token is inaccessible to JavaScript');
    const expected={cash:'Cajas y cierres',parties:'Clientes y proveedores',sales:'Ventas / punto de venta',purchases:'Compras y recepción',inventory:'Inventario',credits:'Créditos y cobranzas',treasury:'Tesorería y cheques',fiscal:'Documentos electrónicos',reports:'Reportes gerenciales',users:'Usuarios y auditoría'};
    for(const [page,title] of Object.entries(expected)){
      const button=$('[data-page="'+page+'"]');ok(!!button,'Android navigation '+page);
      button.click();await wait(()=>$('#main h1')?.textContent===title);
      ok(document.documentElement.scrollWidth<=innerWidth,'Android no horizontal overflow '+page);
    }
    $('[data-page="dashboard"]').click();await wait(()=>$('#main h1')?.textContent==='Resumen del negocio');
    ok((await fetch('/api/reports')).status===200,'Android reads central management reports');
    // Exercise actual mutations from the WebView, including the non-secure-origin
    // random operation key fallback. Every fixture belongs to the temporary server.
    const suffix=String(Date.now()),cashier='apkqa'+suffix,cashierPassword='synthetic-apk-only-'+suffix;
    await navigate('users','Usuarios y auditoría');
    await submit('Crear usuario',{username:cashier,name:'Cajero APK QA '+suffix,password:cashierPassword,role:'cashier'});
    await logout();await login(cashier,cashierPassword);
    let current=await (await fetch('/api/state')).json();
    ok(current.user.role==='cashier','Android authenticates cashier separately');
    ok(!$('[data-page="reports"]')&&!$('[data-page="purchases"]'),'Android cashier navigation respects role');
    const forbidden=await fetch('/api/commands',{method:'POST',headers:{'Content-Type':'application/json','If-Match':String(current.revision),'Idempotency-Key':'apkqa-denied-'+suffix},body:JSON.stringify({type:'product.create',payload:{sku:'DENIED-'+suffix,name:'Denied',price:100}})});
    ok(forbidden.status===403,'central server denies Android cashier product creation');
    await navigate('cash','Cajas y cierres');
    await submit('Abrir caja',{name:'Caja Android QA '+suffix,opening:'0'});
    current=await (await fetch('/api/state')).json();
    const cash=current.business.cashes.find(c=>c.ownerId===current.user.id&&c.status==='open');
    ok(!!cash,'Android cash opening persisted centrally');
    const postingDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Asuncion',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    await submit('Registrar ingreso o egreso',{cashId:cash.id,direction:'in',amount:'1000',date:postingDate,reason:'Ingreso APK QA'});
    await submit('Registrar ingreso o egreso',{cashId:cash.id,direction:'out',amount:'250',date:postingDate,reason:'Egreso APK QA'});
    await submit('Registrar arqueo',{cashId:cash.id,counted:'750',reason:'Conteo APK QA'});
    current=await (await fetch('/api/state')).json();
    const counted=current.business.cashes.find(c=>c.id===cash.id);
    ok(counted.balance===750&&counted.lastCount.difference===0,'Android cash balance and physical count agree centrally');
    ok(current.business.cashMovements.filter(m=>m.cashId===cash.id).length===2,'Android posting creates exactly two cash movements');
    await logout();await login(${JSON.stringify(username)},${JSON.stringify(password)});
    await navigate('cash','Cajas y cierres');
    await submit('Cerrar caja',{cashId:cash.id,counted:'750',reason:'Supervisión independiente APK QA'});
    current=await (await fetch('/api/state')).json();
    ok(current.business.cashes.find(c=>c.id===cash.id).status==='closed','Android closes centrally with a different supervisor');
    await logout();
    ok(!$('#login').hidden,'Android logout returns to login');
    ok((await fetch('/api/state')).status===401,'server revokes Android session after logout');
    return {passed:results.length,failed:0,alternative:state.alternative,results};
  })()`;
    const evaluated = await command('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    assert.ok(
      !evaluated.exceptionDetails,
      evaluated.exceptionDetails?.exception?.description || 'WebView script failed'
    );
    const result = evaluated.result.value;
    assert.equal(result.failed, 0);
    const artifacts = resolve('artifacts/android');
    mkdirSync(artifacts, { recursive: true });
    writeFileSync(
      join(artifacts, 'webview-validation.json'),
      JSON.stringify({ at: new Date().toISOString(), serial, ...result }, null, 2) + '\n'
    );
    console.log(
      result.passed + ' Android WebView central login/navigation/logout checks passed, 0 failed'
    );
  } finally {
    socket?.close();
    adbText(['forward', '--remove', 'tcp:' + port]);
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
