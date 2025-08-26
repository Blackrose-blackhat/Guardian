#!/usr/bin/env ts-node

import { program } from "commander";
import { scanCommand } from "../src/cli/scan";

// Add commands
program.addCommand(scanCommand);

// Nice-to-have error handling
program.showHelpAfterError();
program.showSuggestionAfterError();

// Parse CLI args
program.parse(process.argv);
