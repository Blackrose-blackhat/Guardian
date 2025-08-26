import { Command } from "commander";
import chalk from "chalk";
import path from "path";
import ora from "ora";
import cliProgress from "cli-progress";
import Table from "cli-table3";
import inquirer from "inquirer";
import { execSync } from "child_process";
import { analyzeDependencies } from "../analyzers/dependencies/npm";
import { displayHealthScore, handleUpgradePrompt, renderDependencyTable, renderSummaryTable } from "../utils";
export const scanCommand = new Command("scan")
  .description("Scan the project for dependency and code risks")
  .option("-p, --path <path>", "Path to scan", ".")
  .action(async (options) => {
    const projectPath = path.resolve(options.path);

    let rerun = false;
    let finalScore = 0;
    do {
      rerun = false;
      console.log(chalk.blue("\n🚀 Starting Guardian Scan"));
      console.log(chalk.gray(`📂 Scanning path: ${projectPath}`));

      // Spinner for deps
      const spinner = ora("Checking dependencies...").start();
      const deps = await analyzeDependencies(projectPath);
      spinner.succeed("Dependency check complete");

      console.log(chalk.bold("\n📦 Dependency Risks:"));
      renderDependencyTable(deps);

      // Summary counts
      const summary = {
        upToDate: deps.filter((d) => d.severity === "none").length,
        patch: deps.filter((d) => d.severity === "patch").length,
        minor: deps.filter((d) => d.severity === "minor").length,
        major: deps.filter((d) => d.severity === "major").length,
      };

      console.log(chalk.bold("\n📊 Dependency Summary:"));
      renderSummaryTable(summary);

      // If outdated deps exist → prompt user
      const outdated = deps.filter((d) => d.severity !== "none");
      if (outdated.length > 0) {
        await handleUpgradePrompt(outdated, projectPath);
        rerun = true;
      }

      // Code risks placeholder
      console.log(chalk.bold("\n⚠ Code Risks: (coming soon)"));
      console.log(" Found 2 potential issues (demo)");

      // Health score calculation (do not print here)
      finalScore = 100 - (summary.major * 15 + summary.minor * 10 + summary.patch * 5);
      finalScore = Math.max(0, Math.min(100, finalScore));

      if (rerun) {
        console.log(chalk.yellow("\n🔄 Re-running scan after fixes...\n"));
      }
    } while (rerun);

    // Only print the bar chart and final score at the end
    const summary = {
      upToDate: 0,
      patch: 0,
      minor: 0,
      major: 0,
    };
    // Re-analyze for final score
    const deps = await analyzeDependencies(projectPath);
    summary.upToDate = deps.filter((d) => d.severity === "none").length;
    summary.patch = deps.filter((d) => d.severity === "patch").length;
    summary.minor = deps.filter((d) => d.severity === "minor").length;
    summary.major = deps.filter((d) => d.severity === "major").length;
    console.log(chalk.green("\n✅ Scan complete!"));
    displayHealthScore(summary);
    console.log();
  });


