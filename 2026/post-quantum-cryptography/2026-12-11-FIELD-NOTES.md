# Field notes — live ML-DSA/ML-KEM SSH session, December 11, 2026

Companion to [NOTES.md](NOTES.md), [DEMO.md](DEMO.md), [HYBRID-CRYPTOGRAPHY.md](HYBRID-CRYPTOGRAPHY.md) and the
December 6 OpenSSH update note. Unlike the earlier research notes, everything below was **observed on live
hosts**, not from documentation. Setup: my Arch desktop (`sandpiper`) connecting over Tailscale to a
self-managed Arch workstation (`spruce-goose`, kernel 7.3.6-arch1-1). Host identifiers abbreviated; no keys,
IPs, or private host data here.

## Environment actually verified

- Both ends: `OpenSSH_10.6p2` (client OpenSSL 4.1.1, server 4.1.0). Same released version on both sides.
- `ssh -Q key` on **both** endpoints lists `ssh-mldsa44-ed25519` and `ssh-mldsa44-ed25519-cert` — the
  composite type ships in the released 10.6p2 on Arch, no dev snapshot needed.
- `ssh-keygen -t mldsa44-ed25519 -f ~/.ssh/id_mldsa44_ed25519` works as documented in DEMO.md. Debug output
  reports the loaded identity as `MLDSA44-ED25519`, `identity file ... type 10`.

## What the wire looked like (`ssh -v` against spruce-goose)

```
debug1: kex: algorithm: mlkem768x25519-sha256        <- hybrid PQ key exchange, negotiated by default
debug1: kex: host key algorithm: ssh-ed25519
debug1: kex: cipher: chacha20-poly1305@openssh.com
debug1: kex_ext_info_client_parse: server-sig-algs=<... ssh-mldsa44-ed25519, ...>
debug1: Will attempt key: id_mldsa44_ed25519 MLDSA44-ED25519 explicit agent
debug1: Will attempt key: pigeon ED25519 ...          (classic fallback, second)
debug1: Offering public key: id_mldsa44_ed25519
debug1: Server accepts key: id_mldsa44_ed25519
Authenticated to spruce-goose using "publickey".
```

Observations:

1. **ML-KEM-768/X25519 was negotiated with zero configuration** once both ends were 10.6. The server's
   `server-sig-algs` extension advertised `ssh-mldsa44-ed25519`, so the composite user-auth signature was
   accepted on the first offer. The classical Ed25519 identity was never offered.
2. **Identity order is config-order.** Global `IdentityFile` lines are tried before `Host`-block ones, and
   each key is fully attempted before moving on. Moving the composite key above `pigeon` in the config made
   it the default identity for every host without touching per-host blocks.
3. `ssh-copy-id` handles the composite key with no special-casing: ~1.9 KB public key on a single
   `authorized_keys` line, `ssh-keygen -lf` reports it correctly on the remote side.

## Gotchas that cost time (all real, all in this session)

- **The passphrase trap.** The composite private key was passphrase-protected. Every non-interactive
  (`BatchMode`) test failed with `Permission denied (publickey)`, which reads like a *server-side*
  authorization problem but was actually the *client* unable to sign without an agent. An interactive login
  with `AddKeysToAgent yes` cached the key in ssh-agent, and the same BatchMode test then passed
  immediately. Diagnostic that separates the two: `ssh-keygen -y -P "" -f <key>` — succeeds only if there
  is no passphrase. Don't chase remote `authorized_keys` before running this locally.
- **Server accepted the first offered key.** With both identities in the agent, OpenSSH offered the
  composite key first and the server stopped there — so "it works" can mask ordering problems, and
  "Permission denied" can mask a local agent problem. `ssh -vv` + `Server accepts key:` is the ground
  truth either way.
- **Upgrading both ends was not needed, but it's the whole ballgame.** The composite auth type only worked
  because the *server* sshd was already a build that understands it (same 10.6p2 here). Against an older
  sshd, the `authorized_keys` line is silently ignored — no error, just rejection. This confirms the
  compatibility warning in HYBRID-CRYPTOGRAPHY.md: check `ssh -Q key | grep mldsa` on the server *before*
  deploying the key, and keep the classical key authorized until the composite path is proven.
- KEX and signature algorithms are separate negotiations. The `mlkem768x25519-sha256` KEX line says nothing
  about user auth; the `server-sig-algs` and `Server accepts key:` lines are where the composite key shows
  up. Verify each independently.

## Minimum versions to recommend (KEX vs identity)

Key exchange and user auth have different floors; keep them separate on the slide.

**KEX auto-negotiation (`mlkem768x25519-sha256`) — driven by the client's defaults:**

- OpenSSH **9.9** (Oct 2024): ML-KEM available by default — a 9.9+ client offers it automatically and
  negotiates it whenever the server supports it.
- OpenSSH **10.0** (Feb 2025): ML-KEM becomes the *preferred* KEX, ordered ahead of classical alternatives.
- Pre-9.9 clients must opt in explicitly (`-o KexAlgorithms=+mlkem768x25519-sha256`).
- The server must support it too: GitHub enabled `mlkem768x25519-sha256` for git-over-SSH on
  [October 14, 2026](https://blog.github.com/changelog/2026-09-22-security-improvements-for-ssh/)
  (alongside `sntrup761x25519-sha512` since Sept 2025); GHE.com's US region does not offer it, and GHES
  needs the unreleased 3.24 per pqc.directory. Client version alone proves nothing — check the negotiated
  `kex: algorithm:` line on a live connection.

**Composite ML-DSA auth key (`ssh-mldsa44-ed25519`) — both ends must be 10.6+:**

- OpenSSH **10.6** stabilized the type name; the 10.5 experimental
  `ssh-mldsa44-ed25519@openssh.com` name is deliberately not accepted (e.g. GitHub's ssh_data
  [issue #81](https://github.com/github/ssh_data/issues/81)).
- The **server** must also understand the type or it silently ignores the `authorized_keys` line — no
  error, just `Permission denied` (confirmed live above). Check `ssh -Q key | grep mldsa` on the server
  before deploying the key, and keep a classical key authorized until the composite path is proven.

Slide one-liner: *"9.9 to get protected transport for free; 10.6 on both ends to get quantum-resistant
identity."*

## Minimal repro of the verified path

```sh
ssh-keygen -t mldsa44-ed25519 -f ~/.ssh/id_mldsa44_ed25519     # on client
ssh -Q key | grep mldsa                                        # run on SERVER first
ssh-copy-id -i ~/.ssh/id_mldsa44_ed25519.pub user@server
ssh -v user@server 2>&1 | grep -E "kex: algorithm|server-sig-algs|Server accepts"
```

Takeaway for the talk: this is a five-minute migration, not a program — keygen, copy, verify — **when both
ends are already current**. The hard part of PQC SSH is the fleet inventory, not the client.

## GitHub status check, December 11, 2026

- **KEX: yes, live.** GitHub serves `mlkem768x25519-sha256` by default since Oct 14, 2026 — git pushes from
  an OpenSSH 9.9+ client already ride the PQ key exchange with zero configuration.
- **Composite user keys: merged, not yet documented.** GitHub's ssh_data pipeline merged
  [`ssh-mldsa44-ed25519` support Dec 3, 2026](https://github.com/github/ssh_data/pull/92)
  (issue #81 closed as completed), but the public SSH docs still list only RSA/ECDSA/Ed25519 user keys, and
  pqc.directory still records GitHub user keys as classical. Merged code is not confirmed production
  rollout. Upload of the composite public key to an account is the definitive test.
- Local live check was inconclusive by design: GitHub accepted the classical pigeon key and rejected the
  composite one instantly — but the composite key had never been uploaded to the account, so "unsupported"
  and "not registered" are indistinguishable from that result. One field report
  ([modimeet, Dec 4](https://blog.modimeet.com/blog/post-quantum-ssh-keys-ml-dsa-github)) saw GitHub *hang*
  on an unregistered PQ key rather than reject it; an instant rejection is therefore not strong evidence
  of non-support either.