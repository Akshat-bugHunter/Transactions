
import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

test("GET / should return welcome message", async (t) => {

    const server = app.listen(0);

    await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
    });

    t.after(() => {
        server.close();
    });

    const port = server.address().port;

    const response = await fetch(`http://localhost:${port}/`);

    const data = await response.text();

    assert.equal(response.status, 200);

    assert.equal(data, "Welcome to the Banking API");

});
