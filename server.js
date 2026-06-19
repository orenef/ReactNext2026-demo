import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Server configuration state
let autoCorrupt = false;

// Simulated Vault Access (Scenario 2)
app.get('/api/vault-access', (req, res) => {
  const { status, key } = req.query;

  if (status === '503') {
    return res.status(503).json({
      error: 'Vault mainframe is temporarily overloaded. Please contact The Professor.',
      code: 'ERR_MAINFRAME_OVERLOAD_503'
    });
  }

  if (status === '403') {
    if (key === 'LOCAL_OFFLINE_KEY_SWAP_ACTIVE') {
      return res.status(200).json({
        message: 'Security bypass active. Access Granted via local cached signature swap!',
        token: 'VAULT_BYPASS_LOCAL_TOKEN_9918a',
        source: 'cached_key'
      });
    }
    return res.status(403).json({
      error: 'Security blockade active. Unauthorized vault signature. Access Denied.',
      code: 'ERR_VAULT_FORBIDDEN_403'
    });
  }

  return res.status(200).json({
    message: 'Standard biometric authorization successful. Vault unlocked.',
    token: 'STANDARD_VAULT_TOKEN_88301',
    source: 'primary'
  });
});

// Endpoint: Simulated Vault Code Operations (Scenario 3)
app.get('/api/vault-code', (req, res) => {
  const { action } = req.query;

  if (action === 'biometric') {
    const stackTrace = `CryptographicHashMismatchException: Vault biometric router validation failed. Expected cryptographic signature hash is corrupted or missing.
    at vault_biometric_hasher.py:102:validate_hash(hash_payload={id: "scanner_01", raw: "0xFE982"})
    at vault_biometric_hasher.py:54:process_biometric_scan(scan_data, bypass_flag=False)
    at biometric_router.py:215:route_verification_request(req)
    at security_controller.py:341:check_biometric_access(fingerprint_raw, facial_vector)
    at app_router.py:89:handle_biometric_post(request)
    at wsgi_handler.py:44:dispatch_request(environ, start_response)
    at server_core.py:128:process_incoming_connection(client_socket)
    at thread_pool.py:92:worker_loop()
    at threading.py:890:_bootstrap_inner()
    at threading.py:864:_bootstrap()`;

    return res.status(500).json({
      error: 'CryptographicHashMismatchException',
      message: 'Hash validation failed for vault biometric signature.',
      stack: stackTrace
    });
  }

  if (action === 'sync') {
    const stackTrace = `MainframeTelecomTimeoutException: Gateway timeout after 15000ms waiting for telecom router sync key response from Bank of Spain.
    at Object.syncGatewayKey (c:\\telecom_router_node.js:84:18)
    at async processHandshake (c:\\telecom_router_node.js:41:9)
    at async RouterNode.verifyTelecomLink (c:\\telecom_router_node.js:120:5)
    at async c:\\router_controller.js:53:12
    at async Layer.handle [as handle_request] (c:\\node_modules\\express\\lib\router\\layer.js:95:5)
    at next (c:\\node_modules\\express\\lib\\router\\route.js:137:13)
    at Route.dispatch (c:\\node_modules\\express\\lib\\router\\route.js:112:3)
    at Layer.handle [as handle_request] (c:\\node_modules\\express\\lib\\router\\layer.js:95:5)
    at c:\\node_modules\\express\\lib\\router\\index.js:281:22
    at Function.process_params (c:\\node_modules\\express\\lib\\router\\index.js:335:12)`;

    return res.status(500).json({
      error: 'MainframeTelecomTimeoutException',
      message: 'Gateway timeout waiting for telecom router sync key.',
      stack: stackTrace
    });
  }

  if (action === 'authorize') {
    const stackTrace = `com.bankofspain.vault.exceptions.GoldReserveDbBlockadeException: Database lock blockade on table 'GOLD_RESERVE_LOCKS' prevents updates. Transaction aborted.
    at com.bankofspain.vault.db.dbConnectionPoolManager.checkLockStatus(dbConnectionPoolManager.java:241)
    at com.bankofspain.vault.db.dbConnectionPoolManager.acquireLock(dbConnectionPoolManager.java:185)
    at com.bankofspain.vault.services.AuthorizationService.authorizeGoldReserveLocks(AuthorizationService.java:312)
    at com.bankofspain.vault.controllers.VaultController.authorizeVaultAccess(VaultController.java:78)
    at sun.reflect.NativeMethodAccessorImpl.invoke0(Native Method)
    at sun.reflect.NativeMethodAccessorImpl.invoke(NativeMethodAccessorImpl.java:62)
    at sun.reflect.DelegatingMethodAccessorImpl.invoke(DelegatingMethodAccessorImpl.java:43)
    at java.lang.reflect.Method.invoke(Method.java:498)
    at org.springframework.web.method.support.InvocableHandlerMethod.doInvoke(InvocableHandlerMethod.java:190)
    at org.springframework.web.method.support.InvocableHandlerMethod.invokeForRequest(InvocableHandlerMethod.java:138)`;

    return res.status(500).json({
      error: 'GoldReserveDbBlockadeException',
      message: 'Database lock blockade on table GOLD_RESERVE_LOCKS.',
      stack: stackTrace
    });
  }

  return res.status(400).json({ error: 'Invalid vault-code action parameter' });
});


// Endpoint: Dynamic Printing Press Status (Scenario 1)
app.get('/api/print-status', (req, res) => {
  // Check the clock for a repeating 50s cycle to accommodate local LLM inference latency.
  // First 22 seconds: send corrupted data. Remaining 28 seconds: send healthy.
  if (autoCorrupt) {
    const secondOfCycle = Math.floor(Date.now() / 1000) % 50;
    if (secondOfCycle < 22) {
      console.log(`⚠️ [AUTO-CORRUPT] Sending corrupted presses payload (Cycle second: ${secondOfCycle} / 50)`);
      return res.json({
        amountPrinted: "ERR_MEM_CORRUPT_HEX_0x4F9A_VALUE_NULL",
        presses: null,
        error: 'CRITICAL_HEAP_PAGE_FAULT_MEM_CORRUPT',
        timestamp: new Date().toISOString()
      });
    }
  }

  // Normal Healthy Data
  return res.json({
    amountPrinted: 18500,
    presses: [
      { id: 'alpha', name: 'Press Alpha (Vault Main Room)', speed: 180 },
      { id: 'beta', name: 'Press Beta (Secondary Cell)', speed: 145 }
    ],
    status: 'OPTIMAL'
  });
});

// Endpoint: Toggle Auto-Corruption Loop
app.post('/api/toggle-auto-corruption', (req, res) => {
  autoCorrupt = req.body.enabled;
  console.log(`🔧 Auto-Corruption loop set to: ${autoCorrupt}`);
  res.json({ success: true, autoCorrupt });
});

// Triage Logs Stream (SSE) (Scenario 3)
app.get('/api/stream-logs', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const components = [
    'PRINTER_MAIN', 'VAULT_GATEWAY', 'ROUTER_SYS', 'HEIST_RADAR', 'TELEMETRY_MON', 'BIOMETRIC_CHECK'
  ];
  
  const severities = ['INFO', 'DEBUG', 'WARN', 'ERROR', 'CRITICAL'];
  
  const messages = [
    'Synchronizing database partition #2...',
    'Incoming communication query from unknown proxy.',
    'Intrusion detection radar sweep: Clear.',
    'Printing press 1 speed set to 150 bills/sec.',
    'System warning: print queue memory high.',
    'Auth signature mismatch: checking secondary protocol.',
    'Vault vault_door_motor temperature normal (42C).',
    'Mainframe ping: 12ms latency.',
    'Error: map undefined on printing queue list in print_dashboard_engine.js:84',
    'Connection to Bank of Spain telecom router dropped.',
    'Error: 503 service unavailable on vault telemetry service API root.',
    'Critical stack trace: Cannot read properties of undefined (reading \'map\') at PrintStatus.render (PrintStatus.jsx:12)',
    'Alert: Attempting handshake bypass protocol.',
    'Telemetry ping success: primary active, secondary idle.'
  ];

  let logCounter = 0;

  const intervalId = setInterval(() => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const component = components[Math.floor(Math.random() * components.length)];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    const logLine = `[${timestamp}] [${severity}] [${component}] ${message}`;
    res.write(`data: ${JSON.stringify({ id: logCounter++, log: logLine })}\n\n`);
  }, 200);

  req.on('close', () => {
    clearInterval(intervalId);
    res.end();
  });
});

// Video Feed State (Scenario 2)
let rateLimitUntil = 0;
let overloadUntil = 0;

app.get('/api/video-feed', (req, res) => {
  const now = Date.now();

  // 1. Check if currently locked by 503 overload
  if (now < overloadUntil) {
    const remaining = Math.ceil((overloadUntil - now) / 1000);
    return res.status(503).json({
      error: 'Mainframe database overload. High traffic.',
      code: 'ERR_OVERLOAD_503',
      retryAfter: remaining
    });
  }

  // 2. Check if currently locked by 429 rate limit
  if (now < rateLimitUntil) {
    const remaining = Math.ceil((rateLimitUntil - now) / 1000);
    return res.status(429).json({
      error: 'Rate limit exceeded. Too many requests on video telemetry.',
      code: 'ERR_RATE_LIMIT_429',
      retryAfter: remaining
    });
  }

  // If client is explicitly retrying after an AI backoff cooldown, guarantee success (no new random errors)
  if (req.query.retry === 'true') {
    console.log('✔️ [CCTV] Client retried after AI backoff. Bypassing error roll, granting video stream access.');
    return res.json({
      status: 'ONLINE',
      camera: 'VAULT_SEC_CAM_04',
      frame: Math.floor(now / 100) % 10000,
      timestamp: new Date().toISOString()
    });
  }

  // 3. Roll a random error chance
  const roll = Math.random();
  if (roll < 0.15) {
    // 15% chance to trigger a 429 rate limit (5s cooldown)
    rateLimitUntil = now + 5000;
    return res.status(429).json({
      error: 'Rate limit exceeded. Too many requests on video telemetry.',
      code: 'ERR_RATE_LIMIT_429',
      retryAfter: 5
    });
  } else if (roll < 0.30) {
    // 15% chance to trigger a 503 overload (random 1-10s cooldown)
    const duration = Math.floor(Math.random() * 10) + 1;
    overloadUntil = now + (duration * 1000);
    return res.status(503).json({
      error: 'Mainframe database overload. High traffic.',
      code: 'ERR_OVERLOAD_503',
      retryAfter: duration
    });
  }

  // 4. Success (200 OK)
  return res.json({
    status: 'ONLINE',
    camera: 'VAULT_SEC_CAM_04',
    frame: Math.floor(now / 100) % 10000,
    timestamp: new Date().toISOString()
  });
});

// Endpoint: Report Telemetry/Error from Frontend
app.post('/api/report-issue', (req, res) => {
  const { error, info, scenario, mode } = req.body;
  
  console.log('\n======================================================');
  console.log(`📡 [TELEMETRY REPORTED] Scenario: ${scenario} | Mode: ${mode}`);
  console.log(`🚨 Error: ${error.message || error}`);
  if (info && info.componentStack) {
    console.log(`📍 Stack Trace Sample:\n${info.componentStack.split('\n').slice(0, 3).join('\n')}`);
  }
  if (info && info.summary) {
    console.log(`📝 AI Triage Summary:\n"${info.summary}"`);
  }
  console.log('======================================================\n');
  
  res.json({ success: true, status: 'Logged on control server' });
});

// Endpoint: Log User Feedback in Command Center
app.post('/api/feedback', (req, res) => {
  const { feedbackType, comment, translatedSummary, userActions } = req.body;
  
  console.log('\n======================================================');
  console.log('📬 [FEEDBACK RECEIVED IN COMMAND CENTER]');
  console.log(`👤 Level: ${feedbackType}`);
  console.log(`💬 Comment: ${comment || 'None'}`);
  console.log(`🇪🇸 Spanish AI Triage Summary:\n"${translatedSummary || 'None'}"`);
  if (userActions && userActions.length > 0) {
    console.log('🎬 User Action Path leading to feedback:');
    userActions.forEach(action => console.log(`   ${action}`));
  }
  console.log('======================================================\n');
  
  res.json({ success: true, message: 'Feedback logged on control server' });
});

app.listen(PORT, () => {
  console.log(`💰 Professor's Telemetry Server running on http://localhost:${PORT}`);
});
