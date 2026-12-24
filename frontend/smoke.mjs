// Run from frontend with local MongoDB, Chrome and both projects' dependencies installed.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const backend = createRequire(new URL("../backend/server.js", import.meta.url));
const mongoose = backend("mongoose");
const app = backend("./app");
process.env.JWT_SECRET = randomUUID();
process.env.JWT_EXPIRES_IN = "10m";
const db = "smartcrm_ui_test_" + randomUUID().replaceAll("-", "");
const server = app.listen(0, "127.0.0.1");
let vite, browser;
try {
    await once(server, "listening");
    await mongoose.connect("mongodb://127.0.0.1:27017/" + db, { serverSelectionTimeoutMS: 4000 });
    const api = "http://127.0.0.1:" + server.address().port + "/api";
    process.env.VITE_API_URL = api;
    vite = await createServer({ server: { host: "127.0.0.1", port: 5197, open: false } });
    await vite.listen();
    const url = vite.resolvedUrls.local[0];
    const password = randomUUID();
    for (const name of ["Admin", "Agent"]) {
        const response = await fetch(api + "/auth/register", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email: name.toLowerCase() + "@example.test", password }),
        });
        assert.equal(response.status, 201);
    }
    await backend("./models/User").updateOne({ name: "Admin" }, { role: "admin" });
    await backend("./models/Client").insertMany(Array.from({ length: 11 }, (_, i) => ({
        name: "Client " + i, email: "contact" + i + "@example.test",
    })));

    browser = await chromium.launch({ channel: "chrome", headless: true });
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const button = name => page.getByRole("button", { name, exact: true });
    const field = name => page.locator('[name="' + name + '"]');
    const visible = selector => page.locator(selector).first().waitFor();
    const checkWidth = async () => {
        const overflow = await page.evaluate(() => Math.max(document.body.scrollWidth,
            document.documentElement.scrollWidth) - window.innerWidth);
        assert.ok(overflow <= 1, page.url() + " overflows by " + overflow);
    };
    async function login(name) {
        await page.goto(url + "login");
        await field("email").fill(name + "@example.test");
        await field("password").fill(password);
        await button("Sign in").click();
        await visible("main figure");
    }
    async function navigate(path) {
        if (page.viewportSize().width < 1024) await button("Open menu").click();
        await page.locator('nav a[href="/' + path + '"]:visible').click();
        await page.waitForURL(url + path);
    }
    await login("admin");
    await navigate("clients");
    await button("Next page").click();
    await page.getByText("11–11 of 11").waitFor();
    await button("Add client").click();
    await field("name").fill("Studio Horizon");
    await field("email").fill("studio@example.test");
    await page.locator("dialog form button").last().click();
    await page.getByTitle("Assign sales agents").first().click();
    await field("agent").check();
    await button("Save changes").click();
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await page.getByRole("searchbox").fill("studio");
    await page.getByText("1–1 of 1").waitFor();
    await navigate("users");
    await page.getByText("Your account").waitFor();
    await button("Logout").click();
    await login("agent");
    await page.setViewportSize({ width: 375, height: 812 });
    await navigate("profile");
    await field("position").fill("Account manager");
    await button("Create profile").click();
    await button("Edit profile").waitFor();
    await navigate("opportunities");
    await button("Add opportunity").click();
    await field("client").selectOption({ index: 1 });
    await field("title").fill("Annual subscription");
    await field("amount").fill("1450");
    await field("expectedCloseDate").fill("2026-02-05");
    await checkWidth();
    await page.locator("dialog form button").last().click();
    await visible("tbody tr");
    await navigate("interactions");
    await button("Add interaction").click();
    await field("client").selectOption({ index: 1 });
    await field("description").fill("Review proposal");
    await page.locator("dialog form button").last().click();
    await visible("tbody tr");
    await navigate("dashboard");
    await page.getByText("1,450.00", { exact: true }).first().waitFor();
    await page.getByText("Review proposal").waitFor();
    await page.getByLabel("Activity period").selectOption("14");
    assert.equal(await page.locator("figure [title]").count(), 14);
    await page.goto(url + "users");
    await page.getByText("Access denied").waitFor();
    await button("Logout").click();
    await login("admin");
    for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const path of ["clients", "opportunities", "interactions", "users", "dashboard"]) {
            await navigate(path);
            await visible(path === "dashboard" ? "main figure" : "tbody tr");
            await checkWidth();
            if (process.env.CRM_SCREENSHOTS && ["dashboard", "clients"].includes(path)) {
                await page.screenshot({ path: process.env.CRM_SCREENSHOTS + "/" + path + width + ".png", fullPage: true });
            }
        }
        console.log("Responsive checks passed:", width);
    }
    await navigate("clients");
    await page.getByTitle("Delete client").first().click();
    await button("Delete").click();
    await page.getByText("Client has related opportunities or interactions").waitFor();
    await button("Cancel").click();
    await button("Logout").click();
    await login("agent");
    await navigate("interactions");
    await button("Edit Review proposal").click();
    await field("description").fill("Proposal approved");
    await button("Save changes").click();
    await button("Delete Proposal approved").click();
    await button("Delete").click();
    await page.getByText("No interactions yet.").waitFor();
    await navigate("dashboard");
    await page.getByText("No interactions recorded yet.").waitFor();
    assert.deepEqual(errors, []);
    console.log("CRM integration passed");
} finally {
    await browser?.close();
    await vite?.close();
    server.close();
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === db) {
        await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
}
