const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const keysUrl =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
if (process.env.QA_JWK) {
  const original = global.fetch;
  global.fetch = (input, ...args) =>
    String(input?.url ?? input) === keysUrl
      ? Promise.resolve(
          Response.json({ keys: [JSON.parse(process.env.QA_JWK)] }),
        )
      : original(input, ...args);
} else
  (async () => {
    assert.equal(
      new URL(process.env.DATABASE_URL).hostname,
      "db",
      "Run only in the local Compose test container",
    );
    const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    const kid = "local-qa";
    const uid = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    const server = spawn(
      process.execPath,
      ["--require", __filename, "server.js"],
      {
        cwd: "/app",
        env: {
          ...process.env,
          PORT: "3409",
          HOSTNAME: "127.0.0.1",
          QA_JWK: JSON.stringify({
            ...publicKey.export({ format: "jwk" }),
            kid,
            alg: "RS256",
          }),
        },
        stdio: "ignore",
      },
    );
    const base = "http://127.0.0.1:3409";
    try {
      for (let i = 0; i < 30; i++) {
        if (
          await fetch(base + "/api/health/ready")
            .then((r) => r.ok)
            .catch(() => false)
        )
          break;
        await new Promise((r) => setTimeout(r, 500));
      }
      const claims = {
        aud: "evalagentproject",
        iss: "https://securetoken.google.com/evalagentproject",
        sub: uid,
        iat: now,
        exp: now + 3600,
        auth_time: now,
        name: "Pessoa Teste",
        email: uid + "@example.invalid",
        email_verified: true,
        firebase: { sign_in_provider: "google.com" },
      };
      async function login(values, password) {
        const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
        const input = enc({ alg: "RS256", kid }) + "." + enc(values);
        const token =
          input +
          "." +
          crypto
            .sign("RSA-SHA256", Buffer.from(input), privateKey)
            .toString("base64url");
        return fetch(base + "/api/auth/firebase", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token, linkAccount: true, password }),
        });
      }
      assert.equal(
        (await login({ ...claims, aud: "another-project" })).status,
        401,
      );
      assert.equal(
        (await login({ ...claims, email_verified: false })).status,
        401,
      );
      let id;
      for (let i = 0; i < 2; i++) {
        const res = await login(claims);
        assert.equal(res.status, 200);
        const cookie = res.headers.get("set-cookie").split(";")[0];
        const { user } = await (
          await fetch(base + "/api/auth/session", { headers: { cookie } })
        ).json();
        assert.equal(user.first_name, "Pessoa");
        if (i) assert.equal(user.id, id);
        id = user.id;
      }
      const existing = {
        ...claims,
        sub: crypto.randomUUID(),
        email: crypto.randomUUID() + "@example.invalid",
      };
      const password = "local password 123";
      const signup = await fetch(base + "/api/v1/sign-up", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: "Existing",
          lastName: "Account",
          email: existing.email,
          password,
          confirmPassword: password,
        }),
      });
      assert.equal(signup.status, 201);
      async function session(response) {
        const cookie = response.headers.get("set-cookie").split(";")[0];
        return (
          await (
            await fetch(base + "/api/auth/session", { headers: { cookie } })
          ).json()
        ).user;
      }
      const original = await session(signup);
      const challenge = await login(existing);
      assert.equal(challenge.headers.get("set-cookie"), null);
      assert.equal((await challenge.json()).status, "confirm_password");
      const denied = await login(existing, "incorrect password");
      assert.equal(denied.status, 401);
      assert.equal(denied.headers.get("set-cookie"), null);
      for (const proof of [password, undefined]) {
        const response = await login(existing, proof);
        assert.equal(response.status, 200);
        assert.equal((await session(response)).id, original.id);
      }
      assert.equal(
        (await login({ ...existing, sub: crypto.randomUUID() }, password))
          .status,
        409,
      );
      console.log(
        "Google registration, password linking and returning sessions passed.",
      );
    } finally {
      server.kill();
    }
  })().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
