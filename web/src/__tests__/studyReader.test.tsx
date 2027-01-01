import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StudyReader } from "../components/StudyReader";
import { themes, edges, scriptures } from "../components/study-data.json";

describe("Kingsmen study archive", () => {
  it("includes every source relationship and Scripture entry", () => {
    const ids = new Set(themes.map(t => t.id));
    expect([ids.size, edges.length, scriptures.length]).toEqual([23,94,184]);
    expect(edges.every(e => ids.has(e.source) && ids.has(e.target))).toBe(true);
    expect(scriptures.every(s => ids.has(s.themeId))).toBe(true);
  });

  it("rejects an unmatched batch, then reads and clears the whole local text", async () => {
    const choose = vi.fn();
    render(<StudyReader selected="finding-rest" choose={choose}/>);
    const file = {name:"finding-rest.txt",size:42,text:async () => "First line\nLast line"};
    const load = (files: unknown[]) => fireEvent.change(screen.getByLabelText("Load local transcripts"), {target:{files}});
    load([file,{...file,name:"unknown.txt"}]);
    await screen.findByText(/Nothing imported/);
    expect(choose).not.toHaveBeenCalled();
    load([file]);
    expect((await screen.findByRole("article")).textContent).toBe(await file.text());
    fireEvent.click(screen.getByText("Clear transcripts"));
    expect(screen.queryByRole("article")).toBeNull();
  });
});
