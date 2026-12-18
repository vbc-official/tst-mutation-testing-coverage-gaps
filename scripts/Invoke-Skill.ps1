<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-mutation-testing-coverage-gaps.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-mutation-testing-coverage-gaps'
)

$ErrorActionPreference = 'Stop'
$SkillId = '117'
$SkillSlug = 'tst-mutation-testing-coverage-gaps'
$RepoUrl = 'https://github.com/vbc-official/tst-mutation-testing-coverage-gaps.git'

$RequiredInputs = @(
    @{ Field = 'Target Files'; Detail = 'High-criticality module(s) or changed files to mutate.' },
    @{ Field = 'Mutation Tool'; Detail = 'StrykerJS (JS/TS), `mutmut` (Python), `cargo-mutants` (Rust), or PIT (Java).' },
    @{ Field = 'Test Command'; Detail = 'Fast unit test command covering the target files.' },
    @{ Field = 'Baseline Suite'; Detail = 'All existing unit tests must already pass before running mutation testing.' }
)
$Checklist = @(
    'Scoped mutation report with initial and final mutation scores.',
    'List of surviving mutants triaged into real gaps vs equivalent mutants.',
    'New boundary and negative tests killing high-risk surviving mutants.',
    'All unit tests passing cleanly.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
