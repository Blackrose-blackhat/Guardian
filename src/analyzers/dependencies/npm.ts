import fs from "fs";
import path from "path";
import pacote from "pacote";
import semver from "semver";
import chalk from "chalk";

export interface DepResult {
  dep: string;
  currentVersion: string;
  latest: string;
  status: string;
  severity: "none" | "patch" | "minor" | "major";
}

export async function analyzeDependencies(projectPath: string): Promise<DepResult[]> {
  const pkgPath = path.join(projectPath, "package.json");
  if (!fs.existsSync(pkgPath)) {
    console.log(chalk.red("❌ No package.json found in project."));
    return [];
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  const deps: Record<string, string> = pkg.dependencies || {};

  const results: DepResult[] = [];

  for (const [dep, range] of Object.entries(deps)) {
    const currentVersion = semver.minVersion(range)?.version || range;

    try {
      const manifest = await pacote.manifest(`${dep}@latest`);
      const latest = manifest.version;

      let severity: DepResult["severity"] = "none";
      let status = chalk.green("✅ Up to date");

      if (semver.lt(currentVersion, latest)) {
        if (semver.major(latest) > semver.major(currentVersion)) {
          severity = "major";
          status = chalk.red(`⚠ Major update available (${currentVersion} → ${latest})`);
        } else if (semver.minor(latest) > semver.minor(currentVersion)) {
          severity = "minor";
          status = chalk.yellow(`⬆ Minor update available (${currentVersion} → ${latest})`);
        } else if (semver.patch(latest) > semver.patch(currentVersion)) {
          severity = "patch";
          status = chalk.blue(`⬆ Patch update available (${currentVersion} → ${latest})`);
        }
      }

      results.push({ dep, currentVersion, latest, status, severity });
    } catch (err) {
      results.push({
        dep,
        currentVersion,
        latest: "unknown",
        status: chalk.gray("❓ Failed to fetch info"),
        severity: "none", // fallback
      });
    }
  }

  return results;
}
