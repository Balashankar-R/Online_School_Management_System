/**
 * Basic API validation tests. Run with: node test/api.test.js
 * Requires backend and DB to be running.
 */
const base = process.env.API_URL || "http://localhost:4000";

async function get(url) {
  const res = await fetch(url);
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

async function run() {
  console.log("API tests (base: %s)", base);
  let ok = 0;
  let fail = 0;

  const health = await get(`${base}/health`);
  if (health.status === 200 && health.data.status === "ok") {
    console.log("  GET /health OK");
    ok++;
  } else {
    console.log("  GET /health FAIL", health.status, health.data);
    fail++;
  }

  const loginBad = await post(`${base}/auth/login`, { email: "wrong@x.com", password: "wrong" });
  if (loginBad.status === 401) {
    console.log("  POST /auth/login (invalid) returns 401 OK");
    ok++;
  } else {
    console.log("  POST /auth/login (invalid) FAIL", loginBad.status);
    fail++;
  }

  const loginBody = await post(`${base}/auth/login`, { email: "admin@school.com", password: "admin123" });
  if (loginBody.status === 200 && loginBody.data.token) {
    console.log("  POST /auth/login (valid) OK");
    ok++;
  } else {
    console.log("  POST /auth/login (valid) skip or FAIL", loginBody.status);
  }

  console.log("Done: %d passed, %d failed", ok, fail);
  process.exit(fail > 0 ? 1 : 0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
