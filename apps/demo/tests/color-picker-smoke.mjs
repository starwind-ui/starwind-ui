import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const demoRoot = path.resolve(testDir, "..");
const repoRoot = path.resolve(demoRoot, "../..");
const reactDemoRequire = createRequire(path.join(repoRoot, "apps/react-demo/package.json"));
const demoRequire = createRequire(path.join(demoRoot, "package.json"));
const { chromium } = reactDemoRequire("playwright");
const astroPackage = demoRequire.resolve("astro/package.json");
const astroBin = path.join(path.dirname(astroPackage), "bin/astro.mjs");
const host = "127.0.0.1";
const port = Number(process.env.STARWIND_COLOR_PICKER_SMOKE_PORT ?? "4399");
const external = process.env.STARWIND_COLOR_PICKER_SMOKE_SERVER_MODE === "external";
const server = external
  ? null
  : spawn(process.execPath, [astroBin, "preview", "--host", host, "--port", String(port)], {
      cwd: demoRoot,
      env: {
        ...process.env,
        ASTRO_PREVIEW_BACKGROUND: "0",
        ASTRO_TELEMETRY_DISABLED: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

let serverOutput = "";
server?.stdout.on("data", (chunk) => (serverOutput += chunk));
server?.stderr.on("data", (chunk) => (serverOutput += chunk));

let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const url = `http://${host}:${port}/runtime-color-picker/`;
  await waitForPage(page, url, server);
  await page.getByRole("heading", { name: "Color Picker", exact: true }).waitFor();

  // Popup interaction, area keyboard/pointer, channel keyboard/pointer, and public events.
  const trigger = page.getByTestId("popup-trigger");
  await trigger.click();
  const popup = page.locator('[data-slot="color-picker-content"][aria-label="Brand color editor"]');
  await popup.waitFor({ timeout: 3000 }).catch(async () => {
    throw new Error(
      `Popup did not open: trigger=${JSON.stringify(await trigger.evaluate((node) => ({ expanded: node.getAttribute("aria-expanded"), state: node.getAttribute("data-state") })))} root=${JSON.stringify(await page.locator("#popup-picker").evaluate((node) => ({ state: node.getAttribute("data-state") })))} popup=${JSON.stringify(await popup.evaluate((node) => ({ hidden: node.hidden, state: node.getAttribute("data-state") })))}`,
    );
  });

  const falsePresenceAttributes = await page.evaluate(() => {
    const presenceAttributes = new Set([
      "data-alpha",
      "data-disabled",
      "data-dragging",
      "data-focused",
      "data-invalid",
      "data-readonly",
      "data-required",
      "data-selected",
    ]);
    return Array.from(document.querySelectorAll("[data-sw-color-picker]"))
      .flatMap((root) => [root, ...root.querySelectorAll("*")])
      .flatMap((element) => Array.from(element.attributes))
      .filter((attribute) => presenceAttributes.has(attribute.name) && attribute.value === "false")
      .map((attribute) => attribute.name);
  });
  assert.deepEqual(
    falsePresenceAttributes,
    [],
    "Color Picker presence-state attributes must not serialize literal false values",
  );

  // Boundary thumbs keep their projected paint, including alpha over transparency.
  const areaThumbPaint = await popup
    .locator('[data-slot="color-picker-area-thumb"]')
    .evaluate((thumb) => ({
      color: getComputedStyle(thumb).backgroundColor,
      projected: getComputedStyle(thumb)
        .getPropertyValue("--sw-color-picker-area-thumb-color")
        .trim(),
      x: thumb.style.getPropertyValue("--sw-color-picker-area-x"),
      y: thumb.style.getPropertyValue("--sw-color-picker-area-y"),
    }));
  assert.notEqual(areaThumbPaint.color, "rgba(0, 0, 0, 0)");
  assert.notEqual(areaThumbPaint.projected, "");
  assert.equal(areaThumbPaint.x, "100%");
  assert.equal(areaThumbPaint.y, "0%");
  const hueSlider = popup.locator('[data-slot="color-picker-channel-slider"][data-channel="hue"]');
  const hueThumbPaint = await hueSlider.evaluate((slider) => {
    const thumb = slider.querySelector('[data-slot="color-picker-channel-slider-thumb"]');
    return {
      projected: getComputedStyle(thumb)
        .getPropertyValue("--sw-color-picker-channel-thumb-color")
        .trim(),
      position: slider.style.getPropertyValue("--sw-color-picker-channel-position"),
      visible: getComputedStyle(
        thumb.querySelector('[data-slot="color-picker-channel-thumb-color-layer"]'),
      ).backgroundColor,
    };
  });
  assert.notEqual(hueThumbPaint.projected, "");
  assert.equal(hueThumbPaint.position, "0%");
  assert.notEqual(hueThumbPaint.visible, "rgba(0, 0, 0, 0)");
  const alphaSlider = popup.locator(
    '[data-slot="color-picker-channel-slider"][data-channel="alpha"]',
  );
  const alphaThumbPaint = await alphaSlider.evaluate((slider) => {
    const thumb = slider.querySelector('[data-slot="color-picker-channel-slider-thumb"]');
    return {
      projected: getComputedStyle(thumb)
        .getPropertyValue("--sw-color-picker-channel-thumb-color")
        .trim(),
      visible: getComputedStyle(
        thumb.querySelector('[data-slot="color-picker-channel-thumb-color-layer"]'),
      ).backgroundColor,
      transparencyBackings: thumb.querySelectorAll('[data-slot="color-picker-transparency-grid"]')
        .length,
    };
  });
  assert.notEqual(alphaThumbPaint.projected, "");
  assert.notEqual(alphaThumbPaint.visible, "rgba(0, 0, 0, 0)");
  assert.equal(alphaThumbPaint.transparencyBackings, 1);

  // Composite format selection synchronizes without dismissing the parent Popover.
  const compositeFormat = popup.getByRole("combobox", { name: "Color format" });
  const closedSelectGeometry = await readColorPickerGeometry(page.locator("#popup-picker"));
  await compositeFormat.click();
  const compositePositioner = page.locator(
    '#popup-picker > [data-slot="select-portal"] > [data-slot="select-positioner"]:has(> [data-sw-color-picker-format-options])',
  );
  assert.equal(await compositePositioner.count(), 1, "format Select popup marker must be stable");
  assert.equal(
    await compositePositioner.evaluate((positioner) => getComputedStyle(positioner).position),
    "fixed",
    "format Select positioner must remain fixed",
  );
  assert.equal(
    await compositePositioner.evaluate((positioner) => getComputedStyle(positioner).zIndex),
    "60",
    "format Select positioner must layer above its parent Popover",
  );
  assertColorPickerGeometryStable(
    closedSelectGeometry,
    await readColorPickerGeometry(page.locator("#popup-picker")),
    "while the Astro format Select is open",
  );
  await page.getByRole("listbox").getByRole("option", { name: "RGB" }).click();
  assert.equal(await page.locator("#popup-picker").getAttribute("data-format"), "rgb");
  assert.equal(await popup.isVisible(), true, "nested Select must keep the Color Picker open");
  assertColorPickerGeometryStable(
    closedSelectGeometry,
    await readColorPickerGeometry(page.locator("#popup-picker")),
    "after the Astro format Select closes",
  );
  await compositeFormat.click();
  await page.getByRole("listbox").getByRole("option", { name: "HEX" }).click();
  assert.equal(await page.locator("#popup-picker").getAttribute("data-format"), "hex");
  assert.equal(
    await popup.isVisible(),
    true,
    "parent Popover must remain open after format change",
  );

  const xAxis = popup.locator('[data-slot="color-picker-area-input-x"]');
  await xAxis.focus();
  const xBefore = await xAxis.inputValue();
  const xMaximum = Number(await xAxis.getAttribute("max"));
  const xDirection = Number(xBefore) >= xMaximum ? "ArrowLeft" : "ArrowRight";
  const beforeAreaKeyboard = await readEventCounts(page);
  await xAxis.press(xDirection);
  await expectValueChange(xAxis, xBefore);
  await expectEventCounts(page, {
    changes: beforeAreaKeyboard.changes + 1,
    commits: beforeAreaKeyboard.commits + 1,
  });
  const area = popup.getByTestId("popup-area");
  const areaBox = await area.boundingBox();
  assert.ok(areaBox);
  const beforeAreaPointer = await readEventCounts(page);
  await page.mouse.move(areaBox.x + areaBox.width * 0.7, areaBox.y + areaBox.height * 0.25);
  await page.mouse.down();
  await expectEventCounts(page, {
    changes: beforeAreaPointer.changes + 1,
    commits: beforeAreaPointer.commits,
  });
  await page.mouse.up();
  await expectEventCounts(page, {
    changes: beforeAreaPointer.changes + 1,
    commits: beforeAreaPointer.commits + 1,
  });

  // Captured area movement clamps outside both axes, preserves the right edge at black,
  // and restores that saturation when brightness rises again.
  await page.mouse.move(areaBox.x + areaBox.width / 2, areaBox.y + areaBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(areaBox.x + areaBox.width + 40, areaBox.y + areaBox.height + 40);
  assert.equal(
    await area
      .locator('[data-slot="color-picker-area-thumb"]')
      .evaluate((thumb) => thumb.style.getPropertyValue("--sw-color-picker-area-x")),
    "100%",
  );
  assert.equal(
    await area
      .locator('[data-slot="color-picker-area-thumb"]')
      .evaluate((thumb) => thumb.style.getPropertyValue("--sw-color-picker-area-y")),
    "100%",
  );
  assert.equal(await page.locator("#popup-picker").getAttribute("data-value"), "#00000080");
  await page.mouse.move(areaBox.x + areaBox.width + 40, areaBox.y + areaBox.height / 2);
  assert.equal(
    await area
      .locator('[data-slot="color-picker-area-thumb"]')
      .evaluate((thumb) => thumb.style.getPropertyValue("--sw-color-picker-area-x")),
    "100%",
  );
  assert.equal(
    await area
      .locator('[data-slot="color-picker-area-thumb"]')
      .evaluate((thumb) => thumb.style.getPropertyValue("--sw-color-picker-area-y")),
    "50%",
  );
  assert.notEqual(await page.locator("#popup-picker").getAttribute("data-value"), "#00000080");
  await page.mouse.up();

  const hueInput = popup.locator(
    '[data-slot="color-picker-channel-slider"][data-channel="hue"] input',
  );
  await hueInput.focus();
  const hueBefore = await hueInput.inputValue();
  const beforeHueKeyboard = await readEventCounts(page);
  await hueInput.press("ArrowRight");
  await expectValueChange(hueInput, hueBefore);
  await expectEventCounts(page, {
    changes: beforeHueKeyboard.changes + 1,
    commits: beforeHueKeyboard.commits + 1,
  });
  const hue = popup.getByTestId("popup-hue");
  const hueBox = await hue.boundingBox();
  assert.ok(hueBox);
  const beforeHuePointer = await readEventCounts(page);
  await page.mouse.move(hueBox.x + hueBox.width * 0.2, hueBox.y + hueBox.height / 2);
  await page.mouse.down();
  await expectEventCounts(page, {
    changes: beforeHuePointer.changes + 1,
    commits: beforeHuePointer.commits,
  });
  await page.mouse.up();
  await expectEventCounts(page, {
    changes: beforeHuePointer.changes + 1,
    commits: beforeHuePointer.commits + 1,
  });

  // Invalid whole-value draft is isolated, then a valid draft recovers and commits.
  const popupValue = popup.locator('[data-slot="color-picker-value-input"]').first();
  await popupValue.fill("not-a-color");
  assert.equal(
    await popupValue.getAttribute("aria-invalid"),
    "true",
    "invalid whole-value draft should set aria-invalid",
  );
  // The first Escape restores the draft and keeps the Popover open with focus in the input.
  await popupValue.press("Escape");
  assert.equal(
    await popupValue.getAttribute("aria-invalid"),
    "false",
    "Escape should restore the invalid whole-value draft",
  );
  assert.ok(await popup.isVisible(), "Escape with a draft should keep the popup open");
  await expectFocused(popupValue);
  await popupValue.fill("#123456");
  const beforeValidDraftCommit = await readEventCounts(page);
  await popupValue.press("Enter");
  assert.equal(
    await popupValue.getAttribute("aria-invalid"),
    "false",
    "valid whole-value draft should recover aria-invalid",
  );
  assert.equal(await page.locator("#popup-picker").getAttribute("data-value"), "#123456");
  assert.equal(
    await page.locator('#popup-picker [data-slot="color-picker-hidden-input"]').inputValue(),
    "#123456",
  );
  await expectEventCounts(page, {
    changes: beforeValidDraftCommit.changes + 1,
    commits: beforeValidDraftCommit.commits + 1,
  });

  await page.keyboard.press("Escape");
  await popup.waitFor({ state: "hidden" });
  await expectFocused(trigger);
  await trigger.click();
  await popup.waitFor();
  await assertBlankControlSpaceDismisses({
    page,
    popup,
    root: page.locator("#popup-picker"),
    trigger,
  });

  // Popup-free formats, alpha capability, and focused compositions expose the expected contract.
  const inlineRoot = page.locator("#inline-picker");
  assert.equal(await inlineRoot.getAttribute("data-format"), "hsb");
  assert.equal(await inlineRoot.getAttribute("data-alpha"), null);
  for (const format of ["hex", "rgb", "hsl", "hsb"]) {
    const formatRoot = page.getByTestId(`format-${format}`);
    assert.equal(await formatRoot.getAttribute("data-format"), format);
    assert.equal(await formatRoot.getAttribute("data-alpha"), null);
  }
  const nativeFormatRoot = page.getByTestId("format-rgb");
  const nativeFormatSelect = nativeFormatRoot.locator(
    '[data-slot="color-picker-native-format-select"]',
  );
  assert.equal(await nativeFormatSelect.inputValue(), "rgb");
  await nativeFormatSelect.selectOption("hsl");
  assert.equal(await nativeFormatRoot.getAttribute("data-format"), "hsl");
  assert.equal(await nativeFormatSelect.inputValue(), "hsl");

  const inputOnlyComposition = page.getByTestId("input-only");
  const inputOnly = inputOnlyComposition.locator('[data-slot="color-picker-value-input"]');
  const inputOnlyRoot = page.getByTestId("input-only-root");
  const swatchOnlyRoot = page.getByTestId("swatch-only-root");
  for (const root of [inlineRoot, inputOnlyRoot, swatchOnlyRoot]) {
    assert.equal(await root.locator('[data-slot="color-picker-trigger"]').count(), 0);
    assert.equal(await root.locator('[data-slot="color-picker-content"]').count(), 0);
  }
  await inputOnly.fill("#102030");
  await inputOnly.press("Enter");
  assert.equal(await inputOnlyRoot.getAttribute("data-value"), "#102030");

  const disabledComposition = page.getByTestId("disabled-picker");
  const disabledInput = disabledComposition.locator('[data-slot="color-picker-value-input"]');
  const disabledRoot = page.getByTestId("disabled-picker-root");
  assert.equal(await disabledRoot.getAttribute("data-disabled"), "");
  const disabledValue = await disabledRoot.getAttribute("data-value");
  await attemptNativeDraft(disabledInput, "#ffffff");
  assert.equal(await disabledRoot.getAttribute("data-value"), disabledValue);

  const readonlyComposition = page.getByTestId("readonly-picker");
  const readonlyInput = readonlyComposition.locator('[data-slot="color-picker-value-input"]');
  const readonlyRoot = page.getByTestId("readonly-picker-root");
  assert.equal(await readonlyRoot.getAttribute("data-readonly"), "");
  const readonlyValue = await readonlyRoot.getAttribute("data-value");
  await attemptNativeDraft(readonlyInput, "#ffffff");
  assert.equal(await readonlyRoot.getAttribute("data-value"), readonlyValue);

  // Required native form, public swatch selection, submission, and native reset.
  const form = page.getByTestId("color-picker-form");
  const requiredInput = form.locator('[data-slot="color-picker-hidden-input"]');
  assert.equal(await requiredInput.inputValue(), "", "required review fixture should start empty");
  await form.getByRole("button", { name: "Submit palette" }).click();
  assert.equal(
    await requiredInput.evaluate((input) => input.matches(":invalid")),
    true,
    `required input should be invalid; value=${JSON.stringify(await requiredInput.inputValue())}`,
  );
  await form.getByRole("button", { name: "Green swatch" }).click();
  await form.getByRole("button", { name: "Submit palette" }).click();
  await expectText(page.getByTestId("form-output"), /^accent: /);
  assert.notEqual(await requiredInput.inputValue(), "");
  const requiredHue = form.locator(
    '[data-slot="color-picker-channel-slider"][data-channel="hue"] input',
  );
  const requiredAreaThumb = form.locator('[data-slot="color-picker-area-thumb"]');
  const retainedHue = await requiredHue.inputValue();
  const retainedAreaPosition = await requiredAreaThumb.evaluate((thumb) => ({
    x: thumb.style.getPropertyValue("--sw-color-picker-area-x"),
    y: thumb.style.getPropertyValue("--sw-color-picker-area-y"),
  }));
  await form.getByRole("button", { name: "Clear color" }).click();
  assert.equal(await requiredInput.inputValue(), "");
  assert.equal(await requiredHue.inputValue(), retainedHue);
  assert.deepEqual(
    await requiredAreaThumb.evaluate((thumb) => ({
      x: thumb.style.getPropertyValue("--sw-color-picker-area-x"),
      y: thumb.style.getPropertyValue("--sw-color-picker-area-y"),
    })),
    retainedAreaPosition,
  );
  await requiredHue.press("ArrowRight");
  assert.notEqual(await requiredInput.inputValue(), "");
  await form.getByRole("button", { name: "Submit palette" }).click();
  await expectText(page.getByTestId("form-output"), /^accent: /);
  await form.getByRole("button", { name: "Reset palette" }).click();
  await expectText(page.getByTestId("form-output"), "Reset complete");
  assert.equal(
    await requiredInput.inputValue(),
    "#000000",
    "native reset should restore the picker default value",
  );

  // Popup behavior remains scoped inside a modal Dialog.
  await page.getByTestId("open-dialog-trigger").click();
  const dialog = page.locator('[data-slot="dialog-content"][aria-label="Dialog color editor"]');
  await dialog.waitFor();
  const dialogPickerTrigger = dialog.getByTestId("dialog-trigger");
  await dialogPickerTrigger.click();
  const nestedPicker = page.locator(
    '[data-slot="color-picker-content"][aria-label="Dialog color editor"]',
  );
  await nestedPicker.waitFor();
  await nestedPicker.getByRole("button", { name: "Blue swatch" }).click();
  await page.keyboard.press("Escape");
  await expectFocused(dialogPickerTrigger);

  // The component page keeps the labeled canonical specimen first and no-Clear, while the advanced
  // fixture explicitly enables an eligible footer Clear action.
  await page.goto(`http://${host}:${port}/`, { waitUntil: "domcontentloaded" });
  const canonical = page.getByTestId("canonical-docs-color-picker");
  await canonical.getByText("Canonical docs example", { exact: true }).waitFor();
  const canonicalTrigger = canonical.getByRole("button", { name: "Open brand color picker" });
  await canonicalTrigger.click();
  // The popup takes its name from the trigger.
  const canonicalPopup = page
    .getByRole("dialog", { name: "Open brand color picker", exact: true })
    .and(page.locator('[data-slot="color-picker-content"]'));
  await canonicalPopup.waitFor();
  const canonicalClear = canonicalPopup.locator('[data-slot="color-picker-clear"]');
  assert.equal(await canonicalClear.count(), 1);
  assert.equal(await canonicalClear.isVisible(), false);
  assert.equal(
    await canonicalPopup
      .locator('[data-slot="color-picker-footer"]')
      .getAttribute("data-has-swatches"),
    "true",
  );
  assert.equal(
    await canonicalPopup.locator('[data-slot="color-picker-separator"]').isVisible(),
    true,
  );
  assert.equal(await canonicalPopup.locator('[data-slot="color-picker-swatch"]').count(), 5);

  const eyeDropper = canonicalPopup.getByRole("button", {
    name: "Pick a color from the screen",
  });
  assert.equal(await eyeDropper.innerText(), "", "EyeDropper action must remain icon-only");
  assert.equal(await eyeDropper.locator("svg").count(), 1);

  const valueSwatch = canonicalTrigger.locator('[data-slot="color-picker-value-swatch"]');
  const valueSwatchPaint = await valueSwatch.evaluate((swatch) => {
    const style = getComputedStyle(swatch);
    return {
      borderWidth: style.borderTopWidth,
      backgroundImage: style.backgroundImage,
      childLayers: Array.from(swatch.children).map((child) => getComputedStyle(child).display),
    };
  });
  assert.equal(valueSwatchPaint.borderWidth, "1px");
  assert.match(valueSwatchPaint.backgroundImage, /linear-gradient/);
  assert.deepEqual(valueSwatchPaint.childLayers, ["none", "none"]);

  const canonicalArea = canonicalPopup.locator('[data-slot="color-picker-area"]');
  const canonicalAreaGeometry = await canonicalArea.evaluate((areaElement) => {
    const thumb = areaElement.querySelector('[data-slot="color-picker-area-thumb"]');
    const areaRect = areaElement.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();
    return {
      borderWidth: getComputedStyle(areaElement).borderTopWidth,
      overflow: getComputedStyle(areaElement).overflow,
      centerX: thumbRect.left + thumbRect.width / 2 - areaRect.left,
      centerY: thumbRect.top + thumbRect.height / 2 - areaRect.top,
      width: areaRect.width,
    };
  });
  assert.equal(canonicalAreaGeometry.borderWidth, "1px");
  assert.equal(canonicalAreaGeometry.overflow, "visible");
  assert.ok(canonicalAreaGeometry.centerX <= canonicalAreaGeometry.width);
  assert.ok(canonicalAreaGeometry.centerX >= canonicalAreaGeometry.width - 2);
  assert.ok(canonicalAreaGeometry.centerY >= 0 && canonicalAreaGeometry.centerY <= 2);

  // Exercise the canonical docs specimen itself: pointer capture must preserve saturation at
  // black while clamping beyond the bottom-right corner, then restore it without an x-axis snap.
  const canonicalRoot = page.locator("#runtime-prototype-docs-canonical-color-picker");
  const canonicalAreaBox = await canonicalArea.boundingBox();
  assert.ok(canonicalAreaBox);
  const canonicalAreaThumb = canonicalArea.locator('[data-slot="color-picker-area-thumb"]');
  await page.mouse.move(
    canonicalAreaBox.x + canonicalAreaBox.width / 2,
    canonicalAreaBox.y + canonicalAreaBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    canonicalAreaBox.x + canonicalAreaBox.width + 40,
    canonicalAreaBox.y + canonicalAreaBox.height + 40,
  );
  assert.deepEqual(
    await canonicalAreaThumb.evaluate((thumb) => ({
      x: thumb.style.getPropertyValue("--sw-color-picker-area-x"),
      y: thumb.style.getPropertyValue("--sw-color-picker-area-y"),
    })),
    { x: "100%", y: "100%" },
  );
  assert.equal(await canonicalRoot.getAttribute("data-value"), "#00000080");
  await page.mouse.move(
    canonicalAreaBox.x + canonicalAreaBox.width + 40,
    canonicalAreaBox.y + canonicalAreaBox.height / 2,
  );
  assert.equal(
    await canonicalAreaThumb.evaluate((thumb) =>
      thumb.style.getPropertyValue("--sw-color-picker-area-x"),
    ),
    "100%",
    "upward captured movement must restore full saturation without snapping left",
  );
  assert.notEqual(
    await canonicalRoot.getAttribute("data-value"),
    "#00000080",
    "raising brightness from black must restore the preserved saturation",
  );
  await page.mouse.up();

  const canonicalHue = canonicalPopup.locator(
    '[data-slot="color-picker-channel-slider"][data-channel="hue"]',
  );
  assert.equal(await canonicalHue.evaluate((slider) => getComputedStyle(slider).height), "12px");
  assert.equal(
    await canonicalPopup
      .locator('[data-slot="color-picker-swatch"]')
      .first()
      .evaluate((swatch) => getComputedStyle(swatch).width),
    "28px",
  );
  await page.keyboard.press("Escape");
  // Closing returns focus to the trigger, and that focus scrolls the page. Wait for it first.
  await canonicalPopup.waitFor({ state: "hidden" });
  await expectFocused(canonicalTrigger);

  const advancedTrigger = page.getByTestId("canonical-color-picker-trigger");
  // This popup sets avoidCollisions={false}, so it never flips. Center the trigger first, so the
  // popup has room below it at any home page scroll position.
  await advancedTrigger.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await advancedTrigger.click();
  const advancedPopup = page.getByTestId("canonical-color-picker-content");
  await advancedPopup.waitFor();
  const eligibleClear = advancedPopup.getByRole("button", { name: "Clear", exact: true });
  assert.equal(await eligibleClear.isVisible(), true);
  assert.equal(await eligibleClear.isEnabled(), true);
  assert.equal(
    await advancedPopup.locator('[data-slot="color-picker-separator"]').isVisible(),
    true,
  );
  await page.keyboard.press("Escape");

  await page.getByTestId("canonical-color-picker-swatch-trigger").click();
  const swatchOnlyPopup = page.locator(
    '[data-slot="color-picker-content"][aria-label="Swatch-only color editor"]',
  );
  await swatchOnlyPopup.waitFor();
  const swatchOnlySeparator = swatchOnlyPopup.locator('[data-slot="color-picker-separator"]');
  const swatchOnlyClear = swatchOnlyPopup.locator('[data-slot="color-picker-clear"]');
  assert.equal(await swatchOnlySeparator.count(), 1);
  assert.equal(await swatchOnlySeparator.isVisible(), false);
  assert.equal(await swatchOnlyClear.count(), 1);
  assert.equal(await swatchOnlyClear.isVisible(), false);
  await page.keyboard.press("Escape");

  for (const fixture of [
    { size: "sm", trackHeight: "10px", contentWidth: "256px", formatWidth: "80px" },
    { size: "md", trackHeight: "12px", contentWidth: "288px", formatWidth: "96px" },
    { size: "lg", trackHeight: "16px", contentWidth: "320px", formatWidth: "96px" },
  ]) {
    await page.getByTestId(`canonical-color-picker-${fixture.size}-trigger`).click();
    const sizePopup = page.locator(
      `[data-slot="color-picker-content"][aria-label="${fixture.size === "sm" ? "Small" : fixture.size === "md" ? "Medium" : "Large"} color editor"]`,
    );
    await sizePopup.waitFor();
    assert.equal(
      await sizePopup.evaluate((popupElement) => getComputedStyle(popupElement).width),
      fixture.contentWidth,
    );
    assert.equal(
      await sizePopup
        .locator('[data-slot="color-picker-channel-slider"][data-channel="hue"]')
        .evaluate((slider) => getComputedStyle(slider).height),
      fixture.trackHeight,
    );
    assert.equal(
      await sizePopup
        .getByRole("combobox", { name: "Color format" })
        .evaluate((control) => getComputedStyle(control).minWidth),
      fixture.formatWidth,
    );
    await page.keyboard.press("Escape");
  }

  await page.getByTestId("canonical-color-picker-mismatch-trigger").click();
  const independentPopup = page.getByTestId("canonical-color-picker-mismatch-content");
  await independentPopup.waitFor();
  assert.equal(await independentPopup.getAttribute("data-size"), "lg");
  assert.equal(await independentPopup.getAttribute("data-sw-color-picker-content"), "");
  assert.equal(
    await independentPopup.evaluate((popupElement) =>
      getComputedStyle(popupElement).getPropertyValue("--sw-color-picker-content-width").trim(),
    ),
    "20rem",
    "the explicit popup size owns its Color Picker custom properties",
  );
  assert.equal(
    await independentPopup.evaluate((popupElement) => getComputedStyle(popupElement).width),
    "320px",
    "an explicitly large Color Picker popup stays independent from its small root",
  );
  await page.keyboard.press("Escape");

  await assertConstrainedColorPickerPlacement({
    page,
    popup: canonicalPopup,
    trigger: canonicalTrigger,
  });
  await assertMobileAreaDrag({ browser, url });

  assert.deepEqual(errors, []);
  console.log(`Astro Color Picker smoke passed at ${url}`);
} catch (error) {
  throw new Error(
    `${error instanceof Error ? error.message : String(error)}\nserverTail=${serverOutput.slice(-3000)}`,
  );
} finally {
  await browser?.close();
  server?.kill();
}

async function waitForPage(page, url, serverProcess) {
  let lastError;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (serverProcess?.exitCode != null)
      throw new Error(`Preview exited (${serverProcess.exitCode})`);
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 1500 });
      if ((await page.title()) !== "404: Not found") return;
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw lastError ?? new Error(`Timed out waiting for ${url}`);
}

async function assertMobileAreaDrag({ browser, url }) {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });

  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    const root = page.locator("#inline-picker");
    const area = root.locator('[data-slot="color-picker-area"]');
    const xInput = area.locator('[data-slot="color-picker-area-input-x"]');
    const yInput = area.locator('[data-slot="color-picker-area-input-y"]');
    await area.scrollIntoViewIfNeeded();

    const areaBox = await area.boundingBox();
    const thumbBox = await area.locator('[data-slot="color-picker-area-thumb"]').boundingBox();
    assert.ok(areaBox && thumbBox);

    const start = {
      x: thumbBox.x + thumbBox.width / 2,
      y: thumbBox.y + thumbBox.height / 2,
    };
    const end = {
      x: areaBox.x + areaBox.width * 0.2,
      y: areaBox.y + areaBox.height * 0.8,
    };
    const hitSlot = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.getAttribute("data-slot"),
      start,
    );
    const session = await context.newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...start, force: 1, id: 1, radiusX: 1, radiusY: 1 }],
    });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ ...end, force: 1, id: 1, radiusX: 1, radiusY: 1 }],
    });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });

    await page.waitForTimeout(50);
    assert.deepEqual(
      {
        cursor: await area.evaluate((element) => getComputedStyle(element).cursor),
        hitSlot,
        x: await xInput.inputValue(),
        y: await yInput.inputValue(),
      },
      {
        cursor: "crosshair",
        hitSlot: "color-picker-area",
        x: "20",
        y: "20",
      },
      "mobile dragging must target the 2D area and update both color axes",
    );
  } finally {
    await context.close();
  }
}

async function assertConstrainedColorPickerPlacement({ page, popup, trigger }) {
  const originalStyle = await trigger.getAttribute("style");

  try {
    await page.setViewportSize({ width: 500, height: 800 });
    await trigger.evaluate((element) => {
      element.style.position = "fixed";
      element.style.inset = "auto auto 20px 24px";
      element.style.zIndex = "100";
    });
    await trigger.click();
    await page.waitForFunction(
      (element) => element?.getAttribute("data-side") === "top",
      await popup.elementHandle(),
    );

    const flippedGeometry = await popup.evaluate((element) => {
      const area = element.querySelector('[data-slot="color-picker-area"]');
      const popupRect = element.getBoundingClientRect();
      return {
        areaHeight: area?.getBoundingClientRect().height ?? 0,
        bottom: popupRect.bottom,
        top: popupRect.top,
      };
    });
    assert.ok(
      flippedGeometry.areaHeight >= 128,
      "Color Picker area keeps its 128px minimum height",
    );
    assert.ok(flippedGeometry.top >= 8, "flipped Color Picker remains within viewport padding");
    assert.ok(flippedGeometry.bottom <= 792, "flipped Color Picker remains on screen");
    await page.keyboard.press("Escape");
    await popup.waitFor({ state: "hidden" });

    await page.setViewportSize({ width: 500, height: 260 });
    await trigger.evaluate((element) => {
      element.style.inset = "170px auto auto 24px";
    });
    await trigger.click();
    await popup.waitFor();

    const constrainedGeometry = await popup.evaluate((element) => {
      const area = element.querySelector('[data-slot="color-picker-area"]');
      const popupRect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        areaHeight: area?.getBoundingClientRect().height ?? 0,
        bottom: popupRect.bottom,
        clientHeight: element.clientHeight,
        overflowY: style.overflowY,
        scrollHeight: element.scrollHeight,
        top: popupRect.top,
      };
    });
    assert.ok(constrainedGeometry.areaHeight >= 128, "short viewports do not collapse the area");
    assert.ok(
      constrainedGeometry.top >= 8,
      "constrained Color Picker remains above viewport padding",
    );
    assert.ok(
      constrainedGeometry.bottom <= 252,
      "constrained Color Picker remains below viewport padding",
    );
    assert.equal(constrainedGeometry.overflowY, "auto");
    assert.ok(
      constrainedGeometry.scrollHeight > constrainedGeometry.clientHeight,
      "the complete Color Picker scrolls when neither side can fit it",
    );
    await page.keyboard.press("Escape");
    await popup.waitFor({ state: "hidden" });
  } finally {
    await trigger.evaluate((element, style) => {
      if (style === null) element.removeAttribute("style");
      else element.setAttribute("style", style);
    }, originalStyle);
    await page.setViewportSize({ width: 1280, height: 1000 });
  }
}

async function readColorPickerGeometry(root) {
  const fixture = root.locator("xpath=..");
  const [rootBox, fixtureBox] = await Promise.all([root.boundingBox(), fixture.boundingBox()]);
  assert.ok(rootBox && fixtureBox, "Color Picker geometry must be measurable");
  return { fixture: fixtureBox, root: rootBox };
}

function assertColorPickerGeometryStable(expected, actual, phase) {
  for (const target of ["root", "fixture"]) {
    for (const dimension of ["x", "y", "width", "height"]) {
      assert.ok(
        Math.abs(expected[target][dimension] - actual[target][dimension]) <= 1,
        `${target} ${dimension} must stay within 1 CSS pixel ${phase}: expected ${expected[target][dimension]}, received ${actual[target][dimension]}`,
      );
    }
  }
}

async function assertBlankControlSpaceDismisses({ page, popup, root, trigger }) {
  const rootBox = await root.boundingBox();
  const triggerBox = await trigger.boundingBox();
  assert.ok(rootBox && triggerBox);

  const point = {
    x: Math.min(triggerBox.x + triggerBox.width + 24, rootBox.x + rootBox.width - 4),
    y: triggerBox.y + triggerBox.height / 2,
  };
  assert.ok(
    point.x > triggerBox.x + triggerBox.width + 1,
    "fixture exposes blank space right of trigger",
  );
  assert.equal(
    await root.evaluate(
      (element, coordinates) =>
        element.contains(document.elementFromPoint(coordinates.x, coordinates.y)),
      point,
    ),
    true,
    "the click point remains inside the Color Picker root",
  );
  assert.equal(
    await trigger.evaluate(
      (element, coordinates) =>
        element.contains(document.elementFromPoint(coordinates.x, coordinates.y)),
      point,
    ),
    false,
    "the click point is outside the visible trigger",
  );

  await page.mouse.click(point.x, point.y);
  await popup.waitFor({ state: "hidden", timeout: 1000 });
}

async function expectText(locator, expected) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const text = await locator.textContent();
    if (typeof expected === "string" ? text?.includes(expected) : expected.test(text ?? "")) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.match(
    (await locator.textContent()) ?? "",
    expected instanceof RegExp ? expected : new RegExp(expected),
  );
}

async function expectValueChange(locator, previous) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if ((await locator.inputValue()) !== previous) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.notEqual(await locator.inputValue(), previous);
}

async function expectFocused(locator) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await locator.evaluate((node) => node === document.activeElement)) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.equal(
    await locator.evaluate((node) => node === document.activeElement),
    true,
    `focus did not return; active=${await locator.evaluate(() => document.activeElement?.outerHTML.slice(0, 300))}`,
  );
}

async function readEventCounts(page) {
  const text = (await page.getByTestId("popup-events").textContent()) ?? "";
  const match = /^changes: (\d+); commits: (\d+)$/.exec(text.trim());
  assert.ok(match, `unexpected popup event output: ${JSON.stringify(text)}`);
  return { changes: Number(match[1]), commits: Number(match[2]) };
}

async function expectEventCounts(page, expected) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const actual = await readEventCounts(page);
    if (actual.changes === expected.changes && actual.commits === expected.commits) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  assert.deepEqual(await readEventCounts(page), expected);
}

async function attemptNativeDraft(locator, value) {
  await locator.evaluate((input, nextValue) => {
    input.value = nextValue;
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}
