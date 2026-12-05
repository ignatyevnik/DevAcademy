param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]] $PytestArgs
)

# Запуск тестов без активации venv:
#   .\tests\e2e\run.ps1
#   .\tests\e2e\run.ps1 --headed --slowmo=500
#   .\tests\e2e\run.ps1 -k "search or quiz"
#
# BASE_URL берётся из окружения, по умолчанию — preview на 4175.

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$python = Join-Path $root ".venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
    Write-Host "Виртуальное окружение не найдено: $python" -ForegroundColor Red
    Write-Host "Создайте его из корня проекта:" -ForegroundColor Yellow
    Write-Host "  py -m venv .venv"
    Write-Host "  .\.venv\Scripts\python.exe -m pip install -r tests/e2e/requirements.txt"
    Write-Host "  .\.venv\Scripts\python.exe -m playwright install chromium"
    exit 1
}

Push-Location $root
try {
    & $python -m pytest tests/e2e -v @PytestArgs
    exit $LASTEXITCODE
}
finally {
    Pop-Location
}
