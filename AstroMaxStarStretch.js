#engine        v8
#feature-id    AstroMax > StarStretch
#feature-info  AstroMax StarStretch — colour-preserving star stretch for recombining into starless images. Copyright &copy; 2026 Dean Linic.


// ============================================================
//  AstroMaxStarStretch.js  v0.1.0
//  Copyright (C) 2026 Dean Linic
//
//  Perfectly stretch extracted stars (colour-preserving, non-burnt
//  cores) for recombining into a starless image. OSC and Mono modes.
//  Pipeline: input → Linear Fit → (Plate Solve) → SPCC → Separate
//  Stars → colour-preserving arcsinh stretch with centre protection.
// ============================================================

// ============================================================
//  LICENSE & TRIAL SYSTEM  (shared HWID/key — one key activates all)
// ============================================================
var LIC_PRODUCT_NAME = "AstroMaxStarStretch";
var LIC_SETTINGS_KEY = "/AstroMax/licenseKey";
var LIC_TRIAL_KEY    = "/AstroMax/trialStart";
var LIC_HWID_KEY     = "/AstroMax/hwid";
var LIC_TRIAL_DAYS   = 30;
var LIC_SECRET       = (function(){ var c=[72,122,123,121,118,84,104,127,57,55,57,60,42,85,108,105,124,115,104,43,62,127,64,120,82,40,116,87], s=""; for (var i=0;i<c.length;i++) s += String.fromCharCode(c[i]-7); return s; })();

function licSHA256(str) {
   function rr(x,n){return(x>>>n)|(x<<(32-n));}
   var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
          0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
          0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
          0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
          0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
          0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
          0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
          0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
   var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
          0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
   // UTF-8 encode
   var b=[];
   for(var i=0;i<str.length;i++){
      var c=str.charCodeAt(i);
      if(c<0x80)b.push(c);
      else if(c<0x800){b.push(0xC0|(c>>6));b.push(0x80|(c&0x3F));}
      else{b.push(0xE0|(c>>12));b.push(0x80|((c>>6)&0x3F));b.push(0x80|(c&0x3F));}
   }
   var bl=b.length*8;
   b.push(0x80);
   while(b.length%64!==56)b.push(0);
   for(var i=7;i>=0;i--)b.push((bl/Math.pow(2,i*8))&0xFF);
   // Process blocks
   for(var blk=0;blk<b.length;blk+=64){
      var W=[];
      for(var i=0;i<16;i++)
         W[i]=(b[blk+i*4]<<24)|(b[blk+i*4+1]<<16)|(b[blk+i*4+2]<<8)|b[blk+i*4+3];
      for(var i=16;i<64;i++){
         var s0=rr(W[i-15],7)^rr(W[i-15],18)^(W[i-15]>>>3);
         var s1=rr(W[i-2],17)^rr(W[i-2],19)^(W[i-2]>>>10);
         W[i]=(W[i-16]+s0+W[i-7]+s1)>>>0;
      }
      var a=H[0],b_=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(var i=0;i<64;i++){
         var S1=rr(e,6)^rr(e,11)^rr(e,25);
         var ch=(e&f)^(~e&g);
         var t1=(h+S1+ch+K[i]+W[i])>>>0;
         var S0=rr(a,2)^rr(a,13)^rr(a,22);
         var mj=(a&b_)^(a&c)^(b_&c);
         var t2=(S0+mj)>>>0;
         h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b_;b_=a;a=(t1+t2)>>>0;
      }
      H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b_)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
      H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
   }
   var hex="";
   for(var i=0;i<8;i++)hex+=("00000000"+H[i].toString(16)).slice(-8);
   return hex.toUpperCase();
}

// ── HWID — username + computername from env vars ───────────
function licGetHWID() {
   var user = getEnvironmentVariable("USERNAME") || getEnvironmentVariable("USER") || "";
   var host = getEnvironmentVariable("COMPUTERNAME") || getEnvironmentVariable("HOSTNAME") || "";
   var raw  = (user + "_" + host).toUpperCase().replace(/[^A-Z0-9_]/g,"");
   if (raw.length >= 4) {
      // Store once for consistency
      if (!Settings.read(LIC_HWID_KEY, 13))
         Settings.write(LIC_HWID_KEY, 13, raw);
      return raw;
   }
   // Fallback: random ID stored in settings
   var stored = Settings.read(LIC_HWID_KEY, 13);
   if (stored && stored.length >= 4) return stored;
   var id = ""; var hx = "0123456789ABCDEF";
   for (var i = 0; i < 16; i++) id += hx[Math.floor(Math.random()*16)];
   Settings.write(LIC_HWID_KEY, 13, id);
   return id;
}

// ── Key validation ─────────────────────────────────────────
function licKeyForHWID(hwid) {
   var hash = licSHA256(hwid.trim().toUpperCase() + "|ASTROMAX-V1|" + LIC_SECRET);
   var groups = [];
   for (var i = 0; i < 20; i += 4) groups.push(hash.substring(i, i+4));
   return groups.join("-");
}

function licValidateKey(key) {
   if (!key) return false;
   var hwid = licGetHWID();
   var expected = licKeyForHWID(hwid);
   return key.trim().toUpperCase().replace(/\s/g,"") === expected.replace(/-/g,"").substring(0,20)
          || key.trim().toUpperCase() === expected;
}

// ── Trial ──────────────────────────────────────────────────
function licTrialDaysLeft() {
   var stored = Settings.read(LIC_TRIAL_KEY, 13);
   if (stored === null || stored === undefined) {
      Settings.write(LIC_TRIAL_KEY, 13, new Date().getTime().toString());
      return LIC_TRIAL_DAYS;
   }
   var startMs = parseFloat(stored);
   if (isNaN(startMs)) {
      Settings.write(LIC_TRIAL_KEY, 13, new Date().getTime().toString());
      return LIC_TRIAL_DAYS;
   }
   return Math.max(0, Math.floor(LIC_TRIAL_DAYS - (new Date().getTime()-startMs)/86400000));
}

function licIsActivated() {
   var key = Settings.read(LIC_SETTINGS_KEY, 13);
   return licValidateKey(key);
}

function licCheck() {
   if (licIsActivated()) return "ok";
   var d = licTrialDaysLeft();
   return d > 0 ? "trial:" + d : "expired";
}

// ── License / Activation dialog ────────────────────────────────
function licShowActivationDialog() {
   var hwid      = licGetHWID();
   var activated = licIsActivated();
   var daysLeft  = activated ? -1 : licTrialDaysLeft();

   var dlg = new Dialog();
   dlg.windowTitle = "AstroMax — License";
   dlg.userResizable = false;

   dlg.sizer = new Sizer(true); dlg.sizer.margin = 14; dlg.sizer.spacing = 8;

   var btnClose = new PushButton(dlg);
   btnClose.text = "  Close  ";
   btnClose.onClick = function() { dlg.ok(); };

   if (activated) {
      // ── Activated view — clean, no trial info ──────────────────────
      var okLbl = new Label(dlg);
      okLbl.text = "✅  License activated — thank you!";
      dlg.sizer.add(okLbl);
      dlg.sizer.addSpacing(6);
      var row = new Sizer(false); row.addStretch(); row.add(btnClose);
      dlg.sizer.add(row);
   } else {
      // ── Trial / expired view — full activation flow ──────────────
      var statusLbl = new Label(dlg);
      if (daysLeft > 0) {
         statusLbl.text = "⏳  Trial active — " + daysLeft + " day" + (daysLeft !== 1 ? "s" : "") + " remaining";
      } else {
         statusLbl.text = "❌  Trial expired — activation required";
      }

      var msgLbl = new Label(dlg);
      msgLbl.text = "Copy your Computer ID below and send it to astrohopper53@gmail.com\ntogether with proof of purchase. You will receive a license key by email.";
      msgLbl.wordWrapping = true; msgLbl.minWidth = 380;

      var hwidLbl = new Label(dlg);
      hwidLbl.text = "Your Computer ID:";
      var hwidEdit = new Edit(dlg);
      hwidEdit.text = hwid; hwidEdit.readOnly = true; hwidEdit.minWidth = 380;
      hwidEdit.toolTip = "This ID identifies your computer. Copy it and send it with your purchase.";

      var btnCopyId = new PushButton(dlg);
      btnCopyId.text = "\ud83d\udccb  Select Computer ID \u2014 then press Ctrl+C / Cmd+C";
      btnCopyId.onClick = function() {
         try { hwidEdit.selectAll(); hwidEdit.hasFocus = true; } catch (e) {}
         feedbackLbl.text = "\u2705  ID selected \u2014 press Ctrl+C (Windows) or Cmd+C (Mac) to copy it.";
      };

      var keyLbl = new Label(dlg);
      keyLbl.text = "Enter license key:";
      var keyEdit = new Edit(dlg); keyEdit.minWidth = 380;

      var feedbackLbl = new Label(dlg);
      feedbackLbl.text = ""; feedbackLbl.minWidth = 380;

      var btnActivate = new PushButton(dlg);
      btnActivate.text = "  Activate  ";
      btnActivate.onClick = function() {
         var k = keyEdit.text.trim();
         if (licValidateKey(k)) {
            Settings.write(LIC_SETTINGS_KEY, 13, k);
            feedbackLbl.text = "✅  Activated! Close and reopen the script.";
            btnActivate.enabled = false;
            keyEdit.readOnly = true;
         } else {
            feedbackLbl.text = "❌  Invalid key — make sure you sent the exact Computer ID above.";
         }
      };

      var btnRow = new Sizer(false); btnRow.spacing = 6;
      btnRow.add(btnActivate); btnRow.addStretch(); btnRow.add(btnClose);

      dlg.sizer.add(statusLbl);
      dlg.sizer.add(msgLbl);
      dlg.sizer.add(hwidLbl);  dlg.sizer.add(hwidEdit);  dlg.sizer.add(btnCopyId);
      dlg.sizer.add(keyLbl);   dlg.sizer.add(keyEdit);
      dlg.sizer.add(feedbackLbl);
      dlg.sizer.add(btnRow);
   }

   dlg.adjustToContents();
   return dlg.execute() != 0;
}

var a0_0x57df2f = a0_0x39f8, a0_0x351fcc = a0_0x39f8;
(function (_0x5ba74c, _0x4e2392) {
    var _0x2675b2 = a0_0x39f8, _0x3c9c37 = a0_0x39f8, _0x1b40ff = _0x5ba74c();
    while (!![]) {
        try {
            var _0x5d53c6 = -parseInt(_0x2675b2(0x1b2)) / 0x1 * (parseInt(_0x2675b2(0x2fe)) / 0x2) + -parseInt(_0x3c9c37(0x446)) / 0x3 * (parseInt(_0x3c9c37(0x468)) / 0x4) + parseInt(_0x2675b2(0x435)) / 0x5 * (-parseInt(_0x3c9c37(0x441)) / 0x6) + -parseInt(_0x3c9c37(0x2e0)) / 0x7 + parseInt(_0x3c9c37(0x421)) / 0x8 + -parseInt(_0x3c9c37(0x220)) / 0x9 * (-parseInt(_0x3c9c37(0x485)) / 0xa) + parseInt(_0x3c9c37(0x233)) / 0xb * (parseInt(_0x3c9c37(0x3be)) / 0xc);
            if (_0x5d53c6 === _0x4e2392)
                break;
            else
                _0x1b40ff['push'](_0x1b40ff['shift']());
        } catch (_0x506f94) {
            _0x1b40ff['push'](_0x1b40ff['shift']());
        }
    }
}(a0_0x3f29, 0xb3262));
var a0_0x23a92e = a0_0x57df2f(0x215), a0_0x22c433 = {};
function a0_0x4b0fef(_0x15413e, _0x582955, _0x4f50a5) {
    var _0x29094b = a0_0x57df2f, _0x3e2414 = a0_0x57df2f, _0x188864 = _0x4f50a5 ? 0x1 : _0x582955[_0x29094b(0x31a) + _0x3e2414(0x395)], _0x7b89a9 = _0x582955[_0x3e2414(0x2b6)], _0x4a89a8 = _0x582955[_0x3e2414(0x1f6)], _0x37216a = a0_0x22c433[_0x15413e];
    if (_0x37216a && !_0x37216a[_0x3e2414(0x26c)]) {
        var _0x523743 = _0x37216a[_0x29094b(0x22d)][_0x3e2414(0x3f6)];
        if (_0x523743[_0x3e2414(0x2b6)] === _0x7b89a9 && _0x523743[_0x29094b(0x1f6)] === _0x4a89a8 && _0x523743[_0x3e2414(0x31a) + _0x29094b(0x395)] === _0x188864)
            return _0x37216a;
        _0x37216a[_0x3e2414(0x344)]();
    }
    var _0x55e604 = new ImageWindow(_0x7b89a9, _0x4a89a8, _0x188864, _0x582955[_0x29094b(0x380) + '\x65'], _0x582955[_0x29094b(0x38a)], _0x188864 > 0x1, _0x15413e);
    return _0x55e604[_0x29094b(0x3de)](), a0_0x22c433[_0x15413e] = _0x55e604, _0x55e604;
}
function a0_0x71eb5() {
    var _0x210ed9 = a0_0x57df2f, _0x130ddd = a0_0x57df2f;
    for (var _0x6e9ec5 in a0_0x22c433) {
        if (a0_0x22c433[_0x6e9ec5] && !a0_0x22c433[_0x6e9ec5][_0x210ed9(0x26c)])
            a0_0x22c433[_0x6e9ec5][_0x130ddd(0x344)]();
    }
    a0_0x22c433 = {}, a0_0x2ce20e();
}
var a0_0x10de75 = null;
try {
    var a0_0x463274 = Settings[a0_0x57df2f(0x3d9)](a0_0x351fcc(0x493) + a0_0x57df2f(0x33c), 0xd);
    if (a0_0x463274)
        a0_0x10de75 = JSON[a0_0x57df2f(0x484)](a0_0x463274);
} catch (a0_0x1103af) {
    a0_0x10de75 = null;
}
function a0_0x51c57f() {
    var _0x197cce = a0_0x351fcc, _0x3bd76e = a0_0x351fcc, _0x99fadd = a0_0x10de75 || {
            '\x6d\x6f\x64\x65': 0x0,
            '\x72\x57': 672.4,
            '\x72\x42': 0x3,
            '\x67\x57': 656.3,
            '\x67\x42': 0x3,
            '\x62\x57': 500.7,
            '\x62\x42': 0x3
        }, _0x304f1b = new Dialog();
    _0x304f1b[_0x197cce(0x389)] = _0x197cce(0x2d3) + _0x3bd76e(0x2ca);
    var _0x216113 = new Label(_0x304f1b);
    _0x216113[_0x197cce(0x3e9)] = !![], _0x216113[_0x3bd76e(0x23b)] = _0x3bd76e(0x2c6) + _0x197cce(0x42a) + _0x197cce(0x1d2) + _0x3bd76e(0x1a1) + _0x3bd76e(0x280) + _0x197cce(0x293) + _0x3bd76e(0x390) + _0x197cce(0x1cd) + _0x197cce(0x22c) + _0x3bd76e(0x43d) + _0x3bd76e(0x432) + '\x2e';
    try {
        _0x216113[_0x197cce(0x425)](0x190);
    } catch (_0x4e0ccc) {
    }
    var _0x1fbcd7 = new ComboBox(_0x304f1b);
    _0x1fbcd7[_0x3bd76e(0x469)](_0x197cce(0x410) + _0x197cce(0x2ee) + _0x3bd76e(0x25a)), _0x1fbcd7[_0x197cce(0x469)](_0x197cce(0x2fc) + _0x3bd76e(0x379) + _0x197cce(0x1e8) + _0x3bd76e(0x2f0) + _0x197cce(0x4ba)), _0x1fbcd7[_0x3bd76e(0x469)](_0x197cce(0x3a8) + _0x197cce(0x46f) + _0x3bd76e(0x266) + _0x3bd76e(0x457) + _0x197cce(0x24d)), _0x1fbcd7[_0x197cce(0x469)](_0x197cce(0x268) + _0x197cce(0x350) + _0x197cce(0x262)), _0x1fbcd7[_0x3bd76e(0x400)] = _0x99fadd[_0x3bd76e(0x439)];
    function _0x2ffa20(_0x2cf064, _0x151177, _0x4c23cf) {
        var _0x587a4c = _0x197cce, _0x996f71 = _0x197cce, _0x5bd287 = new Label(_0x304f1b);
        _0x5bd287[_0x587a4c(0x23b)] = _0x2cf064, _0x5bd287[_0x996f71(0x1f9)] = 0x16;
        var _0x3298f9 = new Label(_0x304f1b);
        _0x3298f9[_0x587a4c(0x23b)] = _0x996f71(0x20b) + _0x587a4c(0x352);
        var _0x425934 = new Edit(_0x304f1b);
        _0x425934[_0x587a4c(0x23b)] = _0x151177[_0x996f71(0x1d4)](0x1), _0x425934[_0x587a4c(0x4ac) + '\x68'](0x40);
        var _0x3c2165 = new Label(_0x304f1b);
        _0x3c2165[_0x587a4c(0x23b)] = _0x587a4c(0x385) + _0x587a4c(0x3ea);
        var _0x154fc9 = new Edit(_0x304f1b);
        _0x154fc9[_0x587a4c(0x23b)] = _0x4c23cf[_0x996f71(0x1d4)](0x1), _0x154fc9[_0x996f71(0x4ac) + '\x68'](0x34);
        var _0x48667b = new HorizontalSizer();
        return _0x48667b[_0x996f71(0x428)] = 0x6, _0x48667b[_0x996f71(0x1db)](_0x5bd287), _0x48667b[_0x587a4c(0x1db)](_0x3298f9), _0x48667b[_0x587a4c(0x1db)](_0x425934), _0x48667b[_0x587a4c(0x26e)](0xa), _0x48667b[_0x587a4c(0x1db)](_0x3c2165), _0x48667b[_0x587a4c(0x1db)](_0x154fc9), _0x48667b[_0x587a4c(0x1bc)](), {
            '\x72\x6f\x77': _0x48667b,
            '\x77\x65': _0x425934,
            '\x62\x65': _0x154fc9
        };
    }
    var _0x23cb34 = _0x2ffa20('\x52\x3a', _0x99fadd['\x72\x57'], _0x99fadd['\x72\x42']), _0x4e23c2 = _0x2ffa20('\x47\x3a', _0x99fadd['\x67\x57'], _0x99fadd['\x67\x42']), _0x366587 = _0x2ffa20('\x42\x3a', _0x99fadd['\x62\x57'], _0x99fadd['\x62\x42']);
    function _0x3d92b2(_0x1aef04) {
        var _0x442845 = _0x3bd76e, _0x32623b = _0x3bd76e, _0x540bf8 = _0x1aef04 > 0x0;
        _0x23cb34['\x77\x65'][_0x442845(0x351)] = _0x1aef04 === 0x3, _0x4e23c2['\x77\x65'][_0x442845(0x351)] = _0x1aef04 === 0x3, _0x366587['\x77\x65'][_0x442845(0x351)] = _0x1aef04 === 0x3, _0x23cb34['\x62\x65'][_0x32623b(0x351)] = _0x540bf8, _0x4e23c2['\x62\x65'][_0x442845(0x351)] = _0x540bf8, _0x366587['\x62\x65'][_0x442845(0x351)] = _0x540bf8;
        if (_0x1aef04 === 0x1)
            _0x23cb34['\x77\x65'][_0x32623b(0x23b)] = _0x32623b(0x404), _0x4e23c2['\x77\x65'][_0x442845(0x23b)] = _0x32623b(0x2b7), _0x366587['\x77\x65'][_0x32623b(0x23b)] = _0x442845(0x294);
        else
            _0x1aef04 === 0x2 && (_0x23cb34['\x77\x65'][_0x32623b(0x23b)] = _0x442845(0x2b7), _0x4e23c2['\x77\x65'][_0x32623b(0x23b)] = _0x442845(0x294), _0x366587['\x77\x65'][_0x442845(0x23b)] = _0x442845(0x294));
    }
    _0x1fbcd7[_0x3bd76e(0x2e3) + '\x65\x64'] = function (_0x41ec18) {
        _0x3d92b2(_0x41ec18);
    }, _0x3d92b2(_0x99fadd[_0x197cce(0x439)]);
    var _0x30b30f = new PushButton(_0x304f1b);
    _0x30b30f[_0x3bd76e(0x23b)] = _0x3bd76e(0x3f2), _0x30b30f[_0x197cce(0x296)] = function () {
        _0x304f1b['\x6f\x6b']();
    };
    var _0x591270 = new PushButton(_0x304f1b);
    _0x591270[_0x3bd76e(0x23b)] = _0x197cce(0x4a3), _0x591270[_0x3bd76e(0x296)] = function () {
        var _0x5da67f = _0x197cce;
        _0x304f1b[_0x5da67f(0x33d)]();
    };
    var _0x262864 = new HorizontalSizer();
    _0x262864[_0x3bd76e(0x428)] = 0x6, _0x262864[_0x3bd76e(0x1bc)](), _0x262864[_0x197cce(0x1db)](_0x30b30f), _0x262864[_0x197cce(0x1db)](_0x591270), _0x304f1b[_0x3bd76e(0x219)] = new VerticalSizer(), _0x304f1b[_0x3bd76e(0x219)][_0x197cce(0x2d7)] = 0xc, _0x304f1b[_0x197cce(0x219)][_0x197cce(0x428)] = 0x8, _0x304f1b[_0x3bd76e(0x219)][_0x197cce(0x1db)](_0x216113), _0x304f1b[_0x197cce(0x219)][_0x197cce(0x1db)](_0x1fbcd7), _0x304f1b[_0x3bd76e(0x219)][_0x197cce(0x1db)](_0x23cb34[_0x3bd76e(0x31c)]), _0x304f1b[_0x197cce(0x219)][_0x3bd76e(0x1db)](_0x4e23c2[_0x3bd76e(0x31c)]), _0x304f1b[_0x3bd76e(0x219)][_0x197cce(0x1db)](_0x366587[_0x3bd76e(0x31c)]), _0x304f1b[_0x197cce(0x219)][_0x3bd76e(0x1db)](_0x262864), _0x304f1b[_0x3bd76e(0x2cc) + _0x3bd76e(0x246)]();
    if (!_0x304f1b[_0x3bd76e(0x3ed)]())
        return null;
    var _0x55909b = {
        '\x6d\x6f\x64\x65': _0x1fbcd7[_0x3bd76e(0x400)],
        '\x6e\x61\x72\x72\x6f\x77\x62\x61\x6e\x64': _0x1fbcd7[_0x197cce(0x400)] > 0x0,
        '\x72\x57': parseFloat(_0x23cb34['\x77\x65'][_0x197cce(0x23b)]) || 672.4,
        '\x72\x42': parseFloat(_0x23cb34['\x62\x65'][_0x197cce(0x23b)]) || 0x3,
        '\x67\x57': parseFloat(_0x4e23c2['\x77\x65'][_0x3bd76e(0x23b)]) || 656.3,
        '\x67\x42': parseFloat(_0x4e23c2['\x62\x65'][_0x3bd76e(0x23b)]) || 0x3,
        '\x62\x57': parseFloat(_0x366587['\x77\x65'][_0x3bd76e(0x23b)]) || 500.7,
        '\x62\x42': parseFloat(_0x366587['\x62\x65'][_0x197cce(0x23b)]) || 0x3
    };
    a0_0x10de75 = _0x55909b;
    try {
        Settings[_0x197cce(0x2ec)](_0x197cce(0x493) + _0x3bd76e(0x33c), 0xd, JSON[_0x3bd76e(0x42b)](_0x55909b));
    } catch (_0xb34ab2) {
    }
    return _0x55909b;
}
function a0_0x552ee5(_0x485aa5, _0x39cca6) {
    var _0x4f9d70 = a0_0x57df2f, _0x11a2d0 = a0_0x57df2f;
    if (!_0x39cca6 || !_0x39cca6[_0x4f9d70(0x40a)])
        return !![];
    if (!(_0x4f9d70(0x369) + '\x64\x65' in _0x485aa5))
        return Console[_0x4f9d70(0x1a9)](_0x11a2d0(0x3ba) + _0x11a2d0(0x308) + _0x11a2d0(0x1af) + _0x4f9d70(0x372) + _0x11a2d0(0x1d1) + _0x11a2d0(0x3e4) + _0x11a2d0(0x2ed)), ![];
    _0x485aa5[_0x11a2d0(0x369) + '\x64\x65'] = !![];
    try {
        _0x485aa5[_0x4f9d70(0x3a2) + _0x11a2d0(0x34f)] = _0x39cca6['\x72\x57'], _0x485aa5[_0x11a2d0(0x230) + _0x11a2d0(0x3ab)] = _0x39cca6['\x72\x42'];
    } catch (_0x1a784a) {
    }
    try {
        _0x485aa5[_0x11a2d0(0x2d1) + _0x11a2d0(0x35a)] = _0x39cca6['\x67\x57'], _0x485aa5[_0x4f9d70(0x34a) + _0x11a2d0(0x21f)] = _0x39cca6['\x67\x42'];
    } catch (_0x34f765) {
    }
    try {
        _0x485aa5[_0x4f9d70(0x1be) + _0x11a2d0(0x39f)] = _0x39cca6['\x62\x57'], _0x485aa5[_0x11a2d0(0x1c4) + _0x11a2d0(0x332)] = _0x39cca6['\x62\x42'];
    } catch (_0x48b709) {
    }
    try {
        if (_0x11a2d0(0x1eb) + _0x4f9d70(0x4b5) in _0x485aa5)
            _0x485aa5[_0x4f9d70(0x1eb) + _0x4f9d70(0x4b5)] = !![];
    } catch (_0x574a8b) {
    }
    return Console[_0x11a2d0(0x1a9)](_0x4f9d70(0x206) + _0x11a2d0(0x3fa) + _0x39cca6['\x72\x57'] + '\x2f' + _0x39cca6['\x72\x42'] + _0x11a2d0(0x406) + _0x39cca6['\x67\x57'] + '\x2f' + _0x39cca6['\x67\x42'] + _0x11a2d0(0x28c) + _0x39cca6['\x62\x57'] + '\x2f' + _0x39cca6['\x62\x42'] + _0x4f9d70(0x200)), !![];
}
function a0_0x3f29() {
    var _0x3807a9 = [
        '\x41\x67\x4c\x4b\x7a\x71',
        '\x42\x77\x39\x55\x42\x30\x6a\x56\x45\x61',
        '\x79\x32\x66\x53\x42\x68\x4b\x47\x44\x67\x38\x47\x79\x78\x7a\x56',
        '\x79\x4e\x72\x55\x71\x33\x6a\x4c\x79\x78\x72\x4c',
        '\x69\x66\x66\x6d\x79\x77\x6a\x4c\x42\x63\x62\x37\x69\x67\x6a\x48',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x66\x39\x33\x42\x33\x6a\x52',
        '\x42\x4d\x35\x50\x42\x4d\x43\x47\x79\x4e\x6a\x56\x79\x77\x72\x49',
        '\x44\x67\x75\x47\x75\x33\x72\x48\x43\x4e\x6d\x55',
        '\x43\x33\x72\x48\x43\x4e\x6d',
        '\x7a\x78\x48\x57\x41\x78\x6a\x4c\x7a\x61',
        '\x42\x33\x6a\x4b\x7a\x78\x69\x36\x69\x64\x66\x57\x45\x63\x62\x5a',
        '\x44\x32\x39\x59\x7a\x66\x44\x59\x79\x78\x62\x57\x41\x77\x35\x4e',
        '\x42\x73\x4b\x36',
        '\x7a\x32\x4c\x30\x41\x68\x76\x49\x6b\x32\x50\x5a\x42\x32\x34',
        '\x43\x4e\x6d\x47\x42\x4d\x76\x34\x44\x63\x34',
        '\x7a\x78\x48\x4c\x79\x33\x76\x30\x7a\x71',
        '\x41\x59\x62\x48\x7a\x32\x66\x50\x42\x49\x62\x30\x42\x59\x62\x31',
        '\x43\x32\x76\x57\x79\x78\x6a\x48\x44\x67\x76\x74\x44\x67\x66\x59',
        '\x42\x67\x66\x49\x42\x67\x75\x36\x69\x61',
        '\x42\x33\x44\x55\x6c\x77\x66\x59\x43\x4d\x39\x33\x69\x68\x53\x47',
        '\x75\x4e\x76\x55\x69\x66\x6e\x71\x71\x30\x6d',
        '\x43\x33\x66\x59\x44\x61',
        '\x41\x77\x76\x33\x69\x68\x53\x47\x79\x4d\x66\x4a\x41\x32\x44\x59',
        '\x44\x78\x6e\x50\x42\x4d\x43\x47\x79\x4e\x76\x50\x42\x68\x71\x54',
        '\x41\x77\x31\x48\x7a\x32\x75',
        '\x43\x67\x39\x5a\x41\x78\x72\x50\x42\x32\x34',
        '\x7a\x67\x76\x59\x6f\x49\x61\x58\x43\x68\x47\x47\x43\x32\x39\x53',
        '\x43\x4d\x44\x50\x42\x49\x31\x59\x41\x77\x44\x4f\x44\x64\x4f\x47',
        '\x42\x33\x44\x49\x79\x77\x35\x4b\x6f\x49\x61\x47\x75\x49\x61',
        '\x43\x49\x62\x4a\x79\x77\x58\x50\x79\x4e\x6a\x48\x44\x67\x4c\x56',
        '\x69\x64\x76\x57\x45\x63\x61\x58\x6d\x4e\x62\x34\x6f\x59\x62\x49',
        '\x79\x4e\x72\x55\x74\x67\x4c\x4a\x7a\x77\x35\x5a\x7a\x71',
        '\x69\x67\x6e\x56\x43\x4e\x6a\x4c\x79\x33\x71\x54\x42\x32\x35\x53',
        '\x79\x78\x6e\x30\x69\x66\x69\x56\x72\x59\x39\x63\x69\x67\x6e\x4f',
        '\x79\x33\x76\x59\x43\x4d\x76\x55\x44\x65\x4c\x30\x7a\x77\x30',
        '\x79\x77\x31\x56\x44\x77\x35\x30',
        '\x44\x32\x4c\x55\x43\x57',
        '\x42\x33\x6a\x4c',
        '\x6e\x4a\x43\x59\x6c\x4a\x71',
        '\x71\x33\x6a\x4c\x79\x78\x72\x4c\x6c\x47',
        '\x69\x67\x35\x54\x69\x63\x61\x47\x72\x59\x61',
        '\x79\x4e\x72\x55\x71\x78\x62\x57\x42\x68\x4b',
        '\x73\x75\x76\x55\x79\x77\x6a\x53\x7a\x77\x71',
        '\x74\x33\x62\x30\x41\x77\x39\x55\x79\x77\x57\x47\x42\x68\x76\x54',
        '\x42\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x61',
        '\x6d\x73\x64\x63\x54\x59\x62\x6a\x42\x4e\x62\x31\x44\x61',
        '\x41\x77\x35\x4c\x75\x4d\x76\x5a\x44\x77\x58\x30',
        '\x43\x33\x72\x35\x42\x67\x76\x74\x41\x67\x76\x4c\x44\x61',
        '\x43\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x4b\x76\x55',
        '\x79\x32\x66\x53\x7a\x75\x66\x4b\x79\x78\x62\x30\x41\x78\x7a\x4c',
        '\x71\x4e\x6a\x56\x79\x77\x72\x49\x79\x77\x35\x4b\x69\x63\x48\x73',
        '\x43\x32\x66\x54\x43\x67\x58\x4c',
        '\x75\x4d\x76\x32\x7a\x78\x6a\x30\x69\x67\x66\x53\x42\x63\x62\x48',
        '\x79\x4e\x6a\x31\x43\x32\x47',
        '\x69\x67\x6e\x4f\x79\x77\x35\x55\x7a\x77\x58\x5a\x69\x63\x48\x6e',
        '\x42\x77\x66\x4e\x7a\x77\x35\x30\x79\x71',
        '\x7a\x67\x50\x31\x43\x33\x72\x54\x7a\x77\x35\x30\x43\x59\x62\x5a',
        '\x42\x77\x66\x5a\x44\x67\x76\x59\x69\x67\x58\x56\x79\x77\x72\x4c',
        '\x42\x33\x76\x55\x7a\x63\x31\x4a\x42\x32\x58\x56\x43\x4a\x4f\x47',
        '\x41\x68\x72\x54\x42\x66\x39\x31\x43\x4d\x57',
        '\x42\x4d\x58\x35\x6b\x73\x64\x49\x47\x6a\x71\x47\x79\x32\x39\x55\x44\x67\x4b',
        '\x7a\x63\x64\x49\x47\x6a\x71\x47\x74\x67\x4c\x55\x7a\x77\x66\x59\x69\x65\x79',
        '\x7a\x77\x6e\x52\x69\x67\x7a\x56\x43\x49\x62\x31\x43\x67\x72\x48',
        '\x79\x4e\x6a\x50\x42\x4d\x44\x75\x42\x30\x7a\x59\x42\x32\x35\x30',
        '\x7a\x73\x62\x5a\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x6c\x47',
        '\x75\x75\x6e\x56\x42\x77\x6a\x56\x71\x4d\x39\x34\x69\x66\x66\x62',
        '\x43\x32\x76\x30\x75\x67\x4c\x34\x7a\x77\x57',
        '\x6e\x4a\x75\x31\x6f\x74\x61\x35\x6e\x4e\x62\x78\x77\x4d\x44\x56\x75\x61',
        '\x74\x77\x66\x52\x7a\x73\x62\x5a\x42\x67\x4c\x4e\x41\x68\x72\x53',
        '\x7a\x78\x72\x59\x41\x77\x6d\x47\x43\x32\x39\x53\x44\x78\x72\x50',
        '\x43\x4d\x76\x57\x79\x77\x4c\x55\x44\x61',
        '\x43\x32\x76\x30\x74\x77\x4c\x55\x76\x32\x4c\x4b\x44\x67\x47',
        '\x42\x67\x58\x4c\x7a\x63\x4b\x55\x69\x66\x6a\x31\x42\x49\x62\x48',
        '\x42\x32\x58\x50\x7a\x63\x61\x4a\x6d\x4a\x79\x5a\x6d\x4a\x71\x59',
        '\x43\x33\x62\x48\x79\x32\x4c\x55\x7a\x57',
        '\x44\x67\x4c\x56\x42\x49\x4e\x49\x47\x6b\x79\x38\x6c\x32\x69\x2b',
        '\x7a\x78\x6d\x47\x75\x31\x62\x64\x71\x59\x62\x4b\x7a\x77\x7a\x48',
        '\x43\x33\x72\x59\x41\x77\x35\x4e\x41\x77\x7a\x35',
        '\x42\x32\x35\x6e\x42\x33\x76\x5a\x7a\x76\x62\x59\x7a\x78\x6e\x5a',
        '\x71\x75\x58\x6d\x77\x73\x62\x33\x41\x78\x72\x4f\x69\x63\x44\x64',
        '\x42\x4d\x71\x47\x71\x4d\x58\x31\x43\x4c\x48\x75\x7a\x78\x6a\x54',
        '\x42\x32\x35\x71\x79\x77\x4c\x55\x44\x61',
        '\x74\x77\x39\x55\x42\x59\x61\x4f\x79\x32\x39\x54\x79\x4d\x4c\x55',
        '\x42\x67\x76\x55\x7a\x33\x72\x4f',
        '\x6c\x59\x61\x32\x69\x63\x38\x47\x6e\x59\x61\x55\x6c\x49\x34\x50',
        '\x7a\x4e\x72\x4c\x43\x49\x62\x74\x75\x65\x6e\x64\x6c\x63\x62\x63',
        '\x43\x4d\x39\x57\x6c\x77\x72\x56\x44\x32\x34\x47\x45\x59\x62\x5a',
        '\x6e\x76\x50\x74\x41\x76\x76\x66\x75\x61',
        '\x79\x77\x6a\x53\x7a\x77\x71',
        '\x79\x32\x47\x47\x7a\x4e\x76\x53\x42\x63\x62\x50\x42\x77\x66\x4e',
        '\x6d\x78\x62\x34\x69\x68\x6e\x56\x42\x67\x4c\x4b\x69\x63\x6d\x57',
        '\x42\x77\x39\x4b\x7a\x71',
        '\x43\x32\x76\x30\x76\x76\x6a\x6d',
        '\x79\x78\x6e\x30\x43\x4d\x39\x54\x7a\x78\x72\x59\x41\x77\x6e\x74',
        '\x43\x4c\x6e\x30\x43\x4d\x76\x30\x79\x32\x47\x47\x69\x68\x79',
        '\x42\x4d\x30\x47\x6b\x64\x6d\x47\x6c\x59\x61\x30\x6c\x4a\x75\x47',
        '\x69\x63\x61\x47\x6b\x49\x4f\x47\x74\x78\x76\x53\x44\x67\x4c\x5a',
        '\x42\x33\x62\x4c\x42\x4b\x6a\x59\x42\x33\x44\x5a\x7a\x78\x69',
        '\x43\x32\x76\x30\x71\x32\x39\x55\x42\x4d\x76\x4a\x44\x67\x4c\x56',
        '\x6e\x74\x71\x58\x6e\x5a\x6d\x30\x45\x67\x39\x79\x41\x30\x58\x76',
        '\x75\x33\x72\x48\x44\x68\x76\x5a\x6f\x49\x62\x57\x41\x77\x6e\x52',
        '\x69\x63\x61\x47\x34\x50\x59\x66\x69\x65\x66\x31\x44\x67\x38\x54\x43\x33\x71',
        '\x43\x68\x6a\x4c\x43\x33\x6e\x4c\x7a\x63\x62\x37\x69\x67\x6a\x48',
        '\x7a\x4e\x71\x36\x69\x64\x66\x57\x45\x63\x62\x5a\x42\x32\x58\x50',
        '\x6d\x30\x72\x4b\x42\x4d\x48\x68\x77\x71',
        '\x79\x78\x62\x57\x42\x68\x4c\x64\x42\x32\x35\x30\x41\x77\x35\x31',
        '\x43\x4d\x39\x31\x42\x4d\x71',
        '\x42\x4d\x35\x4c\x42\x68\x6d\x50',
        '\x70\x67\x69\x2b\x34\x50\x59\x66\x69\x65\x6e\x59\x7a\x77\x66\x30\x41\x77\x34',
        '\x43\x49\x31\x59\x79\x77\x72\x50\x44\x78\x6d\x36\x69\x64\x76\x57',
        '\x41\x77\x31\x48\x7a\x32\x75\x36\x69\x68\x76\x59\x42\x63\x47\x49',
        '\x44\x78\x6e\x4c\x75\x4d\x4c\x4a\x41\x66\x72\x4c\x45\x68\x71',
        '\x79\x77\x4c\x53\x79\x77\x6a\x53\x7a\x71',
        '\x7a\x67\x39\x33\x42\x4d\x58\x56\x79\x77\x72\x65\x79\x78\x72\x48',
        '\x43\x68\x6a\x4c\x44\x4d\x4c\x4c\x44\x30\x58\x48\x43\x4d\x44\x4c',
        '\x79\x78\x6e\x5a\x41\x77\x44\x55',
        '\x70\x67\x69\x2b\x75\x31\x62\x64\x71\x59\x64\x49\x47\x6a\x71\x47\x43\x33\x61',
        '\x73\x77\x31\x48\x7a\x32\x76\x74\x42\x32\x58\x32\x7a\x78\x69\x47',
        '\x76\x67\x48\x50\x43\x59\x62\x50\x42\x77\x66\x4e\x7a\x73\x62\x4f',
        '\x79\x32\x48\x48\x42\x4d\x35\x4c\x42\x68\x6d\x47\x7a\x4d\x4c\x59',
        '\x41\x68\x72\x30\x43\x68\x6d\x36\x6c\x59\x39\x48\x43\x67\x4b\x55',
        '\x69\x64\x75\x57\x6d\x63\x34\x33\x6c\x63\x62\x63\x70\x75\x39\x6a',
        '\x34\x4f\x45\x65\x69\x65\x66\x67\x76\x65\x76\x73',
        '\x69\x67\x6e\x56\x43\x68\x4b\x47\x44\x77\x35\x4a\x7a\x78\x6a\x30',
        '\x69\x67\x6e\x56\x42\x4d\x35\x4c\x79\x33\x72\x50\x42\x32\x34\x55',
        '\x6b\x67\x7a\x31\x42\x67\x57\x47\x43\x4d\x76\x5a\x42\x32\x58\x31',
        '\x79\x4e\x72\x55\x76\x78\x62\x4b\x79\x78\x72\x4c',
        '\x41\x67\x66\x5a\x74\x33\x44\x55\x75\x68\x6a\x56\x43\x67\x76\x59',
        '\x6c\x78\x44\x4c\x41\x77\x44\x4f\x44\x64\x4f\x47\x79\x4d\x39\x53',
        '\x43\x33\x72\x48\x44\x68\x76\x5a\x74\x67\x6a\x53',
        '\x41\x77\x35\x48\x44\x67\x39\x59\x6a\x33\x6d\x47\x6a\x30\x6e\x56',
        '\x6c\x77\x6e\x56\x42\x67\x39\x59\x6f\x49\x61\x4a\x6d\x77\x69\x59',
        '\x41\x77\x39\x55',
        '\x6f\x59\x62\x39\x69\x61',
        '\x41\x77\x6e\x48\x44\x67\x4c\x56\x42\x49\x39\x32\x42\x4d\x71\x55',
        '\x34\x4f\x63\x75\x69\x67\x31\x48\x44\x67\x6e\x4f\x7a\x78\x6d\x47\x43\x68\x69',
        '\x7a\x64\x53\x47\x46\x73\x61',
        '\x6e\x63\x64\x63\x54\x59\x62\x70\x44\x78\x72\x57\x44\x78\x71',
        '\x6e\x64\x43\x32\x6d\x74\x61\x34\x41\x4c\x62\x48\x41\x77\x31\x69',
        '\x79\x77\x72\x4b\x73\x78\x72\x4c\x42\x71',
        '\x79\x78\x6a\x5a\x69\x67\x66\x55\x7a\x63\x62\x59\x7a\x78\x6e\x4c',
        '\x71\x77\x7a\x30\x7a\x78\x69',
        '\x7a\x4d\x39\x59\x69\x66\x6e\x71\x71\x30\x6d\x53\x69\x67\x39\x59',
        '\x42\x63\x31\x57\x42\x33\x6e\x50\x44\x67\x4c\x56\x42\x4a\x4f\x47',
        '\x43\x4d\x39\x31\x42\x4d\x72\x74\x44\x67\x66\x59\x43\x57',
        '\x74\x30\x38\x47\x69\x63\x61\x4f\x75\x4a\x31\x69\x79\x73\x61\x32',
        '\x43\x32\x48\x56\x44\x32\x4c\x55\x7a\x30\x6a\x4c\x7a\x4d\x39\x59',
        '\x79\x4e\x72\x55\x77\x4d\x39\x56\x42\x76\x6a\x4c\x43\x32\x76\x30',
        '\x42\x4c\x72\x50\x42\x77\x76\x56\x44\x78\x71',
        '\x6d\x77\x69\x59\x6e\x74\x6d\x59\x6f\x59\x62\x49\x42\x33\x6a\x4b',
        '\x6c\x32\x66\x54\x45\x66\x39\x4a\x42\x32\x31\x49\x42\x31\x39\x48',
        '\x75\x4b\x4c\x71\x76\x63\x64\x49\x48\x50\x69\x47\x73\x77\x31\x48\x7a\x32\x75',
        '\x6f\x49\x61\x4a\x6d\x4a\x6a\x4a\x6f\x67\x79\x57\x6f\x59\x62\x39',
        '\x42\x4d\x72\x56\x44\x59\x57\x47\x44\x67\x48\x4c\x42\x49\x62\x4a',
        '\x7a\x78\x69\x54\x79\x32\x39\x53\x42\x33\x69\x36\x69\x63\x6d\x59',
        '\x45\x64\x53\x47\x46\x73\x61',
        '\x6f\x59\x62\x49\x42\x33\x6a\x4b\x7a\x78\x69\x54\x79\x4d\x39\x30',
        '\x43\x68\x76\x5a\x41\x61',
        '\x43\x32\x39\x53\x44\x4d\x76\x4b\x69\x67\x31\x48\x43\x33\x72\x4c',
        '\x41\x77\x35\x4c',
        '\x69\x63\x30\x47\x76\x78\x62\x4b\x79\x78\x72\x4c',
        '\x75\x4d\x76\x5a\x7a\x78\x71\x47\x77\x4d\x39\x56\x42\x71',
        '\x79\x4e\x6e\x30\x43\x4d\x66\x4a\x44\x65\x4c\x30\x7a\x77\x31\x77',
        '\x45\x73\x4e\x49\x47\x6b\x79\x38\x6c\x32\x69\x2b',
        '\x79\x4d\x39\x59\x7a\x67\x76\x59\x6f\x49\x61\x58\x43\x68\x47\x47',
        '\x44\x63\x62\x4a\x42\x32\x58\x56\x44\x78\x69\x50',
        '\x43\x67\x66\x59\x43\x32\x75',
        '\x6d\x4a\x6d\x57\x72\x31\x44\x56\x45\x4c\x50\x4e',
        '\x42\x33\x76\x55\x7a\x64\x4f\x47\x69\x5a\x69\x32\x6d\x5a\x69\x30',
        '\x42\x32\x35\x73\x7a\x78\x6e\x50\x45\x4d\x75',
        '\x45\x4d\x39\x56\x42\x75\x6e\x7a',
        '\x42\x68\x7a\x4c\x43\x49\x57\x47\x44\x67\x48\x4c\x42\x49\x62\x74',
        '\x7a\x67\x4c\x31\x43\x5a\x4f\x47\x6d\x4e\x62\x34\x6f\x59\x62\x39',
        '\x41\x77\x71\x47\x69\x5a\x6a\x4a\x6d\x32\x65\x30\x7a\x64\x53\x47',
        '\x42\x4d\x39\x30\x69\x68\x6e\x56\x42\x68\x7a\x4c\x7a\x63\x64\x49\x47\x6a\x71',
        '\x79\x32\x39\x54\x43\x68\x76\x30\x7a\x75\x6a\x48\x43\x32\x76\x53',
        '\x43\x33\x72\x48\x43\x4e\x6d\x47\x43\x4d\x39\x31\x42\x4d\x71\x47',
        '\x75\x76\x72\x48\x79\x4b\x6a\x48\x43\x4a\x4f\x36\x44\x67\x66\x49',
        '\x7a\x78\x72\x4a\x41\x67\x4c\x55\x7a\x59\x57\x47\x42\x33\x69\x47',
        '\x42\x4d\x76\x53\x43\x59\x62\x4c\x43\x78\x76\x48\x42\x67\x4c\x5a',
        '\x41\x78\x76\x5a\x6f\x49\x61\x31\x43\x68\x47\x37\x69\x67\x31\x48',
        '\x6c\x30\x66\x5a\x44\x68\x6a\x56\x74\x77\x66\x34\x6c\x33\x6e\x57',
        '\x44\x78\x72\x50\x42\x32\x34',
        '\x69\x68\x72\x4f\x7a\x77\x34\x47\x75\x32\x76\x57\x79\x78\x6a\x48',
        '\x43\x67\x4c\x4a\x41\x30\x31\x48\x43\x33\x72\x4c\x43\x47',
        '\x69\x68\x6a\x31\x42\x49\x62\x6a\x42\x77\x66\x4e\x7a\x76\x6e\x56',
        '\x41\x67\x39\x32\x7a\x78\x69\x47\x45\x59\x62\x49\x42\x33\x6a\x4b',
        '\x71\x78\x6e\x30\x43\x4d\x39\x6e\x79\x78\x48\x74\x44\x67\x66\x59',
        '\x6a\x49\x62\x64\x42\x32\x35\x30\x41\x77\x35\x31\x7a\x73\x57\x47',
        '\x79\x78\x7a\x48\x41\x77\x58\x48\x79\x4d\x58\x4c\x69\x6f\x6b\x61\x4c\x63\x61',
        '\x6f\x4e\x6e\x4c\x42\x67\x76\x4a\x44\x67\x76\x4b\x69\x68\x53\x47',
        '\x75\x67\x58\x4c\x79\x78\x6e\x4c\x69\x67\x66\x4a\x44\x67\x4c\x32',
        '\x43\x4d\x76\x30\x79\x32\x47\x47\x7a\x4e\x76\x53\x42\x63\x62\x50',
        '\x75\x76\x6e\x53\x41\x77\x72\x4c\x43\x4a\x4f\x36\x7a\x33\x6a\x56',
        '\x44\x68\x6a\x56\x42\x77\x76\x30\x43\x4d\x4c\x4a\x75\x32\x39\x53',
        '\x44\x4d\x76\x74\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x69\x63\x48\x54',
        '\x41\x59\x43\x53\x69\x68\x72\x4f\x7a\x77\x34\x47\x79\x32\x58\x50',
        '\x71\x32\x66\x55\x79\x32\x76\x53',
        '\x7a\x77\x76\x55\x75\x4d\x76\x4a\x44\x61',
        '\x74\x67\x66\x30\x7a\x78\x69',
        '\x44\x77\x35\x4c\x69\x68\x44\x50\x44\x67\x47\x47\x43\x32\x58\x50',
        '\x44\x78\x62\x4b\x79\x78\x72\x4c\x74\x77\x39\x4b\x7a\x76\x76\x6a',
        '\x43\x4d\x76\x55\x7a\x67\x76\x59\x75\x68\x6a\x4c\x44\x4d\x4c\x4c',
        '\x79\x33\x6a\x4c\x79\x78\x72\x4c\x75\x33\x72\x48\x43\x4e\x6d',
        '\x44\x67\x39\x59\x69\x67\x7a\x48\x41\x77\x58\x4c\x7a\x63\x34',
        '\x44\x67\x76\x59\x69\x63\x48\x70\x75\x30\x6d\x50\x69\x67\x39\x59',
        '\x43\x32\x76\x30\x72\x4d\x4c\x34\x7a\x77\x72\x78\x41\x77\x72\x30',
        '\x7a\x78\x69\x54\x44\x67\x39\x57\x6c\x78\x6a\x50\x7a\x32\x48\x30',
        '\x75\x32\x6e\x48\x42\x67\x75',
        '\x7a\x77\x35\x4b\x75\x68\x6a\x56\x79\x32\x76\x5a\x43\x57',
        '\x75\x76\x6e\x53\x41\x77\x72\x4c\x43\x4a\x4f\x36\x41\x67\x66\x55',
        '\x42\x77\x4c\x4b\x69\x64\x30\x47\x42\x4d\x39\x55\x7a\x73\x4b',
        '\x45\x73\x62\x4c\x42\x67\x39\x55\x7a\x32\x66\x30\x7a\x77\x71\x47',
        '\x43\x4d\x66\x55\x7a\x32\x75',
        '\x43\x32\x58\x74\x79\x78\x71',
        '\x44\x67\x4c\x54\x41\x78\x50\x4c\x75\x33\x72\x48\x43\x4e\x6d',
        '\x6d\x32\x65\x30\x7a\x64\x53\x47\x79\x4d\x39\x59\x7a\x67\x76\x59',
        '\x75\x31\x62\x64\x71\x59\x64\x49\x47\x6a\x71\x47\x79\x32\x39\x53\x42\x33\x75',
        '\x79\x32\x48\x48\x42\x4d\x35\x4c\x42\x68\x6d\x47\x79\x32\x39\x54',
        '\x69\x5a\x61\x30\x6d\x74\x6d\x58\x79\x74\x53\x47\x7a\x4d\x39\x55',
        '\x73\x73\x61\x31\x6d\x64\x61\x55\x6e\x59\x4b',
        '\x34\x4f\x45\x65\x69\x65\x6a\x66\x72\x4b\x39\x73\x72\x71',
        '\x42\x77\x66\x4e\x7a\x45\x6b\x61\x50\x4a\x57\x56\x79\x4a\x34',
        '\x79\x4d\x66\x4a\x41\x32\x44\x59\x42\x33\x76\x55\x7a\x66\x6a\x70',
        '\x45\x64\x53\x47\x43\x67\x66\x4b\x7a\x67\x4c\x55\x7a\x5a\x4f\x47',
        '\x44\x77\x35\x4b\x6f\x49\x61\x4a\x6d\x4a\x6a\x4a\x6f\x67\x79\x57',
        '\x44\x68\x6a\x50\x42\x71',
        '\x71\x32\x39\x31\x42\x67\x71\x47\x42\x4d\x39\x30\x69\x67\x7a\x50',
        '\x43\x4c\x6e\x30\x43\x4d\x76\x30\x79\x32\x47\x47\x44\x68\x6a\x50',
        '\x75\x33\x72\x48\x43\x4c\x48\x75\x7a\x78\x6a\x54\x41\x77\x35\x48',
        '\x42\x4d\x66\x54\x7a\x71',
        '\x78\x32\x66\x5a\x43\x31\x39\x49\x45\x68\x71',
        '\x7a\x67\x58\x4c\x6f\x4d\x48\x56\x43\x4d\x4c\x36\x42\x32\x35\x30',
        '\x79\x32\x66\x53\x42\x61',
        '\x43\x67\x39\x57',
        '\x45\x59\x62\x49\x79\x77\x6e\x52\x7a\x33\x6a\x56\x44\x77\x35\x4b',
        '\x45\x73\x62\x55\x7a\x77\x76\x4b\x69\x68\x6a\x4c\x6c\x78\x6e\x56',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x62\x48\x42\x77\x39\x31',
        '\x43\x68\x6a\x4c\x44\x4b\x6a\x48\x43\x32\x76\x53\x41\x77\x35\x4c',
        '\x41\x77\x44\x50\x42\x4a\x4f\x47\x43\x67\x66\x4b\x7a\x67\x4c\x55',
        '\x7a\x4d\x39\x59\x7a\x73\x62\x62\x44\x78\x72\x56\x6c\x78\x6e\x30',
        '\x7a\x4d\x39\x55\x44\x61',
        '\x69\x67\x6e\x4f\x7a\x77\x6e\x52\x7a\x77\x71\x47\x42\x32\x34\x47',
        '\x42\x78\x76\x5a\x44\x63\x62\x49\x7a\x73\x62\x50\x42\x4e\x6e\x30',
        '\x38\x6a\x2b\x75\x4b\x73\x62\x6d\x41\x77\x6e\x4c\x42\x4e\x6e\x4c',
        '\x75\x31\x62\x64\x71\x59\x62\x55\x7a\x77\x76\x4b\x43\x59\x62\x48',
        '\x79\x78\x76\x30\x42\x31\x6e\x30\x43\x4d\x76\x30\x79\x32\x47',
        '\x34\x4f\x41\x32\x69\x65\x6a\x48\x79\x32\x53',
        '\x44\x67\x75\x47\x6b\x68\x79',
        '\x42\x77\x4c\x55\x79\x78\x72\x56\x43\x49\x62\x6e\x71\x75\x35\x76',
        '\x41\x78\x71\x47\x6c\x59\x62\x71\x42\x67\x66\x30\x7a\x73\x62\x74',
        '\x41\x67\x39\x32\x7a\x78\x69\x47\x45\x59\x62\x49\x79\x77\x6e\x52',
        '\x7a\x4e\x76\x55\x79\x33\x72\x50\x42\x32\x34',
        '\x79\x4e\x72\x55\x71\x4b\x65',
        '\x7a\x67\x39\x33\x42\x4d\x58\x56\x79\x77\x71',
        '\x79\x77\x4c\x55\x6f\x59\x62\x74\x75\x65\x6e\x64\x69\x67\x31\x48',
        '\x74\x31\x6e\x64\x6b\x73\x34\x6b\x72\x4d\x39\x59\x69\x67\x35\x48',
        '\x79\x77\x6a\x5a',
        '\x71\x30\x72\x66\x74\x66\x71\x58',
        '\x42\x33\x69\x36\x69\x63\x6d\x58\x6d\x64\x65\x32\x6d\x77\x79\x37',
        '\x43\x5a\x4f\x47\x6e\x78\x62\x34\x6f\x59\x62\x57\x79\x77\x72\x4b',
        '\x79\x78\x72\x4c\x6c\x47',
        '\x79\x33\x71\x47\x74\x32\x35\x53\x45\x73\x4b\x55',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x62\x55\x42\x33\x71\x47',
        '\x44\x33\x6a\x50\x44\x67\x76\x53\x42\x47',
        '\x79\x77\x35\x5a\x43\x67\x66\x59\x7a\x77\x35\x30\x6f\x59\x62\x39',
        '\x75\x32\x76\x53\x7a\x77\x6e\x30\x69\x67\x65\x47\x42\x77\x66\x5a',
        '\x6c\x4a\x44\x4c\x42\x74\x53\x47\x43\x67\x66\x4b\x7a\x67\x4c\x55',
        '\x44\x67\x39\x59\x69\x67\x4c\x5a\x69\x67\x35\x56\x44\x63\x62\x50',
        '\x6b\x65\x4c\x4d\x69\x68\x4c\x56\x44\x73\x62\x53\x42\x32\x66\x4b',
        '\x7a\x78\x72\x4c\x43\x4e\x6d\x47\x42\x4d\x39\x30\x69\x67\x7a\x56',
        '\x74\x75\x66\x65',
        '\x6c\x77\x6e\x56\x42\x67\x39\x59\x6f\x49\x61\x4a\x6d\x64\x62\x48',
        '\x6d\x74\x66\x75\x75\x4b\x48\x74\x71\x4c\x43',
        '\x43\x32\x76\x30\x75\x33\x72\x48\x44\x68\x76\x5a',
        '\x41\x77\x35\x4e\x69\x68\x72\x4f\x7a\x73\x62\x73\x6c\x30\x43\x56',
        '\x41\x77\x39\x55\x69\x67\x6e\x56\x43\x67\x4c\x4c\x7a\x63\x4b\x47',
        '\x79\x32\x58\x4c\x79\x78\x6a\x69\x41\x78\x6e\x30\x42\x33\x6a\x35',
        '\x79\x32\x39\x53\x42\x33\x69\x36\x69\x63\x6d\x35\x7a\x4d\x69\x30',
        '\x71\x78\x6e\x30\x43\x4d\x39\x6e\x79\x78\x47',
        '\x6c\x73\x30\x47\x42\x4d\x39\x55\x7a\x73\x61\x54\x6c\x71',
        '\x44\x67\x48\x4c\x69\x67\x4c\x54\x79\x77\x44\x4c\x69\x67\x4c\x5a',
        '\x79\x32\x39\x54\x79\x4d\x4c\x55\x7a\x75\x6e\x4f\x79\x77\x35\x55',
        '\x79\x77\x72\x4b\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x61',
        '\x7a\x68\x4c\x55\x79\x77\x31\x50\x79\x31\x6a\x48\x42\x4d\x44\x4c',
        '\x79\x4d\x58\x31\x7a\x75\x7a\x50\x42\x68\x72\x4c\x43\x4c\x44\x48',
        '\x42\x32\x34\x47\x44\x67\x48\x4c\x69\x68\x44\x50\x42\x4d\x72\x56',
        '\x79\x32\x76\x55\x44\x67\x76\x59\x69\x68\x6a\x50\x7a\x32\x48\x30',
        '\x43\x32\x76\x30\x75\x31\x6e\x6d',
        '\x7a\x78\x6a\x54\x41\x77\x35\x48\x44\x67\x39\x59\x69\x67\x4c\x55',
        '\x6b\x65\x35\x56\x44\x63\x62\x59\x44\x77\x35\x55\x41\x77\x35\x4e',
        '\x79\x4d\x58\x31\x7a\x75\x7a\x50\x42\x68\x72\x4c\x43\x4b\x6a\x48',
        '\x71\x32\x39\x54\x43\x68\x6a\x4c\x43\x33\x6e\x50\x42\x32\x34',
        '\x44\x4d\x4c\x5a\x41\x77\x6a\x53\x7a\x71',
        '\x44\x32\x39\x59\x41\x31\x44\x50\x42\x47',
        '\x69\x5a\x65\x31\x6d\x77\x71\x59\x6f\x64\x53\x47\x79\x32\x39\x53',
        '\x75\x75\x44\x59\x42\x33\x76\x57\x71\x4d\x39\x34\x6f\x4a\x50\x30',
        '\x71\x32\x39\x31\x42\x67\x71\x47\x42\x4d\x39\x30\x69\x67\x6e\x4f',
        '\x43\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x47',
        '\x7a\x67\x39\x74\x75\x65\x6e\x64',
        '\x76\x76\x69\x47\x7a\x4d\x4c\x53\x44\x67\x76\x59\x69\x67\x6a\x48',
        '\x75\x67\x58\x48\x44\x67\x75\x54\x43\x32\x39\x53\x44\x4d\x75\x47',
        '\x73\x75\x48\x4c\x41\x77\x44\x4f\x44\x61',
        '\x43\x68\x6a\x56\x44\x67\x39\x30\x45\x78\x62\x4c',
        '\x44\x4d\x76\x59\x43\x32\x4c\x56\x42\x49\x64\x49\x47\x6a\x71\x47\x43\x4e\x75',
        '\x44\x77\x58\x30\x43\x59\x61\x4f\x75\x4b\x44\x63\x69\x63\x38\x47',
        '\x7a\x63\x62\x48\x42\x4d\x71\x47\x44\x67\x48\x4c\x69\x65\x44\x48',
        '\x44\x67\x39\x67\x41\x78\x48\x4c\x7a\x61',
        '\x42\x77\x66\x52\x7a\x76\x44\x56\x43\x4d\x54\x78\x41\x77\x34',
        '\x41\x68\x72\x55\x7a\x78\x6e\x5a\x6c\x63\x62\x52\x7a\x77\x76\x57',
        '\x34\x51\x59\x68\x69\x65\x72\x56\x44\x32\x35\x53\x42\x32\x66\x4b',
        '\x79\x32\x76\x55\x44\x67\x76\x59\x75\x68\x6a\x56\x44\x67\x76\x4a',
        '\x44\x67\x76\x5a\x6c\x47\x4f',
        '\x6e\x67\x65\x59\x6e\x4a\x65\x37\x69\x67\x6a\x56\x43\x4d\x72\x4c',
        '\x79\x77\x72\x4b',
        '\x7a\x78\x48\x4c\x79\x33\x76\x30\x7a\x75\x39\x55',
        '\x78\x32\x66\x4d\x44\x67\x76\x59\x75\x4d\x76\x5a',
        '\x43\x32\x6e\x48\x42\x67\x76\x74\x7a\x78\x62\x48\x43\x4d\x66\x30',
        '\x45\x68\x72\x59\x79\x77\x6e\x30\x7a\x77\x71\x55',
        '\x43\x4d\x76\x4e\x7a\x77\x35\x4c\x43\x4d\x66\x30\x7a\x75\x66\x5a',
        '\x71\x32\x58\x56\x43\x32\x75',
        '\x75\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x49\x61\x4f',
        '\x42\x33\x61\x54\x43\x4d\x4c\x4e\x41\x68\x71\x54\x43\x4d\x66\x4b',
        '\x43\x4d\x76\x5a\x44\x67\x39\x59\x41\x77\x35\x4e\x75\x33\x72\x48',
        '\x42\x67\x71\x37\x69\x67\x6a\x56\x43\x4d\x72\x4c\x43\x4a\x4f\x47',
        '\x6b\x67\x58\x50\x42\x4d\x76\x48\x43\x49\x62\x74\x76\x65\x79\x47',
        '\x42\x4d\x43\x55',
        '\x6e\x4a\x43\x59\x6c\x4a\x71\x53\x69\x65\x43\x39\x73\x67\x65\x47',
        '\x78\x32\x66\x5a\x43\x31\x39\x59\x7a\x32\x6a\x46\x44\x67\x31\x57',
        '\x43\x4c\x6e\x30\x43\x4d\x76\x30\x79\x32\x47',
        '\x42\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x65\x39\x57',
        '\x42\x33\x6a\x59\x7a\x77\x6e\x30\x69\x65\x39\x55\x42\x68\x4b\x4e',
        '\x79\x77\x57\x47\x45\x59\x62\x4f\x7a\x77\x4c\x4e\x41\x68\x71\x36',
        '\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x7a\x77\x71\x47\x34\x4f\x63\x75\x69\x67\x34',
        '\x7a\x59\x31\x30\x42\x33\x61\x36\x69\x64\x61\x55\x6e\x67\x76\x54',
        '\x74\x77\x4c\x4b\x69\x63\x47\x31\x6d\x63\x75\x50',
        '\x79\x4e\x72\x55\x71\x32\x39\x54\x79\x4d\x4c\x55\x7a\x71',
        '\x43\x33\x6a\x4a\x71\x32\x39\x54\x79\x4d\x38',
        '\x75\x75\x6e\x4f\x7a\x77\x6e\x52\x71\x4d\x39\x34\x6c\x63\x62\x72',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x64\x49\x47\x6a\x71\x47\x75\x31\x61',
        '\x43\x32\x76\x30\x71\x32\x39\x54\x43\x67\x66\x59\x7a\x75\x6a\x48',
        '\x41\x67\x76\x50\x7a\x32\x48\x30',
        '\x69\x67\x4c\x30\x69\x67\x66\x31\x44\x67\x39\x54\x79\x78\x72\x50',
        '\x69\x67\x4c\x55\x44\x67\x38\x47\x44\x67\x48\x4c\x69\x68\x6e\x30',
        '\x42\x77\x4c\x55\x76\x32\x4c\x4b\x44\x67\x47',
        '\x6d\x67\x6d\x34\x7a\x4a\x61\x37\x69\x67\x6a\x56\x43\x4d\x72\x4c',
        '\x7a\x32\x4c\x30\x41\x68\x76\x49\x6c\x4d\x6e\x56\x42\x73\x39\x59',
        '\x43\x49\x62\x4a\x42\x32\x58\x56\x44\x78\x6a\x5a\x69\x67\x66\x59',
        '\x75\x4e\x76\x55\x69\x65\x6a\x53\x44\x78\x6a\x79\x76\x67\x76\x59',
        '\x6f\x49\x61\x4a\x6d\x74\x75\x58\x7a\x64\x69\x34\x6f\x59\x62\x4a',
        '\x42\x77\x66\x34\x76\x32\x4c\x4b\x44\x67\x47',
        '\x69\x67\x35\x54',
        '\x42\x33\x7a\x4c\x6f\x4d\x48\x56\x43\x4d\x4c\x36\x42\x32\x35\x30',
        '\x71\x30\x71\x58\x78\x5a\x65',
        '\x43\x33\x6a\x4a\x74\x67\x6a\x53',
        '\x6e\x78\x62\x34\x69\x64\x62\x57\x45\x64\x53\x47\x79\x4d\x39\x59',
        '\x7a\x78\x48\x50\x43\x33\x72\x5a',
        '\x69\x63\x61\x47\x75\x31\x62\x64\x71\x59\x62\x55\x79\x78\x6a\x59',
        '\x43\x59\x62\x5a\x42\x59\x62\x35\x42\x33\x75\x47\x79\x32\x66\x55',
        '\x45\x4d\x39\x56\x42\x75\x31\x56\x7a\x67\x75',
        '\x7a\x78\x48\x50\x44\x65\x6e\x56\x42\x78\x62\x48\x43\x4d\x75',
        '\x42\x67\x58\x35\x6c\x49\x4b',
        '\x44\x32\x66\x32\x7a\x77\x58\x4c\x42\x4d\x44\x30\x41\x63\x61\x4f',
        '\x79\x4e\x72\x55\x71\x32\x58\x56\x43\x32\x75',
        '\x7a\x67\x76\x59\x6c\x78\x6a\x48\x7a\x67\x4c\x31\x43\x5a\x4f\x47',
        '\x42\x33\x76\x59\x69\x67\x4c\x55\x44\x67\x76\x59\x42\x4d\x76\x30',
        '\x79\x32\x31\x49',
        '\x43\x32\x76\x30\x71\x33\x76\x5a\x44\x67\x39\x54\x73\x66\x72\x75',
        '\x6c\x77\x6e\x56\x42\x67\x39\x59\x6f\x49\x61\x4a\x7a\x74\x47\x34',
        '\x43\x4d\x76\x5a\x71\x32\x39\x54\x79\x4d\x38',
        '\x79\x32\x48\x68',
        '\x42\x67\x39\x59\x6f\x49\x61\x4a\x6d\x77\x79\x31\x7a\x4a\x44\x48',
        '\x6d\x73\x34\x57\x6c\x4a\x65\x55\x6d\x61',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x61',
        '\x69\x6f\x6b\x61\x4c\x63\x62\x76\x43\x67\x72\x48\x44\x67\x75\x47\x79\x78\x79',
        '\x79\x4e\x72\x55\x71\x4d\x66\x4a\x41\x57',
        '\x43\x32\x4c\x36\x7a\x78\x69',
        '\x41\x78\x71\x47\x7a\x4d\x4c\x59\x43\x33\x71\x36\x69\x66\x6e\x64',
        '\x41\x77\x35\x4e\x69\x68\x6e\x30\x79\x78\x6a\x5a\x34\x4f\x63\x4d\x70\x63\x38',
        '\x43\x49\x61\x56\x69\x67\x6e\x56\x42\x77\x6a\x50\x42\x4d\x75\x47',
        '\x41\x77\x31\x48\x7a\x32\x75\x47\x79\x78\x76\x30\x42\x59\x31\x5a',
        '\x6d\x5a\x72\x4c\x6f\x59\x62\x4a\x42\x32\x58\x56\x43\x4a\x4f\x47',
        '\x79\x77\x35\x4b\x44\x32\x4c\x4b\x44\x67\x47',
        '\x6d\x74\x6d\x59\x6f\x64\x47\x31\x77\x65\x44\x6a\x41\x4b\x50\x6a',
        '\x79\x4e\x72\x55\x75\x32\x76\x57\x79\x78\x6a\x48\x44\x67\x75',
        '\x42\x33\x6a\x4b\x7a\x78\x69\x54\x44\x67\x39\x57\x6c\x77\x58\x4c',
        '\x7a\x59\x62\x48\x43\x4e\x72\x4c\x7a\x4d\x66\x4a\x44\x68\x6d\x55',
        '\x79\x32\x54\x4e\x43\x4d\x39\x31\x42\x4d\x71\x54\x79\x32\x39\x53',
        '\x79\x77\x57\x47\x7a\x78\x48\x57\x41\x78\x6a\x4c\x7a\x63\x34\x47',
        '\x42\x33\x69\x36\x69\x63\x6d\x59\x6d\x4a\x6d\x57\x6e\x64\x71\x37',
        '\x7a\x32\x48\x30\x42\x4d\x76\x5a\x43\x30\x31\x48\x43\x32\x53',
        '\x43\x59\x62\x56\x42\x4d\x58\x35\x6c\x47',
        '\x75\x76\x62\x31\x43\x32\x48\x63\x44\x78\x72\x30\x42\x32\x34\x47',
        '\x43\x4d\x76\x5a\x79\x77\x31\x57\x42\x67\x75',
        '\x7a\x77\x35\x4b',
        '\x42\x4d\x72\x33\x41\x77\x72\x30\x41\x68\x6d\x47\x41\x77\x34\x47',
        '\x42\x77\x66\x50\x42\x4c\x7a\x50\x7a\x78\x43',
        '\x44\x32\x39\x59\x41\x31\x6e\x30\x43\x4d\x76\x30\x79\x32\x48\x4c',
        '\x7a\x77\x58\x5a',
        '\x43\x4d\x76\x4b\x72\x4d\x4c\x53\x44\x67\x76\x59\x71\x4d\x66\x55',
        '\x69\x65\x66\x55\x79\x77\x58\x35\x43\x32\x4c\x5a\x69\x6f\x6b\x67\x4b\x49\x61',
        '\x69\x68\x72\x4f\x41\x78\x6d\x47\x44\x4d\x76\x59\x43\x32\x4c\x56',
        '\x6d\x74\x66\x63\x44\x4b\x48\x6f\x7a\x30\x75',
        '\x7a\x67\x39\x73\x7a\x77\x7a\x59\x7a\x78\x6e\x4f',
        '\x44\x67\x48\x4c\x69\x65\x7a\x76\x74\x65\x57\x47\x41\x77\x31\x48',
        '\x43\x32\x58\x64\x7a\x77\x35\x30\x7a\x78\x69',
        '\x43\x32\x76\x30\x74\x77\x4c\x55\x75\x32\x4c\x36\x7a\x71',
        '\x69\x63\x61\x47\x34\x50\x59\x66\x69\x65\x72\x56\x42\x4d\x75\x47\x34\x4f\x41\x73\x69\x61',
        '\x71\x4d\x66\x52\x7a\x73\x62\x30\x41\x67\x75\x47\x79\x33\x76\x59',
        '\x71\x78\x6e\x30\x43\x4d\x39\x6e\x79\x78\x48\x46\x75\x33\x72\x48',
        '\x44\x67\x76\x34\x44\x61',
        '\x43\x4d\x76\x30\x79\x32\x47\x47\x7a\x67\x39\x55\x7a\x73\x61\x4f',
        '\x79\x4d\x39\x59\x7a\x67\x76\x59\x6c\x78\x6a\x48\x7a\x67\x4c\x31',
        '\x75\x33\x72\x48\x44\x68\x76\x5a\x6f\x49\x61',
        '\x43\x4c\x48\x75\x7a\x78\x6a\x54\x41\x77\x35\x48\x44\x67\x39\x59',
        '\x6e\x74\x6d\x59\x6f\x59\x62\x4a\x42\x32\x58\x56\x43\x4a\x4f\x47',
        '\x69\x68\x62\x53\x79\x78\x72\x4c\x6c\x78\x6e\x56\x42\x68\x7a\x4c',
        '\x6f\x49\x61\x4a\x7a\x4a\x72\x48\x6d\x4a\x79\x58\x6f\x59\x62\x39',
        '\x41\x78\x6e\x4a\x79\x77\x58\x4c\x71\x77\x72\x48\x43\x68\x72\x50',
        '\x7a\x63\x64\x49\x47\x6a\x71\x47\x43\x32\x39\x53\x44\x78\x72\x50\x42\x32\x34',
        '\x7a\x67\x4c\x31\x43\x5a\x4f\x47\x6e\x68\x62\x34\x6f\x59\x62\x39',
        '\x7a\x77\x35\x30\x43\x57',
        '\x6f\x77\x71\x30\x6f\x59\x62\x4a\x42\x32\x58\x56\x43\x4a\x4f\x47',
        '\x72\x67\x76\x53\x41\x77\x35\x4c\x79\x78\x6a\x50\x43\x32\x75\x47',
        '\x75\x33\x72\x48\x43\x4e\x6d\x47\x34\x4f\x41\x73\x69\x66\x6e\x30\x79\x78\x69',
        '\x6d\x4a\x6a\x4a\x6f\x67\x79\x57\x6f\x59\x62\x4d\x42\x32\x35\x30',
        '\x42\x49\x34\x6b\x63\x47',
        '\x43\x4e\x6a\x4c\x79\x33\x71\x47\x74\x32\x35\x53\x45\x73\x43\x47',
        '\x73\x75\x4b\x47\x6e\x74\x61\x57\x6c\x4a\x43\x50',
        '\x75\x32\x76\x57\x79\x78\x6a\x48\x44\x67\x75\x47\x75\x33\x72\x48',
        '\x7a\x73\x62\x4a\x79\x77\x58\x50\x79\x4e\x6a\x48\x44\x67\x76\x4b',
        '\x75\x4d\x66\x4b\x41\x77\x39\x63\x44\x78\x72\x30\x42\x32\x34\x53',
        '\x43\x4d\x76\x55\x44\x63\x62\x5a\x44\x68\x6a\x4c\x44\x67\x6e\x4f',
        '\x79\x32\x48\x48\x43\x4b\x66\x30',
        '\x79\x78\x6d\x47\x42\x4d\x38\x47\x79\x78\x6e\x30\x43\x4d\x39\x54',
        '\x6e\x68\x62\x34\x69\x64\x65\x59\x43\x68\x47\x37\x69\x68\x30\x47',
        '\x42\x32\x35\x65\x42\x33\x44\x55\x42\x67\x39\x48\x7a\x65\x72\x48',
        '\x44\x68\x6a\x50\x79\x59\x62\x4a\x42\x32\x58\x56\x44\x78\x69\x47',
        '\x69\x68\x6e\x4c\x42\x67\x76\x4a\x44\x67\x4c\x56\x42\x49\x31\x49',
        '\x43\x33\x71\x55',
        '\x79\x4d\x58\x48\x79\x32\x54\x57\x42\x32\x4c\x55\x44\x61',
        '\x7a\x67\x76\x4d\x79\x78\x76\x53\x44\x61',
        '\x42\x67\x66\x5a\x44\x66\x6a\x48\x44\x30\x58\x50\x42\x4d\x76\x48',
        '\x79\x4e\x76\x5a\x45\x71',
        '\x78\x32\x66\x5a\x43\x31\x39\x5a\x45\x68\x72\x46\x44\x32\x39\x59',
        '\x75\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x62\x4c\x43\x4e\x6a\x56',
        '\x79\x78\x7a\x48\x41\x77\x58\x48\x79\x4d\x58\x4c\x75\x32\x6e\x59',
        '\x7a\x32\x75\x47\x44\x32\x4c\x30\x41\x63\x62\x6e\x44\x77\x58\x30',
        '\x43\x67\x4c\x55\x71\x4d\x39\x34\x6c\x63\x62\x72\x76\x67\x76\x34',
        '\x42\x67\x76\x55\x7a\x33\x72\x4f\x43\x57',
        '\x69\x63\x61\x47\x34\x50\x59\x66\x69\x66\x6e\x71\x71\x30\x6d\x47\x7a\x67\x38',
        '\x79\x78\x6a\x74\x44\x68\x6a\x4c\x44\x67\x6e\x4f',
        '\x6f\x59\x62\x33\x41\x77\x72\x30\x41\x64\x4f\x47\x6d\x74\x6a\x57',
        '\x6e\x74\x79\x55\x6d\x59\x57\x47\x72\x5a\x31\x70\x73\x75\x4c\x6a',
        '\x79\x77\x35\x55\x7a\x77\x58\x5a',
        '\x74\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x63\x64\x49\x47\x6a\x71',
        '\x76\x78\x6e\x4c\x43\x49\x31\x62\x7a\x32\x76\x55\x44\x64\x4f\x47',
        '\x34\x50\x45\x56\x69\x66\x6a\x56\x44\x77\x35\x4b\x69\x68\x6e\x30\x79\x78\x69',
        '\x42\x4e\x76\x4c\x69\x68\x6e\x30\x43\x4d\x76\x30\x79\x32\x48\x50',
        '\x41\x78\x6e\x6f\x44\x77\x58\x53',
        '\x44\x63\x31\x33\x7a\x77\x4c\x4e\x41\x68\x71\x36\x69\x67\x6a\x56',
        '\x79\x77\x72\x4b\x75\x33\x62\x48\x79\x32\x4c\x55\x7a\x57',
        '\x43\x4e\x6d\x47\x7a\x4d\x4c\x59\x43\x33\x71\x55',
        '\x43\x67\x76\x55',
        '\x7a\x78\x7a\x50\x7a\x78\x43\x50\x6c\x47',
        '\x42\x32\x58\x32\x7a\x73\x61\x56\x69\x66\x6e\x71\x71\x30\x6d\x53',
        '\x6e\x4e\x62\x34\x6f\x59\x62\x39\x69\x61',
        '\x44\x4d\x76\x59\x45\x71',
        '\x42\x4e\x72\x50\x42\x4e\x76\x4c\x6c\x49\x62\x64\x42\x67\x4c\x4a',
        '\x44\x63\x62\x62\x43\x68\x62\x53\x45\x73\x61\x4d\x69\x65\x6e\x56',
        '\x6b\x49\x4f\x47\x75\x4d\x76\x54\x41\x77\x35\x4b\x7a\x78\x69\x36',
        '\x44\x67\x66\x4e\x78\x32\x35\x48\x42\x77\x75',
        '\x73\x76\x4b\x57',
        '\x6e\x4d\x79\x57\x6f\x59\x62\x39\x69\x61',
        '\x7a\x64\x4f\x47\x69\x5a\x65\x5a\x6d\x77\x69\x59\x6e\x4a\x53\x47',
        '\x79\x78\x6a\x48\x44\x67\x75\x47\x75\x33\x72\x48\x43\x4e\x6d\x55',
        '\x71\x49\x62\x4a\x42\x32\x58\x56\x44\x78\x69\x55',
        '\x70\x67\x69\x2b\x34\x50\x45\x56\x69\x66\x6a\x56\x44\x77\x35\x4b\x41\x77\x34',
        '\x43\x4a\x4f\x47',
        '\x43\x4e\x6a\x56\x44\x32\x6a\x48\x42\x4d\x71\x47\x43\x67\x4c\x4a',
        '\x41\x77\x6e\x74\x42\x32\x58\x31\x44\x67\x4c\x56\x42\x47',
        '\x7a\x77\x6e\x30\x43\x4d\x39\x57\x41\x67\x39\x30\x42\x32\x31\x4c',
        '\x71\x32\x39\x59\x43\x4d\x76\x4a\x44\x63\x62\x54\x79\x77\x44\x4c',
        '\x74\x67\x39\x48\x7a\x63\x62\x48\x69\x67\x31\x48\x43\x33\x72\x4c',
        '\x71\x32\x76\x55\x44\x68\x6a\x4c\x69\x68\x62\x59\x42\x33\x72\x4c',
        '\x7a\x4d\x66\x53\x42\x67\x6a\x48\x79\x32\x53\x50\x6c\x47',
        '\x69\x66\x6e\x4c\x43\x67\x66\x59\x79\x78\x72\x4c\x69\x66\x6e\x30',
        '\x79\x77\x35\x55\x7a\x77\x58\x5a\x6c\x47',
        '\x43\x65\x48\x50\x43\x33\x72\x56\x43\x4e\x4b',
        '\x43\x32\x48\x56\x44\x57',
        '\x44\x67\x4c\x30\x42\x67\x75',
        '\x69\x67\x35\x54\x69\x63\x61\x47\x71\x49\x61',
        '\x44\x67\x39\x54\x6c\x78\x6a\x50\x7a\x32\x48\x30\x6c\x78\x6a\x48',
        '\x43\x68\x47\x37\x69\x67\x6e\x56\x42\x67\x39\x59\x6f\x49\x61\x4a',
        '\x42\x32\x35\x6e\x42\x33\x76\x5a\x7a\x75\x31\x56\x44\x4d\x75',
        '\x42\x32\x35\x30\x41\x77\x35\x31\x7a\x73\x34\x6b',
        '\x7a\x68\x6a\x48\x44\x31\x72\x4c\x45\x68\x71',
        '\x34\x4f\x63\x75\x69\x66\x6e\x71\x71\x30\x6d\x47\x6c\x59\x62\x74\x7a\x78\x61',
        '\x41\x59\x62\x48\x69\x68\x62\x48\x42\x67\x76\x30\x44\x67\x75\x47',
        '\x6e\x74\x61\x57\x6c\x4a\x43',
        '\x75\x76\x62\x31\x43\x32\x48\x63\x44\x78\x72\x30\x42\x32\x34\x36',
        '\x42\x32\x35\x64\x42\x67\x4c\x4a\x41\x57',
        '\x6d\x49\x64\x63\x54\x59\x62\x66\x43\x78\x76\x48\x42\x67\x4c\x5a\x7a\x71',
        '\x7a\x5a\x53\x47\x43\x33\x76\x49\x79\x32\x39\x55\x44\x68\x6a\x56',
        '\x44\x67\x39\x56\x42\x66\x72\x50\x43\x61',
        '\x44\x4d\x76\x59\x45\x75\x4c\x55\x44\x67\x76\x55\x43\x32\x4c\x30',
        '\x44\x65\x76\x4b\x41\x78\x71\x47\x45\x59\x62\x49\x79\x77\x6e\x52',
        '\x44\x77\x69\x55\x79\x32\x39\x54\x6c\x57',
        '\x72\x75\x7a\x70\x75\x4b\x75\x47\x43\x32\x76\x57\x79\x78\x6a\x48',
        '\x45\x64\x53\x47\x42\x77\x66\x59\x7a\x32\x4c\x55\x6f\x49\x61\x54',
        '\x34\x4f\x45\x65\x69\x65\x6a\x4c\x7a\x4d\x39\x59\x7a\x73\x39\x62\x7a\x4e\x71',
        '\x34\x50\x59\x75\x69\x65\x66\x57\x43\x67\x58\x35\x69\x63\x79\x47\x71\x32\x38',
        '\x79\x4e\x72\x55\x71\x78\x76\x30\x42\x57',
        '\x42\x33\x76\x55\x44\x61',
        '\x43\x32\x58\x62\x42\x77\x39\x31\x42\x4e\x71',
        '\x69\x5a\x66\x48\x6d\x67\x71\x57\x6e\x64\x53\x47\x7a\x4d\x39\x55',
        '\x71\x4d\x66\x5a\x7a\x77\x58\x50\x42\x4d\x75',
        '\x43\x68\x6a\x4c\x44\x4d\x4c\x4c\x44\x30\x6a\x50\x44\x67\x31\x48',
        '\x7a\x68\x6a\x48\x44\x31\x6a\x4c\x79\x33\x71',
        '\x34\x50\x51\x48\x69\x65\x66\x31\x44\x67\x38\x54\x43\x33\x72\x59\x7a\x78\x71',
        '\x71\x32\x48\x4c\x79\x32\x53\x47\x7a\x4d\x39\x59\x69\x68\x76\x57',
        '\x45\x4d\x39\x56\x42\x75\x6e\x79',
        '\x43\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x4b\x6a\x56',
        '\x6f\x49\x62\x54\x79\x78\x6a\x4e\x41\x77\x34\x37\x69\x67\x58\x4c',
        '\x74\x67\x4c\x55\x7a\x75\x76\x4b\x41\x78\x71\x53\x69\x66\x66\x74',
        '\x79\x32\x66\x55\x44\x4d\x66\x5a',
        '\x70\x78\x72\x59\x44\x77\x75\x47\x6b\x65\x6e\x56\x43\x4e\x6a\x4c',
        '\x75\x31\x62\x64\x71\x59\x62\x4d\x79\x77\x4c\x53\x7a\x77\x71\x36',
        '\x41\x67\x66\x5a\x71\x78\x6e\x30\x43\x4d\x39\x54\x7a\x78\x72\x59',
        '\x42\x4e\x72\x50\x42\x4e\x76\x4c',
        '\x44\x67\x39\x54\x6f\x49\x62\x55\x42\x32\x35\x4c\x6f\x59\x62\x49',
        '\x75\x75\x6e\x56\x42\x77\x6a\x56\x71\x4d\x39\x34\x6f\x4a\x50\x4b',
        '\x41\x68\x72\x30\x43\x68\x6d\x36\x6c\x59\x39\x4e\x41\x78\x72\x4f',
        '\x44\x32\x4c\x4b\x44\x67\x47',
        '\x6e\x4a\x75\x32\x6c\x4a\x6d',
        '\x43\x4d\x76\x57\x42\x67\x66\x4a\x7a\x71',
        '\x79\x32\x39\x57\x41\x77\x76\x4b\x6b\x73\x64\x49\x47\x6a\x71\x47\x75\x31\x61',
        '\x79\x78\x6a\x5a\x6c\x47',
        '\x43\x68\x47\x47\x43\x32\x39\x53\x41\x77\x71\x47\x69\x5a\x6a\x4a',
        '\x43\x32\x76\x30\x75\x4d\x66\x55\x7a\x32\x75',
        '\x42\x33\x76\x55\x7a\x61',
        '\x42\x68\x7a\x4c\x6c\x47',
        '\x79\x32\x39\x55\x44\x68\x6a\x48\x43\x33\x72\x73\x7a\x77\x6e\x56',
        '\x44\x67\x39\x4e\x7a\x32\x58\x4c\x71\x4d\x76\x4d\x42\x33\x6a\x4c',
        '\x69\x67\x6e\x56\x42\x67\x39\x59\x6f\x49\x61\x4a\x7a\x67\x6e\x4c',
        '\x76\x78\x62\x4b\x79\x78\x72\x4c\x69\x66\x62\x59\x7a\x78\x7a\x50',
        '\x7a\x32\x76\x30\x75\x32\x66\x54\x43\x67\x58\x4c\x43\x57',
        '\x43\x68\x6a\x4c\x44\x4d\x4c\x4c\x44\x31\x6e\x4a\x79\x77\x58\x4c',
        '\x7a\x4e\x71\x36\x69\x64\x65\x57\x43\x68\x47\x37\x69\x68\x62\x48',
        '\x71\x4e\x6a\x56\x79\x77\x72\x49\x79\x77\x35\x4b\x69\x68\x76\x5a',
        '\x42\x67\x4c\x4c\x7a\x63\x62\x48\x43\x59\x62\x49\x43\x4d\x4c\x4e',
        '\x43\x49\x57\x47\x44\x67\x48\x4c\x69\x68\x6e\x56\x42\x68\x76\x30',
        '\x42\x33\x7a\x4c\x43\x4d\x58\x48\x43\x61',
        '\x43\x49\x62\x5a\x7a\x78\x72\x31\x43\x61',
        '\x6d\x64\x53\x47\x79\x4d\x39\x59\x7a\x67\x76\x59\x6f\x49\x61\x58',
        '\x79\x77\x72\x51\x44\x78\x6e\x30\x76\x67\x39\x64\x42\x32\x35\x30',
        '\x69\x32\x72\x4a\x7a\x74\x7a\x4d\x6d\x64\x53\x47\x79\x4d\x39\x59',
        '\x79\x78\x6a\x5a',
        '\x79\x77\x58\x53\x7a\x77\x71\x50\x6c\x47',
        '\x6d\x4d\x6d\x34\x7a\x4a\x61\x37\x69\x68\x30\x47',
        '\x7a\x33\x6a\x4c\x7a\x77\x35\x67\x41\x77\x58\x30\x7a\x78\x6a\x78',
        '\x69\x63\x61\x47\x34\x50\x59\x66\x69\x65\x72\x56\x42\x4d\x75\x55',
        '\x75\x31\x62\x64\x71\x59\x64\x49\x47\x6a\x71\x47\x7a\x4d\x4c\x53\x44\x67\x75',
        '\x6f\x59\x62\x33\x41\x77\x72\x30\x41\x64\x4f\x47\x6d\x74\x48\x57',
        '\x44\x78\x6e\x50\x42\x4d\x43\x47\x71\x4d\x58\x31\x43\x4c\x48\x75',
        '\x70\x67\x69\x2b\x34\x50\x49\x66\x69\x66\x6e\x4c\x43\x67\x66\x59\x79\x78\x71',
        '\x42\x77\x66\x59\x7a\x32\x4c\x55',
        '\x7a\x63\x64\x49\x47\x6a\x71\x47\x41\x32\x76\x4c\x43\x63\x62\x5a\x44\x68\x69',
        '\x44\x67\x76\x5a\x44\x61',
        '\x79\x77\x6e\x52\x7a\x33\x6a\x56\x44\x77\x35\x4b\x6c\x77\x6e\x56',
        '\x69\x67\x4c\x55\x43\x68\x76\x30\x6c\x47',
        '\x43\x4e\x6e\x74\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x7a\x77\x71\x47',
        '\x42\x32\x58\x31\x44\x67\x4c\x56\x42\x47',
        '\x43\x67\x39\x50\x42\x4e\x72\x74\x41\x78\x50\x4c',
        '\x42\x32\x58\x56\x43\x4a\x4f\x47\x69\x32\x72\x4a\x7a\x74\x7a\x4d',
        '\x6e\x5a\x75\x35\x6e\x74\x6d\x59\x6f\x78\x76\x75\x42\x76\x62\x56\x79\x57',
        '\x79\x32\x48\x63',
        '\x79\x32\x53\x47\x75\x31\x62\x64\x71\x59\x62\x48\x7a\x32\x66\x50',
        '\x42\x32\x35\x6a\x44\x67\x76\x54\x75\x32\x76\x53\x7a\x77\x6e\x30',
        '\x43\x68\x76\x5a\x41\x65\x6a\x48\x41\x32\x76\x73\x7a\x78\x6e\x30',
        '\x43\x32\x39\x59\x44\x61',
        '\x69\x63\x61\x47\x34\x50\x59\x66\x69\x66\x6e\x30\x79\x78\x6a\x5a\x69\x67\x75',
        '\x43\x33\x4c\x55\x79\x31\x6e\x53\x41\x77\x72\x4c\x43\x4e\x6d',
        '\x69\x63\x61\x47\x76\x78\x6e\x50\x42\x4d\x43\x47',
        '\x41\x32\x76\x35\x44\x32\x39\x59\x7a\x68\x6d',
        '\x43\x4d\x76\x30\x79\x32\x47\x47\x43\x32\x38\x47\x43\x33\x72\x48',
        '\x75\x68\x6a\x4c\x44\x4d\x4c\x4c\x44\x5a\x4f\x47\x75\x31\x72\x62',
        '\x44\x33\x6a\x50\x44\x67\x75',
        '\x79\x77\x35\x4b\x6c\x47',
        '\x72\x30\x69\x47\x6c\x59\x62\x70\x75\x30\x6d\x50\x69\x6f\x6b\x61\x4c\x63\x61',
        '\x44\x78\x6e\x30\x69\x67\x6a\x4c\x69\x67\x4c\x55\x43\x33\x72\x48',
        '\x6e\x4a\x75\x32\x6c\x4a\x6d\x53\x69\x65\x69\x39\x74\x30\x4c\x6a',
        '\x69\x5a\x66\x4c\x6d\x4a\x4b\x5a\x6f\x64\x53\x47\x79\x32\x39\x53',
        '\x71\x78\x6e\x30\x43\x4d\x39\x6e\x79\x78\x47\x47\x75\x33\x72\x48',
        '\x43\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x4b\x66\x54',
        '\x42\x4e\x72\x48\x69\x68\x6e\x30\x79\x78\x6a\x5a',
        '\x7a\x68\x6a\x48\x7a\x31\x6a\x4c\x79\x33\x71',
        '\x6d\x59\x39\x62\x43\x33\x72\x59\x42\x30\x31\x48\x45\x66\x6e\x30',
        '\x74\x77\x66\x5a\x44\x67\x76\x59\x6f\x47',
        '\x43\x32\x76\x30\x75\x32\x66\x54\x43\x67\x58\x4c\x43\x57',
        '\x74\x77\x39\x4b\x7a\x74\x4f',
        '\x71\x4d\x58\x48\x79\x32\x54\x57\x42\x32\x4c\x55\x44\x61',
        '\x7a\x73\x62\x48\x69\x67\x6e\x4f\x79\x77\x35\x55\x7a\x77\x57\x47',
        '\x74\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x63\x62\x74',
        '\x34\x50\x49\x66\x69\x66\x6e\x4c\x43\x67\x66\x59\x79\x78\x72\x4c\x69\x66\x6d',
        '\x6f\x64\x65\x31\x6e\x74\x62\x68\x74\x67\x39\x70\x77\x75\x34',
        '\x41\x77\x35\x4e\x6f\x49\x61\x30\x43\x68\x47\x47\x6d\x74\x6a\x57',
        '\x43\x32\x39\x53\x41\x77\x71\x47\x69\x5a\x69\x32\x6d\x5a\x69\x30',
        '\x7a\x63\x61\x4f\x43\x32\x39\x53\x44\x78\x72\x50\x42\x32\x34\x47',
        '\x42\x33\x43\x47\x75\x32\x76\x57\x79\x78\x6a\x48\x44\x67\x75\x47',
        '\x43\x68\x47\x37\x69\x67\x6a\x56\x43\x4d\x72\x4c\x43\x49\x31\x30',
        '\x42\x77\x4c\x55',
        '\x75\x32\x76\x53\x7a\x77\x6e\x30\x69\x67\x66\x30\x69\x67\x58\x4c',
        '\x42\x77\x39\x55\x42\x57',
        '\x70\x67\x69\x2b\x71\x73\x62\x55\x7a\x78\x43\x47\x44\x4d\x76\x59',
        '\x42\x33\x44\x49\x79\x77\x35\x4b\x69\x68\x62\x48\x43\x4d\x66\x54',
        '\x43\x32\x58\x6e\x79\x77\x43',
        '\x43\x32\x66\x32\x7a\x71',
        '\x79\x4d\x4c\x55\x7a\x77\x71\x47\x6b\x68\x6e\x56\x42\x68\x76\x30',
        '\x43\x33\x4c\x5a\x44\x67\x76\x54\x76\x67\x76\x54\x43\x65\x72\x50',
        '\x7a\x78\x66\x31\x79\x77\x58\x50\x43\x32\x75\x47\x79\x32\x48\x48',
        '\x41\x77\x35\x4a\x7a\x73\x62\x30\x41\x67\x75\x47\x42\x67\x66\x5a',
        '\x6a\x49\x62\x74\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x69\x66\x6e\x30',
        '\x63\x47\x50\x6e\x79\x77\x54\x4c\x69\x68\x6e\x31\x43\x4d\x75\x47',
        '\x44\x78\x62\x4b\x79\x78\x72\x4c\x71\x4d\x66\x4a\x41\x30\x6a\x30',
        '\x7a\x59\x62\x5a\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x7a\x77\x71\x54',
        '\x42\x49\x62\x73\x72\x30\x69\x47\x41\x77\x31\x48\x7a\x32\x75\x55',
        '\x43\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x62\x49\x79\x77\x54\x4c',
        '\x69\x68\x30\x47',
        '\x6d\x4a\x53\x47\x79\x4d\x39\x59\x7a\x67\x76\x59\x6c\x78\x6a\x48',
        '\x43\x33\x72\x48\x43\x4e\x6d\x47\x7a\x78\x48\x30\x43\x4d\x66\x4a',
        '\x69\x64\x48\x57\x45\x64\x53\x47\x46\x73\x61',
        '\x79\x77\x44\x4e\x43\x4d\x76\x5a\x43\x32\x4c\x32\x7a\x77\x35\x4c',
        '\x42\x4e\x76\x54\x79\x4d\x76\x59\x74\x32\x7a\x64\x41\x67\x66\x55',
        '\x44\x4d\x66\x53\x44\x77\x75',
        '\x43\x4d\x39\x33',
        '\x79\x32\x39\x57\x45\x75\x66\x5a\x44\x68\x6a\x56\x42\x77\x76\x30',
        '\x69\x68\x6a\x31\x42\x49\x62\x74\x75\x65\x6e\x64\x69\x67\x6a\x4c',
        '\x43\x32\x58\x63\x42\x67\x66\x4a\x41\x57',
        '\x69\x67\x66\x55\x69\x67\x66\x53\x43\x4d\x76\x48\x7a\x68\x4b\x54',
        '\x79\x32\x66\x55\x6a\x33\x71\x47\x43\x4e\x76\x55\x6c\x47\x4f\x6b',
        '\x43\x4e\x6d\x47\x7a\x4d\x4c\x59\x43\x33\x71\x53\x69\x68\x72\x4f',
        '\x75\x65\x6e\x64\x6c\x47',
        '\x69\x63\x79\x47\x71\x32\x66\x53\x41\x77\x6a\x59\x79\x78\x72\x4c',
        '\x79\x77\x57\x47\x45\x59\x62\x49\x79\x77\x6e\x52\x7a\x33\x6a\x56',
        '\x43\x4d\x76\x48\x7a\x65\x39\x55\x42\x68\x4b',
        '\x6f\x59\x62\x57\x79\x77\x72\x4b\x41\x77\x35\x4e\x6f\x49\x61\x59',
        '\x6d\x59\x64\x63\x54\x59\x62\x66\x45\x68\x72\x59\x79\x77\x6e\x30\x69\x61',
        '\x7a\x63\x61\x4f\x79\x32\x39\x59\x43\x4d\x76\x4a\x44\x63\x31\x56',
        '\x44\x67\x76\x4b\x69\x6f\x6b\x61\x4c\x63\x62\x4d\x41\x77\x35\x4c\x6c\x78\x71',
        '\x79\x33\x76\x59\x43\x4d\x76\x55\x44\x66\x6a\x4c\x43\x33\x76\x53',
        '\x42\x32\x35\x77\x79\x77\x58\x31\x7a\x76\x76\x57\x7a\x67\x66\x30',
        '\x78\x32\x6a\x4c\x7a\x4d\x39\x59\x7a\x76\x6a\x4c\x43\x57',
        '\x43\x33\x72\x4c\x43\x65\x6a\x48\x79\x32\x53',
        '\x79\x32\x48\x73',
        '\x69\x64\x72\x57\x45\x64\x53\x47\x79\x4d\x66\x4a\x41\x32\x44\x59',
        '\x7a\x59\x62\x5a\x44\x67\x66\x59\x43\x59\x61\x4f\x71\x4d\x58\x31',
        '\x42\x4d\x72\x33\x41\x77\x72\x30\x41\x61',
        '\x69\x67\x39\x55\x42\x68\x4b',
        '\x71\x77\x6e\x4a\x7a\x78\x62\x30\x6f\x49\x62\x48\x43\x68\x62\x53',
        '\x43\x68\x47\x47\x6e\x4e\x62\x34\x6f\x59\x62\x39\x69\x61',
        '\x79\x78\x6a\x4e\x41\x77\x34\x54\x44\x67\x39\x57\x6f\x49\x61\x57',
        '\x75\x65\x48\x4c\x79\x77\x72\x4c\x43\x4e\x6d',
        '\x42\x67\x39\x4e',
        '\x41\x78\x6e\x65\x41\x78\x6a\x30\x45\x76\x6e\x50\x42\x4d\x6e\x4c',
        '\x41\x67\x4c\x55\x7a\x59\x34',
        '\x42\x32\x35\x56\x6b\x73\x34',
        '\x79\x32\x6e\x67\x41\x77\x58\x30\x7a\x78\x6a\x5a',
        '\x79\x32\x66\x55\x79\x32\x76\x53',
        '\x6c\x4a\x58\x49\x43\x4a\x34\x38\x79\x4e\x69\x2b',
        '\x7a\x67\x39\x6d\x41\x77\x35\x4c\x79\x78\x6a\x67\x41\x78\x71',
        '\x7a\x4d\x4c\x53\x42\x61',
        '\x43\x59\x61\x4f\x71\x4d\x58\x31\x43\x4c\x47\x47\x79\x32\x39\x59',
        '\x43\x4d\x76\x4a\x44\x63\x31\x56\x42\x4d\x58\x35\x6b\x71',
        '\x43\x67\x66\x59\x79\x77\x31\x4c\x44\x67\x76\x59\x69\x67\x4c\x55',
        '\x7a\x4d\x39\x59\x79\x32\x76\x64\x42\x67\x39\x5a\x7a\x71',
        '\x43\x32\x48\x50\x7a\x4e\x71',
        '\x7a\x68\x6a\x48\x44\x30\x6a\x50\x44\x67\x31\x48\x43\x61',
        '\x7a\x63\x62\x50\x42\x49\x62\x74\x75\x65\x6e\x64\x6c\x47',
        '\x44\x67\x4c\x55\x7a\x59\x62\x5a\x44\x67\x66\x59\x43\x59\x34',
        '\x42\x32\x35\x6e\x42\x33\x76\x5a\x7a\x76\x6a\x4c\x42\x67\x76\x48',
        '\x7a\x33\x6a\x4c\x7a\x77\x35\x67\x41\x77\x58\x30\x7a\x78\x6a\x63',
        '\x41\x67\x66\x32\x7a\x73\x62\x32',
        '\x69\x68\x53\x47\x79\x4d\x66\x4a\x41\x32\x44\x59\x42\x33\x76\x55',
        '\x73\x76\x44\x50\x7a\x68\x72\x4f',
        '\x42\x4d\x75\x55',
        '\x7a\x77\x58\x4c\x42\x4d\x44\x30\x41\x61',
        '\x69\x67\x6e\x31\x43\x33\x72\x56\x42\x73\x62\x33\x79\x78\x7a\x4c',
        '\x7a\x77\x35\x48\x79\x4d\x58\x4c\x7a\x61',
        '\x42\x4d\x30\x50\x6f\x47',
        '\x43\x32\x76\x53\x41\x77\x35\x4c',
        '\x42\x4d\x72\x56\x69\x68\x72\x4f\x7a\x73\x62\x62\x43\x68\x62\x53',
        '\x71\x4d\x58\x31\x43\x4c\x48\x75\x7a\x78\x6a\x54\x41\x77\x35\x48',
        '\x6c\x78\x6a\x48\x7a\x67\x4c\x31\x43\x5a\x4f\x47\x6e\x68\x62\x34',
        '\x43\x33\x72\x4d',
        '\x42\x33\x69\x36\x69\x63\x6e\x4d\x7a\x4d\x7a\x4d\x7a\x4d\x79\x37',
        '\x79\x5a\x47\x37\x69\x68\x62\x48\x7a\x67\x72\x50\x42\x4d\x43\x36',
        '\x79\x78\x7a\x4c\x42\x67\x76\x55\x7a\x33\x72\x4f',
        '\x70\x67\x69\x2b\x34\x50\x51\x48\x69\x65\x66\x31\x44\x67\x38\x54\x43\x33\x71',
        '\x6d\x4e\x62\x34\x6f\x59\x62\x4f\x7a\x77\x4c\x4e\x41\x68\x71\x36',
        '\x41\x78\x6d\x47\x79\x32\x39\x55\x7a\x4d\x4c\x4e\x44\x78\x6a\x4c',
        '\x44\x77\x6a\x4a\x42\x32\x35\x30\x43\x4d\x39\x53\x6c\x77\x39\x59',
        '\x44\x67\x39\x76\x43\x68\x62\x4c\x43\x4b\x6e\x48\x43\x32\x75',
        '\x73\x76\x47\x57',
        '\x43\x4d\x76\x4a\x44\x67\x39\x59\x45\x71',
        '\x42\x77\x39\x4b\x7a\x75\x6e\x56\x42\x77\x6a\x56',
        '\x79\x32\x54\x4e\x43\x4d\x39\x31\x42\x4d\x71\x36\x69\x68\x72\x59',
        '\x72\x4e\x76\x53\x42\x63\x61\x4f\x6d\x74\x61\x57\x6a\x73\x4b',
        '\x43\x33\x72\x48\x7a\x32\x76\x74\x44\x67\x66\x59\x43\x57',
        '\x7a\x4d\x4c\x53\x42\x66\x6a\x4c\x79\x33\x71',
        '\x7a\x78\x48\x57',
        '\x42\x33\x69\x36\x69\x63\x6e\x4b\x79\x32\x75\x32\x7a\x4a\x61\x37',
        '\x42\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x65\x31\x56',
        '\x6c\x33\x6a\x4c\x42\x67\x76\x48\x43\x32\x76\x5a\x6c\x32\x58\x48',
        '\x74\x67\x4c\x55\x7a\x77\x66\x59\x69\x65\x7a\x50\x44\x63\x62\x48',
        '\x41\x77\x35\x48\x42\x4d\x6e\x4c\x69\x6f\x6b\x61\x4c\x63\x62\x48\x43\x68\x61',
        '\x7a\x63\x62\x48\x44\x78\x72\x56\x42\x77\x66\x30\x41\x77\x6e\x48',
        '\x75\x32\x76\x57\x79\x78\x6a\x48\x44\x67\x75\x47\x43\x33\x72\x48',
        '\x7a\x77\x71\x50\x6c\x47',
        '\x34\x50\x59\x66\x69\x65\x6e\x59\x7a\x77\x66\x30\x7a\x73\x62\x5a\x44\x68\x69',
        '\x7a\x67\x66\x30\x7a\x78\x6d',
        '\x44\x77\x35\x4b\x69\x67\x4c\x55\x69\x68\x72\x4f\x41\x78\x6d\x47',
        '\x42\x33\x6e\x30',
        '\x44\x67\x39\x59\x69\x67\x7a\x48\x41\x77\x58\x4c\x7a\x64\x4f\x6b',
        '\x74\x31\x6e\x64\x69\x63\x48\x56\x42\x4d\x75\x54\x43\x32\x48\x56',
        '\x79\x32\x58\x56\x43\x32\x76\x64\x42\x32\x35\x55\x7a\x77\x6e\x30',
        '\x75\x75\x44\x59\x42\x33\x76\x57\x71\x4d\x39\x34\x69\x68\x53\x47',
        '\x45\x73\x62\x54\x42\x32\x72\x4c\x69\x63\x48\x63\x77\x66\x71\x47',
        '\x73\x65\x38\x47\x69\x63\x61\x4f\x75\x4a\x31\x74\x73\x75\x4b\x47',
        '\x79\x32\x66\x53\x41\x77\x6a\x59\x79\x78\x72\x50\x42\x32\x37\x49\x47\x6b\x79',
        '\x74\x67\x39\x33\x69\x63\x47\x5a\x6d\x63\x75\x50',
        '\x42\x33\x6e\x4a',
        '\x71\x78\x6e\x30\x43\x4d\x39\x69\x42\x33\x62\x57\x7a\x78\x69\x31',
        '\x43\x32\x76\x30',
        '\x7a\x78\x62\x56\x43\x59\x38',
        '\x79\x4d\x4c\x30\x43\x31\x62\x4c\x43\x4c\x6e\x48\x42\x78\x62\x53',
        '\x34\x50\x51\x48\x69\x65\x6e\x56\x42\x77\x6a\x50\x42\x4d\x75\x47\x79\x32\x47',
        '\x79\x33\x4c\x48\x42\x47',
        '\x41\x78\x72\x53\x7a\x73\x62\x37\x69\x68\x6e\x31\x79\x4d\x6e\x56',
        '\x69\x67\x4c\x5a\x69\x68\x76\x57\x69\x68\x72\x56\x69\x67\x72\x48',
        '\x79\x4d\x66\x55\x7a\x68\x44\x50\x7a\x68\x72\x4f\x69\x63\x48\x55',
        '\x42\x33\x6a\x48\x42\x4d\x44\x4c',
        '\x44\x67\x39\x74\x44\x68\x6a\x50\x42\x4d\x43',
        '\x44\x67\x66\x59\x43\x59\x64\x49\x48\x50\x69\x47\x75\x33\x72\x48\x43\x4e\x6d',
        '\x44\x32\x4c\x55\x7a\x67\x39\x33\x76\x67\x4c\x30\x42\x67\x75',
        '\x41\x78\x6e\x73\x7a\x77\x66\x53',
        '\x7a\x77\x34\x47\x79\x77\x72\x51\x44\x78\x6e\x30\x69\x68\x72\x4f',
        '\x43\x4e\x6e\x74\x44\x68\x6a\x4c\x44\x67\x6e\x4f\x7a\x77\x71',
        '\x79\x33\x71\x47\x6b\x67\x35\x56\x69\x67\x6a\x31\x43\x4d\x34\x50',
        '\x79\x4d\x76\x4e\x41\x77\x35\x71\x43\x4d\x39\x4a\x7a\x78\x6e\x5a',
        '\x42\x33\x6e\x4a\x75\x4d\x39\x33',
        '\x79\x77\x35\x4b\x69\x67\x76\x55\x44\x67\x76\x59\x69\x66\x4c\x70',
        '\x43\x33\x62\x53\x41\x78\x71',
        '\x7a\x73\x62\x4a\x41\x67\x66\x55\x42\x4d\x76\x53\x43\x59\x4b',
        '\x44\x78\x6e\x4c\x43\x4c\x6a\x4c\x43\x32\x4c\x36\x79\x77\x6a\x53',
        '\x79\x4e\x72\x55\x75\x31\x62\x64\x71\x57',
        '\x42\x4d\x76\x53\x43\x57',
        '\x44\x63\x62\x30\x41\x67\x75\x47\x43\x32\x58\x50\x7a\x67\x76\x59',
        '\x43\x4d\x4c\x4a\x75\x32\x39\x53\x44\x78\x72\x50\x42\x32\x34',
        '\x43\x32\x4c\x56\x42\x49\x62\x50\x43\x59\x62\x48\x44\x4d\x66\x50',
        '\x6d\x4e\x62\x34\x6f\x59\x62\x39\x69\x61',
        '\x75\x76\x44\x50\x7a\x67\x44\x4c\x44\x63\x62\x37\x69\x67\x6a\x48',
        '\x79\x4e\x72\x55\x74\x67\x4c\x55\x72\x4d\x4c\x30',
        '\x43\x33\x72\x48\x43\x4e\x6d\x47\x41\x77\x31\x48\x7a\x32\x75\x47',
        '\x43\x33\x72\x48\x43\x4e\x6d\x47\x43\x4d\x39\x31\x42\x4d\x72\x4c',
        '\x7a\x4d\x58\x56\x42\x33\x69',
        '\x44\x4d\x76\x53\x7a\x77\x35\x4e\x44\x67\x47',
        '\x79\x32\x39\x59\x43\x4d\x76\x4a\x44\x66\x39\x56\x42\x4d\x58\x35',
        '\x42\x4d\x76\x4c\x7a\x68\x6e\x73\x7a\x77\x7a\x59\x7a\x78\x6e\x4f',
        '\x43\x4d\x76\x4b\x72\x4d\x4c\x53\x44\x67\x76\x59\x76\x32\x66\x32',
        '\x43\x4d\x76\x30\x79\x32\x47\x47\x7a\x67\x39\x55\x7a\x73\x34',
        '\x41\x77\x34\x47\x7a\x4d\x66\x53\x42\x67\x6a\x48\x79\x32\x53\x47',
        '\x43\x33\x72\x48\x43\x4e\x6e\x6a\x42\x77\x43',
        '\x7a\x33\x6a\x56\x44\x77\x35\x4b\x6c\x77\x6e\x56\x42\x67\x39\x59',
        '\x43\x4c\x6e\x30\x43\x4d\x76\x30\x79\x32\x48\x46\x44\x32\x39\x59',
        '\x74\x4d\x66\x59\x43\x4d\x39\x33\x79\x4d\x66\x55\x7a\x63\x62\x69',
        '\x79\x32\x39\x59\x43\x4d\x76\x4a\x44\x65\x39\x55\x42\x68\x4b',
        '\x74\x67\x4c\x55\x7a\x77\x66\x59\x69\x65\x7a\x50\x44\x63\x61\x4f',
        '\x7a\x68\x44\x50\x7a\x68\x72\x4f',
        '\x44\x67\x66\x59\x7a\x32\x76\x30\x71\x4d\x66\x4a\x41\x32\x44\x59',
        '\x41\x77\x39\x55\x69\x67\x4c\x5a\x69\x67\x6e\x56\x43\x67\x4c\x4c',
        '\x79\x32\x39\x54\x43\x67\x66\x59\x7a\x75\x6a\x48\x43\x32\x76\x53',
        '\x79\x77\x6e\x52\x7a\x33\x6a\x56\x44\x77\x35\x4b\x6f\x49\x61\x4a',
        '\x44\x67\x48\x4c\x69\x68\x6e\x30\x79\x78\x6a\x5a\x69\x68\x44\x50',
        '\x75\x4d\x76\x5a\x6f\x47',
        '\x45\x64\x53\x47\x79\x4d\x39\x59\x7a\x67\x76\x59\x6c\x77\x58\x4c',
        '\x7a\x67\x72\x50\x42\x4d\x43\x36\x69\x64\x62\x57\x45\x63\x61\x30',
        '\x6d\x78\x62\x34\x69\x68\x6e\x56\x42\x67\x4c\x4b\x69\x63\x6e\x4d',
        '\x79\x77\x35\x30\x41\x77\x66\x53\x41\x77\x66\x5a\x41\x77\x35\x4e',
        '\x79\x4d\x66\x4a\x41\x32\x44\x59\x42\x33\x76\x55\x7a\x64\x4f\x47',
        '\x43\x32\x58\x50\x79\x32\x75',
        '\x70\x63\x39\x49\x70\x4a\x58\x49\x43\x4a\x35\x7a\x42\x33\x75\x47',
        '\x42\x32\x34\x53\x69\x68\x6e\x56\x69\x66\x6e\x71\x71\x30\x6d\x47',
        '\x6b\x49\x4f\x47\x75\x31\x62\x64\x71\x59\x62\x55\x79\x78\x6a\x59',
        '\x75\x75\x6e\x56\x42\x77\x6a\x56\x71\x4d\x39\x34\x6c\x63\x62\x72',
        '\x79\x4d\x4c\x55\x7a\x77\x71\x47\x34\x4f\x63\x75\x69\x68\x6e\x56\x42\x68\x79',
        '\x42\x77\x76\x4b\x41\x77\x66\x55',
        '\x6d\x74\x75\x34\x6d\x64\x79\x30\x6d\x64\x62\x4f\x45\x4d\x72\x4c\x76\x65\x34',
        '\x43\x33\x72\x59\x7a\x78\x72\x4a\x41\x63\x34',
        '\x44\x67\x66\x62\x44\x4d\x66\x50\x42\x67\x66\x49\x42\x67\x75',
        '\x41\x77\x65\x47\x7a\x67\x66\x30\x79\x77\x6a\x48\x43\x32\x75\x47',
        '\x44\x32\x4c\x55\x7a\x67\x39\x33\x43\x57',
        '\x6a\x30\x66\x5a\x44\x68\x6a\x56\x74\x77\x66\x34\x75\x33\x72\x48',
        '\x69\x67\x4c\x54\x79\x77\x44\x4c',
        '\x7a\x68\x6a\x48\x7a\x31\x6e\x30\x79\x78\x6a\x30',
        '\x69\x67\x54\x4c\x7a\x78\x61\x47\x43\x33\x72\x59\x7a\x78\x72\x4a',
        '\x7a\x4e\x71\x54\x43\x4d\x66\x4b\x41\x78\x76\x5a\x6f\x49\x61\x31',
        '\x42\x67\x66\x5a\x44\x66\x6a\x4c\x43\x57',
        '\x70\x63\x39\x49\x70\x47',
        '\x42\x4e\x72\x59\x42\x32\x57\x54\x42\x33\x6a\x50\x7a\x32\x4c\x55',
        '\x69\x49\x4b\x37\x69\x68\x44\x50\x7a\x68\x72\x4f\x6f\x49\x61\x58',
        '\x71\x30\x6d\x47\x43\x4d\x76\x48\x7a\x68\x4b\x55',
        '\x7a\x63\x61\x4a\x6d\x4d\x6d\x5a\x79\x74\x72\x4b\x6f\x59\x62\x49',
        '\x43\x32\x66\x30\x44\x78\x6a\x48\x44\x67\x4c\x56\x42\x4b\x58\x50',
        '\x75\x31\x62\x64\x71\x59\x62\x4b\x42\x32\x35\x4c\x69\x6f\x6b\x61\x4c\x63\x61',
        '\x42\x4e\x6e\x30\x79\x77\x58\x53\x7a\x77\x71\x55',
        '\x43\x4e\x6a\x56\x44\x59\x35\x57\x42\x4d\x43',
        '\x7a\x78\x72\x4a\x41\x67\x76\x4b\x6c\x78\x6e\x30\x79\x78\x6a\x5a',
        '\x7a\x67\x76\x59\x43\x59\x57\x47\x71\x78\x62\x57\x42\x68\x4b\x47',
        '\x79\x4e\x72\x55\x75\x4d\x39\x31\x42\x4d\x71',
        '\x79\x32\x48\x6d',
        '\x44\x67\x76\x5a\x6c\x47\x50\x64\x41\x67\x76\x4a\x41\x59\x62\x35',
        '\x7a\x68\x6a\x48\x44\x31\x62\x56\x42\x68\x4c\x4e\x42\x32\x34',
        '\x41\x77\x71\x47\x43\x32\x48\x48\x43\x4e\x62\x4c\x42\x4d\x4c\x55',
        '\x43\x4d\x76\x48\x7a\x61',
        '\x7a\x67\x4c\x31\x43\x5a\x4f\x47\x6e\x4e\x62\x34\x6f\x59\x62\x54',
        '\x43\x68\x62\x53\x41\x77\x76\x4b\x69\x63\x48\x4a\x41\x67\x66\x55',
        '\x42\x77\x66\x34',
        '\x45\x4d\x39\x56\x42\x75\x58\x4c\x44\x4d\x76\x53'
    ];
    a0_0x3f29 = function () {
        return _0x3807a9;
    };
    return a0_0x3f29();
}
function a0_0x355345() {
    var _0x3077ba = a0_0x57df2f, _0x500205 = a0_0x57df2f;
    try {
        var _0x546b3 = File[_0x3077ba(0x30c) + _0x3077ba(0x361)] + (_0x500205(0x474) + _0x500205(0x3d1));
        if (!File[_0x500205(0x205)](_0x546b3)) {
            var _0x3bd2ca = new Bitmap(0xc, 0x8);
            _0x3bd2ca[_0x500205(0x340)](0x0);
            var _0x248019 = new Graphics(_0x3bd2ca);
            _0x248019[_0x3077ba(0x3b5)] = !![], _0x248019[_0x500205(0x270)] = new Pen(0xffdce6f0), _0x248019[_0x500205(0x413)] = new Brush(0xffdce6f0), _0x248019[_0x3077ba(0x3d7)]([
                new Point(0x2, 0x2),
                new Point(0xa, 0x2),
                new Point(0x6, 0x6)
            ]), _0x248019[_0x500205(0x22b)](), _0x3bd2ca[_0x500205(0x30a)](_0x546b3);
        }
        return File[_0x500205(0x205)](_0x546b3) ? _0x546b3 : '';
    } catch (_0x21904d) {
        return '';
    }
}
var a0_0x4e0bd8 = a0_0x355345(), a0_0x44b4af = a0_0x57df2f(0x39a) + a0_0x351fcc(0x224) + a0_0x57df2f(0x1a4) + a0_0x57df2f(0x2c1) + a0_0x57df2f(0x27a) + (a0_0x351fcc(0x377) + a0_0x57df2f(0x482) + a0_0x351fcc(0x300) + a0_0x57df2f(0x316) + a0_0x351fcc(0x3da) + a0_0x57df2f(0x336) + a0_0x57df2f(0x1ac) + a0_0x57df2f(0x1ef) + a0_0x57df2f(0x463)) + (a0_0x57df2f(0x1c9) + a0_0x351fcc(0x383) + a0_0x351fcc(0x3ca) + a0_0x57df2f(0x2ac) + a0_0x57df2f(0x2c5) + a0_0x351fcc(0x3b3) + a0_0x351fcc(0x28e) + a0_0x57df2f(0x24a) + a0_0x351fcc(0x45e) + a0_0x57df2f(0x466)) + (a0_0x57df2f(0x229) + a0_0x57df2f(0x4c9) + a0_0x351fcc(0x461) + a0_0x351fcc(0x240) + a0_0x351fcc(0x2cd) + a0_0x57df2f(0x3f8) + a0_0x57df2f(0x48b) + a0_0x57df2f(0x23d) + a0_0x57df2f(0x1a5) + a0_0x351fcc(0x2ff) + a0_0x351fcc(0x479)) + (a0_0x57df2f(0x295) + a0_0x351fcc(0x498) + a0_0x351fcc(0x478) + a0_0x57df2f(0x2d0)) + (a0_0x57df2f(0x295) + a0_0x57df2f(0x444) + a0_0x57df2f(0x224) + a0_0x57df2f(0x226) + a0_0x351fcc(0x315)) + (a0_0x57df2f(0x3bb) + a0_0x351fcc(0x2ad) + a0_0x57df2f(0x261) + a0_0x351fcc(0x29b) + a0_0x57df2f(0x3a6) + a0_0x351fcc(0x1fe) + a0_0x57df2f(0x2df) + a0_0x351fcc(0x2cb) + a0_0x57df2f(0x2bb) + a0_0x57df2f(0x4b6) + a0_0x351fcc(0x356) + a0_0x57df2f(0x327) + a0_0x351fcc(0x335)) + (a0_0x351fcc(0x41f) + a0_0x351fcc(0x480) + a0_0x351fcc(0x3f4) + a0_0x351fcc(0x418) + a0_0x351fcc(0x1c8) + a0_0x57df2f(0x368) + a0_0x57df2f(0x257) + a0_0x351fcc(0x2da) + a0_0x57df2f(0x214) + a0_0x57df2f(0x463)) + (a0_0x57df2f(0x2b4) + a0_0x57df2f(0x434) + a0_0x351fcc(0x35e) + a0_0x57df2f(0x4cd) + a0_0x351fcc(0x298) + a0_0x351fcc(0x46d) + a0_0x351fcc(0x1c0) + a0_0x351fcc(0x2d4) + a0_0x57df2f(0x3b2) + a0_0x351fcc(0x445) + a0_0x351fcc(0x3cd) + a0_0x57df2f(0x3af) + a0_0x351fcc(0x473) + a0_0x351fcc(0x4ad) + a0_0x57df2f(0x356) + a0_0x57df2f(0x47a) + a0_0x57df2f(0x28d) + a0_0x351fcc(0x245) + '\x20') + (a0_0x4e0bd8 ? a0_0x351fcc(0x2b4) + a0_0x351fcc(0x3f1) + a0_0x57df2f(0x44c) + a0_0x4e0bd8 + (a0_0x351fcc(0x3cb) + a0_0x57df2f(0x35c) + a0_0x57df2f(0x318)) : '') + (a0_0x351fcc(0x48f) + a0_0x57df2f(0x34c) + a0_0x57df2f(0x27b) + a0_0x57df2f(0x1b7) + a0_0x57df2f(0x359) + a0_0x57df2f(0x3fc) + a0_0x57df2f(0x3e8) + a0_0x351fcc(0x427) + a0_0x57df2f(0x47a) + a0_0x57df2f(0x2b3) + a0_0x57df2f(0x222) + a0_0x57df2f(0x3c7) + a0_0x351fcc(0x303) + a0_0x57df2f(0x1e3) + a0_0x351fcc(0x492) + a0_0x57df2f(0x3f9) + a0_0x57df2f(0x399)) + (a0_0x57df2f(0x48f) + a0_0x351fcc(0x49c) + a0_0x351fcc(0x3b6) + a0_0x57df2f(0x2f1) + a0_0x57df2f(0x358) + a0_0x351fcc(0x315)) + (a0_0x351fcc(0x49f) + a0_0x351fcc(0x201) + a0_0x351fcc(0x1ed) + a0_0x57df2f(0x330) + a0_0x57df2f(0x486) + a0_0x57df2f(0x316) + a0_0x57df2f(0x48a) + '\x20') + (a0_0x351fcc(0x4b0) + a0_0x351fcc(0x4c6) + a0_0x351fcc(0x325) + a0_0x351fcc(0x4bf) + a0_0x351fcc(0x265) + a0_0x57df2f(0x29e) + a0_0x351fcc(0x204) + a0_0x57df2f(0x20d) + a0_0x57df2f(0x273)) + (a0_0x57df2f(0x1f3) + a0_0x351fcc(0x250) + a0_0x351fcc(0x3e2) + a0_0x351fcc(0x363) + a0_0x351fcc(0x1aa));
function a0_0x12ee79(_0x52b18e, _0x2b1468) {
    var _0x461215 = a0_0x57df2f, _0x220810 = a0_0x57df2f;
    try {
        if (_0x2b1468 === _0x461215(0x382))
            _0x52b18e[_0x220810(0x40d)] = _0x220810(0x229) + _0x461215(0x4c9) + _0x461215(0x1b1) + _0x220810(0x247) + _0x220810(0x4b9) + _0x220810(0x26d) + _0x461215(0x1e5) + _0x220810(0x438) + _0x461215(0x1fa) + _0x220810(0x44b) + _0x461215(0x4be) + _0x220810(0x254) + _0x220810(0x295) + _0x220810(0x19c) + _0x220810(0x3a6) + _0x220810(0x476);
        else {
            if (_0x2b1468 === _0x461215(0x386))
                _0x52b18e[_0x461215(0x40d)] = _0x461215(0x229) + _0x220810(0x4c9) + _0x461215(0x211) + _0x461215(0x21e) + _0x461215(0x2a4) + _0x220810(0x26d) + _0x220810(0x1e5) + _0x220810(0x3b4) + _0x220810(0x1da) + _0x220810(0x44b) + _0x461215(0x4be) + _0x220810(0x254) + _0x220810(0x295) + _0x461215(0x19c) + _0x220810(0x3a6) + _0x461215(0x242);
        }
    } catch (_0x5a53b0) {
    }
}
function a0_0x2ce20e() {
    var _0xcd9587 = a0_0x57df2f, _0x2048d5 = a0_0x57df2f;
    try {
        var _0x9107aa = ImageWindow[_0xcd9587(0x3c2)];
        for (var _0x2f1511 = 0x0; _0x2f1511 < _0x9107aa[_0x2048d5(0x431)]; _0x2f1511++) {
            var _0x6e6dce = _0x9107aa[_0x2f1511];
            if (!_0x6e6dce || _0x6e6dce[_0x2048d5(0x26c)] || _0x6e6dce[_0xcd9587(0x22d)][_0xcd9587(0x26c)])
                continue;
            var _0x188588 = _0x6e6dce[_0x2048d5(0x22d)]['\x69\x64'] || '', _0x5cd7a6 = _0x188588[_0xcd9587(0x252)](0x0) === '\x5f' || /^AstroMaxTmp|^AstroMaxLFref|^AstroMaxLFch|^AstroMaxStarStretch_work/[_0x2048d5(0x2d9)](_0x188588), _0x402b3b = /AstroMaxCompose/[_0xcd9587(0x2d9)](_0x188588);
            if (_0x5cd7a6 || _0x402b3b && !_0x6e6dce[_0xcd9587(0x1c6)])
                try {
                    _0x6e6dce[_0x2048d5(0x344)]();
                } catch (_0x4df140) {
                }
        }
    } catch (_0x22b738) {
    }
}
function a0_0x2b2172(_0x1b9eb4) {
    return new Image(_0x1b9eb4);
}
function a0_0x5e2126(_0x349f5c, _0x360dd9) {
    var _0x579042 = a0_0x351fcc, _0x5723f8 = new Image(_0x349f5c);
    return _0x5723f8[_0x579042(0x22a)](_0x360dd9), _0x5723f8;
}
function a0_0x5417fd(_0x241b9f) {
    var _0x6b9231 = a0_0x351fcc, _0x40462b = a0_0x351fcc, _0x3448ed = _0x241b9f[_0x6b9231(0x3bd)](), _0x57cabf, _0x240ca9;
    if (_0x3448ed > 0.05)
        _0x57cabf = 0x0, _0x240ca9 = 0x1;
    else {
        var _0x107138 = _0x241b9f[_0x6b9231(0x1b0)]();
        if (_0x107138 < 1e-7)
            _0x107138 = 0.001;
        var _0x30260f = _0x107138 * 1.4826;
        _0x57cabf = Math[_0x6b9231(0x3dc)](0x0, _0x3448ed - 2.8 * _0x30260f), _0x240ca9 = Math[_0x6b9231(0x304)](0x1, _0x3448ed + 0x18 * _0x30260f) - _0x57cabf;
        if (_0x240ca9 < 0.0001)
            _0x240ca9 = 0.0001;
    }
    return {
        '\x6c\x6f': _0x57cabf,
        '\x72\x61\x6e\x67\x65': _0x240ca9
    };
}
function a0_0x5391ec(_0x4c1e56, _0x1a3a1e, _0x206018) {
    var _0x87698e = a0_0x351fcc, _0x573229 = a0_0x351fcc;
    return Math[_0x87698e(0x304)](0xff, Math[_0x573229(0x3dc)](0x0, Math[_0x573229(0x448)]((_0x4c1e56 - _0x1a3a1e) / _0x206018 * 0xff)));
}
function a0_0x3e5a6c(_0x54bfca, _0x273cd5, _0x24b191, _0x4704d4) {
    var _0xaae86a = a0_0x57df2f, _0x74de08 = a0_0x57df2f, _0x3d2238 = Math[_0xaae86a(0x304)](_0x273cd5 / _0x54bfca[_0xaae86a(0x2b6)], _0x24b191 / _0x54bfca[_0x74de08(0x1f6)]), _0x5696bf = Math[_0xaae86a(0x3dc)](0x1, Math[_0x74de08(0x448)](_0x54bfca[_0xaae86a(0x2b6)] * _0x3d2238)), _0xff6fbf = Math[_0xaae86a(0x3dc)](0x1, Math[_0xaae86a(0x448)](_0x54bfca[_0xaae86a(0x1f6)] * _0x3d2238)), _0x3a73b7 = a0_0x5e2126(_0x54bfca, _0x3d2238), _0x1899c4 = _0x4704d4 ? a0_0x5417fd(_0x54bfca) : {
            '\x6c\x6f': 0x0,
            '\x72\x61\x6e\x67\x65': 0x1
        }, _0x3ef2ac = new Bitmap(_0x5696bf, _0xff6fbf), _0x5e9429 = _0x3a73b7[_0x74de08(0x31a) + _0x74de08(0x395)];
    for (var _0x536bc5 = 0x0; _0x536bc5 < _0xff6fbf; _0x536bc5++)
        for (var _0x590969 = 0x0; _0x590969 < _0x5696bf; _0x590969++) {
            var _0x4c11e0, _0x18e6ed, _0x4d6273;
            if (_0x5e9429 === 0x1) {
                var _0x30e72f = Math[_0x74de08(0x304)](0x1, Math[_0xaae86a(0x3dc)](0x0, (_0x3a73b7[_0x74de08(0x411)](_0x590969, _0x536bc5, 0x0) - _0x1899c4['\x6c\x6f']) / _0x1899c4[_0xaae86a(0x4b3)]));
                _0x4c11e0 = _0x18e6ed = _0x4d6273 = Math[_0x74de08(0x448)](_0x30e72f * 0xff);
            } else
                _0x4c11e0 = a0_0x5391ec(_0x3a73b7[_0xaae86a(0x411)](_0x590969, _0x536bc5, 0x0), _0x1899c4['\x6c\x6f'], _0x1899c4[_0xaae86a(0x4b3)]), _0x18e6ed = a0_0x5391ec(_0x3a73b7[_0x74de08(0x411)](_0x590969, _0x536bc5, 0x1), _0x1899c4['\x6c\x6f'], _0x1899c4[_0x74de08(0x4b3)]), _0x4d6273 = a0_0x5391ec(_0x3a73b7[_0x74de08(0x411)](_0x590969, _0x536bc5, 0x2), _0x1899c4['\x6c\x6f'], _0x1899c4[_0xaae86a(0x4b3)]);
            _0x3ef2ac[_0x74de08(0x420)](_0x590969, _0x536bc5, 0xff << 0x18 | _0x4c11e0 << 0x10 | _0x18e6ed << 0x8 | _0x4d6273);
        }
    return _0x3ef2ac;
}
function a0_0x2f7705(_0x1ddadc, _0x1bcd95, _0x592482, _0x42ebf4) {
    var _0x3a364d = a0_0x351fcc, _0x11b1e5 = a0_0x351fcc, _0xe53587 = _0x1ddadc[_0x3a364d(0x2b6)], _0x240dc5 = _0x1ddadc[_0x3a364d(0x1f6)], _0x4598ee = Math[_0x3a364d(0x3dc)](0x0, Math[_0x3a364d(0x304)](_0xe53587 - 0x2, Math[_0x3a364d(0x39e)](_0x1bcd95))), _0x8ec2e8 = Math[_0x3a364d(0x3dc)](0x0, Math[_0x11b1e5(0x304)](_0x240dc5 - 0x2, Math[_0x3a364d(0x39e)](_0x592482))), _0x75273e = _0x1bcd95 - _0x4598ee, _0x33a684 = _0x592482 - _0x8ec2e8;
    return _0x1ddadc[_0x11b1e5(0x411)](_0x4598ee, _0x8ec2e8, _0x42ebf4) * (0x1 - _0x75273e) * (0x1 - _0x33a684) + _0x1ddadc[_0x3a364d(0x411)](_0x4598ee + 0x1, _0x8ec2e8, _0x42ebf4) * _0x75273e * (0x1 - _0x33a684) + _0x1ddadc[_0x11b1e5(0x411)](_0x4598ee, _0x8ec2e8 + 0x1, _0x42ebf4) * (0x1 - _0x75273e) * _0x33a684 + _0x1ddadc[_0x3a364d(0x411)](_0x4598ee + 0x1, _0x8ec2e8 + 0x1, _0x42ebf4) * _0x75273e * _0x33a684;
}
function a0_0xf3aeb2(_0x1d9fed, _0x482a1b, _0x124814, _0x1e6794, _0x241b9a, _0x563de8, _0x1bef13) {
    var _0x5591ad = a0_0x351fcc, _0x291da8 = a0_0x351fcc, _0x305ce7 = 0x1 / _0x1e6794, _0x570eec = 0x1 / _0x1e6794, _0x29f151 = Math[_0x5591ad(0x3dc)](0x0, Math[_0x5591ad(0x304)](0x1 - _0x305ce7, _0x482a1b - _0x305ce7 / 0x2)), _0x2cab50 = Math[_0x291da8(0x3dc)](0x0, Math[_0x5591ad(0x304)](0x1 - _0x570eec, _0x124814 - _0x570eec / 0x2)), _0x1e24ef = _0x1d9fed[_0x291da8(0x2b6)], _0x5ca9e4 = _0x1d9fed[_0x5591ad(0x1f6)], _0x161a30 = Math[_0x5591ad(0x304)](_0x241b9a / _0x1e24ef, _0x563de8 / _0x5ca9e4) * _0x1e6794, _0x58e38d = Math[_0x291da8(0x3dc)](0x1, Math[_0x291da8(0x448)](_0x1e24ef * _0x305ce7 * _0x161a30)), _0x29347a = Math[_0x291da8(0x3dc)](0x1, Math[_0x291da8(0x448)](_0x5ca9e4 * _0x570eec * _0x161a30)), _0x4138fe = _0x1bef13 ? a0_0x5417fd(_0x1d9fed) : {
            '\x6c\x6f': 0x0,
            '\x72\x61\x6e\x67\x65': 0x1
        }, _0xbbda8f = new Bitmap(_0x58e38d, _0x29347a), _0x1a3ebe = _0x1d9fed[_0x5591ad(0x31a) + _0x5591ad(0x395)];
    for (var _0x1a3297 = 0x0; _0x1a3297 < _0x29347a; _0x1a3297++) {
        var _0x3fac7e = (_0x2cab50 + _0x1a3297 / _0x29347a * _0x570eec) * _0x5ca9e4 - 0.5;
        for (var _0x1b3814 = 0x0; _0x1b3814 < _0x58e38d; _0x1b3814++) {
            var _0x1f3029 = (_0x29f151 + _0x1b3814 / _0x58e38d * _0x305ce7) * _0x1e24ef - 0.5, _0x334e99, _0x40e6dd, _0x3470ab;
            if (_0x1a3ebe === 0x1) {
                var _0x5e68e2 = Math[_0x291da8(0x304)](0x1, Math[_0x5591ad(0x3dc)](0x0, (a0_0x2f7705(_0x1d9fed, _0x1f3029, _0x3fac7e, 0x0) - _0x4138fe['\x6c\x6f']) / _0x4138fe[_0x291da8(0x4b3)]));
                _0x334e99 = _0x40e6dd = _0x3470ab = Math[_0x5591ad(0x448)](_0x5e68e2 * 0xff);
            } else
                _0x334e99 = a0_0x5391ec(a0_0x2f7705(_0x1d9fed, _0x1f3029, _0x3fac7e, 0x0), _0x4138fe['\x6c\x6f'], _0x4138fe[_0x291da8(0x4b3)]), _0x40e6dd = a0_0x5391ec(a0_0x2f7705(_0x1d9fed, _0x1f3029, _0x3fac7e, 0x1), _0x4138fe['\x6c\x6f'], _0x4138fe[_0x291da8(0x4b3)]), _0x3470ab = a0_0x5391ec(a0_0x2f7705(_0x1d9fed, _0x1f3029, _0x3fac7e, 0x2), _0x4138fe['\x6c\x6f'], _0x4138fe[_0x291da8(0x4b3)]);
            _0xbbda8f[_0x291da8(0x420)](_0x1b3814, _0x1a3297, 0xff << 0x18 | _0x334e99 << 0x10 | _0x40e6dd << 0x8 | _0x3470ab);
        }
    }
    return _0xbbda8f;
}
function a0_0xc2daf7(_0x15a72f) {
    var _0x22bf47 = a0_0x351fcc, _0x440de1 = a0_0x351fcc, _0x201cca = {};
    for (var _0x485f9c in _0x15a72f)
        if (Object[_0x22bf47(0x1d0)][_0x22bf47(0x45d) + '\x74\x79'][_0x22bf47(0x4c7)](_0x15a72f, _0x485f9c))
            _0x201cca[_0x485f9c] = _0x15a72f[_0x485f9c];
    return _0x201cca;
}
function a0_0x39f8(_0x33028e, _0x19eaae) {
    _0x33028e = _0x33028e - 0x199;
    var _0x3f29d7 = a0_0x3f29();
    var _0x39f8c2 = _0x3f29d7[_0x33028e];
    if (a0_0x39f8['\x42\x61\x49\x71\x54\x6e'] === undefined) {
        var _0x55eb62 = function (_0x2adfe2) {
            var _0x1eb8ff = '\x61\x62\x63\x64\x65\x66\x67\x68\x69\x6a\x6b\x6c\x6d\x6e\x6f\x70\x71\x72\x73\x74\x75\x76\x77\x78\x79\x7a\x41\x42\x43\x44\x45\x46\x47\x48\x49\x4a\x4b\x4c\x4d\x4e\x4f\x50\x51\x52\x53\x54\x55\x56\x57\x58\x59\x5a\x30\x31\x32\x33\x34\x35\x36\x37\x38\x39\x2b\x2f\x3d';
            var _0x23a92e = '', _0x22c433 = '';
            for (var _0x4b0fef = 0x0, _0x71eb5, _0x10de75, _0x463274 = 0x0; _0x10de75 = _0x2adfe2['\x63\x68\x61\x72\x41\x74'](_0x463274++); ~_0x10de75 && (_0x71eb5 = _0x4b0fef % 0x4 ? _0x71eb5 * 0x40 + _0x10de75 : _0x10de75, _0x4b0fef++ % 0x4) ? _0x23a92e += String['\x66\x72\x6f\x6d\x43\x68\x61\x72\x43\x6f\x64\x65'](0xff & _0x71eb5 >> (-0x2 * _0x4b0fef & 0x6)) : 0x0) {
                _0x10de75 = _0x1eb8ff['\x69\x6e\x64\x65\x78\x4f\x66'](_0x10de75);
            }
            for (var _0x51c57f = 0x0, _0x552ee5 = _0x23a92e['\x6c\x65\x6e\x67\x74\x68']; _0x51c57f < _0x552ee5; _0x51c57f++) {
                _0x22c433 += '\x25' + ('\x30\x30' + _0x23a92e['\x63\x68\x61\x72\x43\x6f\x64\x65\x41\x74'](_0x51c57f)['\x74\x6f\x53\x74\x72\x69\x6e\x67'](0x10))['\x73\x6c\x69\x63\x65'](-0x2);
            }
            return decodeURIComponent(_0x22c433);
        };
        a0_0x39f8['\x63\x57\x6e\x70\x61\x4b'] = _0x55eb62, a0_0x39f8['\x43\x76\x4e\x5a\x73\x6b'] = {}, a0_0x39f8['\x42\x61\x49\x71\x54\x6e'] = !![];
    }
    var _0x832319 = _0x3f29d7[0x0], _0x498123 = _0x33028e + _0x832319, _0x3c7713 = a0_0x39f8['\x43\x76\x4e\x5a\x73\x6b'][_0x498123];
    return !_0x3c7713 ? (_0x39f8c2 = a0_0x39f8['\x63\x57\x6e\x70\x61\x4b'](_0x39f8c2), a0_0x39f8['\x43\x76\x4e\x5a\x73\x6b'][_0x498123] = _0x39f8c2) : _0x39f8c2 = _0x3c7713, _0x39f8c2;
}
function a0_0xa96ac0(_0x54e96d) {
    var _0x4768e6 = a0_0x57df2f;
    try {
        _0x54e96d[_0x4768e6(0x357)] = [
            [
                0.5,
                0x0,
                0x1,
                0x0,
                0x1
            ],
            [
                0.5,
                0x0,
                0x1,
                0x0,
                0x1
            ],
            [
                0.5,
                0x0,
                0x1,
                0x0,
                0x1
            ],
            [
                0.5,
                0x0,
                0x1,
                0x0,
                0x1
            ]
        ];
    } catch (_0x55f46d) {
    }
}
function a0_0x4b72a0(_0x60f725, _0x51736d) {
    if (!_0x60f725 || !_0x51736d)
        return ![];
    for (var _0x560231 in _0x60f725) {
        if (_0x60f725[_0x560231] !== _0x51736d[_0x560231])
            return ![];
    }
    for (var _0x560231 in _0x51736d) {
        if (_0x60f725[_0x560231] !== _0x51736d[_0x560231])
            return ![];
    }
    return !![];
}
function a0_0x59eeef() {
    return {
        '\x61\x6d\x6f\x75\x6e\x74': 0xc,
        '\x62\x6c\x61\x63\x6b\x70\x6f\x69\x6e\x74': 0x0,
        '\x63\x65\x6e\x74\x65\x72\x50\x72\x6f\x74\x65\x63\x74': 0.5,
        '\x73\x61\x74\x75\x72\x61\x74\x69\x6f\x6e': 0x1,
        '\x6d\x61\x67\x65\x6e\x74\x61': 0x0
    };
}
function a0_0x59ea06() {
    return {
        '\x61\x6d\x6f\x75\x6e\x74': 0x0,
        '\x62\x6c\x61\x63\x6b\x70\x6f\x69\x6e\x74': 0x0,
        '\x63\x65\x6e\x74\x65\x72\x50\x72\x6f\x74\x65\x63\x74': 0x0,
        '\x73\x61\x74\x75\x72\x61\x74\x69\x6f\x6e': 0x1,
        '\x6d\x61\x67\x65\x6e\x74\x61': 0x0
    };
}
function a0_0x344855(_0x57e5cc, _0x5a2c1e, _0x31dd3c, _0x5bec22) {
    var _0x46562c = a0_0x57df2f, _0x29fdb1 = a0_0x57df2f, _0x4f5db1 = _0x57e5cc || _0x5a2c1e || _0x31dd3c || _0x5bec22;
    if (!_0x4f5db1)
        return null;
    var _0x425eb2 = _0x4f5db1[_0x46562c(0x2b6)], _0x527136 = _0x4f5db1[_0x29fdb1(0x1f6)], _0x44f0c8 = _0x425eb2 * _0x527136, _0x152def = new Rect(0x0, 0x0, _0x425eb2, _0x527136), _0x38039f = new ImageWindow(_0x425eb2, _0x527136, 0x3, 0x20, !![], !![], _0x46562c(0x1e9));
    _0x38039f[_0x46562c(0x3de)](), _0x38039f[_0x29fdb1(0x22d)][_0x46562c(0x38e)](0x0);
    function _0x4017bb(_0xaa19ad, _0x1dde8d) {
        var _0x1466ec = _0x29fdb1, _0x2a8e0c = _0x29fdb1, _0x2b579c = new Float32Array(_0x44f0c8);
        if (_0xaa19ad) {
            var _0x11a09f = _0xaa19ad[_0x1466ec(0x2b6)] === _0x425eb2 && _0xaa19ad[_0x1466ec(0x1f6)] === _0x527136 ? _0xaa19ad : a0_0x5e2126(_0xaa19ad, _0x425eb2 / _0xaa19ad[_0x2a8e0c(0x2b6)]);
            _0x11a09f[_0x1466ec(0x2c3)](_0x2b579c, _0x152def, 0x0);
        }
        _0x38039f[_0x2a8e0c(0x22d)][_0x1466ec(0x3f6)][_0x1466ec(0x2f8)](_0x2b579c, _0x152def, _0x1dde8d);
    }
    _0x4017bb(_0x57e5cc, 0x0), _0x4017bb(_0x5a2c1e, 0x1), _0x4017bb(_0x31dd3c, 0x2), _0x38039f[_0x29fdb1(0x22d)][_0x46562c(0x4af)]();
    var _0x5f5fc1 = new Image(_0x38039f[_0x46562c(0x22d)][_0x29fdb1(0x3f6)]);
    _0x38039f[_0x29fdb1(0x344)]();
    if (_0x5bec22) {
        var _0x4e51de = _0x5bec22[_0x46562c(0x2b6)] === _0x425eb2 && _0x5bec22[_0x29fdb1(0x1f6)] === _0x527136 ? _0x5bec22 : a0_0x5e2126(_0x5bec22, _0x425eb2 / _0x5bec22[_0x29fdb1(0x2b6)]), _0xc9c9f0 = new Float32Array(_0x44f0c8), _0x57166c = new Float32Array(_0x44f0c8), _0x4dd813 = new Float32Array(_0x44f0c8), _0x1f5a0c = new Float32Array(_0x44f0c8);
        _0x4e51de[_0x29fdb1(0x2c3)](_0xc9c9f0, _0x152def, 0x0), _0x5f5fc1[_0x29fdb1(0x2c3)](_0x57166c, _0x152def, 0x0), _0x5f5fc1[_0x29fdb1(0x2c3)](_0x4dd813, _0x152def, 0x1), _0x5f5fc1[_0x46562c(0x2c3)](_0x1f5a0c, _0x152def, 0x2);
        for (var _0x51bd67 = 0x0; _0x51bd67 < _0x44f0c8; _0x51bd67++) {
            var _0x43b65c = 0.2126 * _0x57166c[_0x51bd67] + 0.7152 * _0x4dd813[_0x51bd67] + 0.0722 * _0x1f5a0c[_0x51bd67], _0x2003d5 = _0x43b65c > 0.000001 ? _0xc9c9f0[_0x51bd67] / _0x43b65c : 0x0, _0x4532fb = _0x57166c[_0x51bd67] * _0x2003d5, _0x1e5fc9 = _0x4dd813[_0x51bd67] * _0x2003d5, _0xf738b = _0x1f5a0c[_0x51bd67] * _0x2003d5, _0x492f14 = Math[_0x46562c(0x3dc)](_0x4532fb, Math[_0x46562c(0x3dc)](_0x1e5fc9, _0xf738b));
            _0x492f14 > 0x1 && (_0x4532fb /= _0x492f14, _0x1e5fc9 /= _0x492f14, _0xf738b /= _0x492f14), _0x57166c[_0x51bd67] = _0x4532fb < 0x0 ? 0x0 : _0x4532fb, _0x4dd813[_0x51bd67] = _0x1e5fc9 < 0x0 ? 0x0 : _0x1e5fc9, _0x1f5a0c[_0x51bd67] = _0xf738b < 0x0 ? 0x0 : _0xf738b;
        }
        _0x5f5fc1[_0x46562c(0x2f8)](_0x57166c, _0x152def, 0x0), _0x5f5fc1[_0x46562c(0x2f8)](_0x4dd813, _0x152def, 0x1), _0x5f5fc1[_0x46562c(0x2f8)](_0x1f5a0c, _0x152def, 0x2);
    }
    return _0x5f5fc1;
}
function a0_0xff707b(_0x2c7d00) {
    var _0x1521e0 = a0_0x57df2f, _0x9bbb7e = a0_0x57df2f;
    if (_0x2c7d00[_0x1521e0(0x31a) + _0x1521e0(0x395)] < 0x3)
        return;
    var _0x1f6a4c = _0x2c7d00[_0x1521e0(0x2b6)], _0x493a27 = _0x2c7d00[_0x1521e0(0x1f6)], _0x49ed55 = _0x1f6a4c * _0x493a27, _0xe009ab = new Rect(0x0, 0x0, _0x1f6a4c, _0x493a27), _0x23bd69 = Math[_0x1521e0(0x3dc)](0x4, Math[_0x9bbb7e(0x39e)](Math[_0x9bbb7e(0x304)](_0x1f6a4c, _0x493a27) / 0x78)), _0x5963e4 = [], _0x219249 = [], _0x141f5d = [];
    for (var _0x48a605 = 0x0; _0x48a605 < _0x493a27; _0x48a605 += _0x23bd69)
        for (var _0x7a5213 = 0x0; _0x7a5213 < _0x1f6a4c; _0x7a5213 += _0x23bd69) {
            _0x5963e4[_0x1521e0(0x47b)](_0x2c7d00[_0x9bbb7e(0x411)](_0x7a5213, _0x48a605, 0x0)), _0x219249[_0x1521e0(0x47b)](_0x2c7d00[_0x9bbb7e(0x411)](_0x7a5213, _0x48a605, 0x1)), _0x141f5d[_0x1521e0(0x47b)](_0x2c7d00[_0x9bbb7e(0x411)](_0x7a5213, _0x48a605, 0x2));
        }
    var _0x421504 = _0x219249[_0x9bbb7e(0x3b7)]()[_0x1521e0(0x2e5)](function (_0x5d7d7e, _0x1a8a7f) {
            return _0x5d7d7e - _0x1a8a7f;
        }), _0x5b063e = _0x421504[Math[_0x9bbb7e(0x39e)](_0x421504[_0x9bbb7e(0x431)] * 0.25)];
    if (_0x5b063e < 0.000001)
        _0x5b063e = _0x421504[Math[_0x9bbb7e(0x39e)](_0x421504[_0x9bbb7e(0x431)] * 0.5)];
    function _0x8a001(_0xe7134, _0x568dc0) {
        var _0x46073d = _0x1521e0, _0x3374a0 = _0x1521e0, _0x547be = [], _0x88ea76 = [];
        for (var _0x19479c = 0x0; _0x19479c < _0xe7134[_0x46073d(0x431)]; _0x19479c++)
            _0xe7134[_0x19479c] < _0x5b063e * 0x3 && _0x568dc0[_0x19479c] < _0x5b063e * 0x3 && (_0x547be[_0x3374a0(0x47b)](_0xe7134[_0x19479c]), _0x88ea76[_0x46073d(0x47b)](_0x568dc0[_0x19479c]));
        var _0x3cce7b = _0x547be[_0x46073d(0x431)];
        if (_0x3cce7b < 0x14)
            return {
                '\x61': 0x1,
                '\x62': 0x0
            };
        var _0xbecb75 = 0x0, _0x59a729 = 0x0, _0x2c164a = 0x0, _0x5b2acc = 0x0;
        for (var _0x19479c = 0x0; _0x19479c < _0x3cce7b; _0x19479c++) {
            _0xbecb75 += _0x547be[_0x19479c], _0x59a729 += _0x88ea76[_0x19479c], _0x2c164a += _0x547be[_0x19479c] * _0x547be[_0x19479c], _0x5b2acc += _0x547be[_0x19479c] * _0x88ea76[_0x19479c];
        }
        var _0x3d4a30 = _0x3cce7b * _0x2c164a - _0xbecb75 * _0xbecb75;
        if (Math[_0x3374a0(0x1a2)](_0x3d4a30) < 1e-12)
            return {
                '\x61': 0x1,
                '\x62': 0x0
            };
        var _0x2f5be5 = (_0x3cce7b * _0x5b2acc - _0xbecb75 * _0x59a729) / _0x3d4a30;
        return _0x2f5be5 = Math[_0x3374a0(0x3dc)](0.2, Math[_0x3374a0(0x304)](0x5, _0x2f5be5)), {
            '\x61': _0x2f5be5,
            '\x62': (_0x59a729 - _0x2f5be5 * _0xbecb75) / _0x3cce7b
        };
    }
    var _0x48e38d = _0x8a001(_0x5963e4, _0x219249), _0x190bbc = _0x8a001(_0x141f5d, _0x219249), _0x29986b = new Float32Array(_0x49ed55), _0x4f15d5 = new Float32Array(_0x49ed55);
    _0x2c7d00[_0x9bbb7e(0x2c3)](_0x29986b, _0xe009ab, 0x0), _0x2c7d00[_0x9bbb7e(0x2c3)](_0x4f15d5, _0xe009ab, 0x2);
    for (var _0x1290e8 = 0x0; _0x1290e8 < _0x49ed55; _0x1290e8++) {
        var _0x495d68 = _0x48e38d['\x61'] * _0x29986b[_0x1290e8] + _0x48e38d['\x62'];
        _0x29986b[_0x1290e8] = _0x495d68 < 0x0 ? 0x0 : _0x495d68 > 0x1 ? 0x1 : _0x495d68;
        var _0x14d9a2 = _0x190bbc['\x61'] * _0x4f15d5[_0x1290e8] + _0x190bbc['\x62'];
        _0x4f15d5[_0x1290e8] = _0x14d9a2 < 0x0 ? 0x0 : _0x14d9a2 > 0x1 ? 0x1 : _0x14d9a2;
    }
    _0x2c7d00[_0x1521e0(0x2f8)](_0x29986b, _0xe009ab, 0x0), _0x2c7d00[_0x9bbb7e(0x2f8)](_0x4f15d5, _0xe009ab, 0x2);
}
function a0_0x22a271(_0x22d64e) {
    var _0x1562ce = a0_0x57df2f, _0x14219d = a0_0x57df2f;
    return Math[_0x1562ce(0x338)](_0x22d64e + Math[_0x14219d(0x3f3)](_0x22d64e * _0x22d64e + 0x1));
}
function a0_0x24cb96(_0x3f669c, _0x334268) {
    if (_0x334268 <= 0x0)
        return 0x0;
    if (_0x334268 >= 0x1)
        return 0x1;
    if (_0x3f669c <= 0x0)
        return 0x1;
    if (_0x3f669c >= 0x1)
        return 0x0;
    if (_0x3f669c === 0.5)
        return _0x334268;
    return (_0x3f669c - 0x1) * _0x334268 / ((0x2 * _0x3f669c - 0x1) * _0x334268 - _0x3f669c);
}
function a0_0x5a4559(_0x54f0b4, _0x2c6c5c, _0x1ed32f, _0x5ddb47) {
    var _0x348781 = a0_0x351fcc, _0x551558 = a0_0x351fcc;
    if (_0x5ddb47 < 0x1)
        return _0x54f0b4[_0x348781(0x3b7)](0x0);
    var _0x1aaf9f = new Float32Array(_0x54f0b4[_0x551558(0x431)]), _0x4ce093 = new Float64Array((_0x2c6c5c > _0x1ed32f ? _0x2c6c5c : _0x1ed32f) + 0x1);
    for (var _0x442b96 = 0x0; _0x442b96 < _0x1ed32f; _0x442b96++) {
        var _0x49bdaa = _0x442b96 * _0x2c6c5c;
        _0x4ce093[0x0] = 0x0;
        for (var _0x282dc3 = 0x0; _0x282dc3 < _0x2c6c5c; _0x282dc3++)
            _0x4ce093[_0x282dc3 + 0x1] = _0x4ce093[_0x282dc3] + _0x54f0b4[_0x49bdaa + _0x282dc3];
        for (var _0x539ccf = 0x0; _0x539ccf < _0x2c6c5c; _0x539ccf++) {
            var _0x987319 = _0x539ccf - _0x5ddb47;
            if (_0x987319 < 0x0)
                _0x987319 = 0x0;
            var _0x531e48 = _0x539ccf + _0x5ddb47;
            if (_0x531e48 > _0x2c6c5c - 0x1)
                _0x531e48 = _0x2c6c5c - 0x1;
            _0x1aaf9f[_0x49bdaa + _0x539ccf] = (_0x4ce093[_0x531e48 + 0x1] - _0x4ce093[_0x987319]) / (_0x531e48 - _0x987319 + 0x1);
        }
    }
    var _0x379e12 = new Float32Array(_0x54f0b4[_0x551558(0x431)]);
    for (var _0x4ed491 = 0x0; _0x4ed491 < _0x2c6c5c; _0x4ed491++) {
        _0x4ce093[0x0] = 0x0;
        for (var _0x19fdda = 0x0; _0x19fdda < _0x1ed32f; _0x19fdda++)
            _0x4ce093[_0x19fdda + 0x1] = _0x4ce093[_0x19fdda] + _0x1aaf9f[_0x19fdda * _0x2c6c5c + _0x4ed491];
        for (var _0xecc207 = 0x0; _0xecc207 < _0x1ed32f; _0xecc207++) {
            var _0x314a24 = _0xecc207 - _0x5ddb47;
            if (_0x314a24 < 0x0)
                _0x314a24 = 0x0;
            var _0x104a84 = _0xecc207 + _0x5ddb47;
            if (_0x104a84 > _0x1ed32f - 0x1)
                _0x104a84 = _0x1ed32f - 0x1;
            _0x379e12[_0xecc207 * _0x2c6c5c + _0x4ed491] = (_0x4ce093[_0x104a84 + 0x1] - _0x4ce093[_0x314a24]) / (_0x104a84 - _0x314a24 + 0x1);
        }
    }
    return _0x379e12;
}
function a0_0x638dd4(_0x135e5d, _0x284986) {
    var _0x3b6022 = a0_0x57df2f, _0x3a02c6 = a0_0x57df2f, _0x76658 = a0_0x2b2172(_0x135e5d), _0x320d2c = _0x76658[_0x3b6022(0x31a) + _0x3b6022(0x395)], _0x4b7b82 = _0x76658[_0x3a02c6(0x2b6)], _0x22c793 = _0x76658[_0x3b6022(0x1f6)], _0x2bc9bc = _0x4b7b82 * _0x22c793, _0x7dc0fc = new Rect(0x0, 0x0, _0x4b7b82, _0x22c793), _0x5c7bc6 = [];
    for (var _0xeef9d2 = 0x0; _0xeef9d2 < _0x320d2c; _0xeef9d2++) {
        var _0x244b8 = new Float32Array(_0x2bc9bc);
        _0x76658[_0x3b6022(0x2c3)](_0x244b8, _0x7dc0fc, _0xeef9d2), _0x5c7bc6[_0x3a02c6(0x47b)](_0x244b8);
    }
    var _0x1e19c7 = new Float32Array(_0x2bc9bc);
    for (var _0x39e725 = 0x0; _0x39e725 < _0x2bc9bc; _0x39e725++)
        _0x1e19c7[_0x39e725] = _0x320d2c >= 0x3 ? 0.2126 * _0x5c7bc6[0x0][_0x39e725] + 0.7152 * _0x5c7bc6[0x1][_0x39e725] + 0.0722 * _0x5c7bc6[0x2][_0x39e725] : _0x5c7bc6[0x0][_0x39e725];
    var _0x29b03f = Math[_0x3b6022(0x3dc)](0x1, Math[_0x3b6022(0x39e)](_0x2bc9bc / 0x249f0)), _0x54cb26 = [];
    for (var _0x587a43 = 0x0; _0x587a43 < _0x2bc9bc; _0x587a43 += _0x29b03f)
        _0x54cb26[_0x3b6022(0x47b)](_0x1e19c7[_0x587a43]);
    _0x54cb26[_0x3a02c6(0x2e5)](function (_0x1eb8d4, _0x2a7a66) {
        return _0x1eb8d4 - _0x2a7a66;
    });
    var _0x1dcf9e = _0x54cb26[_0x3a02c6(0x431)], _0x4914ec = _0x54cb26[Math[_0x3b6022(0x39e)](0.5 * (_0x1dcf9e - 0x1))], _0x49933d = new Array(_0x1dcf9e);
    for (var _0x1e860e = 0x0; _0x1e860e < _0x1dcf9e; _0x1e860e++)
        _0x49933d[_0x1e860e] = Math[_0x3a02c6(0x1a2)](_0x54cb26[_0x1e860e] - _0x4914ec);
    _0x49933d[_0x3a02c6(0x2e5)](function (_0x3a3145, _0x29ef68) {
        return _0x3a3145 - _0x29ef68;
    });
    var _0x3afe00 = 1.4826 * _0x49933d[Math[_0x3b6022(0x39e)](0.5 * (_0x1dcf9e - 0x1))];
    if (_0x3afe00 < 1e-7)
        _0x3afe00 = 1e-7;
    var _0x50a95e = _0x284986[_0x3b6022(0x319) + '\x73\x73'], _0x584c31 = _0x4914ec - (3.5 * (0x1 - _0x50a95e) + 0.2) * _0x3afe00;
    if (_0x584c31 < 0x0)
        _0x584c31 = 0x0;
    if (_0x584c31 > 0.95)
        _0x584c31 = 0.95;
    var _0x2c1b03 = 0x1 - _0x584c31;
    if (_0x2c1b03 < 0.00001)
        _0x2c1b03 = 0.00001;
    var _0x4f50ac = _0x284986[_0x3b6022(0x3ac) + _0x3a02c6(0x2bd)];
    if (_0x4f50ac < 0.001)
        _0x4f50ac = 0.001;
    if (_0x4f50ac > 0.5)
        _0x4f50ac = 0.5;
    var _0x177e58 = (_0x4914ec - _0x584c31) / _0x2c1b03;
    if (_0x177e58 < 0.000001)
        _0x177e58 = 0.000001;
    if (_0x177e58 > 0.5)
        _0x177e58 = 0.5;
    var _0x4a5e98 = _0x177e58 * (0x1 - _0x4f50ac) / (_0x177e58 * (0x1 - 0x2 * _0x4f50ac) + _0x4f50ac);
    if (_0x4a5e98 < 0.00001)
        _0x4a5e98 = 0.00001;
    if (_0x4a5e98 > 0.9999)
        _0x4a5e98 = 0.9999;
    var _0x2ab49c = _0x284986[_0x3a02c6(0x1bd) + _0x3a02c6(0x1c5)], _0x4160e6 = 0x1 - 0.6 * _0x2ab49c, _0x3cd693 = 0x1 - _0x4160e6;
    if (_0x3cd693 < 0.0001)
        _0x3cd693 = 0.0001;
    var _0x30ef73 = new Float32Array(_0x2bc9bc);
    for (var _0x17a0d9 = 0x0; _0x17a0d9 < _0x2bc9bc; _0x17a0d9++) {
        if ((_0x17a0d9 & 0x7ffff) === 0x0)
            processEvents();
        var _0x493015 = (_0x1e19c7[_0x17a0d9] - _0x584c31) / _0x2c1b03;
        if (_0x493015 < 0x0)
            _0x493015 = 0x0;
        else {
            if (_0x493015 > 0x1)
                _0x493015 = 0x1;
        }
        var _0x3b6962 = a0_0x24cb96(_0x4a5e98, _0x493015);
        if (_0x2ab49c > 0x0 && _0x3b6962 > _0x4160e6) {
            var _0x23dad3 = _0x3b6962 - _0x4160e6;
            _0x3b6962 = _0x4160e6 + _0x3cd693 * (0x1 - Math[_0x3a02c6(0x367)](-_0x23dad3 / _0x3cd693));
        }
        _0x30ef73[_0x17a0d9] = _0x3b6962;
    }
    if (_0x284986[_0x3b6022(0x2bf) + _0x3a02c6(0x274)]) {
        var _0x57fa9a = Math[_0x3b6022(0x448)](_0x284986[_0x3b6022(0x1de) + _0x3b6022(0x462)] / 0x2);
        if (_0x57fa9a < 0x2)
            _0x57fa9a = 0x2;
        var _0x785417 = Math[_0x3a02c6(0x39e)](Math[_0x3a02c6(0x304)](_0x4b7b82, _0x22c793) / 0x2) - 0x1;
        if (_0x57fa9a > _0x785417)
            _0x57fa9a = _0x785417;
        var _0x593e57 = a0_0x5a4559(_0x30ef73, _0x4b7b82, _0x22c793, _0x57fa9a), _0x1cb66a = _0x284986[_0x3a02c6(0x2bf) + _0x3a02c6(0x29a) + '\x79'];
        for (var _0x522c32 = 0x0; _0x522c32 < _0x2bc9bc; _0x522c32++) {
            var _0x166599 = _0x30ef73[_0x522c32] - _0x593e57[_0x522c32], _0x931281 = 0x1 - _0x593e57[_0x522c32];
            if (_0x931281 < 0x0)
                _0x931281 = 0x0;
            var _0x3a50b9 = _0x593e57[_0x522c32] + _0x166599 * (0x1 + _0x1cb66a * 0.8 * _0x931281);
            if (_0x3a50b9 < 0x0)
                _0x3a50b9 = 0x0;
            else {
                if (_0x3a50b9 > 0x1)
                    _0x3a50b9 = 0x1;
            }
            _0x30ef73[_0x522c32] = _0x3a50b9;
        }
    }
    var _0x4f98ca = _0x284986[_0x3a02c6(0x40e) + _0x3b6022(0x436)] && _0x320d2c >= 0x3, _0x4e18cb = _0x284986[_0x3a02c6(0x2f3) + _0x3b6022(0x2a2)], _0x285cf1 = _0x284986[_0x3a02c6(0x2ab) + _0x3b6022(0x373)];
    for (var _0x5447a5 = 0x0; _0x5447a5 < _0x2bc9bc; _0x5447a5++) {
        if ((_0x5447a5 & 0x7ffff) === 0x0)
            processEvents();
        var _0x131aa2, _0x1a3050, _0x244b8;
        _0x320d2c >= 0x3 ? (_0x131aa2 = _0x5c7bc6[0x0][_0x5447a5], _0x1a3050 = _0x5c7bc6[0x1][_0x5447a5], _0x244b8 = _0x5c7bc6[0x2][_0x5447a5]) : _0x131aa2 = _0x1a3050 = _0x244b8 = _0x5c7bc6[0x0][_0x5447a5];
        _0x131aa2 = (_0x131aa2 - _0x584c31) / _0x2c1b03, _0x1a3050 = (_0x1a3050 - _0x584c31) / _0x2c1b03, _0x244b8 = (_0x244b8 - _0x584c31) / _0x2c1b03;
        if (_0x131aa2 < 0x0)
            _0x131aa2 = 0x0;
        if (_0x1a3050 < 0x0)
            _0x1a3050 = 0x0;
        if (_0x244b8 < 0x0)
            _0x244b8 = 0x0;
        var _0x52b7a3 = (_0x1e19c7[_0x5447a5] - _0x584c31) / _0x2c1b03;
        if (_0x52b7a3 < 0x0)
            _0x52b7a3 = 0x0;
        var _0x28b211 = _0x52b7a3 > 1e-7 ? _0x30ef73[_0x5447a5] / _0x52b7a3 : 0x0;
        _0x131aa2 *= _0x28b211, _0x1a3050 *= _0x28b211, _0x244b8 *= _0x28b211;
        var _0x3911be = _0x320d2c >= 0x3 ? Math[_0x3b6022(0x3dc)](_0x131aa2, Math[_0x3a02c6(0x3dc)](_0x1a3050, _0x244b8)) : _0x131aa2;
        _0x3911be > 0x1 && (_0x131aa2 /= _0x3911be, _0x320d2c >= 0x3 && (_0x1a3050 /= _0x3911be, _0x244b8 /= _0x3911be));
        if (_0x4f98ca) {
            var _0x1e9a84 = 0.2126 * _0x131aa2 + 0.7152 * _0x1a3050 + 0.0722 * _0x244b8, _0x533282 = Math[_0x3b6022(0x304)](_0x131aa2, Math[_0x3a02c6(0x304)](_0x1a3050, _0x244b8)), _0x52f661 = Math[_0x3a02c6(0x3dc)](_0x131aa2, Math[_0x3b6022(0x3dc)](_0x1a3050, _0x244b8)), _0x11b77c = _0x52f661 > 0.000001 ? (_0x52f661 - _0x533282) / _0x52f661 : 0x0, _0x1fb61f = _0x1e9a84, _0x3aa23e = 0x1 + _0x4e18cb * (0x1 - _0x285cf1 * _0x11b77c) * _0x1fb61f;
            _0x131aa2 = _0x1e9a84 + (_0x131aa2 - _0x1e9a84) * _0x3aa23e, _0x1a3050 = _0x1e9a84 + (_0x1a3050 - _0x1e9a84) * _0x3aa23e, _0x244b8 = _0x1e9a84 + (_0x244b8 - _0x1e9a84) * _0x3aa23e;
        }
        _0x5c7bc6[0x0][_0x5447a5] = _0x131aa2 < 0x0 ? 0x0 : _0x131aa2 > 0x1 ? 0x1 : _0x131aa2, _0x320d2c >= 0x3 && (_0x5c7bc6[0x1][_0x5447a5] = _0x1a3050 < 0x0 ? 0x0 : _0x1a3050 > 0x1 ? 0x1 : _0x1a3050, _0x5c7bc6[0x2][_0x5447a5] = _0x244b8 < 0x0 ? 0x0 : _0x244b8 > 0x1 ? 0x1 : _0x244b8);
    }
    for (var _0x480afd = 0x0; _0x480afd < _0x320d2c; _0x480afd++)
        _0x76658[_0x3b6022(0x2f8)](_0x5c7bc6[_0x480afd], _0x7dc0fc, _0x480afd);
    return _0x76658;
}
function a0_0xdf9e17(_0x2e9725, _0x1fae47) {
    var _0x261ef0 = a0_0x57df2f, _0x4628fa = a0_0x57df2f, _0x4903b7 = a0_0x2b2172(_0x2e9725), _0x244c40 = _0x4903b7[_0x261ef0(0x31a) + _0x4628fa(0x395)], _0x52c3a5 = _0x4903b7[_0x261ef0(0x2b6)], _0xe68ad9 = _0x4903b7[_0x4628fa(0x1f6)], _0x2d4312 = _0x52c3a5 * _0xe68ad9, _0x5ebcbe = new Rect(0x0, 0x0, _0x52c3a5, _0xe68ad9), _0xf70491 = _0x1fae47[_0x261ef0(0x401)], _0x5f2c47 = _0xf70491 > 0.000001, _0x41cfb0 = _0x1fae47[_0x4628fa(0x259)], _0x1b7a06 = 0x1 - _0x41cfb0;
    if (_0x1b7a06 < 0.00001)
        _0x1b7a06 = 0.00001;
    var _0x2bb4cf = 0x1 - _0x1fae47[_0x4628fa(0x1d8) + '\x74'] * 0.6, _0x4876d1 = _0x5f2c47 ? a0_0x22a271(_0xf70491) : 0x1;
    if (_0x4876d1 < 0.000001)
        _0x4876d1 = 0.000001;
    var _0x3f764d = _0x1fae47[_0x261ef0(0x1cb)], _0x3bdf3c = _0x244c40 >= 0x3 && Math[_0x261ef0(0x1a2)](_0x3f764d - 0x1) > 0.001, _0x2b0f73 = (_0x1fae47[_0x261ef0(0x415)] === undefined ? 0x0 : _0x1fae47[_0x4628fa(0x415)]) / 0x64, _0x2fb0a1 = _0x244c40 >= 0x3 && _0x2b0f73 > 0.001, _0x29400d = [];
    for (var _0x3d2595 = 0x0; _0x3d2595 < _0x244c40; _0x3d2595++) {
        var _0xfb5b2b = new Float32Array(_0x2d4312);
        _0x4903b7[_0x4628fa(0x2c3)](_0xfb5b2b, _0x5ebcbe, _0x3d2595), _0x29400d[_0x4628fa(0x47b)](_0xfb5b2b);
    }
    for (var _0x9baefb = 0x0; _0x9baefb < _0x2d4312; _0x9baefb++) {
        if ((_0x9baefb & 0x3ffff) === 0x0)
            processEvents();
        var _0x58742e, _0x5a394e, _0xfb5b2b;
        _0x244c40 >= 0x3 ? (_0x58742e = _0x29400d[0x0][_0x9baefb], _0x5a394e = _0x29400d[0x1][_0x9baefb], _0xfb5b2b = _0x29400d[0x2][_0x9baefb]) : _0x58742e = _0x5a394e = _0xfb5b2b = _0x29400d[0x0][_0x9baefb];
        _0x58742e = (_0x58742e - _0x41cfb0) / _0x1b7a06, _0x5a394e = (_0x5a394e - _0x41cfb0) / _0x1b7a06, _0xfb5b2b = (_0xfb5b2b - _0x41cfb0) / _0x1b7a06;
        if (_0x58742e < 0x0)
            _0x58742e = 0x0;
        if (_0x5a394e < 0x0)
            _0x5a394e = 0x0;
        if (_0xfb5b2b < 0x0)
            _0xfb5b2b = 0x0;
        var _0x577add = _0x244c40 >= 0x3 ? Math[_0x4628fa(0x3dc)](_0x58742e, Math[_0x261ef0(0x3dc)](_0x5a394e, _0xfb5b2b)) : _0x58742e;
        if (_0x577add <= 1e-7) {
            _0x29400d[0x0][_0x9baefb] = 0x0;
            _0x244c40 >= 0x3 && (_0x29400d[0x1][_0x9baefb] = 0x0, _0x29400d[0x2][_0x9baefb] = 0x0);
            continue;
        }
        var _0x37859f = _0x5f2c47 ? a0_0x22a271(_0xf70491 * _0x577add) / _0x4876d1 : _0x577add;
        if (_0x37859f > _0x2bb4cf)
            _0x37859f = _0x2bb4cf;
        var _0x8fe8bd = _0x37859f / _0x577add;
        _0x58742e *= _0x8fe8bd, _0x5a394e *= _0x8fe8bd, _0xfb5b2b *= _0x8fe8bd;
        var _0x4c1532 = _0x244c40 >= 0x3 ? Math[_0x261ef0(0x3dc)](_0x58742e, Math[_0x4628fa(0x3dc)](_0x5a394e, _0xfb5b2b)) : _0x58742e;
        _0x4c1532 > 0x1 && (_0x58742e /= _0x4c1532, _0x244c40 >= 0x3 && (_0x5a394e /= _0x4c1532, _0xfb5b2b /= _0x4c1532));
        if (_0x2fb0a1) {
            var _0x4b55cd = (_0x58742e + _0xfb5b2b) * 0.5;
            if (_0x4b55cd > _0x5a394e)
                _0x5a394e += _0x2b0f73 * (_0x4b55cd - _0x5a394e);
        }
        if (_0x3bdf3c) {
            var _0x12b52d = 0.2126 * _0x58742e + 0.7152 * _0x5a394e + 0.0722 * _0xfb5b2b;
            _0x58742e = _0x12b52d + (_0x58742e - _0x12b52d) * _0x3f764d, _0x5a394e = _0x12b52d + (_0x5a394e - _0x12b52d) * _0x3f764d, _0xfb5b2b = _0x12b52d + (_0xfb5b2b - _0x12b52d) * _0x3f764d;
        }
        _0x29400d[0x0][_0x9baefb] = _0x58742e < 0x0 ? 0x0 : _0x58742e > 0x1 ? 0x1 : _0x58742e, _0x244c40 >= 0x3 && (_0x29400d[0x1][_0x9baefb] = _0x5a394e < 0x0 ? 0x0 : _0x5a394e > 0x1 ? 0x1 : _0x5a394e, _0x29400d[0x2][_0x9baefb] = _0xfb5b2b < 0x0 ? 0x0 : _0xfb5b2b > 0x1 ? 0x1 : _0xfb5b2b);
    }
    for (var _0x3d2595 = 0x0; _0x3d2595 < _0x244c40; _0x3d2595++)
        _0x4903b7[_0x4628fa(0x2f8)](_0x29400d[_0x3d2595], _0x5ebcbe, _0x3d2595);
    return _0x4903b7;
}
function a0_0x144c5d(_0x1a5858) {
    var _0x194e40 = a0_0x57df2f, _0x568a3d = a0_0x57df2f;
    try {
        var _0x36db5a = _0x1a5858[_0x194e40(0x2b1) + _0x194e40(0x281)];
        if (typeof _0x36db5a === _0x568a3d(0x19d))
            _0x36db5a = _0x1a5858[_0x194e40(0x2b1) + _0x194e40(0x281)]();
        return _0x36db5a === !![];
    } catch (_0x4b964c) {
    }
    return ![];
}
function a0_0x31b58e(_0x4b1bb2) {
    var _0x5ea2ca = a0_0x351fcc, _0x2cfef3 = a0_0x351fcc;
    if (a0_0x144c5d(_0x4b1bb2))
        return !![];
    try {
        if (_0x4b1bb2[_0x5ea2ca(0x43b) + _0x2cfef3(0x2dd)] && _0x4b1bb2[_0x2cfef3(0x43b) + _0x2cfef3(0x2dd)]() != null)
            return !![];
    } catch (_0x40ee3b) {
    }
    try {
        var _0x38d809 = _0x4b1bb2[_0x2cfef3(0x2e9)];
        for (var _0x34b304 = 0x0; _0x34b304 < _0x38d809[_0x2cfef3(0x431)]; _0x34b304++) {
            var _0x125bcd = _0x38d809[_0x34b304][_0x5ea2ca(0x4c4)][_0x5ea2ca(0x35f)]();
            if (_0x125bcd === _0x2cfef3(0x202) || _0x125bcd === _0x5ea2ca(0x1a3))
                return !![];
        }
    } catch (_0x1555db) {
    }
    return ![];
}
function a0_0x3408fa(_0x4c5710) {
    var _0x18b8ac = a0_0x57df2f, _0x5000f6 = a0_0x57df2f;
    if (!(_0x4c5710 && !_0x4c5710[_0x18b8ac(0x26c)] && _0x4c5710[_0x18b8ac(0x22d)] && !_0x4c5710[_0x5000f6(0x22d)][_0x5000f6(0x26c)]))
        return ![];
    var _0x504642 = _0x4c5710[_0x5000f6(0x22d)]['\x69\x64'] || '';
    if (_0x504642[_0x18b8ac(0x252)](0x0) === '\x5f')
        return ![];
    if (/(^AstroMaxTmp|^AstroMaxLF|^AstroMaxCompose|^AstroMaxStarStretch_work|_work$)/[_0x18b8ac(0x2d9)](_0x504642))
        return ![];
    return !![];
}
class a0_0x48dfa0 extends Dialog {
    constructor() {
        var _0x15a340 = a0_0x57df2f, _0x255570 = a0_0x57df2f;
        super();
        var _0x5e3baf = this;
        this[_0x15a340(0x402)] = [];
        var _0x43d7da = ImageWindow[_0x15a340(0x3c2)];
        for (var _0x39f481 = 0x0; _0x39f481 < _0x43d7da[_0x255570(0x431)]; _0x39f481++)
            if (a0_0x3408fa(_0x43d7da[_0x39f481]))
                this[_0x255570(0x402)][_0x15a340(0x47b)](_0x43d7da[_0x39f481]);
        this[_0x255570(0x439)] = _0x255570(0x37c), this[_0x15a340(0x1c7)] = null, this[_0x15a340(0x3a5)] = null, this[_0x255570(0x3c8)] = null, this[_0x255570(0x2a6) + '\x70'] = null, this[_0x255570(0x2c4)] = 0.3, this[_0x255570(0x25c)] = ![], this[_0x15a340(0x365)] = ![], this[_0x255570(0x208)] = ![], this[_0x255570(0x3dd)] = 0x4, this[_0x255570(0x2aa)] = 0.5, this[_0x255570(0x488)] = 0.5, this[_0x15a340(0x3c5)] = null, this[_0x15a340(0x2f5)] = null, this[_0x255570(0x289)] = [], this[_0x255570(0x1e4) + '\x74\x65'] = ![], this[_0x255570(0x3ae) + _0x15a340(0x47d)] = null, this[_0x15a340(0x470) + '\x65'] = ![], this[_0x255570(0x32d)] = null, this[_0x15a340(0x1dd)] = null, this['\x70'] = a0_0x59eeef(), this[_0x255570(0x389)] = _0x255570(0x2f2) + _0x255570(0x43c) + a0_0x23a92e;
        var _0x180730 = 0x280;
        this['\x50\x57'] = _0x180730, this['\x50\x48'] = 0x208, this[_0x255570(0x2ae)] = new Control(this);
        var _0x5acec6 = this[_0x15a340(0x25f) + _0x255570(0x4a4)];
        this[_0x15a340(0x2ae)][_0x15a340(0x237)](Math[_0x15a340(0x304)](_0x180730, Math[_0x255570(0x3dc)](0x12c, _0x5acec6[_0x255570(0x2b6)] - 0x21c)), Math[_0x15a340(0x304)](this['\x50\x48'], Math[_0x255570(0x3dc)](0xdc, _0x5acec6[_0x255570(0x1f6)] - 0x17c))), this[_0x15a340(0x2ae)][_0x255570(0x42f)] = function () {
            var _0x191ed9 = _0x255570, _0x5b82f3 = _0x255570, _0x472c3e = new Graphics(_0x5e3baf[_0x191ed9(0x2ae)]), _0x2e0be2 = _0x5e3baf[_0x5b82f3(0x2ae)][_0x191ed9(0x2b6)], _0x21a2b5 = _0x5e3baf[_0x5b82f3(0x2ae)][_0x5b82f3(0x1f6)];
            _0x472c3e[_0x5b82f3(0x366)](0x0, 0x0, _0x2e0be2, _0x21a2b5, new Brush(0xff101014));
            if (_0x5e3baf[_0x191ed9(0x2a6) + '\x70'] !== null) {
                var _0x16afa7 = _0x5e3baf[_0x191ed9(0x2a6) + '\x70'][_0x191ed9(0x2b6)], _0x10e21d = _0x5e3baf[_0x5b82f3(0x2a6) + '\x70'][_0x5b82f3(0x1f6)];
                _0x472c3e[_0x191ed9(0x346)](Math[_0x5b82f3(0x448)]((_0x2e0be2 - _0x16afa7) / 0x2), Math[_0x191ed9(0x448)]((_0x21a2b5 - _0x10e21d) / 0x2), _0x5e3baf[_0x191ed9(0x2a6) + '\x70']), _0x5e3baf[_0x191ed9(0x365)] && (_0x472c3e[_0x5b82f3(0x270)] = new Pen(0xffffd040, 0x1), _0x472c3e[_0x191ed9(0x291)](0xa, 0x12, _0x191ed9(0x2eb) + '\x52\x53')), !_0x5e3baf[_0x191ed9(0x208)] && _0x5e3baf[_0x5b82f3(0x2f5)] !== null && (_0x472c3e[_0x191ed9(0x270)] = new Pen(0xffffff00, 0x1), _0x472c3e[_0x5b82f3(0x2a7)](_0x5e3baf[_0x191ed9(0x2f5)]['\x78'], _0x5e3baf[_0x191ed9(0x2f5)]['\x79'], _0x5e3baf[_0x5b82f3(0x2f5)]['\x78'] + _0x5e3baf[_0x5b82f3(0x2f5)]['\x77'], _0x5e3baf[_0x191ed9(0x2f5)]['\x79'] + _0x5e3baf[_0x191ed9(0x2f5)]['\x68']));
            } else
                _0x472c3e[_0x191ed9(0x270)] = new Pen(0xff888888, 0x1), _0x472c3e[_0x191ed9(0x291)](0x10, Math[_0x191ed9(0x448)](_0x21a2b5 / 0x2) - 0x8, _0x5b82f3(0x1ab) + _0x191ed9(0x4ab) + _0x191ed9(0x414) + _0x5b82f3(0x33b));
            _0x472c3e[_0x5b82f3(0x22b)]();
        }, this[_0x255570(0x2ae)][_0x15a340(0x487)] = function (_0x1cb0c, _0x816253) {
            var _0x4e2faf = _0x255570, _0x1b6500 = _0x255570;
            _0x5e3baf['\x50\x57'] = _0x1cb0c, _0x5e3baf['\x50\x48'] = _0x816253;
            if (_0x5e3baf[_0x4e2faf(0x3c8)] !== null)
                _0x5e3baf[_0x4e2faf(0x4a8) + '\x77']();
            else
                _0x5e3baf[_0x1b6500(0x2ae)][_0x1b6500(0x424)]();
        }, this[_0x15a340(0x2ae)][_0x255570(0x42c)] = function (_0x38e33e, _0x2dbfc3) {
            var _0xd03bb = _0x15a340, _0x4dcabc = _0x15a340;
            _0x5e3baf[_0xd03bb(0x3c5)] = {
                '\x78': _0x38e33e,
                '\x79': _0x2dbfc3
            }, _0x5e3baf[_0xd03bb(0x2f5)] = null;
        }, this[_0x15a340(0x2ae)][_0x255570(0x28f)] = function (_0x3fe743, _0x5ade8c) {
            var _0xc4a7ef = _0x255570, _0x69bd40 = _0x255570;
            if (_0x5e3baf[_0xc4a7ef(0x3c5)] === null || _0x5e3baf[_0xc4a7ef(0x208)])
                return;
            _0x5e3baf[_0xc4a7ef(0x2f5)] = {
                '\x78': Math[_0xc4a7ef(0x304)](_0x5e3baf[_0x69bd40(0x3c5)]['\x78'], _0x3fe743),
                '\x79': Math[_0x69bd40(0x304)](_0x5e3baf[_0x69bd40(0x3c5)]['\x79'], _0x5ade8c),
                '\x77': Math[_0x69bd40(0x1a2)](_0x3fe743 - _0x5e3baf[_0x69bd40(0x3c5)]['\x78']),
                '\x68': Math[_0x69bd40(0x1a2)](_0x5ade8c - _0x5e3baf[_0xc4a7ef(0x3c5)]['\x79'])
            }, _0x5e3baf[_0x69bd40(0x2ae)][_0x69bd40(0x424)]();
        }, this[_0x15a340(0x2ae)][_0x15a340(0x349) + '\x73\x65'] = function (_0x1b363b, _0x3c1ebf) {
            var _0x3fef54 = _0x15a340, _0x4d5c71 = _0x15a340;
            if (_0x5e3baf[_0x3fef54(0x3c5)] === null)
                return;
            var _0x406085 = _0x5e3baf[_0x3fef54(0x2f5)] !== null && _0x5e3baf[_0x4d5c71(0x2f5)]['\x77'] > 0xe && _0x5e3baf[_0x3fef54(0x2f5)]['\x68'] > 0xe;
            if (!_0x5e3baf[_0x3fef54(0x208)] && _0x406085 && _0x5e3baf[_0x4d5c71(0x2a6) + '\x70'] !== null) {
                var _0x1a6bce = _0x5e3baf[_0x4d5c71(0x2a6) + '\x70'][_0x4d5c71(0x2b6)], _0x522b31 = _0x5e3baf[_0x3fef54(0x2a6) + '\x70'][_0x4d5c71(0x1f6)], _0x499836 = _0x5e3baf[_0x3fef54(0x2ae)][_0x3fef54(0x2b6)], _0x133400 = _0x5e3baf[_0x3fef54(0x2ae)][_0x4d5c71(0x1f6)], _0x36c8d1 = Math[_0x4d5c71(0x448)]((_0x499836 - _0x1a6bce) / 0x2), _0x462159 = Math[_0x3fef54(0x448)]((_0x133400 - _0x522b31) / 0x2), _0x2bb43d = (_0x5e3baf[_0x4d5c71(0x2f5)]['\x78'] - _0x36c8d1) / _0x1a6bce, _0x43fc01 = (_0x5e3baf[_0x3fef54(0x2f5)]['\x79'] - _0x462159) / _0x522b31, _0x5dd0b7 = _0x5e3baf[_0x3fef54(0x2f5)]['\x77'] / _0x1a6bce, _0x355ee8 = _0x5e3baf[_0x4d5c71(0x2f5)]['\x68'] / _0x522b31;
                _0x5e3baf[_0x3fef54(0x2aa)] = Math[_0x3fef54(0x3dc)](0x0, Math[_0x4d5c71(0x304)](0x1, _0x2bb43d + _0x5dd0b7 / 0x2)), _0x5e3baf[_0x4d5c71(0x488)] = Math[_0x4d5c71(0x3dc)](0x0, Math[_0x3fef54(0x304)](0x1, _0x43fc01 + _0x355ee8 / 0x2));
                var _0x5ca25a = (_0x5dd0b7 + _0x355ee8) / 0x2;
                _0x5e3baf[_0x3fef54(0x3dd)] = _0x5ca25a < 0.15 ? 0x8 : _0x5ca25a < 0.35 ? 0x4 : 0x2, _0x5e3baf[_0x4d5c71(0x208)] = !![], _0x5e3baf[_0x3fef54(0x471)][_0x3fef54(0x351)] = !![], _0x5e3baf[_0x4d5c71(0x4a8) + '\x77']();
            }
            _0x5e3baf[_0x3fef54(0x3c5)] = null, _0x5e3baf[_0x4d5c71(0x2f5)] = null, _0x5e3baf[_0x3fef54(0x2ae)][_0x3fef54(0x424)]();
        };
        function _0x3b5e59(_0x3ac3d5, _0x1b3348, _0x4fd39e, _0x441e79, _0x551cff, _0x2a87fc) {
            var _0x2172e9 = _0x15a340, _0x4d26c5 = _0x15a340, _0x47ef25 = new Label(_0x5e3baf);
            _0x47ef25[_0x2172e9(0x23b)] = _0x3ac3d5, _0x47ef25[_0x2172e9(0x1f9)] = 0x78;
            var _0x1a828e = new Slider(_0x5e3baf);
            _0x1a828e[_0x2172e9(0x1f9)] = 0x64;
            var _0x3bc589 = 0x3e8;
            _0x1a828e[_0x2172e9(0x2bc)](0x0, _0x3bc589), _0x1a828e[_0x4d26c5(0x31b)] = Math[_0x2172e9(0x448)]((_0x441e79 - _0x1b3348) / (_0x4fd39e - _0x1b3348) * _0x3bc589);
            var _0x2a599b = new Edit(_0x5e3baf);
            _0x2a599b[_0x2172e9(0x326)] = !![], _0x2a599b[_0x2172e9(0x1f9)] = 0x36, _0x2a599b[_0x4d26c5(0x1ff)] = 0x36, _0x2a599b[_0x4d26c5(0x23b)] = _0x441e79[_0x4d26c5(0x1d4)](_0x551cff), _0x1a828e[_0x4d26c5(0x32c) + '\x65\x64'] = function (_0x175a69) {
                var _0x2f9283 = _0x4d26c5, _0x3b29d0 = _0x4d26c5, _0x1d11a9 = _0x1b3348 + _0x175a69 / _0x3bc589 * (_0x4fd39e - _0x1b3348);
                _0x2a599b[_0x2f9283(0x23b)] = _0x1d11a9[_0x2f9283(0x1d4)](_0x551cff), _0x2a87fc(_0x1d11a9), _0x5e3baf[_0x2f9283(0x3a1)] = !![];
            }, _0x1a828e[_0x2172e9(0x349) + '\x73\x65'] = function () {
                var _0xd9c48 = _0x4d26c5, _0x3bc9db = _0x4d26c5;
                _0x5e3baf[_0xd9c48(0x3a1)] && (_0x5e3baf[_0xd9c48(0x3a1)] = ![], _0x5e3baf[_0xd9c48(0x234)]());
            };
            var _0x3ffa0b = new HorizontalSizer();
            return _0x3ffa0b[_0x2172e9(0x428)] = 0x6, _0x3ffa0b[_0x4d26c5(0x1db)](_0x47ef25), _0x3ffa0b[_0x2172e9(0x1db)](_0x1a828e, 0x1), _0x3ffa0b[_0x2172e9(0x1db)](_0x2a599b), {
                '\x72\x6f\x77': _0x3ffa0b,
                '\x73\x6c\x69\x64\x65\x72': _0x1a828e,
                '\x65\x64\x69\x74': _0x2a599b,
                '\x73\x65\x74': function (_0x2b6dab) {
                    var _0x117378 = _0x2172e9, _0x20b546 = _0x2172e9;
                    _0x1a828e[_0x117378(0x31b)] = Math[_0x20b546(0x448)]((_0x2b6dab - _0x1b3348) / (_0x4fd39e - _0x1b3348) * _0x3bc589), _0x2a599b[_0x117378(0x23b)] = _0x2b6dab[_0x117378(0x1d4)](_0x551cff);
                }
            };
        }
        function _0x30f8a8(_0x8c31ab) {
            var _0x4cf0e5 = _0x15a340, _0x372bdd = _0x15a340, _0x36a396 = new GroupBox(_0x5e3baf);
            return _0x36a396[_0x4cf0e5(0x28b)] = _0x8c31ab, _0x36a396[_0x4cf0e5(0x219)] = new VerticalSizer(), _0x36a396[_0x372bdd(0x219)][_0x372bdd(0x2d7)] = 0x6, _0x36a396[_0x372bdd(0x219)][_0x4cf0e5(0x428)] = 0x4, _0x36a396;
        }
        var _0x328dcb = new Label(this);
        _0x328dcb[_0x255570(0x23b)] = _0x255570(0x2f9), _0x328dcb[_0x255570(0x1f9)] = 0x3c, this[_0x15a340(0x362)] = new ComboBox(this), this[_0x15a340(0x362)][_0x15a340(0x469)](_0x255570(0x375) + _0x255570(0x483)), this[_0x255570(0x362)][_0x255570(0x469)](_0x255570(0x430) + _0x15a340(0x392)), this[_0x255570(0x362)][_0x255570(0x2e3) + '\x65\x64'] = function (_0x54f82b) {
            var _0x564f7d = _0x255570, _0x28eb7f = _0x255570;
            _0x5e3baf[_0x564f7d(0x439)] = _0x54f82b === 0x1 ? _0x28eb7f(0x306) : _0x28eb7f(0x37c), _0x5e3baf[_0x564f7d(0x4a7)]();
        };
        var _0xc0d6c5 = new HorizontalSizer();
        _0xc0d6c5[_0x15a340(0x428)] = 0x6, _0xc0d6c5[_0x15a340(0x1db)](_0x328dcb), _0xc0d6c5[_0x255570(0x1db)](this[_0x255570(0x362)], 0x1);
        var _0x2d1c5c = _0x30f8a8(_0x15a340(0x40b));
        this[_0x255570(0x203)] = new Label(this), this[_0x15a340(0x203)][_0x15a340(0x23b)] = _0x255570(0x2f7), this[_0x15a340(0x203)][_0x255570(0x1f9)] = 0x3c, this[_0x15a340(0x1f2)] = new ComboBox(this), this[_0x255570(0x1f2)][_0x15a340(0x469)](_0x15a340(0x1b9));
        for (var _0x39f481 = 0x0; _0x39f481 < this[_0x255570(0x402)][_0x15a340(0x431)]; _0x39f481++)
            this[_0x255570(0x1f2)][_0x15a340(0x469)](this[_0x255570(0x402)][_0x39f481][_0x255570(0x22d)]['\x69\x64']);
        this[_0x15a340(0x1f2)][_0x255570(0x2e3) + '\x65\x64'] = function (_0x55bb30) {
            var _0x34f322 = _0x15a340;
            _0x5e3baf[_0x34f322(0x496)](_0x55bb30 - 0x1);
        }, this[_0x255570(0x38f)] = new HorizontalSizer(), this[_0x15a340(0x38f)][_0x15a340(0x428)] = 0x6, this[_0x15a340(0x38f)][_0x255570(0x1db)](this[_0x15a340(0x203)]), this[_0x15a340(0x38f)][_0x15a340(0x1db)](this[_0x255570(0x1f2)], 0x1);
        function _0x545201(_0x3a4787) {
            var _0x459629 = _0x15a340, _0x54db6f = _0x15a340, _0x2cd8eb = new Label(_0x5e3baf);
            _0x2cd8eb[_0x459629(0x23b)] = _0x3a4787, _0x2cd8eb[_0x54db6f(0x1f9)] = 0x28;
            var _0x5b2cdf = new ComboBox(_0x5e3baf);
            _0x5b2cdf[_0x459629(0x469)](_0x54db6f(0x1b9));
            for (var _0x4d8c06 = 0x0; _0x4d8c06 < _0x5e3baf[_0x54db6f(0x402)][_0x54db6f(0x431)]; _0x4d8c06++)
                _0x5b2cdf[_0x54db6f(0x469)](_0x5e3baf[_0x54db6f(0x402)][_0x4d8c06][_0x54db6f(0x22d)]['\x69\x64']);
            var _0x335b0e = new HorizontalSizer();
            return _0x335b0e[_0x54db6f(0x428)] = 0x6, _0x335b0e[_0x54db6f(0x1db)](_0x2cd8eb), _0x335b0e[_0x54db6f(0x1db)](_0x5b2cdf, 0x1), {
                '\x72\x6f\x77': _0x335b0e,
                '\x63\x6d\x62': _0x5b2cdf
            };
        }
        this[_0x255570(0x32f)] = _0x545201('\x52\x3a'), this[_0x255570(0x213)] = _0x545201('\x47\x3a'), this[_0x255570(0x2e1)] = _0x545201('\x42\x3a'), this[_0x255570(0x3d5)] = _0x545201('\x4c\x3a'), this[_0x255570(0x3d5)][_0x15a340(0x20f)][_0x255570(0x299)] = _0x15a340(0x409) + _0x255570(0x36c) + _0x15a340(0x2c7) + _0x15a340(0x1d6) + _0x15a340(0x1b4) + _0x15a340(0x27d), this[_0x255570(0x1f1)] = new PushButton(this), this[_0x15a340(0x1f1)][_0x15a340(0x23b)] = _0x15a340(0x381) + _0x15a340(0x267), a0_0x12ee79(this[_0x15a340(0x1f1)], _0x255570(0x382)), this[_0x15a340(0x1f1)][_0x255570(0x296)] = function () {
            var _0x2c7129 = _0x15a340, _0x9db183 = _0x15a340;
            _0x5e3baf[_0x2c7129(0x1bb) + _0x2c7129(0x22f)]();
        }, this[_0x255570(0x3df)] = new VerticalSizer(), this[_0x255570(0x3df)][_0x255570(0x428)] = 0x4, this[_0x15a340(0x3df)][_0x255570(0x1db)](this[_0x255570(0x32f)][_0x255570(0x31c)]), this[_0x15a340(0x3df)][_0x255570(0x1db)](this[_0x15a340(0x213)][_0x15a340(0x31c)]), this[_0x255570(0x3df)][_0x255570(0x1db)](this[_0x255570(0x2e1)][_0x15a340(0x31c)]), this[_0x255570(0x3df)][_0x255570(0x1db)](this[_0x15a340(0x3d5)][_0x15a340(0x31c)]), this[_0x255570(0x3df)][_0x255570(0x1db)](this[_0x255570(0x1f1)]), _0x2d1c5c[_0x15a340(0x219)][_0x15a340(0x1db)](this[_0x15a340(0x38f)]), _0x2d1c5c[_0x255570(0x219)][_0x255570(0x1db)](this[_0x15a340(0x3df)]);
        var _0x3f7140 = _0x30f8a8(_0x255570(0x297) + _0x15a340(0x324));
        this[_0x255570(0x39b)] = new PushButton(this), this[_0x255570(0x39b)][_0x15a340(0x23b)] = _0x15a340(0x3aa) + _0x255570(0x30d) + _0x15a340(0x449), this[_0x255570(0x39b)][_0x15a340(0x296)] = function () {
            var _0x18ab75 = _0x15a340;
            _0x5e3baf[_0x18ab75(0x33f)]();
        }, this[_0x15a340(0x394)] = new PushButton(this), this[_0x255570(0x394)][_0x15a340(0x23b)] = _0x255570(0x4b7) + _0x15a340(0x3fb) + '\x6e', this[_0x15a340(0x394)][_0x15a340(0x296)] = function () {
            var _0x4fae19 = _0x255570;
            _0x5e3baf[_0x4fae19(0x1cc)]();
        }, _0x3f7140[_0x15a340(0x219)][_0x255570(0x1db)](this[_0x15a340(0x39b)]), _0x3f7140[_0x255570(0x219)][_0x255570(0x1db)](this[_0x15a340(0x394)]);
        var _0x3bb89e = _0x30f8a8(_0x15a340(0x328) + _0x255570(0x30f) + _0x15a340(0x2ce));
        this[_0x15a340(0x221)] = new PushButton(this), this[_0x255570(0x221)][_0x255570(0x23b)] = _0x255570(0x2fd) + _0x15a340(0x388) + _0x255570(0x333), this[_0x255570(0x221)][_0x255570(0x296)] = function () {
            var _0x94b942 = _0x15a340;
            _0x5e3baf[_0x94b942(0x3ef) + '\x73']();
        }, this[_0x15a340(0x3d4)] = new PushButton(this), this[_0x15a340(0x3d4)][_0x255570(0x23b)] = _0x255570(0x26a) + _0x255570(0x341) + _0x15a340(0x342), this[_0x15a340(0x3d4)][_0x15a340(0x299)] = _0x15a340(0x422) + _0x255570(0x4b2) + _0x255570(0x48e) + _0x15a340(0x2d5) + _0x255570(0x1c2) + _0x255570(0x3fe) + _0x15a340(0x378) + _0x255570(0x4d1) + _0x15a340(0x2cf), this[_0x15a340(0x3d4)][_0x15a340(0x351)] = ![], this[_0x15a340(0x3d4)][_0x15a340(0x296)] = function () {
            var _0x2c7b57 = _0x255570;
            _0x5e3baf[_0x2c7b57(0x46e)]();
        }, this[_0x15a340(0x2a1)] = new PushButton(this), this[_0x255570(0x2a1)][_0x255570(0x23b)] = _0x255570(0x2a8) + _0x15a340(0x437) + '\x65', a0_0x12ee79(this[_0x255570(0x2a1)], _0x255570(0x386)), this[_0x15a340(0x2a1)][_0x255570(0x299)] = _0x15a340(0x248) + _0x255570(0x235) + _0x255570(0x260) + _0x15a340(0x243) + _0x15a340(0x4a1) + _0x255570(0x2ef) + _0x255570(0x426) + _0x255570(0x433) + _0x255570(0x29d) + _0x255570(0x348), this[_0x255570(0x2a1)][_0x15a340(0x351)] = ![], this[_0x15a340(0x2a1)][_0x15a340(0x296)] = function () {
            var _0x4ff947 = _0x255570;
            _0x5e3baf[_0x4ff947(0x4d4)]();
        }, this[_0x15a340(0x2a3)] = _0x3b5e59(_0x15a340(0x4cb) + '\x6e\x74', 0x0, 0x3c, 0xc, 0x0, function (_0x11417e) {
            var _0x36eeb0 = _0x15a340;
            _0x5e3baf['\x70'][_0x36eeb0(0x401)] = _0x11417e;
        }), this[_0x255570(0x31f)] = _0x3b5e59(_0x255570(0x2fa), 0x0, 0.2, 0x0, 0x3, function (_0x251708) {
            var _0x3cd631 = _0x15a340;
            _0x5e3baf['\x70'][_0x3cd631(0x259)] = _0x251708;
        }), this[_0x255570(0x236)] = _0x3b5e59(_0x15a340(0x285) + _0x255570(0x38d), 0x0, 0x1, 0.5, 0x2, function (_0x2a4921) {
            var _0x5d675c = _0x255570;
            _0x5e3baf['\x70'][_0x5d675c(0x1d8) + '\x74'] = _0x2a4921;
        }), this[_0x255570(0x4b4)] = _0x3b5e59(_0x15a340(0x1e2) + _0x15a340(0x4b1), 0x0, 0x2, 0x1, 0x2, function (_0x2498be) {
            var _0x3c0707 = _0x15a340;
            _0x5e3baf['\x70'][_0x3c0707(0x1cb)] = _0x2498be;
        }), this[_0x15a340(0x309)] = _0x3b5e59(_0x255570(0x283) + _0x255570(0x2f4), 0x0, 0x64, 0x0, 0x0, function (_0x461883) {
            var _0x527d8c = _0x255570;
            _0x5e3baf['\x70'][_0x527d8c(0x415)] = _0x461883;
        }), _0x3bb89e[_0x255570(0x219)][_0x255570(0x1db)](this[_0x255570(0x2a1)]), _0x3bb89e[_0x255570(0x219)][_0x255570(0x1db)](this[_0x15a340(0x221)]), _0x3bb89e[_0x15a340(0x219)][_0x255570(0x1db)](this[_0x15a340(0x3d4)]), _0x3bb89e[_0x255570(0x219)][_0x15a340(0x1db)](this[_0x255570(0x2a3)][_0x15a340(0x31c)]), _0x3bb89e[_0x255570(0x219)][_0x255570(0x1db)](this[_0x255570(0x31f)][_0x255570(0x31c)]), _0x3bb89e[_0x255570(0x219)][_0x15a340(0x1db)](this[_0x15a340(0x236)][_0x255570(0x31c)]), _0x3bb89e[_0x255570(0x219)][_0x255570(0x1db)](this[_0x15a340(0x4b4)][_0x15a340(0x31c)]), _0x3bb89e[_0x15a340(0x219)][_0x255570(0x1db)](this[_0x255570(0x309)][_0x255570(0x31c)]);
        var _0x930954 = _0x30f8a8(_0x255570(0x467));
        this[_0x255570(0x45f)] = new Label(this), this[_0x255570(0x45f)][_0x255570(0x23b)] = _0x255570(0x442) + _0x255570(0x2db), this[_0x15a340(0x407)] = new PushButton(this), this[_0x15a340(0x407)][_0x255570(0x23b)] = _0x15a340(0x2a0) + _0x15a340(0x2b2), a0_0x12ee79(this[_0x15a340(0x407)], _0x15a340(0x382)), this[_0x255570(0x407)][_0x15a340(0x299)] = _0x255570(0x239) + _0x255570(0x251) + _0x15a340(0x1f8) + _0x15a340(0x46a) + _0x15a340(0x396) + _0x15a340(0x207) + _0x255570(0x3c6) + _0x15a340(0x33a), this[_0x255570(0x407)][_0x255570(0x351)] = ![], this[_0x255570(0x407)][_0x15a340(0x296)] = function () {
            var _0x23bba8 = _0x15a340;
            _0x5e3baf[_0x23bba8(0x447) + '\x65']();
        }, this[_0x255570(0x218)] = new PushButton(this), this[_0x15a340(0x218)][_0x255570(0x23b)] = _0x255570(0x4d5), this[_0x255570(0x218)][_0x255570(0x351)] = ![], this[_0x255570(0x218)][_0x255570(0x299)] = _0x255570(0x412) + _0x15a340(0x416) + _0x255570(0x30e) + _0x255570(0x276) + _0x255570(0x275) + _0x15a340(0x3ee) + _0x15a340(0x354) + '\x79\x2e', this[_0x255570(0x218)][_0x255570(0x296)] = function () {
            var _0x108196 = _0x15a340;
            _0x5e3baf[_0x108196(0x32e)]();
        }, this[_0x15a340(0x19e)] = new PushButton(this), this[_0x15a340(0x19e)][_0x15a340(0x23b)] = _0x255570(0x29f) + '\x65\x72', this[_0x255570(0x19e)][_0x15a340(0x351)] = ![], this[_0x255570(0x19e)][_0x15a340(0x296)] = function () {
            var _0x7898d4 = _0x15a340, _0x41721d = _0x15a340;
            _0x5e3baf[_0x7898d4(0x2c0) + _0x7898d4(0x46b)]();
        }, this[_0x15a340(0x3e1)] = new PushButton(this), this[_0x15a340(0x3e1)][_0x255570(0x23b)] = _0x15a340(0x370) + _0x255570(0x3d2) + _0x255570(0x3c4), a0_0x12ee79(this[_0x15a340(0x3e1)], _0x255570(0x382)), this[_0x255570(0x3e1)][_0x255570(0x296)] = function () {
            var _0x16c1e2 = _0x255570;
            _0x5e3baf[_0x16c1e2(0x4a9)]();
        };
        var _0xc5f892 = new HorizontalSizer();
        _0xc5f892[_0x255570(0x428)] = 0x6, _0xc5f892[_0x255570(0x1db)](this[_0x255570(0x407)], 0x1), _0xc5f892[_0x255570(0x1db)](this[_0x255570(0x218)]), _0xc5f892[_0x15a340(0x1db)](this[_0x15a340(0x19e)]), _0x930954[_0x255570(0x219)][_0x15a340(0x1db)](this[_0x255570(0x45f)]), _0x930954[_0x255570(0x219)][_0x255570(0x1db)](_0xc5f892), _0x930954[_0x15a340(0x219)][_0x255570(0x1db)](this[_0x15a340(0x3e1)]);
        var _0x4f3964 = new Label(this);
        _0x4f3964[_0x255570(0x23b)] = _0x255570(0x3b1), this[_0x255570(0x212)] = new ComboBox(this), this[_0x255570(0x212)][_0x15a340(0x469)](_0x15a340(0x37b)), this[_0x255570(0x212)][_0x255570(0x469)](_0x255570(0x1f0)), this[_0x15a340(0x212)][_0x15a340(0x469)](_0x255570(0x364)), this[_0x255570(0x212)][_0x15a340(0x400)] = 0x0, this[_0x15a340(0x212)][_0x15a340(0x2e3) + '\x65\x64'] = function (_0x5d3913) {
            var _0x50f9d7 = _0x15a340, _0x5756c3 = _0x15a340;
            _0x5e3baf[_0x50f9d7(0x2c4)] = [
                0.3,
                0.5,
                0x1
            ][_0x5d3913], _0x5e3baf[_0x5756c3(0x234)]();
        };
        var _0x271bc5 = new PushButton(this);
        _0x271bc5[_0x255570(0x23b)] = _0x15a340(0x2c2) + '\x65\x77', _0x271bc5[_0x255570(0x296)] = function () {
            var _0x417211 = _0x255570;
            _0x5e3baf[_0x417211(0x234)]();
        }, this[_0x15a340(0x471)] = new PushButton(this), this[_0x255570(0x471)][_0x15a340(0x23b)] = _0x15a340(0x47f), this[_0x15a340(0x471)][_0x15a340(0x351)] = ![], this[_0x255570(0x471)][_0x15a340(0x296)] = function () {
            var _0x510227 = _0x15a340, _0x4243f0 = _0x15a340;
            _0x5e3baf[_0x510227(0x208)] = ![], _0x5e3baf[_0x510227(0x471)][_0x510227(0x351)] = ![], _0x5e3baf[_0x510227(0x4a8) + '\x77']();
        };
        var _0x447d67 = new HorizontalSizer();
        _0x447d67[_0x255570(0x428)] = 0x6, _0x447d67[_0x15a340(0x1db)](_0x4f3964), _0x447d67[_0x15a340(0x1db)](this[_0x15a340(0x212)]), _0x447d67[_0x15a340(0x26e)](0x8), _0x447d67[_0x15a340(0x1db)](_0x271bc5), _0x447d67[_0x255570(0x1bc)](), _0x447d67[_0x255570(0x1db)](this[_0x15a340(0x471)]), this[_0x15a340(0x3fd)] = new PushButton(this), this[_0x15a340(0x3fd)][_0x255570(0x23b)] = _0x255570(0x4d2), this[_0x15a340(0x3fd)][_0x15a340(0x296)] = function () {
            licShowActivationDialog();
        }, this[_0x15a340(0x45c)] = new PushButton(this), this[_0x15a340(0x45c)][_0x255570(0x23b)] = _0x15a340(0x2a9) + _0x255570(0x371), this[_0x15a340(0x45c)][_0x15a340(0x296)] = function () {
            var _0x2662a7 = _0x255570, _0x24d8cb = _0x255570;
            a0_0x34ae08(_0x2662a7(0x2f2) + _0x24d8cb(0x1ea), _0x2662a7(0x37d) + _0x24d8cb(0x2f6) + _0x24d8cb(0x264), a0_0x23a92e);
        }, this[_0x15a340(0x20c)] = new PushButton(this), this[_0x15a340(0x20c)][_0x255570(0x23b)] = _0x15a340(0x1e1), this[_0x15a340(0x20c)][_0x255570(0x296)] = function () {
            var _0x5c65c3 = _0x15a340;
            a0_0x71eb5(), _0x5e3baf[_0x5c65c3(0x33d)]();
        };
        var _0x289a10 = new HorizontalSizer();
        _0x289a10[_0x15a340(0x428)] = 0x6, _0x289a10[_0x15a340(0x1db)](this[_0x255570(0x3fd)]), _0x289a10[_0x255570(0x1db)](this[_0x15a340(0x45c)]), _0x289a10[_0x255570(0x1bc)](), _0x289a10[_0x255570(0x1db)](this[_0x255570(0x20c)]);
        var _0x5c48b8 = new VerticalSizer();
        _0x5c48b8[_0x15a340(0x428)] = 0x6, _0x5c48b8[_0x255570(0x2d7)] = 0x4, _0x5c48b8[_0x15a340(0x1db)](_0xc0d6c5), _0x5c48b8[_0x15a340(0x1db)](_0x2d1c5c), _0x5c48b8[_0x255570(0x1db)](_0x3f7140), _0x5c48b8[_0x255570(0x1db)](_0x3bb89e), _0x5c48b8[_0x255570(0x1db)](_0x930954), _0x5c48b8[_0x15a340(0x1bc)](), _0x5c48b8[_0x15a340(0x1db)](_0x289a10);
        var _0x1bec9a = new VerticalSizer();
        _0x1bec9a[_0x255570(0x428)] = 0x6, _0x1bec9a[_0x255570(0x1db)](this[_0x15a340(0x2ae)], 0x64), _0x1bec9a[_0x15a340(0x1db)](_0x447d67);
        var _0x5cfe57 = new HorizontalSizer();
        _0x5cfe57[_0x15a340(0x428)] = 0x8, _0x5cfe57[_0x15a340(0x1db)](_0x1bec9a, 0x64), _0x5cfe57[_0x255570(0x1db)](_0x5c48b8, 0x0), this[_0x15a340(0x219)] = new VerticalSizer(), this[_0x255570(0x219)][_0x255570(0x2d7)] = 0x8, this[_0x15a340(0x219)][_0x255570(0x1db)](_0x5cfe57);
        try {
            this[_0x15a340(0x40d)] = a0_0x44b4af;
        } catch (_0x2f6ca1) {
        }
        this[_0x255570(0x393) + '\x65'] = !![], this[_0x255570(0x2cc) + _0x255570(0x246)](), a0_0x4b0f78(this), this[_0x15a340(0x4a7)]();
    }
    [a0_0x351fcc(0x4a7)]() {
        var _0x3feba1 = a0_0x57df2f, _0x1c5c23 = a0_0x57df2f, _0x3ae712 = this[_0x3feba1(0x439)] === _0x3feba1(0x37c);
        this[_0x1c5c23(0x203)][_0x1c5c23(0x1c6)] = _0x3ae712, this[_0x1c5c23(0x1f2)][_0x1c5c23(0x1c6)] = _0x3ae712, this[_0x3feba1(0x38f)][_0x3feba1(0x1c6)] = _0x3ae712, this[_0x1c5c23(0x32f)][_0x3feba1(0x31c)][_0x3feba1(0x1c6)] = !_0x3ae712, this[_0x3feba1(0x213)][_0x1c5c23(0x31c)][_0x1c5c23(0x1c6)] = !_0x3ae712, this[_0x3feba1(0x2e1)][_0x3feba1(0x31c)][_0x1c5c23(0x1c6)] = !_0x3ae712, this[_0x3feba1(0x3d5)][_0x1c5c23(0x31c)][_0x3feba1(0x1c6)] = !_0x3ae712, this[_0x1c5c23(0x1f1)][_0x1c5c23(0x1c6)] = !_0x3ae712;
        try {
            this[_0x1c5c23(0x2cc) + _0x1c5c23(0x246)]();
        } catch (_0x51cc36) {
        }
    }
    [a0_0x57df2f(0x1b3)](_0x14c48f) {
        var _0x5e8971 = a0_0x351fcc, _0x781d98 = a0_0x351fcc;
        this[_0x5e8971(0x45f)][_0x5e8971(0x23b)] = _0x781d98(0x23e) + _0x14c48f;
    }
    [a0_0x351fcc(0x1d5)](_0x329e34, _0x1d8c57) {
        var _0x320a90 = a0_0x351fcc, _0x44a184 = a0_0x351fcc;
        if (this[_0x320a90(0x1c7)] && !this[_0x320a90(0x1c7)][_0x320a90(0x26c)])
            this[_0x44a184(0x1c7)][_0x44a184(0x344)]();
        var _0x1b46a0 = new ImageWindow(_0x329e34[_0x320a90(0x2b6)], _0x329e34[_0x44a184(0x1f6)], _0x329e34[_0x320a90(0x31a) + _0x44a184(0x395)], 0x20, !![], _0x329e34[_0x44a184(0x31a) + _0x44a184(0x395)] >= 0x3, _0x44a184(0x499) + _0x44a184(0x3e3));
        _0x1b46a0[_0x44a184(0x22d)][_0x44a184(0x38e)](0x0), _0x1b46a0[_0x44a184(0x22d)][_0x44a184(0x3f6)][_0x44a184(0x451)](_0x329e34), _0x1b46a0[_0x320a90(0x22d)][_0x44a184(0x4af)]();
        var _0xb459db = ![];
        if (_0x1d8c57 && !_0x1d8c57[_0x320a90(0x26c)]) {
            try {
                _0x1b46a0[_0x320a90(0x2e9)] = _0x1d8c57[_0x320a90(0x2e9)];
            } catch (_0x250d7d) {
            }
            try {
                _0x1b46a0[_0x44a184(0x31d) + _0x320a90(0x397)](_0x1d8c57);
            } catch (_0x13c496) {
                try {
                    if (_0x1d8c57[_0x44a184(0x43b) + _0x320a90(0x2dd)])
                        _0x1b46a0[_0x320a90(0x43b) + _0x320a90(0x2dd)] = _0x1d8c57[_0x44a184(0x43b) + _0x320a90(0x2dd)];
                } catch (_0x4cc33a) {
                }
            }
            if (!a0_0x144c5d(_0x1b46a0))
                try {
                    _0x1b46a0[_0x320a90(0x1e0) + _0x44a184(0x4a0) + _0x44a184(0x494)]();
                } catch (_0x3862b1) {
                }
            _0xb459db = a0_0x144c5d(_0x1b46a0);
        }
        _0x1b46a0[_0x44a184(0x28a)](), this[_0x44a184(0x1c7)] = _0x1b46a0, this[_0x320a90(0x3a5)] = null, this[_0x320a90(0x365)] = ![], this[_0x320a90(0x22e) + '\x64'] = ![];
        if (this[_0x44a184(0x2a1)])
            this[_0x44a184(0x2a1)][_0x44a184(0x351)] = !![];
        if (this[_0x44a184(0x407)])
            this[_0x320a90(0x407)][_0x320a90(0x351)] = ![];
        if (this[_0x320a90(0x3d4)])
            this[_0x44a184(0x3d4)][_0x44a184(0x351)] = ![];
        return _0xb459db;
    }
    [a0_0x57df2f(0x496)](_0x25d46d) {
        var _0x4c0a37 = a0_0x57df2f, _0x1d3277 = a0_0x57df2f;
        if (_0x25d46d < 0x0 || _0x25d46d >= this[_0x4c0a37(0x402)][_0x1d3277(0x431)])
            return;
        var _0x10f8e2 = this[_0x4c0a37(0x402)][_0x25d46d], _0x364aaa = a0_0x31b58e(_0x10f8e2), _0x5a0cce = this[_0x4c0a37(0x1d5)](a0_0x2b2172(_0x10f8e2[_0x1d3277(0x22d)][_0x4c0a37(0x3f6)]), _0x10f8e2);
        if (_0x364aaa)
            this[_0x4c0a37(0x1b3)](_0x5a0cce ? _0x1d3277(0x417) + _0x4c0a37(0x301) + _0x4c0a37(0x2b9) + _0x4c0a37(0x3cc) : _0x4c0a37(0x417) + _0x1d3277(0x244) + _0x1d3277(0x459) + _0x1d3277(0x1a0) + _0x1d3277(0x4ca) + _0x1d3277(0x2be));
        else
            this[_0x4c0a37(0x1b3)](_0x4c0a37(0x417) + _0x1d3277(0x41b) + _0x1d3277(0x19b) + _0x4c0a37(0x272) + _0x1d3277(0x495) + _0x1d3277(0x3e5));
        this[_0x4c0a37(0x234)]();
    }
    [a0_0x57df2f(0x1bb) + a0_0x57df2f(0x22f)]() {
        var _0x538a77 = a0_0x351fcc, _0x3a5816 = a0_0x351fcc, _0x23d34d = this[_0x538a77(0x32f)][_0x3a5816(0x20f)][_0x3a5816(0x400)] - 0x1, _0x484367 = this[_0x3a5816(0x213)][_0x538a77(0x20f)][_0x3a5816(0x400)] - 0x1, _0x163ec2 = this[_0x538a77(0x2e1)][_0x538a77(0x20f)][_0x538a77(0x400)] - 0x1, _0x40374e = this[_0x538a77(0x3d5)][_0x3a5816(0x20f)][_0x3a5816(0x400)] - 0x1, _0x208184 = _0x23d34d >= 0x0 ? this[_0x3a5816(0x402)][_0x23d34d][_0x3a5816(0x22d)][_0x3a5816(0x3f6)] : null, _0x498b5b = _0x484367 >= 0x0 ? this[_0x3a5816(0x402)][_0x484367][_0x538a77(0x22d)][_0x3a5816(0x3f6)] : null, _0x23a5c0 = _0x163ec2 >= 0x0 ? this[_0x3a5816(0x402)][_0x163ec2][_0x3a5816(0x22d)][_0x3a5816(0x3f6)] : null, _0x3ec6f6 = _0x40374e >= 0x0 ? this[_0x3a5816(0x402)][_0x40374e][_0x538a77(0x22d)][_0x538a77(0x3f6)] : null;
        if (!_0x208184 && !_0x498b5b && !_0x23a5c0) {
            new MessageBox(_0x3a5816(0x305) + _0x3a5816(0x3ff) + _0x538a77(0x288), _0x538a77(0x499) + _0x3a5816(0x216))[_0x538a77(0x3ed)]();
            return;
        }
        var _0x2b645b = a0_0x344855(_0x208184, _0x498b5b, _0x23a5c0, _0x3ec6f6), _0x10d418 = null, _0x3671d5 = [
                _0x23d34d,
                _0x484367,
                _0x163ec2
            ];
        for (var _0x30f59b = 0x0; _0x30f59b < _0x3671d5[_0x538a77(0x431)]; _0x30f59b++) {
            if (_0x3671d5[_0x30f59b] >= 0x0) {
                var _0xad5efa = this[_0x3a5816(0x402)][_0x3671d5[_0x30f59b]];
                if (_0xad5efa && !_0xad5efa[_0x3a5816(0x26c)] && a0_0x31b58e(_0xad5efa)) {
                    var _0x2a2600 = _0xad5efa[_0x3a5816(0x22d)][_0x538a77(0x3f6)];
                    if (_0x2a2600[_0x3a5816(0x2b6)] === _0x2b645b[_0x538a77(0x2b6)] && _0x2a2600[_0x3a5816(0x1f6)] === _0x2b645b[_0x538a77(0x1f6)]) {
                        _0x10d418 = _0xad5efa;
                        break;
                    }
                    if (!_0x10d418)
                        _0x10d418 = _0xad5efa;
                }
            }
        }
        if (!_0x10d418)
            for (var _0x36eb30 = 0x0; _0x36eb30 < _0x3671d5[_0x3a5816(0x431)]; _0x36eb30++) {
                if (_0x3671d5[_0x36eb30] >= 0x0) {
                    _0x10d418 = this[_0x538a77(0x402)][_0x3671d5[_0x36eb30]];
                    break;
                }
            }
        this[_0x538a77(0x1d5)](_0x2b645b, _0x10d418), this[_0x538a77(0x1b3)](a0_0x31b58e(this[_0x3a5816(0x1c7)]) ? _0x3a5816(0x4b8) + _0x538a77(0x30b) + _0x3a5816(0x1b5) + _0x3a5816(0x292) + _0x3a5816(0x27c) : _0x3a5816(0x4b8) + _0x538a77(0x3bc) + _0x3a5816(0x2fb) + _0x3a5816(0x46c) + _0x538a77(0x287) + _0x3a5816(0x2ba)), this[_0x538a77(0x234)]();
    }
    [a0_0x351fcc(0x33f)]() {
        var _0x480752 = a0_0x57df2f, _0x33c633 = a0_0x57df2f;
        if (!this[_0x480752(0x1c7)]) {
            new MessageBox(_0x33c633(0x284) + _0x480752(0x21c) + _0x480752(0x455) + _0x480752(0x258), _0x480752(0x499) + _0x33c633(0x216))[_0x480752(0x3ed)]();
            return;
        }
        var _0x428eb6 = a0_0x2b2172(this[_0x33c633(0x1c7)][_0x480752(0x22d)][_0x480752(0x3f6)]);
        a0_0xff707b(_0x428eb6), this[_0x33c633(0x1c7)][_0x33c633(0x22d)][_0x33c633(0x38e)](0x0), this[_0x480752(0x1c7)][_0x33c633(0x22d)][_0x480752(0x3f6)][_0x33c633(0x451)](_0x428eb6), this[_0x480752(0x1c7)][_0x480752(0x22d)][_0x33c633(0x4af)](), this[_0x33c633(0x1b3)](_0x480752(0x36b) + _0x480752(0x3db) + _0x33c633(0x491) + _0x33c633(0x36f)), this[_0x33c633(0x234)]();
    }
    [a0_0x351fcc(0x1cc)]() {
        var _0x9d4b0a = a0_0x57df2f, _0x553962 = a0_0x57df2f;
        if (!this[_0x9d4b0a(0x1c7)]) {
            new MessageBox(_0x553962(0x284) + _0x553962(0x21c) + _0x553962(0x455) + _0x9d4b0a(0x258), _0x553962(0x499) + _0x9d4b0a(0x216))[_0x9d4b0a(0x3ed)]();
            return;
        }
        if (this[_0x553962(0x1c7)][_0x553962(0x22d)][_0x553962(0x3f6)][_0x553962(0x31a) + _0x9d4b0a(0x395)] < 0x3) {
            new MessageBox(_0x9d4b0a(0x4d3) + _0x553962(0x313), _0x553962(0x499) + _0x553962(0x216))[_0x553962(0x3ed)]();
            return;
        }
        if (!a0_0x31b58e(this[_0x553962(0x1c7)])) {
            new MessageBox(_0x553962(0x454) + _0x553962(0x253) + _0x553962(0x423) + _0x553962(0x3b9) + _0x553962(0x321) + (_0x9d4b0a(0x1ce) + _0x9d4b0a(0x21a) + _0x553962(0x475) + _0x553962(0x231) + _0x9d4b0a(0x453) + _0x9d4b0a(0x1bf) + '\x77\x0a') + (_0x553962(0x3c3) + _0x553962(0x3a7) + _0x553962(0x4a2) + _0x553962(0x2e2) + _0x553962(0x24b)) + (_0x553962(0x1ae) + _0x9d4b0a(0x320) + _0x9d4b0a(0x47c) + _0x9d4b0a(0x2c8) + _0x9d4b0a(0x3ad) + _0x9d4b0a(0x36d) + _0x9d4b0a(0x20a)), _0x553962(0x499) + _0x553962(0x1f4) + '\x43\x43')[_0x553962(0x3ed)](), this[_0x9d4b0a(0x1b3)](_0x553962(0x48c) + _0x553962(0x497) + _0x553962(0x489) + _0x553962(0x323));
            return;
        }
        var _0x53e51e = a0_0x51c57f();
        if (!_0x53e51e)
            return;
        try {
            Console[_0x553962(0x28a)](), Console[_0x553962(0x1a9)](_0x9d4b0a(0x452) + _0x553962(0x282) + _0x9d4b0a(0x256) + _0x9d4b0a(0x37a) + _0x553962(0x3c9)), processEvents();
            var _0x1c5b1c = new SpectrophotometricColorCalibration();
            a0_0x552ee5(_0x1c5b1c, _0x53e51e), _0x1c5b1c[_0x9d4b0a(0x1dc)](this[_0x553962(0x1c7)][_0x553962(0x22d)]), this[_0x553962(0x1b3)](_0x9d4b0a(0x3cf) + _0x9d4b0a(0x24e) + _0x553962(0x3ec)), Console[_0x9d4b0a(0x1a9)](_0x9d4b0a(0x263) + _0x9d4b0a(0x34e)), Console[_0x553962(0x3de)]();
        } catch (_0x3741e8) {
            Console[_0x9d4b0a(0x3de)](), new MessageBox(_0x553962(0x2b0) + '\x0a' + _0x3741e8 + (_0x553962(0x310) + _0x553962(0x1ba) + _0x9d4b0a(0x241) + _0x9d4b0a(0x1d3) + _0x9d4b0a(0x3c1) + _0x9d4b0a(0x35d) + _0x553962(0x347)), _0x9d4b0a(0x499) + _0x553962(0x216))[_0x9d4b0a(0x3ed)]();
        }
        this[_0x9d4b0a(0x234)]();
    }
    [a0_0x351fcc(0x3ef) + '\x73']() {
        var _0x4ca28d = a0_0x57df2f, _0x3303ae = a0_0x57df2f;
        if (!this[_0x4ca28d(0x1c7)]) {
            new MessageBox(_0x3303ae(0x284) + _0x3303ae(0x21c) + _0x3303ae(0x455) + _0x4ca28d(0x258), _0x4ca28d(0x499) + _0x4ca28d(0x216))[_0x4ca28d(0x3ed)]();
            return;
        }
        try {
            var _0x55fd0a = new StarXTerminator();
        } catch (_0x3abcb2) {
            new MessageBox(_0x4ca28d(0x4c3) + _0x4ca28d(0x1ad) + _0x3303ae(0x3d0), _0x3303ae(0x499) + _0x3303ae(0x216))[_0x4ca28d(0x3ed)]();
            return;
        }
        Console[_0x4ca28d(0x28a)](), Console[_0x4ca28d(0x1a9)](_0x4ca28d(0x2d6) + _0x3303ae(0x21b) + '\x62\x3e'), processEvents();
        var _0x236994 = a0_0x2b2172(this[_0x3303ae(0x1c7)][_0x3303ae(0x22d)][_0x4ca28d(0x3f6)]), _0x3c785e = _0x236994[_0x4ca28d(0x2b6)], _0x570175 = _0x236994[_0x3303ae(0x1f6)], _0x5be586 = _0x236994[_0x4ca28d(0x31a) + _0x4ca28d(0x395)], _0x3ff46b = new ImageWindow(_0x3c785e, _0x570175, _0x5be586, 0x20, !![], _0x5be586 >= 0x3, _0x4ca28d(0x25d) + '\x6b');
        _0x3ff46b[_0x4ca28d(0x22d)][_0x4ca28d(0x38e)](0x0), _0x3ff46b[_0x4ca28d(0x22d)][_0x4ca28d(0x3f6)][_0x4ca28d(0x451)](_0x236994), _0x3ff46b[_0x4ca28d(0x22d)][_0x3303ae(0x4af)](), _0x3ff46b[_0x3303ae(0x28a)]();
        var _0x134f98 = a0_0x2b2172(_0x3ff46b[_0x4ca28d(0x22d)][_0x4ca28d(0x3f6)]), _0x4a27a7 = new StarXTerminator();
        try {
            _0x4a27a7[_0x4ca28d(0x2c9)] = 0.5;
        } catch (_0x5c5ddf) {
        }
        var _0x43e53e = ![];
        try {
            _0x43e53e = _0x4a27a7[_0x4ca28d(0x1dc)](_0x3ff46b[_0x4ca28d(0x22d)]);
        } catch (_0x18a733) {
            _0x43e53e = ![];
        }
        if (!_0x43e53e) {
            _0x3ff46b[_0x3303ae(0x344)](), new MessageBox(_0x4ca28d(0x4c3) + _0x4ca28d(0x4aa), _0x3303ae(0x499) + _0x4ca28d(0x216))[_0x4ca28d(0x3ed)](), Console[_0x3303ae(0x3de)]();
            return;
        }
        var _0xbb0ccb = a0_0x2b2172(_0x3ff46b[_0x4ca28d(0x22d)][_0x3303ae(0x3f6)]);
        _0x3ff46b[_0x3303ae(0x344)]();
        var _0x2f1103 = _0x3c785e * _0x570175, _0xb8a405 = new Rect(0x0, 0x0, _0x3c785e, _0x570175), _0x46113b = a0_0x2b2172(_0x134f98);
        for (var _0x371cdb = 0x0; _0x371cdb < _0x5be586; _0x371cdb++) {
            var _0x1ba563 = new Float32Array(_0x2f1103), _0x2c437f = new Float32Array(_0x2f1103);
            _0x134f98[_0x3303ae(0x2c3)](_0x1ba563, _0xb8a405, _0x371cdb), _0xbb0ccb[_0x4ca28d(0x2c3)](_0x2c437f, _0xb8a405, _0x371cdb);
            for (var _0x99bc54 = 0x0; _0x99bc54 < _0x2f1103; _0x99bc54++) {
                var _0xdded60 = _0x1ba563[_0x99bc54] - _0x2c437f[_0x99bc54];
                _0x1ba563[_0x99bc54] = _0xdded60 > 0x0 ? _0xdded60 : 0x0;
            }
            _0x46113b[_0x3303ae(0x2f8)](_0x1ba563, _0xb8a405, _0x371cdb);
        }
        this[_0x4ca28d(0x3a5)] = _0x46113b, this[_0x4ca28d(0x365)] = !![], this['\x70'] = a0_0x59ea06(), this[_0x4ca28d(0x407)][_0x3303ae(0x351)] = !![], this[_0x3303ae(0x3d4)][_0x3303ae(0x351)] = !![], this[_0x4ca28d(0x2a1)][_0x3303ae(0x351)] = ![], this[_0x3303ae(0x1b3)](_0x3303ae(0x317) + _0x3303ae(0x32a) + _0x4ca28d(0x4a6) + _0x4ca28d(0x3d3) + _0x3303ae(0x49a) + _0x4ca28d(0x405)), Console[_0x4ca28d(0x1a9)](_0x3303ae(0x2e6) + _0x4ca28d(0x1df)), Console[_0x3303ae(0x3de)](), this[_0x3303ae(0x2e7)](), this[_0x3303ae(0x1b6)](), this[_0x3303ae(0x234)](), this[_0x3303ae(0x1f5) + _0x4ca28d(0x353)]();
    }
    [a0_0x351fcc(0x46e)]() {
        var _0x47c5dd = a0_0x351fcc, _0x1251d4 = a0_0x351fcc;
        if (!this[_0x47c5dd(0x365)] || !this[_0x1251d4(0x3a5)]) {
            new MessageBox(_0x1251d4(0x36e) + _0x47c5dd(0x26f), _0x1251d4(0x499) + _0x47c5dd(0x216))[_0x47c5dd(0x3ed)]();
            return;
        }
        try {
            var _0x403a07 = new BlurXTerminator();
        } catch (_0x436f24) {
            new MessageBox(_0x1251d4(0x355) + _0x47c5dd(0x1ad) + _0x47c5dd(0x3d0), _0x1251d4(0x499) + _0x47c5dd(0x216))[_0x1251d4(0x3ed)]();
            return;
        }
        Console[_0x1251d4(0x28a)](), Console[_0x1251d4(0x1a9)](_0x1251d4(0x27e) + _0x47c5dd(0x331) + _0x47c5dd(0x23f) + _0x47c5dd(0x3fe) + _0x1251d4(0x481)), processEvents();
        var _0x2d5f7f = a0_0x2b2172(this[_0x1251d4(0x3a5)]), _0x4c83f6 = new ImageWindow(_0x2d5f7f[_0x47c5dd(0x2b6)], _0x2d5f7f[_0x47c5dd(0x1f6)], _0x2d5f7f[_0x1251d4(0x31a) + _0x47c5dd(0x395)], 0x20, !![], _0x2d5f7f[_0x47c5dd(0x31a) + _0x47c5dd(0x395)] >= 0x3, _0x47c5dd(0x4c5));
        _0x4c83f6[_0x47c5dd(0x22d)][_0x1251d4(0x38e)](0x0), _0x4c83f6[_0x47c5dd(0x22d)][_0x1251d4(0x3f6)][_0x47c5dd(0x451)](_0x2d5f7f), _0x4c83f6[_0x1251d4(0x22d)][_0x47c5dd(0x4af)](), _0x4c83f6[_0x47c5dd(0x28a)]();
        try {
            var _0x1184ba = new BlurXTerminator(), _0xc3bb50 = _0x1251d4(0x3a0) in _0x1184ba ? _0x47c5dd(0x3a0) : _0x47c5dd(0x3a9) in _0x1184ba ? _0x1251d4(0x3a9) : null;
            if (_0xc3bb50 === null) {
                _0x4c83f6[_0x47c5dd(0x344)](), Console[_0x47c5dd(0x3de)](), new MessageBox(_0x1251d4(0x4c1) + _0x1251d4(0x42e) + _0x1251d4(0x460) + _0x1251d4(0x24c) + _0x47c5dd(0x343) + _0x47c5dd(0x232) + _0x1251d4(0x24b) + (_0x47c5dd(0x1fd) + _0x1251d4(0x19a) + _0x1251d4(0x42d) + _0x1251d4(0x1ec) + _0x47c5dd(0x4d0) + _0x1251d4(0x3b0) + _0x1251d4(0x477) + _0x1251d4(0x290)) + (_0x47c5dd(0x1c3) + _0x1251d4(0x1f7) + _0x1251d4(0x3e0) + _0x47c5dd(0x3d8) + _0x47c5dd(0x223) + '\x29'), _0x47c5dd(0x499) + _0x1251d4(0x216))[_0x47c5dd(0x3ed)]();
                return;
            }
            _0x1184ba[_0xc3bb50] = !![], Console[_0x1251d4(0x1a9)](_0x47c5dd(0x2e8) + _0xc3bb50 + (_0x1251d4(0x2af) + _0x47c5dd(0x1a7))), _0x1184ba[_0x47c5dd(0x1dc)](_0x4c83f6[_0x1251d4(0x22d)]), this[_0x47c5dd(0x3a5)] = a0_0x2b2172(_0x4c83f6[_0x1251d4(0x22d)][_0x47c5dd(0x3f6)]), this[_0x47c5dd(0x1b3)](_0x47c5dd(0x39d) + _0x1251d4(0x329) + _0x47c5dd(0x41a) + _0x1251d4(0x26b) + _0x1251d4(0x1e7)), Console[_0x47c5dd(0x1a9)](_0x1251d4(0x2d2));
        } catch (_0x26f560) {
            new MessageBox(_0x1251d4(0x355) + _0x47c5dd(0x374) + _0x26f560, _0x1251d4(0x499) + _0x47c5dd(0x216))[_0x1251d4(0x3ed)]();
        }
        _0x4c83f6[_0x1251d4(0x344)](), Console[_0x1251d4(0x3de)](), this[_0x47c5dd(0x234)]();
    }
    [a0_0x351fcc(0x32b) + '\x74']() {
        var _0x270692 = a0_0x57df2f, _0x1fff66 = a0_0x57df2f;
        if (this[_0x270692(0x365)] && this[_0x270692(0x3a5)])
            return a0_0xdf9e17(this[_0x270692(0x3a5)], this['\x70']);
        if (this[_0x1fff66(0x1c7)] && !this[_0x270692(0x1c7)][_0x1fff66(0x26c)])
            return a0_0x2b2172(this[_0x270692(0x1c7)][_0x1fff66(0x22d)][_0x270692(0x3f6)]);
        return null;
    }
    [a0_0x351fcc(0x234)]() {
        var _0x596471 = a0_0x57df2f, _0xc6a8e1 = a0_0x57df2f;
        if (this[_0x596471(0x25c)])
            return;
        this[_0xc6a8e1(0x25c)] = !![];
        try {
            this[_0xc6a8e1(0x209)]();
            var _0x4e68e6 = this[_0xc6a8e1(0x32b) + '\x74']();
            if (_0x4e68e6) {
                var _0x1f20e9 = a0_0x5e2126(_0x4e68e6, this[_0x596471(0x2c4)]);
                this[_0xc6a8e1(0x3c8)] = _0x1f20e9, this[_0xc6a8e1(0x25b) + '\x72'] = !this[_0xc6a8e1(0x365)] && !this[_0xc6a8e1(0x22e) + '\x64'], this[_0xc6a8e1(0x4a8) + '\x77']();
            } else
                this[_0xc6a8e1(0x3c8)] = null, this[_0x596471(0x2ae)][_0xc6a8e1(0x424)]();
        } catch (_0x1632de) {
            Console[_0x596471(0x1a9)](_0x596471(0x499) + _0x596471(0x25e) + _0xc6a8e1(0x27f) + _0x1632de);
        }
        this[_0xc6a8e1(0x25c)] = ![], this[_0xc6a8e1(0x311) + '\x6e']();
    }
    [a0_0x57df2f(0x4a8) + '\x77']() {
        var _0x48e953 = a0_0x351fcc, _0x3a44d2 = a0_0x351fcc;
        if (this[_0x48e953(0x3c8)] === null)
            return;
        this[_0x48e953(0x2a6) + '\x70'] = this[_0x3a44d2(0x208)] ? a0_0xf3aeb2(this[_0x3a44d2(0x3c8)], this[_0x3a44d2(0x2aa)], this[_0x48e953(0x488)], this[_0x48e953(0x3dd)], this['\x50\x57'], this['\x50\x48'], this[_0x3a44d2(0x25b) + '\x72']) : a0_0x3e5a6c(this[_0x3a44d2(0x3c8)], this['\x50\x57'], this['\x50\x48'], this[_0x48e953(0x25b) + '\x72']), this[_0x48e953(0x2ae)][_0x3a44d2(0x424)]();
    }
    [a0_0x351fcc(0x2e7)]() {
        var _0x48186f = a0_0x351fcc, _0x172a88 = a0_0x351fcc;
        this[_0x48186f(0x2a3)][_0x172a88(0x37e)](this['\x70'][_0x172a88(0x401)]), this[_0x48186f(0x31f)][_0x172a88(0x37e)](this['\x70'][_0x172a88(0x259)]), this[_0x48186f(0x236)][_0x172a88(0x37e)](this['\x70'][_0x48186f(0x1d8) + '\x74']), this[_0x172a88(0x4b4)][_0x172a88(0x37e)](this['\x70'][_0x172a88(0x1cb)]), this[_0x172a88(0x309)][_0x48186f(0x37e)](this['\x70'][_0x48186f(0x415)] || 0x0);
    }
    [a0_0x57df2f(0x1b6)]() {
        var _0xebfde = a0_0x57df2f, _0x50e090 = a0_0x57df2f;
        this[_0xebfde(0x289)] = [], this[_0xebfde(0x311) + '\x6e']();
    }
    [a0_0x57df2f(0x339) + a0_0x351fcc(0x2a5)]() {
        var _0x14d4a0 = a0_0x57df2f, _0xde152a = a0_0x57df2f, _0x11c002 = this[_0x14d4a0(0x3ae) + _0x14d4a0(0x47d)];
        if (!_0x11c002)
            return ![];
        return !a0_0x4b72a0(this['\x70'], _0x11c002['\x70']);
    }
    [a0_0x57df2f(0x311) + '\x6e']() {
        var _0x34130f = a0_0x351fcc, _0x19908d = a0_0x351fcc, _0x2e2acd = this[_0x34130f(0x339) + _0x34130f(0x2a5)]() || this[_0x34130f(0x289)][_0x19908d(0x431)] > 0x0;
        if (this[_0x34130f(0x218)])
            this[_0x19908d(0x218)][_0x19908d(0x351)] = _0x2e2acd;
        if (this[_0x34130f(0x19e)])
            this[_0x34130f(0x19e)][_0x19908d(0x351)] = this[_0x19908d(0x3ae) + _0x19908d(0x47d)] !== null;
    }
    [a0_0x351fcc(0x1f5) + a0_0x57df2f(0x353)]() {
        var _0x19ed7f = a0_0x57df2f, _0x1a99fa = a0_0x57df2f;
        this[_0x19ed7f(0x3ae) + _0x19ed7f(0x47d)] = { '\x70': a0_0xc2daf7(this['\x70']) }, this[_0x1a99fa(0x311) + '\x6e']();
    }
    [a0_0x351fcc(0x2e4) + a0_0x57df2f(0x403)]() {
        var _0x1f30ba = a0_0x351fcc, _0x5c5f27 = a0_0x351fcc;
        this[_0x1f30ba(0x289)][_0x1f30ba(0x47b)]({
            '\x70': a0_0xc2daf7(this['\x70']),
            '\x73\x74\x61\x72\x73': a0_0x2b2172(this[_0x1f30ba(0x3a5)]),
            '\x70\x72\x65\x76\x42\x61\x73\x65\x6c\x69\x6e\x65': this[_0x1f30ba(0x3ae) + _0x5c5f27(0x47d)]
        });
        if (this[_0x5c5f27(0x289)][_0x1f30ba(0x431)] > 0x14)
            this[_0x5c5f27(0x289)][_0x5c5f27(0x345)]();
        this[_0x1f30ba(0x311) + '\x6e']();
    }
    [a0_0x57df2f(0x4d4)]() {
        var _0x56ab06 = a0_0x57df2f, _0x4535a1 = a0_0x57df2f;
        if (!this[_0x56ab06(0x1c7)] || this[_0x56ab06(0x1c7)][_0x4535a1(0x26c)]) {
            new MessageBox(_0x56ab06(0x284) + _0x4535a1(0x21c) + _0x4535a1(0x455) + _0x4535a1(0x258), _0x4535a1(0x499) + _0x4535a1(0x216))[_0x56ab06(0x3ed)]();
            return;
        }
        if (this[_0x4535a1(0x1c7)][_0x4535a1(0x22d)][_0x4535a1(0x3f6)][_0x4535a1(0x31a) + _0x56ab06(0x395)] >= 0x3 && !a0_0x31b58e(this[_0x4535a1(0x1c7)]))
            Console[_0x4535a1(0x1a9)](_0x56ab06(0x277) + _0x4535a1(0x31e) + _0x56ab06(0x4ce) + _0x56ab06(0x2ea) + _0x56ab06(0x1fc) + _0x56ab06(0x24f) + '\x2e');
        Console[_0x56ab06(0x28a)](), Console[_0x56ab06(0x1a9)](_0x4535a1(0x35b) + _0x4535a1(0x49e) + _0x56ab06(0x4bc)), processEvents();
        try {
            var _0x2bb003 = new MultiscaleAdaptiveStretch();
            _0x2bb003[_0x56ab06(0x319) + '\x73\x73'] = 0.7, _0x2bb003[_0x56ab06(0x3ac) + _0x56ab06(0x2bd)] = 0.15, _0x2bb003[_0x56ab06(0x1bd) + _0x56ab06(0x1c5)] = 0.4, _0x2bb003[_0x56ab06(0x2bf) + _0x4535a1(0x274)] = !![], _0x2bb003[_0x4535a1(0x1de) + _0x4535a1(0x462)] = 0x400, _0x2bb003[_0x56ab06(0x2bf) + _0x56ab06(0x29a) + '\x79'] = 0x1, _0x2bb003[_0x56ab06(0x450) + _0x4535a1(0x4ae)] = ![], _0x2bb003[_0x4535a1(0x40e) + _0x4535a1(0x436)] = !![], _0x2bb003[_0x56ab06(0x2f3) + _0x56ab06(0x2a2)] = 0.75, _0x2bb003[_0x4535a1(0x2ab) + _0x4535a1(0x373)] = 0.5, _0x2bb003[_0x4535a1(0x3ce) + _0x4535a1(0x227)] = !![], _0x2bb003[_0x56ab06(0x4bd) + _0x56ab06(0x408)] = ![], _0x2bb003[_0x4535a1(0x4bd) + _0x4535a1(0x360)] = 0x0, _0x2bb003[_0x4535a1(0x4bd) + _0x56ab06(0x279)] = 0x0, _0x2bb003[_0x56ab06(0x4bd) + _0x56ab06(0x34d)] = 0x0, _0x2bb003[_0x56ab06(0x4bd) + _0x56ab06(0x1cf)] = 0x0, _0x2bb003[_0x4535a1(0x1dc)](this[_0x4535a1(0x1c7)][_0x4535a1(0x22d)]), Console[_0x4535a1(0x1a9)](_0x56ab06(0x443) + _0x4535a1(0x3a3));
        } catch (_0xc2164f) {
            Console[_0x4535a1(0x1a9)](_0x56ab06(0x43e) + _0x4535a1(0x40f) + _0x56ab06(0x1a8) + _0x56ab06(0x49b) + _0x56ab06(0x3f5) + _0x56ab06(0x3a4) + _0x56ab06(0x3bf));
            var _0x387d60 = {
                    '\x61\x67\x67\x72\x65\x73\x73\x69\x76\x65\x6e\x65\x73\x73': 0.7,
                    '\x74\x61\x72\x67\x65\x74\x42\x61\x63\x6b\x67\x72\x6f\x75\x6e\x64': 0.15,
                    '\x64\x79\x6e\x61\x6d\x69\x63\x52\x61\x6e\x67\x65\x43\x6f\x6d\x70\x72\x65\x73\x73\x69\x6f\x6e': 0.4,
                    '\x63\x6f\x6e\x74\x72\x61\x73\x74\x52\x65\x63\x6f\x76\x65\x72\x79': !![],
                    '\x73\x63\x61\x6c\x65\x53\x65\x70\x61\x72\x61\x74\x69\x6f\x6e': 0x400,
                    '\x63\x6f\x6e\x74\x72\x61\x73\x74\x52\x65\x63\x6f\x76\x65\x72\x79\x49\x6e\x74\x65\x6e\x73\x69\x74\x79': 0x1,
                    '\x73\x61\x74\x75\x72\x61\x74\x69\x6f\x6e\x45\x6e\x61\x62\x6c\x65\x64': !![],
                    '\x73\x61\x74\x75\x72\x61\x74\x69\x6f\x6e\x41\x6d\x6f\x75\x6e\x74': 0.75,
                    '\x73\x61\x74\x75\x72\x61\x74\x69\x6f\x6e\x42\x6f\x6f\x73\x74': 0.5
                }, _0x31e552 = a0_0x638dd4(this[_0x4535a1(0x1c7)][_0x4535a1(0x22d)][_0x56ab06(0x3f6)], _0x387d60);
            this[_0x4535a1(0x1c7)][_0x4535a1(0x22d)][_0x4535a1(0x38e)](0x0), this[_0x4535a1(0x1c7)][_0x56ab06(0x22d)][_0x56ab06(0x3f6)][_0x4535a1(0x451)](_0x31e552), this[_0x4535a1(0x1c7)][_0x56ab06(0x22d)][_0x4535a1(0x4af)](), Console[_0x4535a1(0x1a9)](_0x56ab06(0x443) + _0x4535a1(0x23c) + _0x56ab06(0x286));
        }
        this[_0x56ab06(0x22e) + '\x64'] = !![], this[_0x4535a1(0x2a1)][_0x4535a1(0x351)] = ![], this[_0x56ab06(0x234)](), Console[_0x4535a1(0x3de)](), this[_0x56ab06(0x1b3)](_0x56ab06(0x21d) + _0x4535a1(0x1ee) + _0x4535a1(0x302) + _0x56ab06(0x249) + _0x56ab06(0x228));
    }
    [a0_0x57df2f(0x447) + '\x65']() {
        var _0x1e2961 = a0_0x57df2f, _0x3862e2 = a0_0x57df2f;
        if (!this[_0x1e2961(0x365)] || !this[_0x1e2961(0x3a5)]) {
            new MessageBox(_0x3862e2(0x36e) + _0x1e2961(0x26f), _0x3862e2(0x499) + _0x1e2961(0x216))[_0x3862e2(0x3ed)]();
            return;
        }
        this[_0x3862e2(0x2e4) + _0x1e2961(0x403)](), this[_0x1e2961(0x3a5)] = a0_0xdf9e17(this[_0x3862e2(0x3a5)], this['\x70']), this['\x70'] = a0_0x59ea06(), this[_0x1e2961(0x2e7)](), this[_0x3862e2(0x1e4) + '\x74\x65'] = !![], this[_0x1e2961(0x234)](), this[_0x1e2961(0x1e4) + '\x74\x65'] = ![], this[_0x1e2961(0x1f5) + _0x3862e2(0x353)](), this[_0x3862e2(0x1b3)](_0x3862e2(0x314) + _0x1e2961(0x2d8) + _0x1e2961(0x490) + _0x1e2961(0x405));
    }
    [a0_0x351fcc(0x32e)]() {
        var _0x591123 = a0_0x351fcc, _0x2f3ff6 = a0_0x351fcc;
        if (this[_0x591123(0x339) + _0x591123(0x2a5)]())
            this['\x70'] = a0_0xc2daf7(this[_0x2f3ff6(0x3ae) + _0x2f3ff6(0x47d)]['\x70']), this[_0x2f3ff6(0x1e4) + '\x74\x65'] = !![], this[_0x2f3ff6(0x2e7)](), this[_0x591123(0x234)](), this[_0x591123(0x1e4) + '\x74\x65'] = ![];
        else {
            if (this[_0x2f3ff6(0x289)][_0x2f3ff6(0x431)] > 0x0) {
                var _0x53caa6 = this[_0x591123(0x289)][_0x2f3ff6(0x4c8)]();
                this[_0x2f3ff6(0x1e4) + '\x74\x65'] = !![], this[_0x591123(0x3a5)] = _0x53caa6[_0x591123(0x3e6)] ? a0_0x2b2172(_0x53caa6[_0x591123(0x3e6)]) : this[_0x2f3ff6(0x3a5)], this['\x70'] = _0x53caa6['\x70'], this[_0x2f3ff6(0x3ae) + _0x591123(0x47d)] = _0x53caa6[_0x2f3ff6(0x4cc)] || null, this[_0x591123(0x2e7)](), this[_0x2f3ff6(0x234)](), this[_0x591123(0x1e4) + '\x74\x65'] = ![];
            }
        }
        this[_0x2f3ff6(0x311) + '\x6e']();
    }
    [a0_0x351fcc(0x209)]() {
        var _0x34cd22 = a0_0x351fcc, _0x47ffc9 = a0_0x351fcc;
        if (!this[_0x34cd22(0x470) + '\x65'] && this[_0x34cd22(0x32d)] === null)
            return;
        this[_0x34cd22(0x470) + '\x65'] = ![], this[_0x47ffc9(0x32d)] = null, this[_0x47ffc9(0x1dd)] = null;
        if (this[_0x47ffc9(0x19e)])
            this[_0x34cd22(0x19e)][_0x34cd22(0x23b)] = _0x34cd22(0x29f) + '\x65\x72';
    }
    [a0_0x351fcc(0x48d) + a0_0x57df2f(0x40c)]() {
        var _0x1ad635 = a0_0x57df2f, _0x589387 = a0_0x57df2f, _0x4ea099 = this[_0x1ad635(0x3ae) + _0x1ad635(0x47d)];
        if (!_0x4ea099 || !this[_0x1ad635(0x3a5)])
            return null;
        return a0_0x5e2126(a0_0xdf9e17(this[_0x1ad635(0x3a5)], _0x4ea099['\x70']), this[_0x1ad635(0x2c4)]);
    }
    [a0_0x351fcc(0x2c0) + a0_0x351fcc(0x46b)]() {
        var _0x5bf06b = a0_0x351fcc, _0x2a3c60 = a0_0x351fcc;
        if (this[_0x5bf06b(0x3ae) + _0x2a3c60(0x47d)] === null || !this[_0x2a3c60(0x365)])
            return;
        if (this[_0x5bf06b(0x32d)] === null) {
            this[_0x2a3c60(0x1dd)] = this[_0x2a3c60(0x3c8)], this[_0x5bf06b(0x32d)] = this[_0x2a3c60(0x48d) + _0x5bf06b(0x40c)]();
            if (!this[_0x5bf06b(0x32d)]) {
                this[_0x5bf06b(0x1dd)] = null;
                return;
            }
            this[_0x5bf06b(0x470) + '\x65'] = ![];
        }
        this[_0x2a3c60(0x470) + '\x65'] = !this[_0x2a3c60(0x470) + '\x65'], this[_0x2a3c60(0x3c8)] = this[_0x5bf06b(0x470) + '\x65'] ? this[_0x2a3c60(0x32d)] : this[_0x2a3c60(0x1dd)];
        if (this[_0x5bf06b(0x19e)])
            this[_0x5bf06b(0x19e)][_0x2a3c60(0x23b)] = this[_0x2a3c60(0x470) + '\x65'] ? _0x5bf06b(0x4bb) : _0x5bf06b(0x458);
        this[_0x5bf06b(0x4a8) + '\x77']();
    }
    [a0_0x57df2f(0x4a9)]() {
        var _0x5b307f = a0_0x351fcc, _0x31977f = a0_0x351fcc;
        if (!this[_0x5b307f(0x365)] || !this[_0x31977f(0x3a5)]) {
            new MessageBox(_0x31977f(0x36e) + _0x5b307f(0x322) + _0x31977f(0x38b) + _0x31977f(0x41e), _0x5b307f(0x499) + _0x31977f(0x216))[_0x31977f(0x3ed)]();
            return;
        }
        Console[_0x31977f(0x28a)](), Console[_0x31977f(0x1a9)](_0x31977f(0x44a) + _0x5b307f(0x312) + _0x5b307f(0x39c) + _0x5b307f(0x45b) + _0x5b307f(0x429)), processEvents();
        var _0x204aea = a0_0xdf9e17(this[_0x5b307f(0x3a5)], this['\x70']), _0x122702 = new ImageWindow(_0x204aea[_0x5b307f(0x2b6)], _0x204aea[_0x31977f(0x1f6)], _0x204aea[_0x5b307f(0x31a) + _0x31977f(0x395)], 0x20, !![], _0x204aea[_0x5b307f(0x31a) + _0x31977f(0x395)] >= 0x3, _0x5b307f(0x23a) + _0x5b307f(0x38c));
        _0x122702[_0x31977f(0x22d)][_0x31977f(0x38e)](0x0), _0x122702[_0x31977f(0x22d)][_0x31977f(0x3f6)][_0x31977f(0x451)](_0x204aea), _0x122702[_0x31977f(0x22d)][_0x31977f(0x4af)](), a0_0xa96ac0(_0x122702[_0x5b307f(0x22d)]), _0x122702[_0x31977f(0x28a)](), _0x122702[_0x31977f(0x41d)](), a0_0xa96ac0(_0x122702[_0x5b307f(0x22d)]), Console[_0x5b307f(0x1a9)](_0x31977f(0x238) + _0x31977f(0x23a) + _0x5b307f(0x2dc) + _0x31977f(0x1e6) + _0x5b307f(0x465) + _0x5b307f(0x271)), Console[_0x31977f(0x3de)]();
    }
}
function a0_0x36f68d(_0x1d904b, _0x87c24e) {
    var _0x199d64 = a0_0x57df2f, _0x3cb63d = a0_0x57df2f, _0x4cf667 = String(_0x1d904b)[_0x199d64(0x2b8)](/^[^\d]*/, '')[_0x199d64(0x391)](/[.\-+]/), _0x4c8cd4 = String(_0x87c24e)[_0x199d64(0x2b8)](/^[^\d]*/, '')[_0x199d64(0x391)](/[.\-+]/);
    for (var _0x2c5ac1 = 0x0; _0x2c5ac1 < Math[_0x3cb63d(0x3dc)](_0x4cf667[_0x3cb63d(0x431)], _0x4c8cd4[_0x199d64(0x431)]); _0x2c5ac1++) {
        var _0x21b5ed = parseInt(_0x4cf667[_0x2c5ac1], 0xa) || 0x0, _0x2489f6 = parseInt(_0x4c8cd4[_0x2c5ac1], 0xa) || 0x0;
        if (_0x21b5ed !== _0x2489f6)
            return _0x21b5ed - _0x2489f6;
    }
    return 0x0;
}
function a0_0x34ae08(_0x522157, _0x18ac3e, _0x171a02) {
    var _0x5ef731 = a0_0x57df2f, _0x2251a5 = a0_0x57df2f;
    try {
        var _0x5b5fec = new NetworkTransfer();
        _0x5b5fec[_0x5ef731(0x43a)](_0x2251a5(0x456) + _0x2251a5(0x1fb) + _0x5ef731(0x37f) + _0x18ac3e + (_0x5ef731(0x36a) + _0x5ef731(0x2d9)));
        try {
            _0x5b5fec[_0x2251a5(0x1c1)]();
        } catch (_0x5a19ec) {
        }
        try {
            _0x5b5fec[_0x5ef731(0x440) + _0x2251a5(0x472)](0x5);
        } catch (_0x205cf2) {
        }
        try {
            _0x5b5fec[_0x5ef731(0x210) + _0x2251a5(0x337)]([
                _0x2251a5(0x269) + _0x2251a5(0x1b8),
                _0x5ef731(0x334) + _0x2251a5(0x464) + _0x5ef731(0x3eb)
            ]);
        } catch (_0x178e1d) {
        }
        _0x5b5fec[_0x5ef731(0x44f)] = new ByteArray(), _0x5b5fec[_0x5ef731(0x255) + _0x2251a5(0x3c0)] = function (_0x470308) {
            var _0x44cbdb = _0x5ef731, _0x27be4c = _0x5ef731;
            return this[_0x44cbdb(0x44f)][_0x27be4c(0x1db)](_0x470308), !![];
        };
        var _0x4b3668 = _0x5b5fec[_0x5ef731(0x19f)]();
        try {
            _0x5b5fec[_0x2251a5(0x376) + _0x2251a5(0x462)]();
        } catch (_0xf317b1) {
        }
        if (!_0x4b3668) {
            try {
                new MessageBox(_0x2251a5(0x1ca) + _0x2251a5(0x41c) + _0x2251a5(0x3d6) + _0x5ef731(0x20e) + _0x2251a5(0x45a), _0x522157 + _0x5ef731(0x47e))[_0x2251a5(0x3ed)]();
            } catch (_0x1deacf) {
            }
            return;
        }
        var _0x50d4dc = JSON[_0x5ef731(0x484)](_0x5b5fec[_0x2251a5(0x44f)][_0x5ef731(0x387)]()), _0xfb4a3b = ((_0x50d4dc[_0x5ef731(0x278)] || _0x50d4dc[_0x5ef731(0x4c4)] || '') + '')[_0x2251a5(0x4c0)]();
        if (!_0xfb4a3b)
            return;
        var _0x5238be = _0x50d4dc[_0x5ef731(0x419)] || _0x2251a5(0x2b5) + _0x2251a5(0x29c) + _0x18ac3e + (_0x2251a5(0x36a) + _0x2251a5(0x2d9));
        if (a0_0x36f68d(_0xfb4a3b, _0x171a02) > 0x0) {
            var _0x2295ff = new Dialog();
            _0x2295ff[_0x2251a5(0x389)] = _0x522157 + (_0x2251a5(0x217) + _0x5ef731(0x44e));
            var _0x3cec47 = new Label(_0x2295ff);
            _0x3cec47[_0x2251a5(0x3e9)] = !![], _0x3cec47[_0x2251a5(0x44d)] = !![], _0x3cec47[_0x2251a5(0x23b)] = _0x5ef731(0x307) + _0x5ef731(0x398) + _0x2251a5(0x3f0) + _0xfb4a3b + (_0x5ef731(0x3b8) + _0x2251a5(0x34b)) + _0x171a02 + _0x5ef731(0x33e) + _0x5238be;
            try {
                _0x3cec47[_0x2251a5(0x425)](0x168);
            } catch (_0x1a8746) {
            }
            var _0x4fc868 = new PushButton(_0x2295ff);
            _0x4fc868[_0x2251a5(0x23b)] = _0x5ef731(0x1d7), _0x4fc868[_0x5ef731(0x296)] = function () {
                var _0x1a8b50 = _0x5ef731;
                try {
                    Dialog[_0x1a8b50(0x43f)](_0x5238be);
                } catch (_0x4f40d2) {
                }
                _0x2295ff['\x6f\x6b']();
            };
            var _0x5554e6 = new PushButton(_0x2295ff);
            _0x5554e6[_0x2251a5(0x23b)] = _0x5ef731(0x4a5), _0x5554e6[_0x2251a5(0x296)] = function () {
                var _0x21cea8 = _0x2251a5;
                _0x2295ff[_0x21cea8(0x33d)]();
            };
            var _0x5dfdd9 = new HorizontalSizer();
            _0x5dfdd9[_0x5ef731(0x428)] = 0x6, _0x5dfdd9[_0x5ef731(0x1bc)](), _0x5dfdd9[_0x5ef731(0x1db)](_0x4fc868), _0x5dfdd9[_0x2251a5(0x1db)](_0x5554e6), _0x2295ff[_0x2251a5(0x219)] = new VerticalSizer(), _0x2295ff[_0x2251a5(0x219)][_0x5ef731(0x2d7)] = 0xe, _0x2295ff[_0x5ef731(0x219)][_0x2251a5(0x428)] = 0xc, _0x2295ff[_0x5ef731(0x219)][_0x2251a5(0x1db)](_0x3cec47), _0x2295ff[_0x2251a5(0x219)][_0x2251a5(0x1db)](_0x5dfdd9), _0x2295ff[_0x5ef731(0x2cc) + _0x2251a5(0x246)](), _0x2295ff[_0x5ef731(0x3ed)]();
        } else
            new MessageBox(_0x522157 + (_0x2251a5(0x384) + _0x2251a5(0x199)) + _0x171a02 + '\x29\x2e', _0x522157 + _0x5ef731(0x47e))[_0x2251a5(0x3ed)]();
    } catch (_0x63f03e) {
        try {
            new MessageBox(_0x5ef731(0x1ca) + _0x5ef731(0x41c) + _0x2251a5(0x1d9) + _0x63f03e, _0x522157 + _0x5ef731(0x47e))[_0x2251a5(0x3ed)]();
        } catch (_0x321578) {
        }
    }
}
function a0_0x4b0f78(_0x18c337) {
    var _0x14228c = a0_0x351fcc, _0x47f804 = a0_0x351fcc;
    try {
        var _0xef7138 = _0x18c337[_0x14228c(0x25f) + _0x14228c(0x4a4)], _0x124fed = _0xef7138[_0x47f804(0x2b6)] - 0x18, _0x5efbf1 = _0xef7138[_0x14228c(0x1f6)] - 0x30;
        if (_0x18c337[_0x47f804(0x2b6)] <= _0x124fed && _0x18c337[_0x14228c(0x1f6)] <= _0x5efbf1)
            return;
        try {
            var _0x10132b = Math[_0x47f804(0x3dc)](0.7, Math[_0x14228c(0x304)](_0x124fed / _0x18c337[_0x14228c(0x2b6)], _0x5efbf1 / _0x18c337[_0x47f804(0x1f6)])), _0x2180df = _0x18c337[_0x14228c(0x4cf)];
            _0x2180df[_0x47f804(0x2de)] = Math[_0x47f804(0x3dc)](0x6, _0x2180df[_0x47f804(0x2de)] * _0x10132b), _0x18c337[_0x47f804(0x4cf)] = _0x2180df, _0x18c337[_0x14228c(0x2cc) + _0x14228c(0x246)]();
        } catch (_0x5ef850) {
        }
        try {
            _0x18c337[_0x47f804(0x3f7)] = new Point(_0xef7138['\x78\x30'] + 0x8, _0xef7138['\x79\x30'] + 0x8);
        } catch (_0x273851) {
        }
    } catch (_0x336cfc) {
    }
}
function a0_0x2f1464() {
    var _0x2c6d7 = a0_0x57df2f, _0x48517f = a0_0x57df2f, _0x473bdb = licCheck();
    if (_0x473bdb === _0x2c6d7(0x3e7)) {
        if (!licShowActivationDialog())
            return;
        if (!licIsActivated()) {
            new MessageBox(_0x48517f(0x2f2) + _0x48517f(0x4c2) + _0x2c6d7(0x225) + _0x48517f(0x49d) + _0x48517f(0x1a6), _0x2c6d7(0x499) + _0x2c6d7(0x216))[_0x48517f(0x3ed)]();
            return;
        }
    }
    a0_0x2ce20e();
    var _0x31e118 = new a0_0x48dfa0();
    _0x31e118[_0x2c6d7(0x3ed)](), a0_0x71eb5();
}
a0_0x2f1464();