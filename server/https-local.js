const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const CERTS_DIR = path.join(__dirname, '..', 'data', 'certs');
const KEY_PATH = path.join(CERTS_DIR, 'local-key.pem');
const CERT_PATH = path.join(CERTS_DIR, 'local-cert.pem');
const META_PATH = path.join(CERTS_DIR, 'ips.json');

function getLocalIPv4List() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      const isV4 = net.family === 'IPv4' || net.family === 4;
      if (isV4 && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return [...new Set(ips)];
}

function ensureLocalHttpsCert() {
  fs.mkdirSync(CERTS_DIR, { recursive: true });
  const ips = getLocalIPv4List();
  const ipsSignature = JSON.stringify(ips);

  let needsGen = !fs.existsSync(KEY_PATH) || !fs.existsSync(CERT_PATH);
  if (!needsGen && fs.existsSync(META_PATH)) {
    try {
      const saved = fs.readFileSync(META_PATH, 'utf8');
      if (saved !== ipsSignature) needsGen = true;
    } catch {
      needsGen = true;
    }
  }

  if (needsGen) {
    const sanEntries = ['DNS:localhost', 'IP:127.0.0.1', ...ips.map((ip) => `IP:${ip}`)].join(',');
    const confPath = path.join(CERTS_DIR, 'openssl.cnf');
    const conf = `
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
x509_extensions = v3_req

[dn]
CN = museo-ar.local

[v3_req]
subjectAltName = ${sanEntries}
`;
    fs.writeFileSync(confPath, conf, 'utf8');
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-nodes',
        '-days',
        '365',
        '-newkey',
        'rsa:2048',
        '-keyout',
        KEY_PATH,
        '-out',
        CERT_PATH,
        '-config',
        confPath
      ],
      { stdio: 'ignore' }
    );
    fs.writeFileSync(META_PATH, ipsSignature, 'utf8');
  }

  return {
    key: fs.readFileSync(KEY_PATH),
    cert: fs.readFileSync(CERT_PATH),
    ips
  };
}

module.exports = {
  getLocalIPv4List,
  ensureLocalHttpsCert
};
