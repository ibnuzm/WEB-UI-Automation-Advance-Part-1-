const assert = require("assert");
const { Builder, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const options = new chrome.Options();
options.addArguments("--headless");

const BASE_URL = "https://belajar-bareng.onrender.com/";

describe("Login Automation", function () {
    this.timeout(60000);

    let driver;

    before(async function () {
        driver = await new Builder()
            .forBrowser("chrome")
            .setChromeOptions(options)
            .build();
    });

    beforeEach(async function () {
        await driver.get(BASE_URL);
        await driver.wait(
            until.elementLocated({ id: "username" }),
            10000
        );
    });

    afterEach(async function () {
        await driver.manage().deleteAllCookies();
        await driver.executeScript(
            "window.localStorage.clear(); window.sessionStorage.clear();"
        );
    });

    after(async function () {
        if (driver) {
            await driver.quit();
        }
    });

    async function submitLogin(usernameValue, passwordValue) {
        const username = await driver.findElement({ id: "username" });
        const password = await driver.findElement({ id: "password" });
        const loginButton = await driver.findElement({ id: "sign-in-submit" });

        await username.clear();
        await password.clear();
        await username.sendKeys(usernameValue);
        await password.sendKeys(passwordValue);
        await loginButton.click();
    }

    async function assertStillOnLoginPage() {
        await driver.sleep(1000);
        assert.strictEqual(await driver.getCurrentUrl(), BASE_URL);
    }

    it("login dengan email dan password valid", async function () {
        await submitLogin("belajarbareng", "belajarbareng");
        await driver.wait(until.urlContains("/users"), 10000);

        assert.ok((await driver.getCurrentUrl()).endsWith("/users"));
    });

    it("login dengan email salah", async function () {
        await submitLogin("email_salah", "belajarbareng");

        await assertStillOnLoginPage();
    });

    it("login dengan password salah", async function () {
        await submitLogin("belajarbareng", "password_salah");

        await assertStillOnLoginPage();
    });

    it("login tanpa mengisi email", async function () {
        await submitLogin("", "belajarbareng");

        await assertStillOnLoginPage();
    });

    it("login tanpa mengisi password", async function () {
        await submitLogin("belajarbareng", "");

        await assertStillOnLoginPage();
    });
});
