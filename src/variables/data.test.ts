import { describe, expect, it } from "vitest";
import { jobs, projects, stackGroups, stats, terminalCommands } from "./data";

describe("content data", () => {
  it.each(jobs.map((job) => [job.co, job]))(
    "gives %s a headline, points, signals, stack and tags",
    (_, job) => {
      expect(job.head.length).toBeGreaterThan(0);
      expect(job.pts.length).toBeGreaterThan(0);
      expect(job.signals.length).toBeGreaterThan(0);
      expect(job.stack.length).toBeGreaterThan(0);
      expect(job.tags.length).toBeGreaterThan(0);
    }
  );

  it("keeps the eight stack groups and their tool counts from the prototype", () => {
    expect(
      stackGroups.map((group) => [group.name, group.tools.length])
    ).toEqual([
      ["Frontend", 8],
      ["Mobile", 4],
      ["Backend", 8],
      ["Databases", 7],
      ["Cloud", 6],
      ["DevOps", 5],
      ["Testing and monitoring", 8],
      ["Architecture and AI", 7],
    ]);
  });

  it("gives every command a unique name", () => {
    const names = terminalCommands.map((command) => command.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("features Community Cares with the four parts the visual diff clicks", () => {
    const featured = projects.filter((project) => project.featured);
    expect(featured.map((project) => project.title)).toEqual([
      "Community Cares",
    ]);
    expect(featured[0].surfaces?.tabs.map((tab) => tab.label)).toEqual([
      "Website",
      "Mobile app",
      "Admin panel",
      "Backend",
    ]);
  });

  it("links every case file to a live https address", () => {
    projects.forEach((project) =>
      expect(project.link.href).toMatch(/^https:\/\//)
    );
  });

  it("fills the four-column stats band", () => {
    expect(stats).toHaveLength(4);
  });
});
