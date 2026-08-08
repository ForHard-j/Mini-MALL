import Database from "better-sqlite3";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const email = process.env.SMOKE_EMAIL ?? "demo@minimall.dev";
const password = process.env.SMOKE_PASSWORD ?? "demo123456";

function parseSetCookie(response) {
  const values = response.headers.getSetCookie?.() ?? [];
  return values.map((value) => value.split(";")[0]);
}

function mergeCookies(current, next) {
  const map = new Map(
    current.map((cookie) => {
      const [name, value] = cookie.split("=");
      return [name, value];
    }),
  );
  for (const cookie of next) {
    const [name, value] = cookie.split("=");
    map.set(name, value);
  }
  return [...map.entries()].map(([name, value]) => `${name}=${value}`);
}

function cookieHeader(cookies) {
  return cookies.join("; ");
}

async function login() {
  const csrfResponse = await fetch(`${baseUrl}/api/auth/csrf`, {
    redirect: "manual",
  });
  const csrfCookies = parseSetCookie(csrfResponse);
  const csrf = await csrfResponse.json();
  const form = new URLSearchParams({
    csrfToken: csrf.csrfToken,
    email,
    password,
    redirect: "false",
  });
  const response = await fetch(
    `${baseUrl}/api/auth/callback/credentials`,
    {
      method: "POST",
      body: form,
      redirect: "manual",
      headers: { cookie: cookieHeader(csrfCookies) },
    },
  );
  return mergeCookies(csrfCookies, parseSetCookie(response));
}

async function submitAction(url, cookies, extraFields = {}) {
  const page = await (await fetch(url, {
    headers: { cookie: cookieHeader(cookies) },
  })).text();
  const forms = [...page.matchAll(/<form[^>]*>([\s\S]*?)<\/form>/g)];
  const form = forms.find(([, body]) => body.includes("ACTION_REF_"));
  if (!form) {
    throw new Error(`No server action form on ${url}`);
  }
  const inputs = [
    ...form[1].matchAll(
      /<input type="hidden" name="([^"]+)"(?:\s+value="([^"]*)")?/g,
    ),
  ];
  const data = new FormData();
  for (const [, name, value] of inputs) {
    data.append(name, (value ?? "").replaceAll("&quot;", '"'));
  }
  for (const [name, value] of Object.entries(extraFields)) {
    data.append(name, String(value));
  }
  const response = await fetch(url, {
    method: "POST",
    body: data,
    redirect: "manual",
    headers: {
      cookie: cookieHeader(cookies),
      origin: baseUrl,
    },
  });
  await response.body?.cancel();
  return {
    response,
    cookies: mergeCookies(cookies, parseSetCookie(response)),
  };
}

async function submitActionWithoutWaiting(url, cookies) {
  const page = await (await fetch(url, {
    headers: { cookie: cookieHeader(cookies) },
  })).text();
  const forms = [...page.matchAll(/<form[^>]*>([\s\S]*?)<\/form>/g)];
  const form = forms.find(([, body]) => body.includes("ACTION_REF_"));
  if (!form) {
    throw new Error(`No server action form on ${url}`);
  }
  const inputs = [
    ...form[1].matchAll(
      /<input type="hidden" name="([^"]+)"(?:\s+value="([^"]*)")?/g,
    ),
  ];
  const data = new FormData();
  for (const [, name, value] of inputs) {
    data.append(name, (value ?? "").replaceAll("&quot;", '"'));
  }
  const controller = new AbortController();
  fetch(url, {
    method: "POST",
    body: data,
    redirect: "manual",
    signal: controller.signal,
    headers: {
      cookie: cookieHeader(cookies),
      origin: baseUrl,
    },
  }).catch(() => {});
  return controller;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const productUrl = `${baseUrl}/products/wireless-noise-cancelling-headphones`;
  const sessionCookies = await login();
  console.log("1. 登录成功");

  const added = await submitAction(productUrl, sessionCookies, {
    quantity: 2,
  });
  console.log("2. 加入购物车成功");

  const checkoutPage = await (
    await fetch(`${baseUrl}/checkout`, {
      headers: { cookie: cookieHeader(added.cookies) },
    })
  ).text();
  if (!checkoutPage.includes("确认订单")) {
    throw new Error("结算页未渲染");
  }
  console.log("3. 结算页渲染成功");

  const stockBefore = new Database("dev.db")
    .prepare("SELECT stock FROM Product WHERE slug = ?")
    .get("wireless-noise-cancelling-headphones").stock;

  const placed = await submitAction(
    `${baseUrl}/checkout`,
    added.cookies,
  );
  if (![200, 303, 307].includes(placed.response.status)) {
    throw new Error(`下单失败：${placed.response.status}`);
  }

  const database = new Database("dev.db");
  const order = database
    .prepare('SELECT id, status FROM "Order" ORDER BY "createdAt" DESC LIMIT 1')
    .get();
  database.close();
  if (!order || order.status !== "PENDING") {
    throw new Error("订单未创建或状态不正确");
  }
  console.log(`4. 订单已创建：${order.id.slice(-8).toUpperCase()}`);

  const orderUrl = `${baseUrl}/orders/${order.id}`;
  const detailPage = await (
    await fetch(orderUrl, { headers: { cookie: cookieHeader(placed.cookies) } })
  ).text();
  if (!detailPage.includes("模拟支付")) {
    throw new Error("订单详情页未渲染支付按钮");
  }

  const payController = await submitActionWithoutWaiting(orderUrl, placed.cookies);
  const databaseAfterPay = new Database("dev.db");
  let paidOrder;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    paidOrder = databaseAfterPay
      .prepare('SELECT status FROM "Order" WHERE id = ?')
      .get(order.id);
    if (paidOrder.status === "PAID") {
      break;
    }
    await sleep(250);
  }
  payController.abort();
  databaseAfterPay.close();
  if (paidOrder.status !== "PAID") {
    throw new Error("模拟支付后订单状态未更新");
  }
  console.log("5. 模拟支付成功，订单状态为已支付");

  const stock = new Database("dev.db")
    .prepare("SELECT stock FROM Product WHERE slug = ?")
    .get("wireless-noise-cancelling-headphones");
  console.log(
    `6. 下单后耳机库存：${stock.stock}（原 ${stockBefore}，应扣减 2 件）`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
