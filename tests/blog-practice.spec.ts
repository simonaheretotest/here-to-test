import { test, expect } from "../fixtures/test";

test.describe("Blog search behaviour", () => {
  test.beforeEach(async ({ blogPage }) => {
    await blogPage.goto();
  });

  test("changing search query updates results", async ({
    blogPage,
  }) => {
    // Write your test here
  });
});