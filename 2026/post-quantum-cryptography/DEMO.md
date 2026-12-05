# Post-quantum cryptography — demo commands

Updated: 2026-12-05. Illustrative commands, not executed in a live lab. Use a disposable test server and fictional names below. Replace hostnames only in local copies. Do not publish private keys, debug logs containing real identities, or internal infrastructure. Use a current patched OpenSSH/OpenSSL package. Record known-good output before the talk.

## HTTPS

Open [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) in an updated browser.

With OpenSSL 3.5 or later, inspect the local version and supported groups:

```sh
openssl version
openssl list -tls-groups
```

Require a fresh TLS 1.3 handshake with the ML-KEM hybrid (replace example.com with an authorized target):

```sh
openssl s_client -connect example.com:443 -servername example.com \
  -tls1_3 -groups X25519MLKEM768 -verify_hostname example.com \
  -verify_return_error -brief </dev/null
```

Expected fields (wording and cipher may vary):

```text
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Negotiated TLS1.3 group: X25519MLKEM768
Verification: OK
```

This tests KEX support on that endpoint, not every hop behind it. Compare by explicitly requesting X25519 instead if the endpoint allows classical fallback. For private PKI, supply the appropriate trusted CA file. Do not disable verification.

Inspect certificate chain separately:

```sh
openssl s_client -connect example.com:443 -servername example.com \
  -showcerts -verify_hostname example.com -verify_return_error </dev/null
```

Save individual public certificates locally and inspect each with openssl x509 -in cert.pem -noout -text. Inspect public-key type/curve and CA status, not only the certificate signature name; also inspect the trust-store root or alternate validated chain as needed.

## SSH key exchange

```sh
ssh -V
ssh -Q kex | grep -E 'mlkem|sntrup'
ssh -Q key | grep mldsa
ssh -G server.example.com | grep -E '^(kexalgorithms|hostkeyalgorithms|pubkeyacceptedalgorithms) '
```

Check the connection (avoid reusing an existing multiplexed session):

```sh
ssh -vv -o ControlMaster=no -o ControlPath=none user@server.example.com
```

Expected example:

```text
debug1: kex: algorithm: mlkem768x25519-sha256
debug1: kex: host key algorithm: ssh-ed25519
```

This is hybrid KEX with classical host authentication. User authentication is separate; inspect the signing and success messages too.

Require hybrid KEX:

```sh
ssh -v -o KexAlgorithms=mlkem768x25519-sha256 user@server.example.com
```

Client config (~/.ssh/config), specific hosts before broad defaults:

```ssh-config
Host *.example.com
    KexAlgorithms mlkem768x25519-sha256
```

An exact list enforces; a ^ prefix prefers while preserving fallback; + appends. A warning about weak crypto is not enforcement. Older clients may support only sntrup761x25519-sha512@openssh.com; use only names that the local client recognizes.

## SSH user authentication

OpenSSH 10.6+ (prefer latest supported vendor build); both client and server need compatible signature support.

```sh
ssh-keygen -t mldsa44-ed25519 -a 100 \
  -f ~/.ssh/id_mldsa44_ed25519 -C "pq-demo"
ssh-copy-id -i ~/.ssh/id_mldsa44_ed25519.pub user@server.example.com
ssh -v -o IdentitiesOnly=yes -o PreferredAuthentications=publickey \
  -o PubkeyAcceptedAlgorithms=ssh-mldsa44-ed25519 \
  -i ~/.ssh/id_mldsa44_ed25519 user@server.example.com
```

Use a strong passphrase. Only the .pub file goes to the server. Do not overwrite an existing private key. Test before removing the old authorized public key; deleting the local private key alone is not revocation.

Interim classical key types, only when justified by policy and compatibility:

```sh
ssh-keygen -t rsa -b 3072 -f ~/.ssh/id_rsa_interim
ssh-keygen -t ecdsa -b 384 -f ~/.ssh/id_ecdsa_p384
```

RSA uses rsa-sha2-256/512 signatures (not obsolete SHA-1 ssh-rsa). These options are not quantum-resistant. Don't rotate to an interim key merely to avoid a direct PQ migration.

## SSH host authentication and server policy

Server administrator only. Keep a known-working session open and out-of-band recovery available. Check policy, including Match blocks and included distro configuration.

```sh
sudo sshd -V
sudo sshd -T | grep -E '^(kexalgorithms|hostkeyalgorithms|pubkeyacceptedalgorithms|hostkey|casignaturealgorithms) '
```

On an appropriate OpenSSH 10.6+ system, generate missing default host keys (does not overwrite existing keys):

```sh
sudo ssh-keygen -A
```

Or generate only the new key if absent:

```sh
sudo ssh-keygen -t mldsa44-ed25519 \
  -f /etc/ssh/ssh_host_mldsa44_ed25519_key -N ''
sudo ssh-keygen -lf /etc/ssh/ssh_host_mldsa44_ed25519_key.pub
```

Distribute the public host key/fingerprint via an independent trusted channel. If the server has explicit HostKey entries, add the hybrid path alongside existing keys initially. Never bypass StrictHostKeyChecking to fix a trust problem.

Illustrative strict target for a disposable lab using ordinary public-key login (not a drop-in production configuration):

```ssh-config
KexAlgorithms mlkem768x25519-sha256
HostKey /etc/ssh/ssh_host_mldsa44_ed25519_key
HostKeyAlgorithms ssh-mldsa44-ed25519
PubkeyAuthentication yes
PubkeyAcceptedAlgorithms ssh-mldsa44-ed25519
AuthenticationMethods publickey
PasswordAuthentication no
KbdInteractiveAuthentication no
```

This replaces algorithm lists, can lock out legacy clients, and does not preserve certificate-based authentication or PAM MFA policies. Real deployments must keep required MFA, include certificate algorithms where used, and migrate CAs. Inspect effective config with sshd -T (use -C connection parameters for Match rules), validate before reload:

```sh
sudo sshd -t
# Use the service name for your distribution:
sudo systemctl reload sshd
# Debian/Ubuntu often use ssh instead.
```

Open another session and verify before closing the original. With the new host key already trusted and user key authorized:

```sh
ssh -v -o ControlMaster=no -o ControlPath=none \
  -o KexAlgorithms=mlkem768x25519-sha256 \
  -o HostKeyAlgorithms=ssh-mldsa44-ed25519 \
  -o PubkeyAcceptedAlgorithms=ssh-mldsa44-ed25519 \
  -o PreferredAuthentications=publickey -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -i ~/.ssh/id_mldsa44_ed25519 user@server.example.com
```

Inspect negotiated KEX, negotiated host algorithm and actual successful public-key authentication. If old credentials remain independently accepted, the system is not yet enforcing PQ authentication for everyone. Revoke replaced keys only after controlled rollout.

## Runtime inspection

```sh
python3 -c "import ssl; print(ssl.OPENSSL_VERSION)"
node -p "process.versions.openssl"
java -version
go version
nginx -V
```

On RHEL-family systems with system-wide crypto policies: update-crypto-policies --show. Do not change a global policy just for one test. Check library capabilities and actual handshake telemetry.

## References

[ssh](https://man.openbsd.org/ssh), [ssh_config](https://man.openbsd.org/ssh_config), [ssh-keygen](https://man.openbsd.org/ssh-keygen), [sshd_config](https://man.openbsd.org/sshd_config), [OpenSSH release notes](https://www.openssh.org/releasenotes.html), [openssl s_client](https://docs.openssl.org/3.5/man1/openssl-s_client/).

