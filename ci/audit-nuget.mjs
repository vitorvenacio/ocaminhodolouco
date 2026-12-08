import { execFileSync } from "node:child_process";
const output = execFileSync("dotnet", ["list", "backend/src/Api/Api.csproj", "package",
  "--vulnerable", "--include-transitive", "--format", "json", "--no-restore"], { encoding: "utf8" });
const report = JSON.parse(output);
console.log(output);
if (!report.projects?.length || report.logs?.some(log => ["warning", "error"].includes(log.level?.toLowerCase()))) {
  throw new Error("NuGet audit missing projects or failed feed: fail closed");
}
for (const project of report.projects) {
  for (const framework of project.frameworks ?? []) {
    for (const pkg of [...(framework.topLevelPackages ?? []), ...(framework.transitivePackages ?? [])]) {
      for (const advisory of pkg.vulnerabilities ?? []) {
        if (["high", "critical"].includes(advisory.severity.toLowerCase())) {
          process.exitCode = 1;
        }
      }
    }
  }
}
