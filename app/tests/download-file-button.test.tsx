import { afterAll, afterEach, beforeAll, expect, test } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { DownloadFileButton } from "@/components/computer/download-file-button";

beforeAll(() => GlobalRegistrator.register());
afterEach(cleanup);
afterAll(() => GlobalRegistrator.unregister());

test("downloads the saved text under its filename, without its workspace path", async () => {
  let downloaded: Blob | undefined;
  const createObjectURL = URL.createObjectURL;
  const revokeObjectURL = URL.revokeObjectURL;
  const anchorClick = HTMLAnchorElement.prototype.click;
  let clicked: HTMLAnchorElement | undefined;
  URL.createObjectURL = (blob) => {
    if (blob instanceof Blob) downloaded = blob;
    return "blob:openbot-file";
  };
  URL.revokeObjectURL = () => {};
  HTMLAnchorElement.prototype.click = function () {
    clicked = this;
  };

  try {
    const view = render(
      <DownloadFileButton
        contents="# Incident actions"
        path="reports/incident-actions.md"
      />,
    );

    fireEvent.click(
      view.getByRole("button", { name: "Download incident-actions.md" }),
    );

    expect(clicked?.download).toBe("incident-actions.md");
    expect(clicked?.href).toBe("blob:openbot-file");
    expect(downloaded?.type).toBe("text/plain;charset=utf-8");
    expect(await downloaded?.text()).toBe("# Incident actions");
  } finally {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    HTMLAnchorElement.prototype.click = anchorClick;
  }
});
