import Table from "cli-table3";
import chalk from "chalk";
import cliProgress from "cli-progress";
import inquirer from "inquirer";
import { execSync } from "child_process";
export function renderDependencyTable(deps: any[]) {
  const depTable = new Table({
    head: [
      chalk.cyan("Package"),
      chalk.cyan("Current"),
      chalk.cyan("Latest"),
      chalk.cyan("Status"),
    ],
    colWidths: [25, 15, 15, 40],
    style: { head: [], border: [] },
  });
  deps.forEach((d) => {
    depTable.push([d.dep, d.currentVersion, d.latest, d.status]);
  });
  console.log(depTable.toString());
}


export function displayHealthScore(summary: { patch: number; minor: number; major: number }) {
  const rawScore = 100 - (summary.major * 15 + summary.minor * 10 + summary.patch * 5);
  const score = Math.max(0, Math.min(100, rawScore));
  const bar = new cliProgress.SingleBar(
    {
      format: " Health Score | {bar} | {value}/100",
      barCompleteChar: "█",
      barIncompleteChar: "░",
    },
    cliProgress.Presets.shades_classic
  );
  bar.start(100, score);
  bar.stop();
  console.log(` Final Score: ${score}/100`);
  return score;
}


export function renderSummaryTable(summary: { upToDate: number; patch: number; minor: number; major: number }) {
  const summaryTable = new Table({
    head: ["Type", "Count"],
    colWidths: [20, 10],
    style: { head: [], border: [] },
  });
  summaryTable.push(
    ["Up-to-date", summary.upToDate],
    ["Patch updates", summary.patch],
    ["Minor updates", summary.minor],
    ["Major updates", summary.major]
  );
  console.log(summaryTable.toString());
}
export async function handleUpgradePrompt(outdated: any[], projectPath: string) {
  console.log(chalk.yellow("\n⚡ Outdated dependencies detected!"));
  const { action } = await inquirer.prompt([
    {
      type: "list",
      name: "action",
      message: "Would you like to upgrade?",
      choices: [
        { name: "Upgrade all outdated packages", value: "all" },
        { name: "Choose specific packages", value: "choose" },
        { name: "Skip upgrades", value: "skip" },
      ],
    },
  ]);
  if (action === "all") {
    outdated.forEach((d) => {
      console.log(chalk.blue(`⬆ Upgrading ${d.dep} → latest...`));
      execSync(`npm install ${d.dep}@latest`, {
        cwd: projectPath,
        stdio: "inherit",
      });
    });
    console.log(chalk.green("✅ All outdated packages upgraded."));
  }
  if (action === "choose") {
    const { selected } = await inquirer.prompt([
      {
        type: "checkbox",
        name: "selected",
        message: "Select packages to upgrade:",
        choices: outdated.map((d) => ({
          name: `${d.dep} (${d.currentVersion} → ${d.latest})`,
          value: d.dep,
        })),
      }
    ]);
    for (const pkg of selected) {
      console.log(chalk.blue(`⬆ Upgrading ${pkg} → latest...`));
      execSync(`npm install ${pkg}@latest`, {
        cwd: projectPath,
        stdio: "inherit",
      });
    }
    console.log(chalk.green("✅ Selected packages upgraded."));
  }
  if (action === "skip") {
    console.log(chalk.gray("ℹ Skipping upgrades"));
  }
}
