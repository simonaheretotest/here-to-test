---
title: "My First Search Test Passed, but Did It Really Test Anything?"
description: "What writing my first Playwright search test taught me about false positives, locator assertions and meaningful test coverage."
date: "2026-11-30"
category: "Playwright"
tags:
  - Playwright
  - TypeScript
  - Assertions
  - Test Automation
  - QA
---

My blog has a search box. You type a word, and the blog
shows matching posts. I wanted to test it with Playwright.

My first approach was to search for a keyword and check
whether the expected article was displayed.

```typescript
await blogPage.search("locators");

await expect(
  blogPage.articles.filter({
    hasText: "Understanding Playwright Locators",
  })
).toBeVisible();
```

At first, this seemed like a reasonable approach.

I was also learning the difference between `toHaveText`
and `toContainText`.

`toHaveText` checks the entire normalized text.
`toContainText` checks whether the element contains
the expected text.

My articles have a title, a date and a description,
so checking only part of the text made sense.

But I did not think deeper.

## The problem

At the time of writing my test, my blog had only two posts.
When the search box was empty, both posts were on the page.

This means that checking whether the expected article
is visible is not enough.

The assertion could pass even if the search does not
work at all. It checks that the expected article is there.
It does not check that the other article is gone.

**A test that passes even when the feature is broken
gives me false confidence.**

Now I understand that I have to think much deeper.
I have to think about false positives and false negatives.

## Second try

I added `toHaveCount(1)`. Now the test checks that only
one post is left after the search.

I also wanted to check the order of the posts after
I clear the search. I wrote this:

```typescript
await expect(blogPage.articles).first()
  .toContainText("Locators");
```

This is wrong. `.first()` is a locator method,
not an assertion method.

This is correct:

```typescript
await expect(blogPage.articles.first())
  .toContainText("Locators");
```

First choose the element. Then check it.

## Final version

```typescript
await blogPage.search("locators");

await expect(blogPage.articles).toHaveCount(1);
await expect(blogPage.articles)
  .toContainText("Locators");

await blogPage.search("My First");

await expect(blogPage.articles).toHaveCount(1);
await expect(blogPage.articles)
  .not.toContainText("Locators");
await expect(blogPage.articles)
  .toContainText("My First Playwright Test");

await blogPage.search("");

await expect(blogPage.articles).toHaveCount(2);
await expect(blogPage.articles.first())
  .toContainText("Locators");
await expect(blogPage.articles.last())
  .toContainText("My First Playwright Test");
```

### What is new?

- `toHaveCount(1)` checks that only one post is left.
- `not.toContainText()` checks that the remaining
  article does not contain the unwanted text.
- `toHaveCount(2)` checks that both posts come back
  after I clear the search.
- I check the number of posts first and the text
  second. This allows Playwright to wait until
  exactly one post is displayed before checking
  its content.

This test works with my original two articles.
As my blog grows, I will need to make my tests
less dependent on the current number of posts.

That is another lesson for another day.

## What I learned

Think deeper.

Writing a test is not just about knowing Playwright
methods or getting a green checkmark in the terminal.

It is about understanding what the test actually verifies.

Now, when a new test passes the first time, I ask
myself one question:

**Will this test fail if the feature is broken?**